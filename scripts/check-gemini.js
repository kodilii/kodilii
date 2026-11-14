import { loadEnvFile } from 'node:process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createTutor } from '../backend/src/tutor.js';

const envPath = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(envPath)) loadEnvFile(envPath);
console.log('Chave configurada:', Boolean(process.env.GEMINI_API_KEY));
try {
  // Uma chamada real, com até uma repetição em erro temporário. Não altera progresso.
  const feedback = await createTutor({ apiKey: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL,
    fetchImpl: async (...args) => {
      const response = await fetch(...args);
      console.log('Gemini HTTP:', response.status);
      return response;
    },
  })(
    'Explique a alimentação dos gatos para iniciantes em três frases curtas.',
  );
  console.log('Gemini respondeu:', JSON.stringify(feedback));
} catch (error) {
  console.error('Teste Gemini:', error.status || 500, error.status ? error.message : 'Falha inesperada.');
  process.exitCode = 1;
}
