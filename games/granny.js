/* Побег от бабки: 3D-хоррор. Файл загружается только по клику на иконку игры (см. mountGranny в index.html). */
(function () {
function mountGranny(box) {
  const C = .25, WH = 2.9, EYE = 1.62, EYEC = 1.0, TS = 1.8, OX = 1, OY = 1, FLH = 54;
  // ---------- дом: 3 этажа (1 этаж, 2 этаж, подвал), лежат друг под другом по оси Z ----------
  // План задан в метрах (по осям стен), клетка карты = 0.25 м, стена = одна клетка (тонкие стены, как в настоящем доме).
  // комната: [буква, x0, y0, x1, y1]; '.' = коридор (куски коридора сливаются в один); двери: [x, y, 'h'|'v', ширина, код, открыта сначала]
  // код двери: d = обычная, 1-7 = дверь с замком (ключ №), E = входная; арки: [x0, y0, x1, y1] (проём без двери)
  const PLAN = [
    { rooms: [['L', 0, 3, 5.6, 5.6], ['D', 6.6, 3, 12, 5.6], ['Y', 0, 6.6, 3, 10], ['A', 3, 6.6, 5.6, 7.6], ['I', 6.6, 6.6, 8, 7.6], ['Q', 9, 5.6, 12, 6.6], ['T', 3, 7.6, 8.4, 10],
        ['W', 8.4, 7.6, 10.2, 8.8], ['J', 8.4, 8.8, 10.2, 10], ['O', 10.2, 7.6, 12, 10], ['K', 12, 0, 17, 4.4], ['U', 12, 4.4, 17, 7.8],
        ['.', 5.6, 3, 6.6, 5.6], ['.', 0, 5.6, 5.6, 6.6], ['.', 5.6, 5.6, 6.6, 6.6], ['.', 6.6, 5.6, 8, 6.6], ['.', 8, 5.6, 9, 7.6], ['.', 9, 6.6, 12, 7.6], ['.', 5.6, 6.6, 6.6, 7.6]],
      doors: [[7.2, 10, 'h', 1.1, 'E'], [5.6, 4.3, 'v', .9, 'd'], [6.6, 4.3, 'v', .9, 'd'], [12, 3.7, 'v', .9, 'd'], [1.5, 6.6, 'h', .9, '3'], [4.3, 6.6, 'h', .8, 'd'], [7.3, 6.6, 'h', .8, 'd'],
        [9.6, 7.6, 'h', .8, 'd'], [11.1, 7.6, 'h', .9, 'd'], [8.4, 9.4, 'v', .8, 'd'], [10.5, 6.6, 'h', .8, '1'], [8.5, 5.6, 'h', .8, 'd'], [12, 6.9, 'v', .9, 'd']],
      arches: [[5.6, 7.6, 6.6, 7.6]],
      wins: [[2.2, 3, 'h', 1.6], [9.3, 3, 'h', 1.8], [14.5, 0, 'h', 1.6], [17, 2.2, 'v', 1.4], [0, 4.4, 'v', 1.2], [0, 8.2, 'v', 1.0], [0, 6.1, 'v', .6], [1.5, 10, 'h', 1.0], [11.1, 10, 'h', 1.4], [12, 9, 'v', 1.2], [14.5, 7.8, 'h', 1.4], [17, 5.2, 'v', .8]] },
    { rooms: [['B', 0, 3, 5.2, 6.2], ['V', 0, 6.2, 3.6, 8.4], ['C', 0, 8.4, 3.6, 10], ['P', 3.6, 6.2, 7, 10], ['.', 5.2, 3, 7, 6.2], ['.', 7, 3, 12, 4.2], ['Z', 7, 4.2, 9.4, 6.6], ['R', 9.4, 4.2, 12, 6.6],
        ['S', 7, 6.6, 12, 10], ['N', 12, 0, 17, 4.4], ['M', 12, 4.4, 17, 7]],
      doors: [[5.2, 4.9, 'v', .9, '4'], [1.8, 6.2, 'h', .8, 'd'], [1.8, 8.4, 'h', .8, 'd'], [8.2, 4.2, 'h', .8, 'd'], [10.7, 4.2, 'h', .9, '2'], [12, 3.6, 'v', .9, 'd'], [12, 5.5, 'v', .9, '7'], [7, 8.3, 'v', .9, 'd', 1]],
      arches: [[5.2, 6.2, 7, 6.2]],
      wins: [[2.2, 3, 'h', 1.6], [9.3, 3, 'h', 1.4], [14.5, 0, 'h', 1.6], [17, 2.2, 'v', 1.4], [0, 4.4, 'v', 1.2], [0, 7.3, 'v', .8], [0, 9.2, 'v', .6], [4.9, 10, 'h', 1.0], [9.5, 10, 'h', 1.8], [12, 8.8, 'v', 1.2], [14.5, 7, 'h', 1.6], [17, 5.7, 'v', 1.2]] },
    { rooms: [['X', 0, 3, 7.4, 5.2], ['F', 7.4, 3, 12, 5.2], ['a', 0, 5.2, 3.6, 10], ['.', 3.6, 5.2, 12, 6.4], ['.', 3.6, 6.4, 4.8, 10], ['b', 4.8, 6.4, 8.4, 10], ['c', 8.4, 6.4, 12, 8.4], ['e', 8.4, 8.4, 12, 10],
        ['h', 12, 4.4, 17, 7], ['g', 12, 7, 17, 11.5]],
      doors: [[3.6, 5.8, 'v', .9, 'd'], [5.5, 5.2, 'h', .9, 'd'], [10, 5.2, 'h', .9, '5'], [4.8, 8, 'v', .9, 'd'], [10.2, 6.4, 'h', .9, 'd'], [8.4, 9.2, 'v', .8, 'd'], [16, 7, 'h', .9, '6']],
      arches: [[3.6, 6.4, 4.8, 6.4], [12, 5.3, 12, 6.3]], wins: [] }];
  // лестницы: r = [x0,y0,x1,y1] в метрах, ld = куда поднимается (-1: на восток, +1: на запад), dest = куда попадает игрок
  const STAIRDEF = [
    { fl: 0, ch: '^', r: [4, 8.75, 6.5, 9.75], ld: -1, label: 'Подняться на 2 этаж', dest: { fl: 1, x: 6.1, y: 8.4, yaw: Math.PI } },
    { fl: 1, ch: 'v', r: [4, 8.75, 6.5, 9.75], ld: 1, label: 'Спуститься на 1 этаж', dest: { fl: 0, x: 3.65, y: 9.25, yaw: Math.PI / 2 } },
    { fl: 0, ch: 'v', r: [13, 4.75, 15.5, 5.75], ld: -1, label: 'Спуститься в подвал', dest: { fl: 2, x: 16.1, y: 5.3, yaw: Math.PI / 2 } },
    { fl: 2, ch: '^', r: [13, 4.75, 15.5, 5.75], ld: 1, label: 'Подняться на 1 этаж', dest: { fl: 0, x: 12.7, y: 5.3, yaw: 0 } }];
  const W = 76, H = FLH * 3;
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
        const cells = []; for (let gy = 0; gy < FLH; gy++) for (let gx = 0; gx < W; gx++) { const px = (gx + .5) * C - OX, py = (gy + .5) * C - OY; if (px >= sd.r[0] && px < sd.r[2] && py >= sd.r[1] && py < sd.r[3]) { g[gy][gx] = sd.ch; cells.push([gx, fl * FLH + gy]); } }
        const xs = cells.map(c => c[0]), ys = cells.map(c => c[1]);
        STAIRS.push({ fl, ch: sd.ch, ld: sd.ld, label: sd.label, dest: sd.dest, cells, gx0: Math.min(...xs), gx1: Math.max(...xs), gy0: Math.min(...ys), gy1: Math.max(...ys) });
      }
      grids.push(g);
    }
    return [].concat(...grids).map(r => r.join(''));
  })();
  const EXIT = (function () { const d = DOORSPEC.find(s => s.ch === 'E'); return d ? { x: d.cells[0][0], y: d.cells[0][1] } : { x: 0, y: 0 }; })();
  const FLN = ['1 этаж', '2 этаж', 'Подвал'];
  const floorOf = z => Math.min(2, Math.max(0, Math.floor(z / C / FLH)));
  const toWorld = (fl, px, py) => [px + OX, fl * FLH * C + py + OY];
  const LINK = {}; for (const st of STAIRS) { const [wx, wz] = toWorld(st.dest.fl, st.dest.x, st.dest.y); st.dx = wx; st.dz = wz; st.dyaw = st.dest.yaw; for (const c of st.cells) LINK[c[1] * W + c[0]] = [Math.floor(wx / C), Math.floor(wz / C)]; st.cx = (st.gx0 + st.gx1 + 1) * C / 2; st.cz = (st.gy0 + st.gy1 + 1) * C / 2; }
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
  const GR = [.66, .66, .63], DK = [.5, .47, .45], WOODF = [.78, .74, .7], PLF = [.5, .5, .5];
  const rm = (n, wall, fl, flc) => ({ n, wall, fl, flc, low: 'furn' });
  const TL = [.62, .6, .66];
  const ROOMS = {
    L: rm('Гостиная', GR, 'wood', WOODF), D: rm('Столовая', GR, 'wood', WOODF), Y: rm('Кабинет', [.58, .6, .56], 'wood', WOODF), A: rm('Гардероб', GR, 'wood', WOODF), I: rm('Чулан', DK, 'wood', WOODF),
    Q: rm('Кладовая', DK, 'wood', WOODF), T: rm('Холл', GR, 'wood', WOODF), W: rm('Туалет', GR, 'plas', TL), J: rm('Подсобка', DK, 'wood', WOODF), O: rm('Зимний сад', [.5, .55, .48], 'plas', [.34, .42, .3]),
    K: rm('Кухня', [.68, .68, .66], 'wood', WOODF), U: rm('Постирочная', GR, 'plas', TL),
    B: rm('Спальня 1', GR, 'wood', WOODF), V: rm('Ванная при спальне', GR, 'plas', TL), C: rm('Гардеробная', GR, 'wood', WOODF), P: rm('Лестничная площадка', GR, 'wood', WOODF), Z: rm('Ванная', GR, 'plas', TL),
    R: rm('Читальная', [.5, .47, .4], 'wood', WOODF), S: rm('Стартовая спальня', [.42, .55, .4], 'wood', WOODF), N: rm('Детская', [.58, .6, .56], 'wood', WOODF), M: rm('Комната для шитья', DK, 'wood', WOODF),
    X: rm('Мастерская', DK, 'plas', PLF), F: rm('Котельная', DK, 'plas', PLF), a: rm('Винный погреб', [.5, .4, .32], 'plas', PLF), b: rm('Холодная кладовая', DK, 'plas', PLF), c: rm('Угольная', [.4, .4, .4], 'plas', PLF),
    e: rm('Корнеплодная', [.5, .45, .38], 'plas', PLF), h: rm('Лестничная', DK, 'plas', PLF), g: rm('Гараж', DK, 'plas', PLF),
    H: rm('Коридор', GR, 'wood', WOODF) };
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
  const B = { wall: [], wood: [], tile: [], plas: [], door: [], furn: [], white: [], ceil: [] };
  const FUR = [], HIDES = [], doors = {}, DL = [], DOORLIST = [], CORR = [];
  const cellCh = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? '#' : MAP[y][x];
  const roomOfCell = (x, y) => { const ch = cellCh(x, y); return ROOMS[ch] ? ch : 'H'; };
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

  function furn(cx, cz, w, d, h, col, tex, o) {
    o = o || {}; const y0 = o.y0 || 0;
    pushBox(B[tex || 'furn'], I4, cx, y0 + h / 2, cz, w, h, d, col, o.e || 0, o.uk);
    if (!o.nocol) FUR.push({ x0: cx - w / 2, z0: cz - d / 2, x1: cx + w / 2, z1: cz + d / 2 });
    if (o.slot && curRoom) (SLOTS[curRoom] = SLOTS[curRoom] || []).push([cx, y0 + h, cz]);
  }
  function stairModel(st) {
    const x0 = st.gx0 * C, x1 = (st.gx1 + 1) * C, z0 = st.gy0 * C, z1 = (st.gy1 + 1) * C, n = st.gx1 - st.gx0 + 1, sw = (x1 - x0) / n, dir = st.ld, zc = (z0 + z1) / 2, wd = z1 - z0, rise = .27;
    const wood = [.5, .36, .24], dk = [.25, .17, .12];
    FUR.push({ x0, z0, x1, z1 });
    if (st.ch === '^') {
      for (let i = 0; i < n; i++) { const xa = dir < 0 ? x0 + i * sw : x1 - (i + 1) * sw, h = (i + 1) * rise; pushBox(B.wood, I4, xa + sw / 2, h / 2, zc, sw, h, wd, wood, 0, .55); }
      const ang = Math.atan2(rise, sw) * (dir < 0 ? 1 : -1), L = Math.hypot(n * sw, n * rise), xm = (x0 + x1) / 2, ym = n * rise / 2 + .95;
      for (const zz of [z0 + .03, z1 - .03]) pushBox(B.furn, M4.mul(M4.T(xm, ym, zz), M4.RZ(ang)), 0, 0, 0, L, .05, .05, dk);
      for (let i = 1; i < n; i += 3) { const xa = dir < 0 ? x0 + i * sw : x1 - (i + 1) * sw, h = (i + 1) * rise; for (const zz of [z0 + .03, z1 - .03]) pushBox(B.furn, I4, xa + sw / 2, h + .45, zz, .04, .9, .04, dk); }
    } else {
      const dep = n * rise;
      quadV(B.plas, [x0, -dep, z1], [x1, -dep, z1], [x1, -dep, z0], [x0, -dep, z0], [0, 1, 0], 0, 0, 1, 1, [.04, .04, .05], 0);
      for (let i = 0; i < n; i++) {
        const xa = dir < 0 ? x0 + i * sw : x1 - (i + 1) * sw, xb = xa + sw, yy = -(i + 1) * rise, c = [.45 - i * .03, .32 - i * .02, .22 - i * .015], xr = dir < 0 ? xa : xb;
        quadV(B.wood, [xa, yy, z1], [xb, yy, z1], [xb, yy, z0], [xa, yy, z0], [0, 1, 0], 0, 0, 1, 1, c, 0);
        quadV(B.wood, [xr, yy, z0], [xr, yy, z1], [xr, yy + rise, z1], [xr, yy + rise, z0], [dir, 0, 0], 0, 0, 1, 1, c, 0);
      }
      const dc = [.12, .1, .1];
      quadV(B.plas, [x0, -dep, z0], [x1, -dep, z0], [x1, 0, z0], [x0, 0, z0], [0, 0, 1], 0, 0, 1, 1, dc, 0);
      quadV(B.plas, [x0, -dep, z1], [x1, -dep, z1], [x1, 0, z1], [x0, 0, z1], [0, 0, -1], 0, 0, 1, 1, dc, 0);
      const xw = dir < 0 ? x1 : x0; quadV(B.plas, [xw, -dep, z0], [xw, -dep, z1], [xw, 0, z1], [xw, 0, z0], [dir, 0, 0], 0, 0, 1, 1, dc, 0);
      for (const zz of [z0 + .03, z1 - .03]) { pushBox(B.furn, I4, (x0 + x1) / 2, 1.0, zz, x1 - x0, .06, .06, dk); for (let i = 0; i <= n; i += 3) pushBox(B.furn, I4, x0 + i * sw, .5, zz, .05, 1.0, .05, dk); }
    }
  }
  // текстурные координаты по мировым координатам, чтобы узор не рвался между клетками
  function build() {
    const wallH = 1.05;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const ch = cellCh(x, y), x0 = x * C, x1 = x0 + C, z0 = y * C, z1 = z0 + C;
      if (ch === '#') {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H || cellCh(nx, ny) === '#') continue;
          const R = ROOMS[roomOfCell(nx, ny)], n = [dx, 0, dy];
          const mk = (y0, y1) => {
            if (dx === 1) return [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]];
            if (dx === -1) return [[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]];
            if (dy === 1) return [[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]];
            return [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]];
          };
          const u0 = dx === 1 ? z0 / TS : dx === -1 ? -z1 / TS : dy === 1 ? -x1 / TS : x0 / TS, u1 = u0 + C / TS;
          const P = mk(0, WH); quadV(B.wall, P[0], P[1], P[2], P[3], n, u0, 0, u1, WH / TS, R.wall, 0);
        }
      } else {
        const R = ROOMS[roomOfCell(x, y)];
        const k = creaky[y * W + x] ? .8 : 1; const fc = [R.flc[0] * k, R.flc[1] * k, R.flc[2] * k];
        if (ch !== 'v') quadV(B[R.fl], [x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1], [0, 1, 0], x0 / TS, z0 / TS, x1 / TS, z1 / TS, fc, 0);
        quadV(B.ceil, [x0, WH, z1], [x1, WH, z1], [x1, WH, z0], [x0, WH, z0], [0, -1, 0], x0 / TS, z0 / TS, x1 / TS, z1 / TS, [.6, .56, .52], 0);
      }
    }
    for (const d of DOORLIST) {
      const wc = [.4, .28, .2], len = d.spanX ? d.x1 - d.x0 : d.z1 - d.z0;
      if (d.spanX) {
        pushBox(B.wall, I4, d.cx, (2.25 + WH) / 2, d.cz, len, WH - 2.25, C, [.8, .75, .65]);
        pushBox(B.furn, I4, d.x0 + .03, 1.12, d.cz, .06, 2.25, C + .03, wc); pushBox(B.furn, I4, d.x1 - .03, 1.12, d.cz, .06, 2.25, C + .03, wc);
      } else {
        pushBox(B.wall, I4, d.cx, (2.25 + WH) / 2, d.cz, C, WH - 2.25, len, [.8, .75, .65]);
        pushBox(B.furn, I4, d.cx, 1.12, d.z0 + .03, C + .03, 2.25, .06, wc); pushBox(B.furn, I4, d.cx, 1.12, d.z1 - .03, C + .03, 2.25, .06, wc);
      }
      if (d.ch === 'E') pushBox(B.white, I4, d.cx, WH / 2, d.z1 + .005, len - .1, WH - .3, .02, [.85, .95, 1], 1);
    }
    for (const st of STAIRS) stairModel(st);
    furnish();
  }
  function furnish() {
    const wd = [.42, .28, .18], wl = [.55, .4, .27], wh = [.9, .9, .88], gr = [.45, .46, .5], rd = [.45, .2, .2], gn = [.15, .4, .18];
    const crate = [.5, .38, .24], HC = [.78, .76, .5], gy = [.42, .43, .4], dkw = [.3, .25, .25], sh = [.78, .77, .72];
    let fli = 0;
    const wx = px => px + OX, wz = py => fli * FLH * C + py + OY;
    const at = (ch, fl) => { curRoom = ch; fli = fl; };
    const F = (px, py, w, d, h, col, tex, o) => furn(wx(px), wz(py), w, d, h, col, tex, o);
    const hide = (px, py, fx, d, w) => {   // шкаф-укрытие у западной (fx=1) или восточной (fx=-1) стены
      const cx = wx(px), cz = wz(py);
      furn(cx, cz, d, w, 2.05, [.36, .24, .16]);
      const ox = fx * (d / 2 + .012);
      pushBox(B.furn, I4, cx + ox, 1.0, cz, .03, 1.8, w * .92, [.3, .19, .12], 0, .3);
      pushBox(B.furn, I4, cx + ox * 1.2, 1.0, cz, .035, 1.85, .03, [.12, .08, .06]);
      pushBox(B.furn, I4, cx + ox * 1.5, 1.0, cz + .1, .05, .12, .05, [.9, .75, .3], .3);
      pushBox(B.furn, I4, cx + ox * 1.5, 1.0, cz - .1, .05, .12, .05, [.9, .75, .3], .3);
      HIDES.push({ x: cx, z: cz, fx, fz: 0, ix: cx + fx * (d / 2 + .6), iz: cz });
    };
    const RUG = (a, b, c, d, col) => quadV(B.furn, [wx(a), .012, wz(b)], [wx(c), .012, wz(b)], [wx(c), .012, wz(d)], [wx(a), .012, wz(d)], [0, 1, 0], 0, 0, (c - a) * .6, (d - b) * .6, col, 0);
    // ===== 1 этаж =====
    at('L', 0);   // гостиная
    F(2.6, 3.5, 1.4, .45, .55, HC, 'furn', { slot: true }); F(2.6, 3.32, 1.2, .05, .7, [.04, .04, .07], 'white', { y0: .55, nocol: true });
    F(2.6, 4.8, 2.0, .7, .8, gy, 'plas', { slot: true }); F(.7, 4.9, .7, .7, .9, gy, 'plas'); F(4.9, 3.5, .5, .5, .6, wl, 'furn', { slot: true }); RUG(1.0, 3.9, 4.4, 4.4, [.5, .15, .15]);
    at('D', 0);   // столовая
    F(9.3, 4.25, 1.7, .6, .78, wd, 'furn', { slot: true }); F(8.2, 4.25, .4, .4, .5, wd); F(10.4, 4.25, .4, .4, .5, wd); F(7.6, 3.5, 1.0, .4, .95, wl, 'furn', { slot: true });
    at('Y', 0);   // кабинет
    F(1.5, 9.25, 1.4, .7, .78, wd, 'furn', { slot: true }); F(1.5, 8.6, .45, .45, .5, [.15, .1, .08]); F(.45, 8.0, .35, 2.2, 2.0, wd); F(2.35, 7.2, .7, .7, .9, gr, 'furn', { slot: true }); RUG(.8, 7.3, 2.2, 8.2, [.3, .15, .12]);
    at('A', 0); F(3.5, 7.0, .4, .4, 1.7, dkw);   // гардероб
    at('I', 0);   // чулан
    at('Q', 0); F(10.5, 5.75, 2.6, .3, 1.8, wd, 'furn', { slot: true });   // кладовая
    at('T', 0);   // холл
    F(8.05, 8.1, .35, 1.2, .9, wl, 'furn', { slot: true }); F(3.4, 7.8, .5, .5, 2.0, wd); RUG(4.2, 7.9, 6.4, 8.5, [.45, .12, .12]);
    at('W', 0); F(8.8, 8.2, .4, .55, .45, wh, 'white'); F(9.8, 8.2, .35, .4, .85, wh, 'white');   // туалет
    at('J', 0); F(9.8, 9.3, .3, .9, 1.8, wd, 'furn', { slot: true });   // подсобка
    at('O', 0); F(11.5, 9.5, .5, .5, 1.2, gn); F(10.6, 9.5, .5, .5, 1.0, gn); F(11.45, 8.4, .35, 1.0, .5, wl, 'furn', { slot: true });   // зимний сад
    at('K', 0);   // кухня
    F(14.4, .6, 4.2, .55, .9, sh, 'plas', { slot: true }); F(16.45, 1.3, .6, .65, 1.9, wh, 'white', { slot: true }); F(14.0, 2.3, 2.0, .8, .9, [.5, .45, .4], 'furn', { slot: true });
    at('U', 0);   // постирочная
    F(16.45, 5.0, .6, .7, .9, wh, 'white', { slot: true }); F(16.45, 6.0, .6, .7, .9, wh, 'white'); F(14.8, 7.35, 3.2, .35, 1.6, wd, 'furn', { slot: true }); F(13.2, 4.75, .6, .6, .35, wl, 'furn');
    // ===== 2 этаж =====
    at('B', 1);   // спальня 1
    F(1.3, 4.1, 2.0, 1.5, .55, wd); F(1.3, 4.1, 1.8, 1.3, .2, [.85, .85, .9], 'white', { y0: .55, nocol: true }); F(2.2, 3.5, 1.6, .5, 1.8, wd, 'furn', { slot: true }); F(.5, 5.4, .5, .5, .55, wl, 'furn', { slot: true }); hide(4.6, 3.8, -1, .7, 1.0); RUG(1.0, 4.9, 3.6, 5.6, [.45, .2, .2]);
    at('V', 1); F(3.0, 7.2, .7, 1.5, .6, wh, 'white'); F(.5, 7.9, .4, .55, .45, wh, 'white'); F(.45, 6.7, .4, .5, .85, wh, 'white');   // ванная при спальне
    at('C', 1); F(1.8, 9.55, 3.0, .4, 1.7, dkw, 'furn', { slot: true });   // гардеробная
    at('P', 1); F(3.9, 7.3, .5, .5, .9, wl, 'furn', { slot: true }); F(3.85, 8.3, .5, .8, .5, wd);   // площадка
    at('Z', 1); F(8.2, 6.0, 1.5, .65, .6, wh, 'white'); F(7.4, 4.8, .4, .55, .45, wh, 'white'); F(8.95, 4.6, .35, .5, .85, wh, 'white');   // ванная
    at('R', 1); F(9.65, 5.5, .3, 1.7, 2.0, wd); F(10.9, 6.0, .7, .7, .9, gr, 'furn', { slot: true }); F(10.4, 5.4, .55, .55, .5, wl, 'furn', { slot: true });   // читальная
    at('S', 1);   // стартовая спальня
    F(10.7, 8.4, 2.0, 1.6, .55, wd); F(10.7, 8.4, 1.8, 1.4, .2, [.85, .85, .9], 'white', { y0: .55, nocol: true }); hide(11.4, 7.1, -1, .7, 1.0); F(8.6, 9.5, 1.6, .5, .9, wl, 'furn', { slot: true }); F(11.3, 9.5, .5, .5, .55, wl, 'furn', { slot: true }); RUG(7.7, 7.3, 9.6, 9.0, [.2, .25, .45]);
    at('N', 1); F(13.0, 1.1, .9, 1.7, .5, [.85, .8, .9], 'white'); F(15.5, .65, 1.2, .5, .6, [.7, .3, .3], 'furn', { slot: true }); hide(16.4, 3.0, -1, .7, 1.4); RUG(13.5, 2.0, 15.5, 3.6, [.4, .5, .7]);   // детская
    at('M', 1); [[13.5, 5.2], [14.2, 6.2], [13.6, 6.4]].forEach(p => F(p[0], p[1], .4, .4, 1.7, [.8, .75, .7], 'furn')); F(15.6, 6.4, 1.8, .6, .8, wd, 'furn', { slot: true }); F(16.5, 5.2, .35, 1.6, 1.8, wl, 'furn', { slot: true });   // шитьё
    // ===== подвал =====
    at('X', 2); F(2.2, 3.55, 3.0, .55, .9, wl, 'furn', { slot: true }); F(1.0, 4.5, .55, .55, .9, crate, 'furn', { slot: true }); hide(6.7, 4.0, -1, .7, 1.4);   // мастерская
    at('F', 2); F(9.0, 3.9, 1.3, 1.3, 1.9, gr, 'plas'); F(11.3, 3.5, .4, .4, 2.0, gr, 'plas'); F(7.9, 4.6, .5, .5, .5, crate, 'furn', { slot: true }); F(11.4, 4.6, .7, .5, .7, wl, 'furn', { slot: true });   // котельная
    at('a', 2); F(.5, 7.5, .5, 3.2, 1.8, wd); F(1.9, 9.5, 2.4, .5, 1.8, wd, 'furn', { slot: true }); F(2.9, 7.5, .8, .8, .9, crate, 'furn', { slot: true });   // винный погреб
    at('b', 2); F(6.3, 6.7, 3.0, .4, 1.8, wd, 'furn', { slot: true }); F(7.8, 7.4, .6, .6, .6, crate, 'furn', { slot: true });   // холодная кладовая
    at('c', 2); F(11.2, 7.5, 1.0, 1.0, .8, [.1, .1, .1], 'plas'); F(8.9, 7.8, .6, .6, .5, crate, 'furn', { slot: true });   // угольная
    at('e', 2); F(11.2, 9.3, .8, .8, .5, crate, 'furn', { slot: true }); F(10.0, 8.8, 2.0, .4, 1.4, wd);   // корнеплодная
    at('h', 2); F(12.5, 4.8, .5, .5, .5, crate, 'furn', { slot: true }); F(16.5, 4.9, .4, .4, 2.0, gr, 'plas');   // лестничная
    at('g', 2);   // гараж: старая убитая машина
    F(14.0, 7.3, 3.0, .35, 1.8, wd, 'furn', { slot: true }); F(16.6, 9.6, .3, 2.0, .9, wd, 'furn', { slot: true }); F(12.7, 10.9, .6, .6, .6, [.05, .05, .05], 'furn'); F(12.7, 7.5, .5, .5, .9, [.2, .3, .45], 'furn');
    {
      const car = [.36, .4, .42], rust = [.45, .24, .1], glass = [.1, .13, .16], tire = [.04, .04, .04];
      furn(wx(14.4), wz(9.4), 4.0, 1.7, .85, car, 'plas', { y0: .25 });
      const cx = wx(14.4), cz = wz(9.4);
      pushBox(B.plas, I4, cx + .55, 1.45, cz, 1.9, .55, 1.5, [.33, .37, .39]);
      pushBox(B.white, I4, cx - .42, 1.45, cz, .03, .42, 1.3, glass, .1); pushBox(B.white, I4, cx + 1.52, 1.45, cz, .03, .42, 1.3, glass, .1);
      pushBox(B.white, I4, cx + .55, 1.45, cz - .76, 1.7, .4, .03, glass, .1); pushBox(B.white, I4, cx + .55, 1.45, cz + .76, 1.7, .4, .03, glass, .1);
      for (const [rx, rz, ra, rb] of [[-.8, -.4, .6, .45], [.6, .55, .5, .35], [1.5, -.5, .4, .3], [-1.4, .3, .35, .4], [.2, -.3, .3, .25]]) pushBox(B.furn, I4, cx + rx, 1.105, cz + rz, ra, .02, rb, rust);
      pushBox(B.furn, I4, cx - 1.25, 1.105, cz, 1.1, .02, 1.4, [.06, .06, .06]); pushBox(B.furn, I4, cx - 1.3, 1.25, cz, .7, .3, .6, [.25, .22, .2]);
      pushBox(B.furn, M4.mul(M4.T(cx - .7, 1.1, cz), M4.RZ(-.95)), -.6, 0, 0, 1.2, .06, 1.5, [.4, .43, .45]);   // поднятый капот
      pushBox(B.furn, I4, cx - 1.98, .55, cz - .5, .05, .15, .25, [.8, .78, .6], .3); pushBox(B.furn, I4, cx - 1.98, .55, cz + .5, .05, .15, .25, [.06, .06, .06]);
      for (const [wxx, wzz, gone] of [[-1.15, -.9, 0], [.9, -.9, 0], [-1.15, .9, 0], [.9, .9, 1]]) {
        if (gone) { pushBox(B.furn, I4, cx + wxx, .2, cz + wzz, .3, .3, .1, [.55, .55, .55]); pushBox(B.furn, I4, cx + wxx, .09, cz + wzz + .12, .3, .18, .2, [.5, .3, .15]); }
        else pushBox(B.furn, I4, cx + wxx, .24, cz + wzz, .62, .48, .22, tire);
      }
      pushBox(B.furn, I4, cx - 1.97, .4, cz, .05, .15, 1.4, [.3, .3, .3]);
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
    };
    const winX = (x, z, nx, w) => {
      const h = 1.1, y = 1.55, xx = x + nx * .04;
      pushBox(B.furn, I4, xx, y + h / 2, z, .08, .1, w + .16, frameC); pushBox(B.furn, I4, xx, y - h / 2, z, .08, .1, w + .16, frameC);
      pushBox(B.furn, I4, xx, y, z - w / 2, .08, h, .1, frameC); pushBox(B.furn, I4, xx, y, z + w / 2, .08, h, .1, frameC);
      pushBox(B.white, I4, xx - nx * .02, y, z, .03, h, w, glassC, .45);
      pushBox(B.furn, I4, xx, y, z, .05, h, .05, [.75, .75, .7]); pushBox(B.furn, I4, xx, y, z, .05, .05, w, [.75, .75, .7]);
    };
    for (let fl = 0; fl < 2; fl++) for (const [px, py, o, w] of PLAN[fl].wins) {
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
  const VS = 'attribute vec3 aP;attribute vec3 aN;attribute vec2 aT;attribute vec4 aC;uniform mat4 uVP;varying vec3 vP;varying vec3 vN;varying vec2 vT;varying vec4 vC;void main(){vP=aP;vN=aN;vT=aT;vC=aC;gl_Position=uVP*vec4(aP,1.0);}';
  const hasD = !!gl.getExtension('OES_standard_derivatives');
  const FS = (hasD ? '#extension GL_OES_standard_derivatives : enable\n#define HASD\n' : '') + '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n' +
    'uniform sampler2D uTex;uniform vec3 uCam;uniform vec3 uFwd;uniform float uFl;uniform vec4 uL[8];uniform float uAmb;uniform float uMode;uniform vec3 uFog;uniform float uBump;uniform float uSpec;uniform float uBright;varying vec3 vP;varying vec3 vN;varying vec2 vT;varying vec4 vC;' +
    'void main(){vec4 t=texture2D(uTex,vT);if(uMode>0.5){gl_FragColor=vec4(vC.rgb,t.a*vC.a);return;}' +
    'vec3 n=normalize(vN);\n' +
    '#ifdef HASD\nif(uBump>0.){float h=dot(t.rgb,vec3(.333))*uBump;vec3 dpx=dFdx(vP),dpy=dFdy(vP);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dpy,n),r2=cross(n,dpx);float det=dot(dpx,r1);vec3 gr=sign(det)*(hx*r1+hy*r2);n=normalize(abs(det)*n-gr);}\n#endif\n' +
    'vec3 col=t.rgb*vC.rgb;vec3 lit=vec3(uAmb)*vec3(.75,.85,1.);vec3 tc=vP-uCam;float dist=length(tc);vec3 dir=tc/dist;vec3 V=-dir;float gls=t.a*uSpec;vec3 sp=vec3(0.);' +
    'for(int i=0;i<8;i++){vec3 d=uL[i].xyz-vP;float dd=dot(d,d);float att=uL[i].w/(1.0+dd*.07+dd*dd*.003);vec3 L=d*inversesqrt(dd+.0001);float nl=max(dot(n,L),0.);lit+=vec3(1.,.82,.58)*att*(.45+.55*nl);if(uSpec>0.)sp+=vec3(1.,.85,.6)*att*pow(max(dot(n,normalize(L+V)),0.),30.)*nl;}' +
    'float cone=smoothstep(.82,.94,dot(dir,uFwd));float fa=uFl*cone*(2.8/(1.+.06*dist*dist));lit+=vec3(1.,.96,.86)*fa*(.55+.45*max(dot(n,V),0.));if(uSpec>0.)sp+=vec3(1.,.96,.88)*fa*pow(max(dot(n,V),0.),26.);' +
    'col*=lit*uBright;col+=sp*gls*.9;col+=vC.rgb*vC.a;col=col/(1.+col*.25);float fog=exp(-dist*.075);col=mix(uFog,col,fog);gl_FragColor=vec4(col,1.);}';
  let glErr = '';
  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { glErr = 'Shader: ' + gl.getShaderInfoLog(s); console.error(glErr); } return s; }
  const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
  const A = { P: gl.getAttribLocation(prog, 'aP'), N: gl.getAttribLocation(prog, 'aN'), T: gl.getAttribLocation(prog, 'aT'), C: gl.getAttribLocation(prog, 'aC') };
  const U = {}; for (const n of ['uVP', 'uTex', 'uCam', 'uFwd', 'uFl', 'uL', 'uAmb', 'uMode', 'uFog', 'uBump', 'uSpec', 'uBright']) U[n] = gl.getUniformLocation(prog, n);
  [A.P, A.N, A.T, A.C].forEach(a => gl.enableVertexAttribArray(a));
  gl.enable(gl.DEPTH_TEST); gl.clearColor(.01, .01, .015, 1);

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
    const d = new Uint8Array(S * S * 4), N = 4, cell = S / N, sd = 5;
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
  for (const k of ['wall', 'wood', 'tile', 'plas', 'door', 'furn', 'white', 'ceil']) TEX[k] = TEX0;
  let texSize = 0, texBusy = '', texProg = 0, texJob = 0;
  function buildTextures(T, done) {
    const job = ++texJob, h = Math.max(64, T >> 1), q = Math.max(64, T >> 2), hh = T >= 1024 ? 512 : h;
    const tasks = [['wall', () => [gWall(T), T]], ['wood', () => [gWood(T, { n: 7, base: [96, 78, 62], seed: 21, knots: 4, worn: 1, gloss: 120 }), T]],
      ['ceil', () => [gWood(h, { n: 5, base: [104, 86, 70], seed: 61, knots: 2, worn: .4, gloss: 40 }), h]], ['tile', () => [gTile(hh), hh]], ['plas', () => [gPlas(hh), hh]],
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
  const lr = ROOMRECT.L, s0 = toWorld(1, 8.6, 8.2);
  const START = { x: s0[0], z: s0[1], yaw: Math.PI / 2 };
  const GSTART = { x: (lr.x0 + lr.x1) / 2, z: (lr.z0 + lr.z1) / 2 };
  const P = { x: START.x, z: START.z, yaw: START.yaw, pitch: 0, eye: EYE, crouch: false, fl: true, hidden: null, step: 0, bob: 0, moving: false, run: false, inCell: -1 };
  const G = { x: GSTART.x, z: GSTART.z, yaw: 0, state: 'patrol', path: [], pi: 0, wait: 1, notice: 0, lost: 0, last: null, anim: 0, stepT: 0, stuck: 0, stuckT: 0, hideWit: false, chk: 0, look: 0, stairFollow: 0 };
  let items = [], lives = 3, got = [0, 0, 0, 0, 0, 0, 0, 0, 0], mode = 'menu', modeT = 0, noiseLvl = 0, tAll = 0, caughtN = 0, playT = 0, shake = 0, flash = 0, toasts = [], redPulse = 0, hbT = 0, wins = 0, stairFade = 0;
  try { wins = Number(localStorage.getItem('grannyWins')) || 0; } catch (e) {}
  const roomName = () => ROOMS[roomOfCell(Math.floor(P.x / C), Math.floor(P.z / C))].n;
  function resetGame() {
    DIFF = DIFFS[diffI]; lives = DIFF.lives; got = [0, 0, 0, 0, 0, 0, 0, 0, 0]; caughtN = 0; playT = 0; toasts = [];
    for (const d of DOORLIST) { d.open = 0; d.target = 0; d.locked = d.ch !== 'd'; }
    items = [1, 2, 3, 4, 5, 6, 7, 8].map(id => { const rc = KEYROOM[id][Math.random() * KEYROOM[id].length | 0], sl = SLOTS[rc], s = sl[Math.random() * sl.length | 0]; return { id, x: s[0], y: s[1], z: s[2], taken: false }; });
    respawn(); toast(practice ? 'Практика: бабки в доме нет, все двери открываются без ключей.' : 'Найди 8 ключей на трёх этажах и сбеги. Бабка слышит шаги!');
  }
  function respawn() {
    Object.assign(P, { x: START.x, z: START.z, yaw: START.yaw, pitch: 0, hidden: null, crouch: false, eye: EYE });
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
      for (const [dx, dy] of DIRS) { const nx = cx + dx, ny = cy + dy; if (!gpass(nx, ny)) continue; const id = ny * W + nx; if (prev[id] !== -2) continue; prev[id] = cur; q.push(id); }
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
    const ex = P.x, ey = P.eye, ez = P.z, fx = Math.sin(P.yaw) * Math.cos(P.pitch), fy = Math.sin(P.pitch), fz = Math.cos(P.yaw) * Math.cos(P.pitch);
    let best = null, bs = 1e9; const test = (x, y, z, rng, mind, obj) => { const dx = x - ex, dy = y - ey, dz = z - ez, d = Math.hypot(dx, dy, dz); if (d > rng) return; const dot = (dx * fx + dy * fy + dz * fz) / d; if (dot < mind && d > .8) return; const sc = d - dot * 2; if (sc < bs) { bs = sc; best = obj; } };
    if (P.hidden) return { t: 'exit' };
    for (const it of items) if (!it.taken) test(it.x, it.y, it.z, 2.3, .93, { t: 'item', it });
    for (const d of DOORLIST) test(d.cx, 1.1, d.cz, 2.9, .8, { t: 'door', d });
    for (const h of HIDES) test(h.x, 1.0, h.z, 2.6, .8, { t: 'hide', h });
    for (const st of STAIRS) test(st.cx, 1.0, st.cz, 3.1, .78, { t: 'stair', st });
    return best;
  }
  function useStair(st) {
        const chasing = G.state === 'chase' && Math.hypot(P.x - G.x, P.z - G.z) < 14;
    P.x = st.dx; P.z = st.dz; P.yaw = st.dyaw; P.pitch = 0; stairFade = 1; SFX.creak(); makeNoise(P.x, P.z, 5);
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
      if (d.locked) { if (practice || got[d.key] === 1) { d.locked = false; if (!practice) got[d.key] = 2; d.target = 1; SFX.lock(); SFX.door(); makeNoise(d.cx, d.cz, 5); toast('Открыто!'); } else { SFX.lock(); makeNoise(d.cx, d.cz, 3); toast(d.ch === 'E' ? 'Входная дверь заперта. Нужен золотой ключ' : 'Заперто. Нужен ' + KEYS[d.key].n.toLowerCase()); } return; }
      if (d.target === 1) { if (Math.hypot(P.x - d.cx, P.z - d.cz) < 1.1 || Math.hypot(G.x - d.cx, G.z - d.cz) < 1.1) { toast('Дверь не закрыть'); return; } d.target = 0; } else d.target = 1;
      SFX.door(); makeNoise(d.cx, d.cz, 6);
    }
  }
  function prompt() {
    const t = nearestTarget(); if (!t) return ''; if (t.t === 'exit') return 'Выйти из шкафа'; if (t.t === 'stair') return t.st.label;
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
    for (const d of DOORLIST) { if (d.open !== d.target) { const s = dt * 1.8; d.open = d.target > d.open ? Math.min(d.target, d.open + s) : Math.max(d.target, d.open - s); } }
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
    const sx = shake ? (Math.random() - .5) * .05 * shake : 0, bob = P.moving && !P.hidden ? Math.sin(P.bob) * (P.run ? .045 : .025) : 0;
    const ex = P.x + sx, ey = P.eye + bob + (mode === 'caught' ? -Math.min(.5, modeT) * .9 : 0), ez = P.z;
    const pit = P.pitch, fx = Math.sin(P.yaw) * Math.cos(pit), fy = Math.sin(pit), fz = Math.cos(P.yaw) * Math.cos(pit);
    const VP = M4.mul(M4.persp(GFX.fov * Math.PI / 180, gc.width / gc.height, .05, 70), M4.look([ex, ey, ez], [ex + fx, ey + fy, ez + fz], [0, 1, 0]));
    gl.uniformMatrix4fv(U.uVP, false, new Float32Array(VP)); gl.uniform3f(U.uCam, ex, ey, ez); gl.uniform3f(U.uFwd, fx, fy, fz); gl.uniform1f(U.uFl, (P.fl && mode !== 'caught') ? 1 : 0);
    gl.uniform1f(U.uBump, hasD ? [0, .004, .0075][GFX.bump] : 0); gl.uniform1f(U.uSpec, GFX.spec ? 1 : 0); gl.uniform1f(U.uBright, GFX.bright); gl.uniform1f(U.uAmb, .16); gl.uniform1i(U.uTex, 0); gl.uniform3f(U.uFog, .01, .01, .015); gl.uniform1f(U.uMode, 0);
    const ls = (mode === 'caught' ? DL.concat([{ x: ex + fx * .3, y: ey + .25, z: ez + fz * .3, I: .6, ph: 0, f: 0 }]) : DL).map(l => { const d = Math.hypot(l.x - ex, l.z - ez); let I = l.I; const fl = l.f ? (Math.sin(tAll * 23 + l.ph) > .6 ? .2 : 1) * (.7 + .3 * Math.sin(tAll * 7 + l.ph)) : 1; return { l, d, I: I * fl * .9 }; }).sort((a, b) => a.d - b.d).slice(0, 8);
    const la = new Float32Array(32); ls.forEach((o, i) => { la[i * 4] = o.l.x; la[i * 4 + 1] = o.l.y; la[i * 4 + 2] = o.l.z; la[i * 4 + 3] = o.I; }); gl.uniform4fv(U.uL, la);
    gl.disable(gl.BLEND); drawStatic();
    const dy = { white: [], door: [] }, dg = []; drawDoorsDyn(dy);
    const rgt = [-fz, 0, fx], rl = Math.hypot(rgt[0], rgt[2]) || 1; const r = [rgt[0] / rl, 0, rgt[2] / rl];
    const cam = { r, u: [0, 1, 0] };
    const gm = G.x, gz2 = G.z; if (!practice) drawGranny(dy.white);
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
    if (stairFade > 0) { hx.fillStyle = 'rgba(0,0,0,' + Math.min(1, stairFade) + ')'; hx.fillRect(0, 0, cw, ch); }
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
