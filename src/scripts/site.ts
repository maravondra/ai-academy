/** Access to the site root. The artifact build shows pages by hash instead of by path. */
export const shell = document.documentElement.dataset.shell === 'true';
const base = (document.documentElement.dataset.base ?? '/').replace(/\/$/, '');

/** "/courses/a/b/" -> "courses-a-b", "/" -> "home" */
export const routeName = (path: string) => path.replace(/^\/|\/$/g, '').replaceAll('/', '-') || 'home';

export function pageHref(path: string): string {
  const [page = '/', anchor] = path.split('#');
  if (shell) return `#${routeName(page)}${anchor ? `--${anchor}` : ''}`;
  return base + path;
}
export const assetHref = (path: string) => (shell ? `.${path}` : base + path);

export const all = <T extends HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];
export const one = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector);
