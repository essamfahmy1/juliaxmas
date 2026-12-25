/* The knitting machine. Everything drawn on the site is a grid of letters,
   one letter per stitch, and each stitch is painted as a little woolly V. */

const YARN = {
  p: '#f8bfd0', P: '#fbd9e3', u: '#e79db4', h: '#ef7f9f', q: '#f293a8',
  b: '#a9d4ee', B: '#cbe6f6', v: '#6aa9d3', d: '#34507e', D: '#263c63',
  c: '#fdf1dc', w: '#fffdf8', S: '#dbe1ea',
  r: '#d9364c', R: '#ab2339', g: '#45936d', G: '#2f7455', e: '#235a43',
  k: '#4b2439', x: '#3b3440', y: '#f7cd55', Y: '#fbe7a4',
  o: '#f2994a', O: '#d97428', n: '#8f5836', N: '#ce8a56',
  m: '#a9c766', M: '#7fa143', t: '#e0a85f', s: '#f3dcae',
};

const code = (c) => c.charCodeAt(0);

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const target = amt < 0 ? [60, 18, 48] : [255, 255, 255];
  const a = Math.abs(amt);
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v + (target[i] - v) * a));
  return `rgb(${ch})`;
}

const hash = (x, y) => {
  let n = (x * 374761393 + y * 668265263) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};

/* ---------- 5x7 letters, one byte per column, lowest bit on top ---------- */
const LETTERS = {
  A: '7E1111117E', B: '7F49494936', C: '3E41414122', D: '7F4141221C', E: '7F49494941',
  F: '7F09090901', G: '3E4149497A', H: '7F0808087F', I: '417F41', J: '2040413F01',
  K: '7F08142241', L: '7F40404040', M: '7F020C027F', N: '7F0408107F', O: '3E4141413E',
  P: '7F09090906', Q: '3E4151215E', R: '7F09192946', S: '4649494931', T: '01017F0101',
  U: '3F4040403F', V: '1F2040201F', W: '3F4038403F', X: '6314081463', Y: '0708700807',
  Z: '6151494543', 0: '3E5149453E', 1: '427F40', 2: '4261514946', 3: '2141454B31',
  4: '1814127F10', 5: '2745454539', 6: '3C4A494930', 7: '0171090503', 8: '3649494936',
  9: '064949291E', '!': '5F', '.': '40', "'": '03', '?': '0201510906', '-': '080808', ' ': '0000',
  '<': '0E1F3E1F0E',
};
const glyph = (c) => (LETTERS[c] || LETTERS[' ']).match(/../g).map((b) => parseInt(b, 16));
const textWidth = (str, scale = 1) =>
  ([...str].reduce((n, c) => n + glyph(c).length + 1, 0) - 1) * scale;

