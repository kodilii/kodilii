import test from 'node:test';
import assert from 'node:assert/strict';
import { completeLesson, lessonStatus, readProgress, totalXp } from './progress.js';

test('investigação só aparece disponível após a missão com Kodi e totaliza 200 XP', () => {
  assert.equal(lessonStatus({ completed: [1, 2, 3, 4] }, 6), 'locked');
  assert.equal(lessonStatus({ completed: [1, 2, 3, 4, 5] }, 6), 'current');
  assert.equal(lessonStatus({ completed: [1, 2, 3, 4, 5, 6] }, 6), 'complete');
  assert.equal(totalXp({ completed: [1, 2, 3, 4, 5, 6] }), 200);
});

test('segunda lição exige a primeira e soma 30 XP apenas uma vez', () => {
  assert.deepEqual(completeLesson({ completed: [] }, 2), { completed: [] });
  let progress = completeLesson(completeLesson({ completed: [] }, 1), 2);
  progress = readProgress({ getItem: () => JSON.stringify(progress) });
  progress = completeLesson(completeLesson(progress, 1), 2);
  assert.equal(totalXp(progress), 50);
  assert.deepEqual(progress.completed, [1, 2]);
  assert.deepEqual([1, 2, 3, 4].map(id => lessonStatus(progress, id)), ['complete', 'complete', 'current', 'locked']);
  assert.deepEqual(completeLesson(progress, 4), progress);
});

test('terceira e quarta lições liberam em ordem e completam a trilha com 120 XP', () => {
  let progress = { completed: [] };
  assert.deepEqual(completeLesson(progress, 3), progress);
  assert.deepEqual(completeLesson(progress, 4), progress);
  for (const [id, expectedXp] of [[1, 20], [2, 50], [3, 80], [4, 120]]) {
    progress = completeLesson(progress, id);
    progress = readProgress({ getItem: () => JSON.stringify(progress) });
    assert.equal(totalXp(progress), expectedXp);
    assert.equal(lessonStatus(progress, id), 'complete');
    if (id < 4) assert.equal(lessonStatus(progress, id + 1), 'current');
  }
  for (const id of [4, 3, 2, 1, 4]) progress = completeLesson(progress, id);
  assert.equal(totalXp(progress), 120);
  assert.deepEqual(progress.completed, [1, 2, 3, 4]);
  assert.deepEqual(completeLesson(progress, 99), progress);
});

test('novo visitante começa sem XP e só pode abrir a primeira lição', () => {
  const progress = readProgress({ getItem: () => null });
  assert.equal(totalXp(progress), 0);
  assert.deepEqual([1, 2, 3, 4].map(id => lessonStatus(progress, id)), ['current', 'locked', 'locked', 'locked']);
});

test('concluir, recarregar e repetir não duplica XP nem libera além da segunda lição', () => {
  let progress = completeLesson({ completed: [] }, 1);
  progress = readProgress({ getItem: () => JSON.stringify(progress) });
  progress = completeLesson(progress, 1);
  assert.equal(totalXp(progress), 20);
  assert.deepEqual([1, 2, 3, 4].map(id => lessonStatus(progress, id)), ['complete', 'current', 'locked', 'locked']);
});

test('dados inválidos e armazenamento indisponível não quebram o progresso', () => {
  for (const value of ['{', 'null', '{"completed":"1"}', '{"completed":[2,3,4]}']) {
    assert.deepEqual(readProgress({ getItem: () => value }), { completed: [] });
  }
  assert.deepEqual(readProgress({ getItem: () => { throw new Error('blocked'); } }), { completed: [] });
  assert.deepEqual(readProgress({ getItem: () => '{"completed":[1,1,1]}' }), { completed: [1] });
});
