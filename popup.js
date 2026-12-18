// Münze werfen – fair coin flip with a 3D animation, stats and history.
(() => {
  const coin = document.getElementById('coin');
  const stage = document.getElementById('stage');
  const btn = document.getElementById('flipBtn');
  const resultEl = document.getElementById('result');
  const historyEl = document.getElementById('history');
  const els = {
    kopfN: document.getElementById('kopfN'),
    zahlN: document.getElementById('zahlN'),
    totalN: document.getElementById('totalN'),
    kopfP: document.getElementById('kopfP'),
    zahlP: document.getElementById('zahlP')
  };

  const storage = (globalThis.chrome && chrome.storage && chrome.storage.local) || null;
  let stats = { kopf: 0, zahl: 0, history: [] };
  let angle = 0;
  let busy = false;

  // Fair 50/50 using the browser's cryptographic random generator.
  function fairFlip() {
    const buf = new Uint8Array(1);
    crypto.getRandomValues(buf);
    return (buf[0] & 1) === 0 ? 'kopf' : 'zahl';
  }

  function render() {
    const total = stats.kopf + stats.zahl;
    els.kopfN.textContent = stats.kopf;
    els.zahlN.textContent = stats.zahl;
    els.totalN.textContent = total;
    els.kopfP.textContent = total ? Math.round((stats.kopf / total) * 100) + '%' : '0%';
    els.zahlP.textContent = total ? Math.round((stats.zahl / total) * 100) + '%' : '0%';
    historyEl.replaceChildren(
      ...stats.history.map((r) => {
        const c = document.createElement('span');
        c.className = 'chip' + (r === 'zahl' ? ' z' : '');
        c.textContent = r === 'kopf' ? 'K' : 'Z';
        c.title = r === 'kopf' ? 'Kopf' : 'Zahl';
        return c;
      })
    );
  }

  function save() {
    if (storage) storage.set({ stats }).catch?.(() => {});
  }

  function flip() {
    if (busy) return;
    busy = true;
    btn.disabled = true;
    const r = fairFlip();
    resultEl.classList.remove('pop');
    resultEl.textContent = '…';

    // Spin 5–7 full turns, then land on the right face.
    const turns = 5 + Math.floor(Math.random() * 3);
    const base = angle - (angle % 360) + turns * 360;
    angle = base + (r === 'zahl' ? 180 : 0);
    coin.classList.remove('toss');
    void coin.offsetWidth; // restart the lift animation
    coin.classList.add('toss');
    stage.classList.remove('tossing'); void stage.offsetWidth; stage.classList.add('tossing');
    coin.style.transform = `rotateY(${angle}deg)`;

    setTimeout(() => {
      stats[r] += 1;
      stats.history = [r, ...stats.history].slice(0, 12);
      resultEl.textContent = r === 'kopf' ? 'Kopf!' : 'Zahl!';
      void resultEl.offsetWidth;
      resultEl.classList.add('pop');
      render();
      save();
      busy = false;
      btn.disabled = false;
      btn.focus();
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : 1250);
  }

  btn.addEventListener('click', flip);
  stage.addEventListener('click', flip);
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      flip();
    }
  });

  document.getElementById('resetBtn').addEventListener('click', () => {
    stats = { kopf: 0, zahl: 0, history: [] };
    resultEl.textContent = 'Bereit?';
    render();
    save();
  });

  // Load saved stats.
  if (storage) {
    storage.get('stats').then((s) => {
      if (s && s.stats) stats = { kopf: 0, zahl: 0, history: [], ...s.stats };
      render();
    }).catch(() => render());
  } else {
    render();
  }
  btn.focus();
})();
