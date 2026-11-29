import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, Check, Search } from 'lucide-react';
import kodi from '../assets/mascote-tablet.png';
import { kodiExpressions } from './kodiExpressions.js';

export default function Lesson({ lesson, onExit, onComplete, onCheck, onSkip }) {
  const [stage, setStage] = useState('intro');
  const [index, setIndex] = useState(lesson.resumeIndex || 0);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const titleRef = useRef(null);
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [result, setResult] = useState(null);
  const { questions } = lesson;
  const question = questions[index];
  const investigation = lesson.id === 6;
  const answeredCount = stage === 'finished' ? questions.length : index + (feedback === 'correct' ? 1 : 0);

  useEffect(() => { titleRef.current?.focus(); }, [stage, index]);

  async function checkAnswer() {
    if (pending.current || selected === null) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      const response = await onCheck(index, selected);
      setFeedback(response.correct ? 'correct' : 'retry');
      setFeedbackMessage(response.message);
    } catch (error) { setError(error.message); }
    finally { pending.current = false; setBusy(false); }
  }

  async function advance() {
    if (pending.current) return;
    if (index === questions.length - 1) {
      pending.current = true;
      setBusy(true);
      setError('');
      try {
        setResult(await onComplete());
        setStage('finished');
      } catch (error) { setError(error.message); }
      finally { pending.current = false; setBusy(false); }
    } else {
      setIndex(index + 1);
      setSelected(null);
      setFeedback(null);
    }
  }

  async function skipLesson() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true); setError('');
    try { setResult(await onSkip()); setStage('finished'); }
    catch (error) { setError(error.message); }
    finally { pending.current = false; setBusy(false); }
  }

  return (
    <main className={`lesson-screen ${investigation ? 'investigation-screen' : ''}`}>
      <header className="lesson-top">
        <button className="journey-back" disabled={busy} onClick={onExit} aria-label="Voltar à trilha"><ArrowLeft /></button>
        {investigation && <div className="investigation-identity"><img src={kodi} alt="" /><div><strong>Descobertas com Kodi</strong><span>Unidade 2 · Conferir</span></div></div>}
        <progress max={questions.length} value={answeredCount} aria-label="Progresso da lição" />
        <span>{answeredCount} / {questions.length}</span>
      </header>
      {investigation && <ol className="investigation-steps" aria-label="Etapas da investigação">{['Imaginar', 'Conferir', 'Corrigir'].map((label, step) => <li key={label} className={step < answeredCount ? 'is-complete' : ''} aria-current={stage !== 'finished' && step === index ? 'step' : undefined}><span>{step < answeredCount ? <Check size={16} aria-hidden="true" /> : step + 1}</span>{label}</li>)}</ol>}
      <section className="lesson-body">
        {stage !== 'finished' && onSkip && <div className="lesson-demo-actions"><span>Apresentação</span><button className="chat-practice" disabled={busy} onClick={skipLesson}>Pular e concluir lição</button></div>}
        {error && <p className="connection-error" role="alert">{error} Sua resposta continua aqui.</p>}
        {stage === 'intro' && <div className="lesson-introduction">
          <div className="lesson-intro-art">
          <img className="lesson-kodi" src={investigation ? kodiExpressions.thinking : kodiExpressions.hint} alt={investigation ? 'Kodi pensando em uma pergunta' : 'Kodi apresentando uma descoberta'} />
          {investigation && <span>Vamos olhar mais de perto?</span>}
          </div>
          <div className="lesson-intro-copy">
          <h1 tabIndex={-1} ref={titleRef}>{lesson.title}</h1>
          {lesson.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <button className="start-button" onClick={() => setStage('questions')}>Vamos descobrir!</button>
          </div>
        </div>}
        {stage === 'questions' && <div className="lesson-question-layout">
          <div className="lesson-situation">
          <div className="question-kicker">DESCOBERTA {index + 1} DE {questions.length}</div>
          {question.context && <aside className="lesson-evidence" aria-label="Situação para investigar">{investigation && <BookOpen size={26} aria-hidden="true" />}<span>{investigation ? 'Nossa investigação' : 'CENÁRIO DA ATIVIDADE'}</span><p>{question.context}</p>{investigation && <small>Um exemplo para pensar com o Kodi.</small>}</aside>}
          {investigation && <div className="investigation-companion"><img src={kodiExpressions.thinking} alt="" /><p>Observe a situação.<br />Depois, escolha sua resposta.</p></div>}
          </div>
          <div className="lesson-answer-area">
          {investigation && <span className="investigation-prompt-label"><Search size={16} aria-hidden="true" />Sua vez de descobrir</span>}
          <h1 tabIndex={-1} ref={titleRef}>{question.title}</h1>
          <fieldset className="lesson-options" disabled={busy || feedback !== null}>
            <legend>Escolha uma resposta</legend>
            {question.options.map((option, optionIndex) => (
              <label className={selected === optionIndex ? 'chosen' : ''} key={option}>
                <input type="radio" name={`question-${index}`} checked={selected === optionIndex} onChange={() => setSelected(optionIndex)} />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
          <div aria-live="polite" aria-atomic="true">
            {feedback && <div className={`answer-feedback ${feedback}`}>
              <img className="kodi-feedback-expression" src={feedback === 'correct' ? kodiExpressions.happy : kodiExpressions.hint} alt="" />
              <div><strong>{feedback === 'correct' ? 'Boa descoberta!' : 'Vamos pensar mais um pouco?'}</strong><p>{feedbackMessage}</p></div>
            </div>}
          </div>
          {feedback === null && <button className="start-button" disabled={busy || selected === null} onClick={checkAnswer}>{busy ? 'Conferindo…' : 'Conferir resposta'}</button>}
          {feedback === 'retry' && <button className="start-button" onClick={() => { setFeedback(null); setSelected(null); }}>Tentar de novo</button>}
          {feedback === 'correct' && <button className="start-button" disabled={busy} onClick={advance}>{busy ? 'Salvando…' : index === questions.length - 1 ? 'Concluir lição' : 'Próxima pergunta'}</button>}
          </div>
        </div>}
        {stage === 'finished' && <div className="lesson-finished">
          <img className="kodi-completion-expression" src={kodiExpressions.celebrating} alt="Kodi comemorando sua descoberta" />
          <h1 ref={titleRef} tabIndex={-1}>{lesson.id === 4 ? 'Você concluiu sua primeira trilha!' : lesson.id === 6 ? 'Investigação concluída!' : 'Você fez uma nova descoberta!'}</h1>
          {result.skipped && <p>Lição concluída pelo atalho de apresentação. Você pode voltar para responder depois.</p>}
          <p>{result.awardedXp === 0
            ? `Revisão concluída! Os ${lesson.xp} XP desta lição já estão no seu progresso.`
            : lesson.nextTitle
              ? `+${lesson.xp} XP! Você concluiu a lição e liberou “${lesson.nextTitle}”.`
              : `+${result.awardedXp} XP! Você concluiu esta etapa e agora tem ${result.progress.xp} XP na jornada!`}</p>
          <p>{lesson.summary}</p>
          <button className="start-button" onClick={onExit}>Voltar à trilha</button>
        </div>}
      </section>
    </main>
  );
}
