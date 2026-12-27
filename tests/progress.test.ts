import assert from 'node:assert/strict';
import { test } from 'node:test';
import { continueWith, emptyProgress, parseProgress, setCompleted, summarize, visit } from '../src/utils/progress.ts';

const lessons = [{ id: 'a', minutes: 10 }, { id: 'b', minutes: 20 }, { id: 'c', minutes: 30 }];

test('completing and reopening a lesson updates the summary', () => {
  const done = setCompleted(emptyProgress(), 'b', true);
  assert.deepEqual(summarize(done, lessons), { total: 3, done: 1, percent: 33, remainingMinutes: 40 });
  assert.equal(summarize(setCompleted(done, 'b', false), lessons).done, 0);
  assert.equal(summarize(emptyProgress(), []).percent, 0);
});

test('progress survives reordering and ignores removed lessons without deleting them', () => {
  const progress = setCompleted(setCompleted(emptyProgress(), 'a', true), 'removed', true);
  assert.equal(summarize(progress, [...lessons].reverse()).done, 1);
  assert.ok('removed' in progress.completed);
});

test('continue opens the last visited lesson, then the next unfinished one', () => {
  const visited = visit(emptyProgress(), 'course', 'b');
  assert.equal(continueWith(emptyProgress(), 'course', lessons)?.id, 'a');
  assert.equal(continueWith(visited, 'course', lessons)?.id, 'b');
  assert.equal(continueWith(setCompleted(visited, 'b', true), 'course', lessons)?.id, 'c');
  const all = lessons.reduce((p, l) => setCompleted(p, l.id, true), visited);
  assert.equal(continueWith(all, 'course', lessons), undefined);
});

test('export can be imported back and invalid data is rejected', () => {
  const progress = visit(setCompleted(emptyProgress(), 'a', true), 'course', 'a');
  assert.deepEqual(parseProgress(JSON.stringify(progress)), progress);
  for (const bad of [null, '', '[]', '{"version":2}', '{"version":1,"completed":["a"],"lastVisited":{}}', '{"version":1,"completed":{"a":1},"lastVisited":{}}']) {
    assert.equal(parseProgress(bad), undefined);
  }
});
