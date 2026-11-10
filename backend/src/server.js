import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { createTutor } from './tutor.js';

const envPath = fileURLToPath(new URL('../../.env', import.meta.url));
if (existsSync(envPath)) loadEnvFile(envPath);

const port = Number(process.env.PORT || 3001);
const dbPath = process.env.DB_PATH || fileURLToPath(new URL('../data/kodilii.sqlite', import.meta.url));
const { server, store } = createApp({
  dbPath,
  tutor: createTutor({ apiKey: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL }),
  secureCookie: process.env.COOKIE_SECURE === 'true',
  ...(process.env.ALLOWED_ORIGINS ? { allowedOrigins: process.env.ALLOWED_ORIGINS.split(',').map(value => value.trim()) } : {}),
});
server.listen(port, process.env.HOST || '127.0.0.1', () => console.log('Kodilii API em http://127.0.0.1:' + port));
server.on('error', error => { console.error(error.message); store.close(); process.exitCode = 1; });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {
  server.close(() => { store.close(); process.exit(0); });
});
