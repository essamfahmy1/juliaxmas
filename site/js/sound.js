/* Every sound is synthesised here, there are no audio files. */
const Sound = (() => {
  let ctx, out;
  function wake() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  function tone(freq, dur, { type = 'sine', vol = 0.2, to, delay = 0 } = {}) {
    if (!wake()) return;
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
  }
  const midi = (n) => 440 * 2 ** ((n - 69) / 12);
  function bell(n) { tone(midi(n), 1.1, { vol: 0.2 }); tone(midi(n) * 4, 0.35, { vol: 0.05 }); }

  function meow(pitch = 1) {
    if (!wake()) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(420 * pitch, t);
    o.frequency.linearRampToValueAtTime(720 * pitch, t + 0.14);
    o.frequency.linearRampToValueAtTime(380 * pitch, t + 0.5);
    f.type = 'bandpass'; f.Q.value = 3.5;
    f.frequency.setValueAtTime(700, t);
    f.frequency.linearRampToValueAtTime(2100 * pitch, t + 0.18);
    f.frequency.linearRampToValueAtTime(650, t + 0.5);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.4, t + 0.07);
    g.gain.linearRampToValueAtTime(0.0001, t + 0.52);
    o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + 0.55);
  }

  // Jingle Bells chorus: [note, beats]
  const E = 76, D = 74, C = 72, F = 77, G = 79;
  const SONG = [[E, 1], [E, 1], [E, 2], [E, 1], [E, 1], [E, 2], [E, 1], [G, 1], [C, 1.5], [D, 0.5], [E, 4],
    [F, 1], [F, 1], [F, 1.5], [F, 0.5], [F, 1], [E, 1], [E, 1], [E, 0.5], [E, 0.5], [E, 1], [D, 1], [D, 1], [E, 1], [D, 2], [G, 2],
    [E, 1], [E, 1], [E, 2], [E, 1], [E, 1], [E, 2], [E, 1], [G, 1], [C, 1.5], [D, 0.5], [E, 4],
    [F, 1], [F, 1], [F, 1.5], [F, 0.5], [F, 1], [E, 1], [E, 1], [E, 0.5], [E, 0.5], [G, 1], [G, 1], [F, 1], [D, 1], [C, 4]];
  let timer = null;
  function play(onNote) {
    stop();
    let i = 0;
    (function next() {
      const [n, beats] = SONG[i % SONG.length];
      if (!document.hidden) { bell(n); if (beats >= 1) tone(midi(n - 24), 0.5, { vol: 0.07, type: 'triangle' }); }
      onNote(i);
      i++;
      timer = setTimeout(next, beats * 300);
    })();
  }
  function stop() { clearTimeout(timer); timer = null; }

  return {
    bell, meow, play, stop,
    honk() { tone(330, 0.16, { type: 'square', vol: 0.09, to: 240 }); tone(247, 0.2, { type: 'square', vol: 0.09, to: 180, delay: 0.13 }); },
    pop() { tone(300, 0.12, { vol: 0.25, to: 900 }); },
    thud() { tone(170, 0.22, { type: 'triangle', vol: 0.35, to: 70 }); },
    nope() { tone(200, 0.16, { type: 'square', vol: 0.07 }); tone(150, 0.3, { type: 'square', vol: 0.07, delay: 0.17 }); },
    zip(n) { tone(260 + n * 40, 0.1, { type: 'triangle', vol: 0.16, to: 420 + n * 50 }); },
    tada() { [72, 76, 79, 84].forEach((n, i) => setTimeout(() => bell(n), i * 110)); },
  };
})();
