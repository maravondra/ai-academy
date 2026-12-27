import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { courseSchema, glossarySchema, lessonSchema, moduleSchema } from './utils/schemas.ts';

/** Entry IDs come from the metadata, never from file names, so files can be renamed freely. */
const generateId = ({ data }: { data: Record<string, unknown> }) => String(data.id);

export const collections = {
  courses: defineCollection({ loader: glob({ base: './src/content/courses', pattern: '*.yaml', generateId }), schema: courseSchema }),
  modules: defineCollection({
    loader: glob({ base: './src/content/modules', pattern: '**/*.yaml', generateId: ({ data }) => `${data.course}/${data.id}` }),
    schema: moduleSchema,
  }),
  lessons: defineCollection({ loader: glob({ base: './src/content/lessons', pattern: '**/*.md', generateId }), schema: lessonSchema }),
  glossary: defineCollection({ loader: file('src/content/glossary/cs.yaml'), schema: glossarySchema }),
};
