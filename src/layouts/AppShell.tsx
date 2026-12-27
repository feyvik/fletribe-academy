import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { Icon, type IconName } from '../components/Icon';
import { ThemedLogo } from '../components/Logo';
import { useAuth } from '../lib/auth';

export interface NavEntry {
  to: string;
  label: string;
  icon: IconName;
  /** Only highlight on this exact address. */
  end?: boolean;
}

/**
 * The frame around every signed-in page, for students and admins: a sidebar on large screens,
 * a top bar with a full-screen menu on phones and tablets.
 */
export function AppShell({ homeTo, badge, nav, profileTo, sidebar, sidebarFooter, children }: {
  homeTo: string;
  /** Small word next to the logo, e.g. "Admin". */
  badge?: string;
  nav: NavEntry[];
  /** Where the person's name links to. Leave out to show it as plain text. */
  profileTo?: string;
  /** Extra navigation under the main links. */
  sidebar?: ReactNode;
  /** Shown just above the person's name. */
  sidebarFooter?: ReactNode;
  children: ReactNode;
}) {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigationType = useNavigationType();
  const menuButton = useRef<HTMLButtonElement>(null);
  const main = useRef<HTMLElement>(null);
  const shownPath = useRef(pathname);

  // Opening a page: start at its top and move keyboard and screen-reader focus to it, as a normal page load would.
  // Back and Forward keep the browser's own scroll position.
  useEffect(() => {
    setMenuOpen(false);
    if (shownPath.current === pathname) return;
    shownPath.current = pathname;
    main.current?.focus({ preventScroll: true });
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  // The phone menu covers the page: Escape closes it, the page behind doesn't scroll, and it closes if the sidebar takes over.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    const wide = window.matchMedia('(min-width: 1024px)');
    const onWide = () => setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const name = profile?.full_name ?? '';
  const initials = name.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const person = (
    <>
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-[13px] font-bold text-accent" aria-hidden="true">{initials}</span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold leading-5">{name}</span>
        <span className="block truncate text-[13px] leading-5 text-muted">{profile?.email}</span>
      </span>
    </>
  );
  const logo = (
    <span className="flex items-center gap-3">
      <Link to={homeTo} aria-label="FLE TRIBE home"><ThemedLogo className="h-9" /></Link>
      {badge && <span className="fle-tag fle-tag-primary">{badge}</span>}
    </span>
  );

  return (
    <>
      <a href="#content" className="no-print fixed left-3 top-3 z-40 -translate-y-20 rounded-md bg-primary px-4 py-2.5 font-semibold text-on-primary focus:translate-y-0">
        Skip to content
      </a>
      <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-surface px-4 sm:px-6 lg:hidden">
        {logo}
        <button ref={menuButton} type="button" aria-expanded={menuOpen} aria-controls="app-nav" onClick={() => setMenuOpen((o) => !o)}
                className="-mr-2 inline-flex h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold hover:bg-sunk">
          <Icon name={menuOpen ? 'close' : 'menu'} />
          {menuOpen ? 'Close' : 'Menu'}
        </button>
      </header>

      <aside id="app-nav" aria-label="Sidebar"
             className={`no-print fixed inset-x-0 bottom-0 top-16 z-20 flex-col border-line bg-surface lg:inset-y-0 lg:right-auto lg:flex lg:w-68 lg:border-r ${menuOpen ? 'flex' : 'hidden'}`}>
        <div className="hidden px-6 pb-5 pt-7 lg:block">{logo}</div>
        <nav aria-label="Main" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-6 pt-4 lg:pt-0">
          <ul className="grid gap-0.5">
            {nav.map((n) => (
              <li key={n.to}>
                <NavLink to={n.to} end={n.end}
                         className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-md px-3 text-[15px] font-semibold transition-colors ${isActive ? 'bg-accent-soft text-accent' : 'text-muted hover:bg-sunk hover:text-fg'}`}>
                  <Icon name={n.icon} />
                  {n.label}
                </NavLink>
              </li>
            ))}
          </ul>
          {sidebar}
        </nav>
        <div className="border-t border-line p-3">
          {sidebarFooter}
          <div className="flex items-center gap-1">
            {profileTo ? (
              <Link to={profileTo} title="Your profile" className="flex min-w-0 flex-1 items-center gap-3 rounded-md p-2 hover:bg-sunk">{person}</Link>
            ) : (
              <div className="flex min-w-0 flex-1 items-center gap-3 p-2">{person}</div>
            )}
            <button type="button" aria-label="Sign out" title="Sign out" onClick={() => signOut().then(() => navigate('/login'))}
                    className="grid size-11 shrink-0 place-items-center rounded-md text-muted hover:bg-sunk hover:text-fg">
              <Icon name="signOut" />
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-68 print:p-0" inert={menuOpen}>
        <main id="content" ref={main} tabIndex={-1} className="mx-auto outline-none min-w-0 max-w-[1160px] px-4 pb-20 pt-8 sm:px-6 lg:px-10 lg:pt-12 print:max-w-none print:p-0">
          {children}
        </main>
      </div>
    </>
  );
}
