/* Побег от бабки: 3D-хоррор. Файл загружается только по клику на иконку игры (см. mountGranny в index.html). */
(function () {
function mountGranny(box) {
  const C = .25, WH = 2.9, EYE = 1.62, EYEC = 1.0, TS = 1.8, OX = 1, OY = 1, FLH = 64;
  // ---------- дом: 3 этажа (1 этаж, 2 этаж, подвал), лежат друг под другом по оси Z ----------
  // План задан в метрах (по осям стен), клетка карты = 0.25 м, стена = одна клетка (тонкие стены, как в настоящем доме).
  // комната: [буква, x0, y0, x1, y1]; '.' = коридор (куски коридора сливаются в один); двери: [x, y, 'h'|'v', ширина, код, открыта сначала]
  // код двери: d = обычная, 1-7 = дверь с замком (ключ №), E = входная; арки: [x0, y0, x1, y1] (проём без двери)
  const PLAN = [
    { rooms: [['L', 0, 0, 7.6, 5], ['D', 7.6, 0, 13.6, 5], ['K', 13.6, 0, 20.8, 5], ['.', 0, 5, 13.6, 6.5], ['U', 13.6, 5, 20.8, 8.6], ['O', 13.6, 8.6, 20.8, 13.5],
        ['Y', 0, 6.5, 4.4, 10.5], ['A', 0, 10.5, 4.4, 13.5], ['T', 4.4, 6.5, 11.2, 13.5], ['Q', 11.2, 6.5, 13.6, 9], ['W', 11.2, 9, 13.6, 11.2], ['I', 11.2, 11.2, 13.6, 13.5]],
      doors: [[8, 13.5, 'h', 1.1, 'E'], [3, 5, 'h', .9, 'd'], [10.4, 5, 'h', .9, 'd'], [13.6, 2.6, 'v', .9, 'd'], [16.8, 5, 'h', .9, 'd'], [13.6, 5.75, 'v', .9, 'd'], [2.2, 6.5, 'h', .9, '3'],
        [4.4, 12.8, 'v', .8, 'd'], [11.2, 7.7, 'v', .9, '1'], [11.2, 9.9, 'v', .8, 'd'], [11.2, 12.3, 'v', .8, 'd'], [16.8, 8.6, 'h', .9, 'd']],
      arches: [[7.6, 1.1, 7.6, 3.9], [5.6, 6.5, 9.2, 6.5]],
      wins: [[3.8, 0, 'h', 1.8], [10.6, 0, 'h', 1.6], [17.2, 0, 'h', 1.6], [0, 2.5, 'v', 1.4], [0, 8.5, 'v', 1.4], [0, 12, 'v', 1.0], [20.8, 2.5, 'v', 1.6], [20.8, 7, 'v', 1.0], [2.2, 13.5, 'h', 1.0],
        [10, 13.5, 'h', 1.0], [16.2, 13.5, 'h', 2.4], [20.8, 11, 'v', 2.0]] },
    { rooms: [['B', 0, 0, 7.6, 5], ['Z', 7.6, 0, 10.4, 5], ['R', 10.4, 0, 13.6, 5], ['N', 13.6, 0, 20.8, 5], ['.', 0, 5, 13.6, 6.5], ['.', 13.6, 5, 20.8, 6.3], ['M', 13.6, 6.3, 20.8, 8.6], ['S', 13.6, 8.6, 20.8, 13.5],
        ['V', 0, 6.5, 4.4, 9.9], ['C', 0, 9.9, 4.4, 13.5], ['P', 4.4, 6.5, 8.4, 13.5], ['G', 8.4, 6.5, 13.6, 13.5]],
      doors: [[3.8, 5, 'h', .9, '4'], [9, 5, 'h', .9, 'd'], [12, 5, 'h', .9, '2'], [16.8, 5, 'h', .9, 'd'], [17.5, 6.3, 'h', .9, '7'], [2.2, 6.5, 'h', .8, 'd'], [4.4, 12.8, 'v', .8, 'd'], [11, 6.5, 'h', .9, 'd'],
        [8.4, 9.5, 'v', .9, 'd'], [13.6, 11, 'v', .9, 'd', 1], [17, 8.6, 'h', .9, 'd']],
      arches: [[5, 6.5, 7.8, 6.5]],
      wins: [[2, 0, 'h', 1.8], [5.8, 0, 'h', 1.6], [9, 0, 'h', .8], [12, 0, 'h', 1.2], [17.2, 0, 'h', 1.6], [0, 2.5, 'v', 1.4], [0, 8, 'v', .8], [0, 11.7, 'v', .8], [20.8, 2.5, 'v', 1.4], [20.8, 6.8, 'v', 1.0],
        [6.4, 13.5, 'h', 1.4], [10.8, 13.5, 'h', 1.4], [16, 13.5, 'h', 1.6], [20.8, 11, 'v', 1.6]] },
    { rooms: [['X', 0, 0, 8, 5], ['F', 8, 0, 13.6, 5], ['.', 0, 5, 13.6, 6.5], ['h', 13.6, 5, 20.8, 8.6], ['g', 13.6, 8.6, 20.8, 13.5], ['a', 0, 6.5, 4.4, 13.5], ['b', 4.4, 6.5, 8.4, 13.5], ['c', 8.4, 6.5, 13.6, 10], ['e', 8.4, 10, 13.6, 13.5]],
      doors: [[3, 5, 'h', .9, 'd'], [10.8, 5, 'h', .9, '5'], [13.6, 5.75, 'v', .9, 'd'], [17, 8.6, 'h', .9, '6'], [2.2, 6.5, 'h', .9, 'd'], [6.4, 6.5, 'h', .9, 'd'], [11, 6.5, 'h', .9, 'd'], [11, 10, 'h', .9, 'd']],
      arches: [], wins: [] }];
  // лестницы: r = [x0,y0,x1,y1] (метры), 17 ступеней (по клетке на ступень), dir = куда идёт игрок вдоль марша (ось axis), dest = куда выходит наверху/внизу
  //  '^' идёт снизу вверх, 'v' — сверху вниз. Вход в марш — только с начального торца; сбоку и с дальнего торца стоят ограждения.
  const STAIRDEF = [
    { fl: 0, ch: '^', r: [4.75, 8, 5.75, 12.25], axis: 'z', dir: -1, label: 'Подняться на 2 этаж', dest: { fl: 1, x: 5.25, y: 7.3, yaw: Math.PI } },
    { fl: 1, ch: 'v', r: [4.75, 8, 5.75, 12.25], axis: 'z', dir: 1, label: 'Спуститься на 1 этаж', dest: { fl: 0, x: 5.25, y: 12.7, yaw: 0 } },
    { fl: 0, ch: 'v', r: [15, 5.75, 19.25, 6.75], axis: 'x', dir: -1, label: 'Спуститься в подвал', dest: { fl: 2, x: 14.6, y: 6.25, yaw: -Math.PI / 2 } },
    { fl: 2, ch: '^', r: [15, 5.75, 19.25, 6.75], axis: 'x', dir: 1, label: 'Подняться на 1 этаж', dest: { fl: 0, x: 19.7, y: 6.25, yaw: Math.PI / 2 } }];
  const STAIR_R = 3.0, STAIR_N = 17;
  const W = 90, H = FLH * 3;
  const DOORSPEC = [], STAIRS = [];
  const MAP = (function () {
    const grids = [];
    for (let fl = 0; fl < 3; fl++) {
      const pl = PLAN[fl], own = [];
      for (let gy = 0; gy < FLH; gy++) { const row = []; for (let gx = 0; gx < W; gx++) { const px = (gx + .5) * C - OX, py = (gy + .5) * C - OY; let o = null; for (const r of pl.rooms) if (px >= r[1] && px < r[3] && py >= r[2] && py < r[4]) { o = r[0]; break; } row.push(o); } own.push(row); }
      const ow = (x, y) => (x < 0 || y < 0 || x >= W || y >= FLH) ? null : own[y][x];
      const g = own.map((row, gy) => row.map((o, gx) => o === null ? '#' : (ow(gx + 1, gy) !== o || ow(gx, gy + 1) !== o || ow(gx - 1, gy) === null || ow(gx, gy - 1) === null) ? '#' : o));
      const fl_ = (x, y) => x >= 0 && y >= 0 && x < W && y < FLH && g[y][x] !== '#';
      for (const a of pl.arches) {
        if (a[1] === a[3]) { const jb = Math.round((a[1] + OY) / C); for (let gx = 0; gx < W; gx++) { const px = (gx + .5) * C - OX; if (px < a[0] || px >= a[2]) continue; for (const j of [jb - 1, jb]) if (g[j][gx] === '#' && fl_(gx, j - 1) && fl_(gx, j + 1)) g[j][gx] = g[j + 1][gx]; } }
        else { const ib = Math.round((a[0] + OX) / C); for (let gy = 0; gy < FLH; gy++) { const py = (gy + .5) * C - OY; if (py < a[1] || py >= a[3]) continue; for (const i of [ib - 1, ib]) if (g[gy][i] === '#' && fl_(i - 1, gy) && fl_(i + 1, gy)) g[gy][i] = g[gy][i + 1]; } }
      }
      for (const d of pl.doors) {
        const [x, y, o, w, code, st] = d, n = Math.min(4, Math.round(w / C)); let cells = [];
        if (o === 'h') {
          const jb = Math.round((y + OY) / C); let best = null;
          const icw = Math.floor((x + OX) / C); for (const j of [jb - 1, jb]) { const v = []; for (let gx = icw - 5; gx <= icw + 6; gx++) if (gx >= 0 && gx < W && g[j][gx] === '#' && (fl_(gx, j - 1) || fl_(gx, j + 1))) v.push(gx); if (!best || v.length > best.v.length) best = { j, v }; }
          const ic = Math.floor((x + OX) / C); let bs = -1, bc = -1;
          for (let a = ic - 3; a <= ic + 1; a++) { let c = 0; for (let k = 0; k < n; k++) if (best.v.includes(a + k)) c++; const sc = c * 10 - Math.abs(a + (n - 1) / 2 - ic); if (sc > bs) { bs = sc; bc = a; } }
          for (let k = 0; k < n; k++) if (best.v.includes(bc + k)) cells.push([bc + k, best.j]);
        } else {
          const ib = Math.round((x + OX) / C); let best = null;
          const icw = Math.floor((y + OY) / C); for (const i of [ib - 1, ib]) { const v = []; for (let gy = Math.max(0, icw - 5); gy <= Math.min(FLH - 1, icw + 6); gy++) if (g[gy][i] === '#' && (fl_(i - 1, gy) || fl_(i + 1, gy))) v.push(gy); if (!best || v.length > best.v.length) best = { i, v }; }
          const ic = Math.floor((y + OY) / C); let bs = -1, bc = -1;
          for (let a = ic - 3; a <= ic + 1; a++) { let c = 0; for (let k = 0; k < n; k++) if (best.v.includes(a + k)) c++; const sc = c * 10 - Math.abs(a + (n - 1) / 2 - ic); if (sc > bs) { bs = sc; bc = a; } }
          for (let k = 0; k < n; k++) if (best.v.includes(bc + k)) cells.push([best.i, bc + k]);
        }
        for (const c of cells) g[c[1]][c[0]] = code;
        DOORSPEC.push({ fl, cells: cells.map(c => [c[0], fl * FLH + c[1]]), ch: code, spanX: o === 'h', start: !!st, at: [x, y] });
      }
      for (const sd of STAIRDEF) if (sd.fl === fl) {
        let rm0 = null; const cells = []; for (let gy = 0; gy < FLH; gy++) for (let gx = 0; gx < W; gx++) { const px = (gx + .5) * C - OX, py = (gy + .5) * C - OY; if (px >= sd.r[0] && px < sd.r[2] && py >= sd.r[1] && py < sd.r[3]) { if (!rm0) rm0 = g[gy][gx]; g[gy][gx] = sd.ch; cells.push([gx, fl * FLH + gy]); } }
        const xs = cells.map(c => c[0]), ys = cells.map(c => c[1]);
        STAIRS.push({ fl, room: rm0, ch: sd.ch, axis: sd.axis, dir: sd.dir, label: sd.label, dest: sd.dest, cells, gx0: Math.min(...xs), gx1: Math.max(...xs), gy0: Math.min(...ys), gy1: Math.max(...ys) });
      }
      grids.push(g);
    }
    return [].concat(...grids).map(r => r.join(''));
  })();
  const EXIT = (function () { const d = DOORSPEC.find(s => s.ch === 'E'); return d ? { x: d.cells[0][0], y: d.cells[0][1] } : { x: 0, y: 0 }; })();
  const FLN = ['1 этаж', '2 этаж', 'Подвал'];
  const floorOf = z => Math.min(2, Math.max(0, Math.floor(z / C / FLH)));
  const toWorld = (fl, px, py) => [px + OX, fl * FLH * C + py + OY];
  const LINK = {}, STAIRAT = {};
  for (const st of STAIRS) {
    const [wx, wz] = toWorld(st.dest.fl, st.dest.x, st.dest.y); st.dx = wx; st.dz = wz; st.dyaw = st.dest.yaw;
    st.x0 = st.gx0 * C; st.x1 = (st.gx1 + 1) * C; st.z0 = st.gy0 * C; st.z1 = (st.gy1 + 1) * C;
    st.cx = (st.x0 + st.x1) / 2; st.cz = (st.z0 + st.z1) / 2; st.n = STAIR_N;
    const ax = st.axis === 'x'; st.len = ax ? st.x1 - st.x0 : st.z1 - st.z0;
    st.start = ax ? (st.dir > 0 ? st.x0 : st.x1) : (st.dir > 0 ? st.z0 : st.z1);   // откуда начинается ход
    st.entry = [];   // клетки вне марша, примыкающие к начальному торцу (единственный вход)
    for (const c of st.cells) {
      STAIRAT[c[1] * W + c[0]] = st;
      const idx = ax ? c[0] : c[1], endIdx = ax ? (st.dir > 0 ? st.gx1 : st.gx0) : (st.dir > 0 ? st.gy1 : st.gy0), begIdx = ax ? (st.dir > 0 ? st.gx0 : st.gx1) : (st.dir > 0 ? st.gy0 : st.gy1);
      if (idx === endIdx) LINK[c[1] * W + c[0]] = [Math.floor(wx / C), Math.floor(wz / C)];
      if (idx === begIdx) st.entry.push(ax ? [c[0] - st.dir, c[1]] : [c[0], c[1] - st.dir]);
    }
  }
  for (const st of STAIRS) st.entryS = new Set(st.entry.map(c => c[1] * W + c[0]));
  // прогресс по маршу 0..1 и высота подъёма (ступенчатая)
  const stairAt = (x, z) => STAIRAT[Math.floor(z / C) * W + Math.floor(x / C)] || null;
  function stairP(st, x, z) { const v = st.axis === 'x' ? x : z; return clamp((v - st.start) * st.dir / st.len, 0, .9999); }
  function stairH(st, x, z) { const p = stairP(st, x, z), k = Math.floor(p * st.n) + 1; return (st.ch === '^' ? 1 : -1) * k * STAIR_R / st.n; }
  const KEYS = [null,
    { n: 'Бронзовый ключ', c: [.85, .55, .2], door: 'кладовой' },
    { n: 'Серебряный ключ', c: [.8, .82, .9], door: 'читальной' },
    { n: 'Синий ключ', c: [.3, .55, 1], door: 'кабинета' },
    { n: 'Зелёный ключ', c: [.3, .85, .4], door: 'спальни' },
    { n: 'Красный ключ', c: [.95, .15, .15], door: 'котельной' },
    { n: 'Фиолетовый ключ', c: [.7, .35, .95], door: 'гаража' },
    { n: 'Оранжевый ключ', c: [1, .6, .1], door: 'комнаты для шитья' },
    { n: 'Золотой ключ', c: [1, .85, .25], door: 'входной двери' }];
  // в какой комнате (одной из списка) лежит ключ; цепочка: каждый следующий ключ спрятан за предыдущей запертой дверью
  const KEYROOM = { 1: ['K', 'D', 'L', 'T'], 2: ['Q'], 3: ['R'], 4: ['Y'], 5: ['B'], 6: ['F'], 7: ['g'], 8: ['M'] };
  // комната: n=название, wall=оттенок стен, wt=текстура стен, low=нижняя панель (текстура, высота, оттенок), fl=текстура пола, flc=оттенок пола
  const rm = (n, wall, wt, fl, flc, low) => ({ n, wall, wt, fl, flc, low: low || null });
  const PAN = ['wood', 1.0, [.62, .5, .4]], TIL = ['tile', 1.5, [1, 1, 1]], TIL2 = ['tile', 1.2, [.92, .96, 1]];
  const ROOMS = {
    L: rm('Гостиная', [.97, .9, .72], 'paper', 'parq', [1, .93, .84]), D: rm('Столовая', [.78, .88, .76], 'paper', 'parq', [1, .93, .84]), K: rm('Кухня', [.95, .93, .82], 'wall', 'tile', [.9, .82, .7], ['tile', 1.3, [1, .98, .94]]),
    Y: rm('Кабинет', [.62, .78, .66], 'paper', 'parq', [.85, .72, .6], PAN), A: rm('Гардероб', [.9, .86, .78], 'wall', 'wood', [.85, .8, .72]), I: rm('Чулан', [.72, .7, .66], 'wall', 'wood', [.6, .55, .5]),
    Q: rm('Кладовая', [.74, .76, .68], 'wall', 'wood', [.62, .56, .5]), T: rm('Холл', [.95, .86, .7], 'paper', 'parq', [.92, .82, .7], PAN), W: rm('Туалет', [.9, .92, .9], 'wall', 'tile', [.75, .78, .8], TIL),
    U: rm('Постирочная', [.88, .9, .9], 'wall', 'tile', [.7, .72, .72], TIL2), O: rm('Зимний сад', [.82, .9, .8], 'wall', 'tile', [.85, .62, .48], ['wood', .9, [.55, .6, .5]]),
    B: rm('Спальня 1', [.96, .84, .8], 'paper', 'parq', [1, .93, .84]), Z: rm('Ванная', [.9, .94, .96], 'wall', 'tile', [.85, .9, .95], ['tile', 1.9, [.95, 1, 1]]), R: rm('Читальная', [.78, .62, .55], 'paper', 'parq', [.8, .66, .55], PAN),
    N: rm('Детская', [.8, .88, .97], 'paper', 'parq', [1, .93, .84]), M: rm('Комната для шитья', [.98, .86, .76], 'paper', 'wood', [.9, .8, .7]), S: rm('Стартовая спальня', [.76, .88, .72], 'paper', 'parq', [.95, .86, .76]),
    V: rm('Ванная при спальне', [.9, .94, .96], 'wall', 'tile', [.85, .9, .95], ['tile', 1.9, [.95, 1, 1]]), C: rm('Гардеробная', [.9, .86, .8], 'wall', 'wood', [.8, .72, .64]), P: rm('Лестничная площадка', [.95, .86, .7], 'paper', 'parq', [.92, .82, .7], PAN),
    G: rm('Гостевая спальня', [.86, .82, .92], 'paper', 'parq', [1, .93, .84]),
    X: rm('Мастерская', [.8, .8, .78], 'blk', 'conc', [.8, .8, .78]), F: rm('Котельная', [.65, .66, .66], 'blk', 'conc', [.7, .7, .7]), a: rm('Винный погреб', [.85, .62, .5], 'brick', 'conc', [.7, .68, .64]),
    b: rm('Холодная кладовая', [.8, .8, .76], 'blk', 'conc', [.7, .7, .68]), c: rm('Угольная', [.55, .55, .55], 'blk', 'conc', [.5, .5, .5]), e: rm('Корнеплодная', [.8, .68, .55], 'brick', 'conc', [.62, .6, .56]),
    h: rm('Лестничная', [.78, .78, .76], 'blk', 'conc', [.74, .74, .72]), g: rm('Гараж', [.7, .7, .68], 'blk', 'conc', [.62, .62, .6]),
    H: rm('Коридор', [.96, .9, .76], 'paper', 'parq', [.92, .84, .72], PAN), HB: rm('Коридор', [.78, .78, .76], 'blk', 'conc', [.7, .7, .68]) };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; return d; };

  // ---------- DOM ----------
  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;width:100%;height:100%;min-height:200px;background:#000;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent';
  const gc = document.createElement('canvas'), hc = document.createElement('canvas');
  gc.style.cssText = hc.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;touch-action:none;outline:none;background:transparent !important';
  wrap.appendChild(gc); wrap.appendChild(hc); box.appendChild(wrap);
  let gl = null;
  try { gl = gc.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: !!window.__keepGL }) || gc.getContext('experimental-webgl'); } catch (e) {}
  if (!gl) {
    wrap.innerHTML = '<div style="color:#fff;font:16px Arial;text-align:center;padding:40px">Это устройство не поддерживает 3D (WebGL).</div>';
    return () => wrap.remove();
  }
  const hx = hc.getContext('2d');
  const isTouch = (() => { try { return matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window; } catch (e) { return false; } })();

  // ---------- настройки графики ----------
  const GFX_PRE = {
    low: { scale: .6, tex: 128, aniso: 1, bump: 0, spec: 0, grain: 0 },
    medium: { scale: .8, tex: 256, aniso: 4, bump: 0, spec: 1, grain: 0 },
    high: { scale: 1, tex: 512, aniso: 8, bump: 1, spec: 1, grain: 1 },
    ultra: { scale: 1.3, tex: 1024, aniso: 16, bump: 2, spec: 1, grain: 1 } };
  const GFX_NAMES = { low: 'Низкая', medium: 'Средняя', high: 'Высокая', ultra: 'Ультра', custom: 'Своя' };
  const GFX = { preset: 'high', bright: 1, fov: 70 };
  Object.assign(GFX, GFX_PRE.high);
  (function () {
    let sv = null; try { sv = JSON.parse(localStorage.getItem('grannyGfx')); } catch (e) {}
    if (sv && sv.scale && sv.tex) Object.assign(GFX, sv);
    else { const p = (window.PERF && PERF.lite) ? 'low' : isTouch ? 'medium' : 'high'; GFX.preset = p; Object.assign(GFX, GFX_PRE[p]); }
  })();
  const saveGfx = () => { try { localStorage.setItem('grannyGfx', JSON.stringify(GFX)); } catch (e) {} };

  // ---------- матрицы ----------
  const M4 = {
    id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
    T: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
    RY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
    RX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
    RZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
    persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; },
    look(e, f, u) {
      let zx = e[0] - f[0], zy = e[1] - f[1], zz = e[2] - f[2], l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
      let xx = u[1] * zz - u[2] * zy, xy = u[2] * zx - u[0] * zz, xz = u[0] * zy - u[1] * zx; l = Math.hypot(xx, xy, xz); xx /= l; xy /= l; xz /= l;
      const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
      return [xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1];
    } };

  // ---------- геометрия ----------
  const FACES = [
    [1, 0, 0, [[1, -1, -1], [1, -1, 1], [1, 1, 1], [1, 1, -1]], 2, 1],
    [-1, 0, 0, [[-1, -1, 1], [-1, -1, -1], [-1, 1, -1], [-1, 1, 1]], 2, 1],
    [0, 0, 1, [[1, -1, 1], [-1, -1, 1], [-1, 1, 1], [1, 1, 1]], 0, 1],
    [0, 0, -1, [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]], 0, 1],
    [0, 1, 0, [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]], 0, 2],
    [0, -1, 0, [[-1, -1, 1], [1, -1, 1], [1, -1, -1], [-1, -1, -1]], 0, 2]];
  function vtx(a, p, n, u, v, col, e) { a.push(p[0], p[1], p[2], n[0], n[1], n[2], u, v, col[0], col[1], col[2], e); }
  function quadV(a, p0, p1, p2, p3, n, u0, v0, u1, v1, col, e) {
    vtx(a, p0, n, u0, v0, col, e); vtx(a, p1, n, u1, v0, col, e); vtx(a, p2, n, u1, v1, col, e);
    vtx(a, p0, n, u0, v0, col, e); vtx(a, p2, n, u1, v1, col, e); vtx(a, p3, n, u0, v1, col, e);
  }
  function pushBox(a, M, cx, cy, cz, sx, sy, sz, col, e, uk) {
    const s = [sx / 2, sy / 2, sz / 2], dim = [sx, sy, sz]; uk = uk || 0.55; e = e || 0;
    for (const f of FACES) {
      const P = f[3].map(c => {
        const x = cx + c[0] * s[0], y = cy + c[1] * s[1], z = cz + c[2] * s[2];
        return [M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]];
      });
      const n = [M[0] * f[0] + M[4] * f[1] + M[8] * f[2], M[1] * f[0] + M[5] * f[1] + M[9] * f[2], M[2] * f[0] + M[6] * f[1] + M[10] * f[2]];
      quadV(a, P[0], P[1], P[2], P[3], n, 0, 0, dim[f[4]] * uk, dim[f[5]] * uk, col, e);
    }
  }
  const I4 = M4.id();
  const B = { wall: [], wood: [], tile: [], plas: [], door: [], furn: [], white: [], ceil: [], paper: [], parq: [], blk: [], conc: [], brick: [], metal: [] };
  const FUR = [], HIDES = [], doors = {}, DL = [], DOORLIST = [], CORR = [];
  const cellCh = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? '#' : MAP[y][x];
  const roomOfCell = (x, y) => { const ch = cellCh(x, y); if (ch === '^' || ch === 'v') { const st = STAIRAT[y * W + x]; if (st && st.room && ROOMS[st.room]) return st.room; } return ROOMS[ch] ? ch : (y >= FLH * 2 ? 'HB' : 'H'); };
  const solidCell = (x, y) => { const ch = cellCh(x, y); if (ch === '#') return true; const d = doors[y * W + x]; return d ? d.open < 0.55 : false; };
  const isDoorCh = ch => ch === 'd' || ch === 'E' || (ch >= '1' && ch <= '7');
  const doorKey = ch => ch === 'E' ? 8 : (ch >= '1' && ch <= '7') ? +ch : 0;
  for (const s of DOORSPEC) {
    const xs = s.cells.map(c => c[0]), ys = s.cells.map(c => c[1]);
    const x0 = Math.min(...xs) * C, x1 = (Math.max(...xs) + 1) * C, z0 = Math.min(...ys) * C, z1 = (Math.max(...ys) + 1) * C;
    const d = { x: Math.min(...xs), y: Math.min(...ys), ch: s.ch, spanX: s.spanX, open: 0, target: 0, locked: s.ch !== 'd', key: doorKey(s.ch), x0, x1, z0, z1, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, start: s.start };
    DOORLIST.push(d); for (const c of s.cells) doors[c[1] * W + c[0]] = d;
  }
  const creaky = {};
  for (let i = 0; i < 70; i++) { const x = 2 + (Math.random() * (W - 6) | 0), y = 2 + (Math.random() * (H - 6) | 0); let ok = true; for (let a = 0; a < 3 && ok; a++) for (let b = 0; b < 3; b++) { const ch = cellCh(x + a, y + b); if (!(ROOMS[ch] || ch === '.')) { ok = false; break; } } if (ok) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) creaky[(y + b) * W + x + a] = 1; }
  const SLOTS = {}, ROOMRECT = {};
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const ch = MAP[y][x]; if (!ROOMS[ch] || ch === 'H') continue; const r = ROOMRECT[ch] || (ROOMRECT[ch] = { x0: 1e9, z0: 1e9, x1: -1, z1: -1 }); r.x0 = Math.min(r.x0, x * C); r.z0 = Math.min(r.z0, y * C); r.x1 = Math.max(r.x1, (x + 1) * C); r.z1 = Math.max(r.z1, (y + 1) * C); }
  let curRoom = null;
  const CAR = { cx: 0, cz: 0, hood: 0, hoodT: 0, seat: false, sh: 0 };
  const SEAT = { x: -.08, y: 1.19, z: .37 };   // глаза водителя относительно центра машины

  function furn(cx, cz, w, d, h, col, tex, o) {
    o = o || {}; const y0 = o.y0 || 0;
    pushBox(B[tex || 'furn'], I4, cx, y0 + h / 2, cz, w, h, d, col, o.e || 0, o.uk);
    if (!o.nocol) FUR.push({ x0: cx - w / 2, z0: cz - d / 2, x1: cx + w / 2, z1: cz + d / 2 });
    if (o.slot && curRoom) (SLOTS[curRoom] = SLOTS[curRoom] || []).push([cx, y0 + h, cz]);
  }
  // ---------- примитивы ----------
  function quadVC(a, p0, p1, p2, p3, n, u0, v0, u1, v1, c0, c1, c2, c3, e) {   // четырёхугольник с цветом в каждой вершине (запечённые мягкие тени)
    vtx(a, p0, n, u0, v0, c0, e); vtx(a, p1, n, u1, v0, c1, e); vtx(a, p2, n, u1, v1, c2, e);
    vtx(a, p0, n, u0, v0, c0, e); vtx(a, p2, n, u1, v1, c2, e); vtx(a, p3, n, u0, v1, c3, e);
  }
  const mulc = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  // призма/усечённый конус вокруг оси Y: r — радиус снизу, rt — сверху
  function pushCyl(a, M, cx, cy, cz, r, h, segs, col, e, rt, uk) {
    segs = segs || 14; e = e || 0; uk = uk || .6; if (rt === undefined) rt = r;
    const tp = (x, y, z) => [M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]];
    const tn = (x, y, z) => { const v = [M[0] * x + M[4] * y + M[8] * z, M[1] * x + M[5] * y + M[9] * z, M[2] * x + M[6] * y + M[10] * z], l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const sl = (r - rt) / (h || 1);
    for (let i = 0; i < segs; i++) {
      const a0 = i / segs * 6.2832, a1 = (i + 1) / segs * 6.2832, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const p0 = tp(cx + c0 * r, cy, cz + s0 * r), p1 = tp(cx + c1 * r, cy, cz + s1 * r), p2 = tp(cx + c1 * rt, cy + h, cz + s1 * rt), p3 = tp(cx + c0 * rt, cy + h, cz + s0 * rt);
      const n0 = tn(c0, sl, s0), n1 = tn(c1, sl, s1), uw = 6.2832 * r * uk / segs;
      vtx(a, p0, n0, i * uw, 0, col, e); vtx(a, p1, n1, (i + 1) * uw, 0, col, e); vtx(a, p2, n1, (i + 1) * uw, h * uk, col, e);
      vtx(a, p0, n0, i * uw, 0, col, e); vtx(a, p2, n1, (i + 1) * uw, h * uk, col, e); vtx(a, p3, n0, i * uw, h * uk, col, e);
      if (rt > .003) { const q0 = tp(cx, cy + h, cz), nn = tn(0, 1, 0); vtx(a, q0, nn, 0, 0, col, e); vtx(a, p3, nn, 0, 0, col, e); vtx(a, p2, nn, 0, 0, col, e); }
      if (r > .003) { const q1 = tp(cx, cy, cz), nn = tn(0, -1, 0); vtx(a, q1, nn, 0, 0, col, e); vtx(a, p1, nn, 0, 0, col, e); vtx(a, p0, nn, 0, 0, col, e); }
    }
  }
  const SH = WH + STAIR_R;   // высота шахты лестницы
  const isStairCh = ch => ch === '^' || ch === 'v';
  const sRoom = (x, y) => { const st = STAIRAT[y * W + x]; return st ? st.room : null; };
  // матрица «локальных координат марша»: x — вдоль хода, z — поперёк
  function stairFrame(st) {
    const ax = st.axis === 'x', rot = ax ? (st.dir > 0 ? 0 : Math.PI) : (st.dir > 0 ? -Math.PI / 2 : Math.PI / 2);
    const ox = ax ? st.start : st.cx, oz = ax ? st.cz : st.start;
    return M4.mul(M4.T(ox, 0, oz), M4.RY(rot));
  }
  function stairModel(st) {
    const n = st.n, len = st.len, tread = len / n, riser = STAIR_R / n, wd = ax2(st), M = stairFrame(st), up = st.ch === '^';
    const oak = [.55, .38, .24], oakD = [.34, .22, .14], paintW = [.82, .8, .74];
    // марш
    for (let i = 0; i < n; i++) {
      const uc = (i + .5) * tread, c = mulc(oak, .85 + .15 * ((i * 7) % 5) / 4);
      if (up) {
        const h = (i + 1) * riser;
        pushBox(B.wood, M, uc, h / 2, 0, tread, h, wd, c, 0, .55);
        pushBox(B.wood, M, uc - tread / 2 + .015, h - .02, 0, .035, .04, wd + .02, mulc(c, 1.1), 0, .55);   // свес ступени
      } else {
        const yy = -(i + 1) * riser;
        pushBox(B.wood, M, uc, yy - .025, 0, tread, .05, wd, c, 0, .55);
        pushBox(B.wood, M, i * tread + .015, yy + riser / 2, 0, .03, riser, wd, mulc(c, .8), 0, .55);
      }
    }
    if (!up) { quadV(B.conc, ...[[0, -STAIR_R, wd / 2], [len, -STAIR_R, wd / 2], [len, -STAIR_R, -wd / 2], [0, -STAIR_R, -wd / 2]].map(p => tw(M, p)), [0, 1, 0], 0, 0, 1, 1, [.3, .3, .3], 0); }
    // стороны: стена (поручень на кронштейнах) или открытая сторона (балюстрада + ограждение)
    const ax = st.axis === 'x';
    for (const sd of [-1, 1]) {
      const lat = ax ? [st.gx0 - 0, st.cz + sd * (wd / 2 + C / 2)] : [st.cx + sd * (wd / 2 + C / 2), 0];
      const nx = ax ? Math.floor((st.x0 + st.x1) / 2 / C) : Math.floor(lat[0] / C), ny = ax ? Math.floor(lat[1] / C) : Math.floor((st.z0 + st.z1) / 2 / C);
      const wall = cellCh(nx, ny) === '#', v = sd * (wd / 2 - .04);
      const ang = Math.atan2(STAIR_R, len) * (up ? 1 : -1), L = Math.hypot(len, STAIR_R), hy = up ? .92 : .92 + 0;
      const rail = (y0, y1, off) => pushBox(B.wood, M4.mul(M, M4.mul(M4.T(len / 2, (y0 + y1) / 2, sd * off), M4.RZ(ang))), 0, 0, 0, L, .05, .06, oakD);
      if (wall) {
        rail(.92, .92 + (up ? STAIR_R : -STAIR_R) * 0, wd / 2 - .06);   // поручень (середина наклонной линии)
        pushBox(B.metal, M4.mul(M, M4.T(len * .25, (up ? STAIR_R * .25 : -STAIR_R * .25) + .86, sd * (wd / 2 - .03))), 0, 0, 0, .03, .08, .06, [.45, .42, .36]);
        pushBox(B.metal, M4.mul(M, M4.T(len * .75, (up ? STAIR_R * .75 : -STAIR_R * .75) + .86, sd * (wd / 2 - .03))), 0, 0, 0, .03, .08, .06, [.45, .42, .36]);
      } else {
        rail(.92, .92, wd / 2 - .03);
        const nb = Math.round(len / .14);
        for (let i = 0; i <= nb; i++) { const u = i / nb * len, y = up ? u / len * STAIR_R : -u / len * STAIR_R; pushBox(B.wood, M, u, y + (i % 2 === 0 ? .46 : .46), sd * (wd / 2 - .03), .03, .84, .03, oakD); }
        for (const u of [0, len]) { const y = up ? (u > 0 ? STAIR_R : 0) : (u > 0 ? -STAIR_R : 0); pushBox(B.wood, M, u, y + .5, sd * (wd / 2 - .03), .09, 1.0, .09, oak); }
        // ограждение (коллизия) вдоль открытой стороны
        const box = ax ? { x0: st.x0, x1: st.x1, z0: sd > 0 ? st.z1 - .02 : st.z0 - .1 + .02, z1: sd > 0 ? st.z1 + .1 - .02 : st.z0 + .02 } : { z0: st.z0, z1: st.z1, x0: sd > 0 ? st.x1 - .02 : st.x0 - .1 + .02, x1: sd > 0 ? st.x1 + .1 - .02 : st.x0 + .02 };
        FUR.push(box);
        if (!up) quadV(B.wall, ...[[0, -STAIR_R, sd * wd / 2], [len, -STAIR_R, sd * wd / 2], [len, 0, sd * wd / 2], [0, 0, sd * wd / 2]].map(p => tw(M, p)), [0, 0, -sd], 0, 0, 1, STAIR_R / TS, [.55, .5, .46], 0);
      }
    }
    // дальний торец (куда игроку нельзя): ограждение
    const far = up ? len : len;
    const fx = ax ? (st.dir > 0 ? st.x1 : st.x0) : st.cx, fz = ax ? st.cz : (st.dir > 0 ? st.z1 : st.z0);
    const nbx = ax ? Math.floor((fx + st.dir * C / 2) / C) : Math.floor(fx / C), nby = ax ? Math.floor(fz / C) : Math.floor((fz + st.dir * C / 2) / C);
    // в обоих случаях игрок не должен попасть в дальний торец сбоку от «шахты» — торец закрыт ограждением, если за ним не стена
    if (cellCh(nbx, nby) !== '#') {
      const half = wd / 2 + .02;
      FUR.push(ax ? { x0: Math.min(fx, fx + st.dir * .12), x1: Math.max(fx, fx + st.dir * .12), z0: st.cz - half, z1: st.cz + half } : { x0: st.cx - half, x1: st.cx + half, z0: Math.min(fz, fz + st.dir * .12), z1: Math.max(fz, fz + st.dir * .12) });
      const yb = up ? STAIR_R : 0;
      if (!up) {   // верхний этаж: простой барьер перед шахтой на уровне пола не нужен — игрок входит только с начала; торец внизу — глухая стенка
        quadV(B.wall, ...[[len, -STAIR_R, -wd / 2], [len, -STAIR_R, wd / 2], [len, 0, wd / 2], [len, 0, -wd / 2]].map(p => tw(M, p)), [-1, 0, 0].map(q => q), 0, 0, 1, STAIR_R / TS, [.55, .5, .46], 0);
        const nb = 7; for (let i = 0; i <= nb; i++) pushBox(B.wood, M, len + .03, .46, -wd / 2 + i / nb * wd, .03, .84, .03, oakD);
        pushBox(B.wood, M, len + .03, .92, 0, .05, .05, wd, oakD);
      }
    }
  }
  const ax2 = st => st.axis === 'x' ? st.z1 - st.z0 : st.x1 - st.x0;
  const tw = (M, p) => [M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12], M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13], M[2] * p[0] + M[6] * p[1] + M[10] * p[2] + M[14]];

  // ---------- сборка дома ----------
  function build() {
    const isWallLike = (x, y) => cellCh(x, y) === '#';
    // ----- стены, полы, потолки -----
    const wallPiece = (tex, P, n, u0, u1, y0, y1, col, lo, hi) => {   // P = 4 угла (низ-лево, низ-право, верх-право, верх-лево) при полной высоте lo..hi; режем по y0..y1 и добавляем мягкие тени у пола и потолка
      const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      const bands = [];
      const edges = [y0, y1], cuts = [];
      if (y0 <= lo + 1e-6) cuts.push([lo, lo + .45, .62, 1]);
      if (y1 >= hi - 1e-6) cuts.push([hi - .35, hi, 1, .8]);
      let cur = y0;
      const seg = [];
      for (const c of cuts) { if (c[0] > cur + 1e-6) seg.push([cur, c[0], 1, 1]); seg.push([Math.max(cur, c[0]), Math.min(y1, c[1]), c[2], c[3]]); cur = Math.min(y1, c[1]); }
      if (y1 > cur + 1e-6) seg.push([cur, y1, 1, 1]);
      for (const s of seg) {
        if (s[1] - s[0] < 1e-6) continue;
        const ta = (s[0] - lo) / (hi - lo), tb = (s[1] - lo) / (hi - lo);
        const bl = lerp(P[0], P[3], ta), br = lerp(P[1], P[2], ta), tr = lerp(P[1], P[2], tb), tl = lerp(P[0], P[3], tb);
        quadVC(B[tex], bl, br, tr, tl, n, u0, s[0] / TS, u1, s[1] / TS, mulc(col, s[2]), mulc(col, s[2]), mulc(col, s[3]), mulc(col, s[3]), 0);
      }
    };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const ch = cellCh(x, y), x0 = x * C, x1 = x0 + C, z0 = y * C, z1 = z0 + C;
      if (ch === '#') {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H || cellCh(nx, ny) === '#') continue;
          const nch = cellCh(nx, ny), R = ROOMS[isStairCh(nch) ? (sRoom(nx, ny) || 'H') : roomOfCell(nx, ny)], n = [dx, 0, dy];
          const lo = nch === 'v' ? -STAIR_R : 0, hi = nch === '^' ? SH : WH;
          const mk = (a, b) => {
            if (dx === 1) return [[x1, a, z0], [x1, a, z1], [x1, b, z1], [x1, b, z0]];
            if (dx === -1) return [[x0, a, z1], [x0, a, z0], [x0, b, z0], [x0, b, z1]];
            if (dy === 1) return [[x1, a, z1], [x0, a, z1], [x0, b, z1], [x1, b, z1]];
            return [[x0, a, z0], [x1, a, z0], [x1, b, z0], [x0, b, z0]];
          };
          const u0 = dx === 1 ? z0 / TS : dx === -1 ? -z1 / TS : dy === 1 ? -x1 / TS : x0 / TS, u1 = u0 + C / TS;
          const P = mk(lo, hi), low = R.low && nch !== 'v' ? R.low : null, cut = low ? low[1] : 0;
          if (low) {
            wallPiece(low[0], P, n, u0, u1, lo, cut, low[2], lo, hi);
            wallPiece(R.wt, P, n, u0, u1, cut, hi, R.wall, lo, hi);
          } else wallPiece(R.wt, P, n, u0, u1, lo, hi, R.wall, lo, hi);
          // плинтус и потолочный галтель (только в жилых комнатах)
          if (nch !== 'v' && nch !== '^') {
            const fl2 = Math.floor(y * C / (FLH * C)), res = fl2 < 2;
            const mx = (x0 + x1) / 2 + dx * (C / 2 + .014), mz = (z0 + z1) / 2 + dy * (C / 2 + .014), sx = dx ? .028 : C + .002, sz = dy ? .028 : C + .002;
            pushBox(B.wood, I4, mx, res ? .085 : .07, mz, sx, res ? .17 : .14, sz, res ? [.9, .88, .82] : [.55, .55, .53], 0, .3);
            if (res) pushBox(B.wall, I4, (x0 + x1) / 2 + dx * (C / 2 + .02), WH - .045, (z0 + z1) / 2 + dy * (C / 2 + .02), dx ? .04 : C + .002, .09, dy ? .04 : C + .002, [.95, .93, .88], 0, .3);
            if (low && low[1] < 1.3) pushBox(B.wood, I4, (x0 + x1) / 2 + dx * (C / 2 + .02), low[1], (z0 + z1) / 2 + dy * (C / 2 + .02), dx ? .045 : C + .002, .04, dy ? .045 : C + .002, [.9, .88, .82], 0, .3);
          }
        }
      } else {
        const rch = isStairCh(ch) ? (sRoom(x, y) || 'H') : roomOfCell(x, y), R = ROOMS[rch];
        const k = creaky[y * W + x] ? .82 : 1; const fc = mulc(R.flc, k);
        // запечённая окклюзия в углах: считаем стены вокруг угла
        const wl = (ax, ay) => isWallLike(x + ax, y + ay) ? 1 : 0;
        const ao = (sx, sy) => 1 - Math.min(.55, .2 * (wl(sx, 0) + wl(0, sy)) + .12 * wl(sx, sy));
        const cA = ao(-1, -1), cB = ao(1, -1), cC = ao(1, 1), cD = ao(-1, 1);
        if (ch !== 'v') quadVC(B[R.fl], [x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1], [0, 1, 0], x0 / TS, z0 / TS, x1 / TS, z1 / TS, mulc(fc, cA), mulc(fc, cB), mulc(fc, cC), mulc(fc, cD), 0);
        const ch2 = ch === '^' ? SH : WH, cc = [.93, .92, .88];
        quadVC(B.ceil, [x0, ch2, z1], [x1, ch2, z1], [x1, ch2, z0], [x0, ch2, z0], [0, -1, 0], x0 / TS, z0 / TS, x1 / TS, z1 / TS, mulc(cc, cD * .95), mulc(cc, cC * .95), mulc(cc, cB * .95), mulc(cc, cA * .95), 0);
        // шахта лестницы: стенка по границе с обычным полом (кромка перекрытия)
        if (isStairCh(ch)) {
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nx = x + dx, ny = y + dy, nch = cellCh(nx, ny); if (nch === '#' || isStairCh(nch)) continue;
            const R2 = R, wc = [.8, .78, .72], n = [-dx, 0, -dy];
            const lo = ch === '^' ? WH : -STAIR_R, hi = ch === '^' ? SH : 0;
            const bx = dx === 1 ? x1 : dx === -1 ? x0 : null, bz = dy === 1 ? z1 : dy === -1 ? z0 : null;
            const P = dx ? [[bx, lo, z0], [bx, lo, z1], [bx, hi, z1], [bx, hi, z0]] : [[x0, lo, bz], [x1, lo, bz], [x1, hi, bz], [x0, hi, bz]];
            quadV(B.wall, P[0], P[1], P[2], P[3], n, 0, 0, C / TS, (hi - lo) / TS, wc, 0);
          }
        }
      }
    }
    // ----- двери: наличники, косяки, выключатели -----
    for (const d of DOORLIST) {
      const wc = [.86, .83, .76], len = d.spanX ? d.x1 - d.x0 : d.z1 - d.z0, ht = 2.25;
      for (const sd of [-1, 1]) {
        if (d.spanX) {
          const zz = d.cz + sd * (C / 2 + .015);
          pushBox(B.wood, I4, d.x0 - .035, ht / 2, zz, .07, ht + .07, .03, wc, 0, .4); pushBox(B.wood, I4, d.x1 + .035, ht / 2, zz, .07, ht + .07, .03, wc, 0, .4); pushBox(B.wood, I4, d.cx, ht + .035, zz, len + .14, .07, .03, wc, 0, .4);
        } else {
          const xx = d.cx + sd * (C / 2 + .015);
          pushBox(B.wood, I4, xx, ht / 2, d.z0 - .035, .03, ht + .07, .07, wc, 0, .4); pushBox(B.wood, I4, xx, ht / 2, d.z1 + .035, .03, ht + .07, .07, wc, 0, .4); pushBox(B.wood, I4, xx, ht + .035, d.cz, .03, .07, len + .14, wc, 0, .4);
        }
      }
      const wcol = [.42, .3, .22];
      if (d.spanX) {
        pushBox(B.wall, I4, d.cx, (ht + WH) / 2, d.cz, len, WH - ht, C, [.9, .86, .78]);
        pushBox(B.wood, I4, d.x0 + .03, ht / 2, d.cz, .06, ht, C + .02, wcol); pushBox(B.wood, I4, d.x1 - .03, ht / 2, d.cz, .06, ht, C + .02, wcol); pushBox(B.wood, I4, d.cx, ht - .03, d.cz, len, .06, C + .02, wcol);
        pushBox(B.white, I4, d.x1 + .16, 1.2, d.cz + C / 2 + .02, .07, .07, .02, [.95, .95, .9]);
      } else {
        pushBox(B.wall, I4, d.cx, (ht + WH) / 2, d.cz, C, WH - ht, len, [.9, .86, .78]);
        pushBox(B.wood, I4, d.cx, ht / 2, d.z0 + .03, C + .02, ht, .06, wcol); pushBox(B.wood, I4, d.cx, ht / 2, d.z1 - .03, C + .02, ht, .06, wcol); pushBox(B.wood, I4, d.cx, ht - .03, d.cz, C + .02, .06, len, wcol);
        pushBox(B.white, I4, d.cx + C / 2 + .02, 1.2, d.z1 + .16, .02, .07, .07, [.95, .95, .9]);
      }
      if (d.ch === 'E') pushBox(B.white, I4, d.cx, WH / 2, d.z1 + .005, len - .1, WH - .3, .02, [.85, .95, 1], 1);
    }
    for (const st of STAIRS) stairModel(st);
    furnish();
  }
  function furnish() {
    let fli = 0;
    const wx = px => px * 1 + OX, wz = py => fli * FLH * C + py + OY;
    const at = (ch, fl) => { curRoom = ch; fli = fl; };
    // свободная часть комнаты в метрах плана (без стенных клеток)
    const FR = ch => { const r = ROOMRECT[ch]; return { x0: r.x0 - OX, x1: r.x1 - OX, y0: r.z0 - OY - fli * FLH * C, y1: r.z1 - OY - fli * FLH * C }; };
    // место у стены: side N/S/W/E, u — отступ вдоль стены (<0 — от дальнего конца), w — ширина вдоль стены, d — глубина; возвращает центр и направление «лицом в комнату»
    const AW = (ch, side, u, w, d) => {
      const f = FR(ch), L = (side === 'N' || side === 'S') ? f.x1 - f.x0 : f.y1 - f.y0, st = u >= 0 ? u : L - w + u;
      if (side === 'N') return [f.x0 + st + w / 2, f.y0 + d / 2, 0]; if (side === 'S') return [f.x0 + st + w / 2, f.y1 - d / 2, 2];
      if (side === 'W') return [f.x0 + d / 2, f.y0 + st + w / 2, 1]; return [f.x1 - d / 2, f.y0 + st + w / 2, 3];
    };
    const slot = (px, y, py) => { if (curRoom) (SLOTS[curRoom] = SLOTS[curRoom] || []).push([wx(px), y, wz(py)]); };
    const MF = (px, py, dir) => M4.mul(M4.T(wx(px), 0, wz(py)), M4.RY(dir * Math.PI / 2));
    const fp = (px, py, w, d, dir, pad) => { const sw = dir % 2 ? d : w, sd = dir % 2 ? w : d; pad = pad || 0; FUR.push({ x0: wx(px) - sw / 2 - pad, z0: wz(py) - sd / 2 - pad, x1: wx(px) + sw / 2 + pad, z1: wz(py) + sd / 2 + pad }); };
    const hh = (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };
const bx = (M, x, y, z, sx, sy, sz, col, tex, e, uk) => pushBox(B[tex || 'furn'], M, x, y, z, sx, sy, sz, col, e || 0, uk || .55);
    const cy = (M, x, y, z, r, h, col, tex, segs, rt, e) => pushCyl(B[tex || 'furn'], M, x, y, z, r, h, segs || 12, col, e || 0, rt);
    const WD = [.42, .28, .18], WL = [.58, .42, .28], WDK = [.26, .17, .11], WP = [.78, .7, .56], CREAM = [.92, .9, .84], BR = [.72, .6, .4];
    const FAB = [[.55, .2, .2], [.2, .35, .5], [.3, .5, .35], [.6, .5, .3], [.45, .3, .5]];
    // ---------- мебель ----------
    const bed = (px, py, dir, w, col) => {   // голова у стены (−z), ноги к +z
      const M = MF(px, py, dir); w = w || 1.6; col = col || FAB[0];
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(M, sx * (w / 2 - .05), .1, sz * .98, .08, .2, .08, WDK);
      bx(M, 0, .27, 0, w, .16, 2.05, WD);                       // рама
      bx(M, 0, .47, 0, w - .08, .24, 1.96, [.9, .9, .88], 'white');   // матрас
      bx(M, 0, .6, .32, w - .02, .07, 1.35, col, 'white');       // одеяло
      bx(M, 0, .63, .02, w - .02, .03, .08, mulc(col, 1.2), 'white');
      const np = w > 1.2 ? 2 : 1; for (let i = 0; i < np; i++) bx(M, (np === 2 ? (i ? .4 : -.4) : 0), .68, -.78, np === 2 ? .62 : .5, .13, .36, [.93, .92, .9], 'white');
      bx(M, 0, .62, -1.02, w + .1, .95, .07, WD); bx(M, 0, 1.12, -1.02, w + .14, .06, .09, WDK); bx(M, 0, .36, 1.02, w + .06, .42, .06, WD);
      fp(px, py, w + .12, 2.12, dir);
    };
    const wardrobe = (px, py, dir, w, hide) => {
      const M = MF(px, py, dir), d = .62; bx(M, 0, 1.03, 0, w, 2.05, d, WD); bx(M, 0, 2.09, .01, w + .07, .08, d + .06, WDK); bx(M, 0, .05, .02, w + .02, .1, d + .02, WDK);
      const n = w > 1.5 ? 3 : 2, pw = w / n; for (let i = 0; i < n; i++) {
        const x = -w / 2 + pw * (i + .5); bx(M, x, 1.05, d / 2 + .012, pw - .03, 1.85, .03, WL); bx(M, x, 1.4, d / 2 + .03, pw - .16, .7, .015, mulc(WL, .85)); bx(M, x, .55, d / 2 + .03, pw - .16, .5, .015, mulc(WL, .85));
        bx(M, x + (i % 2 ? -1 : 1) * (pw / 2 - .07), 1.05, d / 2 + .045, .025, .16, .03, [.88, .72, .3], 'metal', .2);
      }
      fp(px, py, w, d, dir);
      if (hide) { const a = dir * Math.PI / 2, fx = Math.sin(a), fz = Math.cos(a); HIDES.push({ x: wx(px), z: wz(py), fx, fz, ix: wx(px) + fx * (d / 2 + .6), iz: wz(py) + fz * (d / 2 + .6) }); }
    };
    const dresser = (px, py, dir, w, tall) => {
      const M = MF(px, py, dir), d = .5, h = tall ? 1.15 : .86; bx(M, 0, h / 2 + .04, 0, w, h - .06, d, WD); bx(M, 0, h + .03, .01, w + .04, .04, d + .04, WL);
      for (const sx of [-1, 1]) bx(M, sx * (w / 2 - .06), .04, 0, .07, .08, d - .06, WDK);
      const nr = tall ? 4 : 3; for (let r = 0; r < nr; r++) { const y = .16 + (h - .22) / nr * (r + .5); bx(M, 0, y, d / 2 + .01, w - .1, (h - .3) / nr - .02, .025, WL); bx(M, 0, y, d / 2 + .035, .12, .025, .02, [.88, .72, .3], 'metal', .2); }
      fp(px, py, w, d, dir); slot(px, h + .05, py);
    };
    const nightstand = (px, py, dir) => { const M = MF(px, py, dir); bx(M, 0, .27, 0, .44, .5, .4, WD); bx(M, 0, .53, 0, .48, .03, .44, WL); bx(M, 0, .3, .21, .36, .2, .02, WL); bx(M, 0, .3, .23, .08, .02, .02, [.88, .72, .3], 'metal', .2); fp(px, py, .46, .42, dir); slot(px, .56, py); };
    const table = (px, py, dir, w, d, h, col, rnd) => {
      const M = MF(px, py, dir); h = h || .76; col = col || WL;
      bx(M, 0, h - .02, 0, w, .045, d, col); bx(M, 0, h - .09, 0, w - .12, .1, d - .12, WD);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { if (rnd) cy(M, sx * (w / 2 - .08), 0, sz * (d / 2 - .08), .04, h - .06, WD, 'furn', 8, .03); else bx(M, sx * (w / 2 - .07), (h - .06) / 2, sz * (d / 2 - .07), .07, h - .06, .07, WD); }
      fp(px, py, w, d, dir); slot(px, h + .03, py);
    };
    const chair = (px, py, dir, col) => {   // смотрит в +z локально
      const M = MF(px, py, dir); col = col || [.5, .26, .2];
      bx(M, 0, .45, 0, .42, .05, .42, WL); bx(M, 0, .49, 0, .36, .04, .36, col, 'white');
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(M, sx * .18, .215, sz * .18, .04, .43, .04, WD);
      for (const sx of [-1, 1]) bx(M, sx * .18, .72, -.19, .04, .56, .04, WD); bx(M, 0, .95, -.19, .4, .07, .04, WD); bx(M, 0, .78, -.19, .32, .1, .025, WL); bx(M, 0, .62, -.19, .32, .08, .025, WL);
      fp(px, py, .44, .44, dir);
    };
    const sofa = (px, py, dir, w, col) => {   // спинка у −z, сидят лицом к +z
      const M = MF(px, py, dir); col = col || FAB[1]; const d = .95;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(M, sx * (w / 2 - .06), .05, sz * .38, .06, .1, .06, WDK);
      bx(M, 0, .26, 0, w, .22, d, mulc(col, .85), 'white'); const n = w > 1.5 ? 2 : 1, cw = (w - .3) / n;
      for (let i = 0; i < n; i++) { bx(M, -(w - .3) / 2 + cw * (i + .5), .43, .1, cw - .02, .14, .66, col, 'white'); bx(M, -(w - .3) / 2 + cw * (i + .5), .66, -.32, cw - .04, .42, .22, mulc(col, 1.1), 'white'); }
      bx(M, 0, .52, -.4, w, .55, .16, mulc(col, .9), 'white'); for (const sx of [-1, 1]) bx(M, sx * (w / 2 - .08), .42, 0, .17, .48, d, mulc(col, .8), 'white');
      fp(px, py, w, d, dir);
    };
    const shelf = (px, py, dir, w, h, books, col) => {   // книжный шкаф
      const M = MF(px, py, dir), d = .34; h = h || 2.0; col = col || WD;
      for (const sx of [-1, 1]) bx(M, sx * (w / 2 - .018), h / 2, 0, .036, h, d, col); bx(M, 0, h / 2, -d / 2 + .01, w, h, .02, mulc(col, .8)); bx(M, 0, h - .02, 0, w + .02, .04, d + .02, mulc(col, 1.1)); bx(M, 0, .06, 0, w, .12, d, col);
      const rows = Math.round((h - .2) / .34);
      for (let r = 0; r < rows; r++) {
        const y = .14 + r * ((h - .2) / rows); bx(M, 0, y, 0, w - .06, .025, d - .02, col);
        if (books) { let x = -w / 2 + .05; let k = 0; while (x < w / 2 - .09) { const bw = .025 + hh(r * 9 + k, 5, 7) * .03, bh = .17 + hh(r, k, 11) * .13; if (hh(r, k + 40, 3) < .12) { x += .09; k++; continue; } const c = [.3 + hh(k, r, 1) * .5, .2 + hh(k, r, 2) * .4, .15 + hh(k, r, 3) * .4]; bx(M, x + bw / 2, y + .012 + bh / 2, .02, bw, bh, d - .1, c, 'furn', 0, 1); x += bw + .004; k++; } }
      }
      fp(px, py, w, d, dir); slot(px, h * .55, py);
    };
    const counter = (px, py, dir, w, kind) => {   // кухонные тумбы: kind 'sink' | 'stove' | undefined
      const M = MF(px, py, dir), d = .6, cc = [.78, .74, .62];
      bx(M, 0, .45, 0, w, .86, d, cc); bx(M, 0, .05, .02, w - .02, .1, d - .04, [.2, .18, .16]);
      const n = Math.max(1, Math.round(w / .6)); for (let i = 0; i < n; i++) { const x = -w / 2 + w / n * (i + .5); if (kind === 'stove') break; bx(M, x, .46, d / 2 + .012, w / n - .03, .74, .025, mulc(cc, 1.06)); bx(M, x + w / n * .3, .72, d / 2 + .035, .02, .12, .02, [.7, .7, .72], 'metal', .1); }
      bx(M, 0, .89, .01, w + .02, .04, d + .04, kind === 'stove' ? [.15, .15, .17] : [.32, .3, .28], 'plas');
      if (kind === 'sink') { bx(M, 0, .91, .04, .55, .02, .38, [.75, .78, .8], 'metal', 0); bx(M, 0, .9, .04, .5, .03, .33, [.35, .37, .4], 'metal'); cy(M, 0, .91, -.2, .02, .26, [.8, .8, .85], 'metal', 8); bx(M, 0, 1.15, -.12, .02, .02, .16, [.8, .8, .85], 'metal'); }
      if (kind === 'stove') { bx(M, 0, .45, 0, w - .02, .86, d - .02, [.88, .88, .86], 'metal'); bx(M, 0, .42, d / 2 + .01, w - .12, .56, .02, [.2, .2, .22], 'white', .03); bx(M, 0, .72, d / 2 + .03, w - .14, .03, .03, [.8, .8, .82], 'metal'); for (const [bx2, bz] of [[-.15, -.12], [.15, -.12], [-.15, .13], [.15, .13]]) cy(M, bx2, .91, bz, .09, .02, [.08, .08, .09], 'metal', 10); for (let i = 0; i < 4; i++) cy(M, -.2 + i * .13, .84, d / 2 + .01, .02, .04, [.1, .1, .1], 'metal', 6); }
      else if (kind !== 'low') { const wc = [.8, .76, .66]; bx(M, 0, 1.6, -d / 2 + .17, w, .7, .34, wc); for (let i = 0; i < n; i++) { const x = -w / 2 + w / n * (i + .5); bx(M, x, 1.6, -d / 2 + .345, w / n - .03, .66, .02, mulc(wc, 1.06)); } }
      fp(px, py, w, d, dir); if (kind !== 'stove') slot(px, .93, py);
    };
    const hood = (px, py, dir) => { const M = MF(px, py, dir); bx(M, 0, 1.9, -.15, .62, .32, .42, [.82, .82, .8], 'metal'); bx(M, 0, 2.3, -.2, .26, .6, .26, [.75, .75, .74], 'metal'); };
    const fridge = (px, py, dir) => { const M = MF(px, py, dir); bx(M, 0, .93, 0, .64, 1.86, .66, [.92, .92, .9], 'metal'); bx(M, 0, 1.4, .335, .62, .01, .01, [.3, .3, .3]); bx(M, -.24, 1.55, .35, .03, .4, .03, [.7, .72, .74], 'metal', .1); bx(M, -.24, .95, .35, .03, .3, .03, [.7, .72, .74], 'metal', .1); fp(px, py, .66, .68, dir); };
    const tub = (px, py, dir) => {   // длинная сторона вдоль локальной X
      const M = MF(px, py, dir), W2 = [.95, .96, .96];
      bx(M, 0, .13, 0, 1.7, .2, .75, W2, 'tile', 0, .3); for (const sz of [-1, 1]) bx(M, 0, .38, sz * .335, 1.7, .5, .08, W2, 'tile', 0, .3); for (const sx of [-1, 1]) bx(M, sx * .81, .38, 0, .08, .5, .6, W2, 'tile', 0, .3);
      bx(M, 0, .64, 0, 1.74, .03, .79, W2, 'metal', 0); bx(M, 0, .27, 0, 1.54, .02, .6, [.88, .92, .94], 'metal', 0); cy(M, .7, .64, 0, .035, .05, [.55, .55, .58], 'metal', 8);
      cy(M, -.78, .64, 0, .018, .15, [.8, .8, .84], 'metal', 8); bx(M, -.78, .78, 0, .02, .02, .1, [.8, .8, .84], 'metal');
      fp(px, py, 1.72, .78, dir);
    };
    const toilet = (px, py, dir) => {   // бачок у −z, сиденье в +z
      const M = MF(px, py, dir), W2 = [.96, .96, .95];
      bx(M, 0, .55, -.27, .4, .4, .17, W2, 'tile', 0, .3); cy(M, 0, 0, -.04, .09, .38, W2, 'tile', 10, .12); bx(M, 0, .4, .06, .38, .1, .52, W2, 'tile', 0, .3); bx(M, 0, .45, .08, .36, .04, .46, [.9, .88, .84], 'furn'); bx(M, 0, .76, -.27, .44, .03, .2, W2, 'tile', 0, .3); bx(M, 0, .8, -.2, .05, .02, .05, [.8, .8, .84], 'metal');
      fp(px, py, .42, .7, dir);
    };
    const sink = (px, py, dir) => {
      const M = MF(px, py, dir), W2 = [.96, .96, .95]; cy(M, 0, 0, -.05, .09, .72, W2, 'tile', 10, .1); bx(M, 0, .8, 0, .56, .14, .42, W2, 'tile', 0, .3); bx(M, 0, .88, .02, .44, .02, .3, [.7, .8, .85], 'metal');
      cy(M, 0, .87, -.15, .015, .14, [.8, .8, .85], 'metal', 8); bx(M, 0, 1.42, -.2, .58, .72, .02, [.75, .82, .85], 'metal', .1); bx(M, 0, 1.42, -.215, .66, .8, .02, [.6, .5, .38]);
      fp(px, py, .58, .44, dir); slot(px, .9, py);
    };
    const washer = (px, py, dir, dry) => {
      const M = MF(px, py, dir); bx(M, 0, .43, 0, .6, .86, .62, [.93, .93, .92], 'metal'); bx(M, 0, .82, .22, .5, .06, .02, [.25, .27, .3], 'white', .04);
      cy(M4.mul(M, M4.mul(M4.T(0, .42, .32), M4.RX(Math.PI / 2))), 0, 0, 0, .21, .03, [.78, .8, .82], 'metal', 16); cy(M4.mul(M, M4.mul(M4.T(0, .42, .335), M4.RX(Math.PI / 2))), 0, 0, 0, .16, .02, [.12, .16, .2], 'white', 16, .16, .05);
      fp(px, py, .62, .64, dir);
    };
    const boiler = (px, py, dir) => {
      const M = MF(px, py, dir); cy(M, 0, 0, 0, .42, 1.75, [.62, .64, .66], 'metal', 18); cy(M, 0, 1.75, 0, .42, .06, [.4, .4, .42], 'metal', 18, .3); cy(M, .22, .1, .36, .035, 1.9, [.7, .45, .25], 'metal', 8); cy(M, -.2, .1, .38, .035, 1.7, [.5, .5, .55], 'metal', 8);
      bx(M, 0, .35, .43, .3, .3, .06, [.15, .15, .17], 'metal'); cy(M4.mul(M, M4.mul(M4.T(0, 1.3, .42), M4.RX(Math.PI / 2))), 0, 0, 0, .07, .04, [.9, .9, .85], 'metal', 12, .07, .2); bx(M, 0, 1.0, .43, .22, .04, .04, [.8, .1, .1], 'white', .25);
      fp(px, py, .9, .9, dir);
    };
    const barrel = (px, py) => { const M = MF(px, py, 0); cy(M, 0, 0, 0, .3, .85, WL, 'furn', 14, .3); for (const y of [.12, .42, .72]) cy(M, 0, y, 0, .315, .045, [.3, .3, .32], 'metal', 14, .315); fp(px, py, .62, .62, 0); slot(px, .87, py); };
    const crate = (px, py, dir, s, st) => { const M = MF(px, py, dir); s = s || .5; st = st || 1; for (let i = 0; i < 4 * st; i++) bx(M, 0, .06 + i * (s / (4 * st)) * 1, 0, s, s / (4 * st) - .012, s, mulc(WP, .85 + (i % 2) * .15)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(M, sx * (s / 2 - .02), s * st / 2, sz * (s / 2 - .02), .04, s * st, .04, WDK); fp(px, py, s, s, dir); slot(px, s * st + .03, py); };
    const mshelf = (px, py, dir, w, h, items) => {   // металлическая стойка с банками/коробками
      const M = MF(px, py, dir), d = .4; h = h || 1.9; for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(M, sx * (w / 2 - .02), h / 2, sz * (d / 2 - .02), .04, h, .04, [.35, .38, .42], 'metal');
      for (let i = 0; i < 5; i++) { const y = .08 + i * (h - .1) / 4; bx(M, 0, y, 0, w, .03, d, [.5, .52, .55], 'metal'); if (items) for (let k = 0; k < Math.floor(w / .22); k++) { const x = -w / 2 + .14 + k * .22; if (hh(i, k, 9) < .25) continue; if ((i + k) % 3) cy(M, x, y + .015, (hh(k, i, 4) - .5) * .12, .05 + hh(k, i, 5) * .02, .14 + hh(i, k, 6) * .08, [.4 + hh(i, k, 7) * .4, .5 + hh(i, k, 8) * .3, .3 + hh(k, k, 9) * .3], 'white', 8); else bx(M, x, y + .1, 0, .16, .18, .26, mulc(BR, .7 + hh(k, i, 2) * .5), 'furn'); } }
      fp(px, py, w, d, dir); slot(px, h * .6, py); slot(px, h * .3, py);
    };
    const wineRack = (px, py, dir, w) => {
      const M = MF(px, py, dir), d = .32, h = 1.8; for (const sx of [-1, 1]) bx(M, sx * (w / 2 - .02), h / 2, 0, .04, h, d, WD); bx(M, 0, h - .02, 0, w, .04, d, WD);
      for (let r = 0; r < 7; r++) { const y = .1 + r * .25; bx(M, 0, y, 0, w, .02, d, WL); for (let k = 0; k < Math.floor(w / .1); k++) { if (hh(r, k, 5) < .2) continue; cy(M4.mul(M, M4.mul(M4.T(-w / 2 + .07 + k * .1, y + .06, -.1), M4.RX(-Math.PI / 2))), 0, 0, 0, .037, .26, [.12 + hh(k, r, 1) * .1, .22 + hh(k, r, 2) * .12, .12], 'white', 8, .037, .15); } }
      fp(px, py, w, d, dir); slot(px, h * .5, py);
    };
    const plant = (px, py, big) => { const M = MF(px, py, 0); cy(M, 0, 0, 0, big ? .22 : .15, big ? .45 : .3, [.55, .3, .2], 'furn', 10, big ? .26 : .18); cy(M, 0, .02, 0, .01, big ? 1.2 : .5, [.2, .35, .15], 'furn', 5); for (let i = 0; i < (big ? 9 : 6); i++) { const a = i * 2.4, h = (big ? .6 : .3) + (i % 3) * (big ? .22 : .1); bx(M4.mul(M, M4.mul(M4.RY(a), M4.mul(M4.T(0, h, .12), M4.RX(-.7)))), 0, 0, 0, big ? .36 : .22, .015, big ? .22 : .14, [.18 + (i % 3) * .05, .42 + (i % 2) * .08, .16], 'furn', 0, 1); } fp(px, py, big ? .45 : .3, big ? .45 : .3, 0); };
    const lampF = (px, py, I) => { const M = MF(px, py, 0); cy(M, 0, 0, 0, .13, .03, [.2, .15, .1], 'furn', 10); cy(M, 0, 0, 0, .015, 1.45, [.7, .6, .35], 'metal', 6); cy(M, 0, 1.4, 0, .2, .3, [.95, .85, .65], 'white', 10, .1, .55); DL.push({ x: wx(px), y: 1.6, z: wz(py), I: I || .8, ph: Math.random() * 9, f: 0 }); fp(px, py, .3, .3, 0); };
    const lampT = (px, py, y, I) => { const M = MF(px, 0, 0); const M2 = M4.T(wx(px), y, wz(py)); cy(M2, 0, 0, 0, .07, .03, [.25, .2, .12], 'furn', 8); cy(M2, 0, 0, 0, .012, .22, [.7, .6, .35], 'metal', 6); cy(M2, 0, .2, 0, .12, .2, [.95, .85, .6], 'white', 10, .07, .6); DL.push({ x: wx(px), y: y + .3, z: wz(py), I: I || .5, ph: Math.random() * 9, f: 0 }); };
    const rug = (a, b, c, d, col) => { const x0 = wx(a), x1 = wx(c), z0 = wz(b), z1 = wz(d); quadV(B.furn, [x0, .014, z0], [x1, .014, z0], [x1, .014, z1], [x0, .014, z1], [0, 1, 0], 0, 0, (c - a) * .6, (d - b) * .6, col, 0); const bc = mulc(col, .55); quadV(B.furn, [x0 - .05, .012, z0 - .05], [x1 + .05, .012, z0 - .05], [x1 + .05, .012, z1 + .05], [x0 - .05, .012, z1 + .05], [0, 1, 0], 0, 0, 1, 1, mulc(col, .35), 0); };
    const fireplace = (px, py, dir, w) => {
      const M = MF(px, py, dir), d = .48, br = [.6, .35, .28]; bx(M, -w / 2 + .2, .6, 0, .4, 1.2, d, br, 'brick'); bx(M, w / 2 - .2, .6, 0, .4, 1.2, d, br, 'brick'); bx(M, 0, 1.05, 0, w - .6, .3, d, br, 'brick'); bx(M, 0, 1.28, .03, w + .1, .07, d + .08, WL);
      bx(M, 0, .45, -.1, w - .6, .8, .28, [.04, .03, .03], 'white', .05); bx(M, 0, .02, .08, w - .5, .04, .36, [.25, .22, .2], 'plas'); bx(M, 0, 1.2, -d / 2 + .05, w - .6, 1.0, .04, [.55, .33, .26], 'brick');
      bx(M, 0, .25, -.08, .55, .08, .12, [.4, .2, .08], 'furn'); bx(M, .1, .31, -.08, .35, .08, .12, [.35, .18, .08], 'furn'); bx(M, 0, .38, -.08, .15, .1, .1, [1, .45, .08], 'white', .9);
      DL.push({ x: wx(px) + Math.sin(dir * Math.PI / 2) * .5, y: .5, z: wz(py) + Math.cos(dir * Math.PI / 2) * .5, I: .5, ph: Math.random() * 9, f: 1 });
      fp(px, py, w, d, dir); slot(px, 1.33, py);
    };
    const tv = (px, py, dir) => { const M = MF(px, py, dir); bx(M, 0, .3, 0, 1.1, .5, .4, WD); bx(M, 0, .56, 0, 1.12, .03, .42, WL); bx(M, 0, .9, 0, .95, .55, .08, [.05, .05, .06], 'metal'); bx(M, 0, .9, .045, .88, .49, .01, [.06, .08, .12], 'white', .12); fp(px, py, 1.1, .42, dir); slot(px, .58, py); };
    const wallcab = (px, py, dir, w, h, y) => { const M = MF(px, py, dir); bx(M, 0, y + h / 2, 0, w, h, .3, WL); bx(M, 0, y + h / 2, .155, w - .06, h - .06, .02, mulc(WL, 1.08)); };
    const bench = (px, py, dir, w, d, h) => { const M = MF(px, py, dir); bx(M, 0, h - .03, 0, w, .06, d, WL); for (const sx of [-1, 1]) bx(M, sx * (w / 2 - .06), (h - .06) / 2, 0, .08, h - .06, d - .06, WD); bx(M, 0, h * .4, 0, w - .1, .03, d - .1, WD); fp(px, py, w, d, dir); slot(px, h + .01, py); };
    const radiator = (px, py, side, w) => {   // под окном на стене; side — нормаль в комнату 'N'|'S'|'W'|'E' стены, на которой висит
      const dir = { N: 0, S: 2, W: 1, E: 3 }[side], M = MF(px, py, dir); bx(M, 0, .42, 0, w, .5, .07, [.93, .93, .9], 'metal'); for (let i = 0; i < Math.round(w / .09); i++) bx(M, -w / 2 + .05 + i * .09, .42, .04, .008, .46, .03, [.8, .8, .78]);
    };
    const curtains = (px, py, side, w) => {
      const dir = { N: 0, S: 2, W: 1, E: 3 }[side], M = MF(px, py, dir), col = [.6, .42, .32]; bx(M, 0, 2.28, .05, w + .5, .035, .035, [.8, .7, .4], 'metal');
      for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) bx(M, sx * (w / 2 + .05 + i * .08), 1.2, .06 + (i % 2) * .03, .09, 2.1, .04, mulc(col, .85 + (i % 2) * .2), 'white');
    };
    const clock = (px, py, dir) => { const M = MF(px, py, dir); bx(M, 0, .95, 0, .42, 1.9, .26, WD); bx(M, 0, 1.55, .14, .3, .3, .02, [.93, .9, .8], 'white'); bx(M, 0, .85, .14, .26, .6, .02, mulc(WL, .8)); cy(M4.mul(M, M4.T(0, .5, .1)), 0, 0, 0, .04, .26, [.8, .65, .25], 'metal', 8); fp(px, py, .44, .28, dir); };
    const frame = (x, y, z, nz, nx, w, h, c) => { const M = M4.T(x, y, z); bx(M, nz ? 0 : nx * .025, 0, nz * .025, nz ? w : .05, h, nz ? .05 : w, [.4, .3, .15]); bx(M, nz ? 0 : nx * .05, 0, nz * .05, nz ? w - .1 : .02, h - .1, nz ? .02 : w - .1, c || [.22, .2, .17], 'white'); };
    const hideR = (px, py, dir, w) => wardrobe(px, py, dir, w, true);

    // =============== 1 ЭТАЖ ===============
    at('L', 0);   // гостиная
    fireplace(...AW('L', 'N', 4.9, 1.7, .48), 1.7);
    sofa(5.75, 3.15, 2, 2.2, FAB[1]); table(5.75, 1.9, 0, 1.1, .6, .42, WL); lampF(7.0, 4.3, .7); rug(4.0, 1.2, 7.3, 3.9, [.5, .17, .17]);
    chair(3.4, 2.4, 1, [.5, .35, .2]); shelf(...AW('L', 'W', 3.0, 1.4, .36), 1.4, 2.0, true); dresser(...AW('L', 'S', 4.7, 1.2, .5), 1.2); plant(7.0, 0.7, true); clock(...AW('L', 'N', .2, .42, .28));
    at('D', 0);   // столовая
    table(10.5, 2.5, 0, 1.9, 1.0, .76, WL); [[9.9, 1.65, 0], [11.1, 1.65, 0], [9.9, 3.35, 2], [11.1, 3.35, 2], [9.05, 2.5, 1], [11.95, 2.5, 3]].forEach(c => chair(c[0], c[1], c[2], FAB[c[0] > 10 ? 2 : 0]));
    shelf(...AW('D', 'S', .35, 1.3, .36), 1.3, 2.1, false, WL); dresser(...AW('D', 'S', 3.6, 1.4, .5), 1.4); rug(8.6, 1.4, 12.4, 3.6, [.35, .15, .12]); plant(13.0, 0.7);
    DL.push({ x: wx(10.5), y: 1.9, z: wz(2.5), I: .6, ph: 1, f: 0 });
    at('K', 0);   // кухня
    { const ky = AW('K', 'N', 0, 1.2, .6)[1]; counter(14.9, ky, 0, 1.2, 'low'); counter(15.8, ky, 0, .6, 'stove'); hood(15.8, ky, 0); counter(16.4, ky, 0, .6); counter(17.3, ky, 0, 1.2, 'sink'); counter(18.5, ky, 0, 1.2); counter(19.5, ky, 0, .8, 'low'); fridge(20.2, ky + .03, 0); }
    table(17.0, 3.0, 0, 1.5, .8, .9, [.5, .38, .26]); chair(16.5, 3.7, 2, [.6, .3, .2]); chair(17.5, 3.7, 2, [.6, .3, .2]); rug(14.2, 1.6, 16.2, 3.6, [.3, .42, .36]);
    wallcab(14.9, .45, 0, 1.2, .7, 1.45); wallcab(18.7, .45, 0, 1.6, .7, 1.45);
    at('U', 0);   // постирочная
    washer(...AW('U', 'E', 1.4, .6, .64)); washer(...AW('U', 'E', 2.1, .6, .64), true); sink(...AW('U', 'S', .4, .6, .45)); mshelf(...AW('U', 'S', 4.0, 1.5, .4), 1.5, 1.9, true); barrel(14.4, 7.5);
    at('Y', 0);   // кабинет
    table(1.9, 9.45, 2, 1.5, .7, .76, WD); chair(1.9, 8.75, 0, [.3, .25, .2]); shelf(...AW('Y', 'E', .2, 1.5, .36), 1.5, 2.1, true); shelf(...AW('Y', 'E', 2.0, 1.6, .36), 1.6, 2.1, true);
    chair(0.9, 7.4, 1, [.25, .4, .3]); rug(.9, 7.6, 3.2, 9.9, [.3, .18, .14]); lampT(1.0, 9.9, .76, .5); plant(3.7, 7.0);
    at('A', 0);   // гардероб-прихожая
    hideR(...AW('A', 'N', .5, 1.2, .62), 1.2); dresser(...AW('A', 'S', 2.0, 1.2, .5), 1.2, true); bench(...AW('A', 'W', .3, .8, .4), .8, .4, .45); plant(3.8, 11.0);
    at('I', 0);   // чулан
    mshelf(...AW('I', 'E', .1, 1.5, .4), 1.5, 1.9, true); crate(12.2, 12.95, 0, .5, 2); barrel(12.4, 11.6);
    at('Q', 0);   // кладовая
    mshelf(...AW('Q', 'E', .1, 1.8, .4), 1.8, 1.9, true); mshelf(...AW('Q', 'N', .2, 1.4, .4), 1.4, 1.9, true); crate(12.5, 8.4, 0, .5, 1); crate(11.7, 8.4, 0, .45, 1);
    at('W', 0);   // туалет
    toilet(...AW('W', 'E', .5, .4, .7)); sink(...AW('W', 'N', .6, .6, .44));
    at('T', 0);   // холл с лестницей
    table(10.6, 8.85, 3, .9, .4, .82, WD); dresser(...AW('T', 'S', 9.0 - 4.4, 1.2, .5), 1.2); clock(10.75, 11.0, 3); plant(10.5, 12.8, true); rug(7.4, 6.8, 8.6, 12.6, [.45, .13, .13]);

    // =============== 2 ЭТАЖ ===============
    at('B', 1);   // спальня 1
    bed(3.95, 1.3, 0, 1.6, FAB[0]); nightstand(2.65, 0.55, 0); nightstand(5.25, 0.55, 0); lampT(2.65, 0.55, .56, .6); hideR(...AW('B', 'E', 1.3, 1.2, .62), 1.2);
    dresser(...AW('B', 'S', 5.0, 1.4, .5), 1.4); table(.75, 2.9, 1, .9, .45, .76, WL); chair(1.45, 2.9, 3, [.4, .3, .5]); rug(2.8, 1.8, 5.2, 3.8, [.5, .22, .22]); plant(7.0, 4.4);
    at('Z', 1);   // ванная
    tub(...AW('Z', 'W', .0, 1.7, .78)); toilet(...AW('Z', 'E', 2.4, .4, .7)); sink(...AW('Z', 'E', .5, .6, .44)); washer(...AW('Z', 'N', 1.8, .6, .64)); mshelf(...AW('Z', 'S', .2, .8, .4), .8, 1.9, false);
    at('R', 1);   // читальная
    shelf(...AW('R', 'W', .1, 1.5, .36), 1.5, 2.2, true); shelf(...AW('R', 'W', 1.9, 1.5, .36), 1.5, 2.2, true); shelf(...AW('R', 'W', 3.3, 1.3, .36), 1.3, 2.2, true);
    chair(12.5, 1.2, 3, [.5, .2, .2]); table(13.15, 1.2, 0, .5, .5, .5, WL, true); lampF(13.2, .45, .7); sofa(13.0, 3.5, 3, 1.6, FAB[2]); rug(11.3, 1.2, 13.2, 3.5, [.4, .15, .12]);
    at('N', 1);   // детская
    bed(18.7, 1.3, 0, .95, [.4, .6, .8]); hideR(...AW('N', 'E', 2.4, 1.2, .62), 1.2); bench(...AW('N', 'W', .4, 1.0, .5), 1.0, .5, .5); dresser(...AW('N', 'S', 1.0, 1.2, .5), 1.2); table(15.4, 3.3, 0, 1.0, .6, .55, WP);
    chair(15.4, 3.85, 2, [.8, .5, .3]); crate(14.3, .9, 0, .5, 1); rug(15.2, 1.4, 18.0, 3.2, [.35, .5, .7]); plant(20.2, 0.7); nightstand(17.55, .55, 0);
    at('M', 1);   // шитьё
    table(18.8, 7.9, 2, 1.6, .7, .8, WP); chair(18.8, 7.1, 0, [.7, .4, .3]); shelf(...AW('M', 'E', .1, 1.4, .36), 1.4, 2.0, false, WP); mshelf(...AW('M', 'N', .3, 1.4, .4), 1.4, 1.9, true); crate(14.3, 7.9, 0, .5, 2); crate(15.0, 7.9, 0, .45, 1);
    at('S', 1);   // стартовая спальня
    bed(19.4, 9.6, 0, 1.6, FAB[3]); nightstand(18.2, 8.95, 0); nightstand(20.2, 8.95, 0); lampT(20.2, 8.95, .56, .6); hideR(...AW('S', 'S', 3.9, 1.2, .62), 1.2); dresser(...AW('S', 'W', .2, 1.3, .5), 1.3);
    table(14.6, 12.6, 2, 1.0, .5, .75, WL); rug(15.8, 9.4, 17.8, 11.3, [.2, .26, .45]); plant(20.2, 12.7);
    at('V', 1);   // ванная при спальне
    tub(...AW('V', 'S', .1, 1.7, .78)); toilet(...AW('V', 'E', 1.2, .4, .7)); sink(...AW('V', 'E', 2.2, .6, .44)); mshelf(...AW('V', 'W', .3, .8, .4), .8, 1.9, false);
    at('C', 1);   // гардеробная
    shelf(...AW('C', 'S', .3, 1.6, .36), 1.6, 2.0, false, WP); dresser(...AW('C', 'W', .4, 1.3, .5), 1.3, true); hideR(...AW('C', 'N', 1.6, 1.2, .62), 1.2); bench(...AW('C', 'E', .2, 1.0, .5), 1.0, .5, .45);
    at('P', 1);   // площадка
    table(7.9, 7.5, 3, .9, .4, .82, WD); clock(7.95, 10.5, 3); plant(7.8, 12.8, true); rug(6.2, 8.0, 7.4, 12.0, [.4, .14, .14]); bench(6.9, 7.0, 0, 1.0, .4, .45);
    at('G', 1);   // гостевая
    bed(12.0, 8.5, 3 /* голова к востоку */, 1.6, FAB[4]); nightstand(12.7, 7.5, 3); nightstand(12.7, 9.5, 3); table(9.2, 7.3, 0, 1.2, .55, .75, WL); chair(9.2, 7.95, 2, [.5, .4, .3]); hideR(...AW('G', 'S', 2.8, 1.2, .62), 1.2);
    dresser(...AW('G', 'W', 1.2, 1.2, .5), 1.2); rug(9.4, 9.4, 11.6, 11.9, [.35, .3, .45]); shelf(...AW('G', 'N', .4, 1.2, .36), 1.2, 2.0, true);

    // =============== ПОДВАЛ ===============
    at('X', 2);   // мастерская
    bench(...AW('X', 'N', 1.0, 2.4, .7), 2.4, .7, .92); mshelf(...AW('X', 'N', 3.8, 1.6, .4), 1.6, 1.9, true); mshelf(...AW('X', 'W', 1.6, 1.6, .4), 1.6, 1.9, true); barrel(6.9, 3.8); crate(7.0, 1.0, 0, .55, 2); hideR(...AW('X', 'E', 1.7, 1.2, .62), 1.2);
    { const M = MF(2.2, .55, 0); for (let i = 0; i < 8; i++) bx(M4.T(wx(1.2 + i * .28), 1.45, wz(.27)), 0, 0, 0, .05 + (i % 3) * .02, .22 + (i % 4) * .05, .02, [.6, .6, .62], 'metal'); bx(M4.T(wx(2.2), 1.4, wz(.26)), 0, 0, 0, 2.4, .9, .02, [.55, .42, .28]); }
    DL.push({ x: wx(2.4), y: 1.3, z: wz(.7), I: .5, ph: 2, f: 1 });
    at('F', 2);   // котельная
    boiler(10.8, 1.4, 0); boiler(9.2, 1.4, 0); mshelf(...AW('F', 'E', .2, 1.8, .4), 1.8, 1.9, true); crate(8.8, 3.6, 0, .55, 1); crate(12.4, 4.3, 0, .5, 2); barrel(8.7, 4.4); hideR(...AW('F', 'N', 3.7, 1.2, .62), 1.2);
    at('a', 2);   // винный погреб
    wineRack(...AW('a', 'W', .5, 2.4, .32), 2.4); wineRack(...AW('a', 'E', .5, 2.4, .32), 2.4); wineRack(...AW('a', 'W', 3.5, 2.4, .32), 2.4); barrel(2.2, 8.2); barrel(2.2, 9.6); barrel(2.2, 11.0); table(2.2, 12.5, 0, 1.0, .5, .9, WL);
    at('b', 2);   // холодная кладовая
    mshelf(...AW('b', 'N', .3, 1.6, .4), 1.6, 1.9, true); mshelf(...AW('b', 'E', .3, 1.8, .4), 1.8, 1.9, true); mshelf(...AW('b', 'E', 3.0, 1.8, .4), 1.8, 1.9, true); crate(5.3, 9.5, 0, .55, 2); crate(6.1, 11.0, 0, .5, 1); barrel(5.2, 12.6);
    at('c', 2);   // угольная
    { const M = MF(9.8, 7.9, 0); for (let i = 0; i < 26; i++) { const a = hh(i, 1, 5) * 6.28, r = hh(i, 2, 5) * .9, y = Math.max(0, .55 - r * .5) * (.4 + hh(i, 3, 5)); bx(M4.mul(M4.T(wx(9.8) + Math.cos(a) * r, y * .6, wz(7.9) + Math.sin(a) * r), M4.RY(a)), 0, .12, 0, .28 + hh(i, 4, 5) * .2, .22 + y, .26 + hh(i, 5, 5) * .2, [.06, .06, .07], 'plas', 0, 1); } FUR.push({ x0: wx(9.8) - .9, z0: wz(7.9) - .9, x1: wx(9.8) + .9, z1: wz(7.9) + .9 }); slot(9.8, .62, 7.9); }
    mshelf(...AW('c', 'E', .5, 1.6, .4), 1.6, 1.9, true); crate(12.7, 9.3, 0, .5, 1); barrel(9.0, 9.4);
    at('e', 2);   // корнеплодная
    mshelf(...AW('e', 'E', .3, 1.8, .4), 1.8, 1.9, true); mshelf(...AW('e', 'N', 3.0, 1.6, .4), 1.6, 1.9, true); crate(9.0, 12.5, 0, .55, 1); crate(9.7, 12.5, 0, .55, 1); crate(10.4, 12.5, 0, .55, 2); barrel(12.8, 12.6); hideR(...AW('e', 'W', .6, 1.2, .62), 1.2);
    at('h', 2);   // подвальная лестничная
    mshelf(...AW('h', 'S', .3, 1.4, .4), 1.4, 1.9, true); crate(20.2, 7.8, 0, .5, 2); barrel(14.2, 7.9); crate(19.6, 7.9, 0, .5, 1);
    { const M4_ = M4.T(wx(18.0), 1.35, wz(5.3)); bx(M4_, 0, 0, 0, .5, .7, .12, [.5, .52, .55], 'metal'); bx(M4_, 0, .02, .07, .42, .6, .02, [.35, .38, .42], 'metal'); bx(M4_, .1, .15, .09, .05, .05, .02, [.9, .1, .1], 'white', .4); }
    at('g', 2);   // гараж: старая убитая машина
    mshelf(...AW('g', 'S', .4, 2.0, .4), 2.0, 1.9, true); dresser(...AW('g', 'E', .6, 1.4, .5), 1.4, true); barrel(14.3, 9.4); barrel(14.3, 10.1);
    cy(M4.T(wx(14.6), 0, wz(9.4)), 0, 0, 0, .3, .85, [.2, .3, .45], 'metal', 14); FUR.push({ x0: wx(14.6) - .3, z0: wz(9.4) - .3, x1: wx(14.6) + .3, z1: wz(9.4) + .3 });
    {   // ГАЗ-3110 «Волга»: кузов — 3D-модель (volga.bin) в натуральную величину; здесь только коллизия и то, что под капотом
      const cx = wx(17.2), cz = wz(10.7);
      CAR.cx = cx; CAR.cz = cz;
      pushBox(B.furn, I4, cx - 1.65, .4, cz, 1.1, .03, 1.2, [.06, .06, .06]);                 // поддон моторного отсека
      pushBox(B.metal, I4, cx - 1.6, .55, cz, .6, .26, .5, [.3, .32, .33], 0, .8);            // блок двигателя
      pushBox(B.metal, I4, cx - 1.6, .71, cz, .46, .07, .34, [.22, .24, .25]);                 // крышка клапанов
      pushBox(B.metal, I4, cx - 1.42, .76, cz + .02, .22, .06, .22, [.08, .08, .09]);          // воздушный фильтр
      pushBox(B.furn, I4, cx - 1.3, .6, cz + .48, .28, .2, .18, [.1, .12, .2]);                // аккумулятор
      pushBox(B.metal, I4, cx - 2.08, .57, cz, .05, .34, .7, [.35, .3, .2]);                   // радиатор
      pushBox(B.furn, I4, cx - 1.3, .62, cz - .48, .2, .2, .18, [.7, .7, .66]);                // бачок
      FUR.push({ x0: cx - 2.46, z0: cz - .93, x1: cx + 2.46, z1: cz + .93 });
    }

    // ===== окна =====
    const frameC = [.42, .27, .15], glassC = [.1, .15, .24];
    const isFl = ch => ch !== '#';
    const winZ = (x, z, nz, w) => {
      const h = 1.1, y = 1.55, zz = z + nz * .04;
      pushBox(B.furn, I4, x, y + h / 2, zz, w + .16, .1, .08, frameC); pushBox(B.furn, I4, x, y - h / 2, zz, w + .16, .1, .08, frameC);
      pushBox(B.furn, I4, x - w / 2, y, zz, .1, h, .08, frameC); pushBox(B.furn, I4, x + w / 2, y, zz, .1, h, .08, frameC);
      pushBox(B.white, I4, x, y, zz - nz * .02, w, h, .03, glassC, .45);
      pushBox(B.furn, I4, x, y, zz, .05, h, .05, [.75, .75, .7]); pushBox(B.furn, I4, x, y, zz, w, .05, .05, [.75, .75, .7]);
      pushBox(B.wood, I4, x, y - h / 2 - .07, z + nz * .1, w + .3, .05, .2, [.92, .9, .85], 0, .3); 
    };
    const winX = (x, z, nx, w) => {
      const h = 1.1, y = 1.55, xx = x + nx * .04;
      pushBox(B.furn, I4, xx, y + h / 2, z, .08, .1, w + .16, frameC); pushBox(B.furn, I4, xx, y - h / 2, z, .08, .1, w + .16, frameC);
      pushBox(B.furn, I4, xx, y, z - w / 2, .08, h, .1, frameC); pushBox(B.furn, I4, xx, y, z + w / 2, .08, h, .1, frameC);
      pushBox(B.white, I4, xx - nx * .02, y, z, .03, h, w, glassC, .45);
      pushBox(B.furn, I4, xx, y, z, .05, h, .05, [.75, .75, .7]); pushBox(B.furn, I4, xx, y, z, .05, .05, w, [.75, .75, .7]);
      pushBox(B.wood, I4, x + nx * .1, y - h / 2 - .07, z, .2, .05, w + .3, [.92, .9, .85], 0, .3);
    };
    for (let fl = 0; fl < 3; fl++) for (const [px, py, o, w] of PLAN[fl].wins) {
      const x = px + OX, z = fl * FLH * C + py + OY;
      if (o === 'h') {
        const i = Math.floor(x / C), jb = Math.round(z / C); let best = null, bd = 9;
        for (let j = jb - 2; j <= jb + 1; j++) { if (cellCh(i, j) !== '#') continue; if (isFl(cellCh(i, j + 1)) && cellCh(i, j - 1) === '#' && Math.abs(j + 1 - jb) < bd) { bd = Math.abs(j + 1 - jb); best = [(j + 1) * C, 1]; } if (isFl(cellCh(i, j - 1)) && cellCh(i, j + 1) === '#' && Math.abs(j - jb) < bd) { bd = Math.abs(j - jb); best = [j * C, -1]; } }
        if (best) winZ(x, best[0], best[1], w);
      } else {
        const j = Math.floor(z / C), ib = Math.round(x / C); let best = null, bd = 9;
        for (let i = ib - 2; i <= ib + 1; i++) { if (cellCh(i, j) !== '#') continue; if (isFl(cellCh(i + 1, j)) && cellCh(i - 1, j) === '#' && Math.abs(i + 1 - ib) < bd) { bd = Math.abs(i + 1 - ib); best = [(i + 1) * C, 1]; } if (isFl(cellCh(i - 1, j)) && cellCh(i + 1, j) === '#' && Math.abs(i - ib) < bd) { bd = Math.abs(i - ib); best = [i * C, -1]; } }
        if (best) winX(best[0], z, best[1], w);
      }
    }
    // ===== картины в коридорах =====
    const pic = (x, y, z, nz, w, h, dark) => {
      pushBox(B.furn, I4, x, y, z + nz * .03, w, h, .05, [.45, .36, .15]);
      pushBox(B.white, I4, x, y, z + nz * .06, w - .12, h - .12, .02, dark ? [.1, .1, .11] : [.22, .2, .17], 0);
    };
    let pn = 0;
    for (let y = 2; y < FLH * 2; y++) for (let x = 3; x < W - 3; x++) {
      if (cellCh(x, y) !== '.' || (x * 5 + y * 11) % 23) continue;
      for (const s of [-1, 1]) {
        let ok = true; for (let a = -2; a <= 2; a++) if (cellCh(x + a, y + s) !== '#' || cellCh(x + a, y) !== '.') ok = false;
        if (ok) { pic((x + .5) * C, 1.65, s < 0 ? y * C : (y + 1) * C, s < 0 ? 1 : -1, .6 + (pn % 3) * .1, .5, pn++ % 2); break; }
      }
    }
    // ===== лампы =====
    const DARK = 'XFabceghZMNR';
    for (const ch in ROOMRECT) {
      const r = ROOMRECT[ch], w2 = r.x1 - r.x0, fl = Math.floor(r.z0 / C / FLH), I = fl === 2 ? .5 : 'MZ'.includes(ch) ? .6 : 1.0;
      const xs = w2 > 4 ? [r.x0 + w2 * .27, r.x0 + w2 * .73] : [(r.x0 + r.x1) / 2];
      for (const x of xs) { const z = (r.z0 + r.z1) / 2; DL.push({ x, y: 2.7, z, I, ph: Math.random() * 9, f: DARK.includes(ch) ? 1 : 0 }); pushBox(B.white, I4, x, 2.82, z, .22, .1, .22, [1, .9, .6], 1); }
    }
    for (let fl = 0; fl < 3; fl++) for (const r of PLAN[fl].rooms) if (r[0] === '.') {
      const x0 = r[1] + OX, x1 = r[3] + OX, z0 = fl * FLH * C + r[2] + OY, z1 = fl * FLH * C + r[4] + OY, lw = Math.max(x1 - x0, z1 - z0), nl = Math.max(1, Math.round(lw / 2.6));
      CORR.push([(x0 + x1) / 2, (z0 + z1) / 2]);
      for (let i = 0; i < nl; i++) { const t = (i + .5) / nl, x = x1 - x0 > z1 - z0 ? x0 + (x1 - x0) * t : (x0 + x1) / 2, z = x1 - x0 > z1 - z0 ? (z0 + z1) / 2 : z0 + (z1 - z0) * t; DL.push({ x, y: 2.7, z, I: fl === 2 ? .5 : .9, ph: Math.random() * 9, f: fl === 2 ? 1 : 0 }); pushBox(B.white, I4, x, 2.82, z, .22, .1, .22, [1, .9, .6], 1); }
    }
    for (const d of DOORLIST) if (d.ch === 'E') DL.push({ x: d.cx, y: 1.5, z: d.z1 - .5, I: 1.4, ph: 0, f: 0 });
  }
  build();

  // ---------- GL ----------
  const VS = 'attribute vec3 aP;attribute vec3 aN;attribute vec2 aT;attribute vec4 aC;uniform mat4 uVP;uniform mat4 uM;varying vec3 vP;varying vec3 vN;varying vec2 vT;varying vec4 vC;void main(){vec4 w=uM*vec4(aP,1.0);vP=w.xyz;vN=mat3(uM[0].xyz,uM[1].xyz,uM[2].xyz)*aN;vT=aT;vC=aC;gl_Position=uVP*w;}';
  const hasD = !!gl.getExtension('OES_standard_derivatives');
  const FS = (hasD ? '#extension GL_OES_standard_derivatives : enable\n#define HASD\n' : '') + '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n' +
    'uniform sampler2D uTex;uniform vec3 uCam;uniform vec3 uFwd;uniform float uFl;uniform vec4 uL[8];uniform float uAmb;uniform float uMode;uniform vec3 uFog;uniform float uBump;uniform float uSpec;uniform float uBright;uniform float uAlpha;varying vec3 vP;varying vec3 vN;varying vec2 vT;varying vec4 vC;' +
    'void main(){vec4 t=texture2D(uTex,vT);if(uMode>0.5){gl_FragColor=vec4(vC.rgb,t.a*vC.a);return;}' +
    'vec3 n=normalize(vN);\n' +
    '#ifdef HASD\nif(uBump>0.){float h=dot(t.rgb,vec3(.333))*uBump;vec3 dpx=dFdx(vP),dpy=dFdy(vP);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dpy,n),r2=cross(n,dpx);float det=dot(dpx,r1);vec3 gr=sign(det)*(hx*r1+hy*r2);n=normalize(abs(det)*n-gr);}\n#endif\n' +
    'vec3 col=t.rgb*vC.rgb;vec3 lit=vec3(uAmb)*vec3(.75,.85,1.);vec3 tc=vP-uCam;float dist=length(tc);vec3 dir=tc/dist;vec3 V=-dir;float gls=t.a*uSpec;vec3 sp=vec3(0.);' +
    'for(int i=0;i<8;i++){vec3 d=uL[i].xyz-vP;float dd=dot(d,d);float att=uL[i].w/(1.0+dd*.07+dd*dd*.003);vec3 L=d*inversesqrt(dd+.0001);float nl=max(dot(n,L),0.);lit+=vec3(1.,.82,.58)*att*(.45+.55*nl);if(uSpec>0.)sp+=vec3(1.,.85,.6)*att*pow(max(dot(n,normalize(L+V)),0.),30.)*nl;}' +
    'float cone=smoothstep(.82,.94,dot(dir,uFwd));float fa=uFl*cone*(2.8/(1.+.06*dist*dist));lit+=vec3(1.,.96,.86)*fa*(.55+.45*max(dot(n,V),0.));if(uSpec>0.)sp+=vec3(1.,.96,.88)*fa*pow(max(dot(n,V),0.),26.);' +
    'col*=lit*uBright;col+=sp*gls*.9;col+=vC.rgb*vC.a;col=col/(1.+col*.25);float fog=exp(-dist*.075);col=mix(uFog,col,fog);gl_FragColor=vec4(col,uAlpha);}';
  let glErr = '';
  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { glErr = 'Shader: ' + gl.getShaderInfoLog(s); console.error(glErr); } return s; }
  const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
  const A = { P: gl.getAttribLocation(prog, 'aP'), N: gl.getAttribLocation(prog, 'aN'), T: gl.getAttribLocation(prog, 'aT'), C: gl.getAttribLocation(prog, 'aC') };
  const U = {}; for (const n of ['uVP', 'uTex', 'uCam', 'uFwd', 'uFl', 'uL', 'uAmb', 'uMode', 'uFog', 'uBump', 'uSpec', 'uBright', 'uM', 'uAlpha']) U[n] = gl.getUniformLocation(prog, n);
  [A.P, A.N, A.T, A.C].forEach(a => gl.enableVertexAttribArray(a));
  gl.enable(gl.DEPTH_TEST); gl.clearColor(.01, .01, .015, 1);
  gl.uniformMatrix4fv(U.uM, false, new Float32Array(M4.id())); gl.uniform1f(U.uAlpha, 1);

  function mkTex(size, draw, glow) {
    const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); draw(x, size);
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
  }
  // ---------- процедурные текстуры: бесшовные, карта блеска лежит в альфа-канале ----------
  const hs = (x, y, s) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const LAT = new Map();
  function lat(px, py, s) { const k = (px * 8192 + py) * 1031 + s; let a = LAT.get(k); if (!a) { a = new Float32Array(px * py); for (let y = 0; y < py; y++) for (let x = 0; x < px; x++) a[y * px + x] = hs(x, y, s); LAT.set(k, a); } return a; }
  function vn(x, y, px, py, s) {
    const L = lat(px, py, s), xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = ((xi % px) + px) % px, y0 = ((yi % py) + py) % py, x1 = x0 + 1 === px ? 0 : x0 + 1, y1 = y0 + 1 === py ? 0 : y0 + 1;
    const a = L[y0 * px + x0], b = L[y0 * px + x1], c = L[y1 * px + x0], d = L[y1 * px + x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(u, v, fx, fy, oct, s) { let a = .5, t = 0, n = 0; for (let o = 0; o < oct; o++) { const px = fx << o, py = fy << o; t += a * vn(u * px, v * py, px, py, s + o * 17); n += a; a *= .5; } return t / n; }
  const sstep = (a, b, x) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
  const mixv = (a, b, t) => a + (b - a) * t;
  const cl255 = v => v < 0 ? 0 : v > 255 ? 255 : v;
  function putPx(d, o, r, g, b, a) { d[o] = cl255(r); d[o + 1] = cl255(g); d[o + 2] = cl255(b); d[o + 3] = cl255(a); }
  // трещина: случайное блуждание с ответвлениями, бесшовно по краям
  function crack(d, S, sx, sy, len, ang, seed, depth) {
    let x = sx, y = sy, a = ang;
    for (let i = 0; i < len; i++) {
      a += (hs(i, depth, seed) - .5) * .7; x += Math.cos(a); y += Math.sin(a);
      const px = ((Math.round(x) % S) + S) % S, py = ((Math.round(y) % S) + S) % S;
      for (let k = 0; k < 5; k++) { const qx = (px + (k === 1) - (k === 2) + S) % S, qy = (py + (k === 3) - (k === 4) + S) % S, o = (qy * S + qx) * 4, f = k === 0 ? .55 : .82; d[o] *= f; d[o + 1] *= f; d[o + 2] *= f; }
      if (depth < 2 && hs(i, depth + 7, seed) < .012) crack(d, S, x, y, (len - i) * .6 | 0, a + (hs(i, 3, seed) < .5 ? .8 : -.8), seed + 5, depth + 1);
    }
  }
  function gWall(S) {
    const d = new Uint8Array(S * S * 4), sd = 3;
    for (let y = 0; y < S; y++) { const v = y / S; for (let x = 0; x < S; x++) {
      const u = x / S, m1 = fbm(u, v, 3, 3, 3, sd), m2 = vn(u * 24, v * 24, 24, 24, sd + 5), g = hs(x, y, sd);
      const sh = (m1 - .5) * 46 + (m2 - .5) * 22 + (g - .5) * 14;
      let r = 190 + sh, gg = 188 + sh, b = 180 + sh;
      const st = fbm(u, v, 9, 2, 2, sd + 9), stain = sstep(.5, .78, st) * (.35 + .65 * v);
      r -= stain * 54; gg -= stain * 62; b -= stain * 76;
      const pm = fbm(u, v, 4, 4, 4, sd + 13), peel = sstep(.625, .64, pm);
      const edgeD = sstep(.61, .625, pm) * (1 - sstep(.625, .64, pm)), rim = sstep(.64, .651, pm) * (1 - sstep(.651, .67, pm));
      const ul = peel > .001 ? (fbm(u, v, 10, 10, 2, sd + 21) - .5) * 44 + (g - .5) * 18 : 0;
      r = mixv(r, 158 + ul, peel); gg = mixv(gg, 150 + ul, peel); b = mixv(b, 138 + ul, peel);
      const k = 1 - edgeD * .4 + rim * .22; r *= k; gg *= k; b *= k;
      putPx(d, (y * S + x) * 4, r, gg, b, 40);
    } }
    const n = 4;
    for (let i = 0; i < n; i++) crack(d, S, hs(i, 1, 9) * S, hs(i, 2, 9) * S, S * (.2 + hs(i, 4, 9) * .3) | 0, hs(i, 3, 9) * 6.28, 30 + i, 0);
    return d;
  }
  function gWood(S, o) {
    const d = new Uint8Array(S * S * 4), n = o.n, sd = o.seed, kn = [];
    for (let i = 0; i < o.knots; i++) kn.push([hs(i, 1, sd), hs(i, 2, sd), .012 + hs(i, 3, sd) * .016]);
    for (let y = 0; y < S; y++) { const v = y / S, pv = v * n, p = Math.floor(pv), ly = pv - p, ps = sd + p * 7, tint = .8 + .4 * hs(p, 5, sd), jx = hs(p, 9, sd);
      for (let x = 0; x < S; x++) {
        const u = x / S;
        const gr = fbm(u, v, 2, n * 14, 2, ps), rg = Math.sin((ly * 7 + vn(u * 3, v * n * 2, 3, n * 2, ps + 3) * 4) * 6.283) * .5 + .5;
        let k = (.62 + .55 * gr) * (.86 + .14 * rg) * tint;
        for (let i = 0; i < kn.length; i++) { let dx = Math.abs(u - kn[i][0]); dx = dx > .5 ? 1 - dx : dx; let dy = Math.abs(v - kn[i][1]); dy = dy > .5 ? 1 - dy : dy; if (dx < .06 && dy < .06) { const r = Math.hypot(dx * 1.0, dy * n * .55), q = kn[i][2] * 2.2; if (r < q * 3) k *= 1 - sstep(q * 3, 0, r) * .5 + Math.sin(r / q * 9) * .06; } }
        const gap = sstep(0, .03, ly) * sstep(0, .03, 1 - ly); let dj = Math.abs(u - jx); dj = dj > .5 ? 1 - dj : dj;
        const gp = gap * sstep(0, .004, dj); k *= o.nogap ? 1 : .32 + .68 * gp; if (ly > .03 && ly < .06) k *= 1.1;
        const wm = fbm(u, v, 4, 4, 2, sd + 31), worn = sstep(.58, .78, wm) * o.worn * .8, sc = vn(u * 2, v * n * 40, 2, n * 40, ps + 5) > .78 ? .18 : 0;
        const br = o.base;
        let r = br[0] * k, g2 = br[1] * k, b = br[2] * k;
        r = mixv(r, 150 * k * 1.15, worn * .55) + sc * 90; g2 = mixv(g2, 140 * k * 1.15, worn * .55) + sc * 85; b = mixv(b, 126 * k * 1.15, worn * .55) + sc * 75;
        const h = hs(x, y, sd + 77) - .5; r += h * 10; g2 += h * 9; b += h * 8;
        putPx(d, (y * S + x) * 4, r, g2, b, o.gloss * (1 - worn * .7) * gp + 20);
      } }
    return d;
  }
  function transpose(d, S) { const o = new Uint8Array(d.length); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = (y * S + x) * 4, b = (x * S + y) * 4; o[b] = d[a]; o[b + 1] = d[a + 1]; o[b + 2] = d[a + 2]; o[b + 3] = d[a + 3]; } return o; }
  function gDoor(S) {
    const d = transpose(gWood(S, { n: 3, base: [124, 84, 52], seed: 81, knots: 3, worn: .25, gloss: 110, nogap: 1 }), S), q = S / 256;
    const panels = [[34, 20, 188, 96], [34, 140, 188, 96]], bw = 9 * q;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const o = (y * S + x) * 4; let f = 1.08;
      for (const p of panels) { const x0 = p[0] * q, y0 = p[1] * q, x1 = (p[0] + p[2]) * q, y1 = (p[1] + p[3]) * q;
        if (x >= x0 - 3 * q && x <= x1 + 3 * q && y >= y0 - 3 * q && y <= y1 + 3 * q) {
          if (x < x0 || x > x1 || y < y0 || y > y1) f = .62;
          else { const dl = x - x0, dr = x1 - x, dt = y - y0, db = y1 - y, m = Math.min(dl, dr, dt, db);
            if (m < bw) { const t = 1 - m / bw; f = m === dt || m === dl ? 1 - .32 * t : 1 + .1 * t; if (m === db || m === dr) f = 1 - .18 * t; } else f = .93; }
        } }
      d[o] *= f; d[o + 1] *= f; d[o + 2] *= f;
    }
    return d;
  }
  function gTile(S) {
    const d = new Uint8Array(S * S * 4), N = 6, cell = S / N, sd = 5;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S, ix = Math.floor(x / cell), iy = Math.floor(y / cell), tx = (x % cell) / cell, ty = (y % cell) / cell, e = Math.min(tx, 1 - tx, ty, 1 - ty) * cell, gw = Math.max(1.4, S / 170);
      const grout = 1 - sstep(gw * .6, gw * 1.4, e), vr = (hs(ix, iy, sd) - .5) * 16, st = fbm(u, v, 6, 6, 3, sd + 3), dirt = sstep(.5, .8, st);
      const corner = 1 - sstep(0, cell * .18, e) * .0;
      let r = 212 + vr - dirt * 46, g = 215 + vr - dirt * 46, b = 210 + vr - dirt * 56;
      const edg = 1 - sstep(gw * 1.4, gw * 4, e); r -= edg * 14; g -= edg * 14; b -= edg * 14;
      const gv = (hs(x, y, sd + 9) - .5) * 24, gr = 118 + gv - dirt * 30;
      r = mixv(r, gr, grout); g = mixv(g, gr - 2, grout); b = mixv(b, gr - 8, grout);
      putPx(d, (y * S + x) * 4, r, g, b, mixv(205, 25, grout));
    }
    for (let i = 0; i < 3; i++) crack(d, S, hs(i, 1, 14) * S, hs(i, 2, 14) * S, S * .12 | 0, hs(i, 3, 14) * 6.28, 50 + i, 1);
    return d;
  }
  function gPlas(S) {
    const d = new Uint8Array(S * S * 4), sd = 7;
    for (let y = 0; y < S; y++) { const v = y / S; for (let x = 0; x < S; x++) {
      const u = x / S, m = fbm(u, v, 5, 5, 4, sd), m2 = fbm(u, v, 22, 22, 2, sd + 3), g = hs(x, y, sd + 1), pit = hs(x >> 1, y >> 1, sd + 2) < .012 ? .8 : 1;
      const st = sstep(.55, .8, fbm(u, v, 3, 6, 3, sd + 6)), sh = (m - .5) * 70 + (m2 - .5) * 20 + (g - .5) * 18;
      putPx(d, (y * S + x) * 4, (150 + sh - st * 40) * pit, (148 + sh - st * 44) * pit, (141 + sh - st * 50) * pit, 35);
    } }
    for (let i = 0; i < 3; i++) crack(d, S, hs(i, 1, 17) * S, hs(i, 2, 17) * S, S * .3 | 0, hs(i, 3, 17) * 6.28, 70 + i, 0);
    return d;
  }
  function gFabric(S) {
    const d = new Uint8Array(S * S * 4), sd = 9;
    for (let y = 0; y < S; y++) { const v = y / S; for (let x = 0; x < S; x++) {
      const u = x / S, w = Math.sin(x * 1.5708 * (S >= 128 ? 2 : 1)) * Math.sin(y * 1.5708 * (S >= 128 ? 2 : 1)), fold = fbm(u, v, 3, 3, 3, sd), g = hs(x, y, sd);
      const k = 232 + w * 7 + (fold - .5) * 36 + (g - .5) * 12, st = sstep(.62, .85, fbm(u, v, 5, 5, 3, sd + 4));
      putPx(d, (y * S + x) * 4, k - st * 22, k - st * 24, k - st * 30, 60);
    } }
    return d;
  }
  // ---------- новые текстуры: обои, паркет, бетонный блок, кирпич, металл ----------
  const fr = v => v - Math.floor(v);
  function gPaper(S) {   // полосатые обои с узором, потёртости и пятна от воды
    const d = new Uint8Array(S * S * 4), sd = 31;
    for (let y = 0; y < S; y++) { const v = y / S; for (let x = 0; x < S; x++) {
      const u = x / S, ph = fr(u * 4), g = hs(x, y, sd) - .5, fold = fbm(u, v, 3, 3, 3, sd);
      let k = 226 + g * 10 + (fold - .5) * 22;
      const band = sstep(.0, .015, ph) * sstep(.0, .015, 1 - ph);
      const pin = 1 - sstep(.012, .03, Math.abs(ph - .5)), edge = 1 - sstep(.012, .028, Math.min(ph, 1 - ph));
      k -= pin * 26 + edge * 18 * (1 - band);
      const my = fr(v * 12), mx = ph - .25, dm = Math.abs(mx) * 3.2 + Math.abs(my - .5) * 1.1;   // ромбик-вензель
      if (dm < .32) k -= (1 - dm / .32) * 16;
      const dm2 = Math.abs(ph - .75) * 3.2 + Math.abs(fr(v * 12 + .5) - .5) * 1.1; if (dm2 < .22) k -= (1 - dm2 / .22) * 11;
      const st = sstep(.52, .8, fbm(u, v, 3, 5, 3, sd + 7)) * (.3 + .7 * v), top = sstep(.82, 1, v) * .12;
      const sm = sstep(.6, .82, fbm(u, v, 7, 2, 2, sd + 11)) * .5;
      putPx(d, (y * S + x) * 4, k - st * 38 - top * 30, k - st * 46 - top * 34 - sm * 6, k - st * 62 - top * 40 - sm * 14, 30);
    } }
    for (let i = 0; i < 2; i++) crack(d, S, hs(i, 1, 33) * S, hs(i, 2, 33) * S, S * .15 | 0, hs(i, 3, 33) * 6.28, 90 + i, 1);
    return d;
  }
  function gParq(S) {   // паркет «в корзинку»: плашки разной тональности, лак, царапины, зазоры
    const d = new Uint8Array(S * S * 4), sd = 37, nb = 4, b = S / nb, np = 4;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S, bx = Math.floor(x / b), by = Math.floor(y / b), ori = (bx + by) & 1, lx = (x % b) / b, ly = (y % b) / b;
      const a = ori ? ly : lx, al = ori ? lx : ly, pi = Math.floor(a * np), pf = a * np - pi, id = (bx * 7 + by * 13 + pi * 5 + ori);
      const tone = .78 + .38 * hs(id, 3, sd), grain = fbm(ori ? v * 3 : u * 3, ori ? u * 40 : v * 40, 3, 40, 2, sd + id % 5);
      let k = tone * (.8 + .4 * grain);
      const gp = sstep(0, .035, pf) * sstep(0, .035, 1 - pf) * sstep(0, .02, al) * sstep(0, .02, 1 - al);
      k *= .3 + .7 * gp;
      const wear = sstep(.55, .8, fbm(u, v, 4, 4, 3, sd + 20)), sc = hs(x >> 1, y >> 3, sd + 3) > .985 ? .85 : 1;
      putPx(d, (y * S + x) * 4, (148 * k + wear * 12) * sc, (104 * k + wear * 9) * sc, (62 * k + wear * 5) * sc, (110 * gp + 15) * (1 - wear * .6));
    }
    return d;
  }
  function gBlock(S) {   // окрашенный бетонный блок: швы, облупленная краска, потёки у пола
    const d = new Uint8Array(S * S * 4), sd = 41, rows = 9, bh = S / rows, bw = S / 4;
    for (let y = 0; y < S; y++) { const v = y / S, row = Math.floor(y / bh), off = (row & 1) ? bw / 2 : 0; for (let x = 0; x < S; x++) {
      const u = x / S, lx = ((x + off) % bw) / bw, ly = (y % bh) / bh, e = Math.min(lx * bw, (1 - lx) * bw, ly * bh, (1 - ly) * bh), mort = 1 - sstep(S * .002, S * .006, e);
      const m = fbm(u, v, 4, 4, 4, sd), g = hs(x, y, sd) - .5, pit = hs(x >> 1, y >> 1, sd + 2) < .01 ? .75 : 1;
      let paint = 200 + (m - .5) * 36 + g * 14;
      const peel = sstep(.6, .68, fbm(u, v, 5, 5, 3, sd + 9)), st = sstep(.5, .8, fbm(u, v, 3, 7, 3, sd + 5)) * (.4 + .6 * v);
      const base = 138 + (m - .5) * 50 + g * 20, bl = mixv(paint, base, peel);
      let k = mixv(bl, 92 + g * 18, mort) * pit;
      putPx(d, (y * S + x) * 4, k - st * 30, k - st * 36, k - st * 46, mixv(28, 8, mort));
    } }
    for (let i = 0; i < 2; i++) crack(d, S, hs(i, 1, 43) * S, hs(i, 2, 43) * S, S * .25 | 0, hs(i, 3, 43) * 6.28, 110 + i, 0);
    return d;
  }
  function gConc(S) {   // бетонная плита: пятна масла, мелкие поры, усадочные трещины
    const d = new Uint8Array(S * S * 4), sd = 47;
    for (let y = 0; y < S; y++) { const v = y / S; for (let x = 0; x < S; x++) {
      const u = x / S, m = fbm(u, v, 4, 4, 4, sd), m2 = fbm(u, v, 24, 24, 2, sd + 3), g = hs(x, y, sd + 1) - .5, pit = hs(x >> 1, y >> 1, sd + 2) < .02 ? .7 : 1;
      const oil = sstep(.62, .8, fbm(u, v, 3, 3, 3, sd + 6)), k = (150 + (m - .5) * 60 + (m2 - .5) * 20 + g * 22) * pit;
      putPx(d, (y * S + x) * 4, k - oil * 50, k - oil * 52, k - oil * 54, 22 + oil * 70);
    } }
    for (let i = 0; i < 3; i++) crack(d, S, hs(i, 1, 49) * S, hs(i, 2, 49) * S, S * .3 | 0, hs(i, 3, 49) * 6.28, 130 + i, 0);
    return d;
  }
  function gBrick(S) {   // кирпичная кладка в перевязку, копоть и высолы
    const d = new Uint8Array(S * S * 4), sd = 53, rows = 20, bh = S / rows, bw = S / 7;
    for (let y = 0; y < S; y++) { const v = y / S, row = Math.floor(y / bh), off = (row & 1) ? bw / 2 : 0; for (let x = 0; x < S; x++) {
      const u = x / S, xs = (x + off) % S, col = Math.floor(xs / bw), lx = (xs % bw) / bw, ly = (y % bh) / bh, e = Math.min(lx * bw, (1 - lx) * bw, ly * bh, (1 - ly) * bh), mort = 1 - sstep(S * .004, S * .009, e);
      const id = row * 11 + col, tone = .75 + .5 * hs(id, 1, sd), g = hs(x, y, sd) - .5, m = fbm(u, v, 6, 6, 3, sd);
      const soot = sstep(.55, .8, fbm(u, v, 3, 4, 3, sd + 4)), eff = sstep(.7, .85, fbm(u, v, 8, 3, 2, sd + 8)) * (.3 + .7 * v);
      let r = (150 * tone + g * 26) * (.85 + .3 * m), gg = (72 * tone + g * 18) * (.85 + .3 * m), b = (52 * tone + g * 14) * (.85 + .3 * m);
      r = mixv(r, 150 + g * 20, mort); gg = mixv(gg, 146 + g * 20, mort); b = mixv(b, 136 + g * 20, mort);
      putPx(d, (y * S + x) * 4, r * (1 - soot * .45) + eff * 60, gg * (1 - soot * .45) + eff * 60, b * (1 - soot * .45) + eff * 58, mixv(45, 10, mort));
    } }
    return d;
  }
  function gMetal(S) {   // крашеный/шлифованный металл: тонкие полосы, блики
    const d = new Uint8Array(S * S * 4), sd = 59;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S, st = fbm(u, v, 2, 90, 2, sd), m = fbm(u, v, 3, 3, 3, sd + 3), g = hs(x, y, sd) - .5, k = 185 + (st - .5) * 34 + (m - .5) * 30 + g * 8, rs = sstep(.62, .8, fbm(u, v, 5, 5, 3, sd + 8));
      putPx(d, (y * S + x) * 4, k + rs * 20 - rs * 40 * 0, k - rs * 40, k - rs * 70, 215 - rs * 150);
    }
    return d;
  }
  // набор текстур для размера T
  function genAll(T) {
    const h = Math.max(64, T >> 1);
    return {
      wall: [gWall(T), T],
      wood: [gWood(T, { n: 7, base: [96, 78, 62], seed: 21, knots: 4, worn: 1, gloss: 120 }), T],
      ceil: [gWood(h, { n: 5, base: [104, 86, 70], seed: 61, knots: 2, worn: .4, gloss: 40 }), h],
      tile: [gTile(h), h], plas: [gPlas(h), h], door: [gDoor(h), h],
      furn: [gWood(h, { n: 4, base: [156, 118, 84], seed: 41, knots: 2, worn: .5, gloss: 140 }), h],
      white: [gFabric(Math.max(64, T >> 2)), Math.max(64, T >> 2)] };
  }

  const aniExt = gl.getExtension('EXT_texture_filter_anisotropic');
  function uploadTex(arr, S) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, arr);
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (aniExt) gl.texParameterf(gl.TEXTURE_2D, aniExt.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(GFX.aniso, gl.getParameter(aniExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1));
    return t;
  }
  const TEX = { glow: mkTex(64, (x, s) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); }) };
  // пока текстуры не готовы — серая заглушка
  const TEX0 = (function () { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([120, 116, 108, 40])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); return t; })();
  for (const k of ['wall', 'wood', 'tile', 'plas', 'door', 'furn', 'white', 'ceil', 'paper', 'parq', 'blk', 'conc', 'brick', 'metal']) TEX[k] = TEX0;
  let texSize = 0, texBusy = '', texProg = 0, texJob = 0;
  function buildTextures(T, done) {
    const job = ++texJob, h = Math.max(64, T >> 1), q = Math.max(64, T >> 2), hh = T >= 1024 ? 512 : h;
    const tasks = [['wall', () => [gWall(T), T]], ['wood', () => [gWood(T, { n: 7, base: [96, 78, 62], seed: 21, knots: 4, worn: 1, gloss: 120 }), T]],
      ['ceil', () => [gWall(h), h]], ['paper', () => [gPaper(T), T]], ['parq', () => [gParq(T), T]], ['blk', () => [gBlock(T), T]], ['conc', () => [gConc(hh), hh]], ['brick', () => [gBrick(T), T]], ['metal', () => [gMetal(hh), hh]], ['tile', () => [gTile(hh), hh]], ['plas', () => [gPlas(hh), hh]],
      ['door', () => [gDoor(hh), hh]], ['furn', () => [gWood(hh, { n: 4, base: [156, 118, 84], seed: 41, knots: 2, worn: .5, gloss: 140 }), hh]], ['white', () => [gFabric(q), q]]];
    texBusy = 'Генерация текстур'; texProg = 0; let i = 0;
    const olds = [];
    const step = () => {
      if (job !== texJob) return;
      if (i >= tasks.length) { texBusy = ''; texSize = T; olds.forEach(t => gl.deleteTexture(t)); if (done) done(); return; }
      const tk = tasks[i++], r = tk[1](); const old = TEX[tk[0]]; if (old && old !== TEX0) olds.push(old); TEX[tk[0]] = uploadTex(r[0], r[1]); texProg = i / tasks.length;
      setTimeout(step, 8);
    };
    setTimeout(step, 30);
  }
  function setAniso() { if (!aniExt) return; const m = Math.min(GFX.aniso, gl.getParameter(aniExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1); for (const k in TEX) if (k !== 'glow' && TEX[k] !== TEX0) { gl.bindTexture(gl.TEXTURE_2D, TEX[k]); gl.texParameterf(gl.TEXTURE_2D, aniExt.TEXTURE_MAX_ANISOTROPY_EXT, m); } }
  function applyGfx() { if (GFX.tex !== texSize) buildTextures(GFX.tex); else setAniso(); saveGfx(); }
  buildTextures(GFX.tex);
  const SB = {}; for (const k in B) if (B[k].length) { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(B[k]), gl.STATIC_DRAW); SB[k] = { b, n: B[k].length / 12 }; }
  const dynBuf = gl.createBuffer();
  function bindAttr() { gl.vertexAttribPointer(A.P, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(A.N, 3, gl.FLOAT, false, 48, 12); gl.vertexAttribPointer(A.T, 2, gl.FLOAT, false, 48, 24); gl.vertexAttribPointer(A.C, 4, gl.FLOAT, false, 48, 32); }
  function drawStatic() { for (const k in SB) { gl.bindTexture(gl.TEXTURE_2D, TEX[k]); gl.bindBuffer(gl.ARRAY_BUFFER, SB[k].b); bindAttr(); gl.drawArrays(gl.TRIANGLES, 0, SB[k].n); } }
  function drawDyn(arr, tex) { if (!arr.length) return; gl.bindTexture(gl.TEXTURE_2D, TEX[tex]); gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.DYNAMIC_DRAW); bindAttr(); gl.drawArrays(gl.TRIANGLES, 0, arr.length / 12); }

  // ---------- «Волга»: полная модель без упрощения (1 017 548 треугольников) ----------
  // volga.bin = исходный .glb, сжатый gzip. Модель: GAZ 3110 Volga 2005, автор Nieve5677 (sketchfab), лицензия CC-BY-4.0.
  // Треугольники капота (номера внутри деталей 0 и 1) — только их и поворачиваем.
  const HOODR = { 0: [[82734, 86050], [93156, 96563]], 1: [[658, 790], [1772, 1773], [51486, 51488], [94715, 98413], [100679, 100690]] };
  let VOLGA = null, carMsg = 'Загрузка «Волги»…', carXhr = null;
  function carParse(ab) {
    if (!gl.getExtension('OES_element_index_uint')) throw new Error('no uint indices');
    const dv = new DataView(ab), jl = dv.getUint32(12, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 20, jl))), bin = 28 + jl;
    const bufs = J.bufferViews.map(v => { const b = gl.createBuffer(); gl.bindBuffer(v.target, b); gl.bufferData(v.target, new Uint8Array(ab, bin + (v.byteOffset || 0), v.byteLength), gl.STATIC_DRAW); return b; });
    const tex = a => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, a])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); return t; };
    const shiny = tex(150), matte = tex(20), solid = [], glass = [], hood = [];
    J.meshes.forEach((m, mi) => m.primitives.forEach(pr => {
      const mt = J.materials[pr.material], c = mt.pbrMetallicRoughness.baseColorFactor, P = J.accessors[pr.attributes.POSITION], N = J.accessors[pr.attributes.NORMAL], I = J.accessors[pr.indices];
      const o = { pv: bufs[P.bufferView], po: P.byteOffset || 0, ps: J.bufferViews[P.bufferView].byteStride || 12, nv: bufs[N.bufferView], no: N.byteOffset || 0, ns: J.bufferViews[N.bufferView].byteStride || 12,
        ib: bufs[I.bufferView], io: I.byteOffset || 0, col: c, a: c[3], tex: /carpaint|chrome|mirror/.test(mt.name) ? shiny : matte, k: /carpaint|white|chrome|mattemetal/.test(mt.name) ? .74 : .92 };
      let at = 0; const tris = I.count / 3;
      for (const r of HOODR[mi] || []) { if (r[0] > at) solid.push(Object.assign({ first: at, n: r[0] - at }, o)); hood.push(Object.assign({ first: r[0], n: r[1] - r[0] }, o)); at = r[1]; }
      if (tris > at) (mt.alphaMode === 'BLEND' ? glass : solid).push(Object.assign({ first: at, n: tris - at }, o));
    }));
    VOLGA = { solid, glass, hood }; carMsg = '';
  }
  (function carLoad() {
    const fail = e => { console.error(e); carMsg = 'Не загрузилась «Волга»: проверь файл games/volga.bin'; };
    const unpack = async ab => {
      try {
        if (new Uint8Array(ab, 0, 2)[0] === 0x1f) ab = await new Response(new Blob([ab]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
        if (dead) return; window.__volgaGlb = ab; carParse(ab);
      } catch (e) { fail(e); }
    };
    if (window.__volgaGlb) { setTimeout(() => { if (!dead) unpack(window.__volgaGlb); }, 0); return; }
    carXhr = new XMLHttpRequest(); carXhr.open('GET', 'games/volga.bin?v=1', true); carXhr.responseType = 'arraybuffer';
    carXhr.onprogress = e => { if (e.loaded) carMsg = 'Загрузка «Волги»: ' + (e.loaded / 1048576).toFixed(1) + ' МБ' + (e.lengthComputable ? ' из ' + (e.total / 1048576).toFixed(1) : ''); };
    carXhr.onload = () => { if (dead) return; if ((carXhr.status !== 200 && carXhr.status !== 0) || !carXhr.response) return fail(carXhr.status); carMsg = 'Собираем «Волгу»…'; unpack(carXhr.response); };
    carXhr.onerror = fail; carXhr.send();
  })();
  // координаты модели: сантиметры, нос смотрит в −z, верх — это −y. В игре: нос в −x, масштаб 1:1.
  function carMatrix() { return [0, 0, .01, 0, 0, -.01, 0, 0, .01, 0, 0, 0, CAR.cx, 0, CAR.cz, 1]; }
  function carPart(o) {
    gl.bindTexture(gl.TEXTURE_2D, o.tex);
    gl.bindBuffer(gl.ARRAY_BUFFER, o.pv); gl.vertexAttribPointer(A.P, 3, gl.FLOAT, false, o.ps, o.po);
    gl.bindBuffer(gl.ARRAY_BUFFER, o.nv); gl.vertexAttribPointer(A.N, 3, gl.FLOAT, false, o.ns, o.no);
    gl.vertexAttrib4f(A.C, o.col[0] * o.k, o.col[1] * o.k, o.col[2] * o.k, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.ib); gl.drawElements(gl.TRIANGLES, o.n * 3, gl.UNSIGNED_INT, o.io + o.first * 12);
  }
  function drawCar(glass) {
    if (!VOLGA || Math.abs(P.z - CAR.cz) > 14) return;   // на других этажах машину не рисуем
    gl.disableVertexAttribArray(A.T); gl.disableVertexAttribArray(A.C); gl.vertexAttrib2f(A.T, .5, .5);
    const M = carMatrix(); gl.uniformMatrix4fv(U.uM, false, new Float32Array(M));
    if (glass) {
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      for (const o of VOLGA.glass) { gl.uniform1f(U.uAlpha, o.a); carPart(o); }
      gl.depthMask(true); gl.disable(gl.BLEND); gl.uniform1f(U.uAlpha, 1);
    } else {
      for (const o of VOLGA.solid) carPart(o);
      const hx0 = CAR.cx - 1.11, hy = .98;   // петли капота — у лобового стекла
      const H = M4.mul(M4.T(hx0, hy, 0), M4.mul(M4.RZ(-CAR.hood * .9), M4.T(-hx0, -hy, 0)));
      gl.uniformMatrix4fv(U.uM, false, new Float32Array(M4.mul(H, M)));
      for (const o of VOLGA.hood) carPart(o);
    }
    gl.uniformMatrix4fv(U.uM, false, new Float32Array(M4.id()));
    gl.enableVertexAttribArray(A.T); gl.enableVertexAttribArray(A.C);
  }

  // ---------- звук ----------
  let AC = null, master = null, nbuf = null, gPan = null, ambNodes = [];
  function audioInit() {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = .9; master.connect(AC.destination);
      nbuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      gPan = AC.createPanner(); gPan.panningModel = 'equalpower'; gPan.distanceModel = 'inverse'; gPan.refDistance = 2; gPan.rolloffFactor = 1.3; gPan.connect(master);
      const ns = AC.createBufferSource(); ns.buffer = nbuf; ns.loop = true; const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; const g = AC.createGain(); g.gain.value = .05;
      ns.connect(lp); lp.connect(g); g.connect(master); ns.start();
      const o = AC.createOscillator(); o.frequency.value = 49; const og = AC.createGain(); og.gain.value = .045; o.connect(og); og.connect(master); o.start(); ambNodes = [ns, o];
    } catch (e) { AC = null; }
  }
  function nz(dur, vol, f, type, dest, q, delay) {
    if (!AC) return; const t = AC.currentTime + (delay || 0), s = AC.createBufferSource(); s.buffer = nbuf; s.loopStart = Math.random() * .5; const fl = AC.createBiquadFilter(); fl.type = type || 'lowpass'; fl.frequency.value = f; fl.Q.value = q || 1;
    const g = AC.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(fl); fl.connect(g); g.connect(dest || master); s.start(t, Math.random() * .4, dur + .05);
  }
  function tone(f0, f1, dur, vol, type, dest, delay) {
    if (!AC) return; const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + dur + .05);
  }
  const SFX = {
    step: v => nz(.1, .3 * v, 320, 'lowpass'),
    creak: () => { tone(150, 80, .7, .09, 'sawtooth'); tone(210, 120, .6, .05, 'sawtooth', null, .05); },
    door: () => { tone(120, 220, .6, .08, 'sawtooth'); nz(.25, .2, 500, 'bandpass', null, 3); },
    lock: () => { tone(1800, 1400, .05, .15, 'square'); tone(1500, 1100, .05, .15, 'square', null, .09); },
    pick: () => { tone(880, 880, .25, .2, 'sine'); tone(1320, 1320, .35, .2, 'sine', null, .1); },
    heart: v => { tone(60, 40, .13, .5 * v, 'sine'); tone(55, 38, .15, .4 * v, 'sine', null, .17); },
    sting: () => { tone(233, 230, 1.4, .13, 'sawtooth'); tone(247, 244, 1.4, .1, 'sawtooth'); tone(349, 340, 1.4, .1, 'sawtooth'); nz(.5, .25, 3000, 'highpass'); },
    hit: () => { nz(.4, .8, 900, 'lowpass'); tone(80, 35, .5, .7, 'sine'); },
    win: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .6, .2, 'triangle', null, i * .15)); },
    gstep: v => { if (AC && gPan) nz(.12, .5 * v, 220, 'lowpass', gPan); },
    gdoor: () => { if (AC && gPan) { tone(110, 200, .6, .25, 'sawtooth', gPan); } } };
  const LULL = [330, 392, 494, 440, 392, 330, 294, 330, 392, 330, 262, 294, 330, 0];
  let lullI = 0, lullT = 0;
  function lullaby(dt, vol) {
    if (!AC || !gPan) return; lullT -= dt; if (lullT > 0) return; lullT = .62; const f = LULL[lullI++ % LULL.length]; if (!f || vol <= .02) return;
    const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(), v = AC.createOscillator(), vg = AC.createGain(); o.type = 'triangle'; o.frequency.value = f * .96; v.frequency.value = 5; vg.gain.value = 5; v.connect(vg); vg.connect(o.frequency);
    g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.16 * vol, t + .08); g.gain.exponentialRampToValueAtTime(.001, t + .6); o.connect(g); g.connect(gPan); o.start(t); v.start(t); o.stop(t + .65); v.stop(t + .65);
  }

  // ---------- состояние ----------
  const DIFFS = [{ n: 'Лёгкий', sp: .85, hear: .8, vis: .85, lives: 5 }, { n: 'Обычный', sp: 1, hear: 1, vis: 1, lives: 3 }, { n: 'Сложный', sp: 1.12, hear: 1.3, vis: 1.15, lives: 2 }];
  let diffI = 1, DIFF = DIFFS[1], practice = false;
  const lr = ROOMRECT.L, s0 = toWorld(1, 17.0, 10.8);
  const START = { x: s0[0], z: s0[1], yaw: Math.PI / 2 };
  const GSTART = { x: (lr.x0 + lr.x1) / 2, z: (lr.z0 + lr.z1) / 2 };
  const P = { x: START.x, z: START.z, yaw: START.yaw, pitch: 0, eye: EYE, crouch: false, fl: true, hidden: null, step: 0, bob: 0, moving: false, run: false, inCell: -1, h: 0 };
  const G = { x: GSTART.x, z: GSTART.z, yaw: 0, state: 'patrol', path: [], pi: 0, wait: 1, notice: 0, lost: 0, last: null, anim: 0, stepT: 0, stuck: 0, stuckT: 0, hideWit: false, chk: 0, look: 0, stairFollow: 0, h: 0 };
  let items = [], lives = 3, got = [0, 0, 0, 0, 0, 0, 0, 0, 0], mode = 'menu', modeT = 0, noiseLvl = 0, tAll = 0, caughtN = 0, playT = 0, shake = 0, flash = 0, toasts = [], redPulse = 0, hbT = 0, wins = 0, stairFade = 0, stairPre = 0;
  try { wins = Number(localStorage.getItem('grannyWins')) || 0; } catch (e) {}
  const roomName = () => ROOMS[roomOfCell(Math.floor(P.x / C), Math.floor(P.z / C))].n;
  function resetGame() {
    DIFF = DIFFS[diffI]; lives = DIFF.lives; got = [0, 0, 0, 0, 0, 0, 0, 0, 0]; caughtN = 0; playT = 0; toasts = [];
    for (const d of DOORLIST) { d.open = 0; d.target = 0; d.locked = d.ch !== 'd'; }
    items = [1, 2, 3, 4, 5, 6, 7, 8].map(id => { const rc = KEYROOM[id][Math.random() * KEYROOM[id].length | 0], sl = SLOTS[rc], s = sl[Math.random() * sl.length | 0]; return { id, x: s[0], y: s[1], z: s[2], taken: false }; });
    respawn(); toast(practice ? 'Практика: бабки в доме нет, все двери открываются без ключей.' : 'Найди 8 ключей на трёх этажах и сбеги. Бабка слышит шаги!');
  }
  function respawn() {
    Object.assign(P, { x: START.x, z: START.z, yaw: START.yaw, pitch: 0, hidden: null, crouch: false, eye: EYE, h: 0 }); G.h = 0; CAR.seat = false; CAR.hoodT = 0; CAR.hood = 0; stairPre = 0;
    Object.assign(G, { x: GSTART.x, z: GSTART.z, state: 'patrol', path: [], pi: 0, wait: 2, notice: 0, lost: 0, last: null, hideWit: false, chk: 0, stairFollow: 0 });
    if (practice) { G.x = -100; G.z = -100; }
    for (const d of DOORLIST) if (d.start) { d.open = 1; d.target = 1; }
  }
  const toast = (s) => { toasts.push({ s, t: 4 }); if (toasts.length > 3) toasts.shift(); };

  // ---------- физика ----------
  function pushOut(p, r, x0, z0, x1, z1) {
    const qx = clamp(p.x, x0, x1), qz = clamp(p.z, z0, z1), dx = p.x - qx, dz = p.z - qz, d2 = dx * dx + dz * dz; if (d2 >= r * r) return;
    if (d2 > 1e-8) { const d = Math.sqrt(d2), k = (r - d) / d; p.x += dx * k; p.z += dz * k; }
    else { const l = p.x - x0, rr = x1 - p.x, t = p.z - z0, b = z1 - p.z, m = Math.min(l, rr, t, b); if (m === l) p.x = x0 - r; else if (m === rr) p.x = x1 + r; else if (m === t) p.z = z0 - r; else p.z = z1 + r; }
  }
  function resolve(p, r, fur) {
    for (let it = 0; it < 2; it++) {
      const cx = Math.floor(p.x / C), cz = Math.floor(p.z / C);
      for (let y = cz - 2; y <= cz + 2; y++) for (let x = cx - 2; x <= cx + 2; x++) if (solidCell(x, y)) pushOut(p, r, x * C, y * C, (x + 1) * C, (y + 1) * C);
      if (fur) for (const f of FUR) pushOut(p, r, f.x0, f.z0, f.x1, f.z1);
    }
  }
  function los(x0, z0, x1, z1) {
    const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / .1);
    for (let i = 1; i < n; i++) { const t = i / n; if (solidCell(Math.floor((x0 + (x1 - x0) * t) / C), Math.floor((z0 + (z1 - z0) * t) / C))) return false; }
    return true;
  }
  // ---------- шум ----------
  function makeNoise(x, z, r) {
    if (practice) return;
    noiseLvl = Math.max(noiseLvl, Math.min(1, r / 11));
    if (mode !== 'play' || G.state === 'chase' || G.state === 'checkHide') return;
    const d = Math.hypot(x - G.x, z - G.z), eff = (los(x, z, G.x, G.z) ? r : r * .6) * DIFF.hear;
    if (d < eff) { G.state = 'investigate'; G.target = [x, z]; G.path = null; G.wait = 0; }
  }
  // ---------- ИИ бабки ----------
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function gpass(x, y) { const ch = cellCh(x, y); if (ch === '#' || ch === 'E') return false; const d = doors[y * W + x]; return !(d && d.locked); }
  function bfs(sx, sy, tx, ty) {
    if (!gpass(tx, ty)) return null; const s0 = sy * W + sx, prev = new Int16Array(W * H).fill(-2), q = [s0]; prev[s0] = -1; let h = 0;
    while (h < q.length) {
      const cur = q[h++], cx = cur % W, cy = (cur / W) | 0; if (cx === tx && cy === ty) break;
      for (const [dx, dy] of DIRS) { const nx = cx + dx, ny = cy + dy; if (!gpass(nx, ny)) continue; const id = ny * W + nx; if (prev[id] !== -2) continue; const sa = STAIRAT[id], sc = STAIRAT[cur]; if (sa !== sc) { if (sa && !sa.entryS.has(cur)) continue; if (sc && !sc.entryS.has(id)) continue; } prev[id] = cur; q.push(id); }
      const lk = LINK[cur]; if (lk) { const id = lk[1] * W + lk[0]; if (prev[id] === -2) { prev[id] = cur; q.push(id); } }
    }
    const t = ty * W + tx; if (prev[t] === -2) return null; const path = []; let c = t; while (c !== -1 && c !== s0) { path.push([c % W, (c / W) | 0]); c = prev[c]; } return path.reverse();
  }
  const WAY = [];
  for (const ch in ROOMRECT) { const r = ROOMRECT[ch]; WAY.push([(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2]); }
  for (const c of CORR) WAY.push(c);
  function goTo(x, z) { G.path = bfs(Math.floor(G.x / C), Math.floor(G.z / C), Math.floor(x / C), Math.floor(z / C)); G.pi = 0; return !!G.path; }
  function moveG(tx, tz, sp, dt) {
    const dx = tx - G.x, dz = tz - G.z, d = Math.hypot(dx, dz); if (d < .01) return;
    const ux = dx / d, uz = dz / d, ax = G.x + ux * .95, az = G.z + uz * .95, dd = doors[Math.floor(az / C) * W + Math.floor(ax / C)];
    G.yaw += angDiff(Math.atan2(dx, dz), G.yaw) * Math.min(1, dt * 7);
    if (dd && dd.open < .55 && !dd.locked) { if (dd.target !== 1) { dd.target = 1; SFX.gdoor(); } return; }
    const st = Math.min(d, sp * dt), ox = G.x, oz = G.z; G.x += ux * st; G.z += uz * st; resolve(G, .3, false);
    G.anim += st * 2.4; G.stuckT += Math.hypot(G.x - ox, G.z - oz) < st * .3 ? dt : -G.stuckT;
    G.stepT -= dt; if (G.stepT <= 0) { G.stepT = sp > 2 ? .32 : .6; SFX.gstep(sp > 2 ? 1 : .6); }
  }
  function followPath(sp, dt) {
    if (!G.path || G.pi >= G.path.length) return true;
    const c = G.path[G.pi], lk = LINK[Math.floor(G.z / C) * W + Math.floor(G.x / C)];
    if (lk && lk[0] === c[0] && lk[1] === c[1]) { G.x = (c[0] + .5) * C; G.z = (c[1] + .5) * C; G.pi++; G.stuckT = 0; return G.pi >= G.path.length; }   // бабка поднялась / спустилась по лестнице
    const tx = (c[0] + .5) * C, tz = (c[1] + .5) * C; moveG(tx, tz, sp, dt);
    if (Math.hypot(tx - G.x, tz - G.z) < .35) G.pi++;
    return G.pi >= G.path.length;
  }
  function granSees() {
    if (P.hidden) return false; const dx = P.x - G.x, dz = P.z - G.z, d = Math.hypot(dx, dz);
    const mx = (P.crouch ? 6 : 10) * (P.fl ? 1.15 : 1) * DIFF.vis; if (d > mx) return false;
    if (d > 2.2 && Math.abs(angDiff(Math.atan2(dx, dz), G.yaw)) > 1.0 && G.state !== 'chase') return false;
    return los(G.x, G.z, P.x, P.z);
  }
  function updateGranny(dt) {
    const sees = granSees(), dist = Math.hypot(P.x - G.x, P.z - G.z); if (G.stairFollow > 0) G.stairFollow -= dt;
    if (sees) { G.last = [P.x, P.z]; G.lost = 0; if (G.state !== 'chase') { G.notice += dt; if (G.notice > .45) { G.state = 'chase'; G.hideWit = false; SFX.sting(); toast('Бабка заметила тебя!'); } } else G.notice = 0; }
    else { G.notice = Math.max(0, G.notice - dt); if (G.state === 'chase') { G.lost += dt; if (G.lost > (G.stairFollow > 0 ? 9 : 4.5)) { G.state = 'search'; G.path = null; G.wait = 0; } } }
    if (G.state === 'chase') {
      if (sees || G.lost < 1.2) { if (los(G.x, G.z, G.last[0], G.last[1])) moveG(G.last[0], G.last[1], 3.05 * DIFF.sp, dt); else { if (!G.path || G.pi >= G.path.length) goTo(G.last[0], G.last[1]); followPath(3.05 * DIFF.sp, dt); } }
      else { if (!G.path) goTo(G.last[0], G.last[1]); followPath(2.6 * DIFF.sp, dt); }
      if (sees && dist < .95 && mode === 'play') caught();
      if (!sees && P.hidden && G.lost > .5 && !G.hideWit) { G.state = 'search'; G.path = null; G.last = [P.x, P.z]; }
    } else if (G.state === 'checkHide') {
      const hs = P.hidden; if (hs) { if (Math.hypot(hs.x - G.x, hs.z - G.z) > 1.5) moveG(hs.ix, hs.iz, 2.2 * DIFF.sp, dt); else { G.chk += dt; G.yaw = Math.atan2(hs.x - G.x, hs.z - G.z); if (G.chk > 1.1 && mode === 'play') caught(); } } else { G.state = 'search'; }
    } else {
      if (G.wait > 0) { G.wait -= dt; G.look += dt; G.yaw += Math.sin(G.look * 1.5) * dt * .9; if (G.wait <= 0 && G.state !== 'patrol') { G.state = 'patrol'; } }
      else if (G.state === 'investigate' || G.state === 'search') {
        const tg = G.state === 'search' ? G.last : G.target; if (!tg) { G.state = 'patrol'; return; }
        if (!G.path) { if (!goTo(tg[0], tg[1])) { G.state = 'patrol'; return; } }
        if (followPath(1.8 * DIFF.sp, dt)) {
          G.path = null; G.wait = 2.5; G.look = 0;
          if (G.state === 'search' && P.hidden && Math.hypot(P.x - G.x, P.z - G.z) < 2.6 && Math.random() < .5) { G.state = 'checkHide'; G.chk = 0; }
          else if (G.state === 'search') { G.state = 'investigate'; G.target = null; G.wait = 2; }
        }
      } else {
        if (!G.path || G.pi >= G.path.length) {
          if (G.path && G.pi >= G.path.length) { G.wait = rnd(1.5, 3.5); G.look = 0; G.path = null; return; }
          let tries = 0, ok = false; while (tries++ < 8 && !ok) { const w = Math.random() < .35 ? WAY.reduce((b, c) => Math.hypot(c[0] - P.x, c[1] - P.z) < Math.hypot(b[0] - P.x, b[1] - P.z) ? c : b) : WAY[Math.random() * WAY.length | 0]; ok = goTo(w[0], w[1]); }
          if (!ok) G.wait = 2;
        }
        followPath(1.25 * DIFF.sp, dt);
      }
    }
    if (G.stuckT > 1.5) { G.stuckT = 0; G.path = null; if (G.state === 'chase') G.lost = 99; }
    // пока идёт — двери закрывает дом сам: бабка оставляет открытыми
  }
  function caught() {
    if (mode !== 'play') return; mode = 'caught'; modeT = 0; caughtN++; shake = 1; SFX.hit(); SFX.sting(); P.hidden = null; P.crouch = false;
  }
  // ---------- взаимодействие ----------
  function nearestTarget() {
    const ex = P.x, ey = P.eye + P.h, ez = P.z, fx = Math.sin(P.yaw) * Math.cos(P.pitch), fy = Math.sin(P.pitch), fz = Math.cos(P.yaw) * Math.cos(P.pitch);
    let best = null, bs = 1e9; const test = (x, y, z, rng, mind, obj) => { const dx = x - ex, dy = y - ey, dz = z - ez, d = Math.hypot(dx, dy, dz); if (d > rng) return; const dot = (dx * fx + dy * fy + dz * fz) / d; if (dot < mind && d > .8) return; const sc = d - dot * 2; if (sc < bs) { bs = sc; best = obj; } };
    if (P.hidden) return { t: 'exit' };
    if (CAR.seat) return { t: 'carexit' };
    for (const it of items) if (!it.taken) test(it.x, it.y, it.z, 2.3, .93, { t: 'item', it });
    for (const d of DOORLIST) test(d.cx, 1.1, d.cz, 2.9, .8, { t: 'door', d });
    for (const h of HIDES) test(h.x, 1.0, h.z, 2.6, .8, { t: 'hide', h });
    if (Math.abs(P.h) < .05) { test(CAR.cx - .2, 1.0, CAR.cz + .93, 2.3, .8, { t: 'carseat' }); test(CAR.cx - 2.1, .9, CAR.cz, 2.4, .8, { t: 'hood' }); }
    return best;
  }
  function useStair(st) {
        const chasing = G.state === 'chase' && Math.hypot(P.x - G.x, P.z - G.z) < 14;
    P.x = st.dx; P.z = st.dz; P.yaw = st.dyaw; P.pitch = 0; P.h = 0; stairFade = 1; stairPre = 0; SFX.creak(); makeNoise(P.x, P.z, 5);
    if (chasing) { G.last = [P.x, P.z]; G.lost = Math.max(G.lost, 1.3); G.stairFollow = 9; G.path = null; }
    toast(FLN[floorOf(P.z)] + ' — ' + roomName());
  }
  const inRect = (o, d, m) => o.x > d.x0 - m && o.x < d.x1 + m && o.z > d.z0 - m && o.z < d.z1 + m;
  const doorBlocked = d => inRect(P, d, .34) || (!practice && inRect(G, d, .34));
  function interact() {
    const t = nearestTarget(); if (!t || mode !== 'play') return;
    if (t.t === 'exit') { P.hidden = null; return; }
    if (t.t === 'carexit') { CAR.seat = false; P.x = CAR.cx - .2; P.z = CAR.cz + 1.32; P.yaw = Math.PI; P.pitch = 0; SFX.door(); return; }
    if (t.t === 'carseat') { CAR.seat = true; P.x = CAR.cx + SEAT.x; P.z = CAR.cz + SEAT.z; P.yaw = -Math.PI / 2; P.pitch = 0; P.crouch = false; SFX.door(); makeNoise(P.x, P.z, 5); toast('Ты за рулём «Волги». Бак пустой — с места не сдвинется.'); return; }
    if (t.t === 'hood') { CAR.hoodT = CAR.hoodT ? 0 : 1; SFX.creak(); makeNoise(CAR.cx - 1.9, CAR.cz, 7); return; }
    if (t.t === 'item') { t.it.taken = true; got[t.it.id] = 1; SFX.pick(); makeNoise(P.x, P.z, 2); toast('Взял: ' + KEYS[t.it.id].n); return; }
    if (t.t === 'hide') { P.hidden = t.h; P.yaw = Math.atan2(t.h.fx, t.h.fz) + 0; P.pitch = 0; SFX.door(); if (G.state === 'chase' && Math.hypot(P.x - G.x, P.z - G.z) < 9 && los(G.x, G.z, P.x, P.z)) { G.hideWit = true; G.state = 'checkHide'; G.chk = 0; } P.x = t.h.x; P.z = t.h.z; return; }
    if (t.t === 'door') {
      const d = t.d;
      if (d.locked) { if (practice || got[d.key] === 1) { d.locked = false; if (!practice) got[d.key] = 2; d.target = 1; SFX.lock(); SFX.door(); makeNoise(d.cx, d.cz, 5); toast('Открыто!'); } else { SFX.lock(); makeNoise(d.cx, d.cz, 3); toast(d.ch === 'E' ? 'Входная дверь заперта. Нужен золотой ключ' : 'Заперто. Нужен ' + KEYS[d.key].n.toLowerCase()); } return; }
      if (d.target === 1) { if (doorBlocked(d)) { toast('Что-то мешает закрыть дверь'); return; } d.target = 0; } else d.target = 1;
      SFX.door(); makeNoise(d.cx, d.cz, 6);
    }
  }
  function prompt() {
    const t = nearestTarget(); if (!t) return ''; if (t.t === 'exit') return 'Выйти из шкафа'; if (t.t === 'carexit') return 'Выйти из машины'; if (t.t === 'carseat') return 'Сесть за руль'; if (t.t === 'hood') return CAR.hoodT ? 'Закрыть капот' : 'Открыть капот';
    if (t.t === 'item') return 'Взять: ' + KEYS[t.it.id].n; if (t.t === 'hide') return 'Спрятаться';
    const d = t.d; if (d.locked) return (practice || got[d.key] === 1) ? 'Отпереть дверь' : 'Заперто'; return d.target === 1 ? 'Закрыть дверь' : 'Открыть дверь';
  }

  // ---------- ввод ----------
  const keys = {}; const lookT = { id: -1, x: 0, y: 0 };
  let lockFail = false, dragging = false, btnDown = {}, hudBtns = [], mouseLook = [0, 0];
  // размер сенсорных кнопок (настраивается в «Настройки», хранится в браузере)
  let btnScale = 1, setOpen = false, gfxOpen = false, sliderId = null, fwLatch = false, lastFw = 0, ctrlMode = 'joy';
  const joy = { id: -1, ox: 0, oy: 0, x: 0, y: 0 }, joyDir = { fw: 0, bk: 0, sl: 0, sr: 0, run: 0 };   // джойстик работает как кнопки: вперёд / назад / влево / вправо
  try { const cm = localStorage.getItem('grannyCtrl'); if (cm === 'pad' || cm === 'joy') ctrlMode = cm; } catch (e) {}
  const joyR = () => 1.5 * Math.max(34, Math.min(hc.clientWidth, hc.clientHeight) * .125) * btnScale;
  function joyReset() { joyDir.fw = joyDir.bk = joyDir.sl = joyDir.sr = joyDir.run = 0; }
  function setCtrl(m) { ctrlMode = m; joy.id = -1; joyReset(); try { localStorage.setItem('grannyCtrl', m); } catch (e) {} }
  function joyUpdate() {
    const dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy), R = joyR(); joyReset(); if (d < R * .3) return;
    const nx = dx / d, ny = dy / d; joyDir.sl = nx < -.38 ? 1 : 0; joyDir.sr = nx > .38 ? 1 : 0; joyDir.fw = ny < -.38 ? 1 : 0; joyDir.bk = ny > .38 ? 1 : 0; joyDir.run = d > R * 1.15 ? 1 : 0;
  }
  try { btnScale = clamp(parseFloat(localStorage.getItem('grannyBtnScale')) || 1, .6, 1.6); } catch (e) {}
  function setScale(v) { btnScale = Math.round(clamp(v, .6, 1.6) * 20) / 20; try { localStorage.setItem('grannyBtnScale', String(btnScale)); } catch (e) {} }
  function setSlider(x) { const b = hudBtns.find(q => q.id === 'slider'); if (b) setScale(.6 + clamp((x - (b.x + 12)) / (b.w - 24), 0, 1)); }
  const isLocked = () => document.pointerLockElement === hc;
  function startPlay(pr) { practice = !!pr; audioInit(); setOpen = false; resetGame(); mode = 'play'; modeT = 0; lockMouse(); }
  function lockMouse() { if (isTouch || lockFail) return; try { const r = hc.requestPointerLock(); if (r && r.catch) r.catch(() => { lockFail = true; }); } catch (e) { lockFail = true; } }
  const kd = e => {
    if (!wrap.isConnected) return; keys[e.code] = true;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    if (mode === 'menu' && (e.code === 'Enter' || e.code === 'Space')) startPlay();
    else if ((mode === 'over' || mode === 'win') && modeT > 1 && (e.code === 'Enter' || e.code === 'Space')) { mode = 'menu'; modeT = 0; }
    else if (mode === 'play') { if (e.code === 'KeyE') interact(); else if (e.code === 'KeyF') P.fl = !P.fl; else if (e.code === 'KeyC') P.crouch = !P.crouch; }
  };
  const ku = e => { keys[e.code] = false; };
  const mm = e => { if (mode !== 'play') return; if (isLocked() || dragging) { P.yaw -= e.movementX * .0023; P.pitch = clamp(P.pitch - e.movementY * .0023, -1.2, 1.2); } };
  document.addEventListener('keydown', kd); document.addEventListener('keyup', ku); document.addEventListener('mousemove', mm);
  const plc = () => { if (!isLocked() && mode === 'play' && !isTouch && !lockFail) { mode = 'pause'; } };
  document.addEventListener('pointerlockchange', plc); document.addEventListener('pointerlockerror', () => { lockFail = true; if (mode === 'pause') mode = 'play'; });
  function hitBtn(x, y) { for (const b of hudBtns) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b; return null; }
  const TEXS = [128, 256, 512, 1024], TEXN = { 128: 'Низкие', 256: 'Средние', 512: 'Высокие', 1024: 'Ультра' }, ANIS = [1, 2, 4, 8, 16], BUMPN = ['Выкл', 'Средний', 'Сильный'];
  function gfxSync() { const keys = ['scale', 'tex', 'aniso', 'bump', 'spec', 'grain']; GFX.preset = 'custom'; for (const p in GFX_PRE) if (keys.every(k => GFX[k] === GFX_PRE[p][k])) GFX.preset = p; applyGfx(); }
  function gfxAct(id) {
    const st = (arr, v, d) => arr[Math.max(0, Math.min(arr.length - 1, arr.indexOf(v) + d))];
    if (id.startsWith('p_')) { const p = id.slice(2); GFX.preset = p; Object.assign(GFX, GFX_PRE[p]); applyGfx(); return; }
    const d = id.endsWith('+') ? 1 : -1, k = id.slice(0, -1);
    if (k === 'scale') GFX.scale = Math.round(Math.max(.5, Math.min(1.5, GFX.scale + d * .1)) * 10) / 10;
    else if (k === 'tex') GFX.tex = st(TEXS, GFX.tex, d); else if (k === 'ani') GFX.aniso = st(ANIS, GFX.aniso, d);
    else if (k === 'bump') GFX.bump = Math.max(0, Math.min(2, GFX.bump + d)); else if (k === 'spec') GFX.spec = GFX.spec ? 0 : 1; else if (k === 'grain') GFX.grain = GFX.grain ? 0 : 1;
    else if (k === 'br') GFX.bright = Math.round(Math.max(.7, Math.min(1.6, GFX.bright + d * .1)) * 10) / 10;
    else if (k === 'fov') GFX.fov = Math.max(60, Math.min(100, GFX.fov + d * 5));
    gfxSync();
  }
  function btnAct(b) {
    if (b.id === 'play') startPlay(false); else if (b.id === 'prac') startPlay(true); else if (b.id.startsWith('d')) { diffI = +b.id.slice(1); }
    else if (b.id === 'again') { mode = 'menu'; modeT = 0; } else if (b.id === 'resume') { mode = 'play'; lockMouse(); }
    else if (b.id === 'E') interact(); else if (b.id === 'crouch') P.crouch = !P.crouch; else if (b.id === 'fl') P.fl = !P.fl;
    else if (b.id === 'cjoy') setCtrl('joy'); else if (b.id === 'cpad') setCtrl('pad'); else if (b.id === 'set') setOpen = true; else if (b.id === 'setok') setOpen = false; else if (b.id === 'gfx') gfxOpen = true; else if (b.id === 'gfxok') gfxOpen = false; else if (b.id.startsWith('g_')) gfxAct(b.id.slice(2)); else if (b.id === 'minus') setScale(btnScale - .1); else if (b.id === 'plus') setScale(btnScale + .1); else if (b.id === 'pausebtn') mode = 'pause';
  }
  const pt = e => { const r = hc.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  // общая логика нажатий: мышь идёт через pointer-события, пальцы — через touch-события
  // (Safari на iPhone отменяет pointer-события при движении пальца, из-за этого джойстик «отваливался»)
  function inDown(id, x, y, mouse) {
    audioInit();
    const b = hitBtn(x, y);
    if (b) {
      if (b.id === 'slider') { sliderId = id; setSlider(x); return; }
      if (b.hold) { btnDown[id] = b.id; if (b.id === 'fw') { const t = performance.now(); fwLatch = t - lastFw < 330; lastFw = t; } }   // двойное нажатие «вперёд» = бег
      btnAct(b); return;
    }
    if (mode === 'pause' && !setOpen && !gfxOpen) { mode = 'play'; lockMouse(); return; }
    if (mode !== 'play') return;
    if (mouse) { if (!isLocked() && !lockFail) lockMouse(); dragging = true; return; }
    if (ctrlMode === 'joy' && joy.id < 0 && x < hc.clientWidth * .42 && y > hc.clientHeight * .3) { joy.id = id; joy.ox = joy.x = x; joy.oy = joy.y = y; joyReset(); return; }
    if (lookT.id < 0) { lookT.id = id; lookT.x = x; lookT.y = y; }
  }
  function inMove(id, x, y) {
    if (id === sliderId) { setSlider(x); return; }
    if (id === joy.id) { joy.x = x; joy.y = y; joyUpdate(); return; }
    if (id in btnDown) { const b = hitBtn(x, y); if (b && b.hold) btnDown[id] = b.id; else delete btnDown[id]; return; }   // палец скользит по крестовине
    if (id === lookT.id && mode === 'play') { P.yaw -= (x - lookT.x) * .0055; P.pitch = clamp(P.pitch - (y - lookT.y) * .0045, -1.2, 1.2); lookT.x = x; lookT.y = y; }
  }
  function inUp(id) { dragging = false; if (id === sliderId) sliderId = null; if (id === joy.id) { joy.id = -1; joyReset(); } if (id === lookT.id) lookT.id = -1; delete btnDown[id]; }
  // мышь
  hc.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; const [x, y] = pt(e); try { hc.setPointerCapture(e.pointerId); } catch (_) {} inDown('m', x, y, true); });
  hc.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') inUp('m'); });
  hc.addEventListener('pointercancel', e => { if (e.pointerType === 'mouse') inUp('m'); });
  // пальцы (Android и iPhone)
  const tId = t => t.identifier;   // числовой id: джойстик проверяет id >= 0
  const each = (list, f) => { for (let i = 0; i < list.length; i++) f(list[i]); };   // TouchList в Safari не итерируется через for..of
  const ts = e => { e.preventDefault(); each(e.changedTouches, t => { const [x, y] = pt(t); inDown(tId(t), x, y, false); }); };
  const tm = e => { e.preventDefault(); each(e.changedTouches, t => { const [x, y] = pt(t); inMove(tId(t), x, y); }); };
  const te = e => { e.preventDefault(); each(e.changedTouches, t => inUp(tId(t))); audioInit(); };   // iOS разрешает звук только после отпускания пальца
  const NP = { passive: false };
  wrap.addEventListener('touchstart', ts, NP); wrap.addEventListener('touchmove', tm, NP); wrap.addEventListener('touchend', te, NP); wrap.addEventListener('touchcancel', te, NP);
  const noGesture = e => e.preventDefault();
  wrap.addEventListener('gesturestart', noGesture); wrap.addEventListener('gesturechange', noGesture);
  hc.addEventListener('contextmenu', e => e.preventDefault());

  // ---------- обновление ----------
  function updatePlay(dt) {
    playT += dt;
    // движение
    let mx = 0, mz = 0; const k = keys;
    if (k.KeyW || k.ArrowUp) mz += 1; if (k.KeyS || k.ArrowDown) mz -= 1; if (k.KeyA) mx -= 1; if (k.KeyD) mx += 1;
    if (k.ArrowLeft) P.yaw += 1.9 * dt; if (k.ArrowRight) P.yaw -= 1.9 * dt;
    let run = !!(k.ShiftLeft || k.ShiftRight);
    const hd = Object.values(btnDown), fwH = hd.includes('fw'); if (fwH) mz += 1; if (hd.includes('bk')) mz -= 1; if (hd.includes('sl')) mx -= 1; if (hd.includes('sr')) mx += 1; if (!fwH) fwLatch = false; if (fwLatch) run = true;
    if (ctrlMode === 'joy') { if (joyDir.fw) mz += 1; if (joyDir.bk) mz -= 1; if (joyDir.sl) mx -= 1; if (joyDir.sr) mx += 1; if (joyDir.run) run = true; }
    const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; }
    if (CAR.seat) { mx = mz = 0; const bs = -Math.PI / 2; P.yaw = bs + clamp(angDiff(P.yaw, bs), -2.0, 2.0); P.x = CAR.cx + SEAT.x; P.z = CAR.cz + SEAT.z; }
    if (P.hidden) { mx = mz = 0; const h = P.hidden, base = Math.atan2(h.fx, h.fz); P.yaw = base + clamp(angDiff(P.yaw, base), -.7, .7); }
    P.moving = l > .05; P.run = run && !P.crouch && P.moving;
    const onSt = stairAt(P.x, P.z), sp = (P.crouch ? 1.3 : P.run ? 4.0 : 2.4) * (onSt ? .8 : 1), fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), rx = -fz, rz = fx;
    if (P.moving) {
      P.x += (fx * mz + rx * mx) * sp * dt; P.z += (fz * mz + rz * mx) * sp * dt; resolve(P, .3, true);
      P.step += sp * dt; P.bob += sp * dt * 2.2;
      const sl = P.run ? 1.25 : 1.0; if (!P.crouch && P.step > sl) { P.step = 0; SFX.step(P.run ? 1 : .55); makeNoise(P.x, P.z, P.run ? 9 : 3.2); } else if (P.crouch && P.step > 1.0) { P.step = 0; SFX.step(.2); }
      const c = Math.floor(P.z / C) * W + Math.floor(P.x / C);
      if (c !== P.inCell) { P.inCell = c; if (creaky[c] && !P.crouch) { SFX.creak(); makeNoise(P.x, P.z, 11); toast('Скрип половицы!'); } }
    }
    { const st = P.hidden || CAR.seat ? null : stairAt(P.x, P.z); stairPre = 0;
      if (st) { const p = stairP(st, P.x, P.z), th = stairH(st, P.x, P.z); P.h += (th - P.h) * Math.min(1, dt * 12); stairPre = clamp((p - .68) / .18, 0, 1) * .98; if (p >= .87) useStair(st); }
      else P.h += (0 - P.h) * Math.min(1, dt * 10); if (Math.abs(P.h) < .002) P.h = 0;
      const gs = stairAt(G.x, G.z); G.h += ((gs ? stairH(gs, G.x, G.z) : 0) - G.h) * Math.min(1, dt * 10); }
    P.eye += ((CAR.seat ? SEAT.y : P.hidden ? 1.3 : P.crouch ? EYEC : EYE) - P.eye) * Math.min(1, dt * 9);
    noiseLvl = Math.max(0, noiseLvl - dt * .8);
    if (!practice) updateGranny(dt);
    // победа
    const e = doors[EXIT.y * W + EXIT.x]; if (e && e.open > .9 && P.x > e.x0 && P.x < e.x1 && P.z > e.z1 - .6 && P.z < e.z1 + .5) { mode = 'win'; modeT = 0; SFX.win(); if (!practice) { wins++; try { localStorage.setItem('grannyWins', String(wins)); } catch (_) {} } }
    // звук бабки
    const gd = Math.hypot(P.x - G.x, P.z - G.z); redPulse += dt * (G.state === 'chase' ? 6 : 2);
    const near = G.state === 'chase' ? 1 : clamp(1 - gd / 14, 0, 1); hbT -= dt;
    if (near > .15 && hbT <= 0) { SFX.heart(near); hbT = .95 - near * .45; }
    lullaby(dt, G.state === 'chase' ? 0 : clamp(1 - gd / 25, 0, 1) * 1.2);
  }
  function updateDoors(dt) {
    for (const d of DOORLIST) { if (d.open !== d.target) { const s = dt * 1.8; if (d.target > d.open) d.open = Math.min(d.target, d.open + s); else { let v = Math.max(d.target, d.open - s); if (v < .6 && doorBlocked(d)) { if (d.open >= .6) v = d.open; else { d.target = 1; v = d.open; } } d.open = v; } } }
    CAR.hood += (CAR.hoodT - CAR.hood) * Math.min(1, dt * 2.5);
  }
  function update(dt) {
    tAll += dt; modeT += dt; updateDoors(dt); for (const t of toasts) t.t -= dt; toasts = toasts.filter(t => t.t > 0);
    shake = Math.max(0, shake - dt * 1.4); flash = Math.max(0, flash - dt); stairFade = Math.max(0, stairFade - dt * 2.2);
    if (mode === 'play') updatePlay(dt);
    else if (mode === 'caught') {
      const dx = P.x - G.x, dz = P.z - G.z, d = Math.hypot(dx, dz) || 1;
      G.yaw = Math.atan2(dx, dz);
      if (d > 1.45) { const st = Math.min(d - 1.45, 3 * dt); G.x += dx / d * st; G.z += dz / d * st; } else if (d < 1.2) { const st = (1.2 - d) * Math.min(1, dt * 6); G.x -= dx / d * st; G.z -= dz / d * st; }
      P.yaw += angDiff(Math.atan2(G.x - P.x, G.z - P.z), P.yaw) * Math.min(1, dt * 8);
      const eyeY = P.eye - Math.min(.5, modeT) * .9, dd = Math.max(.5, Math.hypot(G.x - P.x, G.z - P.z) - .3);
      P.pitch += (Math.atan2(1.52 - eyeY, dd) - P.pitch) * Math.min(1, dt * 6);
      G.anim += dt * 10; shake = Math.max(shake, .45);
      if (modeT > 2.9) { if (lives - 1 <= 0) { lives = 0; mode = 'over'; modeT = 0; } else { lives--; respawn(); mode = 'play'; modeT = 0; toast('Ты очнулся в ванной... Осталось жизней: ' + lives); } }
    } else if (mode === 'menu') { P.yaw = Math.PI / 2 + Math.sin(tAll * .3) * .35; P.x = 14; P.z = 14.4; P.pitch = -.04; P.eye = 1.5; G.x = 34; G.z = 14.4; G.yaw = -Math.PI / 2; }
    // бабка анимируется в 3D всегда
  }

  // ---------- рендер ----------
  function viewSize() {
    const cw = Math.max(2, wrap.clientWidth), ch = Math.max(2, wrap.clientHeight), dpr = Math.min(window.devicePixelRatio || 1, 2);
    let sc = GFX.scale; if (cw * ch * sc * sc > 3.6e6) sc = Math.sqrt(3.6e6 / (cw * ch)); const gw = Math.round(cw * sc), gh = Math.round(ch * sc); if (gc.width !== gw || gc.height !== gh) { gc.width = gw; gc.height = gh; }
    const hw = Math.round(cw * dpr), hh = Math.round(ch * dpr); if (hc.width !== hw || hc.height !== hh) { hc.width = hw; hc.height = hh; }
    return [cw, ch, dpr];
  }
  function drawGranny(a) {
    const run = G.state === 'chase' || mode === 'caught', sw = Math.sin(G.anim), lunge = mode === 'caught' ? Math.sin(modeT * 10) * .5 : 0;
    let M = M4.mul(M4.T(G.x, Math.abs(sw) * .03 + G.h, G.z), M4.RY(G.yaw)); const col = (r, g, b) => [r, g, b];
    const part = (M2, cx, cy, cz, sx, sy, sz, c, e) => pushBox(a, M2, cx, cy, cz, sx, sy, sz, c, e || 0, 1);
    const lean = run ? .3 : .12; const upM = M4.mul(M, M4.mul(M4.T(0, .78, 0), M4.RX(lean)));
    const skin = col(.8, .62, .52), dress = col(.28, .2, .32), apron = col(.8, .78, .7), hair = col(.82, .82, .85);
    part(M4.mul(M, M4.mul(M4.T(-.12, .78, 0), M4.RX(sw * (run ? .8 : .45)))), 0, -.38, 0, .15, .78, .17, col(.35, .3, .3));
    part(M4.mul(M, M4.mul(M4.T(.12, .78, 0), M4.RX(-sw * (run ? .8 : .45)))), 0, -.38, 0, .15, .78, .17, col(.35, .3, .3));
    part(M, 0, .62, 0, .62, .5, .42, dress); part(upM, 0, .33, 0, .46, .66, .28, dress); part(upM, 0, .3, .15, .34, .55, .03, apron);
    const hd = M4.mul(upM, M4.T(0, .8, .04)), hs = mode === 'caught' ? 1.25 : 1.1, skD = col(.62, .45, .38), pale = col(.93, .9, .8);
    const hp = (cx, cy, cz, sx, sy, sz, c, e) => part(hd, cx * hs, cy * hs, cz * hs, sx * hs, sy * hs, sz * hs, c, e);
    const hr = (cx, cy, cz, sx, sy, sz, c, rz, e) => part(M4.mul(hd, M4.mul(M4.T(cx * hs, cy * hs, cz * hs), M4.RZ(rz))), 0, 0, 0, sx * hs, sy * hs, sz * hs, c, e);
    hp(0, 0, 0, .3, .34, .3, skin); hp(0, .19, -.02, .33, .12, .32, hair); hp(0, .2, -.2, .17, .17, .17, hair);
    hp(-.16, 0, 0, .03, .1, .08, skin); hp(.16, 0, 0, .03, .1, .08, skin);
    hp(-.085, -.05, .152, .07, .08, .012, skD); hp(.085, -.05, .152, .07, .08, .012, skD);
    for (let i = 0; i < 3; i++) hp(0, .11 + i * .03, .152, .2 - i * .03, .006, .004, skD);
    hr(-.075, .085, .158, .11, .02, .02, hair, -.4); hr(.075, .085, .158, .11, .02, .02, hair, .4);
    hp(-.075, .04, .153, .08, .055, .012, pale); hp(.075, .04, .153, .08, .055, .012, pale);
    const ec = run ? [1, .1, .1] : [.05, .04, .04];
    hp(-.075, .04, .162, .038, .04, .012, ec, run ? 1 : 0); hp(.075, .04, .162, .038, .04, .012, ec, run ? 1 : 0);
    hp(0, -.015, .18, .05, .11, .06, skD); hp(0, -.065, .2, .06, .04, .04, skD);
    hp(0, -.115, .156, .15, run ? .07 : .035, .02, col(.12, .02, .02));
    for (let i = -2; i <= 2; i++) { hp(i * .028, -.1, .167, .022, .026, .01, pale); if (run) hp(i * .028, -.135, .167, .022, .024, .01, pale); }
    hp(0, -.175, .13, .1, .05, .06, skin);
    const sA = run ? -1.5 + lunge : sw * .4, sB = run ? -1.7 - lunge : -.8 - sw * .2;
    const arm = (side, ang, bat) => { const am = M4.mul(upM, M4.mul(M4.T(side * .3, .58, 0), M4.RX(ang))); part(am, 0, -.27, 0, .12, .56, .12, col(.32, .22, .34)); part(am, 0, -.58, 0, .1, .1, .1, skin);
      if (bat) { const bm = M4.mul(am, M4.mul(M4.T(0, -.58, 0), M4.RX(-1.1 + (run ? Math.sin(tAll * 9) * .6 : 0)))); part(bm, 0, .22, .06, .09, .7, .09, col(.5, .35, .2)); part(bm, .05, .42, .06, .03, .03, .03, col(.2, .2, .2)); } };
    arm(-1, sA, false); arm(1, sB, true);
  }
  function drawItems(dy, dg, cam) {
    for (const it of items) if (!it.taken) {
      const K = KEYS[it.id], c = K.c, bob = Math.sin(tAll * 2 + it.id) * .03, M = M4.mul(M4.T(it.x, it.y + .16 + bob, it.z), M4.RY(tAll * 1.5));
      pushBox(dy, M, -.09, 0, 0, .12, .012, .012, c, 1, 1); pushBox(dy, M, -.15, 0, 0, .012, .012, .1, c, 1, 1);
      pushBox(dy, M, -.03, 0, 0, .012, .012, .1, c, 1, 1); pushBox(dy, M, -.09, 0, .05, .12, .012, .012, c, 1, 1); pushBox(dy, M, -.09, 0, -.05, .12, .012, .012, c, 1, 1);
      pushBox(dy, M, .1, 0, 0, .26, .03, .03, c, 1, 1); pushBox(dy, M, .2, 0, .03, .03, .03, .06, c, 1, 1); pushBox(dy, M, .14, 0, .03, .03, .03, .05, c, 1, 1);
      const gx = it.x, gy = it.y + .16 + bob, gz = it.z, s = .55 + Math.sin(tAll * 3 + it.id) * .08, r = cam.r, u = cam.u;
      const p = (a, b) => [gx + r[0] * a * s + u[0] * b * s, gy + r[1] * a * s + u[1] * b * s, gz + r[2] * a * s + u[2] * b * s];
      quadV(dg, p(-1, -1), p(1, -1), p(1, 1), p(-1, 1), [0, 0, 1], 0, 0, 1, 1, c, .55);
    }
  }
  function drawDoorsDyn(dy) {
    for (const d of DOORLIST) {
      const len = (d.spanX ? d.x1 - d.x0 : d.z1 - d.z0) - .06, base = d.spanX ? 0 : -Math.PI / 2, ang = base + d.open * 1.9;
      const hx2 = d.spanX ? d.x0 + .03 : d.cx, hz2 = d.spanX ? d.cz : d.z0 + .03;
      const M = M4.mul(M4.T(hx2, 0, hz2), M4.RY(ang)); pushBox(dy.door, M, len / 2, 1.1, 0, len, 2.2, .05, d.ch === 'E' ? [.9, .9, .95] : [1, 1, 1], 0, .7);
      pushBox(dy.white, M, len - .12, 1.05, .04, .06, .06, .06, [.9, .75, .3], .3, 1); pushBox(dy.white, M, len - .12, 1.05, -.04, .06, .06, .06, [.9, .75, .3], .3, 1);
      if (d.locked) { const c = KEYS[d.key].c; pushBox(dy.white, M, len - .25, 1.3, .035, .14, .14, .03, c, .8, 1); pushBox(dy.white, M, len - .25, 1.3, -.035, .14, .14, .03, c, .8, 1); }
    }
  }
  function frame3D(cw, ch) {
    gl.viewport(0, 0, gc.width, gc.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(prog);
    const sx = shake ? (Math.random() - .5) * .05 * shake : 0, bob = P.moving && !P.hidden && !CAR.seat ? Math.sin(P.bob) * (P.run ? .045 : .025) : 0;
    const ex = P.x + sx, ey = P.eye + P.h + bob + (mode === 'caught' ? -Math.min(.5, modeT) * .9 : 0), ez = P.z;
    const pit = P.pitch, fx = Math.sin(P.yaw) * Math.cos(pit), fy = Math.sin(pit), fz = Math.cos(P.yaw) * Math.cos(pit);
    const VP = M4.mul(M4.persp(GFX.fov * Math.PI / 180, gc.width / gc.height, .05, 70), M4.look([ex, ey, ez], [ex + fx, ey + fy, ez + fz], [0, 1, 0]));
    gl.uniformMatrix4fv(U.uVP, false, new Float32Array(VP)); gl.uniform3f(U.uCam, ex, ey, ez); gl.uniform3f(U.uFwd, fx, fy, fz); gl.uniform1f(U.uFl, (P.fl && mode !== 'caught') ? 1 : 0);
    gl.uniform1f(U.uBump, hasD ? [0, .004, .0075][GFX.bump] : 0); gl.uniform1f(U.uSpec, GFX.spec ? 1 : 0); gl.uniform1f(U.uBright, GFX.bright); gl.uniform1f(U.uAmb, .16); gl.uniform1i(U.uTex, 0); gl.uniform3f(U.uFog, .01, .01, .015); gl.uniform1f(U.uMode, 0);
    const ls = (mode === 'caught' ? DL.concat([{ x: ex + fx * .3, y: ey + .25, z: ez + fz * .3, I: .6, ph: 0, f: 0 }]) : DL).map(l => { const d = Math.hypot(l.x - ex, l.z - ez); let I = l.I; const fl = l.f ? (Math.sin(tAll * 23 + l.ph) > .6 ? .2 : 1) * (.7 + .3 * Math.sin(tAll * 7 + l.ph)) : 1; return { l, d, I: I * fl * .9 }; }).sort((a, b) => a.d - b.d).slice(0, 8);
    const la = new Float32Array(32); ls.forEach((o, i) => { la[i * 4] = o.l.x; la[i * 4 + 1] = o.l.y; la[i * 4 + 2] = o.l.z; la[i * 4 + 3] = o.I; }); gl.uniform4fv(U.uL, la);
    gl.disable(gl.BLEND); drawStatic(); drawCar(false);
    const dy = { white: [], door: [] }, dg = []; drawDoorsDyn(dy);
    const rgt = [-fz, 0, fx], rl = Math.hypot(rgt[0], rgt[2]) || 1; const r = [rgt[0] / rl, 0, rgt[2] / rl];
    const cam = { r, u: [0, 1, 0] };
    const gm = G.x, gz2 = G.z; if (!practice) drawGranny(dy.white);
    drawItems(dy.white, dg, cam);
    drawDyn(dy.white, 'white'); drawDyn(dy.door, 'door');
    drawCar(true);
    // свечение ламп и предметов
    for (const l of DL) if (l.y > 2) { const s = .8, p = (a, b) => [l.x + r[0] * a * s, l.y + .1 + b * s, l.z + r[2] * a * s]; quadV(dg, p(-1, -1), p(1, -1), p(1, 1), p(-1, 1), [0, 0, 1], 0, 0, 1, 1, [1, .85, .55], .35 * (l.f ? .5 : 1)); }
    if (dg.length) { gl.uniform1f(U.uMode, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.depthMask(false); drawDyn(dg, 'glow'); gl.depthMask(true); gl.disable(gl.BLEND); gl.uniform1f(U.uMode, 0); }
    // звук: слушатель
    if (AC && gPan) {
      const L = AC.listener; try { if (L.positionX) { L.positionX.value = ex; L.positionY.value = ey; L.positionZ.value = ez; L.forwardX.value = fx; L.forwardY.value = 0; L.forwardZ.value = fz; L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0; } else { L.setPosition(ex, ey, ez); L.setOrientation(fx, 0, fz, 0, 1, 0); } } catch (e) {}
      try { if (gPan.positionX) { gPan.positionX.value = G.x; gPan.positionY.value = 1.4; gPan.positionZ.value = G.z; } else gPan.setPosition(G.x, 1.4, G.z); } catch (e) {}
    }
  }
  // ---------- HUD ----------
  const vig = (() => { const c = document.createElement('canvas'); c.width = c.height = 2; return c; })();
  function T(s, x, y, size, col, al, wt, sh) { hx.font = (wt || 'bold') + ' ' + size + 'px Arial,sans-serif'; hx.textAlign = al || 'center'; hx.textBaseline = 'middle'; if (sh) { hx.fillStyle = 'rgba(0,0,0,.8)'; hx.fillText(s, x + 1.5, y + 1.5); } hx.fillStyle = col || '#fff'; hx.fillText(s, x, y); }
  function rr(x, y, w, h, r) { hx.beginPath(); hx.moveTo(x + r, y); hx.arcTo(x + w, y, x + w, y + h, r); hx.arcTo(x + w, y + h, x, y + h, r); hx.arcTo(x, y + h, x, y, r); hx.arcTo(x, y, x + w, y, r); hx.closePath(); }
  function button(id, label, x, y, w, h, col, size, o) { o = o || {}; hudBtns.push({ id, x, y, w, h, hold: o.hold }); rr(x, y, w, h, Math.min(14, h / 3)); hx.fillStyle = o.sel ? col : 'rgba(20,20,30,.78)'; hx.fill(); hx.lineWidth = 2; hx.strokeStyle = col; hx.stroke(); T(label, x + w / 2, y + h / 2 + 1, size, o.sel ? '#111' : '#fff'); }
  function drawControls(cw, ch, s, reg) {
    const n0 = hudBtns.length, bu = Math.max(34, Math.min(cw, ch) * .125) * btnScale, g = Math.max(2, bu * .06), x0 = 12 + 6 * s, yb = ch - 58 * s - 6, held = Object.values(btnDown);
    const pad = (id, gx, gy, kind) => {
      const x = x0 + gx * bu + g / 2, y = yb - 3 * bu + gy * bu + g / 2, w = bu - g, on = kind === 'c' ? P.crouch : held.includes(id);
      hudBtns.push({ id, x, y, w, h: w, hold: kind !== 'c' });
      rr(x, y, w, w, w * .16); hx.fillStyle = on ? 'rgba(150,220,150,.82)' : 'rgba(30,45,30,.62)'; hx.fill(); hx.lineWidth = 2; hx.strokeStyle = on ? '#e8ffe8' : 'rgba(210,230,210,.55)'; hx.stroke();
      const mx = x + w / 2, my = y + w / 2, a = w * .22; hx.fillStyle = on ? '#10200f' : 'rgba(235,245,235,.92)'; hx.beginPath();
      if (kind === 'u') { hx.moveTo(mx, my - a); hx.lineTo(mx + a, my + a * .7); hx.lineTo(mx - a, my + a * .7); }
      else if (kind === 'd') { hx.moveTo(mx, my + a); hx.lineTo(mx + a, my - a * .7); hx.lineTo(mx - a, my - a * .7); }
      else if (kind === 'l') { hx.moveTo(mx - a, my); hx.lineTo(mx + a * .7, my - a); hx.lineTo(mx + a * .7, my + a); }
      else if (kind === 'r') { hx.moveTo(mx + a, my); hx.lineTo(mx - a * .7, my - a); hx.lineTo(mx - a * .7, my + a); }
      else { hx.moveTo(mx - a, my - a * .7); hx.lineTo(mx + a, my - a * .7); hx.lineTo(mx, my + a * .35); hx.closePath(); hx.fill(); hx.fillRect(mx - a, my + a * .65, a * 2, a * .3); hx.beginPath(); }
      hx.closePath(); hx.fill();
    };
    if (ctrlMode === 'pad') { pad('fw', 1, 0, 'u'); pad('sl', 0, 1, 'l'); pad('crouch', 1, 1, 'c'); pad('sr', 2, 1, 'r'); pad('bk', 1, 2, 'd'); }
    else {
      const R = bu * 1.5, act = joy.id >= 0, jx = act ? joy.ox : x0 + R + 4, jy = act ? joy.oy : yb - R; let kx = jx, ky = jy;
      if (act) { const dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy) || 1, m = Math.min(d, R); kx = jx + dx / d * m; ky = jy + dy / d * m; }
      hx.globalAlpha = act ? 1 : .72; hx.beginPath(); hx.arc(jx, jy, R, 0, 6.3); hx.fillStyle = 'rgba(30,45,30,.45)'; hx.fill(); hx.lineWidth = 2; hx.strokeStyle = 'rgba(210,230,210,.6)'; hx.stroke();
      const tri = (ang, on) => { const tr = R * .78, a = R * .13, qx = jx + Math.cos(ang) * tr, qy = jy + Math.sin(ang) * tr; hx.fillStyle = on ? 'rgba(150,230,150,.95)' : 'rgba(235,245,235,.5)'; hx.beginPath(); hx.moveTo(qx + Math.cos(ang) * a, qy + Math.sin(ang) * a); hx.lineTo(qx + Math.cos(ang + 2.4) * a, qy + Math.sin(ang + 2.4) * a); hx.lineTo(qx + Math.cos(ang - 2.4) * a, qy + Math.sin(ang - 2.4) * a); hx.closePath(); hx.fill(); };
      tri(-Math.PI / 2, joyDir.fw); tri(Math.PI / 2, joyDir.bk); tri(Math.PI, joyDir.sl); tri(0, joyDir.sr);
      hx.beginPath(); hx.arc(kx, ky, R * .4, 0, 6.3); hx.fillStyle = joyDir.run ? 'rgba(255,200,120,.95)' : 'rgba(235,245,235,.85)'; hx.fill(); hx.lineWidth = 2; hx.strokeStyle = 'rgba(30,45,30,.8)'; hx.stroke(); hx.globalAlpha = 1;
      const cz = bu * 1.1; button('crouch', P.crouch ? 'ВСТАТЬ' : 'ПРИСЕСТЬ', x0 + 2 * R + 14, yb - cz * .8, cz * 1.4, cz * .8, '#9ad', bu * .2);
    }
    const bw = bu * 1.9, bh = bu * .95, bx = cw - 12 - 6 * s - bw, by = yb - bh;
    button('E', 'ДЕЙСТВИЕ', bx, by, bw, bh, '#ffe9a8', bu * .24); button('fl', P.fl ? 'ФОНАРЬ: ВКЛ' : 'ФОНАРЬ: ВЫКЛ', bx, by - bh - g * 2, bw, bh, '#fd8', bu * .2);
    if (!reg) hudBtns.length = n0;
  }
  function drawGfx(cw, ch, s, cx) {
    const k = Math.max(.9, s);
    hx.fillStyle = 'rgba(0,0,0,.9)'; hx.fillRect(0, 0, cw, ch);
    T('Графика', cx, ch * .07, 26 * k, '#fff', 'center', 'bold');
    const pw = Math.min(cw * .21, 120 * k), pg = 8 * k, px0 = cx - (pw * 4 + pg * 3) / 2, py = ch * .13;
    ['low', 'medium', 'high', 'ultra'].forEach((p, i) => button('g_p_' + p, GFX_NAMES[p], px0 + i * (pw + pg), py, pw, 30 * k, '#f43f5e', 13 * k, { sel: GFX.preset === p }));
    if (GFX.preset === 'custom') T('Свои настройки', cx, py + 42 * k, 11 * k, '#aaa', 'center', 'bold');
    const cwid = Math.min(cw * .46, 300 * k), gx = 12 * k, x0 = cx - cwid - gx / 2, y0 = py + 50 * k, rh = 48 * k, z = 28 * k;
    const rows = [
      ['Разрешение 3D', Math.round(GFX.scale * 100) + '%', 'scale'], ['Текстуры', TEXN[GFX.tex] + ' (' + GFX.tex + ')', 'tex'], ['Фильтрация', 'x' + GFX.aniso, 'ani'], ['Рельеф стен и пола', BUMPN[GFX.bump] + (hasD ? '' : ' (нет в браузере)'), 'bump'],
      ['Блики', GFX.spec ? 'Вкл' : 'Выкл', 'spec'], ['Зернистость плёнки', GFX.grain ? 'Вкл' : 'Выкл', 'grain'], ['Яркость', Math.round(GFX.bright * 100) + '%', 'br'], ['Угол обзора', GFX.fov + '°', 'fov']];
    rows.forEach((r, i) => {
      const col = i < 4 ? 0 : 1, row = i % 4, x = x0 + col * (cwid + gx), y = y0 + row * rh;
      T(r[0], x + cwid / 2, y + 7 * k, 11 * k, '#ffe9a8', 'center', 'bold');
      button('g_' + r[2] + '-', '−', x, y + 16 * k, z, z, '#9ad', 18 * k); button('g_' + r[2] + '+', '+', x + cwid - z, y + 16 * k, z, z, '#9ad', 18 * k);
      T(r[1], x + cwid / 2, y + 16 * k + z / 2, 13 * k, '#fff', 'center', 'bold');
    });
    if (GFX.tex >= 1024) T('Ультра-текстуры создаются несколько секунд', cx, y0 + 4 * rh + 2 * k, 11 * k, '#aaa', 'center', 'bold');
    button('gfxok', 'Готово', cx - 80 * k, y0 + 4 * rh + 16 * k, 160 * k, 34 * k, '#22c55e', 16 * k, { sel: true });
  }
  function drawSettings(cw, ch, s, cx) {
    const k = Math.max(.9, s);
    hx.fillStyle = 'rgba(0,0,0,.82)'; hx.fillRect(0, 0, cw, ch);
    drawControls(cw, ch, s, false);
    T('Настройки', cx, ch * .12, 30 * k, '#fff', 'center', 'bold');
    T('Размер кнопок управления: ' + Math.round(btnScale * 100) + '%', cx, ch * .24, 16 * k, '#ffe9a8', 'center', 'bold');
    const tw = Math.min(cw * .44, 320), tx = cx - tw / 2, ty = ch * .34, z = 38 * k;
    button('minus', '−', tx - z - 14, ty - z / 2, z, z, '#9ad', 22 * k); button('plus', '+', tx + tw + 14, ty - z / 2, z, z, '#9ad', 22 * k);
    hudBtns.push({ id: 'slider', x: tx - 12, y: ty - 20, w: tw + 24, h: 40 });
    const v = (btnScale - .6) / 1.0; rr(tx, ty - 4, tw, 8, 4); hx.fillStyle = 'rgba(255,255,255,.2)'; hx.fill(); rr(tx, ty - 4, Math.max(8, tw * v), 8, 4); hx.fillStyle = '#22c55e'; hx.fill();
    hx.beginPath(); hx.arc(tx + tw * v, ty, 13 * k, 0, 6.3); hx.fillStyle = '#fff'; hx.fill(); hx.lineWidth = 3; hx.strokeStyle = '#22c55e'; hx.stroke();
    T('Тип управления:', cx, ch * .44, 14 * k, '#ffe9a8', 'center', 'bold');
    button('cjoy', 'Джойстик', cx - 130 * k, ch * .49, 125 * k, 34 * k, '#22c55e', 14 * k, { sel: ctrlMode === 'joy' }); button('cpad', 'Кнопки', cx + 5 * k, ch * .49, 125 * k, 34 * k, '#22c55e', 14 * k, { sel: ctrlMode === 'pad' });
    T('Внизу показано управление в выбранном размере', cx, ch * .93, 12 * k, '#aaa', 'center', 'bold');
    button('setok', 'Готово', cx - 90 * k, ch * .63, 180 * k, 40 * k, '#22c55e', 18 * k, { sel: true });
  }
  let grainCv = null, grainPat = null;
  function drawHUD(cw, ch, dpr) {
    hx.setTransform(dpr, 0, 0, dpr, 0, 0); hx.clearRect(0, 0, cw, ch); hudBtns = [];
    const s = Math.min(cw / 640, ch / 360, 1.8), cx = cw / 2;
    // зернистость плёнки
    if (GFX.grain) { if (!grainCv) { grainCv = document.createElement('canvas'); grainCv.width = grainCv.height = 128; const gx2 = grainCv.getContext('2d'), id = gx2.createImageData(128, 128); for (let i = 0; i < 128 * 128; i++) { const v = Math.random() * 255 | 0; id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; } gx2.putImageData(id, 0, 0); grainPat = hx.createPattern(grainCv, 'repeat'); }
      hx.save(); hx.globalAlpha = .07; hx.translate((Math.random() * 128) | 0, (Math.random() * 128) | 0); hx.fillStyle = grainPat; hx.fillRect(-128, -128, cw + 256, ch + 256); hx.restore(); }
    // виньетка
    const g = hx.createRadialGradient(cx, ch / 2, ch * .35, cx, ch / 2, Math.max(cw, ch) * .72); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.72)'); hx.fillStyle = g; hx.fillRect(0, 0, cw, ch);
    if (P.hidden && mode === 'play') { hx.fillStyle = '#000'; hx.fillRect(0, 0, cw, ch * .38); hx.fillRect(0, ch * .62, cw, ch * .38); hx.fillRect(0, ch * .38, cw * .2, ch * .24); hx.fillRect(cw * .8, ch * .38, cw * .2, ch * .24); T('Ты спрятался. Не шуми...', cx, ch * .1, 18 * s, '#bbb', 'center', 'bold', 1); }
    if (G.state === 'chase' && (mode === 'play' || mode === 'caught')) { hx.fillStyle = 'rgba(160,0,0,' + (.12 + .08 * Math.sin(redPulse)) + ')'; hx.fillRect(0, 0, cw, ch); }
    if (mode === 'play' || mode === 'pause' || mode === 'caught') {
      // ключи
      for (let i = 1; i <= 8; i++) { const kz = 26 * s, x = 14 * s + (i - 1) * 30 * s, y = ch - 40 * s, c = KEYS[i].c, has = got[i], used = got[i] === 2; rr(x, y, kz, kz, 6 * s); hx.fillStyle = 'rgba(10,10,16,.7)'; hx.fill(); hx.strokeStyle = has ? 'rgb(' + c.map(v => v * 255 | 0) + ')' : 'rgba(255,255,255,.25)'; hx.lineWidth = 2; hx.stroke(); T(used ? '✔' : '🔑', x + kz / 2, y + kz / 2 + 1, 14 * s, has ? '#fff' : 'rgba(255,255,255,.2)'); if (!has) { hx.globalAlpha = .55; hx.fillStyle = '#000'; rr(x, y, kz, kz, 6 * s); hx.fill(); hx.globalAlpha = 1; } }
      const nk = got.findIndex((v, i) => i > 0 && v === 0), uk = got.findIndex((v, i) => i > 0 && v === 1);
      const obj = nk === -1 && uk === -1 ? 'Беги к входной двери!' : uk > 0 ? 'Отопри дверь ' + KEYS[uk].door + ' (цветная метка на замке)' : 'Найди: ' + KEYS[nk].n.toLowerCase();
      T(obj, 14 * s, ch - 50 * s, 12 * s, '#e8e0c8', 'left', 'bold', 1);
      if (!practice) T('♥'.repeat(lives) + '♡'.repeat(Math.max(0, DIFF.lives - lives)), 14 * s, 18 * s, 18 * s, '#ff4d6d', 'left', 'bold', 1);
      if (mode !== 'caught') T(FLN[floorOf(P.z)] + ' · ' + roomName(), cx, 18 * s, 13 * s, '#e8e0c8', 'center', 'bold', 1);
      if (mode === 'caught') {} else if (G.state === 'chase') T('БЕГИ!', cx, 46 * s, 22 * s, '#ff4040', 'center', 'bold', 1); else if (G.notice > 0.05) T('?!', cx, 46 * s, 22 * s, '#ffc107', 'center', 'bold', 1);
      if (mode === 'play') { const p = prompt(); hx.fillStyle = 'rgba(255,255,255,.8)'; hx.beginPath(); hx.arc(cx, ch / 2, 2 * s, 0, 6.3); hx.fill(); if (p && !isTouch) T('[E]  ' + p, cx, ch * .62, 16 * s, '#fff', 'center', 'bold', 1); else if (p) T(p, cx, ch * .62, 16 * s, '#fff', 'center', 'bold', 1); }
      if (mode !== 'caught') toasts.forEach((t, i) => { hx.globalAlpha = Math.min(1, t.t); T(t.s, cx, ch * .2 + i * 22 * s, 14 * s, '#ffe9a8', 'center', 'bold', 1); hx.globalAlpha = 1; });
      if (isTouch && mode === 'play') { drawControls(cw, ch, s, true); const z = Math.max(34, 36 * s); button('pausebtn', 'II', cw - z - 64, 10, z, z, '#cfd8dc', z * .4); }
    }
    if (mode === 'caught') { const a = Math.min(1, modeT / 1.6); hx.fillStyle = 'rgba(120,0,0,' + a * .28 + ')'; hx.fillRect(0, 0, cw, ch); if (modeT > 2.3) { hx.fillStyle = 'rgba(0,0,0,' + Math.min(1, (modeT - 2.3) / .6) + ')'; hx.fillRect(0, 0, cw, ch); } T('ТЕБЯ ПОЙМАЛИ!', cx, ch * .11, 34 * s, '#ff2a2a', 'center', 'bold', 1); }
    { const sfa = Math.max(stairFade, stairPre); if (sfa > 0) { hx.fillStyle = 'rgba(0,0,0,' + Math.min(1, sfa) + ')'; hx.fillRect(0, 0, cw, ch); } }
    if (mode === 'pause' && !setOpen && !gfxOpen) { hx.fillStyle = 'rgba(0,0,0,.65)'; hx.fillRect(0, 0, cw, ch); T('Пауза', cx, ch * .38, 34 * s, '#fff', 'center', 'bold'); button('resume', 'Продолжить', cx - 100 * s, ch * .5, 200 * s, 44 * s, '#f43f5e', 18 * s, { sel: true }); button('gfx', 'Графика: ' + GFX_NAMES[GFX.preset], cx - 100 * s, ch * .5 + 54 * s, 200 * s, 38 * s, '#9ad', 14 * s); button('set', 'Настройки управления', cx - 100 * s, ch * .5 + 100 * s, 200 * s, 34 * s, '#9ad', 13 * s); }
    if (mode === 'menu' && !setOpen && !gfxOpen) {
      hx.fillStyle = 'rgba(0,0,0,.72)'; hx.fillRect(0, 0, cw, ch);
      hx.shadowColor = '#900'; hx.shadowBlur = 16; T('ПОБЕГ ОТ БАБКИ', cx, ch * .16, 44 * s, '#d11a1a', 'center', 'bold'); hx.shadowBlur = 0;
      T('Найди 8 ключей на трёх этажах, не попадись бабке Агате и выберись из дома', cx, ch * .27, 14 * s, '#ddd', 'center', 'bold');
      DIFFS.forEach((d, i) => button('d' + i, d.n, cx - 156 * s + i * 108 * s, ch * .34, 100 * s, 30 * s, '#f43f5e', 13 * s, { sel: i === diffI }));
      button('play', '▶  ИГРАТЬ', cx - 110 * s, ch * .47, 220 * s, 48 * s, '#22c55e', 22 * s, { sel: true });
      button('prac', 'ПРАКТИКА (без бабки)', cx - 110 * s, ch * .47 + 54 * s, 220 * s, 28 * s, '#38bdf8', 13 * s);
      button('gfx', 'Графика: ' + GFX_NAMES[GFX.preset], cx - 160 * s, Math.max(ch * .8, ch * .47 + 156 * s), 150 * s, 28 * s, '#9ad', 13 * s); button('set', 'Управление', cx + 10 * s, Math.max(ch * .8, ch * .47 + 156 * s), 150 * s, 28 * s, '#9ad', 13 * s);
      const hint = isTouch ? [ctrlMode === 'joy' ? 'Джойстик слева — ходьба (тяни до края — бег, шумно!), рядом кнопка «Присесть»' : 'Крестовина слева — ходьба (двойное нажатие «вперёд» — бег, шумно!), центр — присесть', 'Тяни пальцем по экрану — смотреть. Справа: действие и фонарь', 'Прячься в шкафах. Половицы скрипят. Бабка слышит шум и видит свет фонаря'] :
        ['WASD — ходьба   Shift — бег (шумно!)   C — присесть   E — действие   F — фонарь   Мышь — смотреть', 'Прячься в шкафах (E). Двери открывай и закрывай. Половицы скрипят.', 'Бабка слышит шаги и видит далеко, если светишь фонарём'];
      hint.forEach((t, i) => T(t, cx, ch * .47 + 98 * s + i * 17 * s, 12 * s, '#bbb', 'center', 'bold'));
      T('Побегов: ' + wins, cx, Math.max(ch * .96, Math.max(ch * .8, ch * .47 + 156 * s) + 44 * s), 13 * s, '#ffd166', 'center', 'bold');
    }
    if (gfxOpen && (mode === 'menu' || mode === 'pause')) drawGfx(cw, ch, s, cx);
    else if (setOpen && (mode === 'menu' || mode === 'pause')) drawSettings(cw, ch, s, cx);
    if (carMsg && (mode === 'menu' || mode === 'play')) T(carMsg, cw - 12, ch * .24, 11 * s, '#ffe9a8', 'right', 'bold', 1);
    if (texBusy) { const bw = Math.min(cw * .5, 320), bx = cx - bw / 2, by = ch - 34 * s; hx.fillStyle = 'rgba(0,0,0,.7)'; hx.fillRect(bx - 10, by - 22 * s, bw + 20, 44 * s); T(texBusy + '… ' + Math.round(texProg * 100) + '%', cx, by - 8 * s, 12 * s, '#ffe9a8', 'center', 'bold'); hx.fillStyle = 'rgba(255,255,255,.2)'; hx.fillRect(bx, by + 4 * s, bw, 6 * s); hx.fillStyle = '#22c55e'; hx.fillRect(bx, by + 4 * s, bw * texProg, 6 * s); }
    if (mode === 'over') { const a = Math.min(1, modeT); hx.fillStyle = 'rgba(0,0,0,' + (.5 + .4 * a) + ')'; hx.fillRect(0, 0, cw, ch); T('БАБКА ПОБЕДИЛА', cx, ch * .35, 38 * s, '#d11a1a', 'center', 'bold'); T('Ты остался в доме навсегда...', cx, ch * .47, 15 * s, '#ccc'); if (modeT > 1) button('again', 'Ещё раз', cx - 90 * s, ch * .58, 180 * s, 44 * s, '#22c55e', 18 * s, { sel: true }); }
    if (mode === 'win') { const a = Math.min(1, modeT / 1.2); hx.fillStyle = 'rgba(255,255,255,' + (1 - a * .15) * (a < 1 ? 1 : .86) + ')'; hx.fillRect(0, 0, cw, ch); hx.fillStyle = 'rgba(10,20,30,' + a * .75 + ')'; hx.fillRect(0, 0, cw, ch); if (modeT > 1) { T('ТЫ СБЕЖАЛ!', cx, ch * .3, 44 * s, '#7CFC9A', 'center', 'bold', 1); const m = Math.floor(playT / 60), sec = Math.floor(playT % 60); T('Время: ' + m + ':' + (sec < 10 ? '0' : '') + sec + '    Поймали раз: ' + caughtN, cx, ch * .43, 16 * s, '#fff'); T('Побегов всего: ' + wins, cx, ch * .5, 14 * s, '#ffd166'); button('again', 'В меню', cx - 90 * s, ch * .6, 180 * s, 44 * s, '#22c55e', 18 * s, { sel: true }); } }
  }
  // ---------- цикл ----------
  let raf = 0, last = performance.now(), dead = false;
  function loop(now) {
    if (dead) return; raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (mode !== 'pause') update(dt);
    const [cw, ch, dpr] = viewSize(); try { if (!glErr) frame3D(cw, ch); } catch (e) { glErr = 'Render: ' + (e && e.message); console.error(e); }
    try { drawHUD(cw, ch, dpr); } catch (e) { glErr = glErr || 'HUD: ' + (e && e.message); console.error(e); }
    if (glErr) { hx.setTransform(dpr, 0, 0, dpr, 0, 0); hx.fillStyle = 'rgba(0,0,0,.85)'; hx.fillRect(0, ch * .4, cw, 70); hx.fillStyle = '#ff6b6b'; hx.font = 'bold 13px Arial'; hx.textAlign = 'center'; hx.fillText('Ошибка 3D, сообщи разработчику:', cw / 2, ch * .4 + 24); hx.fillStyle = '#fff'; hx.font = '11px Arial'; hx.fillText(String(glErr).slice(0, 90), cw / 2, ch * .4 + 48); }
  }
  resetGame(); mode = 'menu'; toasts = [];
  raf = requestAnimationFrame(loop);
  window.__granny = { dbg: { DOORLIST, FUR, HIDES, SLOTS, ROOMRECT, STAIRS, MAP, W, H, C, solidCell, resolve, KEYROOM, DL, creaky, WAY, bfs, LINK, gpass, ROOMS }, P, G, doors, get items() { return items; }, get mode() { return mode; }, set mode(v) { mode = v; }, get got() { return got; }, keys, interact, startPlay, get lives() { return lives; } };
  return function () {
    dead = true; cancelAnimationFrame(raf); if (carXhr) carXhr.abort();
    document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); document.removeEventListener('mousemove', mm); document.removeEventListener('pointerlockchange', plc);
    try { if (isLocked()) document.exitPointerLock(); } catch (e) {}
    try { if (AC) AC.close(); } catch (e) {}
    try { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) {}
    wrap.remove(); delete window.__granny;
  };
}

window.__grannyMount = mountGranny;
})();
