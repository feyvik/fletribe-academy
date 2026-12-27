import { Suspense, lazy, useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import type { DayKey } from '../data/models';
import { DAY_NAMES, getWeek, weekLabel, weekOrder, weekHeading } from '../lib/course';
import { useProgress } from '../lib/progress';
import { dayStatus } from '../lib/status';
import { PageHeader } from '../components/PageHeader';
import { StatusDot } from '../components/StatusDot';

// Only Week 00 shows this, so only Week 00 downloads it.
const Orientation = lazy(() => import('../components/Orientation').then((m) => ({ default: m.Orientation })));

export default function WeekPage() {
  const { weekId = '' } = useParams();
  const progress = useProgress();
  const w = getWeek(weekId);

  useEffect(() => {
    if (w) document.title = `${weekHeading(w)} · FLE TRIBE`;
  }, [w]);

  if (!w) return <Navigate to="/" replace />;

  const i = weekOrder.indexOf(w.id);
  const prev = getWeek(weekOrder[i - 1]);
  const next = getWeek(weekOrder[i + 1]);
  const mediaTag = (key: string) => {
    const m = progress.media(key);
    return m ? (m.kind === 'pdf' ? ' and a PDF' : ' and a video') : '';
  };

  const rows: { day: DayKey; title: string; detail: string }[] = [
    ...w.lessons.map((l) => ({ day: l.day, title: l.title, detail: `${l.research.length} research questions${mediaTag(l.id)}` })),
    { day: 'fri', title: w.assignment.title, detail: `Due 23:59. ${w.assignment.brief}` },
    { day: 'sat', title: 'Progress & challenges', detail: `${w.review.questions.length} reflection questions` },
  ];
  const kind = (day: DayKey) => (day === 'fri' ? 'Assignment' : day === 'sat' ? 'Review' : 'Research');

  return (
    <>
      <PageHeader eyebrow={w.track === 'bonus' ? 'Optional bonus course, opens after the main course' : `Week ${w.number}`} title={w.title}>
        <b className="font-semibold text-fg">{w.track === 'bonus' ? 'By the end you can:' : 'By Saturday you can:'}</b> {w.goal}
      </PageHeader>

      {!progress.weekUnlocked(w.id) && (
        <div className="fle-callout fle-callout-heads-up mb-6">
          <span className="fle-callout-label"><Icon name="lock" /> Locked</span>
          <span className="fle-callout-body">This week opens once you've submitted everything in the week before it.</span>
        </div>
      )}

      <ol className="panel divide-y divide-line overflow-hidden">
        {rows.map((row) => {
          const status = dayStatus(progress, w.id, row.day);
          const body = (
            <>
              <StatusDot status={status} label={DAY_NAMES[row.day][0]} size="size-9" />
              <span className="grid min-w-0 flex-1 gap-x-6 sm:grid-cols-[7rem_minmax(0,1fr)]">
                <span className="text-sm leading-6">
                  <span className="font-semibold">{DAY_NAMES[row.day]}</span>
                  <span className={`ml-2 sm:ml-0 sm:block ${row.day === 'fri' ? 'font-semibold text-fri' : 'text-muted'}`}>{kind(row.day)}</span>
                </span>
                <span className="min-w-0">
                  <span className="block text-[17px] font-semibold leading-6 group-hover:text-accent">{row.title}</span>
                  <span className="block text-sm leading-6 text-muted">{row.detail}</span>
                </span>
              </span>
              {status === 'current' ? (
                <span className="fle-btn fle-btn-primary fle-btn-sm">Start</span>
              ) : status !== 'locked' && <Icon name="chevron" className="size-4 text-muted" />}
            </>
          );
          const line = 'flex items-center gap-4 px-4 py-4 sm:gap-5 sm:px-6';
          return (
            <li key={row.day} className={status === 'locked' ? 'bg-bg text-muted' : ''}>
              {status === 'locked' ? <div className={line}>{body}</div> : <Link to={row.day} className={`group ${line} hover:bg-sunk`}>{body}</Link>}
            </li>
          );
        })}
      </ol>

      {w.extra === 'orientation' && <Suspense fallback={null}><Orientation /></Suspense>}

      <nav className="mt-10 flex justify-between gap-3" aria-label="Weeks">
        {prev ? (
          <Link to={`/weeks/${prev.id}`} className="fle-btn fle-btn-secondary fle-btn-md"><Icon name="back" className="size-4" /> {weekLabel(prev)}</Link>
        ) : <span />}
        {next && (progress.weekUnlocked(next.id) ? (
          <Link to={`/weeks/${next.id}`} className="fle-btn fle-btn-secondary fle-btn-md">{weekLabel(next)} <Icon name="forward" className="size-4" /></Link>
        ) : (
          <span className="inline-flex h-10 items-center gap-2 text-sm font-semibold text-muted"><Icon name="lock" className="size-4" /> {weekLabel(next)}</span>
        ))}
      </nav>
    </>
  );
}
