/**
 * Turns ":::name" containers into the interactive learning components.
 * To add a component, add an entry to one of the maps below and style it in components.css.
 */
import { visit, SKIP } from 'unist-util-visit';
import type { Root } from 'mdast';

/** The last seven label where a statement comes from, see docs/content-authoring.md. */
export const callouts: Record<string, string> = {
  'best-practice': 'Best practice',
  warning: 'Pozor',
  'common-mistake': 'Častá chyba',
  spec: 'Oficiální specifikace',
  convention: 'Doporučená konvence',
  platform: 'Funkce konkrétní platformy',
  experimental: 'Experimentální funkce',
  custom: 'Architektonické doporučení kurzu',
  illustrative: 'Ilustrativní příklad',
  verify: 'Vyžaduje ověření',
};
const disclosures: Record<string, string> = { details: 'Podrobnosti', solution: 'Zobrazit řešení' };

const element = (hName: string, className: string, children: any[]) => ({
  type: 'paragraph',
  data: { hName, hProperties: { className: [className] } },
  children,
});
const text = (value: string) => ({ type: 'text', value });

export function remarkLearningDirectives() {
  return (tree: Root, file: any) => {
    visit(tree, (node: any, index, parent: any) => {
      if (node.type === 'textDirective' || node.type === 'leafDirective') {
        // Ordinary text such as "a:b" is not a component, so put it back unchanged.
        const { start, end } = node.position;
        parent.children[index!] = text(String(file).slice(start.offset, end.offset));
        return SKIP;
      }
      if (node.type !== 'containerDirective') return;

      const title: string | undefined = node.attributes?.title;
      if (node.name in callouts) {
        node.data = { hName: 'aside', hProperties: { className: ['callout', `callout-${node.name}`] } };
        node.children.unshift(element('p', 'callout-title', [text(callouts[node.name]! + (title ? `: ${title}` : ''))]));
      } else if (node.name in disclosures) {
        node.data = { hName: 'details', hProperties: { className: ['disclosure', node.name] } };
        node.children.unshift(element('summary', 'disclosure-title', [text(title ?? disclosures[node.name]!)]));
      } else if (node.name === 'exercise') {
        node.data = { hName: 'section', hProperties: { className: ['exercise'] } };
        node.children.unshift(element('p', 'exercise-title', [text(title ?? 'Cvičení')]));
      } else {
        file.fail(`Unknown component ":::${node.name}"`, node);
      }
    });
  };
}
