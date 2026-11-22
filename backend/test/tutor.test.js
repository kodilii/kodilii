import test from 'node:test';
import assert from 'node:assert/strict';
import { createTutor } from '../src/tutor.js';
import { createStore } from '../src/store.js';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { lessonContent } from '../src/lessonContent.js';

test('repete uma vez em falha temporária, preservando pedido e prazo total', async () => {
  const feedback = { emTema: true, assunto: true, detalhe: false, comentario: 'O que ele gosta de fazer?' };
  for (const status of [500, 502, 503, 504]) {
    const requests = [];
    let reservations = 0;
    const tutor = createTutor({ apiKey: 'test-secret', pause: async ms => assert.equal(ms, 800), fetchImpl: async (url, options) => {
      requests.push({ url, options });
      return requests.length === 1 ? new Response('não exibir conteúdo upstream', { status }) : Response.json({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(feedback) }] } }] });
    } });
    assert.deepEqual(await tutor('Um cachorro', { action: 'chat', onRetry: () => { reservations++; } }), feedback);
    assert.equal(requests.length, 2);
    assert.equal(reservations, 1);
    assert.equal(requests[0].url, requests[1].url);
    assert.equal(requests[0].options.body, requests[1].options.body);
    assert.equal(requests[0].options.signal, requests[1].options.signal);
  }
});

test('não repete erros permanentes ou cota; falha persistente informa código sem expor resposta', async () => {
  for (const status of [400, 401, 403, 404, 429, 503]) {
    let calls = 0;
    const tutor = createTutor({ apiKey: 'test-secret', pause: async () => {}, fetchImpl: async () => {
      calls++;
      return new Response('test-secret', { status });
    } });
    await assert.rejects(tutor('Um cachorro'), error => {
      assert.ok(!error.message.includes('test-secret'));
      if (status === 503) assert.match(error.message, /HTTP 503/);
      return true;
    });
    assert.equal(calls, status === 503 ? 2 : 1);
  }
});

test('nova tentativa respeita reserva de cota e não começa após cancelar prazo', async () => {
  let calls = 0;
  const tutor = createTutor({ apiKey: 'test-secret', pause: async () => {}, fetchImpl: async () => {
    calls++;
    return new Response('', { status: 503 });
  } });
  await assert.rejects(tutor('Um cachorro', { onRetry: () => { throw Object.assign(new Error('Limite local'), { status: 429 }); } }), { status: 429 });
  assert.equal(calls, 1);
  calls = 0;
  const timedOut = createTutor({ apiKey: 'test-secret', pause: async () => { throw new DOMException('Timeout', 'AbortError'); }, fetchImpl: async () => {
    calls++;
    return new Response('', { status: 503 });
  } });
  await assert.rejects(timedOut('Um cachorro'), { status: 503 });
  assert.equal(calls, 1);
});

test('repetição interna conta na cota global e preserva intervalo para novo envio', () => {
  const store = createStore(':memory:');
  try {
    store.createVisitor('demo', []);
    store.reserveTutor('demo');
    store.reserveTutor('demo', { retry: true });
    assert.throws(() => store.reserveTutor('demo'), { status: 429 });
    for (let i = 0; i < 3; i++) store.reserveTutor('demo', { retry: true });
    assert.throws(() => store.reserveTutor('demo', { retry: true }), { status: 429 });
  } finally { store.close(); }
});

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
  const sample = { emTema: true, assunto: true, detalhe: false, comentario: 'O que ele gosta de fazer?' };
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

test('história inválida ou ausente numa descoberta é rejeitada sem expor o provedor', async () => {
  for (const historia of [undefined, '', 123, 'x'.repeat(801)]) {
    const tutor = createTutor({ apiKey: 'test-secret', fetchImpl: async () => Response.json({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify({ emTema: true, assunto: true, detalhe: true, comentario: 'Pronto!', historia }) }] } }] }) });
    await assert.rejects(tutor('ele corre'), { status: 502 });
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
