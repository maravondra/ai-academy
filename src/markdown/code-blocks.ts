/** Handles special fenced blocks: file=, mermaid and quiz. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { visit } from 'unist-util-visit';
import { parse } from 'yaml';
import type { Code, Html, Root } from 'mdast';
import { examplesRoot } from '../utils/content-files.ts';
import { quizSchema, type Quiz } from '../utils/schemas.ts';

const escape = (value: string) =>
  value.replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]!);
/** Escaped text with `code` spans. */
const inline = (value: string) => escape(value).replace(/`([^`]+)`/g, '<code>$1</code>');

export function renderQuiz(quiz: Quiz, name: string): string {
  const multiple = quiz.options.filter((option) => option.correct).length > 1;
  const options = quiz.options
    .map(
      (option, index) => `<li data-correct="${option.correct}">
<label><input type="${multiple ? 'checkbox' : 'radio'}" name="${name}" value="${index}"><span>${inline(option.text)}</span></label>
<p class="quiz-why" hidden>${inline(option.why)}</p></li>`,
    )
    .join('');
  return `<form class="quiz" data-quiz><fieldset><legend>${inline(quiz.question)}</legend>
${multiple ? '<p class="quiz-hint">Vyberte všechny správné odpovědi.</p>' : ''}<ul>${options}</ul></fieldset>
<div class="quiz-actions"><button type="submit" class="button">Zkontrolovat</button><p class="quiz-result" role="status"></p></div></form>`;
}

export function remarkCodeBlocks() {
  return (tree: Root) => {
    let quizzes = 0;
    visit(tree, 'code', (node: Code, index, parent) => {
      const meta = node.meta ?? '';
      const include = /(?:^|\s)file=(\S+)/.exec(meta)?.[1];
      if (include) {
        const lines = readFileSync(join(examplesRoot, include), 'utf8').replace(/\r\n/g, '\n').trimEnd().split('\n');
        const [from = 1, to = lines.length] = /lines=(\d+)-(\d+)/.exec(meta)?.slice(1).map(Number) ?? [];
        node.value = lines.slice(from - 1, to).join('\n');
        if (!/title=/.test(meta)) node.meta = `title="${include}"`;
      }
      let html: string | undefined;
      if (node.lang === 'quiz') html = renderQuiz(quizSchema.parse(parse(node.value)), `quiz-${++quizzes}`);
      if (node.lang === 'mermaid') {
        const title = /title="([^"]+)"/.exec(meta)?.[1] ?? 'Diagram';
        html = `<figure class="diagram" data-diagram><pre tabindex="0" aria-label="${escape(title)}">${escape(node.value)}</pre><figcaption>${escape(title)}</figcaption></figure>`;
      }
      if (html) parent!.children[index!] = { type: 'html', value: html } satisfies Html;
    });
  };
}

/** Shiki transformer: keeps the language and the title="..." of a block on the <pre>. */
export const codeTitleTransformer = {
  name: 'code-title',
  pre(this: any, node: any) {
    const title = /title="([^"]+)"/.exec(this.options.meta?.__raw ?? '')?.[1];
    if (title) node.properties['data-title'] = title;
    node.properties['data-lang'] = this.options.lang;
  },
};
