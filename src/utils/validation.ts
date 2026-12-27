import type { Course, Lesson, Module } from './schemas.ts';

export interface Located<T> {
  file: string;
  data: T;
  body?: string;
}
export interface ContentSet {
  courses: Located<Course>[];
  modules: Located<Module>[];
  lessons: Located<Lesson>[];
  glossary?: { id: string; lesson?: string | undefined }[];
}

/** Checks relations between content files. Shape of a single file is checked by the schemas. */
export function validateRelations({ courses, modules, lessons, glossary = [] }: ContentSet): string[] {
  const problems: string[] = [];
  const unique = <T>(items: Located<T>[], key: (data: T) => string, label: string) => {
    const seen = new Map<string, string>();
    for (const { file, data } of items) {
      const value = key(data);
      const first = seen.get(value);
      if (first) problems.push(`${file}: duplicate ${label} "${value}", already used in ${first}`);
      else seen.set(value, file);
    }
    return seen;
  };

  const courseIds = unique(courses, (c) => c.id, 'course ID');
  const moduleIds = unique(modules, (m) => `${m.course}/${m.id}`, 'module');
  const lessonIds = unique(lessons, (l) => l.id, 'lesson ID');
  unique(modules, (m) => `${m.course}#${m.order}`, 'module order');
  unique(lessons.filter((l) => l.data.status === 'published'), (l) => `${l.course}/${l.module}#${l.order}`, 'lesson order');

  for (const { file, data } of modules) {
    if (!courseIds.has(data.course)) problems.push(`${file}: unknown course "${data.course}"`);
  }

  const byId = new Map(lessons.map((lesson) => [lesson.data.id, lesson.data]));
  for (const { file, data } of lessons) {
    if (!courseIds.has(data.course)) problems.push(`${file}: unknown course "${data.course}"`);
    else if (!moduleIds.has(`${data.course}/${data.module}`))
      problems.push(`${file}: unknown module "${data.module}" in course "${data.course}"`);
    if (data.replacedBy && !lessonIds.has(data.replacedBy))
      problems.push(`${file}: replacedBy points to unknown lesson "${data.replacedBy}"`);
    for (const id of data.prerequisites) {
      const target = byId.get(id);
      if (!target) problems.push(`${file}: unknown prerequisite "${id}"`);
      else if (id === data.id) problems.push(`${file}: lesson cannot be its own prerequisite`);
      else if (target.status === 'draft' && data.status === 'published')
        problems.push(`${file}: published lesson requires draft lesson "${id}"`);
    }
  }
  const cycle = findCycle(byId);
  if (cycle) problems.push(`prerequisites form a cycle: ${cycle.join(' -> ')}`);

  for (const entry of glossary) {
    if (entry.lesson && byId.get(entry.lesson)?.status !== 'published')
      problems.push(`glossary "${entry.id}": lesson "${entry.lesson}" is not published`);
  }
  return problems;
}

function findCycle(lessons: Map<string, Lesson>): string[] | undefined {
  const finished = new Set<string>();
  const walk = (id: string, path: string[]): string[] | undefined => {
    if (path.includes(id)) return [...path.slice(path.indexOf(id)), id];
    if (finished.has(id)) return undefined;
    for (const next of lessons.get(id)?.prerequisites ?? []) {
      if (next === id) continue; // reported separately
      const cycle = walk(next, [...path, id]);
      if (cycle) return cycle;
    }
    finished.add(id);
    return undefined;
  };
  for (const id of lessons.keys()) {
    const cycle = walk(id, []);
    if (cycle) return cycle;
  }
  return undefined;
}
