const $ = (id) => document.getElementById(id);
const pointer = { x: innerWidth / 2, y: innerHeight / 2 };
addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
const now = () => performance.now() / 1000;
const pickScale = (cols, str, max) => Math.max(1, Math.min(max, Math.floor((cols - 8) / textWidth(str))));
const lerp = (a, b, t) => a + (b - a) * t;

/* ================= 1. the chest: collar, lights, reindeer cat ================= */
const chest = { on: false, beat: 0, boop: -9 };

const chestScene = new Scene('chest', {
  fps: 10, fit: true,
  rows(k) {
    k.neck = k.wide ? { rx: 36, ry: 21 } : { rx: 27, ry: 25 };
    k.lines = k.wide ? ['MERRY CHRISTMAS'] : ['MERRY', 'CHRISTMAS'];
    k.textY = k.neck.ry + (k.wide ? 25 : 27);
    k.catY = k.textY + k.lines.length * 11 + 36;
    k.nameScale = pickScale(k.cols, 'JULIA', 3);
    k.nameY = k.catY + 25;
    k.packY = k.nameY + k.nameScale * 7 + 11;
    return k.packY + k.toRows(64) + 14;
  },
  base(g, k) {
    const { rx, ry } = k.neck;
    // stripes and motifs down the body
    g.band(HEARTS, k.catY - 14, 'P', 'p');
    g.band(PAWS, k.catY + 4, 'P', 'p', 5);
    g.band(ZIGZAG, k.nameY - 6, 'w', 'b');
    g.rect(0, k.nameY - 2, k.cols, k.nameScale * 7 + 7, 'b');
    g.band(ZIGZAG.slice().reverse(), k.nameY + k.nameScale * 7 + 4, 'w', 'b');
    g.band(HEARTS, k.rows - 9, 'r', 'P');
    // the yoke, knitted in rings around the neck
    for (let y = 0; y < k.textY - 3; y++) for (let x = 0; x < k.cols; x++) {
      const dx = x - k.cx, d = Math.hypot(dx / rx, y / ry), out = (d - 1) * (rx + ry) / 2;
      const a = Math.atan2(y, dx) * (rx + 8);
      if (d < 0.985) g.set(x, y, y < 5 ? (x % 4 < 2 ? 'v' : 'b') : 'u');
      else if (out < 6) g.set(x, y, out < 0.9 || out > 5.2 ? 'v' : Math.floor(a / 2.2 + 400) % 2 ? 'b' : 'B');
      else if (out > 7.5 && out < 9) g.set(x, y, 'w');
      else if (out >= 9 && out < 12) g.set(x, y, Math.floor(a / 3 + 400) % 2 ? 'r' : 'w');
      else if (out >= 12 && out < 13.3) g.set(x, y, 'w');
      else if (out > 17 && Math.floor(out) % 9 < 3 && Math.floor(a / 3.4 + 400) % 3 === 0) g.set(x, y, 'P');
    }
    k.lines.forEach((l, i) => g.title(l, k.cx, k.textY + i * 11, 1, 'w', 'r'));
    g.title('JULIA', k.cx, k.nameY + 1, k.nameScale, 'r', 'w');
  },
  draw(g, t, k) {
    // snow, only on plain pink wool
    const n = Math.round(k.cols / 2.4), top = 0, span = k.nameY - 6;
    for (let i = 0; i < n; i++) {
      const y = Math.floor((hash(i, 3) * span + t * (4 + hash(i, 9) * 5)) % span) + top;
      const x = Math.floor(hash(i, 7) * k.cols + Math.sin(t * 0.8 + i) * 2);
      const under = g.get(x, y);
      if (under === 'p' || under === 'P') { g.set(x, y, 'w'); if (i % 3 === 0) { g.set(x + 1, y, 'w'); g.set(x, y + 1, 'w'); g.set(x + 1, y + 1, 'w'); } }
    }
    const r = k.host.getBoundingClientRect();
    const dx = pointer.x - (r.left + k.cx * k.n.w), dy = pointer.y - (r.top + k.px(k.catY));
    const len = Math.max(120, Math.hypot(dx, dy));
    const happy = now() - chest.boop < 1.1;
    const bob = chest.on ? chest.beat % 2 : 0;
    reindeerCat(g, k.cx, k.catY + bob, { lookX: dx / len, lookY: dy / len, blink: t % 4.3 > 4.1, happy });
  },
  place(k) {
    k.pin($('neck-tag'), k.cx - 14 * (k.wide ? 1 : 1.05), 5, 28 * (k.wide ? 1 : 1.05));
    const size = 11 * k.n.w;
    k.pin($('nose'), k.cx + 0.5 - 5.5, 0); // centred on the face
    $('nose').style.top = k.px(k.catY + 4) - size / 2 + 'px';
    $('nose').style.width = $('nose').style.height = size + 'px';
    pompom($('nose'), size);
    $('battery').style.top = k.px(k.packY) + 'px';
    hangBulbs(k);
  },
});

