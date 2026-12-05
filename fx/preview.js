(() => {
  const byId = id => document.getElementById(id);
  const player = window.levelUpFX;
  const scrub = byId('scrub');
  const status = byId('status');
  const url = byId('obs-url');
  const choices = [...document.querySelectorAll('[data-choice]')];
  let selected = 'wicket';
  let attempt = 0;

  async function select(id) {
    selected = id;
    const request = ++attempt;
    choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.choice === id)));
    url.value = new URL(id + '/', location.href).href;
    scrub.disabled = true;
    status.textContent = 'Loading artwork…';
    const ok = await player.play(id);
    if (request !== attempt) return;
    status.textContent = ok ? '' : 'Artwork could not load. Select Replay to retry.';
    scrub.max = player.effects[id].duration;
    scrub.disabled = !ok;
  }

  choices.forEach(button => button.addEventListener('click', () => {
    const address = new URL(location.href);
    address.searchParams.set('effect', button.dataset.choice);
    history.replaceState(null, '', address);
    select(button.dataset.choice);
  }));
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
  select(Object.hasOwn(player.effects, requested) ? requested : 'wicket');
})();
