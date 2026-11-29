import { useState } from 'react';
import Lesson from './Lesson.jsx';
import PromptMission from './PromptMission.jsx';
import Doodles from './Doodles.jsx';
import { request, startSession } from './api.js';
import { lessonStatus } from './progress.js';
import mascotPath from '../assets/mascote-tablet.png';
import wavingMascotPath from '../assets/mascote-acenando.png';
import { ArrowLeft, ArrowRight, Check, Home as HomeIcon, LockKeyhole, Menu, Route, Sparkles, Trophy, X, Palette, Search, Lightbulb, Brain, ShieldCheck } from 'lucide-react';

function Logo() {
  return <div className="logo-lockup" aria-label="Kodilii"><span className="logo-k">K</span><span className="logo-name">Kodilii</span></div>;
}

function Welcome({ onStart, busy, error }) {
  return (
    <main className="welcome-screen">
      <div className="background-orb orb-left" /><div className="background-orb orb-right" />
      <div className="dot-pattern pattern-top" /><div className="dot-pattern pattern-bottom" />
      <section className="welcome-content" aria-labelledby="welcome-title">
        <Logo />
        <div className="mascot-frame"><div className="mascot-halo" /><Doodles /><img src={mascotPath} alt="Kodi, o mascote amarelo do Kodilii, usando headset" /></div>
        <div className="welcome-copy"><h1 id="welcome-title">Aprenda IA<br /><span>brincando!</span></h1><p className="welcome-description">Explore ideias, faça descobertas e aprenda a usar a inteligência artificial com o Kodi.</p></div>
        <button className="start-button" type="button" onClick={onStart} disabled={busy}><span>{busy ? 'Carregando…' : 'Começar'}</span><span className="button-arrow" aria-hidden="true"><ArrowRight size={21} /></span></button>
        {error && <p role="alert" className="connection-error">{error}</p>}
        <p className="welcome-note">Uma aventura de aprendizado está esperando por você.</p>
      </section>
    </main>
  );
}

export function Home({ onBack, onStartLesson, progress, lessons, busy, error }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const completed = progress.completed.filter(id => id <= 4).length;
  const journeyLessons = lessons.filter(lesson => lesson.id <= 4).map((lesson) => ({ ...lesson, status: lessonStatus(progress, lesson.id) }));
  const missionStatus = lessonStatus(progress, 5);
  const verificationStatus = lessonStatus(progress, 6);

  return (
    <main className="journey-screen">
      {menuOpen && <button className="sidebar-backdrop" aria-label="Fechar menu" onClick={() => setMenuOpen(false)} />}
      <aside className={`journey-sidebar ${menuOpen ? 'is-open' : ''}`} aria-label="Menu principal">
        <Logo />
        <button className="sidebar-close journey-back" aria-label="Fechar menu" onClick={() => setMenuOpen(false)}><X size={22} /></button>
        <nav>
          <a href="#journey-home" onClick={() => setMenuOpen(false)}><span className="clay-nav-icon peach"><HomeIcon size={23} /></span>Início</a>
          <a className="active" href="#journey-path" onClick={() => setMenuOpen(false)}><span className="clay-nav-icon lavender"><Route size={23} /></span>Minha trilha</a>
          <a href="#journey-goal" onClick={() => setMenuOpen(false)}><span className="clay-nav-icon butter"><Trophy size={23} /></span>Objetivo</a>
        </nav>
        <div className="sidebar-kodi"><img src={wavingMascotPath} alt="" /><p>Vamos descobrir<br />juntos?</p><span>Uma ideia de cada vez.</span></div>
        <button className="sidebar-return" disabled={busy} onClick={onBack}><ArrowLeft size={18} />Voltar ao início</button>
      </aside>
      <div className="journey-main" id="journey-home">
      <header className="journey-topbar">
        <button className="journey-back mobile-menu-toggle" onClick={() => setMenuOpen(true)} aria-label="Abrir menu" aria-expanded={menuOpen}><Menu size={22} /></button>
        <span className="journey-heading">Minha trilha</span>
        <span className="journey-xp"><Sparkles size={18} aria-hidden="true" />{progress.xp} XP</span>
      </header>

      <section className="journey-content" aria-labelledby="journey-title">
        {error && <p role="alert" className="connection-error">{error}</p>}
        {busy && <p role="status">Abrindo a lição…</p>}
        <div className="journey-intro"><div><span className="journey-overline">Aprender. Imaginar. Descobrir.</span><h2>Pequenas ideias,<br /><span>grandes descobertas.</span></h2><p>Escolha seu próximo passo. O Kodi vai com você.</p></div><div className="clay-kodi-stage"><Doodles /><img src={wavingMascotPath} alt="Kodi acenando para você" /></div></div>
        <div className="journey-unit-surface">
        <header className="unit-banner">
          <span>UNIDADE 1</span>
          <h1 id="journey-title">Primeiros passos com IA</h1>
          <div className="unit-completion">
            <progress value={completed} max={journeyLessons.length} aria-label="Lições concluídas" />
            <small>{completed} de {journeyLessons.length}</small>
          </div>
        </header>

        <div className="journey-map" id="journey-path">
          <p className="journey-swipe-hint">Deslize para explorar a trilha <ArrowRight size={15} aria-hidden="true" /></p>
          <ol className="journey-lessons" aria-label="Lições da unidade" tabIndex={0}>
            {journeyLessons.map((lesson, index) => {
              const LessonIcon = [Lightbulb, Brain, Search, ShieldCheck][index] || Sparkles;
              return (
              <li className={`journey-step ${lesson.status}`} key={lesson.id}>
                {index < journeyLessons.length - 1 && (
                  <svg className="journey-connector" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <path d={index % 2 === 0 ? 'M 0 5 C 50 5, 50 95, 100 95' : 'M 0 95 C 50 95, 50 5, 100 5'} />
                  </svg>
                )}
                {lesson.status === 'current' && <span className="start-marker">{completed === 0 ? 'COMEÇAR' : 'CONTINUAR'}</span>}
                <button
                  className="journey-node"
                  disabled={busy || lesson.status === 'locked'}
                  aria-label={`${lesson.title} — ${lesson.status === 'locked' ? 'bloqueada' : lesson.status === 'complete' ? 'concluída' : 'continuar'}`}
                  aria-current={lesson.status === 'current' ? 'step' : undefined}
                  onClick={() => onStartLesson(lesson.id)}
                >
                  {lesson.status === 'complete' ? <Check size={32} /> : lesson.status === 'locked' ? <LockKeyhole size={27} /> : <LessonIcon size={32} />}
                </button>
                <span className="journey-lesson-title">{lesson.title}</span>
              </li>
            ); })}
          </ol>
          <div className="journey-kodi">
            <p>Vamos nessa!</p>
            <img src={wavingMascotPath} alt="Kodi torcendo por você" />
          </div>
        </div>
        </div>
        <section className="mission-entry" aria-labelledby="mission-title">
          <span className="question-kicker">UNIDADE 2 · CRIANDO COM IA</span>
          <div className="mission-create">
          <span className="clay-mission-icon peach" aria-hidden="true"><Palette size={30} /></span>
          <h2 id="mission-title">Uma ideia cheia de detalhes</h2>
          <p>{missionStatus === 'locked' ? 'Conclua as quatro descobertas para imaginar com o Kodi.' : 'Conte uma ideia sobre um animal e acrescente um detalhe. Vale inventar!'}</p>
          <button className="start-button" disabled={busy || missionStatus === 'locked'} onClick={() => onStartLesson(5)}>
            {missionStatus === 'locked' ? <LockKeyhole size={20} /> : <Sparkles size={20} />}
            {missionStatus === 'locked' ? 'Em breve na sua jornada' : missionStatus === 'complete' ? 'Revisar missão' : 'Criar com o Kodi'}
          </button>
          </div>
          <div className="mission-next-step">
            <span className="clay-mission-icon mint" aria-hidden="true"><Search size={30} /></span>
            <h3>2. Confira antes de confiar</h3>
            <p>{verificationStatus === 'locked' ? 'Depois de brincar com o Kodi, vamos conferir uma resposta de IA.' : 'Na história vale inventar. E na vida real? Vamos conferir juntos!'}</p>
            <button className="start-button" disabled={busy || verificationStatus === 'locked'} onClick={() => onStartLesson(6)}>
              {verificationStatus === 'locked' ? <LockKeyhole size={20} /> : verificationStatus === 'complete' ? <Check size={20} /> : <Sparkles size={20} />}
              {verificationStatus === 'locked' ? 'Conclua a missão com o Kodi' : verificationStatus === 'complete' ? 'Revisar investigação' : 'Investigar resposta'}
            </button>
          </div>
        </section>
        <footer className="journey-finish" id="journey-goal">
          <Trophy size={30} aria-hidden="true" />
          {progress.completed.length === lessons.length
            ? <><h2>Trilha concluída!</h2><p>Você conquistou {progress.xp} XP. Pode tocar nas lições para revisar quando quiser.</p></>
            : <p>Uma descoberta de cada vez.</p>}
        </footer>
      </section>
      </div>


    </main>
  );
}

