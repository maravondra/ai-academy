/** Checks internal links, anchors and assets in the built site. */
import { existsSync, globSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist');
const base = (process.env.BASE_PATH ?? '/').replace(/\/$/, '');
const pages = globSync('**/*.html', { cwd: dist });
const html = new Map(pages.map((page) => [page, readFileSync(join(dist, page), 'utf8')]));
const decode = (value: string) => decodeURIComponent(value.replace(/&amp;/g, '&').replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code))));
const problems = new Set<string>();

for (const [page, source] of html) {
  for (const [, raw] of source.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    if (/^(?:[a-z]+:|\/\/)/i.test(raw!)) continue;
    const [path = '', hash = ''] = decode(raw!).split('#');
    if (path && !path.startsWith(`${base}/`)) { problems.add(`${page}: ${raw} is outside the site base`); continue; }
    let target = path ? path.slice(base.length + 1) : page;
    if (path && (target === '' || target.endsWith('/'))) target += 'index.html';
    if (!existsSync(join(dist, target)) || !statSync(join(dist, target)).isFile()) problems.add(`${page}: broken link ${raw}`);
    else if (hash && html.has(target) && !html.get(target)!.includes(`id="${hash}"`)) problems.add(`${page}: missing anchor ${raw}`);
  }
}
for (const problem of problems) console.error(`✗ ${problem}`);
if (problems.size) process.exit(1);
console.log(`✓ Internal links are valid in ${pages.length} pages.`);
