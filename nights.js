// ===== Nights at Ambrosenok — хоррор в духе FNAF 2: фонарь, маска, камеры, шкатулка =====
function createNights(canvas) {
  const ctx = canvas.getContext('2d');
  const W = 800, H = 480;                        // логические размеры
  const S = PERF.S;                                  // разрешение отрисовки (облегчено, чтобы телефон не грелся)
  canvas.width = W * S;                          // повышенное разрешение
  canvas.height = H * S;
  ctx.scale(S, S);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'medium';

  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const HOUR = 28 * 60;                          // кадров в одном игровом часе (ночь ≈ 2 мин 48 с)
  const NIGHTS = 5;
  const BEST_KEY = 'nightsBest';
  const SCENE_H = 410;                           // высота «комнаты», ниже — панель кнопок
  const HOURS = ['12 AM', '1 AM', '2 AM', '3 AM', '4 AM', '5 AM', '6 AM'];

  // ----- персонажи -----
  // path — комнаты по пути к офису; entry — откуда лезет; counter: mask — только маска, light — ещё и фонарь
  const CHARS = {
    bear:  { name: 'Мишутка', color: '#b9783f', dark: '#5c3a1c', eye: '#ffe14d', path: [0, 1, 3], entry: 'hall',  every: 300, light: false },
    bunny: { name: 'Зая',     color: '#a779d6', dark: '#4a2a72', eye: '#ff4dd2', path: [0, 2, 4], entry: 'lvent', every: 276, light: true },
    chick: { name: 'Цыпа',    color: '#f2c935', dark: '#8a6c08', eye: '#ff3b3b', path: [0, 1, 5], entry: 'rvent', every: 252, light: true },
    fox:   { name: 'Рыжик',   color: '#e8602f', dark: '#6e2410', eye: '#9dff4d', path: [2],       entry: 'hall',  every: 0,   light: false }
  };
  // Фото-«текстуры» аниматроников
  const PHOTO_SRC = {
    bear: 'assets/img12.jpg',
    bunny: 'assets/img13.jpg',
    chick: 'assets/img14.jpg',
    fox: 'assets/img15.jpg',
    puppet: 'assets/img16.jpg'
  };
  const PHOTOS = {};
  Object.keys(PHOTO_SRC).forEach(k => { const im = new Image(); im.src = PHOTO_SRC[k]; PHOTOS[k] = im; });
  const photoOf = k => { const im = PHOTOS[k]; return im && im.complete && im.naturalWidth ? im : null; };
  const ROOMS = ['Сцена', 'Праздничный зал', 'Запчасти', 'Коридор', 'Левая вентиляция', 'Правая вентиляция', 'Шкатулка'];
  const LEVELS = [null,
    { bear: 2, bunny: 3, chick: 3, fox: 2 },
    { bear: 4, bunny: 5, chick: 5, fox: 4 },
    { bear: 6, bunny: 7, chick: 7, fox: 6 },
    { bear: 9, bunny: 10, chick: 10, fox: 9 },
    { bear: 13, bunny: 14, chick: 14, fox: 13 }
  ];
  const ZONE_OF = { hall: 'C', lvent: 'L', rvent: 'R' };
  const ZONE_POS = { L: { x: 100, y: 205 }, C: { x: 400, y: 190 }, R: { x: 700, y: 205 } };
  const ENTRY_POS = { hall: { x: 400, y: 205 }, lvent: { x: 100, y: 210 }, rvent: { x: 700, y: 210 } };

  // ----- состояние -----
  let state = 'title';                           // title | intro | play | scare | dead | dawn | win
  let frame = 0, night = 1, tFrames = 0, introT = 0, scareT = 0, scareWho = null, dawnT = 0, overAt = 0;
  let battery = 100, batLock = false, mb = 100, puppetT = -1;
  let mask = 0, maskOn = false, camF = 0, camOn = false, camSel = 3;
  let lightZone = null, lastZone = null, lightT = 0;
  let shake = 0, flash = 0, repelFx = 0;
  let best = Number(localStorage.getItem(BEST_KEY)) || 0;
  let enemies = [];
  const keys = new Set();
  const touches = new Map();                     // pointerId -> id кнопки
  let windTick = 0;

  // ----- звук (WebAudio, без файлов) -----
  let ac = null, humGain = null;
  const muted = () => typeof musicMuted !== 'undefined' && musicMuted;
  function audio() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return ac; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      humGain = ac.createGain(); humGain.gain.value = 0;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220;
      [50, 100.7].forEach(f => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(); });
      lp.connect(humGain); humGain.connect(ac.destination);
    } catch (e) { ac = null; }
    return ac;
  }
  function tone(freq, dur, vol, type, slideTo, delay) {
    if (!ac || muted()) return;
    try {
      const t0 = ac.currentTime + (delay || 0);
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + dur + 0.05);
    } catch (e) {}
  }
  function noise(dur, vol, freq) {
    if (!ac || muted()) return;
    try {
      const n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const src = ac.createBufferSource(); src.buffer = buf;
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq || 1000;
      const g = ac.createGain(); g.gain.value = vol;
      src.connect(bp); bp.connect(g); g.connect(ac.destination); src.start();
    } catch (e) {}
  }
  function bell(freq, delay) {                   // колокол: негармонические обертоны с долгим затуханием
    [[1, 1, 2.6], [2.76, 0.55, 1.7], [5.4, 0.3, 1.0], [8.93, 0.14, 0.6]].forEach(p => tone(freq * p[0], p[2], 0.15 * p[1], 'sine', 0, delay));
  }
  function cheer(delay, dur) {                   // толпа: шум через «голосовые» фильтры + хор детских голосов
    if (!ac || muted()) return;
    try {
      const t0 = ac.currentTime + delay, n = Math.floor(ac.sampleRate * dur);
      const buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource(); src.buffer = buf;
      const env = ac.createGain(), mod = ac.createGain();
      env.gain.setValueAtTime(0.0001, t0); env.gain.exponentialRampToValueAtTime(0.2, t0 + 0.35);
      env.gain.setValueAtTime(0.2, t0 + dur * 0.65); env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      mod.gain.value = 0.75;
      const lfo = ac.createOscillator(), lg = ac.createGain();
      lfo.frequency.value = 7; lg.gain.value = 0.25; lfo.connect(lg); lg.connect(mod.gain); lfo.start(t0); lfo.stop(t0 + dur);
      [900, 1800, 3000].forEach(f => {
        const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 1.1;
        src.connect(bp); bp.connect(env);
      });
      env.connect(mod); mod.connect(ac.destination); src.start(t0);
      for (let k = 0; k < 14; k++) {             // отдельные детские «ура!»: голос идёт вверх с вибрато
        const at = t0 + Math.random() * (dur - 1.4), len = 0.5 + Math.random() * 0.5, f0 = 420 + Math.random() * 320;
        const o = ac.createOscillator(), vib = ac.createOscillator(), vg = ac.createGain();
        const fm = ac.createBiquadFilter(), g = ac.createGain();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f0 * 1.35, at + len * 0.5);
        o.frequency.exponentialRampToValueAtTime(f0 * 1.1, at + len);
        vib.frequency.value = 6 + Math.random() * 2; vg.gain.value = 9; vib.connect(vg); vg.connect(o.frequency);
        fm.type = 'bandpass'; fm.frequency.value = 1100 + Math.random() * 400; fm.Q.value = 3;
        g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.05, at + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
        o.connect(fm); fm.connect(g); g.connect(ac.destination);
        o.start(at); o.stop(at + len + 0.05); vib.start(at); vib.stop(at + len + 0.05);
      }
    } catch (e) {}
  }
  const sfx = {
    clang() { noise(0.3, 0.35, 700); tone(160, 0.35, 0.18, 'square', 70); },
    repel() { tone(380, 0.25, 0.12, 'triangle', 90); },
    scare() { noise(1.0, 0.7, 2200); tone(110, 0.9, 0.3, 'sawtooth', 900); tone(70, 0.9, 0.3, 'square', 600); },
    chime() {                                  // 6 AM как в FNAF: колокольный бой + радостные крики детей (синтез, без файлов)
      [[0, 659], [0.85, 659], [1.7, 659], [2.55, 880]].forEach(b => bell(b[1], b[0]));
      cheer(0.6, 3.8);
    },
    tink() { tone(1100 + Math.random() * 500, 0.14, 0.05, 'sine'); },
    click() { tone(520, 0.05, 0.05, 'square'); }
  };

  // ----- ночь -----
  function makeEnemies() {
    const lv = LEVELS[night];
    enemies = Object.keys(CHARS).map(k => ({
      kind: k, level: lv[k], stage: 0, moveT: Math.floor(rand(0, 200)), entry: null, entryT: 0, lit: 0, prog: 0
    }));
  }
  function startNight() {
    tFrames = 0; battery = 100; batLock = false; mb = 100; puppetT = -1;
    mask = 0; maskOn = false; camF = 0; camOn = false; camSel = 3;
    lightZone = null; lastZone = null; lightT = 0; shake = 0; flash = 0; repelFx = 0;
    makeEnemies();
    state = 'play';
  }
  function startGame() { audio(); night = 1; state = 'intro'; introT = 0; }
  function retryNight() { audio(); state = 'intro'; introT = 0; }

  const entryWindow = () => Math.max(190, 320 - night * 22);   // кадров, пока враг в офисе
  function arrive(e) {
    e.entry = CHARS[e.kind].entry; e.entryT = entryWindow(); e.lit = 0;
    sfx.clang();
  }
  function retreat(e) {
    e.entry = null; e.lit = 0; e.moveT = 0;
    if (e.kind === 'fox') e.prog = 18; else e.stage = 0;
    repelFx = 14; sfx.repel();
  }
  function triggerScare(who) {
    if (state !== 'play') return;
    state = 'scare'; scareWho = who; scareT = 0; camOn = false; maskOn = false;
    sfx.scare();
  }

  // ----- ввод -----
  const HOLD = { lL: 1, lC: 1, lR: 1, wind: 1 };
  const KEY_HOLD = { KeyA: 'lL', ArrowLeft: 'lL', KeyW: 'lC', ArrowUp: 'lC', KeyD: 'lR', ArrowRight: 'lR', KeyE: 'wind' };
  const isHeld = id => {
    for (const v of touches.values()) if (v === id) return true;
    for (const k of keys) if (KEY_HOLD[k] === id) return true;
    return false;
  };
  function toggleMask() {
    if (state !== 'play') return;
    sfx.click();
    if (!maskOn) { maskOn = true; camOn = false; } else maskOn = false;
  }
  function toggleCam() {
    if (state !== 'play') return;
    sfx.click();
    if (!camOn) { camOn = true; maskOn = false; } else camOn = false;
  }

  // кнопки: нижняя панель зависит от режима, кнопки камер — на планшете
  const BAR_Y = 424, BAR_H = 50;
  const BTN_OFFICE = [
    { id: 'lL', label: '◀ ФОНАРЬ', x: 12, w: 148 },
    { id: 'lC', label: '▲ КОРИДОР', x: 169, w: 148 },
    { id: 'lR', label: 'ФОНАРЬ ▶', x: 326, w: 148 },
    { id: 'mask', label: '😷 МАСКА', x: 483, w: 148 },
    { id: 'cam', label: '📟 КАМЕРА', x: 640, w: 148 }
  ];
  const BTN_CAM = [
    { id: 'wind', label: '🎵 ЗАВОДИТЬ ШКАТУЛКУ (держи)', x: 12, w: 360 },
    { id: 'mask', label: '😷 МАСКА', x: 381, w: 200 },
    { id: 'cam', label: '✕ ЗАКРЫТЬ', x: 590, w: 198 }
  ];
  BTN_OFFICE.concat(BTN_CAM).forEach(b => { b.y = BAR_Y; b.h = BAR_H; });
  const CAM_BTNS = ROOMS.map((n, i) => ({ id: 'c' + i, label: n, x: 590, y: 54 + i * 48, w: 170, h: 42 }));
  const activeBtns = () => (camF > 0.5 ? BTN_CAM.concat(CAM_BTNS) : BTN_OFFICE);

  const logical = e => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
  const inRect = (p, b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
  const buttonAt = p => { for (const b of activeBtns()) if (inRect(p, b)) return b.id; return null; };

  function press(id) {
    if (id === 'mask') toggleMask();
    else if (id === 'cam') toggleCam();
    else if (id[0] === 'c' && id.length === 2) { camSel = Number(id[1]); sfx.click(); }
  }
  function onPointerDown(e) {
    e.preventDefault();
    audio();
    if (state === 'title') { startGame(); return; }
    if (state === 'dead') { if (Date.now() - overAt > 500) retryNight(); return; }
    if (state === 'win') { if (Date.now() - overAt > 800) { state = 'title'; } return; }
    if (state !== 'play') return;
    const id = buttonAt(logical(e));
    if (!id) return;
    if (HOLD[id]) touches.set(e.pointerId, id); else press(id);
  }
  function onPointerMove(e) {
    if (!touches.has(e.pointerId)) return;
    const id = buttonAt(logical(e));
    if (id && HOLD[id]) touches.set(e.pointerId, id); else touches.delete(e.pointerId);
  }
  function onPointerUp(e) { touches.delete(e.pointerId); }

  const KEYS_USED = ['KeyA', 'KeyW', 'KeyD', 'KeyE', 'KeyC', 'Space', 'Enter', 'ArrowLeft', 'ArrowUp', 'ArrowRight',
    'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7'];
  function onKeyDown(e) {
    if (KEYS_USED.includes(e.code)) e.preventDefault();
    audio();
    if (state === 'title') { if (e.code === 'Enter' || e.code === 'Space') startGame(); return; }
    if (state === 'dead') { if ((e.code === 'Enter' || e.code === 'Space') && Date.now() - overAt > 500) retryNight(); return; }
    if (state === 'win') { if ((e.code === 'Enter' || e.code === 'Space') && Date.now() - overAt > 800) state = 'title'; return; }
    if (state !== 'play') return;
    if (e.code in KEY_HOLD) keys.add(e.code);
    if (e.repeat) return;
    if (e.code === 'Space') toggleMask();
    else if (e.code === 'KeyC') toggleCam();
    else if (e.code.startsWith('Digit')) { const n = Number(e.code.slice(5)) - 1; if (n >= 0 && n < ROOMS.length) { camSel = n; if (!camOn) toggleCam(); } }
  }
  function onKeyUp(e) { keys.delete(e.code); }

  // ----- ход игры -----
  function update() {
    frame++;
    if (humGain) humGain.gain.value = muted() || state === 'title' ? 0 : (state === 'play' ? 0.03 : 0.012);
    if (shake > 0) shake--;
    if (flash > 0) flash -= 0.04;
    if (repelFx > 0) repelFx--;

    if (state === 'intro') { introT++; if (introT === 2) sfx.click(); if (introT > 170) startNight(); return; }
    if (state === 'scare') { scareT++; shake = 12; if (scareT > 80) { state = 'dead'; overAt = Date.now(); touches.clear(); keys.clear(); } return; }
    if (state === 'dawn') {
      dawnT++;
      if (dawnT === 4) sfx.chime();
      if (dawnT > 330) {
        best = Math.max(best, night);
        try { localStorage.setItem(BEST_KEY, best); } catch (e) {}
        if (night >= NIGHTS) { state = 'win'; overAt = Date.now(); }
        else { night++; state = 'intro'; introT = 0; }
      }
      return;
    }
    if (state !== 'play') return;

    tFrames++;
    mask = clamp(mask + (maskOn ? 0.09 : -0.09), 0, 1);
    camF = clamp(camF + (camOn ? 0.08 : -0.08), 0, 1);
    if (tFrames >= 6 * HOUR) { state = 'dawn'; dawnT = 0; touches.clear(); keys.clear(); return; }

    // фонарь: только без маски и планшета, пока есть заряд
    lightZone = null;
    if (mask < 0.2 && camF < 0.2 && !batLock) {
      if (isHeld('lL')) lightZone = 'L'; else if (isHeld('lC')) lightZone = 'C'; else if (isHeld('lR')) lightZone = 'R';
    }
    if (lightZone) {
      battery -= 0.2;
      if (battery <= 0) { battery = 0; batLock = true; lightZone = null; }
    } else {
      battery = Math.min(100, battery + 0.09);
      if (batLock && battery >= 15) batLock = false;
    }
    if (lightZone === lastZone) lightT++; else lightT = 0;
    lastZone = lightZone;

    // враги
    for (const e of enemies) {
      const c = CHARS[e.kind];
      if (e.entry) {
        e.entryT--;
        if (c.light && lightZone === ZONE_OF[e.entry]) e.lit++; else e.lit = Math.max(0, e.lit - 1);
        if (c.light && e.lit >= 38) { retreat(e); continue; }          // фонарь прогоняет вентиляционных
        if (e.entryT <= 0) { if (mask >= 0.95) retreat(e); else { triggerScare(e.kind); return; } }
      } else if (e.kind === 'fox') {
        const watched = camF > 0.9 && camSel === 2;
        if (watched) e.prog = Math.max(0, e.prog - 0.6 / 60);
        else e.prog += (0.9 + e.level * 0.35) / 60;
        if (e.prog >= 100) arrive(e);
      } else {
        e.moveT++;
        if (e.moveT >= c.every) {
          e.moveT = 0;
          if (Math.random() * 20 < e.level) { e.stage++; if (e.stage >= c.path.length) arrive(e); }
        }
      }
    }

    // шкатулка: заводится из камеры, постепенно останавливается
    const winding = camF > 0.9 && isHeld('wind');
    if (winding) { mb = Math.min(100, mb + 0.4); if (++windTick % 9 === 0) sfx.tink(); }
    else mb = Math.max(0, mb - (0.8 + night * 0.22) / 60);
    if (mb <= 0 && puppetT < 0) puppetT = 9 * 60;
    if (puppetT >= 0) {
      puppetT--;
      if (mb > 12) puppetT = -1;
      else if (puppetT <= 0) { triggerScare('puppet'); return; }
    }
  }

  // ----- рисование: персонажи -----
  function eyesGlow(x, y, r, color, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(x - r * 0.38, y, Math.max(2, r * 0.12), 0, TAU); ctx.arc(x + r * 0.38, y, Math.max(2, r * 0.12), 0, TAU); ctx.fill();
    ctx.restore();
  }
  function drawChar(kind, cx, cy, r, alpha, mouth) {
    const c = CHARS[kind];
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(cx, cy);
    ctx.fillStyle = c.dark;                                  // плечи
    ctx.beginPath(); ctx.ellipse(0, r * 1.75, r * 1.45, r * 1.05, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = c.color;                                 // уши
    if (kind === 'bear') {
      [-1, 1].forEach(s => { ctx.beginPath(); ctx.arc(s * r * 0.8, -r * 0.82, r * 0.4, 0, TAU); ctx.fill(); });
      ctx.fillStyle = c.dark; [-1, 1].forEach(s => { ctx.beginPath(); ctx.arc(s * r * 0.8, -r * 0.82, r * 0.2, 0, TAU); ctx.fill(); });
    } else if (kind === 'bunny') {
      [-1, 1].forEach(s => { ctx.save(); ctx.rotate(s * 0.16); ctx.beginPath(); ctx.ellipse(s * r * 0.5, -r * 1.55, r * 0.22, r * 0.95, 0, 0, TAU); ctx.fill(); ctx.restore(); });
    } else if (kind === 'fox') {
      [-1, 1].forEach(s => { ctx.beginPath(); ctx.moveTo(s * r * 0.35, -r * 0.7); ctx.lineTo(s * r * 1.05, -r * 1.5); ctx.lineTo(s * r * 0.95, -r * 0.3); ctx.fill(); });
    } else {                                                 // цыплёнок: хохолок
      [-0.3, 0, 0.3].forEach(a => { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, -r * 1.12, r * 0.12, r * 0.3, 0, 0, TAU); ctx.fill(); ctx.restore(); });
    }
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();   // голова
    const ph = photoOf(kind);
    if (ph) {                                                // голова — фото, поверх цветной оттенок и тёмная виньетка
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
      ctx.drawImage(ph, -r, -r, r * 2, r * 2);
      ctx.fillStyle = c.color; ctx.globalAlpha = alpha * 0.2; ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.globalAlpha = alpha;
      const vg = ctx.createRadialGradient(0, 0, r * 0.45, 0, 0, r);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.6)');
      ctx.fillStyle = vg; ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.restore();
      ctx.strokeStyle = c.dark; ctx.lineWidth = Math.max(2, r * 0.06);
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
      ctx.restore();
      return;
    }
    ctx.fillStyle = 'rgba(255,255,255,0.14)';                // морда
    ctx.beginPath(); ctx.ellipse(0, r * 0.35, r * 0.62, r * 0.46, 0, 0, TAU); ctx.fill();
    if (kind === 'fox') { ctx.fillStyle = '#12090a'; ctx.beginPath(); ctx.moveTo(r * 0.05, -r * 0.35); ctx.lineTo(r * 0.8, -r * 0.5); ctx.lineTo(r * 0.55, r * 0.15); ctx.fill(); }
    if (kind === 'chick') { ctx.fillStyle = '#ff8a1f'; ctx.beginPath(); ctx.moveTo(-r * 0.3, r * 0.1); ctx.lineTo(r * 0.3, r * 0.1); ctx.lineTo(0, r * 0.5); ctx.fill(); }
    if (kind === 'bear') { ctx.fillStyle = c.dark; ctx.beginPath(); ctx.ellipse(0, r * 0.18, r * 0.16, r * 0.11, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#0b0b0f';                               // глазницы
    ctx.beginPath(); ctx.arc(-r * 0.38, -r * 0.2, r * 0.25, 0, TAU); ctx.arc(r * 0.38, -r * 0.2, r * 0.25, 0, TAU); ctx.fill();
    eyesGlow(0, -r * 0.2, r, c.eye, 1);
    ctx.fillStyle = '#0b0b0f';                               // пасть
    const mo = mouth || 0.25;
    ctx.beginPath(); ctx.ellipse(0, r * 0.62, r * 0.42, r * (0.07 + mo * 0.3), 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e8e8e8';
    for (let i = -2; i <= 2; i++) ctx.fillRect(i * r * 0.14 - r * 0.04, r * 0.62 - r * (0.07 + mo * 0.3), r * 0.08, r * 0.1);
    ctx.restore();
  }
  function drawPuppet(cx, cy, r, alpha) {                    // «Кукла»: бледная маска с слезами
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(cx, cy);
    ctx.fillStyle = '#111'; ctx.fillRect(-r * 0.25, r * 0.7, r * 0.5, r * 2.2);
    ctx.fillStyle = '#efefef'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.85, r, 0, 0, TAU); ctx.fill();
    const ph = photoOf('puppet');
    if (ph) {                                                // лицо Куклы — фото
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.85, r, 0, 0, TAU); ctx.clip();
      ctx.drawImage(ph, -r, -r, r * 2, r * 2);
      ctx.restore();
      ctx.strokeStyle = '#efefef'; ctx.lineWidth = Math.max(2, r * 0.05);
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.85, r, 0, 0, TAU); ctx.stroke();
      ctx.restore();
      return;
    }
    ctx.fillStyle = '#d6246e'; [-1, 1].forEach(s => { ctx.beginPath(); ctx.arc(s * r * 0.5, r * 0.15, r * 0.14, 0, TAU); ctx.fill(); });
    ctx.fillStyle = '#0b0b0f';
    ctx.beginPath(); ctx.ellipse(-r * 0.34, -r * 0.2, r * 0.22, r * 0.28, 0, 0, TAU); ctx.ellipse(r * 0.34, -r * 0.2, r * 0.22, r * 0.28, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#0b0b0f'; ctx.lineWidth = r * 0.07;
    ctx.beginPath(); ctx.moveTo(-r * 0.4, r * 0.5); ctx.quadraticCurveTo(0, r * 0.78, r * 0.4, r * 0.5); ctx.stroke();
    ctx.restore();
  }

  // ----- рисование: офис -----
  function drawVent(x, y, w, h) {
    ctx.fillStyle = '#050509'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#2a2d3d'; ctx.lineWidth = 6; ctx.strokeRect(x, y, w, h);
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(120,130,160,0.25)';
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x, y + i * h / 6); ctx.lineTo(x + w, y + i * h / 6); ctx.stroke(); }
  }
  function drawOffice() {
    const g = ctx.createLinearGradient(0, 0, 0, SCENE_H); g.addColorStop(0, '#0b0b15'); g.addColorStop(1, '#181827');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, SCENE_H);
    // коридор в перспективе
    ctx.fillStyle = '#0a0a10'; ctx.fillRect(300, 60, 200, 250);
    ctx.fillStyle = '#04040a'; ctx.fillRect(352, 130, 96, 130);
    ctx.strokeStyle = 'rgba(110,120,160,0.22)'; ctx.lineWidth = 2;
    [[300, 60, 352, 130], [500, 60, 448, 130], [300, 310, 352, 260], [500, 310, 448, 260]].forEach(l => { ctx.beginPath(); ctx.moveTo(l[0], l[1]); ctx.lineTo(l[2], l[3]); ctx.stroke(); });
    ctx.strokeRect(300, 60, 200, 250);
    // плакаты и гирлянда на стенах
    ctx.fillStyle = '#1b1830';
    ctx.fillRect(190, 90, 70, 90); ctx.fillRect(540, 90, 70, 90);
    ctx.fillStyle = '#3d2f6b'; ctx.fillRect(198, 98, 54, 74); ctx.fillRect(548, 98, 54, 74);
    ctx.fillStyle = '#6b5aa8';
    [[225, 135], [575, 135]].forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], 14, 0, TAU); ctx.fill(); });
    drawVent(30, 150, 140, 110); drawVent(630, 150, 140, 110);
    // стол
    const d = ctx.createLinearGradient(0, 318, 0, SCENE_H); d.addColorStop(0, '#2d1d14'); d.addColorStop(1, '#170e09');
    ctx.fillStyle = d; ctx.fillRect(0, 318, W, SCENE_H - 318);
    ctx.fillStyle = '#3d281b'; ctx.fillRect(0, 318, W, 7);
    // вентилятор
    ctx.save(); ctx.translate(160, 304);
    ctx.fillStyle = '#2a2d3d'; ctx.fillRect(-4, 0, 8, 16);
    ctx.rotate(frame * 0.35); ctx.fillStyle = 'rgba(160,170,200,0.55)';
    for (let i = 0; i < 4; i++) { ctx.rotate(TAU / 4); ctx.beginPath(); ctx.ellipse(0, -16, 6, 16, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    // планшет и кружка на столе
    ctx.fillStyle = '#10131c'; ctx.fillRect(520, 340, 120, 44);
    ctx.fillStyle = '#1c2a3a'; ctx.fillRect(526, 345, 108, 34);
    ctx.fillStyle = '#4a2f20'; ctx.fillRect(300, 335, 26, 30);
  }
  function drawEntryEnemies() {
    for (const e of enemies) {
      if (!e.entry) continue;
      const c = CHARS[e.kind], pos = ENTRY_POS[e.entry], z = ZONE_OF[e.entry];
      const t = 1 - e.entryT / entryWindow();
      const r = (e.entry === 'hall' ? 28 : 36) + t * (e.entry === 'hall' ? 26 : 12);
      if (lightZone === z) drawChar(e.kind, pos.x, pos.y, r, 1, 0.2 + 0.2 * Math.sin(frame / 5));
      else eyesGlow(pos.x, pos.y - r * 0.2, r, c.eye, 0.35 + 0.3 * Math.sin(frame / 9 + pos.x));
    }
  }
  function drawLight() {
    if (!lightZone) return;
    const p = ZONE_POS[lightZone], fl = 0.88 + Math.random() * 0.12;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(p.x, p.y, 8, p.x, p.y, 190);
    g.addColorStop(0, 'rgba(255,238,180,' + 0.55 * fl + ')'); g.addColorStop(1, 'rgba(255,238,180,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, SCENE_H);
    ctx.restore();
  }
  function drawMask() {
    if (mask <= 0.01) return;
    const oy = (1 - mask) * H * 1.05;
    ctx.save(); ctx.translate(0, oy);
    ctx.beginPath(); ctx.rect(0, 0, W, H);
    ctx.moveTo(330, 210); ctx.ellipse(250, 210, 80, 52, 0, 0, TAU, true);
    ctx.moveTo(630, 210); ctx.ellipse(550, 210, 80, 52, 0, 0, TAU, true);
    ctx.fillStyle = '#7a5230'; ctx.fill('evenodd');
    ctx.fillStyle = '#5c3a1c'; ctx.beginPath(); ctx.ellipse(400, 290, 120, 70, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2a1608'; ctx.beginPath(); ctx.ellipse(400, 272, 38, 24, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(300, 340); ctx.quadraticCurveTo(400, 395, 500, 340); ctx.stroke();
    ctx.restore();
  }

  // ----- рисование: камеры -----
  function roomContents(r) {
    const list = [];
    for (const e of enemies) {
      if (e.entry) continue;
      if (CHARS[e.kind].path[e.stage] === r) list.push(e.kind);
    }
    return list;
  }
  function drawCamView(x, y, w, h) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const r = camSel;
    const cols = ['#1d1830', '#2a2236', '#1f2a25', '#14161f', '#1a1f26', '#1a1f26', '#201a14'];
    ctx.fillStyle = cols[r]; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 2;
    if (r === 0) {                                           // сцена: занавес
      ctx.fillStyle = '#4a1530'; ctx.fillRect(x, y, 60, h); ctx.fillRect(x + w - 60, y, 60, h);
      ctx.fillStyle = '#2d2036'; ctx.fillRect(x + 60, y + h - 70, w - 120, 70);
    } else if (r === 1) {                                    // праздничный зал: столы и шарики
      ctx.fillStyle = '#3a2a4a'; ctx.fillRect(x + 40, y + h - 80, 150, 36); ctx.fillRect(x + w - 190, y + h - 80, 150, 36);
      ['#ff4d6d', '#4dd2ff', '#ffe14d'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 80 + i * 40, y + 50 + (i % 2) * 16, 14, 0, TAU); ctx.fill(); });
    } else if (r === 2) {                                    // запчасти: коробки и части тел
      ctx.fillStyle = '#2f3a33'; ctx.fillRect(x + 30, y + h - 110, 90, 70); ctx.fillRect(x + w - 150, y + h - 90, 110, 50);
      ctx.fillStyle = '#58645c'; ctx.beginPath(); ctx.arc(x + w / 2 + 70, y + h - 70, 22, 0, TAU); ctx.fill();
    } else if (r === 3) {                                    // коридор: перспектива
      ctx.strokeStyle = 'rgba(160,170,200,0.25)'; ctx.lineWidth = 2;
      [[x, y, x + w * 0.38, y + h * 0.3], [x + w, y, x + w * 0.62, y + h * 0.3], [x, y + h, x + w * 0.38, y + h * 0.7], [x + w, y + h, x + w * 0.62, y + h * 0.7]].forEach(l => { ctx.beginPath(); ctx.moveTo(l[0], l[1]); ctx.lineTo(l[2], l[3]); ctx.stroke(); });
      ctx.strokeRect(x + w * 0.38, y + h * 0.3, w * 0.24, h * 0.4);
    } else if (r === 4 || r === 5) {                         // вентиляции
      ctx.fillStyle = '#050509'; ctx.fillRect(x + 40, y + 50, w - 80, h - 100);
      ctx.strokeStyle = 'rgba(120,130,160,0.35)'; ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(x + 40, y + 50 + i * (h - 100) / 8); ctx.lineTo(x + w - 40, y + 50 + i * (h - 100) / 8); ctx.stroke(); }
    }
    if (r === 6) {                                           // шкатулка
      const cx = x + w / 2, cy = y + h / 2 + 30;
      ctx.fillStyle = '#6b3b78'; ctx.fillRect(cx - 80, cy - 20, 160, 90);
      ctx.fillStyle = '#9b5bb0'; ctx.fillRect(cx - 80, cy - 20, 160, 18);
      ctx.save(); ctx.translate(cx + 80, cy + 25); ctx.rotate(frame * 0.05 * (mb > 0 ? Math.min(1, mb / 20) : 0));
      ctx.fillStyle = '#d6c27a'; ctx.fillRect(-3, -18, 6, 36); ctx.fillRect(-18, -3, 36, 6); ctx.restore();
      ctx.fillStyle = '#10131c'; ctx.fillRect(x + 20, y + 20, w - 40, 22);
      ctx.fillStyle = mb > 25 ? '#4dff9d' : '#ff3b3b'; ctx.fillRect(x + 22, y + 22, (w - 44) * mb / 100, 18);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Arial'; ctx.textAlign = 'center';
      ctx.fillText('ЗАВОД ШКАТУЛКИ ' + Math.round(mb) + '%', x + w / 2, y + 36);
      if (puppetT >= 0) {                                    // Кукла выбирается наружу
        const rise = 1 - puppetT / (9 * 60);
        drawPuppet(cx, cy - 20 - rise * 60, 42, 0.5 + rise * 0.5);
      }
    } else {
      const here = roomContents(r);
      here.forEach((k, i) => drawChar(k, x + w / 2 + (i - (here.length - 1) / 2) * 130, y + h / 2 - 10, 46, 0.92, 0.2));
    }
    // помехи и строки развёртки
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i < 26; i++) ctx.fillRect(x + Math.random() * w, y + Math.random() * h, rand(6, 40), 2);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let yy = y; yy < y + h; yy += 4) ctx.fillRect(x, yy, w, 1);
    ctx.restore();
  }
  function drawTablet() {
    if (camF <= 0.01) return;
    const oy = (1 - camF) * H * 1.05;
    ctx.save(); ctx.translate(0, oy);
    ctx.fillStyle = 'rgba(4,6,12,0.96)'; ctx.fillRect(16, 12, W - 32, 400);
    ctx.strokeStyle = '#2a3b55'; ctx.lineWidth = 3; ctx.strokeRect(16, 12, W - 32, 400);
    drawCamView(30, 50, 540, 350);
    ctx.fillStyle = '#e9eefc'; ctx.font = 'bold 15px Arial'; ctx.textAlign = 'left';
    ctx.fillText('КАМЕРА ' + (camSel + 1) + ' — ' + ROOMS[camSel], 34, 38);
    if (Math.floor(frame / 30) % 2 === 0) { ctx.fillStyle = '#ff2d2d'; ctx.beginPath(); ctx.arc(556, 32, 6, 0, TAU); ctx.fill(); }
    CAM_BTNS.forEach(b => {
      const on = b.id === 'c' + camSel;
      ctx.fillStyle = on ? 'rgba(77,210,255,0.28)' : 'rgba(255,255,255,0.07)'; ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = on ? '#4dd2ff' : 'rgba(255,255,255,0.2)'; ctx.lineWidth = 2; ctx.strokeRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = '#e9eefc'; ctx.font = 'bold 13px Arial'; ctx.textAlign = 'center';
      ctx.fillText((Number(b.id[1]) + 1) + ' · ' + b.label, b.x + b.w / 2, b.y + 26);
    });
    ctx.restore();
  }

  // ----- рисование: интерфейс -----
  function drawButtons() {
    const list = camF > 0.5 ? BTN_CAM : BTN_OFFICE;
    list.forEach(b => {
      let on = false;
      if (b.id === 'mask') on = maskOn; else if (b.id === 'cam') on = camOn; else on = isHeld(b.id);
      if ((b.id === 'lL' || b.id === 'lC' || b.id === 'lR') && batLock) on = false;
      ctx.fillStyle = on ? 'rgba(255,214,102,0.35)' : 'rgba(255,255,255,0.08)';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = on ? '#ffd666' : 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2; ctx.strokeRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 15px Arial'; ctx.textAlign = 'center';
      ctx.fillText(b.label, b.x + b.w / 2, b.y + 31);
    });
  }
  function bar(x, y, w, h, v, color, label) {
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = color; ctx.fillRect(x, y, w * clamp(v, 0, 1), h);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px Arial'; ctx.textAlign = 'left';
    ctx.fillText(label, x + 4, y + h - 3);
  }
  function drawHud() {
    ctx.fillStyle = '#fff'; ctx.font = 'bold 20px Arial'; ctx.textAlign = 'right';
    ctx.fillText(HOURS[Math.min(6, Math.floor(tFrames / HOUR))], W - 18, 30);
    ctx.font = 'bold 13px Arial'; ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillText('Ночь ' + night, W - 18, 48);
    bar(18, 14, 150, 16, battery / 100, batLock ? '#ff3b3b' : '#ffd666', batLock ? 'ФОНАРЬ ЗАРЯЖАЕТСЯ' : 'ФОНАРЬ');
    bar(18, 36, 150, 16, mb / 100, mb > 25 ? '#4dd2ff' : '#ff3b3b', 'ШКАТУЛКА');
    if (puppetT >= 0 && Math.floor(frame / 15) % 2 === 0) {
      ctx.fillStyle = '#ff3b3b'; ctx.font = 'bold 20px Arial'; ctx.textAlign = 'center';
      ctx.fillText('ШКАТУЛКА ОСТАНОВИЛАСЬ! ЗАВЕДИ ЕЁ!', W / 2, 40);
    }
  }
  function overlayText(title, sub, color) {
    ctx.fillStyle = 'rgba(0,0,0,0.82)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = color; ctx.font = 'bold 44px Arial'; ctx.fillText(title, W / 2, H / 2 - 10);
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = '18px Arial'; ctx.fillText(sub, W / 2, H / 2 + 34);
  }

  function draw() {
    ctx.save();
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    if (shake > 0) ctx.translate(rand(-shake / 2, shake / 2), rand(-shake / 2, shake / 2));

    if (state === 'title') {
      drawOffice();
      ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ff4d6d'; ctx.font = 'bold 46px Arial'; ctx.fillText('NIGHTS AT AMBROSENOK 2', W / 2, 150);
      ctx.fillStyle = '#fff'; ctx.font = '20px Arial'; ctx.fillText('Продержись пять ночей с 12 AM до 6 AM', W / 2, 192);
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = '16px Arial';
      ctx.fillText('Свети фонарём в вентиляции, надевай маску в коридоре, заводи шкатулку по камерам', W / 2, 224);
      ctx.fillStyle = '#ffd666'; ctx.font = 'bold 18px Arial'; ctx.fillText('Лучшее: ночей пережито ' + best + ' из ' + NIGHTS, W / 2, 268);
      if (Math.floor(frame / 30) % 2 === 0) { ctx.fillStyle = '#4dff9d'; ctx.font = 'bold 24px Arial'; ctx.fillText('ТАП / ПРОБЕЛ — НАЧАТЬ', W / 2, 340); }
      ctx.restore(); return;
    }
    if (state === 'intro') {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = 'bold 54px Arial';
      ctx.fillText('Ночь ' + night, W / 2, H / 2 - 4);
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = '28px Arial'; ctx.fillText('12:00 AM', W / 2, H / 2 + 44);
      ctx.restore(); return;
    }
    if (state === 'scare') {
      const k = scareWho, grow = Math.min(1, scareT / 14);
      ctx.fillStyle = scareT % 6 < 3 ? '#1a0000' : '#000'; ctx.fillRect(0, 0, W, H);
      if (k === 'puppet') drawPuppet(W / 2, H / 2 - 20, 150 + grow * 150, 1);
      else drawChar(k, W / 2, H / 2 - 40, 130 + grow * 150, 1, 0.9);
      ctx.fillStyle = 'rgba(255,0,0,' + (0.18 + 0.12 * Math.sin(scareT)) + ')'; ctx.fillRect(0, 0, W, H);
      ctx.restore(); return;
    }
    if (state === 'dead') {
      overlayText('ТЕБЯ СЛОВИЛИ', 'Ночь ' + night + ' · тап / пробел — попробовать снова', '#ff3b3b');
      ctx.restore(); return;
    }
    if (state === 'dawn') {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center'; ctx.fillStyle = '#ffd666'; ctx.font = 'bold 70px Arial';
      ctx.fillText('6 AM', W / 2, H / 2); ctx.fillStyle = '#fff'; ctx.font = '24px Arial';
      ctx.fillText('Ночь ' + night + ' пережита!', W / 2, H / 2 + 46);
      ctx.restore(); return;
    }
    if (state === 'win') {
      overlayText('СМЕНА ОКОНЧЕНА!', 'Ты пережил все ' + NIGHTS + ' ночей · тап — в начало', '#4dff9d');
      ctx.restore(); return;
    }

    // игра
    drawOffice();
    drawLight();
    drawEntryEnemies();
    if (repelFx > 0) { ctx.fillStyle = 'rgba(255,255,255,' + repelFx / 50 + ')'; ctx.fillRect(0, 0, W, SCENE_H); }
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, 0, W, SCENE_H);   // общий полумрак
    drawMask();
    drawTablet();
    ctx.fillStyle = 'rgba(8,8,16,0.92)'; ctx.fillRect(0, SCENE_H + 2, W, H - SCENE_H);
    drawButtons();
    drawHud();
    if (flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + flash + ')'; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);

  const stop = startLoop(update, draw);

  return {
    destroy() {
      stop();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      try { if (ac) ac.close(); } catch (e) {}
    }
  };
}

__A("img12.jpg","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");
__A("img13.jpg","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");
__A("img14.jpg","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");
__A("img15.jpg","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");
__A("img16.jpg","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");
