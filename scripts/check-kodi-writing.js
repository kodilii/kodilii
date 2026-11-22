import { loadEnvFile } from 'node:process';
import assert from 'node:assert/strict';
import { createTutor } from '../backend/src/tutor.js';
import { writingSuggestions } from '../backend/src/writingSuggestions.js';
// Duas chamadas reais (até quatro com repetição), sem alterar progresso.
try { loadEnvFile(); } catch (error) { if (error.code !== 'ENOENT') throw error; }
const tutor = createTutor({ apiKey: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL || undefined });
try {
  for (const prompt of ['Ele da pirueta', 'Ele quase voa']) {
    const feedback = await tutor(prompt, { history: [{ role:'user', text:'um cisne' }, { role:'assistant', text:'O que ele gosta de fazer?' }] });
    const suggestions = writingSuggestions(feedback.correcoes, prompt);
    console.log(JSON.stringify({ prompt, suggestions }, null, 2));
    if (prompt === 'Ele da pirueta') assert.ok(suggestions.some(item => item.original === 'da' && item.sugestao === 'dá'));
    else assert.deepEqual(suggestions, []);
  }
} catch (error) { console.error(error.message); process.exitCode = 1; }
