import assert from 'node:assert/strict';
import { test } from 'node:test';
import { excerpt, markdownToText, search } from '../src/utils/search.ts';
import { lessonsText, minutesText } from '../src/utils/format.ts';

const entry = (title: string, text: string) => ({ path: `/${title}/`, title, context: '', headings: [], tags: [], text });
const entries = [entry('Úvod', 'Krátká zmínka: šablona.'), entry('Šablony', 'Jak psát šablony.'), entry('Skripty', 'Python')];

test('search ignores diacritics, requires all words and ranks titles first', () => {
  assert.deepEqual(search(entries, 'sablon').map((r) => r.title), ['Šablony', 'Úvod']);
  assert.deepEqual(search(entries, 'psát šablony').map((r) => r.title), ['Šablony']);
  assert.deepEqual(search(entries, 'nic'), []);
  assert.deepEqual(search(entries, '  '), []);
});

test('excerpt surrounds the match in the original text', () => {
  assert.match(excerpt(`${'ž'.repeat(200)} Šablona ${'x'.repeat(200)}`, 'sablona'), /^… ž+ Šablona x+ …$/);
});

test('markdown is reduced to readable text', () => {
  assert.equal(markdownToText('## Úvod\n:::spec\n**Skill** je [adresář](lesson:a).\n:::\n```quiz\nquestion: x\n```'), 'Úvod Skill je adresář.');
});

test('Czech plurals and durations', () => {
  assert.deepEqual([1, 3, 5].map(lessonsText), ['1 lekce', '3 lekce', '5 lekcí']);
  assert.deepEqual([0, 45, 60, 135].map(minutesText), ['0 min', '45 min', '1 h', '2 h 15 min']);
});
