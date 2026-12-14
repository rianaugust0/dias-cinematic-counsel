import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
const script = readFileSync('public/hero-video.js', 'utf8');
let reduced = false;
let intersect: (entries: { isIntersecting: boolean }[]) => void;
let paused = true;
let video: HTMLVideoElement;
beforeEach(() => {
  reduced = false;
  paused = true;
  document.body.innerHTML = `<video id="heroVideo" data-src="/film.mp4"></video><button id="filmPlay"><span></span></button><button id="filmSound"><span></span></button><svg><path id="filmPlayIcon"/><path id="filmSoundIcon"/></svg><p id="filmStatus"></p>`;
  video = document.querySelector('video')!;
  Object.defineProperty(video, 'paused', { configurable: true, get: () => paused });
  vi.stubGlobal('matchMedia', () => ({ get matches() { return reduced; }, addEventListener: vi.fn() }));
  vi.stubGlobal('IntersectionObserver', class { constructor(cb: typeof intersect) { intersect = cb; } observe() {} });
  vi.spyOn(video, 'play').mockImplementation(async () => { paused = false; video.dispatchEvent(new Event('playing')); });
  vi.spyOn(video, 'pause').mockImplementation(() => { paused = true; video.dispatchEvent(new Event('pause')); });
});
describe('First-fold video preferences', () => {
  it('attempts autoplay with sound first and falls back to muted when browser blocks unmuted autoplay', async () => {
    vi.spyOn(video, 'play').mockImplementation(async () => {
      if (!video.muted) throw new Error('NotAllowedError');
      paused = false;
      video.dispatchEvent(new Event('playing'));
    });
    window.eval(script);
    intersect([{ isIntersecting: true }]);
    await Promise.resolve();
    await Promise.resolve();
    expect(video.muted).toBe(true);
    expect(video.paused).toBe(false);
  });
  it('plays with sound right away when browser allows it', () => {
    window.eval(script);
    intersect([{ isIntersecting: true }]);
    expect(video.muted).toBe(false);
    expect(video.play).toHaveBeenCalledOnce();
  });
  it('does not fetch or autoplay when reduced motion is requested', () => {
    reduced = true;
    window.eval(script);
    intersect([{ isIntersecting: true }]);
    expect(video.play).not.toHaveBeenCalled();
    expect(video.getAttribute('src')).toBeNull();
  });
  it('keeps a visitor pause when the video reenters the viewport', () => {
    window.eval(script);
    intersect([{ isIntersecting: true }]);
    document.getElementById('filmPlay')!.click();
    intersect([{ isIntersecting: false }]);
    intersect([{ isIntersecting: true }]);
    expect(video.play).toHaveBeenCalledOnce();
    expect(video.paused).toBe(true);
  });
  it('toggles sound cleanly when the visitor clicks the sound button', () => {
    window.eval(script);
    expect(video.muted).toBe(true);
    document.getElementById('filmSound')!.click();
    expect(video.muted).toBe(false);
    expect(document.getElementById('filmSound')!.getAttribute('aria-label')).toBe('Desativar som');
    document.getElementById('filmSound')!.click();
    expect(video.muted).toBe(true);
    expect(document.getElementById('filmSound')!.getAttribute('aria-label')).toBe('Ativar som');
  });
  it('keeps the controls out of the picture while it plays and shows them on interaction or pause', () => {
    vi.useFakeTimers();
    const film = document.createElement('div');
    film.className = 'hero-film';
    video.replaceWith(film);
    film.append(video);
    window.eval(script);
    intersect([{ isIntersecting: true }]);
    vi.advanceTimersByTime(2000);
    expect(film.classList.contains('ui')).toBe(false);
    film.dispatchEvent(new Event('pointermove'));
    expect(film.classList.contains('ui')).toBe(true);
    vi.advanceTimersByTime(4000);
    expect(film.classList.contains('ui')).toBe(false);
    document.getElementById('filmPlay')!.click();
    vi.advanceTimersByTime(10000);
    expect(film.classList.contains('ui')).toBe(true);
    vi.useRealTimers();
  });
  it('plays the full-quality file on desktop, and the lighter one on mobile or a slow connection', () => {
    video.dataset['srcSmall'] = '/film-leve.mp4';
    window.eval(script);
    intersect([{ isIntersecting: true }]);
    expect(video.getAttribute('src')).toBe('/film.mp4');
    video.removeAttribute('src');
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('768px'), addEventListener: vi.fn() }));
    window.eval(script);
    intersect([{ isIntersecting: true }]);
    expect(video.getAttribute('src')).toBe('/film-leve.mp4');
    video.removeAttribute('src');
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: vi.fn() }));
    vi.stubGlobal('navigator', { connection: { effectiveType: '3g' } });
    window.eval(script);
    intersect([{ isIntersecting: true }]);
    expect(video.getAttribute('src')).toBe('/film-leve.mp4');
    vi.unstubAllGlobals();
  });
});
