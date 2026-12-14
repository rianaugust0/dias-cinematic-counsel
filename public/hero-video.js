/* First-fold film: muted autoplay while visible, visitor controls shown on interaction, full-quality file on every screen (lighter one only on data saver or slow connections), no autoplay with reduced motion or data saver. */
(() => {
  const video = document.getElementById('heroVideo');
  if (!video) return;
  const play = document.getElementById('filmPlay');
  const sound = document.getElementById('filmSound');
  const status = document.getElementById('filmStatus');
  const caption = document.getElementById('filmCaption');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const smallScreen = matchMedia('(max-width: 768px)');
  const net = navigator.connection || {};
  const saver = !!net.saveData;
  const slow = /(^|-)[23]g$/.test(net.effectiveType || '');
  const film = video.closest('.hero-film');
  const unmute = document.getElementById('filmUnmute');
  let userPaused = false;
  let userMuted = false;
  let visible = true;
  let captionTimer;
  let unlockArmed = false;
  const source = () => ((saver || slow || smallScreen.matches) && video.dataset.srcSmall) || video.dataset.src;
  const armAudioUnlock = () => {
    if (unlockArmed) return;
    unlockArmed = true;
    const unlock = e => {
      if (e && e.target && e.target.closest && e.target.closest('#filmSound, #filmPlay')) return;
      ['pointerdown', 'keydown', 'click'].forEach(ev => window.removeEventListener(ev, unlock, true));
      unlockArmed = false;
      if (userMuted || userPaused || !visible || motion.matches) return;
      video.muted = false;
      if (video.paused) video.play().catch(() => { video.muted = true; });
      showCaption();
      sync();
    };
    ['pointerdown', 'keydown', 'click'].forEach(ev => window.addEventListener(ev, unlock, { capture: true, passive: true }));
  };
  const start = async () => {
    if (!video.getAttribute('src')) video.src = source();
    if (!userMuted) {
      video.muted = false;
      try {
        await video.play();
        status.textContent = '';
        sync();
        return;
      } catch {
        video.muted = true;
        armAudioUnlock();
      }
    }
    try { await video.play(); status.textContent = ''; sync(); }
    catch { status.textContent = 'Toque em reproduzir para assistir.'; }
  };
  const auto = () => !motion.matches && !saver && !userPaused && !document.hidden;
  const sync = () => {
    const playing = !video.paused;
    play.setAttribute('aria-label', playing ? 'Pausar vídeo' : 'Reproduzir vídeo');
    play.setAttribute('aria-pressed', String(playing));
    if (film) {
      film.classList.toggle('is-playing', playing);
      film.classList.toggle('has-sound', !video.muted);
    }
    play.querySelector('span').textContent = playing ? 'Pausar' : 'Reproduzir';
    document.getElementById('filmPlayIcon').setAttribute('d', playing ? 'M8 5v14M16 5v14' : 'M8 5l11 7-11 7z');
    sound.setAttribute('aria-label', video.muted ? 'Ativar som' : 'Desativar som');
    sound.setAttribute('aria-pressed', String(!video.muted));
    sound.querySelector('span').textContent = video.muted ? 'Ativar som' : 'Desativar som';
    document.getElementById('filmSoundIcon').setAttribute('d', video.muted ? 'm16 9 6 6m0-6-6 6' : 'M16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14');
  };
  // The film has no speech: the caption names the soundtrack for a few seconds when sound is turned on.
  const showCaption = () => {
    const track = video.textTracks && video.textTracks[0];
    const cue = track && track.cues && track.cues[0];
    if (!caption || !cue) return;
    caption.textContent = cue.text;
    caption.classList.add('on');
    clearTimeout(captionTimer);
    captionTimer = setTimeout(() => caption.classList.remove('on'), 4500);
  };
  video.muted = true;
  if (video.textTracks && video.textTracks[0]) video.textTracks[0].mode = 'hidden';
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
  // Controls stay out of the picture and show while the visitor moves over it, touches it or reaches it by keyboard, and whenever the film is paused.
  if (film) {
    let uiTimer, mouse = false;
    const hideSoon = ms => { clearTimeout(uiTimer); uiTimer = setTimeout(() => { if (!video.paused && !film.matches(':focus-within')) film.classList.remove('ui'); }, ms); };
    const showUi = () => { film.classList.add('ui'); hideSoon(3200); };
    ['pointermove', 'focusin', 'keydown'].forEach(name => film.addEventListener(name, showUi));
    film.addEventListener('pointerdown', e => { mouse = e.pointerType === 'mouse'; showUi(); });
    film.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hideSoon(600); });
    video.addEventListener('click', () => { if (mouse) play.click(); });
    video.addEventListener('pause', () => { clearTimeout(uiTimer); film.classList.add('ui'); });
    video.addEventListener('playing', () => hideSoon(1600));
    if (video.paused) film.classList.add('ui');
  }
  // The film's colours wash over the shelves around it: a tiny copy of the picture, repainted a few times a second and blurred by CSS.
  const amb = document.getElementById('heroAmb');
  const ink = amb && amb.getContext ? amb.getContext('2d') : null;
  if (ink) {
    let ambTimer;
    const paint = from => { try { ink.drawImage(from, 0, 0, amb.width, amb.height); amb.classList.add('on'); } catch { /* picture not decoded yet */ } };
    const poster = film && film.querySelector('.hero-film-poster');
    if (poster && poster.complete && poster.naturalWidth) paint(poster);
    else if (poster) poster.addEventListener('load', () => paint(poster), {once: true});
    video.addEventListener('playing', () => { clearInterval(ambTimer); ambTimer = setInterval(() => paint(video), 180); });
    video.addEventListener('pause', () => clearInterval(ambTimer));
  }
  if (full) full.addEventListener('click', () => { const go = video.requestFullscreen || video.webkitEnterFullscreen; if (go) go.call(video); });
  video.addEventListener('volumechange', sync);
  video.addEventListener('error', () => { status.textContent = 'Vídeo indisponível. A imagem de capa foi mantida.'; sync(); });
  play.addEventListener('click', () => { userPaused = !video.paused; if (video.paused) start(); else video.pause(); });
  sound.addEventListener('click', () => {
    video.muted = !video.muted;
    userMuted = video.muted;
    if (!video.muted) { showCaption(); if (video.paused) { userPaused = false; start(); } }
    sync();
  });
  if (unmute) unmute.addEventListener('click', e => {
    e.stopPropagation();
    userMuted = false;
    video.muted = false;
    showCaption();
    if (video.paused) { userPaused = false; start(); }
    sync();
  });
  const observer = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (!visible) video.pause();
    else if (auto()) start();
  }, {threshold: .15});
  observer.observe(video);
  motion.addEventListener('change', () => { if (motion.matches) video.pause(); else if (visible && auto()) start(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); else if (visible && auto()) start(); });
  sync();
})();