/* ---------- a grid of stitches ---------- */
class Grid {
  constructor(w, h, fill) {
    this.w = w; this.h = h;
    this.d = new Uint8Array(w * h);
    if (fill) this.d.fill(code(fill));
  }
  copy() { const g = new Grid(this.w, this.h); g.d.set(this.d); return g; }
  set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.d[y * this.w + x] = c ? code(c) : 0;
  }
  get(x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return '';
    const v = this.d[y * this.w + x];
    return v ? String.fromCharCode(v) : '';
  }
  rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof c === 'function' ? c(i, j) : c;
      if (v !== undefined) this.set(x + i, y + j, v);
    }
  }
  oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) {
        const v = typeof c === 'function' ? c(x, y) : c;
        if (v !== undefined) this.set(x, y, v);
      }
    }
  }
  line(x0, y0, x1, y1, c, thick = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (thick <= 1) this.set(x, y, c); else this.oval(x, y, thick / 2, thick / 2, c);
    }
  }
  sprite(rows, x, y, { map, scale = 1, max = Infinity, flip = false } = {}) {
    x = Math.round(x); y = Math.round(y);
    rows.forEach((row, j) => {
      if (j >= max) return;
      for (let i = 0; i < row.length; i++) {
        let c = row[flip ? row.length - 1 - i : i];
        if (c === '.') continue;
        if (typeof map === 'function') c = map(c, i, j); else if (map && map[c]) c = map[c];
        if (!c) continue;
        if (scale === 1) this.set(x + i, y + j, c); else this.rect(x + i * scale, y + j * scale, scale, scale, c);
      }
    });
  }
  text(str, x, y, c, scale = 1) {
    for (const ch of str) {
      const cols = glyph(ch);
      cols.forEach((bits, i) => {
        for (let j = 0; j < 7; j++) if (bits & (1 << j)) this.rect(x + i * scale, y + j * scale, scale, scale, c);
      });
      x += (cols.length + 1) * scale;
    }
  }
  /* centred lettering with an outline, so it reads on any pattern */
  title(str, cx, y, scale, fill, edge) {
    const x = Math.round(cx - textWidth(str, scale) / 2);
    for (let dy = -1; dy <= 2; dy++) for (let dx = -1; dx <= 1; dx++) this.text(str, x + dx, y + dy, edge, scale);
    this.text(str, x, y, fill, scale);
  }
  /* repeat a small motif across the whole width */
  band(rows, y, fg, bg, offset = 0) {
    const w = rows[0].length;
    const shift = Math.floor((this.w % w) / 2) - offset;
    for (let j = 0; j < rows.length; j++) for (let x = 0; x < this.w; x++) {
      const c = rows[j][(((x - shift) % w) + w) % w];
      this.set(x, y + j, c === '#' ? fg : bg);
    }
  }
}

/* ---------- painting stitches ---------- */
function gauge(fit) { // fit: small enough stitches that the greeting fits on one screen
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const vw = document.documentElement.clientWidth;
  const css = vw < 700 ? 5 : Math.min(9, Math.max(6, fit ? Math.min(vw / 180, innerHeight / 136) : vw / 180));
  return needle(css, dpr);
}
function needle(css, dpr = Math.min(window.devicePixelRatio || 1, 3)) {
  const W = Math.max(4, Math.round(css * dpr));
  const H = Math.round(W * 0.86);
  return { W, H, w: W / dpr, h: H / dpr };
}

const tiles = new Map();
function leg(ctx, W, H, top, hex, side, v) {
  const cx = side < 0 ? W * 0.27 : W * 0.73;
  ctx.save();
  ctx.translate(cx, top + H * 0.72);
  ctx.rotate(side * 0.36);
  const g = ctx.createLinearGradient(-W * 0.24, 0, W * 0.24, 0);
  g.addColorStop(0, shade(hex, side < 0 ? 0.24 : 0.05));
  g.addColorStop(0.55, shade(hex, v));
  g.addColorStop(1, shade(hex, -0.14));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, W * 0.245, H * 0.76, 0, 0, 7);
  ctx.fill();
  ctx.restore();
}
/* A stitch hangs down into the row below, so a tile depends on two colours. */
function tile(W, H, up, cur, variant) {
  const key = `${W},${up},${cur},${variant}`;
  let c = tiles.get(key);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const v = [0, 0.05, -0.04][variant];
  if (cur) {
    const hex = YARN[String.fromCharCode(cur)] || '#ff00ff';
    ctx.fillStyle = shade(hex, -0.3);
    ctx.fillRect(0, 0, W, H);
    leg(ctx, W, H, 0, hex, -1, v); leg(ctx, W, H, 0, hex, 1, v);
  }
  if (up) {
    const hex = YARN[String.fromCharCode(up)] || '#ff00ff';
    leg(ctx, W, H, -H, hex, -1, 0); leg(ctx, W, H, -H, hex, 1, 0);
  }
  tiles.set(key, c);
  return c;
}