/* a fluffy pompom out of a couple of thousand strands */
function pompom(btn, size) {
  const dpr = Math.min(devicePixelRatio || 1, 3), S = Math.round(size * dpr), c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d'), R = S / 2;
  x.lineCap = 'round';
  for (let i = 0; i < 2200; i++) {
    const q = i / 2200, a = Math.random() * 6.283, rad = R * 0.8 * Math.sqrt(1 - q) * (0.85 + Math.random() * 0.15);
    const px = R + Math.cos(a) * rad, py = R + Math.sin(a) * rad, l = R * (0.1 + Math.random() * 0.1);
    const lit = q * 0.5 + (R - py) / R * 0.35 + (Math.random() - 0.5) * 0.4 - 0.2;
    x.strokeStyle = shade('#e0253f', Math.max(-0.55, Math.min(0.55, lit)));
    x.lineWidth = Math.max(1, S / 70);
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a + (Math.random() - 0.5)) * l, py + Math.sin(a + (Math.random() - 0.5)) * l); x.stroke();
  }
  btn.replaceChildren(c);
}
$('nose').addEventListener('click', () => {
  chest.boop = now(); Sound.honk(); replay($('nose'), 'squish'); burstFrom($('nose'), 'rhw', 12);
});
function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

/* the lights around the collar, which are secretly a piano */
const SCALE = [72, 74, 76, 77, 79, 81, 83, 84];
const BULBS = ['#ff5470', '#ffd24a', '#4fb3f2', '#ff8ab5', '#55c98b'];
function hangBulbs(k) {
  const rx = (k.neck.rx + 14.5) * k.n.w, ry = k.px(k.neck.ry + 14), cx = (k.cx + 0.5) * k.n.w;
  const at = (a) => [cx - Math.cos(a) * rx, Math.sin(a) * ry];
  let path = '';
  for (let i = 0; i <= 60; i++) { const [x, y] = at((i / 60) * Math.PI); path += `${i ? 'L' : 'M'}${x.toFixed(1)} ${(y + Math.abs(Math.sin(i * 0.47)) * 4).toFixed(1)}`; }
  const W = k.cols * k.n.w, H = ry + 60;
  $('bulbs').innerHTML = `<svg class="wire" width="${W}" height="${H}" aria-hidden="true"><path d="${path}"/></svg>`;
  SCALE.forEach((note, i) => {
    const edge = Math.max(0.2, Math.acos(Math.min(1, (cx - 32) / rx))), a = lerp(edge, Math.PI - edge, i / 7), [x, y] = at(a);
    const b = h('button', { className: 'bulb', type: 'button' });
    b.setAttribute('aria-label', `Light ${i + 1}, plays a note`);
    b.style.cssText = `left:${x}px;top:${y}px;--c:${BULBS[i % 5]};--tilt:${(Math.PI / 2 - a) * 34}deg`;
    b.innerHTML = '<svg viewBox="0 0 30 46" aria-hidden="true"><path class="glass" d="M15 13C4 17 2 27 6 34q4 7 9 11 5-4 9-11C28 27 26 17 15 13z"/><path class="shine" d="M10 22q-3 5-1 10"/><path class="cap" d="M9 3h12v12H9z"/><path class="ridge" d="M9 7h12M9 11h12"/></svg>';
    b.addEventListener('click', () => { Sound.bell(note); flash(b); });
    $('bulbs').append(b);
  });
}
function flash(b) { b.classList.add('lit'); clearTimeout(b.off); b.off = setTimeout(() => b.classList.remove('lit'), 420); }
$('battery').addEventListener('click', () => {
  chest.on = !chest.on;
  document.body.classList.toggle('powered', chest.on);
  $('battery').setAttribute('aria-pressed', chest.on);
  $('battery-text').textContent = chest.on ? 'Turn it off, please' : 'Turn on sweater';
  if (chest.on) {
    Sound.play((i) => {
      chest.beat = i;
      document.querySelectorAll('.bulb').forEach((b, j) => { if ((j + i) % 2 === 0) flash(b); });
    });
  } else { Sound.stop(); chest.beat = 0; }
});

/* ================= 2. the cats ================= */
const CAT_NAMES = ['leo', 'loki', 'luka', 'lola'];
const mood = Object.fromEntries(CAT_NAMES.map((n) => [n, { poked: -9, count: 0 }]));

