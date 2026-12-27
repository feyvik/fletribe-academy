import { Icon } from './Icon';

export type Status = 'done' | 'current' | 'open' | 'locked';

const STYLE: Record<Status, string> = {
  done: 'bg-lime text-ink',
  current: 'bg-primary text-on-primary',
  open: 'border border-line-strong text-fg',
  locked: 'bg-sunk text-muted',
};
const WORDS: Record<Status, string> = { done: 'Done', current: 'Up next', open: 'Open', locked: 'Locked' };

/** The round marker used everywhere for a week or a day: a tick when done, a padlock when locked, otherwise its label. */
export function StatusDot({ status, label, size = 'size-8' }: { status: Status; label: string; size?: string }) {
  return (
    <span className={`relative grid shrink-0 place-items-center rounded-full text-xs font-bold tabular-nums ${size} ${STYLE[status]}`}>
      {status === 'done' ? <Icon name="check" className="size-4" /> : status === 'locked' ? <Icon name="lock" className="size-3.5" /> : <span aria-hidden="true">{label}</span>}
      <span className="sr-only">{WORDS[status]}: </span>
    </span>
  );
}
