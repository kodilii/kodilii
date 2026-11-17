import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Circle, Send, Sparkles } from 'lucide-react';
import kodi from '../assets/mascote-tablet.png';

const criteria = [['assunto', 'Sobre o quê?'], ['publico', 'Para quem?'], ['formato', 'Como responder?']];
const greeting = { role: 'assistant', text: 'Oi, turma! Conversem sobre um animal, quem vai usar a explicação e como querem a resposta. Uma pessoa escreve o pedido do grupo aqui e toca em “Avaliar meu pedido”. Se surgir uma dúvida, podem me perguntar.' };

export default function PromptMission({ onExit, onEvaluate, history = [], initialResult = null }) {
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState(() => [greeting, ...history]);
  const [result, setResult] = useState(initialResult);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef(false);
  const transcript = useRef(null);
  const input = useRef(null);
  useEffect(() => {
    const node = transcript.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, busy, result]);

  async function submit(event) {
    event.preventDefault();
    if (pending.current || prompt.trim().length < 2 || result?.passed) return;
    const text = prompt.trim();
    const action = event.nativeEvent.submitter?.value === 'evaluate' ? 'evaluate' : 'chat';
    pending.current = true;
    setBusy(true); setError('');
    setMessages(previous => [...previous, { role: 'user', text }]);
    setPrompt('');
    try {
      const response = await onEvaluate(text, action);
      setResult(response);
      setMessages(previous => [...previous, { role: 'assistant', text: response.feedback.comentario }]);
    } catch (error) {
      setMessages(previous => previous.slice(0, -1));
      setPrompt(text);
      setError(error.message);
    } finally {
      pending.current = false; setBusy(false);
      requestAnimationFrame(() => input.current?.focus());
    }
  }

  return <main className="kodi-chat-screen">
    <section className="kodi-chat" aria-labelledby="chat-title">
      <header className="kodi-chat-header">
        <button className="journey-back" onClick={onExit} disabled={busy} aria-label="Voltar à trilha"><ArrowLeft size={22} /></button>
        <div className="kodi-chat-avatar"><img src={kodi} alt="" /></div>
        <div className="kodi-chat-identity"><h1 id="chat-title">Kodi <Sparkles size={17} aria-hidden="true" /></h1><span>Seu parceiro de descobertas</span></div>
        <span className="chat-unit">UNIDADE 2</span>
      </header>
      <div className="chat-mission-brief">
        <div><span className="question-kicker">NOSSA MISSÃO</span><h2>Um pedido mais claro</h2><p>Vamos aprender a fazer uma pergunta para a IA.</p></div>
        <ul className="chat-criteria" aria-label={result?.action === 'evaluate' ? 'Critérios do pedido avaliado' : 'Ideias exploradas na conversa'}>
          {criteria.map(([key, label]) => {
            const done = result?.feedback.emTema && result.feedback[key];
            return <li key={key} className={done ? 'is-done' : ''}>{done ? <Check size={15} /> : <Circle size={15} />}<span>{label}</span><span className="sr-only">{done ? ': atendido' : ': a explorar'}</span></li>;
          })}
        </ul>
      </div>
      <div className="chat-transcript" ref={transcript} role="log" aria-label="Conversa com o Kodi" aria-live="polite" aria-relevant="additions" tabIndex={0}>
        <p className="chat-demo-note">Demonstração acadêmica para adultos · Exemplos fictícios</p>
        {messages.map((message, index) => <div className={`chat-message ${message.role}`} key={index}>
          {message.role === 'assistant' && <img className="chat-message-avatar" src={kodi} alt="" />}
          <div className="chat-bubble"><span className="chat-author">{message.role === 'assistant' ? 'Kodi' : 'Você'}</span><p>{message.text}</p></div>
        </div>)}
        {busy && <div className="chat-message assistant"><img className="chat-message-avatar" src={kodi} alt="" /><div className="chat-bubble chat-thinking" role="status"><span aria-hidden="true">•••</span> Kodi está pensando…</div></div>}
        {result?.passed && <div className="chat-success"><Check size={21} /><div><strong>Missão concluída!</strong><p>{result.awardedXp ? `+${result.awardedXp} XP pela sua descoberta.` : 'Revisão feita! Seus XP já estão guardados.'}</p></div></div>}
      </div>
      <footer className="chat-composer-area">
        {error && <p role="alert" className="connection-error">{error} Sua mensagem está abaixo para tentar novamente.</p>}
        {result?.passed ? <div className="chat-completion-actions"><button className="start-button chat-return" onClick={onExit}>Voltar à trilha <ArrowLeft size={18} /></button><button className="chat-practice" onClick={() => { setResult(previous => ({ ...previous, passed: false })); requestAnimationFrame(() => input.current?.focus()); }}>Continuar praticando</button></div> : <form onSubmit={submit}>
          <label className="sr-only" htmlFor="mission-prompt">Mensagem para o Kodi</label>
          <div className="chat-composer">
            <textarea ref={input} id="mission-prompt" value={prompt} minLength={2} maxLength={600} required rows={2}
              disabled={busy} aria-describedby="chat-input-help" onChange={event => { setPrompt(event.target.value); setError(''); }}
              onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form.requestSubmit(); } }}
              placeholder="Escreva sua tentativa ou pergunte ao Kodi…" />
            <button type="submit" value="chat" className="chat-send" disabled={busy || prompt.trim().length < 2} aria-label="Conversar com o Kodi"><Send size={21} /></button>
          </div>
          <div className="chat-evaluate-row"><span>Use a seta para conversar. Escreveu seu pedido completo?</span><button type="submit" value="evaluate" disabled={busy || prompt.trim().length < 2}>Avaliar meu pedido <Check size={16} /></button></div>
          <div className="chat-input-help" id="chat-input-help"><span>Enter envia · Shift + Enter pula linha · Sem dados pessoais</span><span>{prompt.length}/600</span></div>
        </form>}
        <p className="chat-footer-note">Kodi dá pistas. A descoberta é sua.</p>
      </footer>
    </section>
  </main>;
}