const catScene = new Scene('cats', {
  fps: 9,
  rows(k) {
    k.per = k.wide ? 4 : 2;
    k.slot = Math.min(k.cols / k.per, 42);
    k.left = k.cx - (k.slot * k.per) / 2;
    k.scale = k.wide ? 2 : 1;
    k.labelY = 14 + k.scale * 7 + 5;
    k.first = k.labelY + k.toRows($('cats-label').offsetHeight) + 10;
    k.each = 28 + k.toRows(124);
    return k.first + (4 / k.per) * k.each + 11;
  },
  base(g, k) {
    g.rect(0, 0, k.cols, k.rows, 'b');
    g.band(TICKS, 0, 'r', 'w');
    g.band(FISH, 2, 'w', 'v');
    g.band(TICKS, 9, 'w', 'r');
    for (let y = 14; y < k.rows - 10; y += 12) for (let x = (y / 12) % 2 < 1 ? 4 : 13; x < k.cols; x += 18) g.set(x, y, 'B');
    g.title('MANAGEMENT', k.cx, 15, k.wide ? 2 : 1, 'w', 'd');
    for (let r = 0; r < 4 / k.per; r++) g.rect(0, k.first + r * k.each + 25, k.cols, 3, (x, y) => (y === 0 ? 'v' : (x + y) % 4 < 2 ? 'P' : 'h'));
    g.band(TICKS, k.rows - 2, 'w', 'r');
  },
  draw(g, t, k) {
    CAT_NAMES.forEach((name, i) => {
      const x = Math.round(k.left + (i % k.per) * k.slot + k.slot / 2 - (k.wide ? 14 : 16)), y = k.first + Math.floor(i / k.per) * k.each;
      const since = now() - mood[name].poked, happy = since < 1.6;
      const jump = since < 0.5 && !CALM ? Math.round(Math.sin((since / 0.5) * Math.PI) * 6) : 0;
      drawCat(g, name, x, y - jump, { t: t * (happy ? 2.4 : 1) + i, blink: (t + i * 1.3) % (3.4 + i * 0.5) > 3.2 + i * 0.5, happy });
      if (happy) for (let q = 0; q < 3; q++) {
        const up = since * 9 + q * 3;
        if (up < 17) g.sprite(HEART, x + [-4, 23, 9][q] + Math.sin(since * 6 + q) * 1.5, y + 3 - up, { map: { r: q % 2 ? 'h' : 'r' } });
      }
    });
  },
  place(k) {
    k.pin($('cats-label'), 0, k.labelY);
    $('cat-spots').replaceChildren(...CAT_NAMES.map((name, i) => {
      const x = k.left + (i % k.per) * k.slot, y = k.first + Math.floor(i / k.per) * k.each;
      const says = h('span', { role: 'status' }, mood[name].line || CONFIG.cats[name].job);
      const plate = h('p', { className: 'label nameplate' }, h('b', {}, name[0].toUpperCase() + name.slice(1)), says);
      const btn = h('button', { className: 'ghost', type: 'button', onclick() {
        const m = mood[name], lines = CONFIG.cats[name].lines;
        m.poked = now(); m.line = lines[m.count++ % lines.length];
        says.textContent = m.line; replay(plate, 'pop');
        Sound.meow({ leo: 0.85, loki: 1, luka: 1.15, lola: 1.4 }[name]);
      } });
      btn.setAttribute('aria-label', `Pet ${name}`);
      k.pin(btn, x + 2, y - 4, k.slot - 4, 30);
      k.pin(plate, x + 1.5, y + 29.5, k.slot - 3);
      const wrap = document.createDocumentFragment(); wrap.append(btn, plate);
      return wrap;
    }));
  },
});

/* ================= 3. the tree ================= */
const opened = new Set(Store.get('opened', []));
const peek = { at: -9, who: 0, spot: 0 };
const ORNAMENTS = {
  ball: ['..yy..', '.1111.', '11ww11', '111111', '111111', '.1111.'],
  heart: ['.11.11.', '11w1111', '1111111', '.11111.', '..111..', '...1...'],
  cat: ['1.....1', '11...11', '1111111', '1k111k1', '111q111', '.11111.'],
  roll: ['.xxxxx.', 'xwwwwwx', 'xwwowwx', 'xwoogwx', 'xwwwwwx', '.xxxxx.'],
  cane: ['.rwwr..', 'rr..rr.', 'ww..ww.', '....rr.', '....ww.', '....rr.', '....ww.'],
};

