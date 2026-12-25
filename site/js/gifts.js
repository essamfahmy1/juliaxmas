/* What is inside each present. Every opener fills the card and returns a cleanup function. */

function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && k !== 'style') el[k] = v;
    else el.setAttribute(k, v);
  }
  el.append(...kids);
  return el;
}

/* handfuls of loose stitches */
function burst(x, y, colours = 'phbryw', count = 46) {
  if (CALM) return;
  const parent = document.querySelector('dialog[open]') || document.body;
  const c = h('canvas', { className: 'burst' }), dpr = Math.min(devicePixelRatio || 1, 2);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  parent.append(c);
  const ctx = c.getContext('2d');
  ctx.scale(dpr, dpr);
  const bits = Array.from({ length: count }, (_, i) => {
    const a = Math.random() * 6.3, v = 3 + Math.random() * 8;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, r: Math.random() * 6, s: 5 + Math.random() * 6, col: YARN[colours[i % colours.length]] };
  });
  let n = 0;
  (function step() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const b of bits) {
      b.x += b.vx; b.y += b.vy; b.vy += 0.32; b.vx *= 0.985; b.r += b.vx * 0.03;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const [w, col] of [[b.s * 0.75, YARN.k], [b.s * 0.45, b.col]]) {
        ctx.lineWidth = w; ctx.strokeStyle = col;
        ctx.beginPath(); ctx.moveTo(-b.s * 0.6, -b.s * 0.6); ctx.lineTo(0, b.s * 0.5); ctx.lineTo(b.s * 0.6, -b.s * 0.6); ctx.stroke();
      }
      ctx.restore();
    }
    if (n++ < 100) requestAnimationFrame(step); else c.remove();
  })();
}
const burstFrom = (el, colours, count) => {
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, colours, count);
};

/* a small animated piece of knitting for inside a card */
function moving(w, hgt, css, draw, fps = 8) {
  const cloth = new Cloth(w, hgt, needle(css));
  const redraw = () => cloth.paint(draw(CALM ? 0 : performance.now() / 1000));
  redraw();
  const timer = CALM ? 0 : setInterval(redraw, 1000 / fps);
  return { el: cloth.el, redraw, stop: () => clearInterval(timer) };
}
const cardStitch = () => (innerWidth < 480 ? 5 : 7);

