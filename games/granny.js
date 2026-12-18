/* Побег от бабки: 3D-хоррор. Файл загружается только по клику на иконку игры (см. mountGranny в index.html). */
(function () {
function mountGranny(box) {
  const C = 1.8, WH = 2.9, EYE = 1.62, EYEC = 1.0;
  // ---------- дом: 3 этажа (1 этаж, 2 этаж, подвал), лежат друг под другом по оси Z ----------
  function genFloor(o) {
    const g = []; for (let y = 0; y < 16; y++) g.push(new Array(32).fill('#'));
    for (const r of o.top) { for (let y = 1; y <= 5; y++) for (let x = r[1]; x <= r[2]; x++) g[y][x] = r[0]; g[6][r[3]] = r[4]; }
    for (const r of o.bot) { for (let y = 10; y <= 14; y++) for (let x = r[1]; x <= r[2]; x++) g[y][x] = r[0]; g[9][r[3]] = r[4]; }
    for (let y = 7; y <= 8; y++) for (let x = 1; x <= 30; x++) g[y][x] = '.';
    for (const c of (o.cells || [])) g[c[1]][c[0]] = c[2];
    return g.map(r => r.join(''));
  }
  // буква = комната, '.' = коридор, d = обычная дверь, 1-7 = дверь с замком (ключ №), E = входная дверь, ^ v = лестницы
  const MAP = [].concat(
    genFloor({ top: [['K', 1, 6, 3, 'd'], ['D', 8, 14, 11, 'd'], ['L', 16, 23, 19, 'd'], ['Y', 25, 30, 27, '4']], bot: [['Q', 1, 6, 3, '1'], ['V', 8, 12, 10, 'd'], ['B', 14, 20, 17, '2'], ['W', 22, 30, 26, '3']], cells: [[0, 7, 'E'], [30, 7, '^'], [1, 8, 'v']] }),
    genFloor({ top: [['S', 1, 9, 5, '5'], ['N', 11, 17, 14, 'd'], ['R', 19, 24, 21, '6'], ['U', 26, 30, 28, 'd']], bot: [['O', 1, 8, 4, 'd'], ['M', 10, 17, 13, 'd'], ['A', 19, 30, 24, 'd']], cells: [[30, 7, 'v']] }),
    genFloor({ top: [['C', 1, 10, 6, 'd'], ['P', 12, 19, 15, 'd'], ['F', 21, 30, 25, '7']], bot: [['G', 1, 9, 5, 'd'], ['X', 11, 20, 15, 'd'], ['Z', 22, 30, 26, 'd']], cells: [[1, 8, '^']] }));
  const W = MAP[0].length, H = MAP.length, FLH = 16;
  const FLN = ['1 этаж', '2 этаж', 'Подвал'];
  const floorOf = z => Math.min(2, Math.max(0, Math.floor(z / C / FLH)));
  const STAIRS = [
    { x: 30, y: 7, ch: '^', ld: -1, to: [30, 23], label: 'Подняться на 2 этаж' },
    { x: 1, y: 8, ch: 'v', ld: 1, to: [1, 40], label: 'Спуститься в подвал' },
    { x: 30, y: 23, ch: 'v', ld: -1, to: [30, 7], label: 'Спуститься на 1 этаж' },
    { x: 1, y: 40, ch: '^', ld: 1, to: [1, 8], label: 'Подняться на 1 этаж' }];
  const LINK = {}; for (const st of STAIRS) LINK[st.y * W + st.x] = st.to;
  const KEYS = [null,
    { n: 'Бронзовый ключ', c: [.85, .55, .2], door: 'кладовой' },
    { n: 'Серебряный ключ', c: [.8, .82, .9], door: 'библиотеки' },
    { n: 'Синий ключ', c: [.3, .55, 1], door: 'мастерской' },
    { n: 'Зелёный ключ', c: [.3, .85, .4], door: 'кабинета' },
    { n: 'Красный ключ', c: [.95, .15, .15], door: 'спальни' },
    { n: 'Фиолетовый ключ', c: [.7, .35, .95], door: 'гардеробной' },
    { n: 'Оранжевый ключ', c: [1, .6, .1], door: 'винного погреба' },
    { n: 'Золотой ключ', c: [1, .85, .25], door: 'входной двери' }];
  // в какой комнате (одной из списка) лежит ключ; цепочка: каждый следующий ключ спрятан за предыдущей запертой дверью
  const KEYROOM = { 1: ['K', 'D', 'L'], 2: ['Q'], 3: ['B'], 4: ['W'], 5: ['Y'], 6: ['S'], 7: ['R'], 8: ['F'] };
  const ROOMS = {
    K: { n: 'Кухня', wall: [.85, .8, .55], fl: 'tile', flc: [.8, .78, .7], low: 'tile' },
    D: { n: 'Столовая', wall: [.66, .42, .32], fl: 'wood', flc: [.66, .48, .34], low: 'furn' },
    L: { n: 'Гостиная', wall: [.7, .3, .3], fl: 'wood', flc: [.7, .5, .36], low: 'furn' },
    Y: { n: 'Кабинет', wall: [.32, .45, .38], fl: 'wood', flc: [.5, .36, .28], low: 'furn' },
    Q: { n: 'Кладовая', wall: [.55, .5, .42], fl: 'plas', flc: [.5, .48, .45], low: 'furn' },
    V: { n: 'Ванная', wall: [.45, .75, .72], fl: 'tile', flc: [.7, .85, .85], low: 'tile' },
    B: { n: 'Библиотека', wall: [.45, .33, .26], fl: 'wood', flc: [.45, .32, .24], low: 'furn' },
    W: { n: 'Мастерская', wall: [.5, .52, .55], fl: 'plas', flc: [.45, .45, .47], low: 'furn' },
    S: { n: 'Спальня', wall: [.45, .52, .72], fl: 'wood', flc: [.62, .46, .36], low: 'furn' },
    N: { n: 'Детская', wall: [.78, .68, .85], fl: 'wood', flc: [.7, .55, .45], low: 'furn' },
    R: { n: 'Гардеробная', wall: [.7, .62, .6], fl: 'wood', flc: [.55, .42, .34], low: 'furn' },
    U: { n: 'Ванная (2 этаж)', wall: [.78, .7, .8], fl: 'tile', flc: [.82, .8, .86], low: 'tile' },
    O: { n: 'Оранжерея', wall: [.5, .68, .48], fl: 'tile', flc: [.62, .7, .6], low: 'tile' },
    M: { n: 'Музыкальная', wall: [.65, .55, .38], fl: 'wood', flc: [.6, .44, .3], low: 'furn' },
    A: { n: 'Мансарда', wall: [.5, .42, .35], fl: 'wood', flc: [.42, .32, .25], low: 'furn' },
    C: { n: 'Котельная', wall: [.4, .38, .36], fl: 'plas', flc: [.36, .35, .34], low: 'furn' },
    P: { n: 'Прачечная', wall: [.55, .6, .62], fl: 'tile', flc: [.65, .68, .7], low: 'tile' },
    F: { n: 'Винный погреб', wall: [.36, .28, .25], fl: 'plas', flc: [.34, .3, .28], low: 'furn' },
    G: { n: 'Морозильная', wall: [.6, .75, .8], fl: 'tile', flc: [.7, .8, .85], low: 'tile' },
    X: { n: 'Хранилище', wall: [.42, .4, .36], fl: 'plas', flc: [.4, .38, .35], low: 'furn' },
    Z: { n: 'Тайная комната', wall: [.3, .3, .4], fl: 'plas', flc: [.3, .3, .36], low: 'furn' },
    H: { n: 'Коридор', wall: [.52, .6, .48], fl: 'wood', flc: [.5, .38, .3], low: 'furn' } };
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
  const B = { wall: [], wood: [], tile: [], plas: [], door: [], furn: [], white: [] };
  const FUR = [], HIDES = [], doors = {}, DL = [];
  const cellCh = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? '#' : MAP[y][x];
  const roomOfCell = (x, y) => { const ch = cellCh(x, y); return ROOMS[ch] ? ch : 'H'; };
  const solidCell = (x, y) => { const ch = cellCh(x, y); if (ch === '#') return true; const d = doors[y * W + x]; return d ? d.open < 0.55 : false; };
  const creaky = {};
  for (let i = 0; i < 34; i++) { const x = 1 + (Math.random() * (W - 2) | 0), y = 1 + (Math.random() * (H - 2) | 0), ch = cellCh(x, y); if (ROOMS[ch] || ch === '.') creaky[y * W + x] = 1; }
  const SLOTS = {}, ROOMRECT = {};
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const ch = MAP[y][x]; if (!ROOMS[ch] || ch === 'H') continue; const r = ROOMRECT[ch] || (ROOMRECT[ch] = { x0: 1e9, z0: 1e9, x1: -1, z1: -1 }); r.x0 = Math.min(r.x0, x * C); r.z0 = Math.min(r.z0, y * C); r.x1 = Math.max(r.x1, (x + 1) * C); r.z1 = Math.max(r.z1, (y + 1) * C); }
  let curRoom = null;
  const isDoorCh = ch => ch === 'd' || ch === 'E' || (ch >= '1' && ch <= '7');
  const doorKey = ch => ch === 'E' ? 8 : (ch >= '1' && ch <= '7') ? +ch : 0;

  function furn(cx, cz, w, d, h, col, tex, o) {
    o = o || {}; const y0 = o.y0 || 0;
    pushBox(B[tex || 'furn'], I4, cx, y0 + h / 2, cz, w, h, d, col, o.e || 0, o.uk);
    if (!o.nocol) FUR.push({ x0: cx - w / 2, z0: cz - d / 2, x1: cx + w / 2, z1: cz + d / 2 });
    if (o.slot && curRoom) (SLOTS[curRoom] = SLOTS[curRoom] || []).push([cx, y0 + h, cz]);
  }
  function stairModel(x, y, ch) {
    const st = STAIRS.find(q => q.x === x && q.y === y), x0 = x * C, z0 = y * C, x1 = x0 + C, z1 = z0 + C, n = 6, sw = C / n, dir = st.ld;
    const wood = [.5, .36, .24];
    FUR.push({ x0, z0, x1, z1 });
    if (ch === '^') {
      for (let i = 0; i < n; i++) { const xa = dir < 0 ? x0 + i * sw : x1 - (i + 1) * sw, h = (i + 1) * .45; pushBox(B.wood, I4, xa + sw / 2, h / 2, z0 + C / 2, sw, h, C, wood, 0, .55); }
      pushBox(B.furn, I4, dir < 0 ? x1 - .05 : x0 + .05, 1.6, z0 + C / 2, .1, .1, C, [.25, .17, .12], 0, .5);
    } else {
      const dep = n * .3;
      quadV(B.plas, [x0, -dep, z1], [x1, -dep, z1], [x1, -dep, z0], [x0, -dep, z0], [0, 1, 0], 0, 0, 1, 1, [.04, .04, .05], 0);
      for (let i = 0; i < n; i++) {
        const xa = dir < 0 ? x0 + i * sw : x1 - (i + 1) * sw, xb = xa + sw, yy = -(i + 1) * .3, c = [.45 - i * .05, .32 - i * .04, .22 - i * .03], xr = dir < 0 ? xa : xb;
        quadV(B.wood, [xa, yy, z1], [xb, yy, z1], [xb, yy, z0], [xa, yy, z0], [0, 1, 0], 0, 0, 1, 1, c, 0);
        quadV(B.wood, [xr, yy, z0], [xr, yy, z1], [xr, yy + .3, z1], [xr, yy + .3, z0], [dir, 0, 0], 0, 0, 1, 1, c, 0);
      }
      const dk = [.12, .1, .1];
      quadV(B.plas, [x0, -dep, z0], [x1, -dep, z0], [x1, 0, z0], [x0, 0, z0], [0, 0, 1], 0, 0, 1, 1, dk, 0);
      quadV(B.plas, [x0, -dep, z1], [x1, -dep, z1], [x1, 0, z1], [x0, 0, z1], [0, 0, -1], 0, 0, 1, 1, dk, 0);
      const xw = dir < 0 ? x1 : x0; quadV(B.plas, [xw, -dep, z0], [xw, -dep, z1], [xw, 0, z1], [xw, 0, z0], [dir, 0, 0], 0, 0, 1, 1, dk, 0);
      const xe = dir < 0 ? x0 + .05 : x1 - .05;
      pushBox(B.furn, I4, xe, .5, z0 + .1, .1, 1.0, .1, [.25, .17, .12]); pushBox(B.furn, I4, xe, .5, z1 - .1, .1, 1.0, .1, [.25, .17, .12]); pushBox(B.furn, I4, xe, 1.0, z0 + C / 2, .08, .08, C, [.25, .17, .12]);
    }
  }
  function build() {
    const wallH = 1.05;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const ch = cellCh(x, y), x0 = x * C, x1 = x0 + C, z0 = y * C, z1 = z0 + C;
      if (ch === '#') {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H || cellCh(nx, ny) === '#') continue;
          const R = ROOMS[roomOfCell(nx, ny)]; let P, n, len = C;
          const mk = (y0, y1) => {
            if (dx === 1) return [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]];
            if (dx === -1) return [[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]];
            if (dy === 1) return [[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]];
            return [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]];
          };
          n = [dx, 0, dy];
          P = mk(0, wallH); const lowc = R.low === 'tile' ? [.9, .95, .95] : [R.wall[0] * .45, R.wall[1] * .4, R.wall[2] * .35];
          quadV(B[R.low], P[0], P[1], P[2], P[3], n, 0, 0, 1, wallH / C, lowc, 0);
          P = mk(wallH, wallH + .07); quadV(B.furn, P[0], P[1], P[2], P[3], n, 0, 0, 1, .05, [.2, .15, .12], 0);
          P = mk(wallH + .07, WH); quadV(B.wall, P[0], P[1], P[2], P[3], n, 0, 0, 1, (WH - wallH) / C, R.wall, 0);
        }
      } else {
        const R = ROOMS[roomOfCell(x, y)];
        const k = creaky[y * W + x] ? .8 : 1; const fc = [R.flc[0] * k, R.flc[1] * k, R.flc[2] * k];
        if (ch !== 'v') quadV(B[R.fl], [x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1], [0, 1, 0], 0, 0, 1, 1, fc, 0);
        quadV(B.plas, [x0, WH, z1], [x1, WH, z1], [x1, WH, z0], [x0, WH, z0], [0, -1, 0], 0, 0, 1, 1, [.75, .72, .66], 0);
        if (isDoorCh(ch)) {
          const spanX = cellCh(x - 1, y) === '#' && cellCh(x + 1, y) === '#';
          const d = { x, y, ch, spanX, open: 0, target: 0, locked: ch !== 'd', key: doorKey(ch), cx: x0 + C / 2, cz: z0 + C / 2 };
          doors[y * W + x] = d;
          const wc = [.4, .28, .2];
          if (spanX) {
            pushBox(B.wall, I4, d.cx, (2.25 + WH) / 2, d.cz, C, WH - 2.25, .3, [.8, .75, .65]);
            pushBox(B.furn, I4, x0 + .1, 1.15, d.cz, .2, 2.3, .34, wc); pushBox(B.furn, I4, x1 - .1, 1.15, d.cz, .2, 2.3, .34, wc);
          } else {
            pushBox(B.wall, I4, d.cx, (2.25 + WH) / 2, d.cz, .3, WH - 2.25, C, [.8, .75, .65]);
            pushBox(B.furn, I4, d.cx, 1.15, z0 + .1, .34, 2.3, .2, wc); pushBox(B.furn, I4, d.cx, 1.15, z1 - .1, .34, 2.3, .2, wc);
          }
          if (ch === 'E') { quadV(B.white, [.03, 0, z0], [.03, 0, z1], [.03, WH, z1], [.03, WH, z0], [1, 0, 0], 0, 0, 1, 1, [.85, .95, 1], 1); }
        } else if (ch === '^' || ch === 'v') stairModel(x, y, ch);
      }
    }
    furnish();
  }
  function furnish() {
    const wd = [.42, .28, .18], wl = [.55, .4, .27], wh = [.9, .9, .88], gr = [.45, .46, .5], rd = [.45, .2, .2], gn = [.15, .4, .18], bk = [.06, .06, .08];
    const hide = (cx, cz, fx, fz, d, w) => {   // шкаф-укрытие
      furn(cx, cz, d, w, 2.05, [.36, .24, .16]);
      const ox = fx * (d / 2 + .012), oz = fz * (d / 2 + .012);
      pushBox(B.furn, I4, cx + ox, 1.0, cz + oz, fx ? .03 : w * .92, 1.8, fz ? .03 : w * .92, [.3, .19, .12], 0, .3);
      pushBox(B.furn, I4, cx + ox * 1.2, 1.0, cz + oz * 1.2, fx ? .035 : .03, 1.85, fz ? .035 : .03, [.12, .08, .06]);
      pushBox(B.furn, I4, cx + ox * 1.5 + (fz ? .1 : 0), 1.0, cz + oz * 1.5 + (fx ? .1 : 0), .05, .12, .05, [.9, .75, .3], .3);
      pushBox(B.furn, I4, cx + ox * 1.5 - (fz ? .1 : 0), 1.0, cz + oz * 1.5 - (fx ? .1 : 0), .05, .12, .05, [.9, .75, .3], .3);
      HIDES.push({ x: cx, z: cz, fx, fz, ix: cx + fx * (d / 2 + .6), iz: cz + fz * (d / 2 + .6) });
    };
    let R = null;
    const at = ch => { R = ROOMRECT[ch]; curRoom = ch; };
    const F = (lx, lz, w, d, h, col, tex, o) => furn(R.x0 + lx, R.z0 + lz, w, d, h, col, tex, o);
    const HW = lz => hide(R.x0 + .37, R.z0 + lz, 1, 0, .7, 1.4);
    const HE = lz => hide(R.x1 - .37, R.z0 + lz, -1, 0, .7, 1.4);
    const RUG = (a, b, c, d, col) => quadV(B.furn, [R.x0 + a, .012, R.z0 + b], [R.x0 + c, .012, R.z0 + b], [R.x0 + c, .012, R.z0 + d], [R.x0 + a, .012, R.z0 + d], [0, 1, 0], 0, 0, (c - a) * .6, (d - b) * .6, col, 0);
    const crate = [.5, .38, .24];
    // ===== 1 этаж =====
    at('K');
    F(5.4, .42, 10.4, .8, .9, [.7, .72, .75], 'tile', { slot: true }); F(5.4, .2, 10.4, .35, .8, wl, 'furn', { y0: 1.5, nocol: true });
    F(.45, 1.5, .8, .9, 1.9, wh, 'white', { slot: true });
    F(7.6, 5.2, 2.0, 1.2, .75, wl, 'furn', { slot: true }); F(6.2, 5.2, .45, .45, .45, wd); F(9.0, 5.2, .45, .45, .45, wd); F(7.6, 4.2, .45, .45, .45, wd); F(7.6, 6.2, .45, .45, .45, wd);
    F(.5, 6.6, .8, 1.6, .9, wl, 'furn', { slot: true }); HE(7.4); RUG(5.4, 3.6, 10.0, 6.8, [.5, .35, .2]);
    at('D');
    F(6.3, .42, 3.4, .8, .95, wl, 'furn', { slot: true }); F(.4, 3.5, .7, 2.4, 2.0, wd);
    F(6.3, 4.2, 4.6, 1.2, .78, wd, 'furn', { slot: true });
    [4.6, 8.0].forEach(x => { F(x, 3.05, .45, .45, .5, wd); F(x, 5.35, .45, .45, .5, wd); }); F(3.5, 4.2, .45, .45, .5, wd); F(9.1, 4.2, .45, .45, .5, wd);
    HE(2.9); HW(7.6); RUG(3.2, 2.2, 9.4, 6.2, [.42, .12, .12]);
    at('L');
    F(7.2, .6, 3.0, 1.0, .5, rd); F(7.2, .15, 3.0, .25, 1.0, [.4, .17, .17], 'furn', { nocol: true });
    F(.5, 4.5, .6, 2.2, .55, wd, 'furn', { slot: true }); F(.45, 4.5, .08, 1.2, .8, [.04, .04, .07], 'white', { y0: .55, nocol: true });
    F(7.2, 3.4, 1.4, .8, .45, wl, 'furn', { slot: true }); F(11.0, 3.4, 1.0, 1.0, .9, rd); F(3.6, 2.6, 1.0, 1.0, .9, rd);
    F(12.4, .4, 2.2, .7, 1.7, [.35, .3, .3], 'furn', { slot: true });
    HE(6.3); HW(7.8); RUG(2.8, 1.8, 11.6, 5.6, [.55, .12, .12]);
    at('Y');
    F(5.4, 2.0, 2.6, 1.1, .8, wd, 'furn', { slot: true }); F(5.4, 3.1, .7, .7, .5, [.15, .1, .08]);
    F(5.4, .25, 7.0, .5, 2.0, wd); F(.25, 5.5, .5, 4.0, 2.0, wd);
    F(10.2, 1.0, .8, .8, 1.0, gr, 'furn', { slot: true });
    F(8.5, 6.5, .9, .9, .55, [.2, .1, .1]); F(9.6, 4.8, .5, .5, 1.0, [.2, .4, .7]); HE(3.2); RUG(2.5, 1.2, 8.3, 5.0, [.3, .15, .12]);
    at('Q');
    F(5.4, 8.7, 9.0, .5, 2.0, wd); F(.25, 5.0, .5, 4.0, 2.0, wd);
    F(9.4, 2.6, 1.0, 1.0, .8, crate, 'furn', { slot: true }); F(9.6, 4.0, .8, .8, .5, [.5, .38, .22]); F(10.2, 6.0, .7, .7, .9, [.4, .3, .2]);
    F(5.4, 6.2, 1.3, .8, .8, wl, 'furn', { slot: true }); F(3.0, 3.2, .5, .5, .9, [.3, .32, .35]); HE(7.6);
    at('V');
    F(4.5, 8.3, 2.5, 1.1, .6, wh, 'white'); F(8.5, 3.5, .5, .7, .5, wh, 'white'); F(.45, 3.5, .5, .8, .85, wh, 'white'); HW(6.5);
    at('B');
    F(6.3, 8.75, 11.0, .5, 2.1, wd); F(.25, 4.5, .5, 5.0, 2.1, wd); F(12.35, 5.5, .5, 4.0, 2.1, wd);
    F(6.3, 5.5, 2.6, 1.2, .78, wl, 'furn', { slot: true }); F(5.2, 4.5, .45, .45, .5, wd); F(7.4, 4.5, .45, .45, .5, wd); F(5.2, 6.5, .45, .45, .5, wd); F(7.4, 6.5, .45, .45, .5, wd);
    F(2.5, 2.5, .9, .9, .8, [.2, .35, .25]); F(10.5, 2.0, 1.0, 1.0, .8, crate, 'furn', { slot: true }); HE(1.8); RUG(3.5, 3.5, 9.0, 7.5, [.25, .12, .1]);
    at('W');
    F(8.1, 8.55, 6.0, .8, .95, [.5, .4, .3], 'furn', { slot: true }); F(15.95, 5.0, .5, 6.0, 1.9, gr);
    F(3.0, 5.5, 1.8, .9, .9, [.35, .33, .3], 'furn', { slot: true }); F(2.0, 2.0, .8, .8, .9, [.35, .33, .3]); F(12.0, 4.0, 1.0, 1.0, .6, [.5, .4, .3], 'furn', { slot: true });
    HW(7.6);
    // ===== 2 этаж =====
    at('S');
    F(12.0, 2.3, 2.5, 2.1, .55, wd); F(12.0, 2.3, 2.3, 1.9, .2, [.85, .85, .9], 'white', { y0: .55, nocol: true }); F(12.0, .1, 2.5, .1, 1.1, wd, 'furn', { nocol: true }); F(12.0, .8, .8, .4, .15, [.9, .9, .85], 'white', { y0: .75, nocol: true });
    F(10.0, .5, .6, .6, .55, wl, 'furn', { slot: true }); F(14.0, .5, .6, .6, .55, wl, 'furn', { slot: true });
    F(5.5, .4, 1.7, .6, .9, wl, 'furn', { slot: true }); F(14.5, 6.5, .8, .8, .9, wd); HW(5.5); RUG(8.0, 3.2, 15.0, 7.0, [.2, .25, .45]);
    at('N');
    F(2.2, 1.6, 1.3, 2.0, .9, [.85, .8, .9], 'white'); F(10.0, .5, 1.2, .6, .6, [.7, .3, .3], 'furn', { slot: true }); F(12.35, 5.0, .5, 3.0, 1.4, wl);
    F(6.3, 3.5, 1.4, 1.0, .5, wl, 'furn', { slot: true }); HW(6.0); HE(1.5); RUG(3.8, 2.0, 9.0, 5.0, [.4, .5, .7]);
    at('R');
    F(5.4, .3, 9.0, .5, 1.7, [.3, .25, .25], 'furn', { slot: true }); F(.3, 5.0, .5, 4.0, 1.7, [.3, .25, .25]); F(10.5, 5.0, .5, 4.0, 1.7, [.3, .25, .25]);
    F(5.4, 4.0, 2.4, 1.0, .9, wd, 'furn', { slot: true }); HE(1.9);
    at('U');
    F(4.5, .6, 2.5, 1.1, .6, wh, 'white'); F(8.5, 3.0, .5, .7, .5, wh, 'white'); F(.45, 3.0, .5, .8, .85, wh, 'white'); HW(6.0);
    at('O');
    F(1.0, 8.0, 1.4, 1.4, 1.2, gn); F(13.4, 8.0, 1.4, 1.4, 1.2, gn); F(.6, 5.0, .8, .8, 1.5, gn); F(13.8, 4.0, .9, .9, 1.6, gn); F(2.0, 2.0, 1.0, 1.0, 1.0, gn);
    F(7.2, 6.4, 3.0, .7, .5, wl, 'furn', { slot: true }); F(7.2, 3.8, 1.4, 1.4, .8, [.6, .6, .62], 'plas'); HE(1.8);
    at('M');
    F(13.0, 5.5, 1.2, 2.2, 1.0, bk, 'furn', { slot: true }); F(11.7, 5.5, .5, 1.0, .5, wd); F(.8, 8.1, .7, .7, .9, wd, 'furn', { slot: true }); F(.9, 2.8, .6, .6, 1.6, [.7, .55, .2]);
    F(6.0, 7.0, .7, .7, .5, rd); F(8.2, 7.0, .7, .7, .5, rd); HW(5.6); RUG(4.0, 3.5, 10.5, 7.5, [.35, .15, .25]);
    at('A');
    F(2.0, 8.0, 1.4, .9, .8, [.4, .28, .18], 'furn', { slot: true }); F(5.0, 8.0, 1.0, 1.0, .8, wl); F(19.8, 7.5, 1.6, 1.2, 1.0, [.4, .28, .18]); F(15.0, 4.5, .5, .5, 1.7, [.8, .75, .7]); F(18.0, 2.0, 1.8, .8, .8, wl, 'furn', { slot: true }); F(10.0, 8.75, 6.0, .5, 1.8, wd);
    HW(4.0); HE(5.0);
    // ===== подвал =====
    at('C');
    F(3.0, 2.5, 2.2, 2.2, 2.3, gr, 'plas'); F(8.0, 2.0, .8, .8, .9, [.35, .3, .28]); F(15.5, 2.5, 2.4, 2.0, .8, [.1, .1, .1]); F(15.8, 6.5, 1.6, .8, .9, wl, 'furn', { slot: true }); F(9.0, 4.0, 1.0, 1.0, .8, wd, 'furn', { slot: true }); HW(7.0);
    at('P');
    F(1.3, .45, .9, .8, 1.0, wh, 'white'); F(2.4, .45, .9, .8, 1.0, wh, 'white'); F(3.5, .45, .9, .8, 1.0, wh, 'white'); F(12.5, .45, 1.2, .8, .9, wh, 'white');
    F(8.5, 4.0, 2.0, 1.0, .8, wl, 'furn', { slot: true }); F(13.8, 5.0, .5, 3.0, 1.8, wd); HE(1.9);
    at('F');
    F(9.0, .3, 15.0, .5, 2.0, wd); F(.3, 4.8, .5, 5.0, 2.0, wd); F(17.7, 4.8, .5, 5.0, 2.0, wd);
    F(9.0, 4.5, 3.0, 1.2, .85, wd, 'furn', { slot: true }); F(13.5, 3.5, 1.0, 1.0, 1.0, [.4, .28, .18], 'furn', { slot: true }); F(4.5, 4.0, 1.0, 1.0, 1.0, [.4, .28, .18]);
    HE(8.1);
    at('G');
    F(3.0, 8.5, 5.0, 1.0, .9, [.7, .82, .9], 'white'); F(13.0, 8.5, 3.0, 1.0, .9, [.7, .82, .9], 'white'); F(8.1, 4.5, 3.0, 1.0, .6, [.7, .82, .9], 'white'); HW(4.0); F(15.9, 3.0, .6, 2.0, 1.8, gr);
    at('X');
    F(9.0, 8.75, 14.0, .5, 2.0, wd); F(15.5, 3.5, 1.2, 1.2, 1.0, wl); F(16.0, 5.2, 1.0, 1.0, .7, crate); F(3.0, 3.0, 1.4, 1.4, 1.2, wl); F(3.2, 5.2, .8, .8, .5, wd); HW(7.0); F(12.5, 6.5, 1.0, 1.0, .9, [.4, .3, .2]);
    at('Z');
    F(8.1, 6.5, 2.4, 1.0, .8, wd, 'furn', { slot: true }); F(8.1, 7.6, .7, .7, .5, wd); F(2.0, 2.0, 2.0, .9, .5, [.4, .4, .45]); HE(2.5); F(14.8, 6.0, .6, 2.4, 1.8, wd);
    // ===== коридоры: мебель вдоль стен, не перекрывая двери =====
    curRoom = null;
    for (let fl = 0; fl < 3; fl++) {
      const rN = fl * FLH + 6, rS = fl * FLH + 9, zN = (fl * FLH + 7) * C + .3, zS = (fl * FLH + 9) * C - .3, zc = (fl * FLH + 8) * C;
      const dxs = row => { const a = []; for (let x = 0; x < W; x++) if (isDoorCh(MAP[row][x])) a.push(x * C + C / 2); return a; };
      const kinds = [[1.2, .5, .8, wl], [.5, .5, 1.0, gn], [1.0, .5, 1.6, wd], [.6, .6, 1.2, rd]];
      [[rN, zN, 9], [rS, zS, 11.2]].forEach(([row, zz, x00]) => {
        const dd = dxs(row); let k = fl;
        for (let x = x00; x < 50; x += 4.3) if (dd.every(d => Math.abs(d - x) > 2.0)) { const q = kinds[k++ % 4]; furn(x, zz, q[0], q[1], q[2], q[3]); }
      });
      quadV(B.furn, [5.4, .012, zc - .6], [52, .012, zc - .6], [52, .012, zc + .6], [5.4, .012, zc + .6], [0, 1, 0], 0, 0, 24, .6, [.45, .12, .12], 0);
    }
    // ===== лампы =====
    const DARK = 'QWCFGXZAP';
    for (const ch in ROOMRECT) {
      const r = ROOMRECT[ch], wd2 = r.x1 - r.x0, fl = Math.floor(r.z0 / C / FLH), I = ch === 'Q' ? .35 : ch === 'W' ? .6 : fl === 2 ? .55 : 1.0;
      const xs = wd2 > 15 ? [r.x0 + wd2 * .27, r.x0 + wd2 * .73] : [(r.x0 + r.x1) / 2];
      for (const x of xs) { const z = (r.z0 + r.z1) / 2; DL.push({ x, y: 2.7, z, I, ph: Math.random() * 9, f: DARK.includes(ch) ? 1 : 0 }); pushBox(B.white, I4, x, 2.82, z, .22, .1, .22, [1, .9, .6], 1); }
    }
    for (let fl = 0; fl < 3; fl++) for (const x of [6, 15, 24, 33, 42, 51]) { const z = (fl * FLH + 8) * C; DL.push({ x, y: 2.7, z, I: fl === 2 ? .6 : .9, ph: Math.random() * 9, f: fl === 2 ? 1 : 0 }); pushBox(B.white, I4, x, 2.82, z, .22, .1, .22, [1, .9, .6], 1); }
    DL.push({ x: 1.4, y: 1.5, z: 7.5 * C, I: 1.4, ph: 0, f: 0 });
  }
  build();

  // ---------- GL ----------
  const VS = 'attribute vec3 aP;attribute vec3 aN;attribute vec2 aT;attribute vec4 aC;uniform mat4 uVP;varying vec3 vP;varying vec3 vN;varying vec2 vT;varying vec4 vC;void main(){vP=aP;vN=aN;vT=aT;vC=aC;gl_Position=uVP*vec4(aP,1.0);}';
  const FS = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n' +
    'uniform sampler2D uTex;uniform vec3 uCam;uniform vec3 uFwd;uniform float uFl;uniform vec4 uL[8];uniform float uAmb;uniform float uMode;uniform vec3 uFog;varying vec3 vP;varying vec3 vN;varying vec2 vT;varying vec4 vC;' +
    'void main(){vec4 t=texture2D(uTex,vT);if(uMode>0.5){gl_FragColor=vec4(vC.rgb,t.a*vC.a);return;}' +
    'vec3 n=normalize(vN);vec3 col=t.rgb*vC.rgb;vec3 lit=vec3(uAmb)*vec3(.75,.85,1.);' +
    'for(int i=0;i<8;i++){vec3 d=uL[i].xyz-vP;float dd=dot(d,d);float att=uL[i].w/(1.0+dd*.07+dd*dd*.003);lit+=vec3(1.,.82,.58)*att*(.45+.55*max(dot(n,d*inversesqrt(dd+.0001)),0.));}' +
    'vec3 tc=vP-uCam;float dist=length(tc);vec3 dir=tc/dist;float cone=smoothstep(.82,.94,dot(dir,uFwd));' +
    'float fl=uFl*cone*(2.8/(1.+.06*dist*dist))*(.55+.45*max(dot(n,-dir),0.));lit+=vec3(1.,.96,.86)*fl;' +
    'col*=lit;col+=vC.rgb*vC.a;col=col/(1.+col*.25);float fog=exp(-dist*.075);col=mix(uFog,col,fog);gl_FragColor=vec4(col,1.);}';
  let glErr = '';
  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { glErr = 'Shader: ' + gl.getShaderInfoLog(s); console.error(glErr); } return s; }
  const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
  const A = { P: gl.getAttribLocation(prog, 'aP'), N: gl.getAttribLocation(prog, 'aN'), T: gl.getAttribLocation(prog, 'aT'), C: gl.getAttribLocation(prog, 'aC') };
  const U = {}; for (const n of ['uVP', 'uTex', 'uCam', 'uFwd', 'uFl', 'uL', 'uAmb', 'uMode', 'uFog']) U[n] = gl.getUniformLocation(prog, n);
  [A.P, A.N, A.T, A.C].forEach(a => gl.enableVertexAttribArray(a));
  gl.enable(gl.DEPTH_TEST); gl.clearColor(.01, .01, .015, 1);

  function mkTex(size, draw, glow) {
    const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); draw(x, size);
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    if (glow) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
    else { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const ext = gl.getExtension('EXT_texture_filter_anisotropic'); if (ext && !glow) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return t;
  }
  function noise(x, s, amt) { for (let i = 0; i < s * s / 6; i++) { const v = Math.random() < .5 ? 0 : 255; x.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + (Math.random() * amt) + ')'; x.fillRect(Math.random() * s, Math.random() * s, 2, 2); } }
  const TEX = {
    wall: mkTex(256, (x, s) => {
      x.fillStyle = '#d6cdb8'; x.fillRect(0, 0, s, s);
      for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.12)'; x.fillRect(i * 32, 0, 16, s); }
      x.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.save(); x.translate(i * 64 + 32, j * 64 + 32); x.rotate(.785); x.fillRect(-7, -7, 14, 14); x.restore(); }
      noise(x, s, .25); const g = x.createLinearGradient(0, 0, 0, s); g.addColorStop(0, 'rgba(60,40,20,.0)'); g.addColorStop(1, 'rgba(60,40,20,.12)'); x.fillStyle = g; x.fillRect(0, 0, s, s);
    }),
    wood: mkTex(256, (x, s) => {
      for (let i = 0; i < 4; i++) { const b = 95 + Math.random() * 40; x.fillStyle = 'rgb(' + b + ',' + (b * .7 | 0) + ',' + (b * .45 | 0) + ')'; x.fillRect(0, i * 64, s, 64);
        for (let k = 0; k < 14; k++) { x.strokeStyle = 'rgba(0,0,0,' + Math.random() * .18 + ')'; x.beginPath(); const yy = i * 64 + Math.random() * 64; x.moveTo(0, yy); x.bezierCurveTo(80, yy + 3, 170, yy - 3, s, yy); x.stroke(); }
        x.fillStyle = 'rgba(0,0,0,.65)'; x.fillRect(0, i * 64, s, 2); x.fillRect((i * 97) % s, i * 64, 2, 64); }
      noise(x, s, .2);
    }),
    tile: mkTex(256, (x, s) => {
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = (i + j) % 2 ? 232 : 205; x.fillStyle = 'rgb(' + v + ',' + v + ',' + (v - 6) + ')'; x.fillRect(i * 64, j * 64, 64, 64); }
      x.fillStyle = 'rgba(60,60,50,.7)'; for (let i = 0; i < 4; i++) { x.fillRect(i * 64, 0, 2, s); x.fillRect(0, i * 64, s, 2); } noise(x, s, .3);
    }),
    plas: mkTex(256, (x, s) => { x.fillStyle = '#9a968c'; x.fillRect(0, 0, s, s); noise(x, s, .5); for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(40,30,20,.08)'; x.beginPath(); x.arc(Math.random() * s, Math.random() * s, 20 + Math.random() * 40, 0, 6.3); x.fill(); } }),
    door: mkTex(256, (x, s) => {
      x.fillStyle = '#6a4a30'; x.fillRect(0, 0, s, s); for (let k = 0; k < 40; k++) { x.strokeStyle = 'rgba(0,0,0,' + Math.random() * .2 + ')'; x.beginPath(); x.moveTo(Math.random() * s, 0); x.lineTo(Math.random() * s, s); x.stroke(); }
      x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineWidth = 6; x.strokeRect(34, 20, 188, 96); x.strokeRect(34, 140, 188, 96); x.strokeStyle = 'rgba(255,200,140,.18)'; x.lineWidth = 2; x.strokeRect(40, 26, 176, 84); x.strokeRect(40, 146, 176, 84); noise(x, s, .2);
    }),
    furn: mkTex(128, (x, s) => { x.fillStyle = '#8a6a4a'; x.fillRect(0, 0, s, s); for (let k = 0; k < 30; k++) { x.strokeStyle = 'rgba(0,0,0,' + Math.random() * .22 + ')'; x.beginPath(); x.moveTo(0, Math.random() * s); x.lineTo(s, Math.random() * s); x.stroke(); } noise(x, s, .25); }),
    white: mkTex(64, (x, s) => { x.fillStyle = '#fff'; x.fillRect(0, 0, s, s); noise(x, s, .08); }),
    glow: mkTex(64, (x, s) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); }, true) };
  const SB = {}; for (const k in B) if (B[k].length) { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(B[k]), gl.STATIC_DRAW); SB[k] = { b, n: B[k].length / 12 }; }
  const dynBuf = gl.createBuffer();
  function bindAttr() { gl.vertexAttribPointer(A.P, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(A.N, 3, gl.FLOAT, false, 48, 12); gl.vertexAttribPointer(A.T, 2, gl.FLOAT, false, 48, 24); gl.vertexAttribPointer(A.C, 4, gl.FLOAT, false, 48, 32); }
  function drawStatic() { for (const k in SB) { gl.bindTexture(gl.TEXTURE_2D, TEX[k]); gl.bindBuffer(gl.ARRAY_BUFFER, SB[k].b); bindAttr(); gl.drawArrays(gl.TRIANGLES, 0, SB[k].n); } }
  function drawDyn(arr, tex) { if (!arr.length) return; gl.bindTexture(gl.TEXTURE_2D, TEX[tex]); gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.DYNAMIC_DRAW); bindAttr(); gl.drawArrays(gl.TRIANGLES, 0, arr.length / 12); }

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
  let diffI = 1, DIFF = DIFFS[1];
  const vr = ROOMRECT.V, lr = ROOMRECT.L;
  const START = { x: (vr.x0 + vr.x1) / 2, z: (vr.z0 + vr.z1) / 2, yaw: Math.PI };
  const GSTART = { x: (lr.x0 + lr.x1) / 2, z: (lr.z0 + lr.z1) / 2 };
  const P = { x: START.x, z: START.z, yaw: START.yaw, pitch: 0, eye: EYE, crouch: false, fl: true, hidden: null, step: 0, bob: 0, moving: false, run: false, inCell: -1 };
  const G = { x: GSTART.x, z: GSTART.z, yaw: 0, state: 'patrol', path: [], pi: 0, wait: 1, notice: 0, lost: 0, last: null, anim: 0, stepT: 0, stuck: 0, stuckT: 0, hideWit: false, chk: 0, look: 0, stairFollow: 0 };
  let items = [], lives = 3, got = [0, 0, 0, 0, 0, 0, 0, 0, 0], mode = 'menu', modeT = 0, noiseLvl = 0, tAll = 0, caughtN = 0, playT = 0, shake = 0, flash = 0, toasts = [], redPulse = 0, hbT = 0, wins = 0, stairFade = 0;
  try { wins = Number(localStorage.getItem('grannyWins')) || 0; } catch (e) {}
  const roomName = () => ROOMS[roomOfCell(Math.floor(P.x / C), Math.floor(P.z / C))].n;
  function resetGame() {
    DIFF = DIFFS[diffI]; lives = DIFF.lives; got = [0, 0, 0, 0, 0, 0, 0, 0, 0]; caughtN = 0; playT = 0; toasts = [];
    for (const k in doors) { const d = doors[k]; d.open = 0; d.target = 0; d.locked = d.ch !== 'd'; }
    items = [1, 2, 3, 4, 5, 6, 7, 8].map(id => { const rc = KEYROOM[id][Math.random() * KEYROOM[id].length | 0], sl = SLOTS[rc], s = sl[Math.random() * sl.length | 0]; return { id, x: s[0], y: s[1], z: s[2], taken: false }; });
    respawn(); toast('Найди 8 ключей на трёх этажах и сбеги. Бабка слышит шаги!');
  }
  function respawn() {
    Object.assign(P, { x: START.x, z: START.z, yaw: START.yaw, pitch: 0, hidden: null, crouch: false, eye: EYE });
    Object.assign(G, { x: GSTART.x, z: GSTART.z, state: 'patrol', path: [], pi: 0, wait: 2, notice: 0, lost: 0, last: null, hideWit: false, chk: 0, stairFollow: 0 });
    const vd = doors[9 * W + 10]; if (vd) { vd.open = 1; vd.target = 1; }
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
      for (let y = cz - 1; y <= cz + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) if (solidCell(x, y)) pushOut(p, r, x * C, y * C, (x + 1) * C, (y + 1) * C);
      if (fur) for (const f of FUR) pushOut(p, r, f.x0, f.z0, f.x1, f.z1);
    }
  }
  function los(x0, z0, x1, z1) {
    const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / .3);
    for (let i = 1; i < n; i++) { const t = i / n; if (solidCell(Math.floor((x0 + (x1 - x0) * t) / C), Math.floor((z0 + (z1 - z0) * t) / C))) return false; }
    return true;
  }
  // ---------- шум ----------
  function makeNoise(x, z, r) {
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
      for (const [dx, dy] of DIRS) { const nx = cx + dx, ny = cy + dy; if (!gpass(nx, ny)) continue; const id = ny * W + nx; if (prev[id] !== -2) continue; prev[id] = cur; q.push(id); }
      const lk = LINK[cur]; if (lk) { const id = lk[1] * W + lk[0]; if (prev[id] === -2) { prev[id] = cur; q.push(id); } }
    }
    const t = ty * W + tx; if (prev[t] === -2) return null; const path = []; let c = t; while (c !== -1 && c !== s0) { path.push([c % W, (c / W) | 0]); c = prev[c]; } return path.reverse();
  }
  const WAY = [];
  for (const ch in ROOMRECT) { const r = ROOMRECT[ch]; WAY.push([(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2]); }
  for (let fl = 0; fl < 3; fl++) for (let x = 4; x < 30; x += 6) WAY.push([(x + .5) * C, (fl * FLH + 7.5) * C]);
  function goTo(x, z) { G.path = bfs(Math.floor(G.x / C), Math.floor(G.z / C), Math.floor(x / C), Math.floor(z / C)); G.pi = 0; return !!G.path; }
  function moveG(tx, tz, sp, dt) {
    const dx = tx - G.x, dz = tz - G.z, d = Math.hypot(dx, dz); if (d < .01) return;
    const ux = dx / d, uz = dz / d, ax = G.x + ux * .95, az = G.z + uz * .95, dd = doors[Math.floor(az / C) * W + Math.floor(ax / C)];
    G.yaw += angDiff(Math.atan2(dx, dz), G.yaw) * Math.min(1, dt * 7);
    if (dd && dd.open < .55 && !dd.locked) { if (dd.target !== 1) { dd.target = 1; SFX.gdoor(); } return; }
    const st = Math.min(d, sp * dt), ox = G.x, oz = G.z; G.x += ux * st; G.z += uz * st; resolve(G, .38, false);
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
    const ex = P.x, ey = P.eye, ez = P.z, fx = Math.sin(P.yaw) * Math.cos(P.pitch), fy = Math.sin(P.pitch), fz = Math.cos(P.yaw) * Math.cos(P.pitch);
    let best = null, bs = 1e9; const test = (x, y, z, rng, mind, obj) => { const dx = x - ex, dy = y - ey, dz = z - ez, d = Math.hypot(dx, dy, dz); if (d > rng) return; const dot = (dx * fx + dy * fy + dz * fz) / d; if (dot < mind && d > .8) return; const sc = d - dot * 2; if (sc < bs) { bs = sc; best = obj; } };
    if (P.hidden) return { t: 'exit' };
    for (const it of items) if (!it.taken) test(it.x, it.y, it.z, 2.3, .93, { t: 'item', it });
    for (const k in doors) { const d = doors[k]; test(d.cx, 1.1, d.cz, 2.9, .8, { t: 'door', d }); }
    for (const h of HIDES) test(h.x, 1.0, h.z, 2.6, .8, { t: 'hide', h });
    for (const st of STAIRS) test((st.x + .5) * C, 1.0, (st.y + .5) * C, 3.1, .78, { t: 'stair', st });
    return best;
  }
  function useStair(st) {
    const ds = STAIRS.find(q => q.x === st.to[0] && q.y === st.to[1]); if (!ds) return;
    const chasing = G.state === 'chase' && Math.hypot(P.x - G.x, P.z - G.z) < 14;
    P.x = (ds.x + ds.ld + .5) * C; P.z = (ds.y + .5) * C; P.yaw = ds.ld < 0 ? -Math.PI / 2 : Math.PI / 2; P.pitch = 0; stairFade = 1; SFX.creak(); makeNoise(P.x, P.z, 5);
    if (chasing) { G.last = [P.x, P.z]; G.lost = Math.max(G.lost, 1.3); G.stairFollow = 9; G.path = null; }
    toast(FLN[floorOf(P.z)] + ' — ' + roomName());
  }
  function interact() {
    const t = nearestTarget(); if (!t || mode !== 'play') return;
    if (t.t === 'exit') { P.hidden = null; return; }
    if (t.t === 'stair') { useStair(t.st); return; }
    if (t.t === 'item') { t.it.taken = true; got[t.it.id] = 1; SFX.pick(); makeNoise(P.x, P.z, 2); toast('Взял: ' + KEYS[t.it.id].n); return; }
    if (t.t === 'hide') { P.hidden = t.h; P.yaw = Math.atan2(t.h.fx, t.h.fz) + 0; P.pitch = 0; SFX.door(); if (G.state === 'chase' && Math.hypot(P.x - G.x, P.z - G.z) < 9 && los(G.x, G.z, P.x, P.z)) { G.hideWit = true; G.state = 'checkHide'; G.chk = 0; } P.x = t.h.x; P.z = t.h.z; return; }
    if (t.t === 'door') {
      const d = t.d;
      if (d.locked) { if (got[d.key] === 1) { d.locked = false; got[d.key] = 2; d.target = 1; SFX.lock(); SFX.door(); makeNoise(d.cx, d.cz, 5); toast('Открыто!'); } else { SFX.lock(); makeNoise(d.cx, d.cz, 3); toast(d.ch === 'E' ? 'Входная дверь заперта. Нужен золотой ключ' : 'Заперто. Нужен ' + KEYS[d.key].n.toLowerCase()); } return; }
      if (d.target === 1) { if (Math.hypot(P.x - d.cx, P.z - d.cz) < 1.1 || Math.hypot(G.x - d.cx, G.z - d.cz) < 1.1) { toast('Дверь не закрыть'); return; } d.target = 0; } else d.target = 1;
      SFX.door(); makeNoise(d.cx, d.cz, 6);
    }
  }
  function prompt() {
    const t = nearestTarget(); if (!t) return ''; if (t.t === 'exit') return 'Выйти из шкафа'; if (t.t === 'stair') return t.st.label;
    if (t.t === 'item') return 'Взять: ' + KEYS[t.it.id].n; if (t.t === 'hide') return 'Спрятаться';
    const d = t.d; if (d.locked) return got[d.key] === 1 ? 'Отпереть дверь' : 'Заперто'; return d.target === 1 ? 'Закрыть дверь' : 'Открыть дверь';
  }

  // ---------- ввод ----------
  const keys = {}; const lookT = { id: -1, x: 0, y: 0 };
  let lockFail = false, dragging = false, btnDown = {}, hudBtns = [], mouseLook = [0, 0];
  // размер сенсорных кнопок (настраивается в «Настройки», хранится в браузере)
  let btnScale = 1, setOpen = false, sliderId = null, fwLatch = false, lastFw = 0, ctrlMode = 'joy';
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
  function startPlay() { audioInit(); setOpen = false; resetGame(); mode = 'play'; modeT = 0; lockMouse(); }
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
  function btnAct(b) {
    if (b.id === 'play') startPlay(); else if (b.id.startsWith('d')) { diffI = +b.id.slice(1); }
    else if (b.id === 'again') { mode = 'menu'; modeT = 0; } else if (b.id === 'resume') { mode = 'play'; lockMouse(); }
    else if (b.id === 'E') interact(); else if (b.id === 'crouch') P.crouch = !P.crouch; else if (b.id === 'fl') P.fl = !P.fl;
    else if (b.id === 'cjoy') setCtrl('joy'); else if (b.id === 'cpad') setCtrl('pad'); else if (b.id === 'set') setOpen = true; else if (b.id === 'setok') setOpen = false; else if (b.id === 'minus') setScale(btnScale - .1); else if (b.id === 'plus') setScale(btnScale + .1); else if (b.id === 'pausebtn') mode = 'pause';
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
    if (mode === 'pause' && !setOpen) { mode = 'play'; lockMouse(); return; }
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
    if (P.hidden) { mx = mz = 0; const h = P.hidden, base = Math.atan2(h.fx, h.fz); P.yaw = base + clamp(angDiff(P.yaw, base), -.7, .7); }
    P.moving = l > .05; P.run = run && !P.crouch && P.moving;
    const sp = P.crouch ? 1.3 : P.run ? 4.0 : 2.4, fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), rx = -fz, rz = fx;
    if (P.moving) {
      P.x += (fx * mz + rx * mx) * sp * dt; P.z += (fz * mz + rz * mx) * sp * dt; resolve(P, .3, true);
      P.step += sp * dt; P.bob += sp * dt * 2.2;
      const sl = P.run ? 1.25 : 1.0; if (!P.crouch && P.step > sl) { P.step = 0; SFX.step(P.run ? 1 : .55); makeNoise(P.x, P.z, P.run ? 9 : 3.2); } else if (P.crouch && P.step > 1.0) { P.step = 0; SFX.step(.2); }
      const c = Math.floor(P.z / C) * W + Math.floor(P.x / C);
      if (c !== P.inCell) { P.inCell = c; if (creaky[c] && !P.crouch) { SFX.creak(); makeNoise(P.x, P.z, 11); toast('Скрип половицы!'); } }
    }
    P.eye += ((P.hidden ? 1.3 : P.crouch ? EYEC : EYE) - P.eye) * Math.min(1, dt * 9);
    noiseLvl = Math.max(0, noiseLvl - dt * .8);
    updateGranny(dt);
    // победа
    const e = doors[7 * W + 0]; if (e && e.open > .9 && P.x < 1.25) { mode = 'win'; modeT = 0; SFX.win(); wins++; try { localStorage.setItem('grannyWins', String(wins)); } catch (_) {} }
    // звук бабки
    const gd = Math.hypot(P.x - G.x, P.z - G.z); redPulse += dt * (G.state === 'chase' ? 6 : 2);
    const near = G.state === 'chase' ? 1 : clamp(1 - gd / 14, 0, 1); hbT -= dt;
    if (near > .15 && hbT <= 0) { SFX.heart(near); hbT = .95 - near * .45; }
    lullaby(dt, G.state === 'chase' ? 0 : clamp(1 - gd / 25, 0, 1) * 1.2);
  }
  function updateDoors(dt) {
    for (const k in doors) { const d = doors[k]; if (d.open !== d.target) { const s = dt * 1.8; d.open = d.target > d.open ? Math.min(d.target, d.open + s) : Math.max(d.target, d.open - s); } }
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
    const cw = Math.max(2, wrap.clientWidth), ch = Math.max(2, wrap.clientHeight), sc = (window.PERF && PERF.lite) ? .6 : .9, dpr = Math.min(window.devicePixelRatio || 1, 2);
    const gw = Math.round(cw * sc), gh = Math.round(ch * sc); if (gc.width !== gw || gc.height !== gh) { gc.width = gw; gc.height = gh; }
    const hw = Math.round(cw * dpr), hh = Math.round(ch * dpr); if (hc.width !== hw || hc.height !== hh) { hc.width = hw; hc.height = hh; }
    return [cw, ch, dpr];
  }
  function drawGranny(a) {
    const run = G.state === 'chase' || mode === 'caught', sw = Math.sin(G.anim), lunge = mode === 'caught' ? Math.sin(modeT * 10) * .5 : 0;
    let M = M4.mul(M4.T(G.x, Math.abs(sw) * .03, G.z), M4.RY(G.yaw)); const col = (r, g, b) => [r, g, b];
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
    for (const k in doors) {
      const d = doors[k], x0 = d.x * C, z0 = d.y * C, base = d.spanX ? 0 : -Math.PI / 2, ang = base + d.open * 1.9 * (d.spanX ? 1 : 1);
      const hx2 = d.spanX ? x0 + .2 : d.cx, hz2 = d.spanX ? d.cz : z0 + .2;
      const M = M4.mul(M4.T(hx2, 0, hz2), M4.RY(ang)); pushBox(dy.door, M, .7, 1.1, 0, 1.4, 2.2, .07, d.ch === 'E' ? [.9, .9, .95] : [1, 1, 1], 0, .7);
      pushBox(dy.white, M, 1.25, 1.05, .05, .07, .07, .07, [.9, .75, .3], .3, 1); pushBox(dy.white, M, 1.25, 1.05, -.05, .07, .07, .07, [.9, .75, .3], .3, 1);
      if (d.locked) { const c = KEYS[d.key].c; pushBox(dy.white, M, 1.1, 1.3, .045, .16, .16, .03, c, .8, 1); pushBox(dy.white, M, 1.1, 1.3, -.045, .16, .16, .03, c, .8, 1); }
    }
  }
  function frame3D(cw, ch) {
    gl.viewport(0, 0, gc.width, gc.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(prog);
    const sx = shake ? (Math.random() - .5) * .05 * shake : 0, bob = P.moving && !P.hidden ? Math.sin(P.bob) * (P.run ? .045 : .025) : 0;
    const ex = P.x + sx, ey = P.eye + bob + (mode === 'caught' ? -Math.min(.5, modeT) * .9 : 0), ez = P.z;
    const pit = P.pitch, fx = Math.sin(P.yaw) * Math.cos(pit), fy = Math.sin(pit), fz = Math.cos(P.yaw) * Math.cos(pit);
    const VP = M4.mul(M4.persp(1.2, gc.width / gc.height, .05, 70), M4.look([ex, ey, ez], [ex + fx, ey + fy, ez + fz], [0, 1, 0]));
    gl.uniformMatrix4fv(U.uVP, false, new Float32Array(VP)); gl.uniform3f(U.uCam, ex, ey, ez); gl.uniform3f(U.uFwd, fx, fy, fz); gl.uniform1f(U.uFl, (P.fl && mode !== 'caught') ? 1 : 0);
    gl.uniform1f(U.uAmb, .16); gl.uniform1i(U.uTex, 0); gl.uniform3f(U.uFog, .01, .01, .015); gl.uniform1f(U.uMode, 0);
    const ls = (mode === 'caught' ? DL.concat([{ x: ex + fx * .3, y: ey + .25, z: ez + fz * .3, I: .6, ph: 0, f: 0 }]) : DL).map(l => { const d = Math.hypot(l.x - ex, l.z - ez); let I = l.I; const fl = l.f ? (Math.sin(tAll * 23 + l.ph) > .6 ? .2 : 1) * (.7 + .3 * Math.sin(tAll * 7 + l.ph)) : 1; return { l, d, I: I * fl * .9 }; }).sort((a, b) => a.d - b.d).slice(0, 8);
    const la = new Float32Array(32); ls.forEach((o, i) => { la[i * 4] = o.l.x; la[i * 4 + 1] = o.l.y; la[i * 4 + 2] = o.l.z; la[i * 4 + 3] = o.I; }); gl.uniform4fv(U.uL, la);
    gl.disable(gl.BLEND); drawStatic();
    const dy = { white: [], door: [] }, dg = []; drawDoorsDyn(dy);
    const rgt = [-fz, 0, fx], rl = Math.hypot(rgt[0], rgt[2]) || 1; const r = [rgt[0] / rl, 0, rgt[2] / rl];
    const cam = { r, u: [0, 1, 0] };
    const gm = G.x, gz2 = G.z; if (mode !== 'menu' || true) drawGranny(dy.white);
    drawItems(dy.white, dg, cam);
    drawDyn(dy.white, 'white'); drawDyn(dy.door, 'door');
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
  function drawHUD(cw, ch, dpr) {
    hx.setTransform(dpr, 0, 0, dpr, 0, 0); hx.clearRect(0, 0, cw, ch); hudBtns = [];
    const s = Math.min(cw / 640, ch / 360, 1.8), cx = cw / 2;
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
      T('♥'.repeat(lives) + '♡'.repeat(Math.max(0, DIFF.lives - lives)), 14 * s, 18 * s, 18 * s, '#ff4d6d', 'left', 'bold', 1);
      if (mode !== 'caught') T(FLN[floorOf(P.z)] + ' · ' + roomName(), cx, 18 * s, 13 * s, '#e8e0c8', 'center', 'bold', 1);
      if (mode === 'caught') {} else if (G.state === 'chase') T('БЕГИ!', cx, 46 * s, 22 * s, '#ff4040', 'center', 'bold', 1); else if (G.notice > 0.05) T('?!', cx, 46 * s, 22 * s, '#ffc107', 'center', 'bold', 1);
      if (mode === 'play') { const p = prompt(); hx.fillStyle = 'rgba(255,255,255,.8)'; hx.beginPath(); hx.arc(cx, ch / 2, 2 * s, 0, 6.3); hx.fill(); if (p && !isTouch) T('[E]  ' + p, cx, ch * .62, 16 * s, '#fff', 'center', 'bold', 1); else if (p) T(p, cx, ch * .62, 16 * s, '#fff', 'center', 'bold', 1); }
      if (mode !== 'caught') toasts.forEach((t, i) => { hx.globalAlpha = Math.min(1, t.t); T(t.s, cx, ch * .2 + i * 22 * s, 14 * s, '#ffe9a8', 'center', 'bold', 1); hx.globalAlpha = 1; });
      if (isTouch && mode === 'play') { drawControls(cw, ch, s, true); const z = Math.max(34, 36 * s); button('pausebtn', 'II', cw - z - 64, 10, z, z, '#cfd8dc', z * .4); }
    }
    if (mode === 'caught') { const a = Math.min(1, modeT / 1.6); hx.fillStyle = 'rgba(120,0,0,' + a * .28 + ')'; hx.fillRect(0, 0, cw, ch); if (modeT > 2.3) { hx.fillStyle = 'rgba(0,0,0,' + Math.min(1, (modeT - 2.3) / .6) + ')'; hx.fillRect(0, 0, cw, ch); } T('ТЕБЯ ПОЙМАЛИ!', cx, ch * .11, 34 * s, '#ff2a2a', 'center', 'bold', 1); }
    if (stairFade > 0) { hx.fillStyle = 'rgba(0,0,0,' + Math.min(1, stairFade) + ')'; hx.fillRect(0, 0, cw, ch); }
    if (mode === 'pause' && !setOpen) { hx.fillStyle = 'rgba(0,0,0,.65)'; hx.fillRect(0, 0, cw, ch); T('Пауза', cx, ch * .38, 34 * s, '#fff', 'center', 'bold'); button('resume', 'Продолжить', cx - 100 * s, ch * .5, 200 * s, 44 * s, '#f43f5e', 18 * s, { sel: true }); button('set', 'Настройки', cx - 100 * s, ch * .5 + 54 * s, 200 * s, 38 * s, '#9ad', 15 * s); }
    if (mode === 'menu' && !setOpen) {
      hx.fillStyle = 'rgba(0,0,0,.72)'; hx.fillRect(0, 0, cw, ch);
      hx.shadowColor = '#900'; hx.shadowBlur = 16; T('ПОБЕГ ОТ БАБКИ', cx, ch * .16, 44 * s, '#d11a1a', 'center', 'bold'); hx.shadowBlur = 0;
      T('Найди 8 ключей на трёх этажах, не попадись бабке Агате и выберись из дома', cx, ch * .27, 14 * s, '#ddd', 'center', 'bold');
      DIFFS.forEach((d, i) => button('d' + i, d.n, cx - 156 * s + i * 108 * s, ch * .34, 100 * s, 30 * s, '#f43f5e', 13 * s, { sel: i === diffI }));
      button('play', '▶  ИГРАТЬ', cx - 110 * s, ch * .47, 220 * s, 48 * s, '#22c55e', 22 * s, { sel: true });
      button('set', 'Настройки', cx - 70 * s, ch * .85, 140 * s, 28 * s, '#9ad', 13 * s);
      const hint = isTouch ? [ctrlMode === 'joy' ? 'Джойстик слева — ходьба (тяни до края — бег, шумно!), рядом кнопка «Присесть»' : 'Крестовина слева — ходьба (двойное нажатие «вперёд» — бег, шумно!), центр — присесть', 'Тяни пальцем по экрану — смотреть. Справа: действие и фонарь', 'Прячься в шкафах. Половицы скрипят. Бабка слышит шум и видит свет фонаря'] :
        ['WASD — ходьба   Shift — бег (шумно!)   C — присесть   E — действие   F — фонарь   Мышь — смотреть', 'Прячься в шкафах (E). Двери открывай и закрывай. Половицы скрипят.', 'Бабка слышит шаги и видит далеко, если светишь фонарём'];
      hint.forEach((t, i) => T(t, cx, ch * .67 + i * 20 * s, 12 * s, '#bbb', 'center', 'bold'));
      T('Побегов: ' + wins, cx, ch * .93, 13 * s, '#ffd166', 'center', 'bold');
    }
    if (setOpen && (mode === 'menu' || mode === 'pause')) drawSettings(cw, ch, s, cx);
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
  window.__granny = { dbg: { FUR, HIDES, SLOTS, ROOMRECT, STAIRS, MAP, W, H, C, solidCell, resolve, KEYROOM, DL, creaky, WAY, bfs, LINK, gpass, ROOMS }, P, G, doors, get items() { return items; }, get mode() { return mode; }, set mode(v) { mode = v; }, get got() { return got; }, keys, interact, startPlay, get lives() { return lives; } };
  return function () {
    dead = true; cancelAnimationFrame(raf);
    document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); document.removeEventListener('mousemove', mm); document.removeEventListener('pointerlockchange', plc);
    try { if (isLocked()) document.exitPointerLock(); } catch (e) {}
    try { if (AC) AC.close(); } catch (e) {}
    try { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) {}
    wrap.remove(); delete window.__granny;
  };
}

window.__grannyMount = mountGranny;
})();
