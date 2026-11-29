import { createServer } from 'node:http';
import { createHash, randomBytes } from 'node:crypto';
import { createStore, fail } from './store.js';
import { catalog } from '../../shared/catalog.js';
import { createTutor, validatePrompt, validateFeedback } from './tutor.js';
import { guardDiscovery, rememberIdea, discoveryExcerpt } from './missionLogic.js';
import { writingSuggestions } from './writingSuggestions.js';

const hash = value => createHash('sha256').update(value).digest('hex');
const cookieName = 'kodilii_session';

async function body(req) {
  if (!req.headers['content-type']?.startsWith('application/json')) fail(415, 'Envie dados em JSON.');
  let data = '';
  for await (const chunk of req) {
    data += chunk;
    if (Buffer.byteLength(data) > 8192) fail(413, 'Pedido muito grande.');
  }
  try {
    const parsed = JSON.parse(data);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error();
    return parsed;
  } catch { fail(400, 'JSON inválido.'); }
}

export function createApp({ dbPath = ':memory:', tutor = createTutor(), secureCookie = false, allowedOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4173', 'http://127.0.0.1:4173'] } = {}) {
  const store = createStore(dbPath);
  // Histórico curto em memória: não grava conversas no SQLite.
  const conversations = new Map();
  function conversation(visitor) {
    const now = Date.now();
    for (const [key, value] of conversations) if (now - value.updated > 1800000) conversations.delete(key);
    if (!conversations.has(visitor)) {
      if (conversations.size >= 500) conversations.delete(conversations.keys().next().value);
      conversations.set(visitor, { updated: now, messages: [], pending: false });
    }
    const chat = conversations.get(visitor);
    chat.updated = now;
    return chat;
  }
  const server = createServer(async (req, res) => {
    function send(status, payload) {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      res.end(JSON.stringify(payload));
    }
    try {
      const path = new URL(req.url, 'http://localhost').pathname;
      if (req.method === 'GET' && path === '/api/health') return send(200, { ok: true });
      if (req.method === 'POST') {
        if (req.headers['sec-fetch-site'] === 'cross-site' ||
            (req.headers.origin && !allowedOrigins.includes(req.headers.origin))) fail(403, 'Origem não permitida.');
      }
      const token = req.headers.cookie?.split(';').map(part => part.trim()).find(part => part.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
      let visitor = token && /^[a-f0-9]{64}$/.test(token) ? hash(token) : null;
      if (visitor && !store.exists(visitor)) visitor = null;

      if (req.method === 'POST' && path === '/api/session') {
        const input = await body(req);
        const legacy = input.legacyCompleted ?? [];
        if (!Array.isArray(legacy) || legacy.length > 4 || legacy.some(id => !Number.isInteger(id) || id < 1 || id > 4))
          fail(400, 'Progresso antigo inválido.');
        if (!visitor) {
          const newToken = randomBytes(32).toString('hex');
          visitor = hash(newToken);
          store.createVisitor(visitor, legacy);
          res.setHeader('Set-Cookie', cookieName + '=' + newToken + '; Path=/api; HttpOnly; SameSite=Lax; Max-Age=31536000' + (secureCookie ? '; Secure' : ''));
        }
        return send(200, { progress: store.progress(visitor), lessons: Object.values(catalog) });
      }
      if (!visitor) fail(401, 'Não foi possível reconhecer este navegador. Recarregue a página.');
      if (req.method === 'GET' && path === '/api/progress') return send(200, store.progress(visitor));
      if (req.method === 'POST' && path === '/api/missions/prompt/reset') {
        await body(req);
        store.missionAvailable(visitor);
        if (conversations.get(visitor)?.pending) fail(409, 'Espere o Kodi terminar antes de começar outra história.');
        store.resetTutorLearning(visitor);
        conversations.delete(visitor);
        return send(200, { history: [], lastResult: null, progress: store.progress(visitor) });
      }
      if (path === '/api/missions/prompt' && ['GET', 'POST'].includes(req.method)) {
        store.missionAvailable(visitor);
        const chat = conversation(visitor);
        if (req.method === 'GET') return send(200, { ...catalog[5], history: chat.messages,
          lastResult: chat.lastResult ? { ...chat.lastResult, awardedXp: 0, progress: store.progress(visitor) } : null });
        const input = await body(req);
        const prompt = validatePrompt(input.prompt);
        // Aceita a ação antiga, mas ambas usam a descoberta na conversa.
        const action = input.action ?? 'chat';
        if (!['chat', 'evaluate', 'revise'].includes(action)) fail(400, 'Ação de conversa inválida.');
        const requestId = input.requestId;
        if (requestId !== undefined && (typeof requestId !== 'string' || !/^[a-zA-Z0-9-]{8,80}$/.test(requestId)))
          fail(400, 'Identificador de mensagem inválido.');
        const previous = chat.receipts?.get(requestId);
        if (previous) {
          if (previous.prompt !== prompt || previous.action !== action) fail(409, 'Esta mensagem já foi enviada com outro conteúdo.');
          return send(200, { ...previous.result, awardedXp: 0, progress: store.progress(visitor) });
        }
        if (action === 'revise' && !chat.story) fail(409, 'Vamos criar uma história com o Kodi primeiro.');
        if (chat.pending) fail(409, 'O Kodi ainda está respondendo. Aguarde um instante.');
        store.reserveTutor(visitor);
        chat.pending = true;
        let feedback;
        try { feedback = validateFeedback(await tutor(prompt, { ...store.tutorGuidance(visitor), history: chat.messages, action, story: chat.story,
          onRetry: () => store.reserveTutor(visitor, { retry: true }) })); }
        finally { chat.pending = false; }
        const hadIdea = Boolean(chat.ideas?.length);
        feedback = guardDiscovery(prompt, feedback, chat.messages, hadIdea);
        feedback.correcoes = feedback.emTema ? writingSuggestions(feedback.correcoes, prompt) : [];
        const passed = feedback.emTema && feedback.assunto && feedback.detalhe;
        if (action === 'revise' && passed && (!feedback.historia || feedback.historia === chat.story.text))
          fail(502, 'O Kodi não conseguiu mudar a história. Tente novamente.');
        if (!passed) feedback.historia = '';
        if (passed && feedback.historia) {
          chat.story = { text: feedback.historia, previousText: action === 'revise' ? chat.story.text : null,
            change: action === 'revise' ? prompt : null };
        }
        if (feedback.emTema && feedback.assunto) {
          chat.ideas = rememberIdea(chat.ideas ?? [], prompt);
          if (passed) chat.discovery = [...chat.ideas];
        }
        if (hadIdea && !passed && feedback.emTema) store.recordDifficulty(visitor, hash(prompt.toLocaleLowerCase().replace(/\s+/g, ' ').trim()));
        chat.messages.push({ role: 'user', text: prompt, corrections: feedback.correcoes }, { role: 'assistant', text: feedback.comentario,
          ...(passed && feedback.historia ? { story: feedback.historia } : {}) });
        chat.messages = chat.messages.slice(-12);
        const result = passed && action !== 'revise' ? store.completeMission(visitor) : { progress: store.progress(visitor), awardedXp: 0 };
        chat.lastResult = { feedback, passed, action, story: chat.story ?? null, ...result };
        if (requestId) {
          chat.receipts ??= new Map();
          chat.receipts.set(requestId, { prompt, action, result: chat.lastResult });
          if (chat.receipts.size > 6) chat.receipts.delete(chat.receipts.keys().next().value);
        }
        return send(200, chat.lastResult);
      }
      const match = path.match(/^\/api\/lessons\/([1-46])(?:\/(answers|complete|skip))?$/);
      if (match) {
        const id = Number(match[1]);
        if (req.method === 'GET' && !match[2]) {
          const lesson = store.lesson(visitor, id);
          if (id === 6) {
            const discovery = conversation(visitor).discovery;
            if (discovery?.length) {
              lesson.intro = ['Vamos continuar a partir da sua conversa com o Kodi!', ...lesson.intro.slice(1)];
              lesson.questions = lesson.questions.map((question, index) => index === 0 ? {
                ...question,
                context: `Você contou ao Kodi: ${discoveryExcerpt(discovery)}. Agora vamos brincar de imaginar esse animal soltando estrelas pelo nariz!`,
              } : question);
            }
          }
          return send(200, lesson);
        }
        if (req.method === 'POST') {
          const input = await body(req);
          if (match[2] === 'answers') return send(200, store.answer(visitor, id, input.questionIndex, input.optionIndex));
          if (match[2] === 'complete') return send(200, store.complete(visitor, id));
          if (match[2] === 'skip') return send(200, { ...store.complete(visitor, id, { skip: true }), skipped: true });
        }
      }
      fail(404, 'Rota não encontrada.');
    } catch (error) {
      if (!error.status) console.error('Falha interna da API:', error.message);
      if (!res.headersSent && !res.destroyed) send(error.status ?? 500, error.status ? { error: error.message } : { error: 'Não foi possível salvar agora. Tente novamente.' });
    }
  });
  server.requestTimeout = 15000;
  server.headersTimeout = 10000;
  return { server, store };
}