const treeScene = new Scene('tree', {
  fps: 8,
  rows(k) {
    k.scale = pickScale(k.cols, 'OPEN STUFF', 2);
    k.labelY = 17 + k.scale * 7 + 5;
    k.star = k.labelY + k.toRows($('tree-label').offsetHeight) + 16;
    k.treeTop = k.star + 7;
    k.treeH = 72; k.half = Math.min(38, k.cx - 3);
    k.floor = k.treeTop + k.treeH + 4;
    k.per = k.wide ? 6 : 3;
    k.gw = Math.min(28, Math.floor((k.cols - 2) / k.per));
    k.gRow = 30 + k.toRows(34);
    return k.floor + 4 + (6 / k.per) * k.gRow + 14;
  },
  base(g, k) {
    g.band(ZIGZAG, 0, 'w', 'r');
    g.band(FLAKES, 4, 'w', 'h');
    for (let y = 18; y < k.floor; y += 9) for (let x = (y / 9) % 2 < 1 ? 3 : 9; x < k.cols; x += 12) g.set(x, y, 'P');
    g.title('OPEN STUFF', k.cx, 19, k.scale, 'w', 'r');
    // rug
    g.rect(0, k.floor, k.cols, k.rows - k.floor, (x, y) => (y < 2 ? 'v' : y < 4 ? 'w' : (Math.floor(x / 4) + Math.floor(y / 4)) % 2 ? 'b' : 'B'));
    g.band(HEARTS, k.rows - 9, 'w', 'r');
    // trunk and branches
    g.rect(k.cx - 5, k.floor - 6, 11, 9, (x) => (x === 0 || x === 10 ? 'k' : x % 3 ? 'n' : 'N'));
    k.boughs = [];
    const tiers = 4;
    for (let i = tiers - 1; i >= 0; i--) {
      const y0 = k.treeTop + i * 16 - (i ? 3 : 0), y1 = k.treeTop + (i + 1) * 17 + 3;
      const wide = lerp(k.half * 0.38, k.half, i / (tiers - 1)), narrow = i ? wide * 0.36 : 0.5;
      for (let y = y0; y <= y1; y++) {
        const a = (y - y0) / (y1 - y0), half = Math.min(wide * 0.88, lerp(narrow, wide, a ** 1.15));
        for (let x = -Math.ceil(half); x <= half; x++) {
          const droop = Math.abs(((x + 400) % 8) - 4);           // scalloped hem
          if (y > y1 - droop) continue;
          const edge = Math.abs(x) > half - 1 || y > y1 - droop - 1, snow = y > y1 - droop - 3;
          g.set(k.cx + x, y, edge ? 'k' : snow ? 'w' : a < 0.16 && i ? 'e' : (x + y * 2 + 400) % 7 === 0 ? 'e' : (x * 2 - y + 400) % 5 === 0 ? 'g' : 'G');
        }
      }
      // garland, sagging in the middle
      for (let x = -wide * 0.72; x <= wide * 0.72; x++) {
        const y = y0 + (y1 - y0) * 0.55 + 4 * (1 - (x / (wide * 0.72)) ** 2);
        g.rect(k.cx + x, y, 1, 2, Math.floor(x + 99) % 4 < 2 ? 'P' : 'h');
      }
      k.boughs.push({ y0, y1, wide });
    }
    const kinds = ['cat', 'ball', 'heart', 'roll', 'cane', 'cat', 'ball', 'heart', 'roll'];
    const spots = [[0, 0.25], [-0.42, 0.42], [0.42, 0.42], [-0.12, 0.47], [-0.55, 0.62], [-0.18, 0.63], [0.2, 0.68], [0.55, 0.63], [-0.7, 0.86], [-0.35, 0.85], [0.02, 0.88], [0.36, 0.86], [0.7, 0.87]];
    k.lights = [];
    spots.forEach(([sx, sy], i) => {
      const kind = ORNAMENTS[kinds[i % kinds.length]], col = 'orbhywpow'[i % 9];
      g.sprite(kind, k.cx + sx * k.half * (0.25 + sy * 0.75) - 3, k.treeTop + sy * k.treeH - 3, { map: { 1: col } });
    });
    for (let i = 0; i < 26; i++) {
      const sy = 0.12 + hash(i, 40) * 0.8, sx = (hash(i, 41) - 0.5) * 1.5;
      const x = Math.round(k.cx + sx * k.half * sy * 0.85), y = Math.round(k.treeTop + sy * k.treeH);
      if ('Gge'.includes(g.get(x, y) || '!')) k.lights.push([x, y, i]);
    }
  },
  draw(g, t, k) {
    k.lights.forEach(([x, y, i]) => { const on = Math.sin(t * 3 + i * 2.1) > 0; g.set(x, y, on ? 'yhbwo'[i % 5] : 'g'); if (on) g.set(x, y + 1, 'yhbwo'[i % 5]); });
    drawParol(g, k.cx, k.star, 10, opened.size === 6 ? t * 6 : t * 1.5);
    const since = now() - peek.at;
    if (since < 3) { // a cat pops out of the branches
      const [sx, sy] = [[-0.4, 0.5], [0.35, 0.68], [-0.3, 0.8], [0.3, 0.42]][peek.spot];
      const up = Math.round(14 * Math.min(1, since * 5, (3 - since) * 5));
      const x = Math.round(k.cx + sx * k.half * 0.8 - 12), y = Math.round(k.treeTop + sy * k.treeH);
      if (up > 0) drawCat(g, CAT_NAMES[peek.who], x, y - up, { max: Math.min(15, up), hat: false, blink: since > 1.2 && since < 1.4 });
      for (let i = -2; i < 27; i++) for (let j = -1 - (i & 1); j < 4 - Math.abs((i % 6) - 3); j++) g.set(x + i, y + j, (i + j) % 3 ? 'G' : 'e');
      for (let i = 0; i < 16; i++) { // shaken-off snow
        const yy = k.treeTop + 10 + hash(i, peek.count) * 50 + since * 28;
        if (yy < k.floor) g.set(k.cx + (hash(i, 5) - 0.5) * k.half * 2, yy, 'w');
      }
    }
  },
  place(k) {
    k.pin($('tree-label'), 0, k.labelY);
    k.pin($('tree-shake'), k.cx - k.half * 0.7, k.star - 10, k.half * 1.4, k.treeH + 14);
    $('gifts').replaceChildren(...GIFTS.map((gift, i) => {
      const w = Math.min(k.gw - 4, 22), art = giftArt({ w, ...gift.art });
      const lid = h('span', { className: 'lid' }, knitted(art.lid)), box = h('span', { className: 'box' }, knitted(art.box));
      const b = h('button', { className: 'gift' + (opened.has(gift.id) ? ' opened' : ''), type: 'button', onclick: () => openGift(gift, b) },
        box, lid, h('span', { className: 'gift-tag' }, gift.tag));
      b.setAttribute('aria-label', `Open the present tagged "${gift.tag}"`);
      const x = k.cx - (k.per * k.gw) / 2 + (i % k.per) * k.gw + (k.gw - w - 2) / 2, bottom = k.floor + 4 + (Math.floor(i / k.per) + 1) * k.gRow - k.toRows(34);
      const tall = gift.art.h + 9;
      k.pin(b, x, bottom - tall, w + 2, tall);
      k.pin(box, 0, 9); k.pin(lid, 0, 0);
      return b;
    }));
  },
});
$('tree-shake').addEventListener('click', () => {
  peek.count = (peek.count || 0) + 1;
  peek.at = now(); peek.who = (peek.who + 1) % 4; peek.spot = (peek.spot + 1) % 4;
  replay(treeScene.cloth.el, 'shake'); Sound.thud(); setTimeout(() => Sound.meow(1.2), 260);
});

