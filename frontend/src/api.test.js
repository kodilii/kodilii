import test from 'node:test';
import assert from 'node:assert/strict';
import { request, startSession } from './api.js';

const response = (value, status = 200) => new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } });

test('migração do frontend só é marcada após confirmar o cookie e deduplica inicialização', async (t) => {
  const values = new Map([['kodilii.progress.v1', JSON.stringify({ completed: [1, 2] })]]);
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  } });
  t.after(() => {
    if (previousStorage) Object.defineProperty(globalThis, 'localStorage', previousStorage);
    else delete globalThis.localStorage;
  });
  const calls = [];
  let acceptsCookie = false;
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url, options });
    if (url === '/api/session') return response({ lessons: [], progress: { completed: [1, 2], xp: 50 } });
    return acceptsCookie ? response({ completed: [1, 2], xp: 50 }) : response({ error: 'Cookie indisponível' }, 401);
  });
  await assert.rejects(startSession(), /Cookie indisponível/);
  assert.equal(values.has('kodilii.progress.migrated.v1'), false);
  acceptsCookie = true;
  calls.length = 0;
  const a = startSession(), b = startSession();
  assert.equal(a, b);
  const result = await a;
  assert.equal(result.progress.xp, 50);
  assert.equal(calls.length, 2);
  assert.deepEqual(JSON.parse(calls[0].options.body), { legacyCompleted: [1, 2] });
  assert.equal(calls[0].options.credentials, 'same-origin');
  assert.equal(values.get('kodilii.progress.migrated.v1'), 'true');
  assert.ok(values.has('kodilii.progress.v1'));
  calls.length = 0;
  await startSession();
  assert.deepEqual(JSON.parse(calls[0].options.body), { legacyCompleted: [] });
});

test('cliente apresenta erros de rede, resposta inválida e erro do servidor', async (t) => {
  const mocked = t.mock.method(globalThis, 'fetch', async () => { throw new Error('network'); });
  await assert.rejects(request('/progress'), /Não foi possível conectar/);
  mocked.mock.mockImplementation(async () => new Response('unavailable', { status: 502 }));
  await assert.rejects(request('/progress'), /serviço está indisponível/);
  mocked.mock.mockImplementation(async () => response({ error: 'Responda às perguntas.' }, 409));
  await assert.rejects(request('/lessons/1/complete', {}), /Responda às perguntas/);
});
