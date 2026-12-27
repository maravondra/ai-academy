import { getCollection } from 'astro:content';
import { lessonPath } from '../utils/catalog.ts';
import { getCatalog } from '../utils/content.ts';
import { markdownToText, type SearchEntry } from '../utils/search.ts';

export async function GET() {
  const entries = await getCollection('lessons');
  const lessons: SearchEntry[] = (await getCatalog()).flatMap((course) =>
    course.modules.flatMap((module) =>
      module.lessons.filter((lesson) => lesson.status === 'published').map((lesson) => {
        const body = entries.find((entry) => entry.data.id === lesson.id)?.body ?? '';
        return {
          path: lessonPath(lesson),
          title: lesson.title,
          context: module.title,
          headings: [...body.matchAll(/^#{2,3} (.+)$/gm)].map((match) => match[1]!.replace(/`/g, '')),
          tags: lesson.tags,
          text: `${lesson.description} ${markdownToText(body)}`,
        };
      }),
    ),
  );
  const terms: SearchEntry[] = (await getCollection('glossary')).map(({ id, data }) => ({
    path: `/glossary/#${id}`, title: data.term, context: 'Slovníček', headings: [], tags: [], text: data.definition,
  }));
  return new Response(JSON.stringify([...lessons, ...terms]), { headers: { 'Content-Type': 'application/json' } });
}