/* the card that comes out of a present */
let cleanup = null, returnTo = null;
function showCard(title, fill, from) {
  $('card-title').textContent = title;
  $('card-body').replaceChildren();
  returnTo = from;
  $('card').showModal();
  $('card').scrollTop = 0;
  cleanup = fill($('card-body')) || null;
}
let opening = false;
function openGift(gift, btn) {
  if (opening) return;
  opening = true;
  Sound.pop(); btn.classList.add('opening'); burstFrom(btn, gift.art.a + gift.art.b + gift.art.bow);
  setTimeout(() => {
    opening = false;
    btn.classList.remove('opening'); btn.classList.add('opened');
    const before = opened.size;
    opened.add(gift.id); Store.set('opened', [...opened]);
    if (opened.size === 6 && before < 6) $('tree-label').textContent = 'You opened everything. The star is very excited. One more thing, further down, under lock and key.';
    showCard(CONFIG[gift.id].title, INSIDE[gift.id], btn);
  }, CALM ? 0 : 620);
}
$('close').addEventListener('click', () => $('card').close());
$('card').addEventListener('click', (e) => { if (e.target === $('card')) $('card').close(); });
$('card').addEventListener('close', () => { if (cleanup) cleanup(); cleanup = null; $('card-body').replaceChildren(); if (returnTo) returnTo.focus({ preventScroll: true }); });

/* ================= 4. too far ================= */
const far = { tugs: 0, shown: 0, met: 0 };
const TUGS = 8;
function clockIn(zone) {
  const d = new Date();
  return {
    hour: +new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: 'numeric', hourCycle: 'h23' }).format(d),
    text: new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit' }).format(d),
    day: new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'long' }).format(d),
  };
}
const isNight = (hr) => hr < 6 || hr >= 18;

