import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { PageHeader } from '../components/PageHeader';
import { StatusDot } from '../components/StatusDot';
import type { DayKey, Week } from '../data/models';
import { useAuth } from '../lib/auth';
import { DAY_KEYS, DAY_NAMES, getWeek, isBonus, phases, weekLabel } from '../lib/course';
import { useProgress } from '../lib/progress';
import { dayStatus, dayTitle, daysDone, weekNumber, weekStatus } from '../lib/status';

/** How the program works, one part per brand pillar (brand kit illustrations). */
const guide = [
  {
    art: '/brand/pillars/learn.svg',
    title: 'Learning structure',
    items: [
      ['Monday–Thursday', 'research and learn from the roadmap, building the skills you need to teach yourself.'],
      ['Friday', 'complete and submit your assignment.'],
      ['Saturday', 'weekly review session to discuss progress and challenges.'],
    ],
  },
  {
    art: '/brand/pillars/forge.svg',
    title: 'Assignments & submissions',
    items: [
      ['Every Friday', "a task based on that week's learning."],
      ['On your own', 'complete it independently.'],
      ['By 23:59', 'submit it before the end of the day.'],
      ['At the review', 'be ready to discuss your work.'],
    ],
  },
  {
    art: '/brand/pillars/evolve.svg',
    title: 'How work is reviewed',
    items: [
      ['Works', 'it does what the brief asks.'],
      ['Clean', 'readable, well named, no dead code.'],
      ['Understood', 'you can explain every line.'],
      ['Shipped', 'on time, with a short README.'],
    ],
  },
];