/* A piece of fabric. paint() only re-knits the stitches that changed. */
class Cloth {
  constructor(w, h, n) {
    this.w = w; this.h = h; this.n = n;
    this.el = document.createElement('canvas');
    this.el.className = 'cloth';
    this.el.setAttribute('aria-hidden', 'true');
    this.el.width = w * n.W;
    this.el.height = (h + 1) * n.H;
    this.el.style.width = w * n.w + 'px';
    this.el.style.height = (h + 1) * n.h + 'px';
    this.ctx = this.el.getContext('2d');
    this.shown = new Uint8Array(w * h);
  }
  paint(grid) {
    const { w, h, shown, ctx } = this, { W, H } = this.n, d = grid.d;
    for (let y = 0; y <= h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const cur = y < h ? d[i] : 0, up = y ? d[i - w] : 0;
      if ((y < h && cur !== shown[i]) || (y && up !== shown[i - w])) {
        ctx.clearRect(x * W, y * H, W, H);
        if (cur || up) ctx.drawImage(tile(W, H, up, cur, (hash(x, y) * 3) | 0), x * W, y * H);
      }
    }
    shown.set(d);
  }
}
const knitted = (grid, css) => {
  const c = new Cloth(grid.w, grid.h, css ? needle(css) : gauge());
  c.paint(grid);
  return c.el;
};

/* ---------- scenes: one per section, stacked into a single sweater ---------- */
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const scenes = [];

class Scene {
  constructor(id, def) {
    this.host = document.getElementById(id);
    this.def = def; this.fps = def.fps || 8; this.last = 0; this.visible = false;
    this.mount = document.createElement('div');
    this.mount.className = 'fabric';
    this.host.prepend(this.mount);
    scenes.push(this);
    new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible) this.frame(performance.now());
    }, { rootMargin: '30% 0px' }).observe(this.host);
  }
  layout() {
    const n = gauge(this.def.fit);
    this.n = n;
    this.cols = Math.ceil(document.documentElement.clientWidth / n.w);
    this.cx = Math.floor(document.documentElement.clientWidth / n.w / 2);
    this.wide = this.cols >= 130;
    this.rows = Math.ceil(this.def.rows(this));
    this.host.style.height = this.rows * n.h + 'px';
    this.base = new Grid(this.cols, this.rows, 'p');
    this.def.base(this.base, this);
    this.cloth = new Cloth(this.cols, this.rows, n);
    this.mount.replaceChildren(this.cloth.el);
    if (this.def.place) this.def.place(this);
    if (this.visible) this.frame(performance.now());
  }
  /* pin a real element onto the wool, measured in stitches */
  pin(el, x, y, w, h) {
    el.style.left = x * this.n.w + 'px';
    el.style.top = y * this.n.h + 'px';
    if (w) el.style.width = w * this.n.w + 'px';
    if (h) el.style.height = h * this.n.h + 'px';
  }
  px(rows) { return rows * this.n.h; }
  toRows(px) { return Math.ceil(px / this.n.h); }
  frame(t) {
    if (!this.cloth) return;
    this.last = t;
    const g = this.base.copy();
    if (this.def.draw) this.def.draw(g, CALM ? 0 : t / 1000, this);
    this.cloth.paint(g);
  }
}

let laidOutFor = 0;
function layoutAll(force) {
  const vw = document.documentElement.clientWidth;
  if (!force && vw === laidOutFor) return;
  laidOutFor = vw;
  scenes.forEach((s) => s.layout());
}
async function startKnitting() {
  // label sizes depend on the lettering, so give the font a moment before casting on
  const font = document.fonts ? Promise.all(['500', '700'].map((w) => document.fonts.load(w + ' 16px Mali'))).catch(() => {}) : Promise.resolve();
  let late = false;
  await Promise.race([font, new Promise((r) => setTimeout(() => { late = true; r(); }, 700))]);
  layoutAll(true);
  if (late) font.then(() => layoutAll(true));
  let timer;
  addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(layoutAll, 150); });
  (function loop(t) {
    if (!document.querySelector('dialog[open]')) for (const s of scenes) if (s.visible && t - s.last >= 1000 / s.fps) s.frame(t);
    requestAnimationFrame(loop);
  })(performance.now());
}