const farScene = new Scene('far', {
  fps: 10,
  rows(k) {
    k.scale = pickScale(k.cols, 'TOO FAR', 2);
    k.clockY = 12 + k.scale * 7 + 6;
    k.ground = k.clockY + k.toRows(76) + (k.wide ? 52 : 50);
    k.controlY = k.ground + 14;
    return k.controlY + k.toRows($('far-controls').offsetHeight) + 14;
  },
  base(g, k) {
    const hours = [clockIn(CONFIG.me.timeZone).hour, clockIn(CONFIG.her.timeZone).hour];
    k.hours = hours.join();
    const side = (x, y) => (hash(x, y) < Math.max(0, Math.min(1, (x / k.cols - 0.36) / 0.28)) ? 1 : 0);
    for (let y = 0; y < k.ground; y++) for (let x = 0; x < k.cols; x++) {
      const night = isNight(hours[side(x, y)]);
      g.set(x, y, night ? (hash(x + 9, y) > 0.987 ? 'Y' : 'd') : 'b');
    }
    // sun or moon on each side
    [[k.cols * 0.24, hours[0]], [k.cols * 0.76, hours[1]]].forEach(([x, hr]) => {
      const y = k.clockY + k.toRows(76) + 7;
      if (isNight(hr)) { g.oval(x, y, 5, 5.6, 'Y'); g.oval(x + 2.6, y - 1.6, 4.2, 4.8, 'd'); } else { g.oval(x, y, 5, 5.6, 'o'); g.oval(x, y, 4, 4.6, 'y'); }
    });
    g.band(TICKS, 0, 'w', 'r'); g.band(ZIGZAG, 2, 'w', 'v'); g.band(TICKS, 6, 'r', 'w');
    g.title('TOO FAR', k.cx, 13, k.scale, 'w', 'r');
    for (let y = k.ground; y < k.rows; y++) for (let x = 0; x < k.cols; x++) {
      const s = side(x, y);
      g.set(x, y, s ? (hash(x, y + 5) > 0.93 ? 't' : 's') : (hash(x, y + 5) > 0.93 ? 'S' : 'w'));
    }
    if (k.wide) { pine(g, 8, k.ground + 1, 34); pine(g, 21, k.ground + 3, 24); pine(g, 33, k.ground, 17); } else { pine(g, 7, k.ground + 1, 30); pine(g, 16, k.ground + 3, 17); }
    k.palmX = k.cols - (k.wide ? 20 : 11);
    palm(g, k.palmX, k.ground + 2, 31);
    if (k.wide) palm(g, k.cols - 42, k.ground + 3, 20);
    g.band(TICKS, k.rows - 2, 'h', 'P');
  },
  draw(g, t, k) {
        far.shown += (far.tugs / TUGS - far.shown) * (CALM ? 1 : 0.25);
    const p = far.shown, met = far.tugs === TUGS && p > 0.985;
    if (met && !far.met) { far.met = now(); Sound.tada(); $('far-label').textContent = CONFIG.together; $('tug').textContent = 'Let go (rude)'; burst(innerWidth / 2, innerHeight / 2, 'rhpbw', 70); }
    if (!met) drawParol(g, k.cx + (k.wide ? 34 : 0), k.clockY + k.toRows(76) + 12, k.wide ? 9 : 8, t * 2);
    const start = k.wide ? 46 : 10;
    const ax = lerp(start, k.cx - 7, p), bx = lerp(k.cols - start - (k.wide ? 14 : 0), k.cx + 7, p);
    const y = k.ground - 13, walking = Math.abs(far.tugs / TUGS - p) > 0.02;
    const hop = (o) => (walking ? Math.round(Math.abs(Math.sin(t * 14 + o)) * 2) : met ? Math.round(Math.abs(Math.sin(t * 4)) * 2) : 0);
    const sag = (1 - p) * 9;
    if (!met) for (let x = ax + 5; x <= bx - 6; x++) {
      const a = (x - ax) / Math.max(1, bx - ax);
      g.rect(x, y + 8 + Math.sin(a * Math.PI) * sag * 0.6, 1, 2, 'r');
    }
    g.sprite(GINGER, ax - 7, y - hop(0), { map: { 1: 'b' } });
    g.sprite(TOQUE, ax - 6, y - hop(0) - 4);
    g.sprite(GINGER, bx - 7, y - hop(1), { map: { 1: 'h' } });
    g.sprite(BOW, bx - 6, y - hop(1) - 3, { map: { r: 'h', R: 'r' } });
    if (met) {
      const beat = Math.sin(t * 5) > 0.3 ? 1 : 0;
      g.sprite(BIG_HEART, k.cx - 9, y - 23 - beat);
      for (let i = 0; i < 5; i++) { const up = (t * 6 + i * 5) % 26; g.sprite(HEART, k.cx - 24 + i * 11, y + 4 - up, { map: { r: i % 2 ? 'h' : 'P' } }); }
    }
  },
  place(k) {
    k.pin($('clock-me'), k.cols * 0.24, k.clockY); k.pin($('clock-her'), k.cols * 0.76, k.clockY);
    k.pin($('far-controls'), 0, k.controlY);
  },
});
$('tug').addEventListener('click', () => {
  if (far.tugs >= TUGS) {
    far.tugs = 0; far.met = 0; $('tug').textContent = 'Pull the yarn'; $('far-label').textContent = 'Wow. Okay. Fix it immediately.'; Sound.nope();
    return;
  }
  $('far-label').textContent = CONFIG.tugs[far.tugs]; Sound.zip(far.tugs); far.tugs++;
});
function tick() {
  for (const [id, who] of [['clock-me', CONFIG.me], ['clock-her', CONFIG.her]]) {
    const c = clockIn(who.timeZone);
    $(id).replaceChildren(h('b', {}, who.place), `${c.text}`, h('br'), c.day);
  }
  const hrs = [CONFIG.me, CONFIG.her].map((w) => clockIn(w.timeZone).hour).join();
  if (farScene.cloth && farScene.hours !== hrs) farScene.layout();
}
tick(); setInterval(tick, 15000);

