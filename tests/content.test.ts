import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { buildCatalog, getNeighbours } from '../src/utils/catalog.ts';
import { contentRoot, validateContent } from '../src/utils/content-files.ts';
import { lessonSchema, quizSchema } from '../src/utils/schemas.ts';
import { validateRelations } from '../src/utils/validation.ts';
import { course, lesson, module, rawLesson } from './helpers.ts';

const located = <T>(items: T[]) => items.map((data, index) => ({ file: `file-${index}`, data }));
const relations = (lessons: ReturnType<typeof lesson>[]) =>
  validateRelations({ courses: located([course()]), modules: located([module()]), lessons: located(lessons) });

test('repository content is valid and covers the initial curriculum', () => {
  const { content, problems } = validateContent();
  assert.deepEqual(problems, []);
  const [first] = buildCatalog(...([content.courses, content.modules, content.lessons].map((set) => set.map((i) => i.data)) as Parameters<typeof buildCatalog>));
  assert.ok(first!.modules.length >= 5);
  assert.ok(first!.lessons.length >= 25);
});

test('schema rejects missing, malformed and unknown metadata', () => {
  assert.ok(lessonSchema.safeParse(rawLesson()).success);
  for (const bad of [{ title: undefined }, { id: 'Bad ID' }, { version: 1 }, { status: 'ready' }, { learningObjectives: [] }, { lastReviewed: 'soon' }, { extra: 1 }]) {
    assert.equal(lessonSchema.safeParse(rawLesson(bad)).success, false, JSON.stringify(bad));
  }
});

test('quiz needs a correct option and an explanation for each option', () => {
  const options = [{ text: 'a', correct: true, why: 'y' }, { text: 'b', why: 'n' }];
  assert.ok(quizSchema.safeParse({ question: 'q', options }).success);
  assert.equal(quizSchema.safeParse({ question: 'q', options: options.map((o) => ({ ...o, correct: false })) }).success, false);
  assert.equal(quizSchema.safeParse({ question: 'q', options: [options[0], { text: 'b' }] }).success, false);
});

test('relations: duplicates, unknown references, drafts and cycles are reported', () => {
  assert.deepEqual(relations([lesson({ id: 'a' }), lesson({ id: 'b', order: 2, prerequisites: ['a'] })]), []);
  const has = (lessons: ReturnType<typeof lesson>[], text: RegExp) => assert.match(relations(lessons).join('\n'), text);
  has([lesson({ id: 'a' }), lesson({ id: 'a', order: 2 })], /duplicate lesson ID "a"/);
  has([lesson({ id: 'a' }), lesson({ id: 'b' })], /duplicate lesson order/);
  has([lesson({ module: 'nope' })], /unknown module "nope"/);
  has([lesson({ course: 'nope' })], /unknown course "nope"/);
  has([lesson({ prerequisites: ['nope'] })], /unknown prerequisite "nope"/);
  has([lesson({ id: 'a', status: 'draft' }), lesson({ id: 'b', order: 2, prerequisites: ['a'] })], /requires draft lesson/);
  has([lesson({ id: 'a', prerequisites: ['b'] }), lesson({ id: 'b', order: 2, prerequisites: ['a'] })], /cycle: a -> b -> a/);
});

test('broken content files are detected on disk', () => {
  const root = mkdtempSync(join(tmpdir(), 'academy-'));
  try {
    cpSync(contentRoot, root, { recursive: true });
    const file = join(root, 'lessons/architecture/06-assets-and-templates.md');
    const source = readFileSync(file, 'utf8');
    writeFileSync(file, source.replace(/^title:.*\n/m, ''));
    assert.match(validateContent(root).problems.join('\n'), /06-assets-and-templates\.md: title/);
    writeFileSync(file, `${source}\n[x](lesson:missing)\n[y](/courses/a/)\n\n\`\`\`text file=missing.txt\n\`\`\`\n`);
    const problems = validateContent(root).problems.join('\n');
    assert.match(problems, /broken link to lesson "missing"/);
    assert.match(problems, /instead of "\/courses\/a\/"/);
    assert.match(problems, /missing example file "missing\.txt"/);
  } finally {
    rmSync(root, { recursive: true });
  }
});

test('catalog hides drafts, keeps deprecated lessons out of statistics and follows order', () => {
  const [result] = buildCatalog([course()], [module({ id: 'second', order: 2 }), module(), module({ id: 'empty', order: 3 })], [
    lesson({ id: 'c', module: 'second' }), lesson({ id: 'b', order: 2 }), lesson({ id: 'a' }),
    lesson({ id: 'old', order: 3, status: 'deprecated' }), lesson({ id: 'wip', order: 4, status: 'draft' }),
  ]);
  assert.deepEqual(result!.lessons.map((l) => l.id), ['a', 'b', 'c']);
  assert.deepEqual(result!.modules.map((m) => m.lessons.map((l) => l.id)), [['a', 'b', 'old'], ['c']]);
  assert.equal(result!.totalMinutes, 30);
  const { number, previous, next } = getNeighbours(result!, 'b');
  assert.deepEqual([number, previous?.id, next?.id], [2, 'a', 'c']);
  assert.equal(getNeighbours(result!, 'old').next, undefined);
});
