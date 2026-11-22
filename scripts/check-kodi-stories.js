import { loadEnvFile } from 'node:process';
import assert from 'node:assert/strict';
import { createTutor } from '../backend/src/tutor.js';

// Diagnóstico real: três chamadas (até seis com repetição), sem alterar o banco.
try { loadEnvFile(); } catch (error) { if (error.code !== 'ENOENT') throw error; }
const tutor = createTutor({ apiKey: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL || undefined });
const history = [];
let story = null;
try {
  for (const [prompt, action] of [['um hamster', 'chat'], ['ele corre', 'chat'], ['na lua', 'revise']]) {
    const result = await tutor(prompt, { action, history, story });
    assert.equal(result.emTema, true);
    if (history.length) {
      assert.ok(result.historia?.length, 'Esperava uma mini-história.');
      assert.match(result.historia, /hamster/i);
      if (action === 'revise') assert.match(result.historia, /lua/i);
      story = { text: result.historia };
    }
    history.push({ role: 'user', text: prompt }, { role: 'assistant', text: result.comentario, story: result.historia });
    console.log(JSON.stringify({ prompt, action, ...result }, null, 2));
  }
} catch (error) { console.error(error.message); process.exitCode = 1; }
