import { getCollection } from 'astro:content';
import { buildCatalog } from './catalog.ts';

export async function getCatalog() {
  const [courses, modules, lessons] = await Promise.all([
    getCollection('courses'),
    getCollection('modules'),
    getCollection('lessons'),
  ]);
  return buildCatalog(courses.map((c) => c.data), modules.map((m) => m.data), lessons.map((l) => l.data));
}

export const url = (path: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + path;
