import type { Course, Lesson, Module } from '../src/utils/schemas.ts';
import { courseSchema, lessonSchema, moduleSchema } from '../src/utils/schemas.ts';

export const course = (data: Partial<Course> = {}): Course =>
  courseSchema.parse({ id: 'c', title: 'C', description: 'd', order: 1, status: 'published', learningObjectives: ['x'], ...data });
export const module = (data: Partial<Module> = {}): Module =>
  moduleSchema.parse({ id: 'm', course: 'c', title: 'M', description: 'd', order: 1, ...data });
export const rawLesson = (data: Record<string, unknown> = {}) => ({
  id: 'l', course: 'c', module: 'm', order: 1, title: 'L', description: 'd', difficulty: 'beginner',
  estimatedMinutes: 10, version: '1.0', status: 'published', learningObjectives: ['x'], lastReviewed: '2026-01-01', ...data,
});
export const lesson = (data: Partial<Lesson> = {}): Lesson => lessonSchema.parse(rawLesson(data));
