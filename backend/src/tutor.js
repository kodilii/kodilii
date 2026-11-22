import { tutorInstructions } from './tutorInstructions.js';
import { fail } from './store.js';
import { setTimeout as delay } from 'node:timers/promises';

const temporaryStatuses = new Set([500, 502, 503, 504]);
async function requestGemini(url, options, fetchImpl, pause, onRetry) {
  let response = await fetchImpl(url, options);
  if (temporaryStatuses.has(response.status) && !options.signal.aborted) {
    await response.body?.cancel();
    await pause(800, undefined, { signal: options.signal });
    options.signal.throwIfAborted();
    onRetry();
    response = await fetchImpl(url, options);
  }
  return response;
}

const criteria = ['assunto', 'detalhe'];
export function validatePrompt(prompt) {
  if (typeof prompt !== 'string' || prompt.trim().length < 2 || prompt.length > 600)
    fail(400, 'Escreva entre 2 e 600 caracteres para conversar com o Kodi.');
  return prompt.trim();
}

export function validateFeedback(value) {
  if (!value || typeof value.emTema !== 'boolean' ||
      criteria.some(key => typeof value[key] !== 'boolean') ||
      typeof value.comentario !== 'string' || !value.comentario.trim() || value.comentario.length > 700)
    fail(502, 'O Kodi não conseguiu organizar a dica. Tente novamente.');
  if (value.historia !== undefined && (typeof value.historia !== 'string' || value.historia.length > 800))
    fail(502, 'O Kodi não conseguiu organizar a história. Tente novamente.');
  return { ...Object.fromEntries(['emTema', ...criteria, 'comentario'].map(key => [key, value[key]])),
    ...(Array.isArray(value.correcoes) ? { correcoes: value.correcoes } : {}),
    ...(value.historia !== undefined ? { historia: value.historia.trim() } : {}) };
}

export function createTutor({ apiKey, model = 'gemini-3.1-flash-lite', fetchImpl = fetch, pause = delay } = {}) {
  return async (prompt, { level = 1, history = [], action = 'chat', story = null, onRetry = () => {} } = {}) => {
    if (!apiKey) fail(503, 'Configure GEMINI_API_KEY no .env da raiz e reinicie o servidor.');
    if (!/^[a-zA-Z0-9.-]+$/.test(model)) fail(503, 'GEMINI_MODEL inválido.');
    let response;
    try {
      response = await requestGemini(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        signal: AbortSignal.timeout(20000),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: tutorInstructions(action, level) }] },
          contents: [{ role: 'user', parts: [{ text: JSON.stringify({ historico: history, historiaAtual: story?.text ?? null, mensagemAtual: prompt }) }] }],
          generationConfig: { temperature: 0.5, maxOutputTokens: 900, responseMimeType: 'application/json',
            responseSchema: { type: 'OBJECT', properties: {
              emTema: { type: 'BOOLEAN' }, assunto: { type: 'BOOLEAN' }, detalhe: { type: 'BOOLEAN' }, comentario: { type: 'STRING' }, historia: { type: 'STRING' },
              correcoes: { type: 'ARRAY', items: { type: 'OBJECT', properties: {
                original: { type: 'STRING' }, sugestao: { type: 'STRING' }, explicacao: { type: 'STRING' },
              }, required: ['original', 'sugestao', 'explicacao'] } },
            }, required: ['emTema', ...criteria, 'comentario', 'historia', 'correcoes'] } },
        }),
      }, fetchImpl, pause, onRetry);
    } catch (error) {
      if (error.status) throw error;
      fail(503, 'Não foi possível receber a resposta do Gemini a tempo. Tente novamente em instantes.');
    }
    if (response.status === 429) fail(429, 'O limite do Gemini foi atingido. Aguarde ou confira a cota no AI Studio.');
    if (response.status === 404) fail(503, 'Modelo Gemini não encontrado. Confira GEMINI_MODEL no .env e reinicie o servidor.');
    if ([400, 401, 403].includes(response.status)) fail(503, 'Confira a chave e o acesso ao modelo no Google AI Studio.');
    if (temporaryStatuses.has(response.status)) fail(503, `O Gemini apresentou uma falha temporária (HTTP ${response.status}), mesmo após uma nova tentativa. Aguarde um pouco e envie novamente.`);
    if (!response.ok) fail(503, `O Gemini recusou a solicitação (HTTP ${response.status}). Confira o acesso ao projeto no AI Studio.`);
    let value;
    try {
      const data = await response.json();
      const candidate = data.candidates?.[0];
      if (candidate?.finishReason !== 'STOP') throw new Error();
      value = JSON.parse(candidate.content.parts.map(part => part.text || '').join(''));
    } catch { fail(502, 'O Kodi não conseguiu responder a esta tentativa. Revise o texto e tente novamente.'); }
    const feedback = validateFeedback(value);
    if (feedback.emTema && feedback.assunto && feedback.detalhe && !feedback.historia)
      fail(502, 'O Kodi não conseguiu terminar a mini-história. Tente novamente.');
    return feedback;
  };
}
