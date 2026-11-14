import test from 'node:test';
import assert from 'node:assert/strict';
import { createTutor } from '../src/tutor.js';
import { createStore } from '../src/store.js';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { lessonContent } from '../src/lessonContent.js';

test('migra SQLite v3 sem perder dados e persiste investigação ao reiniciar', () => {
  const directory = mkdtempSync(join(tmpdir(), 'kodilii-v4-'));
  const path = join(directory, 'test.sqlite');
  let store;
  try {
    store = createStore(path);
    store.createVisitor('demo', [1, 2, 3, 4]);
    store.completeMission('demo');
    store.recordDifficulty('demo', 'tentativa');
    store.close(); store = null;
    const old = new DatabaseSync(path);
    try {
      old.exec(`BEGIN;
        ALTER TABLE completions RENAME TO completions_new;
        CREATE TABLE completions (
          visitor TEXT NOT NULL REFERENCES visitors(token_hash) ON DELETE CASCADE,
          lesson_id INTEGER NOT NULL CHECK(lesson_id BETWEEN 1 AND 4),
          xp INTEGER NOT NULL CHECK(xp >= 0),
          source TEXT NOT NULL CHECK(source IN ('lesson', 'legacy')),
          completed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY(visitor, lesson_id)
        ) STRICT;
        INSERT INTO completions SELECT * FROM completions_new;
        DROP TABLE completions_new;
        PRAGMA user_version=3;
        COMMIT;`);
    } finally { old.close(); }
    store = createStore(path);
    assert.deepEqual(store.progress('demo'), { completed: [1, 2, 3, 4, 5], xp: 160 });
    assert.equal(store.tutorGuidance('demo').failures, 1);
    store.answer('demo', 6, 0, lessonContent[6].questions[0].correct);
    store.close(); store = null;
    store = createStore(path);
    assert.equal(store.lesson('demo', 6).resumeIndex, 1);
    for (let i = 1; i < 3; i++) store.answer('demo', 6, i, lessonContent[6].questions[i].correct);
    assert.equal(store.complete('demo', 6).awardedXp, 40);
    store.close(); store = null;
    store = createStore(path);
    assert.equal(store.progress('demo').xp, 200);
    assert.equal(store.complete('demo', 6).awardedXp, 0);
  } finally {
    store?.close();
    if (resolve(directory).startsWith(resolve(tmpdir()) + '\\') || resolve(directory).startsWith(resolve(tmpdir()) + '/')) rmSync(directory, { recursive: true, force: true });
  }
});

test('cliente Gemini trata erros, bloqueios e JSON inválido sem expor chave', async () => {
  const sample = { emTema: true, assunto: true, publico: false, formato: true, comentario: 'Quem vai ler?' };
  const tutor = createTutor({ apiKey: 'test-secret', fetchImpl: async (url, options) => {
    assert.ok(!url.includes('test-secret'));
    assert.equal(options.headers['x-goog-api-key'], 'test-secret');
    const body = JSON.parse(options.body);
    assert.equal(body.generationConfig.responseMimeType, 'application/json');
    return Response.json({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(sample) }] } }] });
  } });
  assert.deepEqual(await tutor('Explique gatos para mim em três frases.'), sample);
  await assert.rejects(createTutor()('texto'), { status: 503 });
  for (const status of [400, 403, 429, 500]) {
    const failing = createTutor({ apiKey: 'test-secret', fetchImpl: async () => new Response('test-secret', { status }) });
    await assert.rejects(failing('texto'), error => error.status === (status === 429 ? 429 : 503) && !error.message.includes('test-secret'));
  }
  for (const data of [{}, { candidates: [{ finishReason: 'SAFETY' }] }, { candidates: [{ finishReason: 'STOP', content: { parts: [{ text: '{}' }] } }] }]) {
    await assert.rejects(createTutor({ apiKey: 'test-secret', fetchImpl: async () => Response.json(data) })('texto'), { status: 502 });
  }
});

test('recompensa da missão é idempotente e não depende de nova chamada Gemini', () => {
  const store = createStore(':memory:');
  try {
    store.createVisitor('demo', [1, 2, 3, 4]);
    assert.equal(store.completeMission('demo').awardedXp, 40);
    assert.equal(store.completeMission('demo').awardedXp, 0);
    assert.equal(store.progress('demo').xp, 160);
  } finally { store.close(); }
});

test('migra banco v1 preservando progresso e persiste missão e limite após reiniciar', () => {
  const directory = mkdtempSync(join(tmpdir(), 'kodilii-migration-'));
  const path = join(directory, 'test.sqlite');
  let store;
  try {
    store = createStore(path);
    store.createVisitor('demo', [1, 2, 3, 4]);
    store.close(); store = null;
    // Simula exatamente a estrutura antiga, sem as tabelas da fase 2.
    const old = new DatabaseSync(path);
    old.exec('DROP TABLE mission_completions; DROP TABLE tutor_usage; DROP TABLE tutor_learning; PRAGMA user_version=1;');
    old.close();
    store = createStore(path);
    assert.deepEqual(store.progress('demo'), { completed: [1, 2, 3, 4], xp: 120 });
    store.reserveTutor('demo');
    store.completeMission('demo');
    store.close(); store = null;
    store = createStore(path);
    assert.equal(store.progress('demo').xp, 160);
    assert.equal(store.completeMission('demo').awardedXp, 0);
    assert.throws(() => store.reserveTutor('demo'), { status: 429 });
  } finally {
    store?.close();
    if (resolve(directory).startsWith(resolve(tmpdir()) + '\\') || resolve(directory).startsWith(resolve(tmpdir()) + '/')) rmSync(directory, { recursive: true, force: true });
  }
});

test('ajuda exige tempo e tentativas diferentes; repetição seguida não avança', () => {
  let time = 1000000;
  const store = createStore(':memory:', () => time);
  try {
    store.createVisitor('demo', [1, 2, 3, 4]);
    assert.equal(store.tutorGuidance('demo').level, 1);
    store.recordDifficulty('demo', 'first');
    store.recordDifficulty('demo', 'first');
    assert.equal(store.tutorGuidance('demo').failures, 1);
    store.recordDifficulty('demo', 'second');
    assert.equal(store.tutorGuidance('demo').level, 1);
    time += 60000;
    assert.equal(store.tutorGuidance('demo').level, 2);
    store.recordDifficulty('demo', 'third');
    store.recordDifficulty('demo', 'fourth');
    assert.equal(store.tutorGuidance('demo').level, 2);
    time += 120000;
    assert.equal(store.tutorGuidance('demo').level, 3);
  } finally { store.close(); }
});
