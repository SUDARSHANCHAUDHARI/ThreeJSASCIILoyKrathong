# ThreeJSASCIILoyKrathong Repository Instructions

## Scope

ThreeJSASCIILoyKrathong is a single static page, `index.html`, with no build step and no asset files. Node checks live in `checks/`, and the shared `threejs-sites` Worker answers `/api/visits` and holds the `DB` binding; `functions/api/visits.js` is the older Cloudflare Pages version of the visit counter, kept but not deployed. Its runtime is three.js r170 (ES modules from jsDelivr through an import map, pinned to an exact version) and Google Fonts. Do not add a framework, bundler, backend or analytics unless the project owner explicitly asks.

## Behavior contracts

- The simulation lives between `// SIM-START` and `// SIM-END`. It is plain JavaScript with no THREE or DOM use, so `checks/sim-check.mjs` can cut it out and run it. The Python terminal version (`PythonASCIILoyKrathongTerminal/loy_krathong.py`) is a line-for-line port with the same constants, `rng`, `hash2`, `vnoise`, emitters, step order and order of random draws; keep the two in step.
- The view is `WORLD_H` = 60 units tall with y up from the bottom edge; x runs across. The water runs up to `WATER_TOP` = 34 and the chedis stand on the far bank at `BANK_Y` = 35.4. Everything in `layout(W)` (moon, chedis, village) stands at a fraction of the view's width W, so a resize that changes the aspect starts the night again.
- On the water, size and speed scale with `dk(y) = clamp(1 - y/38, 0.1, 1)`.
- The scene, back to front: a night sky lighter near the horizon, a full moon with a halo, a noise tree line (`treeTop`) with a lit rim, the bank (`bankTop`), two floodlit chedis (`chediW` / `chediAt`: three terraces, three stacked rings, a bell, a box and a thin ringed spire; gold, bright on the moon's side and dark on the other, with a sheen on the bell and a dark line under each terrace and ring; small twinkling lights along the terraces and at the tip), `N_VILLAGE` = 60 twinkling village lights along the bank, and the river, which mirrors the sky and bank around `WATER_TOP` through two layers of value noise that shrink with distance, plus a wide column of moonlight; a broken, shimmering moon path of two strands of points sits on top. Lotus pads float at the left and right edges and reeds with cattails stand at the near corners.
- Ambient mode (the default): about `KR_TARGET` = 22 krathongs. A krathong only ever drifts away from the viewer (y grows), slower with distance, fades from y 26 and is removed at `KR_GONE` = 33.2 or off the sides; it never comes back. While fewer than 22 non-own krathongs are on the water, a new one is placed at the left or right edge (outer fifth of the width, y 1.5-16) every 0.8-2.6 s (`KR_GAP`, `spawnEdge`). At most `KR_MAX` = 50.
- A click on the water (`poke`, y between 0.8 and `WATER_TOP` - 2) floats a krathong with the chosen flowers there, with a ripple; elsewhere it says "click the river to float a krathong". During prepare, light and wish a click is refused ("finish your krathong first").
- Lanterns (khom loy): `N_LANTERNS` = 26 at the start, then one from the bank every 0.4-1.2 s (`LANTERN_GAP`) while fewer than 70, so about 35-50 are in the sky. `launchLantern` (L, or the panel) sends a big one up from near the viewer, up to `MAX_LANTERNS` = 80. `lanternS` shrinks with age and with height; each drifts sideways its own way. Drawn as an orange paper body brightest near the bottom, a flame at the bottom, two glows and a four-point wavering reflection. Removed when tiny or off the top or sides.
- Fireworks: the first after 2-4 s (`FW_FIRST`), then 1-3 shells every 5-10 s (`FW_GAP`). `fireworks(sim, n)` queues n shells 0.45 s apart (F sends 3). Each shell has a kind (`FW_KINDS`): a peony (`SPARKS_PER_SHELL` = 90 sparks at 4-12 units/s, two colours), a ring (`RING_SPARKS` = 64 at 10.5-11.5) or a gold willow (90 at 5-9, lasting 3.2-4.4 s, less drag and gravity, long trails). Each burst adds a flash (`FLASH_LIFE` = 0.9 s) that glows over the sky and the river below. At most `MAX_SPARKS` = 3000; a spark is removed when it reaches the water, and every other one is reflected.
- Float my own (`toggleRitual`, T or the panel button): stages `prepare` → `light` → `wish` → `letgo` → `away` → `off`. Prepare: flowers (1-4) and offerings (`toggleOffering`: C coin, O lock of hair; refused outside prepare). `advance` (Enter, or the card's main button) moves prepare → light → wish, lighting the candle and incense on the way. Wish: holding (`holdWish` with press and release; `pulseWish` keeps it held for `WISH_GRACE` = 0.7 s, for terminals) fills `hold` over `WISH_TIME` = 3 s; let go early and it resets to 0. At 1 it moves to `letgo`. `letGo(dx, dy)` (a swipe of at least 2 units, an arrow key, or Enter) sets the krathong free: `held` turns false, it drifts across at most 0.7 of the swipe's direction but always away, a ripple and a show of `LET_GO_SHOW` = 7 fireworks go up. When it leaves the water the stage goes back to `off`. T during prepare, light, wish or letgo puts it down and removes it.
- Rendering is two passes, like the ASCII koi pond. Pass 1 draws into a render target with 2 texels per cell across and 3.5 down: the river shader (`above` for sky, moon, trees, bank and chedis; the river below `WATER_TOP`), then six point layers: 0 lights on the sky and water (stars, village lights, glints, sparkles, reflections, ripples; max blending), 1 lotus pads (static), 2 krathongs and incense smoke, 3 reeds (static), 4 lanterns and fireworks (round, max blending), 5 additive glow. Layers 1 and 3 never move and are uploaded once per layout (`emitStatic`); the others every frame (`emitDynamic`). Every layer must fit its `LAYER_MAX` buffer; `sim-check` checks this. The shader uses a GLSL port of `hash2`, `vnoise`, `treeTop`, `bankTop` and `chediW` with unsigned 32-bit maths. Pass 2 is the ASCII shader: glyph index `floor(clamp(pow(lum, 0.75) * 1.1, 0.0, 0.999) * uCount)` over ` .,:-~=+*vxo%#&W@`.
- Do not name a shader variable `half` or another reserved word.
- Colour management is off before the first `THREE.Color`, and the output is linear, so shader colours are screen colours.
- Keys: `1`-`4` flowers, `T` float my own, `C` coin, `O` lock of hair, `Enter` next step, `Space` hold to wish (in the wish stage) or pause, arrows let go (in the let go stage), `L` lantern, `F` fireworks, `H` cell size, `S` screenshot, `V` record, `R` restart. Keys, the panel (Flowers, On the river, Cell size, Capture) and the ritual card change the same state and `syncPanel` copies it back. A focused panel button or slider keeps Space, Enter and the arrows for itself.
- URL option `flower` (`lotus`, `jasmine`, `marigold`, `orchid`) picks the starting flowers.
- The hamburger button opens and closes the settings with correct `aria-expanded`. Keep `[hidden] { display: none !important; }`, because `.panel`, `.ritual` and `.nogl` set `display: grid`.
- `prefers-reduced-motion` starts paused. Clicks, keys and the panel still work.
- When WebGL is unavailable, the page shows the `#nogl` message instead of a blank screen.
- Keep the `window.__loy` test hook (`state`, `sim`, `poke`, `toggleRitual`, `advance`, `holdWish`, `letGo`, `setFlower`, `offering`, `lantern`, `fireworks`, `grid`, `drawAt`, `run`). `drawAt(t)` restarts the night, runs it to t seconds in 1/30 s steps, pauses and draws that frame, because background tabs throttle `requestAnimationFrame`; `run(t)` runs on from the current state.
- The visit counter posts at most once per browser per day to `/api/visits` (site name `loykrathong`, localStorage key `loykrathong-visit-day`) and stays hidden when it cannot be reached or while recording.
- Change the look only when the project owner asks, one part at a time.

## Verification

Syntax-check the module script before committing:

```sh
awk '/<script type="module">/{f=1;next}/<\/script>/{f=0}f' index.html > /tmp/asciiloykrathong-check.mjs && node --check /tmp/asciiloykrathong-check.mjs
```

The Node checks live in `checks/`. Run everything below from `checks/`. First fetch the vendor file into `checks/vendor/` (ignored by Git):

```sh
curl --create-dirs -fsSLo vendor/three.module.js https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js
```

Then run each check and its control:

```sh
node sim-check.mjs      # exit 0: determinism, krathongs drift away and are replaced at the edges, clicks, lanterns, fireworks, float my own (prepare, light, wish, let go), drawing fits LAYER_MAX, status
node control-sim.mjs    # exit 1: same check with letGo broken so your krathong stays held and comes back toward you
node api-check.mjs      # exit 0: import map pins three@0.170.0, vendor is r170, every THREE.* name the page uses exists in r170
node control-api.mjs    # exit 1: same check with a removed API (THREE.sRGBEncoding) added to the page
```

A shader or WebGL error does not show up in these checks. It only appears in the browser console, so serve the folder (`python3 -m http.server -b 127.0.0.1`) and ask the owner to confirm the render. The bind address is not optional: without it `http.server` listens on every interface and serves the whole folder. Do not use browser automation, screenshots, recordings or traces unless the project owner explicitly authorizes that exact action in the current request.

## Repository safety

- Use `SUDARSHANCHAUDHARI <sunny.sudarshan@gmail.com>` for Git operations.
- Stage files explicitly; do not use `git add .`.
- Never commit `.env*`, credentials, private keys, host-local state, or generated caches.
- This repository is **public**: the project owner approved public visibility on 2026-12-05. Everything committed here is world-readable, so never add anything that should not be.
- Do not add GitHub Actions workflows.
