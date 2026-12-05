(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const player = window.levelUpFX;
  const catalog = window.levelUpCatalog;
  const picker = byId('sport');
  const choices = byId('choices');
  const scrub = byId('scrub');
  const status = byId('status');
  const url = byId('obs-url');
  let selected = 'wicket';
  let attempt = 0;

  for (const [key, name] of Object.entries(catalog.sports)) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = name;
    picker.append(option);
  }

  function showChoices(sport) {
    picker.value = sport;
    const entries = Object.values(catalog.events).filter(effect => effect.sport === sport);
    choices.replaceChildren(...entries.map(effect => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.choice = effect.id;
      button.textContent = effect.name;
      button.setAttribute('aria-pressed', String(effect.id === selected));
      button.addEventListener('click', () => select(effect.id, true));
      return button;
    }));
    return entries[0].id;
  }

  async function select(id, link = false) {
    selected = id;
    if (link) {
      const address = new URL(location.href);
      address.searchParams.set('effect', id);
      history.replaceState(null, '', address);
    }
    [...choices.children].forEach(button => button.setAttribute('aria-pressed', String(button.dataset.choice === id)));
    const request = ++attempt;
    url.value = new URL(catalog.sourcePath(id), location.href).href;
    scrub.disabled = true;
    status.textContent = 'Loading artwork…';
    const ok = await player.play(id);
    if (request !== attempt) return;
    status.textContent = ok ? '' : 'Artwork could not load. Select Replay to retry.';
    scrub.max = player.effects[id].duration;
    scrub.disabled = !ok;
  }

  picker.addEventListener('change', () => select(showChoices(picker.value), true));
  byId('replay').addEventListener('click', () => select(selected));
  scrub.addEventListener('input', () => player.seek(Number(scrub.value)));
  byId('backdrop').addEventListener('change', event => {
    byId('monitor').dataset.backdrop = event.target.value;
  });
  byId('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(url.value);
      status.textContent = 'OBS URL copied.';
    } catch {
      url.select();
      status.textContent = 'URL selected for copying.';
    }
  });
  document.addEventListener('fxframe', event => {
    scrub.value = event.detail;
    byId('time').value = event.detail.toFixed(1) + ' s';
  });
  const requested = new URLSearchParams(location.search).get('effect');
  const initial = Object.hasOwn(catalog.events, requested) ? catalog.events[requested] : catalog.events.wicket;
  showChoices(initial.sport);
  select(initial.id);
})();
