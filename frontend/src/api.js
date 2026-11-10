import { readProgress } from './progress.js';

const MIGRATED_KEY = 'kodilii.progress.migrated.v1';
export async function request(path, data, timeout = 10000) {
  let response;
  try {
    response = await fetch('/api' + path, {
      method: data === undefined ? 'GET' : 'POST',
      credentials: 'same-origin',
      headers: data === undefined ? {} : { 'Content-Type': 'application/json' },
      body: data === undefined ? undefined : JSON.stringify(data),
      signal: AbortSignal.timeout(timeout),
    });
  } catch {
    throw new Error('Não foi possível conectar. Verifique a conexão e tente novamente.');
  }
  let result;
  try { result = await response.json(); }
  catch { throw new Error('O serviço está indisponível. Tente novamente em instantes.'); }
  if (!response.ok) throw new Error(result.error || 'Não foi possível continuar. Tente novamente.');
  return result;
}

// Evita criar duas sessões quando o React monta novamente em desenvolvimento.
let starting;
export function startSession() {
  if (starting) return starting;
  starting = (async () => {
    let legacyCompleted = [];
    try {
      if (!localStorage.getItem(MIGRATED_KEY)) legacyCompleted = readProgress(localStorage).completed.filter(id => id <= 4);
    } catch { /* Cookies permitem continuar mesmo sem localStorage. */ }
    const session = await request('/session', { legacyCompleted });
    // Confirma que o navegador aceitou o cookie antes de marcar a migração.
    session.progress = await request('/progress');
    try { localStorage.setItem(MIGRATED_KEY, 'true'); } catch { /* A API mantém o progresso. */ }
    return session;
  })().finally(() => { starting = null; });
  return starting;
}
