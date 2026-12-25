/* Knitting patterns. One letter = one stitch, '.' = skip. */

const mirror = (rows) => rows.map((r) => r + [...r].reverse().join(''));

const HEARTS = ['........', '.##.##..', '#######.', '#######.', '.#####..', '..###...', '...#....', '........'];
const PAWS = ['...........', '...##.##...', '...##.##...', '.##.....##.', '.##.###.##.', '...#####...', '...#####...', '...##.##...', '...........'];
const FISH = ['..............', '.#...####.....', '.##.######....', '.########.#...', '.##.######....', '.#...####.....', '..............'];
const FLAKES = ['...........', '.....#.....', '..#..#..#..', '...#.#.#...', '....###....', '.#########.', '....###....', '...#.#.#...', '..#..#..#..', '.....#.....', '...........'];
const ZIGZAG = ['#...', '##.#', '.###', '..#.'];
const TICKS = ['#.', '.#'];

const HEART = ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'];
const BIG_HEART = mirror(['..kkkk...', '.krrrrk..', 'krwwrrrk.', 'krwrrrrrk', 'krrrrrrrr', 'krrrrrrrr', '.krrrrrrr', '..krrrrrr', '...krrrrr', '....krrrr', '.....krrr', '......krr', '.......kr', '........k']);

/* ---------- cats ---------- */
const CAT = mirror([
  '..kk........',
  '.kbbk.......',
  '.kbqbk......',
  '.kbqqbkkkkkk',
  '.kbqbbbbbbbb',
  'kbbbbbbbbbbb',
  'kbbbbbbbbbbb',
  'kbbbkkbbbbbb',
  'kbbbkkbbbbbb',
  'kbbbkkbbbbbq',
  'kbqqbbbbbbbk',
  'kbbbbbbbbkbk',
  '.kbbbbbbbbkb',
  '..kkbbbbbbbb',
  '...kkkkkkkkk',
  '...kbbbbbbbb',
  '..kbbbbbbwww',
  '..kbbbbbwwww',
  '.kbbbbbbwwww',
  '.kbbbbbbwwww',
  '.kbbbbbbbwww',
  '.kbbbbkbbbbb',
  '.kbbbbkbbbbb',
  '.kbbbbkbbbbk',
  '.kwwwwkwwwwk',
  '..kkkkkkkkkk',
]);
const SANTA_HAT = ['.......kkk..', '...kkkkwwwk.', '..krrrrkwwk.', '.krrrrrrkk..', 'krrrrrrrrk..', 'kwwwwwwwwwk.', '.kkkkkkkkk..'];
const ANTLERS = mirror(['n..n.....', 'n..n..n..', 'nn.n.nn..', '.nnnnn...', '...nn....', '....nn...', '.....n...']);
const BOW = ['.kkk...kkk.', 'krrrk.krrrk', 'krRrrkrrRrk', 'krrrkrkrrrk', '.kkk.k.kkk.'];

const CATS = {
  leo: { coat: 'o', chest: 'c', tail: 'o' },
  luka: { coat: 'w', chest: 'w', tail: 'x' },
  loki: { coat: 'w', chest: 'w', tail: 'w' },
  lola: { coat: 'w', chest: 'w', tail: 'x' },
};
const near = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
function coat(name, x, y) {
  if (name === 'leo') {
    if (y >= 4 && y <= 6 && [8, 11, 12, 15].includes(x) && !(y === 6 && (x === 8 || x === 15))) return 'O';
    if ((y === 9 || y === 11) && (x <= 2 || x >= 21)) return 'O';
    if (y >= 9 && y <= 13 && x >= 9 && x <= 14) return 'c';
    if (y > 15 && y % 3 === 0 && (x < 6 || x > 17)) return 'O';
  }
  if (name === 'lola') {
    if (near(x, y, 4, 5, 6.5, 5)) return 'o';
    if (near(x, y, 20, 5, 6, 7)) return 'x';
    if (near(x, y, 3, 19, 4, 4)) return 'x';
    if (near(x, y, 20, 21, 4.5, 4)) return 'o';
  }
  return CATS[name].coat;
}
function drawCat(g, name, x, y, { t = 0, blink = false, happy = false, max = 26, hat = true } = {}) {
  const c = CATS[name];
  if (max > 20) { // tail first, it sits behind
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const a = i / 14;
      pts.push([x + 21 + a * 7 + Math.sin(a * 4 + t * 2.2) * 1.8 * a, y + 23 - a * 15]);
    }
    pts.forEach(([a, b]) => g.oval(a, b, 2.3, 2.3, 'k'));
    pts.forEach(([a, b], i) => g.oval(a, b, 1.3, 1.3, name === 'leo' && i % 4 > 1 ? 'O' : name === 'lola' && i > 9 ? 'o' : c.tail));
  }
  g.sprite(CAT, x, y, {
    max,
    map: (ch, i, j) => {
      if (ch === 'w') return c.chest === 'w' && j > 15 && j < 21 ? coat(name, i, j) : c.chest;
      const eye = j >= 6 && j <= 9 && ((i >= 4 && i <= 6) || (i >= 17 && i <= 19));
      if (eye) {
        if (happy) return (i === 5 || i === 18 ? j === 7 : j === 8) ? 'k' : coat(name, i, j);
        if (blink) return j === 8 ? 'k' : coat(name, i, j);
      }
      if (ch === 'b') return coat(name, i, j);
      return ch;
    },
  });
  if (name === 'lola' && !blink && !happy) { // a rim of light so the eye shows on her black patch
    [[17, 7], [17, 8], [17, 9], [20, 7], [20, 8], [20, 9], [18, 10], [19, 10], [18, 6], [19, 6]].forEach(([i, j]) => g.set(x + i, y + j, 'Y'));
  }
  if (!hat) return;
  if (name === 'leo') g.sprite(SANTA_HAT, x + 6, y - 3);
  if (name === 'loki') g.sprite(ANTLERS, x + 3, y - 4);
  if (name === 'luka') {
    g.rect(x + 3, y + 14, 18, 2, (i) => (i % 4 < 2 ? 'r' : 'c'));
    g.rect(x + 15, y + 16, 3, 6, (i, j) => (j % 4 < 2 ? 'r' : 'c'));
  }
  if (name === 'lola') g.sprite(BOW, x + 7, y - 1, { map: { r: 'h', R: 'r' } });
}

