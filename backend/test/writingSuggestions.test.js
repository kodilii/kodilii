import test from 'node:test';
import assert from 'node:assert/strict';
import { writingSuggestions } from '../src/writingSuggestions.js';
const tip = {original:'da', sugestao:'dá', explicacao:'Aqui, o verbo dar leva acento.'};
test('dica se refere ao trecho exato, único e completo da mensagem atual', () => {
  assert.deepEqual(writingSuggestions([tip], 'Ele da pirueta'), [tip]);
  for (const text of ['Ele dá pirueta', 'Ele quase voa', 'Ele nada', 'da e da'])
    assert.deepEqual(writingSuggestions([tip], text), []);
});
test('dicas inválidas ou duplicadas são descartadas sem impedir a atividade', () => {
  assert.deepEqual(writingSuggestions(null, 'Ele da pirueta'), []);
  assert.deepEqual(writingSuggestions([null, { ...tip, sugestao:123 }, { ...tip, explicacao:'x'.repeat(181) }, tip, tip], 'Ele da pirueta'), [tip]);
});
