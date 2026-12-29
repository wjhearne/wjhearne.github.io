'use strict';
(() => {
  const panels = [...document.querySelectorAll('[data-seat-panel]')];
  const links = [...document.querySelectorAll('[data-seat-link]')];
  if (!panels.length || panels.length !== links.length) return;
  const byHash = new Map(panels.map(panel => ['#' + panel.id, panel]));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current;
  let timers = [];
  let generation = 0;
  let playing = false;
  function stop() {
    generation++;
    timers.forEach(timer => window.clearTimeout(timer));
    timers = [];
    playing = false;
    if (current) current.querySelector('[data-seat-play]').textContent = 'Play transformation';
  }
  function stage(panel, state) {
    panel.querySelector('.seat-portrait').dataset.state = state;
    for (const button of panel.querySelectorAll('[data-seat-stage]')) {
      button.setAttribute('aria-pressed', String(button.dataset.seatStage === state));
    }
    for (const image of panel.querySelectorAll('[data-seat-image]')) {
      image.setAttribute('aria-hidden', String(image.dataset.seatImage !== state));
    }
    panel.querySelector('.seat-status').textContent = panel.dataset.seatPanel + ': ' + state + ' portrait';
  }
  async function loadStills(panel) {
    const images = [...panel.querySelectorAll('img[data-still-src]')];
    for (const image of images) if (!image.hasAttribute('src')) image.src = image.dataset.stillSrc;
    await Promise.all(images.map(image => image.decode()));
  }
  function select(panel, focus) {
    stop();
    current = panel;
    for (const entry of panels) entry.hidden = entry !== panel;
    for (const link of links) {
      if (link.hash === '#' + panel.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    stage(panel, 'modern');
    if (focus) panel.querySelector('h2').focus();
  }
  for (const link of links) link.addEventListener('click', event => {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const panel = byHash.get(link.hash);
    if (!panel) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    select(panel, true);
  });
  for (const panel of panels) {
    panel.querySelector('.seat-modes').hidden = false;
    panel.querySelector('[data-seat-play]').hidden = reduce.matches;
    for (const button of panel.querySelectorAll('[data-seat-stage]')) button.addEventListener('click', async () => {
      stop();
      const token = generation;
      try {
        if (button.dataset.seatStage !== 'modern') await loadStills(panel);
        if (token === generation && current === panel) stage(panel, button.dataset.seatStage);
      } catch {
        if (token === generation) panel.querySelector('.seat-status').textContent = 'The portrait still could not load.';
      }
    });
    panel.querySelector('[data-seat-play]').addEventListener('click', async () => {
      const wasPlaying = playing;
      stop();
      if (wasPlaying || reduce.matches) return;
      const token = generation;
      try { await loadStills(panel); } catch {
        if (token === generation) panel.querySelector('.seat-status').textContent = 'The transformation could not load.';
        return;
      }
      if (token !== generation || current !== panel || reduce.matches) return;
      playing = true;
      panel.querySelector('[data-seat-play]').textContent = 'Stop transformation';
      stage(panel, 'marble');
      timers = [
        setTimeout(() => stage(panel, 'life'), 1700),
        setTimeout(() => stage(panel, 'modern'), 3600),
        setTimeout(stop, 4350),
      ];
    });
  }
  window.addEventListener('hashchange', () => {
    const panel = byHash.get(location.hash);
    if (panel && current !== panel) select(panel, true);
    else if (!location.hash && current !== panels[0]) select(panels[0], false);
  });
  reduce.addEventListener('change', () => {
    stop();
    for (const panel of panels) panel.querySelector('[data-seat-play]').hidden = reduce.matches;
    if (reduce.matches && current) stage(current, 'modern');
  });
  select(byHash.get(location.hash) || panels[0], false);
})();
