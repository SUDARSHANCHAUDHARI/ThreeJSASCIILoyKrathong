// Known-answer check for the Loy Krathong simulation in ../index.html. It cuts the block between `// SIM-START` and
// `// SIM-END` out of the page itself, so it tests the code the page runs. Hand-worked answers:
// 1. rng(1) is deterministic and stays in 0..1; two nights built from the same seed are identical after 20 s.
// 2. Krathongs: the night opens with KR_TARGET (22) of them. Every one that is not held only drifts away (its y never
//    goes down), dims past y 26 and is gone before KR_GONE; new ones are placed at the river's edges (outer fifth
//    of the width either side, y 1.5-16), so over three minutes the count stays between 15 and 26.
// 3. Clicks: a click on the river floats a krathong there with the chosen flowers and a ripple; a click on the sky
//    or the far bank does not; at KR_MAX the river is full.
// 4. Lanterns: the night opens with N_LANTERNS (26); L sends one up from near the bottom; it rises, shrinks, and is
//    gone within a minute. Ambient lanterns keep going up from the far bank, so the sky keeps at least 25 of them.
// 5. Fireworks: F queues three shells 0.45 s apart; each bursts at its apex as a peony, a ring or a willow, each
//    flash lights the sky and river and fades, the sparks fall and fade, and every one is gone within 5 s of its
//    burst. Ambient fireworks come every 5-10 s, and all three kinds turn up.
// 6. Float my own: T starts it (held at the near bank, unlit); offerings only go in while preparing; Enter lights
//    it; holding fills the wish in WISH_TIME s, and letting go early empties it; key repeats (pulseWish) fill it
//    too and it drains when they stop; a swipe toward the viewer still sends it away, with LET_GO_SHOW (7) fireworks; it then
//    only drifts away and is gone within 70 s, ending the ritual with a note. T during the ritual puts it down.
// 7. Drawing: static and moving points are finite, have a size, and every layer fits the page's LAYER_MAX buffers
//    even with a full river, a full sky of lanterns, the most sparks and your own lit krathong; the status line
//    reads like "loy krathong · lotus · krathongs 22 · lanterns 26 · next fireworks in 4 s".
// Usage: node sim-check.mjs           (checks the page)
//        control: node control-sim.mjs (same check with letting go broken so your krathong stays in your hands; must fail)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const page = () => readFileSync(here('../index.html'), 'utf8');
export const pageSim = () => {
  const m = page().match(/\/\/ SIM-START[\s\S]*?\/\/ SIM-END/);
  assert.ok(m, 'SIM-START ... SIM-END block not found in index.html');
  return m[0];
};
const layerMax = () => {
  const m = page().match(/const LAYER_MAX = \[([\d,\s]+)\]/);
  assert.ok(m, 'LAYER_MAX not found in index.html');
  return m[1].split(',').map(Number);
};

const NAMES = ['rng', 'makeSim', 'stepSim', 'poke', 'toggleRitual', 'advance', 'holdWish', 'pulseWish', 'letGo', 'setFlower',
               'toggleOffering', 'launchLantern', 'fireworks', 'emitStatic', 'emitDynamic', 'statusText', 'lanternS',
               'KR_TARGET', 'KR_MAX', 'KR_GONE', 'WATER_TOP', 'WISH_TIME', 'SPARKS_PER_SHELL', 'MAX_LANTERNS', 'MAX_SPARKS', 'WORLD_H', 'N_LANTERNS', 'LET_GO_SHOW', 'FLASH_LIFE'];
const load = (code) => new Function(`${code}\nreturn { ${NAMES.join(', ')} };`)();
const run = (S, sim, seconds, each) => {
  for (let i = 0; i < Math.round(seconds * 30); i++) { S.stepSim(sim, 1 / 30); if (each) each(sim); }
};
const ASPECT = 16 / 9;

