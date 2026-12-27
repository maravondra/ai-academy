import { all, assetHref, one } from './site.ts';

/** Wraps highlighted code in a frame with its title and a copy button. */
function setupCode(): void {
  all('pre.astro-code').forEach((pre) => {
    if (pre.parentElement!.classList.contains('code')) return;
    const frame = document.createElement('div');
    frame.className = 'code';
    const bar = document.createElement('div');
    bar.className = 'code-bar';
    const title = document.createElement('span');
    title.textContent = pre.dataset.title ?? pre.dataset.lang ?? '';
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Kopírovat';
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent ?? '');
        button.textContent = 'Zkopírováno';
      } catch {
        getSelection()?.selectAllChildren(pre);
        button.textContent = 'Označeno';
      }
      setTimeout(() => (button.textContent = 'Kopírovat'), 2000);
    });
    bar.append(title, button);
    pre.replaceWith(frame);
    frame.append(bar, pre);
  });
  all('.prose table').forEach((table) => {
    if (table.parentElement!.classList.contains('table-scroll')) return;
    const scroller = document.createElement('div');
    scroller.className = 'table-scroll';
    table.replaceWith(scroller);
    scroller.append(table);
  });
}

function setupQuizzes(): void {
  all<HTMLFormElement>('[data-quiz]').forEach((form) => {
    const result = form.querySelector<HTMLElement>('.quiz-result')!;
    const items = [...form.querySelectorAll('li')];
    const clear = () => {
      result.textContent = '';
      items.forEach((item) => {
        item.className = '';
        item.querySelector<HTMLElement>('.quiz-why')!.hidden = true;
      });
    };
    form.addEventListener('change', clear);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      clear();
      const chosen = (item: Element) => item.querySelector('input')!.checked;
      const correct = (item: HTMLElement) => item.dataset.correct === 'true';
      if (!items.some(chosen)) {
        result.textContent = 'Nejdřív vyberte odpověď.';
        return;
      }
      items.forEach((item) => {
        if (!chosen(item) && !correct(item)) return;
        item.className = correct(item) ? 'right' : 'wrong';
        item.querySelector<HTMLElement>('.quiz-why')!.hidden = false;
      });
      result.textContent = items.every((item) => chosen(item) === correct(item)) ? 'Správně' : 'Ne úplně, podívejte se na vysvětlení';
    });
  });
}

let mermaidLoading: Promise<any> | undefined;
const loadMermaid = () =>
  (mermaidLoading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = assetHref('/vendor/mermaid.min.js');
    script.onload = () => resolve((window as any).mermaid);
    script.onerror = reject;
    document.head.append(script);
  }));

let diagramRun = 0;
/** Draws diagrams in the current theme. The source text stays visible when drawing fails. */
export async function renderDiagrams(): Promise<void> {
  const figures = all('[data-diagram]');
  if (!figures.length) return;
  const run = ++diagramRun;
  try {
    const mermaid = await loadMermaid();
    const probe = document.createElement('i');
    document.body.append(probe);
    const color = (token: string) => {
      probe.style.color = `var(${token})`;
      return getComputedStyle(probe).color;
    };
    const [bg, surface, ink, line] = ['--bg', '--surface', '--ink', '--muted'].map(color) as [string, string, string, string];
    probe.remove();
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      fontFamily: 'Geist, system-ui, sans-serif',
      themeVariables: { background: bg, primaryColor: surface, primaryTextColor: ink, primaryBorderColor: ink, lineColor: line, textColor: ink, secondaryColor: bg, tertiaryColor: bg, edgeLabelBackground: bg, noteBkgColor: bg, noteTextColor: ink, actorBkg: surface, actorTextColor: ink, signalColor: ink, signalTextColor: ink, labelBoxBkgColor: surface, labelTextColor: ink, loopTextColor: ink },
    });
    for (const [index, figure] of figures.entries()) {
      const source = figure.querySelector('pre')!;
      const { svg } = await mermaid.render(`diagram-${run}-${index}`, source.textContent!);
      if (run !== diagramRun) return;
      let canvas = figure.querySelector<HTMLElement>('.canvas');
      if (!canvas) {
        canvas = document.createElement('div');
        canvas.className = 'canvas';
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', source.getAttribute('aria-label') ?? '');
        source.before(canvas);
      }
      canvas.innerHTML = svg;
      source.hidden = true;
    }
  } catch (error) {
    console.warn('Diagram could not be drawn.', error);
  }
}

let headingObserver: IntersectionObserver | undefined;
function setupToc(): void {
  headingObserver?.disconnect();
  const links = all<HTMLAnchorElement>('.toc a');
  if (!links.length) return;
  headingObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries.find((entry) => entry.isIntersecting);
      if (visible) links.forEach((link) => link.classList.toggle('is-active', decodeURIComponent(link.hash.slice(1)) === visible.target.id));
    },
    { rootMargin: '-70px 0px -65% 0px' },
  );
  all('.prose h2').forEach((heading) => headingObserver!.observe(heading));
}

export function setupLesson(): void {
  setupCode();
  setupQuizzes();
  setupToc();
  void renderDiagrams();
  one('.sidebar [aria-current]')?.scrollIntoView({ block: 'nearest' });
}
