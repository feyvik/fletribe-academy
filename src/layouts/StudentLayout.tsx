import { useEffect, useState } from 'react';
import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { FullPageMessage } from '../components/FullPageMessage';
import { Icon } from '../components/Icon';
import { StatusDot } from '../components/StatusDot';
import { useAuth } from '../lib/auth';
import { getWeek, phases } from '../lib/course';
import { ProgressProvider, useProgress } from '../lib/progress';
import { weekNumber, weekStatus } from '../lib/status';
import { AppShell, type NavEntry } from './AppShell';

const nav: NavEntry[] = [
  { to: '/', label: 'Dashboard', icon: 'home', end: true },
  { to: '/certificates', label: 'Certificate', icon: 'award' },
];

/** Signed-in students (and admins previewing). Sends everyone else to the right place. */
export default function StudentLayout() {
  const { profile, loading } = useAuth();
  const location = useLocation();
  if (loading) return <FullPageMessage text="Loading…" />;
  if (!profile) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  if (profile.must_change_password) return <Navigate to="/change-password" replace />;
  return (
    <ProgressProvider>
      <Shell />
    </ProgressProvider>
  );
}

function Shell() {
  const { isAdmin } = useAuth();
  const progress = useProgress();
  // Fetch the lesson pages while the student is reading, so opening one is instant.
  useEffect(() => {
    const t = setTimeout(() => {
      import('../pages/WeekPage').catch(() => {});
      import('../pages/LessonPage').catch(() => {});
    }, 2000);
    return () => clearTimeout(t);
  }, []);
  const onDashboard = useLocation().pathname === '/'; // it has its own, bigger progress panel

  if (progress.loading) return <FullPageMessage text="Loading your course…" />;
  if (progress.error) return <FullPageMessage text={`${progress.error} Check your connection, then try again.`} action={{ label: 'Try again', onClick: progress.retry }} />;

  return (
    <AppShell
      homeTo="/"
      profileTo="/profile"
      nav={isAdmin ? [{ to: '/admin', label: 'Back to admin', icon: 'back' }, ...nav] : nav}
      sidebar={<CourseOutline />}
      sidebarFooter={isAdmin ? (
        <p className="m-0 px-2 pb-2 pt-1 text-[13px] leading-5 text-muted">You're previewing the course. Every lesson is open.</p>
      ) : !onDashboard && (
        <div className="px-2 pb-3 pt-1">
          <div className="mb-2 flex justify-between text-[13px] leading-5">
            <span className="text-muted">{progress.completedCount} of {progress.totalCount} days</span>
            <span className="font-semibold tabular-nums">{progress.percent}%</span>
          </div>
          <div className="fle-progress-track !h-1.5">
            <div className="fle-progress-fill fle-progress-primary" style={{ width: `${progress.percent}%` }} />
          </div>
        </div>
      )}
    >
      <Outlet />
    </AppShell>
  );
}

/** Every week, grouped by month. One month is open at a time, starting with the one being viewed or worked on. */
function CourseOutline() {
  const progress = useProgress();
  const { pathname } = useLocation();
  const viewing = pathname.match(/^\/weeks\/([^/]+)/)?.[1] ?? progress.nextUp?.weekId;
  const viewingPhase = phases.find((p) => viewing && p.weekIds.includes(viewing))?.name ?? null;
  const [open, setOpen] = useState(viewingPhase);
  useEffect(() => setOpen(viewingPhase), [viewingPhase]);

  return (
    <div className="mt-6">
      <h2 className="mb-1 px-3 font-sans text-[13px] font-semibold leading-5 text-muted">Course</h2>
      {phases.map((phase, i) => {
        const [month, topic] = phase.name.split(' · ');
        const isOpen = open === phase.name;
        return (
          <div key={phase.name}>
            <button type="button" aria-expanded={isOpen} aria-controls={`phase-${i}`} onClick={() => setOpen(isOpen ? null : phase.name)}
                    className="flex min-h-11 w-full items-center gap-2 rounded-md px-3 py-1.5 text-left hover:bg-sunk">
              <span className="min-w-0 flex-1 text-sm leading-5">
                <span className="font-semibold">{month}</span>
                {topic && <span className="block text-[13px] text-muted">{topic}</span>}
              </span>
              {phase.weekIds.every(progress.weekDone) && <span className="text-sat"><Icon name="check" className="size-4" /><span className="sr-only">Done</span></span>}
              <Icon name="chevron" className={`size-4 text-muted transition-transform ${isOpen ? 'rotate-90' : ''}`} />
            </button>
            <ul id={`phase-${i}`} hidden={!isOpen} className="mb-2">
              {phase.weekIds.map((id) => {
                const week = getWeek(id)!;
                const label = weekNumber(week);
                const row = 'flex min-h-11 items-center gap-3 rounded-md px-3 py-1.5 text-sm leading-5';
                if (!progress.weekUnlocked(id)) {
                  return (
                    <li key={id} className={`${row} text-muted`} title={week.track === 'bonus' ? 'Opens after you finish the main course' : 'Finish the week before to unlock'}>
                      <StatusDot status="locked" label={label} size="size-6" />
                      {week.title}
                    </li>
                  );
                }
                return (
                  <li key={id}>
                    <NavLink to={`/weeks/${id}`} className={({ isActive }) => `${row} ${isActive ? 'bg-accent-soft font-semibold text-accent' : 'hover:bg-sunk'}`}>
                      <StatusDot status={weekStatus(progress, id)} label={label} size="size-6" />
                      {week.title}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