export function check(code) {
  const S = load(code);

  // 1. determinism
  const r1 = S.rng(1), r2 = S.rng(1);
  for (let i = 0; i < 1000; i++) { const v = r1(); assert.ok(v >= 0 && v < 1, `rng value ${v} outside 0..1`); assert.equal(v, r2()); }
  const d1 = S.makeSim(ASPECT, 3), d2 = S.makeSim(ASPECT, 3);
  for (const d of [d1, d2]) { S.poke(d, 40, 10); S.fireworks(d, 2); S.launchLantern(d); }
  run(S, d1, 20); run(S, d2, 20);
  const snap = (d) => [d.krathongs, d.lanterns, d.sparks, d.shells, d.queue, d.ripples, d.krT, d.lanT, d.fwT, d.ritual];
  assert.deepEqual(snap(d1), snap(d2), 'same seed gave different nights');

  // 2. krathongs drift away, fade and are replaced at the edges
  const k = S.makeSim(ASPECT, 1);
  assert.equal(k.krathongs.length, S.KR_TARGET, `the night opened with ${k.krathongs.length} krathongs`);
  const lastY = new Map(k.krathongs.map((x) => [x.id, x.y]));
  const firstIds = new Set(lastY.keys());
  let lo = Infinity, hi = 0, born = 0;
  run(S, k, 180, (s) => {
    lo = Math.min(lo, s.krathongs.length); hi = Math.max(hi, s.krathongs.length);
    for (const x of s.krathongs) {
      if (lastY.has(x.id)) assert.ok(x.y >= lastY.get(x.id), `krathong ${x.id} drifted back toward the viewer`);
      else {
        born++;
        assert.ok(x.y >= 1.5 && x.y <= 16.2 && (x.x < 0.2 * s.Wu + 1 || x.x > 0.8 * s.Wu - 1), `a new krathong appeared mid-river at ${x.x.toFixed(1)}, ${x.y.toFixed(1)}`);
      }
      assert.ok(x.y < S.KR_GONE, `krathong ${x.id} is still there at y ${x.y.toFixed(2)}`);
      lastY.set(x.id, x.y);
    }
  });
  assert.ok(lo >= 15 && hi <= 26, `krathong count wandered between ${lo} and ${hi}`);
  assert.ok(born >= 20, `only ${born} new krathongs in three minutes`);
  assert.ok(![...firstIds].some((id) => k.krathongs.some((x) => x.id === id)), 'a krathong from the start was still floating after three minutes');

  // 3. clicks on the river
  const c = S.makeSim(ASPECT, 1);
  assert.equal(S.setFlower(c, 2), 'marigold flowers');
  const n0 = c.krathongs.length;
  assert.equal(S.poke(c, 50, 12), 'a marigold krathong floats from here');
  assert.equal(c.krathongs.length, n0 + 1);
  const mine = c.krathongs[c.krathongs.length - 1];
  assert.deepEqual([mine.x, mine.y, mine.flower, mine.lit], [50, 12, 2, true]);
  assert.equal(c.ripples.length, 1, 'no ripple where the krathong was placed');
  assert.equal(S.poke(c, 50, 45), 'click the river to float a krathong');
  assert.equal(S.poke(c, 50, S.WATER_TOP - 1), 'click the river to float a krathong');
  assert.equal(c.krathongs.length, n0 + 1, 'a click on the sky floated a krathong');
  while (c.krathongs.length < S.KR_MAX) S.poke(c, 30, 10);
  assert.equal(S.poke(c, 30, 10), 'the river is full');

  // 4. lanterns
  const l = S.makeSim(ASPECT, 1);
  assert.equal(l.lanterns.length, S.N_LANTERNS, `the night opened with ${l.lanterns.length} lanterns`);
  l.lanT = 1e9;
  assert.equal(S.launchLantern(l), 'a lantern rises');
  const lan = l.lanterns[l.lanterns.length - 1];
  let prevY = lan.y, prevS = S.lanternS(lan), gone = -1;
  for (let i = 1; i <= 60 * 30; i++) {
    S.stepSim(l, 1 / 30);
    if (!l.lanterns.includes(lan)) { gone = i / 30; break; }
    assert.ok(lan.y > prevY && S.lanternS(lan) < prevS, 'a lantern stopped rising or shrinking');
    prevY = lan.y; prevS = S.lanternS(lan);
  }
  assert.ok(gone > 5 && gone < 60, `your lantern left the sky after ${gone} s`);
  const l2 = S.makeSim(ASPECT, 1), start = l2.lanterns.length;
  let ups = 0, fewest = Infinity;
  run(S, l2, 60, (s) => { ups += s.lanterns.filter((x) => x.age === 1 / 30).length; fewest = Math.min(fewest, s.lanterns.length); });
  assert.ok(fewest >= 25, `the sky thinned to ${fewest} lanterns`);
  assert.ok(ups >= 30, `only ${ups} lanterns went up from the far bank in a minute (started with ${start})`);
  while (l2.lanterns.length < S.MAX_LANTERNS) S.launchLantern(l2);
  assert.equal(S.launchLantern(l2), 'the sky is full of lanterns');

  // 5. fireworks
  const f = S.makeSim(ASPECT, 1);
  f.fwT = 1e9;
  assert.equal(S.fireworks(f, 3), '3 fireworks go up');
  assert.equal(S.fireworks(f, 1), 'a firework goes up');
  f.queue = [0, 0.45, 0.9];
  let launched = 0, maxSparks = 0;
  for (let i = 0; i < 2 * 30; i++) {
    const before = f.shells.length; S.stepSim(f, 1 / 30); launched += Math.max(0, f.shells.length - before);
    maxSparks = Math.max(maxSparks, f.sparks.length);
  }
  let maxFlash = 0;
  run(S, f, 2, (s) => { maxSparks = Math.max(maxSparks, s.sparks.length); maxFlash = Math.max(maxFlash, s.flashes.length); });
  assert.equal(f.shells.length, 0, 'a shell never burst');
  assert.ok(maxSparks >= 3 * 60, `only ${maxSparks} sparks at once`);
  assert.ok(maxFlash >= 1, 'a burst did not light the sky and river');
  run(S, f, 5);
  assert.equal(f.sparks.length, 0, 'sparks were still falling 5 s after the last burst');
  assert.equal(f.flashes.length, 0, 'a flash did not fade');
  const f2 = S.makeSim(ASPECT, 1);
  let shellsSeen = 0;
  const kinds = new Set();
  run(S, f2, 120, (s) => { for (const x of s.shells) if (Math.abs(x.y - 35.9 - x.vy / 30) < 1e-9) { shellsSeen++; kinds.add(x.kind); } });
  assert.ok(shellsSeen >= 20, `only ${shellsSeen} ambient fireworks in two minutes`);
  assert.equal(kinds.size, 3, `only burst kinds ${[...kinds]} in two minutes`);

  // 6. float my own
  const m = S.makeSim(ASPECT, 1);
  assert.equal(S.toggleOffering(m, 'coin'), 'offerings go in while you prepare');
  assert.equal(S.toggleRitual(m), 'prepare your krathong');
  const own = m.mine;
  assert.ok(own && own.held && !own.lit && own.own, 'your krathong did not start held and unlit');
  assert.equal(S.poke(m, 40, 10), 'finish your krathong first');
  assert.equal(S.toggleOffering(m, 'coin'), 'a coin added');
  assert.equal(S.toggleOffering(m, 'hair'), 'a lock of hair added');
  assert.equal(S.toggleOffering(m, 'hair'), 'a lock of hair taken out');
  S.setFlower(m, 3);
  assert.equal(own.flower, 3, 'the flowers did not change while preparing');
  assert.match(S.statusText(m), /your krathong: prepare \(coin\)$/);
  const at = [own.x, own.y];
  assert.equal(S.advance(m), 'now light the candle');
  assert.equal(S.advance(m), 'the candle and incense are lit');
  assert.ok(own.lit, 'the candle did not light');
  S.setFlower(m, 0);
  assert.equal(own.flower, 3, 'the flowers changed after preparing');
  S.holdWish(m, true);
  run(S, m, 1.5);
  assert.ok(Math.abs(m.ritual.hold - 0.5) < 0.02, `after 1.5 s of holding the wish is at ${m.ritual.hold.toFixed(3)}`);
  S.holdWish(m, false);
  assert.equal(m.ritual.hold, 0, 'letting go early did not empty the wish');
  for (let i = 0; i < 60; i++) { if (i % 9 === 0) S.pulseWish(m); S.stepSim(m, 1 / 30); }
  const partial = m.ritual.hold;
  assert.ok(partial > 0.6, `key repeats filled the wish only to ${partial.toFixed(3)}`);
  run(S, m, 1.5);
  assert.ok(m.ritual.hold < partial, 'the wish did not drain when the key repeats stopped');
  assert.equal(m.ritual.stage, 'wish');
  S.holdWish(m, true);
  run(S, m, S.WISH_TIME + 0.2);
  assert.equal(m.ritual.stage, 'letgo', 'a full wish did not move on to letting go');
  assert.deepEqual([own.x, own.y], at, 'your krathong moved while you held it');
  assert.equal(S.letGo(m, -0.2, -1), 'your krathong floats away');   // a swipe toward the viewer
  assert.equal(m.ritual.stage, 'away');
  assert.equal(m.queue.length, S.LET_GO_SHOW, 'letting go did not set off the fireworks show');
  let y0 = own.y, goneAt = -1;
  for (let i = 1; i <= 70 * 30; i++) {
    S.stepSim(m, 1 / 30);
    if (m.mine === null) { goneAt = i / 30; break; }
    assert.ok(own.y > y0, 'your krathong came back toward you');
    y0 = own.y;
  }
  assert.ok(goneAt > 10, `your krathong was out of sight after ${goneAt} s`);
  assert.equal(m.ritual.stage, 'off');
  assert.equal(m.note, 'your krathong floated out of sight');
  assert.ok(!m.krathongs.includes(own));
  S.toggleRitual(m);
  assert.equal(S.toggleRitual(m), 'you put your krathong down');
  assert.equal(m.mine, null);
  assert.equal(m.ritual.stage, 'off');
  assert.equal(S.letGo(m, 0, 1), 'nothing to let go yet');

  // 7. drawing and status
  const max = layerMax();
  const s7 = S.makeSim(ASPECT, 1);
  S.toggleRitual(s7); S.toggleOffering(s7, 'coin'); S.toggleOffering(s7, 'hair'); S.advance(s7); S.advance(s7);
  S.holdWish(s7, true);
  run(S, s7, 1);
  s7.ritual.stage = 'off';                       // clicks float krathongs only outside the ritual
  for (let i = 0; i < S.KR_MAX && s7.krathongs.length < S.KR_MAX; i++) S.poke(s7, 20 + i, 3 + i % 6);
  assert.equal(s7.krathongs.length, S.KR_MAX, 'could not fill the river');
  s7.ritual.stage = 'wish';
  while (s7.lanterns.length < S.MAX_LANTERNS) S.launchLantern(s7);
  S.fireworks(s7, 30);
  let worst = [0, 0, 0, 0, 0, 0];
  const stat = [0, 0, 0, 0, 0, 0];
  const ok = (x, y, r, g, bl, size) => assert.ok(size > 0 && Number.isFinite(x + y + r + g + bl + size), 'a point is not finite');
  S.emitStatic(s7, (x, y, r, g, bl, size, layer) => { stat[layer]++; ok(x, y, r, g, bl, size); });
  for (let i = 0; i < 16; i++) {
    run(S, s7, 0.5);
    const dyn = [0, 0, 0, 0, 0, 0];
    S.emitDynamic(s7, (x, y, r, g, bl, size, layer) => { dyn[layer]++; ok(x, y, r, g, bl, size); });
    worst = worst.map((w, j) => Math.max(w, dyn[j]));
  }
  assert.ok(stat[1] > 200 && stat[3] > 500, `static layers drew too little: ${stat}`);
  assert.ok(worst[0] > 500 && worst[2] > 3000 && worst[4] > 500 && worst[5] > 50, `moving layers drew too little: ${worst}`);
  for (let i = 0; i < 6; i++) {
    assert.ok(stat[i] + worst[i] <= max[i], `layer ${i} needs ${stat[i] + worst[i]} points but LAYER_MAX holds ${max[i]}`);
  }
  const s8 = S.makeSim(ASPECT, 1);
  assert.match(S.statusText(s8), /^loy krathong · lotus · krathongs 22 · lanterns 26 · next fireworks in \d+ s$/);
  S.toggleRitual(s8);
  assert.match(S.statusText(s8), /· your krathong: prepare \(no offerings\)$/);
  return true;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  check(pageSim());
  console.log('sim-check passed: determinism, krathongs drift away and are replaced at the edges, clicks, lanterns, fireworks, float my own (prepare, light, wish, let go), drawing fits LAYER_MAX, status');
}
