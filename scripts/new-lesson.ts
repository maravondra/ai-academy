/**
 * Creates a draft lesson from docs/lesson-template.md.
 * npm run lesson:new -- --id my-lesson --module advanced --title "My lesson" [--course id] [--order 8]
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { parseArgs } from 'node:util';
import { contentRoot, loadContent } from '../src/utils/content-files.ts';

const { values } = parseArgs({
  options: { id: { type: 'string' }, title: { type: 'string' }, module: { type: 'string' }, course: { type: 'string' }, order: { type: 'string' } },
});
const fail = (text: string): never => {
  console.error(`✗ ${text}`);
  process.exit(1);
};

const { content } = loadContent();
const terminal = process.stdin.isTTY ? createInterface({ input: process.stdin, output: process.stdout }) : undefined;
const ask = async (key: 'id' | 'title' | 'module', question: string): Promise<string> =>
  values[key] ?? (await terminal?.question(`${question}: `)) ?? fail(`--${key} is required`);

const course = values.course ?? content.courses[0]?.data.id ?? fail('no course exists');
const modules = content.modules.filter((m) => m.data.course === course).map((m) => m.data.id);
const module = await ask('module', `Module (${modules.join(', ')})`);
if (!modules.includes(module)) fail(`unknown module "${module}". Available: ${modules.join(', ')}`);
const title = await ask('title', 'Title');
const id = await ask('id', 'ID (lowercase-with-hyphens)');
terminal?.close();
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) fail(`invalid ID "${id}"`);
if (content.lessons.some((l) => l.data.id === id)) fail(`lesson ID "${id}" already exists`);

const orders = content.lessons.filter((l) => l.data.course === course && l.data.module === module).map((l) => l.data.order);
const order = Number(values.order ?? Math.max(0, ...orders) + 1);
if (!Number.isInteger(order) || order < 1) fail('--order must be a positive integer');

const today = new Date();
const date = [today.getFullYear(), today.getMonth() + 1, today.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
const fields: Record<string, string> = { id, course, module, order: String(order), title: JSON.stringify(title), date };
const lesson = readFileSync(join(process.cwd(), 'docs/lesson-template.md'), 'utf8').replace(/<<(\w+)>>/g, (_, key: string) => fields[key] ?? fail(`unknown template field ${key}`));

const file = join(contentRoot, 'lessons', module, `${String(order).padStart(2, '0')}-${id}.md`);
if (existsSync(file)) fail(`${file} already exists`);
mkdirSync(dirname(file), { recursive: true });
writeFileSync(file, lesson);
console.log(`✓ Created draft ${file}\n  Set "status: published" when it is ready and run: npm run validate:content`);