const INSIDE = {
  buldak(body) {
    const art = moving(44, 38, cardStitch(), (t) => bowl('buldak', t));
    const { text, poem } = CONFIG.buldak;
    body.append(h('div', { className: 'art' }, art.el), ...text.map((t) => h('p', {}, t)),
      h('p', { className: 'poem' }, ...poem.flatMap((l) => [l, h('br')])));
    return art.stop;
  },

  sushi(body) {
    const { reasons, hint, done } = CONFIG.sushi;
    const belt = h('div', { className: 'belt' });
    const says = h('p', { className: 'says', role: 'status' }, hint);
    let left = reasons.length, hover = false, raf;
    const gap = 122, loop = reasons.length * gap;
    const plates = reasons.map((reason, i) => {
      const rows = SUSHI[i % SUSHI.length], g = new Grid(rows[0].length, rows.length);
      g.sprite(rows, 0, 0);
      const b = h('button', { className: 'plate', type: 'button', onclick() {
        if (b.disabled) return;
        b.disabled = true; b.firstChild.remove(); left--;
        Sound.pop(); burstFrom(b, 'owgx', 14);
        says.textContent = left ? reason : `${reason} ${done}`;
        says.classList.remove('pop'); void says.offsetWidth; says.classList.add('pop');
        const next = plates.find((p) => !p.disabled);
        if (next && document.activeElement === document.body) next.focus({ preventScroll: true });
      } }, knitted(g, 5));
      b.setAttribute('aria-label', `Plate ${i + 1}`);
      belt.append(b);
      return b;
    });
    body.append(belt, says);
    if (CALM) { belt.classList.add('still'); return () => {}; }
    belt.addEventListener('pointerenter', (e) => { hover = e.pointerType === 'mouse'; });
    belt.addEventListener('pointerleave', () => { hover = false; });
    let x = 0, last = performance.now();
    (function roll(t) {
      const dt = Math.min(50, t - last); last = t;
      if (!hover && !belt.querySelector(':focus-visible')) x += dt * 0.045;
      plates.forEach((p, i) => { p.style.transform = `translateX(${((((i * gap - x) % loop) + loop) % loop) - gap}px)`; });
      belt.style.setProperty('--roll', `${-x}px`);
      raf = requestAnimationFrame(roll);
    })(last);
    return () => cancelAnimationFrame(raf);
  },

  matcha(body) {
    const size = 46, tall = 50, css = cardStitch() + 1, foam = new Uint8Array(size * tall);
    let total = 0, finished = false, px = 23, py = 24, heart = 0;
    const inside = (x, y) => ((x - 22.5) / 18.5) ** 2 + ((y - 24.5) / 21) ** 2 <= 1;
    let area = 0;
    for (let y = 0; y < tall; y++) for (let x = 0; x < size; x++) if (inside(x, y)) area++;
    const art = moving(size, tall, css, (t) => {
      const g = new Grid(size, tall);
      g.oval(22.5, 24.5, 22.4, 24.6, 'k'); g.oval(22.5, 24.5, 21.2, 23.4, 'P'); g.oval(22.5, 24.5, 19.6, 22, 'u');
      for (let y = 0; y < tall; y++) for (let x = 0; x < size; x++) if (inside(x, y)) {
        const f = foam[y * size + x];
        const swirl = Math.sin(Math.hypot(x - 22, (y - 24) * 0.88) * 0.9 + Math.atan2(y - 24, x - 22) * 2 - t * 2) > 0.5;
        g.set(x, y, f > 1 ? (hash(x, y) > 0.86 ? 'Y' : 'm') : f ? (hash(x, y) > 0.5 ? 'm' : 'M') : swirl ? 'G' : 'g');
      }
      if (finished) { // latte art
        heart = Math.min(1.15, heart + 0.09);
        for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) {
          const a = x / (10.5 * heart), b = -(y * 0.88) / (10.5 * heart) + 0.15;
          if ((a * a + b * b - 0.8) ** 3 - a * a * b ** 3 * 1.6 < 0) g.set(22.5 + x, 24 + y, 'w');
        }
      } else { // bamboo whisk
        for (let i = -3; i <= 3; i++) g.line(px + i * 0.6, py - 7, px + i * 1.2, py, i % 2 ? 's' : 't');
        g.rect(px - 2, py - 14, 5, 8, (x) => (x === 0 || x === 4 ? 'n' : 's'));
        g.rect(px - 2, py - 8, 5, 1, 'k');
      }
      return g;
    }, 14);
    const says = h('p', { role: 'status' }, CONFIG.matcha.hint);
    const button = h('button', { className: 'sewn', type: 'button', onclick() { for (let i = 0; i < 9; i++) froth(8 + Math.random() * 30, 8 + Math.random() * 34, 6); } }, 'Whisk for me, I am tired');
    function froth(x, y, r) {
      if (finished) return;
      px = x; py = y;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const a = Math.round(x + i), b = Math.round(y + j);
        if (i * i + j * j <= r * r && a >= 0 && a < size && b >= 0 && b < tall && inside(a, b) && foam[b * size + a] < 2 && Math.random() < 0.5) { foam[b * size + a]++; total++; }
      }
      if (total > area * 1.35) {
        finished = true; foam.fill(2); says.textContent = CONFIG.matcha.done; button.remove();
        Sound.tada(); burstFrom(art.el, 'mMwY');
      }
      if (CALM) art.redraw(); // otherwise the timer picks it up
    }
    let lastSound = 0, from = null;
    art.el.addEventListener('pointerleave', () => { from = null; });
    art.el.classList.add('rub');
    art.el.addEventListener('pointermove', (e) => {
      const r = art.el.getBoundingClientRect();
      const to = [((e.clientX - r.left) / r.width) * size, ((e.clientY - r.top) / r.height) * (tall + 1)];
      from = from || to;
      const steps = Math.min(12, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 4)) || 1; // fill in fast strokes
      for (let i = 1; i <= steps; i++) froth(lerp(from[0], to[0], i / steps), lerp(from[1], to[1], i / steps), 5);
      from = to;
      if (!finished && e.timeStamp - lastSound > 110) { lastSound = e.timeStamp; Sound.zip((total / area) * 6); }
    });
    body.append(h('div', { className: 'art' }, art.el), says, button);
    return art.stop;
  },

  pho(body) {
    const art = moving(44, 38, cardStitch() - 1, (t) => bowl('pho', t));
    const claimed = Store.get('coupons', []);
    const list = h('ul', { className: 'coupons' }, ...CONFIG.pho.coupons.map((text, i) => {
      const b = h('button', { type: 'button', onclick() {
        if (claimed.includes(i)) return;
        claimed.push(i); Store.set('coupons', claimed);
        b.classList.add('claimed'); b.setAttribute('aria-pressed', 'true');
        Sound.thud(); burstFrom(b, 'rwp', 20);
      } }, text);
      b.setAttribute('aria-pressed', String(claimed.includes(i)));
      if (claimed.includes(i)) b.classList.add('claimed');
      return h('li', {}, b);
    }));
    body.append(h('div', { className: 'art' }, art.el), h('p', {}, CONFIG.pho.hint), list);
    return art.stop;
  },

  cheesecake(body) {
    const { wishes, hint, done } = CONFIG.cheesecake, n = wishes.length, eaten = new Set();
    const slot = (x, y) => Math.floor((((Math.atan2(y, x) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2)) * n);
    const size = 48, tall = 56;
    const art = moving(size, tall, cardStitch() - 0.5, () => {
      const g = new Grid(size, tall), cx = 23.5, cy = 25.5;
      g.oval(cx, cy + 1, 23.4, 26, 'k'); g.oval(cx, cy + 1, 22.2, 24.8, 'b'); g.oval(cx, cy + 1, 20.6, 23, 'B');
      for (let y = -24; y <= 26; y++) for (let x = -21; x <= 21; x++) {
        const yy = y * 0.88, r = Math.hypot(x + 0.5, yy), th = Math.atan2(yy, x + 0.5), s = slot(x + 0.5, yy);
        if (r > 19.4) continue;
        if (eaten.has(s)) { if (hash(x + 50, y + 50) > 0.965) g.set(cx + x, cy + y, 't'); continue; }
        const off = ((((th + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2)) * n) % 1, edge = Math.min(off, 1 - off) * r;
        let c = r > 17 ? 't' : r > 14.4 ? 'w' : 'Y';
        if (r > 18.4 || edge < 0.55) c = 'n';
        const mid = ((s + 0.5) / n) * Math.PI * 2, d = Math.hypot(x + 0.5 - Math.cos(mid) * 10.5, yy - Math.sin(mid) * 10.5);
        if (d < 3.4) c = 'w';
        if (d < 2.5) c = hash(x, y) > 0.85 ? 'Y' : 'r';
        g.set(cx + x, cy + y, c);
      }
      return g;
    }, 2);
    const says = h('p', { className: 'says', role: 'status' }, hint);
    const button = h('button', { className: 'sewn', type: 'button', onclick() { for (let i = 0; i < n; i++) if (!eaten.has(i)) return eat(i); } }, 'Another slice');
    function eat(i) {
      if (eaten.has(i)) return;
      says.textContent = wishes[eaten.size];
      eaten.add(i); Sound.pop(); art.redraw();
      if (eaten.size === n) { says.textContent += ' ' + done; button.remove(); burstFrom(art.el, 'Yrwt'); Sound.tada(); }
    }
    art.el.classList.add('tap');
    art.el.addEventListener('click', (e) => {
      const r = art.el.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * size - 24, y = (((e.clientY - r.top) / r.height) * (tall + 1) - 26) * 0.88;
      if (Math.hypot(x, y) < 22) eat(slot(x, y));
    });
    body.append(h('div', { className: 'art' }, art.el), says, button);
    return art.stop;
  },

  letter(body) {
    const size = 19, css = cardStitch();
    const art = moving(size + 2, 16, css, (t) => {
      const g = new Grid(size + 2, 16);
      g.sprite(BIG_HEART, 1, Math.sin(t * 5) > 0.4 ? 0 : 1);
      return g;
    });
    body.classList.add('letter');
    body.append(...CONFIG.letter.text.map((t) => h('p', {}, t)), h('p', { className: 'sign' }, CONFIG.signature), h('div', { className: 'art small' }, art.el));
    return () => { art.stop(); body.classList.remove('letter'); };
  },
};

const GIFTS = [
  { id: 'buldak', tag: 'spicy', art: { a: 'p', b: 'P', wrap: 'checks', bow: 'r', h: 14 } },
  { id: 'sushi', tag: 'raw', art: { a: 'x', b: 'w', wrap: 'dots', bow: 'o', h: 11 } },
  { id: 'matcha', tag: 'shake well', art: { a: 'M', b: 'm', wrap: 'stripes', bow: 'w', h: 17 } },
  { id: 'pho', tag: 'hot!!', art: { a: 'b', b: 'w', wrap: 'waves', bow: 'h', h: 15 } },
  { id: 'cheesecake', tag: 'fragile', art: { a: 'Y', b: 'r', wrap: 'dots', bow: 'b', h: 12 } },
  { id: 'letter', tag: 'open last', art: { a: 'r', b: 'p', wrap: 'crosses', bow: 'w', h: 16 } },
];

const Store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('sweater-' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('sweater-' + k, JSON.stringify(v)); } catch { /* private mode, fine */ } },
};