/* ================= 5. the walls: us, then the cats ================= */
const portraits = [['leo', 'b', 'Leo, employee of the month (self-elected)'], ['loki', 'h', 'Loki and The Tail'], ['luka', 'v', 'Luka, moments before the crime'], ['lola', 'm', 'Lola, CEO']];
function polaroid(pic, caption, i, big) {
  const card = h('button', { className: 'polaroid', type: 'button', onclick() {
    Sound.pop();
    showCard(caption || 'Us', (body) => { body.append(h('div', { className: 'art' }, big())); }, card);
  } }, h('span', { className: 'pin' }), h('span', { className: 'pic' }, pic), h('span', { className: 'caption' }, caption));
  card.style.setProperty('--lean', [-4, 3, -2, 5, -5, 2][i % 6] + 'deg');
  return card;
}
$('photos').append(...portraits.map(([name, bg, caption], i) => {
  const art = () => {
    const g = new Grid(38, 44, bg);
    for (let y = 2; y < 44; y += 6) for (let x = (y / 6) % 2 < 1 ? 2 : 6; x < 38; x += 8) g.set(x, y, 'w');
    g.rect(0, 36, 38, 8, (x, y) => (y === 0 ? 'k' : (x + y) % 6 < 3 ? 'w' : 'P'));
    drawCat(g, name, 4, 12, { t: i, happy: name === 'leo' });
    return g;
  };
  return polaroid(knitted(art(), 5), caption, i, () => knitted(art(), innerWidth < 480 ? 6 : 9));
}));

$('us-photos').append(...CONFIG.photos.map(({ file, small, video, caption, wide, focus }, i) => {
  const thumb = h('img', { alt: caption, loading: 'lazy', src: small || file });
  if (focus) thumb.style.objectPosition = focus;
  const big = () => {
    if (!video) return h('img', { src: file, alt: caption });
    const v = h('video', { muted: true, loop: true, playsInline: true, autoplay: !CALM, poster: file, src: video, onclick() { if (v.paused) v.play(); else v.pause(); } });
    v.setAttribute('aria-label', caption);
    return v;
  };
  const card = polaroid(thumb, caption, i + 1, big);
  if (wide) card.classList.add('wide');
  return card;
}));
if (!CONFIG.photos.length) $('us').remove();
else new Scene('us', {
  fps: 1,
  rows(k) {
    k.scale = pickScale(k.cols, 'US', 2);
    k.host.querySelector('.flow').style.paddingTop = k.px(18 + k.scale * 7 + 10) + 'px';
    return k.toRows(k.host.querySelector('.flow').offsetHeight) + 16;
  },
  base(g, k) {
    g.rect(0, 0, k.cols, k.rows, 'b');
    for (let y = 14; y < k.rows; y += 16) g.band(FLAKES, y, 'B', 'b', y % 32 === 14 ? 0 : 5);
    g.band(HEARTS, 1, 'w', 'r');
    g.rect(0, 0, k.cols, 1, 'r');
    g.title('US', k.cx, 17, k.scale, 'w', 'r');
    g.band(ZIGZAG, k.rows - 4, 'h', 'b');
  },
});

new Scene('wall', {
  fps: 1,
  rows(k) {
    k.scale = pickScale(k.cols, 'THE KIDS', 2);
    k.host.querySelector('.flow').style.paddingTop = k.px(18 + k.scale * 7 + 10) + 'px';
    return k.toRows(k.host.querySelector('.flow').offsetHeight) + 16;
  },
  base(g, k) {
    g.band(PAWS, 1, 'w', 'h');
    for (let y = 14; y < k.rows; y += 14) { g.band(HEARTS, y, 'P', 'p', y % 28 ? 4 : 0); }
    g.title('THE KIDS', k.cx, 17, k.scale, 'w', 'r');
    g.band(ZIGZAG, k.rows - 4, 'b', 'w');
  },
});

