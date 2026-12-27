import { continueWith, emptyProgress, parseProgress, setCompleted, summarize, visit, type LessonSummary } from '../utils/progress.ts';
import { lessonsText, minutesText } from '../utils/format.ts';
import { all, one, pageHref, shell } from './site.ts';
import { loadProgress, saveProgress } from './store.ts';

interface CatalogCourse { id: string; lessons: (LessonSummary & { title: string; path: string })[]; }
const catalog: CatalogCourse[] = JSON.parse(document.getElementById('catalog')!.textContent!);

const setText = (root: HTMLElement, selector: string, value: string | number) => {
  const target = root.querySelector(selector);
  if (target) target.textContent = String(value);
};

/** Writes the current progress into every element that shows it. */
export function renderProgress(): void {
  const progress = loadProgress();
  const nextIds = new Set<string>();

  for (const course of catalog) {
    const summary = summarize(progress, course.lessons);
    const next = continueWith(progress, course.id, course.lessons);
    if (next) nextIds.add(next.id);
    all(`[data-course-meter="${course.id}"]`).forEach((meter) => (meter.style.width = `${summary.percent}%`));
    all(`[data-course-summary="${course.id}"]`).forEach((root) => {
      setText(root, '[data-percent]', summary.percent);
      setText(root, '[data-done]', summary.done);
      setText(root, '[data-remaining]', minutesText(summary.remainingMinutes));
    });
    all<HTMLAnchorElement>(`[data-continue="${course.id}"]`).forEach((link) => {
      const target = next ?? course.lessons[0];
      if (!target) return;
      const started = summary.done > 0 || progress.lastVisited[course.id];
      link.href = pageHref(target.path);
      link.textContent = !next ? 'Projít kurz znovu' : started ? `Pokračovat: ${next.title}` : 'Začít kurz';
    });
  }
  all('[data-lesson-id]').forEach((link) => {
    const done = link.dataset.lessonId! in progress.completed;
    link.classList.toggle('is-done', done);
    link.classList.toggle('is-next', nextIds.has(link.dataset.lessonId!));
    setText(link, '[data-done-text]', done ? ' dokončeno ' : '');
  });
  all('[data-complete]').forEach((button) => {
    const done = button.dataset.complete! in progress.completed;
    button.setAttribute('aria-pressed', String(done));
    button.classList.toggle('button-primary', !done);
    button.textContent = done ? 'Dokončeno, znovu otevřít' : 'Označit jako dokončenou';
  });
  const output = one<HTMLTextAreaElement>('[data-export-json]');
  if (output) output.value = JSON.stringify(progress, null, 2);
}

const message = (text: string) => {
  const target = one('[data-progress-message]');
  if (target) target.textContent = text;
};

export function setupProgressPage(): void {
  const page = one('[data-lesson-page]');
  if (page) saveProgress(visit(loadProgress(), page.dataset.course!, page.dataset.lessonPage!));

  const download = one('[data-export-download]');
  if (download) download.hidden = shell; // Hosted pages cannot start downloads, copying works everywhere.
  document.getElementById('import-file')?.addEventListener('change', async (event) => {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) (document.getElementById('import-json') as HTMLTextAreaElement).value = await file.text();
  });
  one<HTMLFormElement>('[data-import]')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const imported = parseProgress((document.getElementById('import-json') as HTMLTextAreaElement).value);
    if (!imported) return message('Tohle není platná záloha postupu. Současný postup zůstal beze změny.');
    saveProgress(imported);
    renderProgress();
    message(`Postup je obnovený: ${lessonsText(Object.keys(imported.completed).length)}.`);
  });
  renderProgress();
}

export async function handleProgressClick(target: HTMLElement): Promise<void> {
  const complete = target.closest<HTMLElement>('[data-complete]');
  if (complete) {
    const progress = loadProgress();
    const id = complete.dataset.complete!;
    saveProgress(setCompleted(progress, id, !(id in progress.completed)));
    renderProgress();
  } else if (target.closest('[data-export-copy]')) {
    const output = one<HTMLTextAreaElement>('[data-export-json]')!;
    try {
      await navigator.clipboard.writeText(output.value);
      message('Záloha je ve schránce.');
    } catch {
      output.select();
      message('Kopírování není povolené. Text je označený, zkopírujte ho ručně.');
    }
  } else if (target.closest('[data-export-download]')) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(loadProgress(), null, 2)], { type: 'application/json' }));
    link.download = 'agent-skills-academy-progress.json';
    link.click();
    URL.revokeObjectURL(link.href);
  } else if (target.closest('[data-reset]')) {
    one<HTMLDialogElement>('[data-reset-dialog]')!.showModal();
  } else if (target.closest('[data-reset-confirm]')) {
    saveProgress(emptyProgress());
    renderProgress();
    one<HTMLDialogElement>('[data-reset-dialog]')!.close();
    message('Postup je smazaný.');
  }
}
