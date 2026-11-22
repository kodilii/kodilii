import test from 'node:test';
import assert from 'node:assert/strict';
import { guardDiscovery, rememberIdea, discoveryExcerpt } from '../src/missionLogic.js';

const approved = { emTema: true, assunto: true, detalhe: true, comentario: 'Descoberta!' };
test('servidor veta confirmações e repetição mesmo quando o modelo aprova', () => {
  const history = [{ role: 'user', text: 'Um hamster azul!' }];
  for (const text of ['Sim!', 'NÃO SEI', '  um HAMSTER azul... ']) {
    const result = guardDiscovery(text, approved, history, true);
    assert.equal(result.detalhe, false);
    assert.notEqual(result.comentario, approved.comentario);
  }
  assert.equal(guardDiscovery('coreno', approved, history, true).detalhe, true);
  assert.equal(guardDiscovery('um hamster', approved, [], false).detalhe, false);
  assert.equal(guardDiscovery('ele voa', { ...approved, emTema: false }, history, true).assunto, false);
});

test('memória preserva a ideia inicial e ignora confirmações ou duplicatas', () => {
  let ideas = [];
  for (const text of ['hamster', 'sim', 'ele corre', 'ele pula', 'HAMSTER!', 'ele dorme']) ideas = rememberIdea(ideas, text);
  assert.deepEqual(ideas, ['hamster', 'ele pula', 'ele dorme']);
});

test('trechos longos têm limite visual sem cortar emojis ao meio', () => {
  const excerpt = discoveryExcerpt(['🐹'.repeat(120), 'ele\n  corre']);
  assert.equal(excerpt, `“${'🐹'.repeat(100)}…” · “ele corre”`);
});
