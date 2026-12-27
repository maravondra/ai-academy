import { z } from 'astro/zod';

/** Stable identifier used in URLs, prerequisites and saved progress. */
const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'must be lowercase words separated by single hyphens');
const text = z.string().trim().min(1);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'must be a quoted date "YYYY-MM-DD"');
const language = z.string().regex(/^[a-z]{2}$/).default('cs');

export const statusSchema = z.enum(['draft', 'published', 'deprecated']);
export const difficultySchema = z.enum(['beginner', 'intermediate', 'advanced']);

export const courseSchema = z.strictObject({
  id,
  title: text,
  description: text,
  order: z.number().int().positive(),
  status: statusSchema,
  language,
  audience: text.optional(),
  learningObjectives: z.array(text).min(1),
});

export const moduleSchema = z.strictObject({
  id,
  course: id,
  title: text,
  description: text,
  order: z.number().int().positive(),
});

export const lessonSchema = z.strictObject({
  id,
  course: id,
  module: id,
  order: z.number().int().positive(),
  title: text,
  description: text,
  difficulty: difficultySchema,
  estimatedMinutes: z.number().int().positive(),
  version: z.string().regex(/^\d+\.\d+$/, 'must be a quoted version such as "1.0"'),
  status: statusSchema,
  language,
  tags: z.array(id).default([]),
  prerequisites: z.array(id).default([]),
  learningObjectives: z.array(text).min(1),
  lastReviewed: isoDate,
  /** Set when a part of the lesson could not be verified in practice. */
  needsVerification: text.optional(),
  /** Set on deprecated lessons: ID of the lesson that replaces this one. */
  replacedBy: id.optional(),
  references: z.array(z.strictObject({ title: text, url: z.url() })).default([]),
});

export const glossarySchema = z.strictObject({
  term: text,
  definition: text,
  lesson: id.optional(),
});

/** Content of a ```quiz block. */
export const quizSchema = z
  .strictObject({
    question: text,
    options: z.array(z.strictObject({ text, correct: z.boolean().default(false), why: text })).min(2),
  })
  .refine((quiz) => quiz.options.some((option) => option.correct), 'at least one option must be correct');

export type Course = z.infer<typeof courseSchema>;
export type Module = z.infer<typeof moduleSchema>;
export type Lesson = z.infer<typeof lessonSchema>;
export type Quiz = z.infer<typeof quizSchema>;
