/** Reads content directly from disk. Shared by the validator, the build hook and the Markdown plugins. */
import { existsSync, globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import type { z } from 'astro/zod';
import { courseSchema, glossarySchema, lessonSchema, moduleSchema, quizSchema } from './schemas.ts';
import { validateRelations, type ContentSet, type Located } from './validation.ts';

export const contentRoot = join(process.cwd(), 'src/content');
export const examplesRoot = join(process.cwd(), 'public/examples');

export function splitFrontmatter(source: string): { frontmatter: unknown; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
  if (!match) throw new Error('missing YAML frontmatter');
  return { frontmatter: parse(match[1]!), body: match[2]! };
}

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

export function loadContent(root = contentRoot): { content: ContentSet; problems: string[] } {
  const problems: string[] = [];
  const check = <S extends z.ZodType>(schema: S, value: unknown, label: string): z.infer<S> | undefined => {
    const result = schema.safeParse(value);
    if (result.success) return result.data;
    for (const issue of result.error.issues) {
      problems.push(`${label}: ${issue.path.join('.') || '(root)'} – ${issue.message}`);
    }
    return undefined;
  };
  const read = <S extends z.ZodType>(pattern: string, schema: S): Located<z.infer<S>>[] =>
    globSync(pattern, { cwd: root }).sort().flatMap((file) => {
      try {
        const source = readFileSync(join(root, file), 'utf8');
        const { frontmatter, body } = file.endsWith('.md')
          ? splitFrontmatter(source)
          : { frontmatter: parse(source), body: '' };
        const data = check(schema, frontmatter, file);
        return data ? [{ file, data, body }] : [];
      } catch (error) {
        problems.push(`${file}: ${message(error)}`);
        return [];
      }
    });

  const courses = read('courses/*.yaml', courseSchema);
  const modules = read('modules/**/*.yaml', moduleSchema);
  const lessons = read('lessons/**/*.md', lessonSchema);

  const glossary = globSync('glossary/*.yaml', { cwd: root }).flatMap((file) =>
    Object.entries((parse(readFileSync(join(root, file), 'utf8')) ?? {}) as Record<string, unknown>).flatMap(
      ([id, value]) => {
        const data = check(glossarySchema, value, `${file} "${id}"`);
        return data ? [{ id, lesson: data.lesson }] : [];
      },
    ),
  );

  return { content: { courses, modules, lessons, glossary }, problems };
}

/** Checks lesson bodies: internal links, included example files and quizzes. */
export function validateBodies({ lessons, glossary = [] }: ContentSet): string[] {
  const problems: string[] = [];
  const visible = new Set(lessons.filter((l) => l.data.status !== 'draft').map((l) => l.data.id));
  const terms = new Set(glossary.map((entry) => entry.id));

  for (const { file, body = '' } of lessons) {
    const fences = [...body.matchAll(/^(`{3,})(\w*)([^\n]*)\n([\s\S]*?)^\1[ \t]*$/gm)];
    for (const [, , lang, meta, code] of fences) {
      const include = /(?:^|\s)file=(\S+)/.exec(meta!)?.[1];
      if (include && !existsSync(join(examplesRoot, include))) problems.push(`${file}: missing example file "${include}"`);
      if (lang === 'quiz') {
        try {
          const result = quizSchema.safeParse(parse(code!));
          if (!result.success) for (const issue of result.error.issues)
            problems.push(`${file}: quiz ${issue.path.join('.')} – ${issue.message}`);
        } catch (error) {
          problems.push(`${file}: quiz is not valid YAML – ${message(error)}`);
        }
      }
    }
    const prose = body.replace(/^(`{3,})[\s\S]*?^\1[ \t]*$/gm, '').replace(/`[^`\n]*`/g, '');
    for (const [, target] of prose.matchAll(/\]\(([^)\s]+)\)/g)) {
      const [scheme, rest = ''] = target!.split(/:(.*)/s);
      const id = rest.split('#')[0]!;
      if (scheme === 'lesson' && !visible.has(id)) problems.push(`${file}: broken link to lesson "${id}"`);
      else if (scheme === 'glossary' && !terms.has(id)) problems.push(`${file}: broken link to glossary term "${id}"`);
      else if (!/^(https?:|mailto:|lesson:|glossary:|#)/.test(target!))
        problems.push(`${file}: use lesson:<id> or glossary:<id> instead of "${target}"`);
    }
  }
  return problems;
}

export function validateContent(root = contentRoot): { content: ContentSet; problems: string[] } {
  const { content, problems } = loadContent(root);
  return { content, problems: [...problems, ...validateRelations(content), ...validateBodies(content)] };
}
