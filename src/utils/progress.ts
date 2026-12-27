/** Pure progress logic. Storage and DOM access live in src/scripts. */
export interface Progress {
  version: 1;
  /** Lesson ID -> ISO time of completion. */
  completed: Record<string, string>;
  /** Course ID -> ID of the last opened lesson. */
  lastVisited: Record<string, string>;
}

export const emptyProgress = (): Progress => ({ version: 1, completed: {}, lastVisited: {} });

const isStringMap = (value: unknown): value is Record<string, string> =>
  typeof value === 'object' && value !== null && !Array.isArray(value) && Object.values(value).every((v) => typeof v === 'string');

/** Returns undefined when the text is not a valid progress export. */
export function parseProgress(json: string | null): Progress | undefined {
  try {
    const value = JSON.parse(json ?? '');
    if (value?.version !== 1 || !isStringMap(value.completed) || !isStringMap(value.lastVisited)) return undefined;
    return { version: 1, completed: { ...value.completed }, lastVisited: { ...value.lastVisited } };
  } catch {
    return undefined;
  }
}

export function setCompleted(progress: Progress, lessonId: string, done: boolean, now = new Date()): Progress {
  const completed = { ...progress.completed };
  if (done) completed[lessonId] ??= now.toISOString();
  else delete completed[lessonId];
  return { ...progress, completed };
}

export const visit = (progress: Progress, course: string, lessonId: string): Progress => ({
  ...progress,
  lastVisited: { ...progress.lastVisited, [course]: lessonId },
});

export interface LessonSummary {
  id: string;
  minutes: number;
}

/** Counts only lessons that exist now, so removed lessons never distort the numbers. */
export function summarize(progress: Progress, lessons: LessonSummary[]) {
  const open = lessons.filter((lesson) => !(lesson.id in progress.completed));
  const done = lessons.length - open.length;
  return {
    total: lessons.length,
    done,
    percent: lessons.length ? Math.round((done / lessons.length) * 100) : 0,
    remainingMinutes: open.reduce((sum, lesson) => sum + lesson.minutes, 0),
  };
}

/** The last visited lesson if it is unfinished, otherwise the next unfinished one after it. */
export function continueWith<T extends LessonSummary>(progress: Progress, course: string, lessons: T[]): T | undefined {
  const last = Math.max(0, lessons.findIndex((lesson) => lesson.id === progress.lastVisited[course]));
  const ordered = [...lessons.slice(last), ...lessons.slice(0, last)];
  return ordered.find((lesson) => !(lesson.id in progress.completed));
}
