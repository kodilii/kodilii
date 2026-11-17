import assert from 'node:assert/strict';
import { loadEnvFile } from 'node:process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createTutor } from '../backend/src/tutor.js';

// Manual: quatro chamadas (até oito com repetição); --collective usa duas (até quatro).
const envPath = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(envPath)) loadEnvFile(envPath);
const tutor = createTutor({ apiKey: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL });
const history = [];
const scenarios = process.argv.includes('--collective') ? [
  ['evaluate', 'A turma quer aprender sobre gatos.', false],
  ['evaluate', 'Explique o que gatos comem para nossa turma, que está começando a aprender sobre animais, em três frases curtas.', true],
] : [
  ['chat', 'Gosto do husky siberiano.'],
  ['chat', 'Mudei de ideia, prefiro um gato. O que quer dizer público?'],
  ['evaluate', 'Um gato.', false],
  ['evaluate', 'Explique o que gatos comem para alguém que está começando a aprender, em três frases curtas.', true],
];
try {
  for (const [index, [action, prompt, expected]] of scenarios.entries()) {
    const feedback = await tutor(prompt, { action, history, level: 1 });
    console.log(JSON.stringify({ etapa: index + 1, action, feedback }));
    const complete = feedback.emTema && feedback.assunto && feedback.publico && feedback.formato;
    if (expected !== undefined) assert.equal(complete, expected, 'A avaliação deve distinguir pedido incompleto e completo.');
    history.push({ role: 'user', text: prompt }, { role: 'assistant', text: feedback.comentario });
  }
  console.log('Diagnóstico concluído. Revise os comentários acima para avaliar naturalidade; este teste não garante todas as respostas futuras.');
} catch (error) {
  console.error(error.status ? error.message : 'Diagnóstico falhou. Confira a rubrica nas respostas acima.');
  process.exitCode = 1;
}