export default function Home() {
  const { profile } = useAuth();
  const progress = useProgress();
  const next = progress.nextUp;
  const week = next && getWeek(next.weekId);
  const firstName = profile?.full_name.split(' ')[0] ?? '';

  useEffect(() => {
    document.title = 'Dashboard · FLE TRIBE';
  }, []);

  return (
    <>
      <PageHeader title={progress.completedCount ? `Welcome back, ${firstName}` : `Welcome, ${firstName}`}>
        {next ? "Here's your next lesson and where you are in the program." : "You've submitted every day of the main course."}
      </PageHeader>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        {next && week ? <NextLesson week={week} day={next.day} started={progress.completedCount > 0} /> : (
          <section className="grid content-between gap-10 rounded-lg bg-brand p-6 text-white sm:p-8">
            <div>
              <h2 className="text-2xl font-extrabold sm:text-3xl">You finished the main course</h2>
              <p className="mt-3 max-w-[52ch] text-white/85">Your certificate is issued once every day has feedback. The bonus courses are now open below.</p>
            </div>
            <Link to="/certificates" className="fle-btn fle-btn-win fle-btn-lg justify-self-start hover:brightness-95">See your certificate</Link>
          </section>
        )}
        <Progress />
      </div>

      {next && week && <ThisWeek week={week} />}

      <section className="mt-14">
        <h2 className="mb-6 text-2xl font-extrabold">Roadmap</h2>
        <div className="grid gap-8">
          {phases.map((phase) => {
            const [month, topic] = phase.name.split(' · ');
            return (
              <div key={phase.name} className="grid gap-3 xl:grid-cols-[200px_minmax(0,1fr)] xl:gap-6">
                <div className="xl:pt-4">
                  <h3 className="text-base font-bold">{month}</h3>
                  {topic && <p className="m-0 text-sm text-muted">{topic}</p>}
                </div>
                <ul className="panel divide-y divide-line overflow-hidden">
                  {phase.weekIds.map((id) => <WeekRow key={id} week={getWeek(id)!} />)}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-14 border-t border-line pt-10">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-2xl font-extrabold">How the program works</h2>
          <Link to="/weeks/w0" className="font-semibold text-accent hover:underline">Read the orientation</Link>
        </div>
        <div className="grid gap-10 md:grid-cols-3 md:gap-8">
          {guide.map((g) => (
            <article key={g.title}>
              <img src={g.art} alt="" width={48} height={48} loading="lazy" className="mb-4 size-12" />
              <h3 className="mb-3 text-lg font-bold">{g.title}</h3>
              <dl className="grid gap-2.5 text-[15px] leading-6">
                {g.items.map(([term, text]) => (
                  <div key={term}><dt className="inline font-semibold">{term}: </dt><dd className="m-0 inline text-muted">{text}</dd></div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

/** The one strong block of brand colour on the page: what to do now. */
function NextLesson({ week, day, started }: { week: Week; day: DayKey; started: boolean }) {
  const lesson = week.lessons.find((l) => l.day === day);
  const detail = lesson ? `${lesson.research.length} research questions` : day === 'fri' ? 'Assignment, due 23:59' : `${week.review.questions.length} reflection questions`;
  return (
    <section className="grid content-between gap-10 rounded-lg bg-brand p-6 text-white sm:p-8" aria-labelledby="next-title">
      <div>
        <p className="m-0 font-semibold text-lime">Up next: {weekLabel(week)}, {DAY_NAMES[day]}</p>
        <h2 id="next-title" className="mt-2 text-2xl font-extrabold tracking-tight sm:text-[2rem]">{dayTitle(week, day)}</h2>
        <p className="mt-2 text-white/85">{detail}</p>
      </div>
      <Link to={`/weeks/${week.id}/${day}`} className="fle-btn fle-btn-win fle-btn-lg justify-self-start hover:brightness-95">
        {started ? 'Continue learning' : `Start ${weekLabel(week)}`} <Icon name="forward" />
      </Link>
    </section>
  );
}

/** Overall progress, and how much of each month is done. */
function Progress() {
  const progress = useProgress();
  const months = phases.filter((p) => !p.weekIds.every(isBonus));
  return (
    <section className="panel p-6" aria-labelledby="progress-title">
      <h2 id="progress-title" className="font-sans text-sm font-semibold text-muted">Your progress</h2>
      <p className="mb-5 mt-1 flex items-baseline gap-2">
        <span className="font-display text-4xl font-extrabold tabular-nums tracking-tight">{progress.percent}%</span>
        <span className="text-sm text-muted">{progress.completedCount} of {progress.totalCount} days</span>
      </p>
      <ul className="grid gap-2.5">
        {months.map((p) => {
          const done = p.weekIds.reduce((n, id) => n + daysDone(progress, id), 0);
          const total = p.weekIds.length * DAY_KEYS.length;
          return (
            <li key={p.name} className="grid grid-cols-[4.5rem_minmax(0,1fr)_2.75rem] items-center gap-3 text-[13px] leading-5">
              <span className="font-semibold">{p.name.split(' · ')[0]}</span>
              <span className="fle-progress-track !h-1.5">
                <span className={`fle-progress-fill block ${done === total ? 'fle-progress-lime' : 'fle-progress-primary'}`} style={{ width: `${(done / total) * 100}%` }} />
              </span>
              <span className="text-right tabular-nums text-muted">{done}/{total}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function ThisWeek({ week }: { week: Week }) {
  const progress = useProgress();
  return (
    <section className="mt-10">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-lg font-bold">This week: {week.title}</h2>
        <Link to={`/weeks/${week.id}`} className="text-sm font-semibold text-accent hover:underline">Open the week</Link>
      </div>
      {/* 1px gaps over the line colour draw the dividers, whatever the number of columns. */}
      <ol className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-3 xl:grid-cols-6">
        {DAY_KEYS.map((day) => {
          const status = dayStatus(progress, week.id, day);
          const body = (
            <>
              <StatusDot status={status} label={DAY_NAMES[day][0]} size="size-7" />
              <span className="min-w-0">
                <span className={`block text-[13px] font-semibold leading-5 ${day === 'fri' ? 'text-fri' : 'text-muted'}`}>{DAY_NAMES[day]}{day === 'fri' ? ' assignment' : ''}</span>
                <span className="block text-sm font-semibold leading-5 group-hover:text-accent">{dayTitle(week, day)}</span>
              </span>
            </>
          );
          const cell = 'flex h-full items-center gap-3 p-4 xl:flex-col xl:items-start';
          return (
            <li key={day} className={status === 'locked' ? 'bg-bg text-muted' : 'bg-surface'}>
              {status === 'locked' ? <div className={cell}>{body}</div> : <Link to={`/weeks/${week.id}/${day}`} className={`group ${cell}`}>{body}</Link>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function WeekRow({ week }: { week: Week }) {
  const progress = useProgress();
  const status = weekStatus(progress, week.id);
  const count = daysDone(progress, week.id);
  const body = (
    <>
      <StatusDot status={status} label={weekNumber(week)} />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold leading-6 group-hover:text-accent">{week.title}</span>
        <span className="block text-sm leading-5 text-muted">
          {week.track === 'bonus' ? 'Optional bonus course' : weekLabel(week)}
          {count > 0 && status !== 'done' && `, ${count} of 6 days submitted`}
        </span>
      </span>
    </>
  );
  const row = 'flex min-h-16 items-center gap-4 px-4 py-3 sm:px-5';
  return (
    <li>
      {status === 'locked' ? <div className={`${row} text-muted`}>{body}</div> : (
        <Link to={`/weeks/${week.id}`} className={`group ${row} hover:bg-sunk`}>{body}<Icon name="chevron" className="size-4 text-muted" /></Link>
      )}
    </li>
  );
}
