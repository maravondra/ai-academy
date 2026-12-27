/**
 * Used only by the artifact build (scripts/build-artifact.ts), where all pages live under one address.
 * Each page is a separate JSON file. The hash names the page, "--" separates an anchor inside it.
 */
import { one, shell } from './site.ts';

export function startRouter(onChange: () => void): void {
  if (!shell) return;
  let current = '';

  const scrollToAnchor = (id: string) => document.getElementById(id)?.scrollIntoView();

  const show = async (first: boolean) => {
    const [name = '', anchor] = decodeURIComponent(location.hash.slice(1)).split('--');
    const route = name || 'home';
    if (route !== current) {
      const response = await fetch(`./pages/${encodeURIComponent(route)}.json`).catch(() => undefined);
      const page = response?.ok ? await response.json().catch(() => undefined) : undefined;
      const view = one('#view')!;
      if (page) {
        view.innerHTML = page.html;
        document.title = page.title;
        current = route;
      } else if (first) {
        current = 'home';
      } else {
        view.querySelector('main')!.innerHTML = '<div class="page"><h1>Stránku se nepodařilo načíst</h1><p><a href="#home">Zpět na kurz</a></p></div>';
        current = '';
      }
      document.body.classList.remove('menu-open');
      onChange();
      if (!first) {
        scrollTo(0, 0);
        one('#content')?.focus({ preventScroll: true });
      }
    }
    if (anchor) scrollToAnchor(anchor);
  };

  document.addEventListener('click', (event) => {
    const link = (event.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
    if (!link) return;
    const id = decodeURIComponent(link.hash.slice(1));
    if (!document.getElementById(id)) return; // It is a page, let the hash change.
    event.preventDefault();
    scrollToAnchor(id);
  });
  addEventListener('hashchange', () => void show(false));
  if (location.hash.length > 1) void show(true);
  else current = 'home';
}
