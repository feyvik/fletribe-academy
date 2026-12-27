import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { MediaPlayer } from '../components/MediaPlayer';
import { SubmissionForm } from '../components/SubmissionForm';
import type { DayKey } from '../data/models';
import { DAY_KEYS, DAY_NAMES, dayLabel, getWeek, neighbour, weekHeading } from '../lib/course';
import { useProgress } from '../lib/progress';
import { dayStatus, dayTitle } from '../lib/status';
import { PageHeader } from '../components/PageHeader';
import { StatusDot } from '../components/StatusDot';

/** One day of a week: a study lesson (Mon–Thu), the Friday assignment, or the Saturday review. */
export default function LessonPage() {
  const { weekId = '', day: dayParam = '' } = useParams();
  const progress = useProgress();
  const w = getWeek(weekId);
  const day = dayParam as DayKey;
  const lesson = w?.lessons.find((l) => l.day === day);
  const title = lesson?.title ?? (day === 'fri' ? w?.assignment.title : 'Weekly review');

  useEffect(() => {
    if (w && title) document.title = `${title} · FLE TRIBE`;
  }, [w, title]);

  if (!w || !DAY_KEYS.includes(day)) return <Navigate to="/" replace />;

  const prev = neighbour(w.id, day, -1);
  const next = neighbour(w.id, day, 1);
  const media = progress.media(`${w.id}-${day}`);

  return (
    <>
      <nav className="mb-5 flex items-center gap-1.5 text-sm text-muted" aria-label="Breadcrumb">
        {/* Phones get one step back; the full trail would take three lines there. */}
        <Icon name="back" className="size-4 sm:hidden" />
        <Link to="/" className="hover:text-fg max-sm:hidden">Dashboard</Link> <Icon name="chevron" className="size-3.5 max-sm:hidden" />
        <Link to={`/weeks/${w.id}`} className="min-w-0 truncate hover:text-fg">{weekHeading(w)}</Link> <Icon name="chevron" className="size-3.5 max-sm:hidden" />
        <span className="text-fg max-sm:hidden" aria-current="page">{DAY_NAMES[day]}</span>
      </nav>

      {!progress.isUnlocked(w.id, day) ? (
        <div className="panel grid max-w-xl gap-4 p-6 sm:p-8">
          <span className="grid size-12 place-items-center rounded-full bg-sunk text-muted"><Icon name="lock" /></span>
          <h1 className="text-2xl font-extrabold">This lesson is locked</h1>
          <p className="m-0 text-muted">Lessons open one at a time. Submit your answers for the lesson before this one to unlock it.</p>
          {progress.nextUp && (
            <Link to={`/weeks/${progress.nextUp.weekId}/${progress.nextUp.day}`} className="fle-btn fle-btn-primary fle-btn-md justify-self-start">
              Go to {dayLabel(progress.nextUp.weekId, progress.nextUp.day)}
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_260px]">
          <div className="min-w-0">
            {lesson ? (
              <>
                <PageHeader eyebrow={`${DAY_NAMES[day]}, research and learn`} title={lesson.title} />
                <MediaPlayer media={media} />
                <section className="rich mt-10">
                  <h2 className="mb-4 text-xl font-bold">What you'll learn</h2>
                  <ul className="max-w-[68ch] list-disc space-y-2 pl-5 marker:text-accent">
                    {lesson.learn.map((item, i) => <li key={i} dangerouslySetInnerHTML={{ __html: item }} />)}
                  </ul>
                </section>
                <section className="mt-10">
                  <h2 className="mb-4 text-xl font-bold">Start your research here</h2>
                  <ul className="flex flex-wrap gap-2">
                    {lesson.resources.map((r) => (
                      <li key={r.url}>
                        <a href={r.url} target="_blank" rel="noopener" className="fle-btn fle-btn-secondary !h-auto min-h-11 px-4 py-2 text-[15px]">
                          {r.label} <Icon name="external" className="size-4 text-muted" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
                <div className="mt-12"><SubmissionForm weekId={w.id} day={day} questions={lesson.research} heading="Research questions" /></div>
              </>
            ) : day === 'fri' ? (
              <>
                <PageHeader tone="coral" eyebrow="Friday assignment, due 23:59" title={w.assignment.title}>{w.assignment.brief}</PageHeader>
                {media && <div className="mb-10"><MediaPlayer media={media} /></div>}
                <section className="rich">
                  <h2 className="mb-4 text-xl font-bold">Done when</h2>
                  <ul className="panel divide-y divide-line">
                    {w.assignment.doneWhen.map((item, i) => (
                      <li key={i} className="flex gap-4 px-5 py-4">
                        <span className="mt-1 size-4 shrink-0 rounded-[4px] border-2 border-fri" aria-hidden="true" />
                        <span className="min-w-0" dangerouslySetInnerHTML={{ __html: item }} />
                      </li>
                    ))}
                  </ul>
                </section>
                <section className="mt-10">
                  <h2 className="mb-2 text-xl font-bold">How to submit</h2>
                  <p className="m-0">{w.assignment.submit}, by 23:59 today.</p>
                  <p className="mt-1 text-muted">Complete the task independently and be ready to discuss it at Saturday's review.</p>
                </section>
                <div className="mt-12"><SubmissionForm weekId={w.id} day="fri" mode="assignment" heading="Submit your assignment" /></div>
              </>
            ) : (
              <>
                <PageHeader tone="lime" eyebrow="Saturday, weekly review" title="Progress & challenges">
                  Bring your submission and your journal. Each student shares what they built, one blocker and one win.
                </PageHeader>
                <section>
                  <h2 className="mb-4 text-xl font-bold">Prepare</h2>
                  <ul className="list-disc space-y-2 pl-5 marker:text-accent">
                    <li>Have your Friday submission open and ready to show.</li>
                    <li>Note one thing that broke and how you fixed it.</li>
                    <li>Bring one question you still can't answer.</li>
                  </ul>
                </section>
                <div className="mt-12"><SubmissionForm weekId={w.id} day="sat" questions={w.review.questions} heading="Your reflection" /></div>
              </>
            )}
          </div>

          {/* The rest of the week, always in reach on wide screens. Smaller screens use Previous / Next below. */}
          <aside className="hidden xl:block">
            <nav className="sticky top-12" aria-label="This week">
              <Link to={`/weeks/${w.id}`} className="mb-3 block px-3 font-display text-base font-bold leading-snug hover:text-accent">{w.title}</Link>
              <ol className="grid gap-0.5">
                {DAY_KEYS.map((d) => {
                  const status = dayStatus(progress, w.id, d);
                  const row = 'flex min-h-12 items-center gap-3 rounded-md px-3 py-2 text-sm leading-5';
                  const body = (
                    <>
                      <StatusDot status={status} label={DAY_NAMES[d][0]} size="size-6" />
                      <span className="min-w-0"><span className="sr-only">{DAY_NAMES[d]}: </span>{dayTitle(w, d)}</span>
                    </>
                  );
                  return (
                    <li key={d}>
                      {status === 'locked' ? <div className={`${row} text-muted`}>{body}</div> : (
                        <Link to={`/weeks/${w.id}/${d}`} aria-current={d === day ? 'page' : undefined}
                              className={`${row} ${d === day ? 'bg-accent-soft font-semibold text-accent' : 'hover:bg-sunk'}`}>{body}</Link>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
          </aside>
        </div>
      )}

      <nav className="mt-14 flex flex-wrap justify-between gap-x-8 gap-y-5 border-t border-line pt-6" aria-label="Lessons">
        {prev ? (
          <Link to={`/weeks/${prev.weekId}/${prev.day}`} className="group">
            <span className="flex items-center gap-1.5 text-sm text-muted"><Icon name="back" className="size-4" /> Previous</span>
            <span className="font-semibold group-hover:text-accent">{dayLabel(prev.weekId, prev.day)}</span>
          </Link>
        ) : <span />}
        {next && (progress.isUnlocked(next.weekId, next.day) ? (
          <Link to={`/weeks/${next.weekId}/${next.day}`} className="group ml-auto text-right">
            <span className="flex items-center justify-end gap-1.5 text-sm text-muted">Next <Icon name="forward" className="size-4" /></span>
            <span className="font-semibold group-hover:text-accent">{dayLabel(next.weekId, next.day)}</span>
          </Link>
        ) : (
          <div className="ml-auto text-right text-muted">
            <span className="flex items-center justify-end gap-1.5 text-sm"><Icon name="lock" className="size-4" /> Submit this lesson to unlock</span>
            <span className="font-semibold">{dayLabel(next.weekId, next.day)}</span>
          </div>
        ))}
      </nav>
    </>
  );
}