/* ---------- the enormous reindeer cat on the chest ---------- */
function reindeerCat(g, cx, cy, { lookX = 0, lookY = 0, blink = false, happy = false }) {
  // antlers
  for (const s of [-1, 1]) {
    const L = (a, b, c, d, col, th) => g.line(cx + s * a, cy + b, cx + s * c, cy + d, col, th);
    const bones = [[7, -15, 13, -27], [13, -27, 20, -32], [11, -23, 5, -30], [15, -28, 14, -34]];
    bones.forEach((q) => L(...q, 'k', 4.4));
    bones.forEach((q) => L(...q, 'n', 2.4));
    // ears
    for (let i = 0; i <= 13; i++) {
      const half = i * 0.52;
      for (let j = -half; j <= half; j++) {
        const x = cx + s * (20 + j - (13 - i) * -0.15), y = cy - 24 + i;
        g.set(x, y, Math.abs(j) > half - 1.4 ? 'k' : Math.abs(j) < half - 3 ? 'q' : 'o');
      }
    }
  }
  g.oval(cx, cy, 28, 19, 'k');
  g.oval(cx, cy, 26.8, 17.8, 'o');
  // tabby stripes
  [[-6, 9], [0, 11], [6, 9]].forEach(([dx, len]) => g.rect(cx + dx - 1, cy - 17 + Math.abs(dx) / 4, 3, len - 4, 'O'));
  for (const s of [-1, 1]) for (const dy of [0, 5]) g.rect(s < 0 ? cx - 26 : cx + 20, cy + dy, 7, 2, 'O');
  // muzzle
  g.oval(cx - 6, cy + 8, 8, 6, 'c'); g.oval(cx + 6, cy + 8, 8, 6, 'c');
  g.line(cx, cy + 7, cx, cy + 10, 'k');
  for (const s of [-1, 1]) { g.line(cx, cy + 10, cx + s * 3, cy + 12, 'k'); g.line(cx + s * 3, cy + 12, cx + s * 6, cy + 10, 'k'); }
  if (happy) g.oval(cx, cy + 13, 2.2, 2, 'h');
  // eyes and cheeks
  for (const s of [-1, 1]) {
    const ex = cx + s * 13, ey = cy - 3;
    if (happy || blink) {
      for (let i = -4; i <= 4; i++) { const yy = ey + (happy ? Math.abs(i) * 0.7 - 1 : 1); g.set(ex + i, yy, 'k'); g.set(ex + i, yy + 1, 'k'); }
    } else {
      g.oval(ex, ey, 5, 5.6, 'k');
      g.oval(ex - 1.4 + lookX * 2, ey - 2 + lookY * 2, 1.8, 1.8, 'w');
      g.set(ex + 2 + lookX, ey + 3 + lookY, 'w');
    }
    g.oval(cx + s * 20, cy + 6, 3.4, 2, 'q');
  }
}

