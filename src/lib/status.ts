import type { Status } from '../components/StatusDot';
import type { DayKey, Week } from '../data/models';
import { DAY_KEYS } from './course';
import type { useProgress } from './progress';

type Progress = ReturnType<typeof useProgress>;

export function dayStatus(progress: Progress, weekId: string, day: DayKey): Status {
  if (progress.isDone(weekId, day)) return 'done';
  if (progress.nextUp?.weekId === weekId && progress.nextUp.day === day) return 'current';
  return progress.isUnlocked(weekId, day) ? 'open' : 'locked';
}

export function weekStatus(progress: Progress, weekId: string): Status {
  if (progress.weekDone(weekId)) return 'done';
  if (progress.nextUp?.weekId === weekId) return 'current';
  return progress.weekUnlocked(weekId) ? 'open' : 'locked';
}

export const daysDone = (progress: Progress, weekId: string) => DAY_KEYS.filter((d) => progress.isDone(weekId, d)).length;

/** "07" → "7", for the round week markers. */
export const weekNumber = (week: Week) => week.number.replace(/^0(?=\d)/, '');

/** The title of any day in a week, including the Friday assignment and Saturday review. */
export function dayTitle(week: Week, day: DayKey): string {
  if (day === 'fri') return week.assignment.title;
  if (day === 'sat') return 'Weekly review';
  return week.lessons.find((l) => l.day === day)?.title ?? '';
}
