(() => {
  'use strict';

  const catalog = window.levelUpCatalog;
  const picker = document.getElementById('control-sport');
  const output = document.getElementById('connection');
  const grid = document.getElementById('cues');
  const preview = document.getElementById('demo');
  const clear = document.getElementById('clear');
  const fragment = location.hash.slice(1);
  const local = /^(localhost|[0-9.]+)$/.test(location.hostname);
  if (local && /^[A-Za-z0-9_-]{32}$/.test(fragment)) {
    sessionStorage.setItem('levelup-fx-token', fragment);
    history.replaceState(null, '', location.pathname + location.search);
  }
  const token = local ? sessionStorage.getItem('levelup-fx-token') : null;
  let working = false;
  let cue = 0;

  async function api(route, body) {
    const request = { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' };
    if (body) {
      request.method = 'POST';
      request.headers['Content-Type'] = 'application/json';
      request.body = JSON.stringify(body);
    }
    const response = await fetch('api/' + route, request);
    const result = await response.json();
    if (!response.ok) throw Error(result.error || 'The cue could not be sent.');
  }

  async function trigger(id) {
    if (working) return;
    const name = catalog.events[id]?.name;
    if (!token) {
      preview.hidden = !id;
      const url = new URL('../' + catalog.sourcePath(id), location.href);
      url.searchParams.set('demo', String(++cue));
      preview.src = url.href;
      output.textContent = id ? 'Demo preview · ' + name : 'Demo preview cleared.';
      return;
    }
    working = true;
    grid.setAttribute('aria-busy', 'true');
    output.textContent = 'Sending to OBS…';
    try {
      await api('play', { effect: id });
      output.textContent = id ? 'Cue sent · ' + name : 'FX cleared.';
    } catch (error) {
      output.textContent = error.message;
    } finally {
      working = false;
      grid.setAttribute('aria-busy', 'false');
    }
  }

  for (const [key, name] of Object.entries(catalog.sports)) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = name;
    picker.append(option);
  }

  function buttons() {
    grid.replaceChildren(...Object.values(catalog.events)
      .filter(event => event.sport === picker.value)
      .map(event => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = event.name;
        button.addEventListener('click', () => trigger(event.id));
        return button;
      }));
  }

  picker.addEventListener('change', buttons);
  clear.addEventListener('click', () => trigger(null));
  buttons();
  if (token) {
    output.textContent = 'Checking OBS…';
    api('status').then(
      () => { if (output.textContent === 'Checking OBS…') output.textContent = 'OBS ready. Tap a celebration to send it to Program.'; },
      error => { if (output.textContent === 'Checking OBS…') output.textContent = error.message; }
    );
  } else if (local) {
    output.textContent = 'Demo mode. Use the private link printed by the relay to send cues to OBS.';
  }
})();
