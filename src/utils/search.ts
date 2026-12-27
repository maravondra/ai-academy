export interface SearchEntry {
  path: string;
  title: string;
  context: string;
  headings: string[];
  tags: string[];
  text: string;
}

/** Lowercases and removes diacritics, so "sablona" finds "šablona". */
export const normalize = (value: string) =>
  value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

const count = (haystack: string, needle: string) => haystack.split(needle).length - 1;

/** Every word must match somewhere. Titles weigh more than headings, headings more than text. */
export function search(entries: SearchEntry[], query: string, limit = 12) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return entries
    .map((entry) => {
      const title = normalize(entry.title);
      const headings = normalize([...entry.headings, ...entry.tags].join(' '));
      const text = normalize(entry.text);
      let score = 0;
      for (const word of words) {
        const hit =
          (title.includes(word) ? 20 : 0) + (headings.includes(word) ? 6 : 0) + Math.min(count(text, word), 5);
        if (!hit) return { entry, score: 0 };
        score += hit;
      }
      return { entry, score };
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ entry }) => ({ ...entry, excerpt: excerpt(entry.text, words[0]!) }));
}

export function excerpt(text: string, word: string, radius = 70): string {
  // Normalizing each character separately keeps positions aligned with the original text.
  const plain = [...text].map((char) => normalize(char).slice(0, 1) || ' ').join('');
  const at = Math.max(0, plain.indexOf(word));
  const start = Math.max(0, at - radius);
  const end = Math.min(text.length, at + radius * 1.5);
  return (start ? '… ' : '') + text.slice(start, end).trim() + (end < text.length ? ' …' : '');
}

/** Reduces Markdown to searchable text. */
export function markdownToText(markdown: string): string {
  return markdown
    .replace(/^```(?:quiz|mermaid)[\s\S]*?^```$/gm, ' ')
    .replace(/^```.*$/gm, ' ')
    .replace(/^:{3,}.*$/gm, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*`|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
