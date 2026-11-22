import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, Check, Circle, Pencil, Send } from 'lucide-react';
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
        <div className="kodi-chat-identity"><h1 id="chat-title">Ateliê do Kodi</h1><span>Um lugar para suas ideias</span></div>
        <span className="chat-unit">Unidade 2 · Criar</span>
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
      <div className="studio-workspace">
      <div className="studio-dialogue">
      <div className="studio-section-label"><span>Converse com o Kodi</span><span>01</span></div>
      <div className="chat-transcript" ref={transcript} role="log" aria-label="Conversa com o Kodi" aria-live="polite" aria-relevant="additions" tabIndex={0}>
        <p className="chat-demo-note">Demonstração acadêmica para adultos · Exemplos fictícios</p>
        {messages.map((message, index) => <div className={`chat-message ${message.role}`} key={index}>
          {message.role === 'assistant' && <img className="chat-message-avatar" src={kodi} alt="" />}
          <div className="chat-bubble"><span className="chat-author">{message.role === 'assistant' ? 'Kodi' : 'Você'}</span><p>{message.text}</p>
            {message.story && <span className="story-receipt"><BookOpen size={15} aria-hidden="true" /> Uma nova versão da sua história</span>}
          </div>
        </div>)}
        {busy && <div className="chat-message assistant"><img className="chat-message-avatar" src={kodi} alt="" /><div className="chat-bubble chat-thinking" role="status"><span aria-hidden="true">•••</span> Kodi está pensando…</div></div>}
      </div>
      <footer className="chat-composer-area">
        {error && <p role="alert" className="connection-error">{error} Sua mensagem está abaixo para tentar novamente.</p>}
        {result?.passed && !practicing ? <div className="studio-conversation-done"><Check size={18} /><p>{result.story ? 'Sua ideia virou uma história. Vamos ler?' : 'Você fez uma descoberta!'}</p>{!result.story && <button className="chat-practice" onClick={() => setPracticing(true)}>Continuar praticando</button>}</div> : <form onSubmit={submit}>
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
      </footer>
      </div>
      <aside className="studio-creation" aria-label="Sua criação">
        <div className="studio-section-label"><span>Sua criação</span><span>02</span></div>
        <article className={`story-sheet ${result?.story ? 'has-story' : ''}`} aria-live="polite">
          <div className="story-sheet-top"><BookOpen size={23} aria-hidden="true" /><span>Histórias do Kodilii</span></div>
          {result?.story ? <>
            <h2>Uma ideia.<br />Uma aventura.</h2>
            <p className="story-sheet-text">{result.story.text}</p>
            <div className="story-signature"><img src={kodi} alt="" /><span>Inventada por você e Kodi</span></div>
          </> : <div className="story-empty"><img src={kodi} alt="Kodi esperando sua ideia" /><h2>O começo é seu.</h2><p>Conte um animal e algo sobre ele. Sua história aparece aqui.</p></div>}
          <small className="story-fiction-note">Uma história de faz de conta.</small>
        </article>
        {result?.story?.previousText && <details className="chat-story-comparison"><summary>O que você mudou?</summary><p><strong>Seu pedido:</strong> {result.story.change}</p><p><strong>Antes:</strong> {result.story.previousText}</p><p>A nova versão está na folha acima.</p></details>}
        {result?.story && <div className="studio-story-actions">
          <button className="start-button" disabled={busy || editingStory} onClick={() => { setPracticing(true); setEditingStory(true); requestAnimationFrame(() => input.current?.focus()); }}><Pencil size={18} />{editingStory ? 'Conte sua mudança ao Kodi' : 'Mude uma coisa'}</button>
          <button className="studio-back" disabled={busy} onClick={onExit}><ArrowLeft size={17} />Voltar à trilha</button>
        </div>}
        {result?.passed && <p className="studio-reward"><Check size={16} />{result.awardedXp ? `+${result.awardedXp} XP · Descoberta concluída` : 'Descoberta concluída · XP já guardados'}</p>}
      </aside>
      </div>
    </section>
  </main>;
}