function App() {
  const [screen, setScreen] = useState('welcome');
  const [activeLesson, setActiveLesson] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [progress, setProgress] = useState({ completed: [], xp: 0 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function navigate(nextScreen) {
    setError('');
    setScreen(nextScreen);
    window.scrollTo(0, 0);
  }

  async function enter() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const session = await startSession();
      setLessons(session.lessons);
      setProgress(session.progress);
      navigate('home');
    } catch (error) { setError(error.message); }
    finally { setBusy(false); }
  }

  async function openLesson(id) {
    if (busy || lessonStatus(progress, id) === 'locked') return;
    setBusy(true);
    setError('');
    try {
      const lesson = await request(id === 5 ? '/missions/prompt' : '/lessons/' + id);
      setActiveLesson(lesson);
      navigate(id === 5 ? 'mission' : 'lesson');
    } catch (error) { setError(error.message); }
    finally { setBusy(false); }
  }

  async function finishLesson(skip = false) {
    const result = await request('/lessons/' + activeLesson.id + (skip ? '/skip' : '/complete'), {});
    setProgress(result.progress);
    return result;
  }

  if (screen === 'welcome') return <Welcome onStart={enter} busy={busy} error={error} />;
  if (screen === 'mission') return <PromptMission history={activeLesson.history} initialResult={activeLesson.lastResult} onExit={() => navigate('home')} onReset={() => request('/missions/prompt/reset', {})} onEvaluate={async (prompt, action, requestId) => {
    const result = await request('/missions/prompt', { prompt, action, requestId }, 30000);
    setProgress(result.progress);
    return result;
  }} />;
  if (screen === 'lesson') return <Lesson key={activeLesson.id}
    lesson={activeLesson} onExit={() => navigate('home')} onComplete={finishLesson} onSkip={() => finishLesson(true)}
    onCheck={(questionIndex, optionIndex) => request('/lessons/' + activeLesson.id + '/answers', { questionIndex, optionIndex })} />;
  return <Home onBack={() => navigate('welcome')} onStartLesson={openLesson}
    progress={progress} lessons={lessons} busy={busy} error={error} />;
}

export default App;
