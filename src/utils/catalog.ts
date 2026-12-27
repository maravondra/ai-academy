import type { Course, Lesson, Module } from './schemas.ts';

export interface ModuleNode extends Module {
  lessons: Lesson[];
}
export interface CourseNode extends Course {
  modules: ModuleNode[];
  /** Published lessons in reading order. Used for statistics and previous/next links. */
  lessons: Lesson[];
  totalMinutes: number;
}

export const coursePath = (course: string) => `/courses/${course}/`;
export const lessonPath = (lesson: Pick<Lesson, 'id' | 'course'>) => `/courses/${lesson.course}/${lesson.id}/`;

const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;

/** Builds the whole navigation tree from content. Drafts and modules without visible lessons are left out. */
export function buildCatalog(courses: Course[], modules: Module[], lessons: Lesson[]): CourseNode[] {
  return courses
    .filter((course) => course.status !== 'draft')
    .sort(byOrder)
    .map((course) => {
      const nodes = modules
        .filter((module) => module.course === course.id)
        .sort(byOrder)
        .map((module) => ({
          ...module,
          lessons: lessons
            .filter((l) => l.course === course.id && l.module === module.id && l.status !== 'draft')
            .sort(byOrder),
        }))
        .filter((module) => module.lessons.length > 0);
      const published = nodes.flatMap((module) => module.lessons).filter((l) => l.status === 'published');
      return {
        ...course,
        modules: nodes,
        lessons: published,
        totalMinutes: published.reduce((sum, l) => sum + l.estimatedMinutes, 0),
      };
    });
}

export function getNeighbours(course: CourseNode, lessonId: string) {
  const index = course.lessons.findIndex((lesson) => lesson.id === lessonId);
  if (index === -1) return { number: undefined, previous: undefined, next: undefined };
  return { number: index + 1, previous: course.lessons[index - 1], next: course.lessons[index + 1] };
}
