/** Resolves lesson:<id> and glossary:<id> links, so authors never write URLs of the site by hand. */
import { visit } from 'unist-util-visit';
import type { Link, Root } from 'mdast';
import { lessonPath } from '../utils/catalog.ts';
import { loadContent } from '../utils/content-files.ts';

export function remarkContentLinks({ base = '/' }: { base?: string } = {}) {
  const prefix = base.replace(/\/$/, '');
  return (tree: Root, file: any) => {
    let lessons: ReturnType<typeof loadContent>['content']['lessons'] | undefined;
    visit(tree, 'link', (node: Link) => {
      const match = /^(lesson|glossary):([^#]+)(#.*)?$/.exec(node.url);
      if (match) {
        const [, kind, id, hash = ''] = match;
        if (kind === 'glossary') node.url = `${prefix}/glossary/#${id}`;
        else {
          lessons ??= loadContent().content.lessons;
          const lesson = lessons.find((item) => item.data.id === id);
          if (!lesson) return file.fail(`Unknown lesson "${id}"`, node);
          node.url = prefix + lessonPath(lesson.data) + hash;
        }
      } else if (/^https?:/.test(node.url)) {
        node.data = { hProperties: { target: '_blank', rel: 'noopener' } };
      }
    });
  };
}
