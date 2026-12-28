'use strict';

(() => {
  const opening = document.querySelector('.atlas-opening');
  const poster = opening.querySelector('.hero-art img');
  const film = opening.querySelector('.atlas-transition');
  const entries = opening.querySelector('.atlas-entry-figure');
  const replayAtlas = opening.querySelector('.atlas-play');
  const replaySignals = opening.querySelector('.globe-play');
  const stopAnimation = opening.querySelector('.atlas-stop');
  const cues = [...opening.querySelectorAll('[data-atlas-cue]')];
  const arrival = Number(opening.dataset.atlasArrival);
  const quiet = window.matchMedia('(prefers-reduced-motion: reduce)');
  const folder = new URL('.', film.src).href;
  const marble = folder + 'atlas-marble.webp';
  const midpoint = folder + 'atlas-midpoint.webp';
  const globe = folder + 'atlas-globe.webp';
  const rest = folder + 'atlas-rest.webp';
  const sequence = [marble, midpoint, rest];
  const stillScale = new Map([[marble, 1], [midpoint, 1.020], [globe, 1.035], [rest, 1.035]]);
  const finale = Number(film.dataset.finaleStart);
  let hasFilm = Boolean(film.canPlayType('video/webm; codecs="vp9"'));
  let inView = false;
  let started = false;
  let motionActive = false;
  let generation = 0;
  let stillIndex = 0;
  let activeCue;

  function score(time) {
    const cue = cues.findLast(line => time >= Number(line.dataset.atlasCue));
    if (cue !== activeCue) {
      activeCue?.removeAttribute('data-active');
      cue?.setAttribute('data-active', '');
      activeCue = cue;
    }
    opening.toggleAttribute('data-arrived', time >= arrival);
  }

  function stop(still = rest) {
    generation++;
    motionActive = false;
    film.pause();
    film.hidden = true;
    poster.src = still;
    entries.setAttribute('transform', `translate(656 1115) scale(${stillScale.get(still)}) translate(-656 -1115)`);
    opening.removeAttribute('data-playing');
    score(-1);
    if (document.activeElement === stopAnimation) replayAtlas.focus({ preventScroll: true });
    stopAnimation.hidden = true;
  }

  function updateControls() {
    const useStills = quiet.matches || !hasFilm;
    replayAtlas.textContent = useStills ? 'Show Atlas Stills' : 'Replay Atlas';
    replaySignals.textContent = useStills ? 'Show the Globe' : 'Replay Hero Signals';
  }

  async function play(start, still) {
    stop(still);
    started = true;
    motionActive = true;
    const request = generation;
    try {
      film.currentTime = start;
      await film.play();
      if (generation !== request) return;
      film.hidden = false;
      opening.setAttribute('data-playing', '');
      stopAnimation.hidden = false;
      score(film.currentTime);
    } catch {
      if (generation !== request) return;
      hasFilm = false;
      stop(still);
      updateControls();
    }
  }

  replayAtlas.addEventListener('click', () => {
    if (quiet.matches || !hasFilm) {
      started = true;
      stop(sequence[stillIndex]);
      stillIndex = (stillIndex + 1) % sequence.length;
    } else {
      play(0, marble);
    }
  });
  replaySignals.addEventListener('click', () => {
    if (quiet.matches || !hasFilm) {
      started = true;
      stop(globe);
    } else {
      play(finale, globe);
    }
  });
  stopAnimation.addEventListener('click', () => stop());
  film.addEventListener('timeupdate', () => {
    if (!film.hidden && motionActive) score(film.currentTime);
  });
  film.addEventListener('ended', () => stop());
  film.addEventListener('error', () => {
    hasFilm = false;
    stop();
    updateControls();
  });

  function sync() {
    if (!inView || document.hidden) {
      if (motionActive) stop();
    } else if (!started && hasFilm && !quiet.matches) {
      play(0, marble);
    }
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= .2;
      sync();
    }, { threshold: [0, .2] });
    observer.observe(opening);
  }
  document.addEventListener('visibilitychange', sync);
  quiet.addEventListener('change', () => {
    updateControls();
    if (quiet.matches) stop();
    else sync();
  });
  updateControls();
  replayAtlas.hidden = false;
  replaySignals.hidden = false;
})();
