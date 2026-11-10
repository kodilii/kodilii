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
