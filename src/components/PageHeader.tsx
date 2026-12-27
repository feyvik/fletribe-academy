import type { ReactNode } from 'react';

const TONE = { brand: 'text-accent', coral: 'text-fri', lime: 'text-sat' };

/** The title block at the top of every page: a short context line, the title, optional text and optional buttons. */
export function PageHeader({
  eyebrow,
  title,
  children,
  actions,
  tone = 'brand',
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  /** Text under the title. */
  children?: ReactNode;
  /** Buttons shown on the right (under the text on phones). */
  actions?: ReactNode;
  /** Colour of the context line: 'coral' for assignment days, 'lime' for review days. */
  tone?: keyof typeof TONE;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
      <div className="min-w-0 max-w-[46rem]">
        {eyebrow && <p className={`mb-1.5 text-sm font-semibold ${TONE[tone]}`}>{eyebrow}</p>}
        <h1 className="text-[1.75rem] font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        {children && <div className="mt-3 max-w-[65ch] text-muted">{children}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
