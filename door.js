/* The front door, taken from the current site. Plain JavaScript. */
(() => {
  const root = document.documentElement;
  const reduce = root.classList.contains('calm') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  /* ---------- The door ---------- */
  const door = $('#door');
  const doorway = $('#doorway');
  const hintText = $('#door-hint-text');
  const dots = $$('.door__dots i');
  const knockWords = $$('.knock');
  let knocks = 0;
  let opened = false;
  let audio;
  let autoTimer;

  function knockSound() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const t = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(210, t);
      osc.frequency.exponentialRampToValueAtTime(72, t + 0.09);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.5, t + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.17);
      const len = Math.floor(audio.sampleRate * 0.03);
      const buf = audio.createBuffer(1, len, audio.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const noise = audio.createBufferSource();
      noise.buffer = buf;
      const band = audio.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 950;
      const g2 = audio.createGain();
      g2.gain.value = 0.22;
      noise.connect(band).connect(g2).connect(audio.destination);
      noise.start(t);
    } catch (e) { /* silence is fine */ }
  }

  function enter() { root.classList.add('entered'); }

  // The door swings, light pours out of the doorway and fills the screen, then clears to show the page
  function openDoor(quiet) {
    if (opened || !door) return;
    opened = true;
    clearTimeout(autoTimer);
    const leaf = $('#door-leaf');
    const scene = $('#door-scene');
    if (leaf && scene) {
      const r = leaf.getBoundingClientRect();
      const sr = scene.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      door.style.setProperty('--fx', `${cx}px`);
      door.style.setProperty('--fy', `${cy}px`);
      scene.style.transformOrigin = `${cx - sr.left}px ${cy - sr.top}px`;
    }
    door.classList.add('is-open');
    const T = reduce ? { flood: 320, through: 1050, done: 1800 } : { flood: 640, through: 1800, done: 2800 };
    setTimeout(() => door.classList.add('is-flood'), T.flood);
    setTimeout(() => {
      door.classList.add('is-through');
      root.classList.remove('door-closed');
      enter();
      window.dispatchEvent(new Event('scroll'));
    }, T.through);
    setTimeout(() => {
      door.setAttribute('hidden', '');
      const h = $('#hero-h');
      if (h && !quiet) h.focus({ preventScroll: true });
    }, T.done);
  }

  // Each knock lands as an eight-point star, in the brand colours
  function burst(x, y, bigger) {
    const el = document.createElement('span');
    el.className = `burst${bigger ? ' burst--big' : ''}`;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0L59 41L100 50L59 59L50 100L41 59L0 50L41 41Z" fill="${bigger ? '#E9B454' : '#BF4317'}"/><path d="M20 20L50 42L80 20L58 50L80 80L50 58L20 80L42 50Z" fill="${bigger ? '#BF4317' : '#E9B454'}"/></svg>`;
    door.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 950);
  }

  function knock(e) {
    if (opened) return;
    knocks += 1;
    clearTimeout(autoTimer);
    if (doorway) {
      // the star always shows, so a knock is never silent
      const r = doorway.getBoundingClientRect();
      const x = e && e.clientX ? e.clientX : r.left + r.width / 2;
      const y = e && e.clientY ? e.clientY : r.top + r.height * 0.44;
      burst(x, y, knocks > 1);
      if (!reduce) {
        doorway.classList.remove('thud');
        void doorway.offsetWidth;
        doorway.classList.add('thud');
      }
    }
    door.classList.add(knocks > 1 ? 'knocked-2' : 'knocked-1');
    if (dots[knocks - 1]) dots[knocks - 1].classList.add('on');
    if (knockWords[knocks - 1]) knockWords[knocks - 1].classList.add('on');
    if (hintText) hintText.textContent = knocks === 1 ? 'And once more' : 'Come on in';
    if (knocks >= 2) setTimeout(() => openDoor(false), reduce ? 220 : 400);
    else autoTimer = setTimeout(() => openDoor(true), 12000);
    if (navigator.vibrate) { try { navigator.vibrate(18); } catch (err) { /* fine */ } }
    knockSound();
  }

  if (door && root.classList.contains('door-closed')) {
    // One knock per touch. Pointer events where the browser has them, touch or mouse where it does not,
    // and a plain click as the last resort (screen readers, unusual in-app browsers).
    const hit = $('#door-hit');
    let lastDown = -1e9;
    const down = (e) => {
      const now = performance.now();
      if (now - lastDown < 60) return;
      knock(e);
      lastDown = performance.now();
    };
    if (window.PointerEvent) {
      hit.addEventListener('pointerdown', down);
    } else {
      hit.addEventListener('touchstart', (e) => { const t = e.touches && e.touches[0]; down(t ? { clientX: t.clientX, clientY: t.clientY } : e); }, { passive: true });
      hit.addEventListener('mousedown', (e) => { if (performance.now() - lastDown > 500) down(e); });
    }
    hit.addEventListener('click', (e) => { if (performance.now() - lastDown > 800) { knock(e); } });
    $('#door-skip').addEventListener('click', (e) => { e.stopPropagation(); openDoor(false); });
    document.addEventListener('keydown', (e) => { if (!opened && e.key === 'Escape') openDoor(false); });
    document.addEventListener('keydown', (e) => {
      if (opened || e.target.closest('#door-skip')) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); knock(); }
    });
    autoTimer = setTimeout(() => openDoor(true), 16000);
  } else {
    opened = true;
    if (door) door.setAttribute('hidden', '');
    root.classList.remove('door-closed');
    enter();
  }

})();
