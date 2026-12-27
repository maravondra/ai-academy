/**
 * Repacks dist/ for hosting under a single address (Claude artifact).
 * Every page stays a separate file; index.html holds the shell and the home page.
 */
import { cpSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist');
const out = join(process.cwd(), 'dist-artifact');
const routeName = (path: string) => path.replace(/^\/|\/$/g, '').replaceAll('/', '-') || 'home';
/** Turns links between pages into #page or #page--anchor. */
const rewrite = (html: string) =>
  html.replace(/href="(\/(?!assets|vendor)[^"#]*)(?:#([^"]*))?"/g, (_, path: string, anchor?: string) => `href="#${routeName(path)}${anchor ? `--${anchor}` : ''}"`);

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'pages'), { recursive: true });
for (const item of ['assets', 'vendor', 'search-index.json']) cpSync(join(dist, item), join(out, item), { recursive: true });

const files = globSync('**/index.html', { cwd: dist });
for (const file of files) {
  const source = readFileSync(join(dist, file), 'utf8');
  const title = /<title>([^<]*)<\/title>/.exec(source)![1]!;
  const html = /<div id="view">([\s\S]*)<\/div>\s*<footer class="site-footer">/.exec(source)![1]!;
  const name = routeName(file.replace(/index\.html$/, ''));
  writeFileSync(join(out, 'pages', `${name}.json`), JSON.stringify({ title, html: rewrite(html) }));
}

const search = 'Interaktivní český kurz o návrhu, testování a údržbě AI Agent Skills pro Claude Code a GitHub Copilot. Obsahuje lekce v modulech, ukázky kódu, diagramy, cvičení, kvízy, vyhledávání, slovníček a sledování postupu. Vzhledem připomíná technickou dokumentaci s měřítkem postupu, světlý i tmavý režim.';
const index = rewrite(readFileSync(join(dist, 'index.html'), 'utf8'))
  .replace('<html ', '<html data-shell="true" ')
  .replace('</title>', `</title><meta name="claude:search" content="${search}">`)
  .replace(/(href|src)="\/(assets|vendor)\//g, '$1="./$2/');
writeFileSync(join(out, 'index.html'), index);
console.log(`✓ dist-artifact is ready: ${files.length} pages.`);
