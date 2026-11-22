import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Circle, Send, Sparkles } from 'lucide-react';
import kodi from '../assets/mascote-tablet.png';

const criteria = [['assunto', 'Sua ideia'], ['detalhe', 'Um detalhe novo']];
const greeting = { role: 'assistant', text: 'Oi! Vamos imaginar um animal? 🐾 Pode ser de verdade ou inventado. Me conta sua ideia!' };

export default function PromptMission({ onExit, onEvaluate, history = [], initialResult = null }) {
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState(() => [greeting, ...history]);
  const [result, setResult] = useState(initialResult);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [practicing, setPracticing] = useState(false);
  const [editingStory, setEditingStory] = useState(() => initialResult?.action === 'revise' && !initialResult.passed && Boolean(initialResult.story));
  const retryMessage = useRef(null);
  const pending = useRef(false);
  const transcript = useRef(null);
  const input = useRef(null);
  useEffect(() => {
    const node = transcript.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, busy, result]);

  async function submit(event) {
    event.preventDefault();
    if (pending.current || prompt.trim().length < 2 || (result?.passed && !practicing)) return;
    const text = prompt.trim();
    const action = editingStory ? 'revise' : 'chat';
    if (retryMessage.current?.text !== text || retryMessage.current?.action !== action) retryMessage.current = { text, action, id: crypto.randomUUID() };
    pending.current = true;
    setBusy(true); setError('');
    setMessages(previous => [...previous, { role: 'user', text }]);
    setPrompt('');
    try {
      const response = await onEvaluate(text, action, retryMessage.current.id);
      retryMessage.current = null;
      setResult(response);
      setMessages(previous => [...previous, { role: 'assistant', text: response.feedback.comentario,
        ...(response.passed && response.feedback.historia ? { story: response.feedback.historia } : {}) }]);
      if (action === 'revise' && response.passed) { setEditingStory(false); setPracticing(false); }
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
        <div><span className="question-kicker">NOSSA MISSÃO</span><h2>{editingStory ? 'Mude uma coisa' : 'Uma ideia cheia de detalhes'}</h2><p>{editingStory ? 'O que você quer mudar na sua história? Pode escrever pouquinho.' : 'Conte sua ideia e descubra mais um detalhe com o Kodi.'}</p></div>
        <ul className="chat-criteria" aria-label="Descobertas na conversa">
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
          <div className="chat-bubble"><span className="chat-author">{message.role === 'assistant' ? 'Kodi' : 'Você'}</span><p>{message.text}</p>
            {message.story && <section className="chat-story" aria-label="História inventada"><strong>Nossa mini-história</strong><p>{message.story}</p><small>Uma aventura inventada com sua ideia.</small></section>}
          </div>
        </div>)}
        {busy && <div className="chat-message assistant"><img className="chat-message-avatar" src={kodi} alt="" /><div className="chat-bubble chat-thinking" role="status"><span aria-hidden="true">•••</span> Kodi está pensando…</div></div>}
        {result?.story?.previousText && result.action === 'revise' && <details className="chat-story-comparison"><summary>O que mudou na história?</summary><p><strong>Você pediu:</strong> {result.story.change}</p><p><strong>Antes:</strong> {result.story.previousText}</p><p><strong>Depois:</strong> {result.story.text}</p><p>Uma nova instrução ajudou a IA a mudar o resultado.</p></details>}
        {result?.passed && !practicing && <div className="chat-success"><Check size={21} /><div><strong>{result.action === 'revise' ? 'Sua instrução mudou a história!' : 'Sua ideia ganhou um detalhe!'}</strong><p>{result.awardedXp ? `+${result.awardedXp} XP pela sua descoberta.` : 'Mais uma descoberta! Seus XP já estão guardados.'}</p></div></div>}
      </div>
      <footer className="chat-composer-area">
        {error && <p role="alert" className="connection-error">{error} Sua mensagem está abaixo para tentar novamente.</p>}
        {result?.passed && !practicing ? <div className="chat-completion-actions"><button className="start-button chat-return" onClick={onExit}>Voltar à trilha <ArrowLeft size={18} /></button><button className="chat-practice" onClick={() => { setPracticing(true); setEditingStory(Boolean(result.story)); requestAnimationFrame(() => input.current?.focus()); }}>{result.story ? 'Mude uma coisa' : 'Continuar praticando'}</button></div> : <form onSubmit={submit}>
          <label className="sr-only" htmlFor="mission-prompt">Mensagem para o Kodi</label>
          <div className="chat-composer">
            <textarea ref={input} id="mission-prompt" value={prompt} minLength={2} maxLength={600} required rows={2}
              disabled={busy} aria-describedby="chat-input-help" onChange={event => { setPrompt(event.target.value); setError(''); }}
              onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form.requestSubmit(); } }}
              placeholder={editingStory ? 'O que vamos mudar? Por exemplo: na lua…' : 'Conte sua ideia do seu jeito…'} />
            <button type="submit" value="chat" className="chat-send" disabled={busy || prompt.trim().length < 2} aria-label="Conversar com o Kodi"><Send size={21} /></button>
          </div>
          <div className="chat-evaluate-row"><span>Pode escrever pouquinho. O Kodi conversa com você!</span></div>
          <div className="chat-input-help" id="chat-input-help"><span>Enter envia · Shift + Enter pula linha · Sem dados pessoais</span><span>{prompt.length}/600</span></div>
        </form>}
        <p className="chat-footer-note">Kodi dá pistas. A descoberta é sua.</p>
      </footer>
    </section>
  </main>;
}
