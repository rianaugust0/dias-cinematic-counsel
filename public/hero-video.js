(() => {
  const video = document.getElementById('heroVideo');
  const play = document.getElementById('filmPlay');
  const sound = document.getElementById('filmSound');
  const status = document.getElementById('filmStatus');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let userPaused = false;
  let visible = true;
  const start = async () => {
    if (!video.src) video.src = video.dataset.src;
    try { await video.play(); status.textContent = ''; }
    catch { status.textContent = 'Toque em reproduzir para assistir.'; }
  };
  const sync = () => {
    const playing = !video.paused;
    play.setAttribute('aria-label', playing ? 'Pausar vídeo' : 'Reproduzir vídeo');
    play.setAttribute('aria-pressed', String(playing));
    if (video.parentElement.parentElement) video.parentElement.parentElement.classList.toggle('is-playing', playing);
    play.querySelector('span').textContent = playing ? 'Pausar' : 'Reproduzir';
    document.getElementById('filmPlayIcon').setAttribute('d', playing ? 'M8 5v14M16 5v14' : 'M8 5l11 7-11 7z');
    sound.setAttribute('aria-label', video.muted ? 'Ativar som' : 'Desativar som');
    sound.setAttribute('aria-pressed', String(!video.muted));
    sound.querySelector('span').textContent = video.muted ? 'Ativar som' : 'Desativar som';
    document.getElementById('filmSoundIcon').setAttribute('d', video.muted ? 'm16 9 6 6m0-6-6 6' : 'M16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14');
  };
  video.muted = true;
  video.addEventListener('playing', () => { video.classList.add('ready'); sync(); });
  video.addEventListener('pause', sync);
  const bar = document.getElementById('filmProgress');
  const time = document.getElementById('filmTime');
  const big = document.getElementById('filmBig');
  const full = document.getElementById('filmFull');
  const clock = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  video.addEventListener('timeupdate', () => {
    if (!video.duration) return;
    if (bar) bar.style.transform = `scaleX(${video.currentTime / video.duration})`;
    if (time) time.textContent = `${clock(video.currentTime)} / ${clock(video.duration)}`;
  });
  if (big) big.addEventListener('click', () => play.click());
  if (full) full.addEventListener('click', () => { const go = video.requestFullscreen || video.webkitEnterFullscreen; if (go) go.call(video); });
  video.addEventListener('volumechange', sync);
  video.addEventListener('error', () => { status.textContent = 'Vídeo indisponível. A imagem de capa foi mantida.'; sync(); });
  play.addEventListener('click', () => { userPaused = !video.paused; if (video.paused) start(); else video.pause(); });
  sound.addEventListener('click', () => { video.muted = !video.muted; if (!video.muted && video.paused) { userPaused = false; start(); } sync(); });
  const observer = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (!visible) video.pause();
    else if (!motion.matches && !userPaused && !document.hidden) start();
  }, {threshold: .15});
  observer.observe(video);
  motion.addEventListener('change', () => { if (motion.matches) video.pause(); else if (visible && !userPaused) start(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); else if (visible && !motion.matches && !userPaused) start(); });
  sync();
})();