/* ---------- parol: the Filipino Christmas star ---------- */
function starRadius(theta, R) {
  const step = (Math.PI * 2) / 5;
  let a = (((theta + Math.PI / 2) % step) + step) % step;
  if (a > step / 2) a = step - a;
  const ri = R * 0.5, bx = ri * Math.cos(step / 2), by = ri * Math.sin(step / 2);
  return (R * by) / (Math.cos(a) * by - Math.sin(a) * (bx - R));
}
function drawParol(g, cx, cy, R, phase) {
  phase = Math.floor(phase * 2) / 2; // click round in steps, like the real ones
  const lights = ['y', 'h', 'b', 'r', 'g'];
  for (const s of [-1, 1]) { // tassels
    const tx = cx + s * R * 0.62, ty = cy + R * 0.85;
    for (let i = 0; i < R * 0.9; i++) g.rect(tx - 1 + Math.sin(phase + i / 3), ty + i, 3, 1, i % 3 ? 'h' : 'w');
  }
  for (let y = -R - 2; y <= R + 2; y++) for (let x = -R - 2; x <= R + 2; x++) {
    const r = Math.hypot(x, y), th = Math.atan2(y, x), edge = starRadius(th, R);
    if (Math.abs(r - R - 0.6) < 0.75) g.set(cx + x, cy + y, ((th * 6) / Math.PI + 20 + phase) % 2 < 1 ? 'y' : 'r');
    if (r <= edge + 0.7 && R > 8) g.set(cx + x, cy + y, 'k');
    if (r <= edge) {
      const seg = Math.floor(((th + Math.PI / 2 + Math.PI * 4) / (Math.PI / 5)) % 10);
      g.set(cx + x, cy + y, r < R * 0.24 ? 'w' : lights[(seg + Math.floor(r / 3) + Math.floor(phase)) % 5]);
    }
  }
}

/* ---------- gift boxes ---------- */
const WRAPS = {
  dots: (x, y) => (x % 5 === 2 && y % 5 === 2) || (x % 5 === 4 && y % 5 === 4),
  stripes: (x, y) => (x + y) % 6 < 3,
  checks: (x, y) => (x % 6 < 3) !== (y % 6 < 3),
  waves: (x, y) => (y + [0, 1, 2, 1][x % 4]) % 5 < 2,
  crosses: (x, y) => { const a = x % 6, b = y % 6; return (a === 2 && b > 0 && b < 4) || (b === 2 && a > 0 && a < 4); },
  studs: (x, y) => x % 5 > 0 && x % 5 < 4 && y % 5 > 0 && y % 5 < 4,
};
function giftArt({ w = 20, h = 15, a, b, wrap, bow }) {
  const total = w + 2, box = new Grid(total, h), lid = new Grid(total, 10);
  const f = WRAPS[wrap], mid = Math.floor(total / 2);
  box.rect(1, 0, w, h, (x, y) => (x === 0 || x === w - 1 || y === h - 1 ? 'k' : f(x, y) ? b : a));
  box.rect(mid - 1, 0, 3, h - 1, bow);
  lid.rect(0, 5, total, 5, (x, y) => (x === 0 || x === total - 1 || y === 0 || y === 4 ? 'k' : f(x, y + 3) ? b : a));
  lid.rect(mid - 1, 6, 3, 3, bow);
  lid.sprite(BOW, mid - 5, 0, { map: { r: bow, R: bow === 'r' ? 'R' : 'w' } });
  return { box, lid };
}

/* ---------- bowls ---------- */
function bowl(kind, t) {
  const g = new Grid(44, 38), cx = 21.5, soup = kind === 'pho' ? 't' : 'q';
  for (let i = 0; i < 3; i++) for (let j = 0; j < 8; j++) { // steam
    const y = 9 - j, x = 12 + i * 9 + Math.sin(j / 1.6 + t * 3 + i) * 1.6;
    if (y >= 0) g.set(x, y, j > 5 ? 'S' : 'w');
  }
  for (let y = 0; y < 18; y++) { // body
    const half = 20 * Math.sqrt(Math.max(0, 1 - (y / 19) ** 2.4));
    for (let x = -half; x <= half; x++) g.set(cx + x, 17 + y, Math.abs(x) > half - 1.3 || y === 17 ? 'k' : y > 5 && y < 10 ? (Math.floor(x + 40) % 4 < 2 === y < 8 ? 'c' : 'v') : 'b');
  }
  g.rect(14, 35, 16, 2, (x, y) => (y === 1 || x === 0 || x === 15 ? 'k' : 'v'));
  g.oval(cx, 17, 21, 7, 'k'); g.oval(cx, 17, 19.8, 5.9, 'B'); g.oval(cx, 17, 18.2, 4.8, soup);
  g.oval(cx, 17, 17.5, 4.3, (x, y) => {
    const wave = Math.sin(x * 0.9 + (y % 2) * 2) > -0.15;
    return wave ? (kind === 'pho' ? 'w' : 'P') : undefined;
  });
  if (kind === 'pho') {
    [[13, 15], [18, 17], [24, 15]].forEach(([x, y]) => { g.oval(x, y, 4.2, 2, 'n'); g.oval(x, y, 2.6, 1, 'q'); });
    [[10, 18], [16, 20], [21, 19], [27, 20], [31, 18], [29, 14], [22, 13]].forEach(([x, y]) => { g.set(x, y, 'g'); g.set(x + 1, y, 'M'); });
    g.oval(32, 15, 3, 1.8, 'M'); g.oval(32, 15, 1.8, 1, 'Y');
  } else {
    g.oval(15, 15, 5, 2.4, 'w'); g.oval(15, 15, 2.4, 1.5, 'y');
    g.rect(26, 11, 6, 6, (x) => (x === 5 ? 'e' : 'x'));
    [[20, 19], [24, 18], [12, 19], [29, 19], [18, 13]].forEach(([x, y]) => g.set(x, y, 'g'));
    g.set(22, 15, 'r'); g.set(25, 20, 'r'); g.set(10, 17, 'r');
  }
  g.line(28, 14, 41, 1, 'R', 1.6); g.line(31, 15, 43, 4, 'R', 1.6);
  return g;
}

