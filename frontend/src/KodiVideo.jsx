import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import videoUrl from '../assets/wqewqeewqeqw.mp4';
import { kodiExpressions } from './kodiExpressions.js';

export default function KodiVideo() {
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const video = useRef(null);
  useEffect(() => {
    if (!started) return;
    const player = video.current;
    player?.focus();
    player?.play().catch(() => { /* Os controles permitem tentar manualmente. */ });
    return () => player?.pause();
  }, [started]);

  return <div className="kodi-video-guide">
    <h2>O Kodi te mostra<br />como brincar.</h2>
    {started ? <video ref={video} controls playsInline preload="none" aria-label="Kodi explica a segunda etapa" onError={() => setFailed(true)}>
      <source src={videoUrl} type="video/mp4" />
      Seu navegador não consegue reproduzir este vídeo.
    </video> : <button className="kodi-video-cover" onClick={() => setStarted(true)} aria-label="Assistir à explicação do Kodi">
      <img src={kodiExpressions.hint} alt="" />
      <span><Play size={22} aria-hidden="true" />Assistir com o Kodi</span>
    </button>}
    {failed && <p role="alert">Não conseguimos abrir o vídeo. Você pode continuar conversando com o Kodi.</p>}
    <p>Conte um animal, invente um detalhe e veja sua ideia virar história.</p>
    <small>Você pode começar a conversar sem assistir.</small>
  </div>;
}
