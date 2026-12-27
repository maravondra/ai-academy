import { one } from './site.ts';
import { handleProgressClick, renderProgress, setupProgressPage } from './progress-ui.ts';
import { renderDiagrams, setupLesson } from './lesson-ui.ts';
import { openSearch } from './search-ui.ts';
import { startRouter } from './router.ts';

function setupPage(): void {
  setupLesson();
  setupProgressPage();
}

function toggleTheme(): void {
  const root = document.documentElement;
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  try {
    localStorage.setItem('asa:theme', root.dataset.theme);
  } catch {
    // The choice lasts until the page is closed.
  }
}

function toggleMenu(open = !document.body.classList.contains('menu-open')): void {
  document.body.classList.toggle('menu-open', open);
  one('[data-menu]')?.setAttribute('aria-expanded', String(open));
}

document.addEventListener('click', (event) => {
  const target = event.target as HTMLElement;
  if (target.closest('[data-theme-toggle]')) toggleTheme();
  else if (target.closest('[data-menu]')) toggleMenu();
  else if (target.closest('[data-search-open]')) openSearch();
  else if (target.closest('[data-close]')) target.closest('dialog')?.close();
  else void handleProgressClick(target);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') toggleMenu(false);
  const typing = (event.target as Element).closest?.('input, textarea');
  if ((event.key === '/' && !typing) || (event.key === 'k' && (event.ctrlKey || event.metaKey))) {
    event.preventDefault();
    openSearch();
  }
});
// Another tab may change progress.
addEventListener('storage', renderProgress);
// Diagrams carry fixed colors, so they are drawn again when the theme changes.
new MutationObserver(() => void renderDiagrams()).observe(document.documentElement, { attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => void renderDiagrams());

setupPage();
startRouter(setupPage);
