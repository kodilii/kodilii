import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Lightbulb, Trophy } from 'lucide-react';
import kodi from '../assets/mascote-tablet.png';

export default function Lesson({ lesson, onExit, onComplete, onCheck }) {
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

  return (
    <main className="lesson-screen">
      <header className="lesson-top">
        <button className="journey-back" disabled={busy} onClick={onExit} aria-label="Voltar à trilha"><ArrowLeft /></button>
        <progress max={questions.length} value={stage === 'finished' ? questions.length : index} aria-label="Progresso da lição" />
        <span>{stage === 'finished' ? questions.length : index} / {questions.length}</span>
      </header>
      <section className="lesson-body">
        {error && <p className="connection-error" role="alert">{error} Sua resposta continua aqui.</p>}
        {stage === 'intro' && <>
          <img className="lesson-kodi" src={kodi} alt="Kodi com seu tablet" />
          <h1 tabIndex={-1} ref={titleRef}>{lesson.title}</h1>
          {lesson.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <button className="start-button" onClick={() => setStage('questions')}>Vamos descobrir!</button>
        </>}
        {stage === 'questions' && <>
          <div className="question-kicker">DESCOBERTA {index + 1} DE {questions.length}</div>
          {question.context && <aside className="lesson-evidence" aria-label="Situação para investigar"><span>CENÁRIO DA ATIVIDADE</span><p>{question.context}</p></aside>}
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
              {feedback === 'correct' ? <Check aria-hidden="true" /> : <Lightbulb aria-hidden="true" />}
              <div><strong>{feedback === 'correct' ? 'Boa descoberta!' : 'Vamos pensar mais um pouco?'}</strong><p>{feedbackMessage}</p></div>
            </div>}
          </div>
          {feedback === null && <button className="start-button" disabled={busy || selected === null} onClick={checkAnswer}>{busy ? 'Conferindo…' : 'Conferir resposta'}</button>}
          {feedback === 'retry' && <button className="start-button" onClick={() => { setFeedback(null); setSelected(null); }}>Tentar de novo</button>}
          {feedback === 'correct' && <button className="start-button" disabled={busy} onClick={advance}>{busy ? 'Salvando…' : index === questions.length - 1 ? 'Concluir lição' : 'Próxima pergunta'}</button>}
        </>}
        {stage === 'finished' && <>
          <Trophy className="lesson-trophy" size={64} aria-hidden="true" />
          <h1 ref={titleRef} tabIndex={-1}>{lesson.id === 4 ? 'Você concluiu sua primeira trilha!' : lesson.id === 6 ? 'Investigação concluída!' : 'Você fez uma nova descoberta!'}</h1>
          <p>{result.awardedXp === 0
            ? `Revisão concluída! Os ${lesson.xp} XP desta lição já estão no seu progresso.`
            : lesson.nextTitle
              ? `+${lesson.xp} XP! Você concluiu a lição e liberou “${lesson.nextTitle}”.`
              : `+${result.awardedXp} XP! Você concluiu esta etapa e agora tem ${result.progress.xp} XP na jornada!`}</p>
          <p>{lesson.summary}</p>
          <button className="start-button" onClick={onExit}>Voltar à trilha</button>
        </>}
      </section>
    </main>
  );
}
