import test from 'node:test';
import assert from 'node:assert/strict';
import { storyChanges, writingParts } from './textAnnotations.js';

test('marca palavras alteradas e preserva exatamente as duas versões', () => {
  const before = 'O cisne voa no lago. 🦢\nEle dá piruetas.';
  const after = 'O cisne voa na Lua. 🦢\nEle dá piruetas.';
  const diff = storyChanges(before, after);
  assert.equal(diff.before.map(p=>p.text).join(''), before);
  assert.equal(diff.after.map(p=>p.text).join(''), after);
  assert.equal(diff.after.filter(p=>p.changed).map(p=>p.text).join(''), 'naLua');
  assert.equal(diff.before.filter(p=>p.changed).map(p=>p.text).join(''), 'nolago');
});

test('comparação lida com repetição, remoção, texto vazio e mudança de acento', () => {
  for (const [before, after] of [['', 'Oi!'], ['Oi!', ''], ['voa voa voa', 'voa voa'], ['ele da', 'ele dá'], ['Olá!','Olá!']]) {
    const diff = storyChanges(before, after);
    assert.equal(diff.before.map(p=>p.text).join(''), before);
    assert.equal(diff.after.map(p=>p.text).join(''), after);
    if (before === after) assert.ok(diff.after.every(p=>!p.changed));
  }
});

test('sublinhado conserva a mensagem original e não substitui pelo texto corrigido', () => {
  const text = 'Ele da pirueta';
  const parts = writingParts(text, [{original:'da', sugestao:'dá'}]);
  assert.equal(parts.map(p=>p.text).join(''), text);
  assert.deepEqual(parts.filter(p=>p.suggestion), [{text:'da', suggestion:'dá'}]);
  assert.equal(writingParts('<script>texto</script>')[0].text, '<script>texto</script>');
});
