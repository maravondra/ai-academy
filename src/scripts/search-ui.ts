import { search, type SearchEntry } from '../utils/search.ts';
import { plural } from '../utils/format.ts';
import { assetHref, one, pageHref } from './site.ts';

let index: Promise<SearchEntry[]> | undefined;
const dialog = one<HTMLDialogElement>('[data-search]')!;
const input = dialog.querySelector('input')!;
const list = dialog.querySelector('ul')!;
const status = dialog.querySelector<HTMLElement>('.search-status')!;

export function openSearch(): void {
  index ??= fetch(assetHref('/search-index.json')).then((response) => {
    if (!response.ok) throw new Error(String(response.status));
    return response.json();
  });
  if (!dialog.open) dialog.showModal();
  input.select();
}

async function update(): Promise<void> {
  const query = input.value.trim();
  list.replaceChildren();
  if (query.length < 2) {
    status.textContent = 'Napište alespoň dva znaky.';
    return;
  }
  try {
    const results = search(await index!, query);
    if (query !== input.value.trim()) return;
    status.textContent = results.length ? plural(results.length, 'výsledek', 'výsledky', 'výsledků') : 'Nic jsme nenašli. Zkuste kratší nebo anglický výraz.';
    list.replaceChildren(
      ...results.map((result) => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = pageHref(result.path);
        const context = document.createElement('small');
        context.textContent = result.context;
        const title = document.createElement('strong');
        title.textContent = result.title;
        const text = document.createElement('small');
        text.textContent = result.excerpt;
        link.append(context, title, text);
        item.append(link);
        return item;
      }),
    );
  } catch {
    index = undefined;
    status.textContent = 'Hledání se nepodařilo načíst. Zavřete okno a zkuste to znovu.';
  }
}

input.addEventListener('input', update);
list.addEventListener('click', (event) => {
  if ((event.target as Element).closest('a')) dialog.close();
});
dialog.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  const links = [...list.querySelectorAll('a')];
  const at = links.indexOf(document.activeElement as HTMLAnchorElement) + (event.key === 'ArrowDown' ? 1 : -1);
  event.preventDefault();
  (links[at] ?? input).focus();
});