/* ---------- sushi ---------- */
const nigiri = (top, mark) => ['...kkkkkkkkkk...', '..k1111111111k..', '.k121112111211k.', 'k12111211121112k', 'k11111111111111k', '.kkkkkkkkkkkkkk.', '.kwwwwwwwwwwwwk.', '.kwwwwSwwwwSwwk.', '..kkkkkkkkkkkk..'].map((r) => r.replace(/1/g, top).replace(/2/g, mark));
const maki = (a, b) => ['...kkkkkkkkkk...', '..kxxxxxxxxxxk..', '.kxwwwwwwwwwwxk.', '.kxwwwaaaawwwxk.', '.kxwwwaabbwwwxk.', '.kxwwwbbbbwwwxk.', '.kxwwwwwwwwwwxk.', '..kxxxxxxxxxxk..', '...kkkkkkkkkk...'].map((r) => r.replace(/a/g, '1').replace(/b/g, '2').replace(/1/g, a).replace(/2/g, b));
const SUSHI = [
  nigiri('o', 'c'), maki('o', 'g'), nigiri('h', 'P'), maki('r', 'm'),
  nigiri('y', 'Y').map((r) => r.slice(0, 7) + r.slice(7, 9).replace(/[^k.]/g, 'x') + r.slice(9)),
  maki('m', 'M'), nigiri('w', 'q'), maki('y', 'h'),
];

/* ---------- little people made of gingerbread ---------- */
const GINGER = mirror(['...kkkk', '..kNNNN', '.kNNNNN', '.kNNkNN', '.kNqNNk', '..kNNNN', '.kk1111', 'kNNNNNN', 'kwNNNNw', '.kkNNNN', '..kNNNw', '..kNNNN', '.kNNNNN', '.kNNNkk', '.kwwk..', '..kk...']);
const TOQUE = ['.....kk.....', '....kwwk....', '..kkbbbbkk..', '.kbbbbbbbbk.', '.kwwwwwwwwk.', '..kkkkkkkk..'];

function pine(g, x, y, h) {
  g.rect(x - 1, y - 3, 3, 3, 'n');
  for (let j = 0; j < h; j++) {
    const half = 1 + (j % 6) * 0.9 + (j / h) * 5;
    for (let i = -half; i <= half; i++) g.set(x + i, y - 3 - h + j, j % 6 < 2 ? 'w' : 'G');
  }
}
function palm(g, x, y, h) {
  for (let i = 0; i < h; i++) g.rect(x + Math.sin((i / h) * 1.6) * -4, y - i, 3, 1, i % 3 ? 'n' : 'N');
  const tx = x - 3, ty = y - h;
  for (const [dx, dy] of [[-12, 5], [-11, -2], [-5, -7], [5, -7], [11, -2], [12, 5]]) {
    for (let i = 0; i <= 14; i++) {
      const a = i / 14, px = tx + dx * a, py = ty + dy * a - Math.sin(a * Math.PI) * 4;
      g.rect(px, py, 2, i % 2 ? 3 : 2, i % 3 ? 'g' : 'G');
    }
  }
  g.oval(tx, ty + 2, 1.6, 1.6, 'n'); g.oval(tx + 4, ty + 2, 1.6, 1.6, 'n');
}
const PADLOCK = ['....kkkkkk....', '...kSSSSSSk...', '..kSSkkkkSSk..', '..kSk....kSk..', '..kSk....kSk..', 'kkkkkkkkkkkkkk', 'kyyyyyyyyyyyyk', 'kyYyyykkyyyyyk', 'kyYyykkkkyyyyk', 'kyyyyykkyyyyyk', 'kyyyyykkyyyyyk', 'kyyyyyyyyyyyyk', 'kkkkkkkkkkkkkk'];