/* ================= 6. the locked present ================= */
new Scene('vault', {
  fps: 6,
  rows(k) {
    k.scale = pickScale(k.cols, 'TOP SECRET', 2);
    k.host.querySelector('.flow').style.paddingTop = k.px(18 + k.scale * 7 + 8) + 'px';
    const art = giftArt({ w: 44, h: 26, a: 'h', b: 'p', wrap: 'studs', bow: 'b' });
    art.box.sprite(PADLOCK, 16, 6);
    $('vault-box').replaceChildren(h('span', { className: 'lid' }, knitted(art.lid)), h('span', { className: 'box' }, knitted(art.box)));
    $('vault-box').style.setProperty('--tuck', -k.n.h * 2 + 'px');
    return k.toRows(k.host.querySelector('.flow').offsetHeight) + 18;
  },
  base(g, k) {
    // studs, like a certain block game
    g.rect(0, 0, k.cols, k.rows, (x, y) => {
      const a = x % 10, b = y % 11, r = Math.hypot(a - 4.5, (b - 5) * 0.88);
      return r < 2.6 ? 'B' : r < 3.5 ? 'v' : 'b';
    });
    g.rect(0, 0, k.cols, 9, 'b');
    g.band(HEARTS, 0, 'r', 'w');
    g.rect(0, 14, k.cols, k.scale * 7 + 6, 'v');
    g.title('TOP SECRET', k.cx, 17, k.scale, 'w', 'k');
  },
});
const digits = ['dd', 'mm', 'yyyy'].map($);
digits.forEach((input, i) => {
  input.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '');
    if (input.value.length === input.maxLength && digits[i + 1]) digits[i + 1].focus();
  });
  input.addEventListener('keydown', (e) => { if (e.key === 'Backspace' && !input.value && i) digits[i - 1].focus(); });
});
let misses = 0;
$('vault-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector('button'), says = $('vault-says');
  btn.disabled = true; says.textContent = 'Jiggling the key...';
  let text = null;
  try { text = await Seal.unlock(SEALED, Seal.datePhrase(...digits.map((d) => d.value))); }
  catch { says.textContent = 'The lock only works on the real https:// page. Try it there.'; btn.disabled = false; return; }
  btn.disabled = false;
  if (text === null) {
    says.textContent = CONFIG.wrongDates[misses++ % CONFIG.wrongDates.length];
    Sound.nope(); replay($('vault-box'), 'shake');
    return;
  }
  says.textContent = '';
  $('vault-box').classList.add('unlocked');
  Sound.tada(); burstFrom($('vault-box'), 'hpbywr', 90);
  setTimeout(() => {
    $('gift-code').textContent = text; $('gift-note').textContent = CONFIG.gift;
    $('vault-form').hidden = true; $('vault-open').hidden = false;
    $('copy').focus({ preventScroll: true });
  }, CALM ? 0 : 700);
});
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('gift-code').textContent); $('copy').textContent = 'Copied!'; }
  catch { getSelection().selectAllChildren($('gift-code')); $('copy').textContent = 'Selected, now copy it'; }
});

/* ================= 7. the hem, and the thread you must not pull ================= */
const hem = { cut: 0, target: 0 };
$('secret').textContent = CONFIG.secret; $('secret-big').textContent = CONFIG.secretBig;
new Scene('hem', {
  fps: 30,
  rows(k) {
    const careH = $('care').offsetHeight;
    k.careY = 14;
    k.threadY = k.wide ? k.careY + 4 : k.careY + k.toRows(careH) + 6;
    return Math.max(k.careY + k.toRows(careH) + 22, k.threadY + k.toRows($('thread').offsetHeight) + (k.wide ? 16 : 0));
  },
  base(g, k) {
    g.band(ZIGZAG, 0, 'r', 'w'); g.band(TICKS, 4, 'r', 'w');
    const rib = k.rows - 14;
    g.rect(0, rib - 1, k.cols, 1, 'v');
    g.rect(0, rib, k.cols, 14, (x) => (x % 4 < 2 ? 'b' : 'v'));
  },
  draw(g, t, k) {
    const total = k.rows * k.cols;
    if (hem.cut !== hem.target) {
      const step = CALM ? 1 : Math.min(0.2, t - (hem.t || t)) / 2.2; // seconds, so slow phones keep up
      hem.cut = hem.target > hem.cut ? Math.min(hem.target, hem.cut + step) : Math.max(hem.target, hem.cut - step);
    }
    hem.t = t;
    const gone = Math.floor(hem.cut * total);
    // rows come undone from the bottom, back and forth like real knitting
    const full = Math.floor(gone / k.cols), part = gone % k.cols;
    g.d.fill(0, (k.rows - full) * k.cols);
    if (part && full < k.rows) for (let i = 0; i < part; i++) g.set(full % 2 ? i : k.cols - 1 - i, k.rows - 1 - full, '');
    if (gone && full < k.rows) { // the escaping strand
      let x = full % 2 ? part : k.cols - part;
      for (let j = k.rows - 1 - full; j < k.rows; j++) g.set(x + Math.sin(j * 0.6 + t * 14) * 3, j, 'p');
    }
  },
  place(k) {
    k.pin($('care'), 0, k.careY);
    $('care').style.left = k.wide ? '34%' : '50%';
    $('thread').style.left = k.wide ? '68%' : '50%';
    $('thread').style.top = k.px(k.threadY) + 'px';
  },
});
$('lining').inert = true;
$('pull').addEventListener('click', () => {
  hem.target = 1; $('hem').classList.add('undone'); $('care').inert = $('thread').inert = true;
  for (let i = 0; i < 12; i++) setTimeout(() => Sound.zip(12 - i), i * 170);
  setTimeout(() => { $('lining').inert = false; $('reknit').focus({ preventScroll: true }); burstFrom($('secret-big'), 'pbwh', 70); Sound.tada(); }, CALM ? 0 : 2300);
});
$('reknit').addEventListener('click', () => {
  hem.target = 0; $('lining').inert = true; Sound.pop();
  setTimeout(() => { $('hem').classList.remove('undone'); $('care').inert = $('thread').inert = false; $('pull').focus({ preventScroll: true }); }, CALM ? 0 : 2200);
});

startKnitting();
