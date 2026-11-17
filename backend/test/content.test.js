import test from 'node:test';
import assert from 'node:assert/strict';
import { lessonContent } from '../src/lessonContent.js';

test('lições possuem perguntas e gabaritos válidos', () => {
  assert.equal(lessonContent[4].nextTitle, null);
  for (const lesson of Object.values(lessonContent)) {
    assert.equal(lesson.questions.length, 3);
    for (const question of lesson.questions) {
      assert.equal(question.options.length, 3);
      assert.ok(Number.isInteger(question.correct) && question.correct >= 0 && question.correct < question.options.length);
      assert.ok(question.hint && question.explanation);
    }
  }
});

test('revisão coletiva mantém IDs e índices de acerto compatíveis com progresso salvo', () => {
  assert.deepEqual(Object.fromEntries(Object.values(lessonContent).map(lesson => [lesson.id, lesson.questions.map(question => question.correct)])), {
    1: [1, 0, 2], 2: [2, 0, 1], 3: [1, 2, 0], 4: [1, 2, 0], 6: [1, 0, 2],
  });
});
