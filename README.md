# ThreeJSASCIILoyKrathong

**Live demo:** https://loykrathong.three.sudarshantechlabs.com

![License: MIT](https://img.shields.io/badge/license-MIT-green) ![three.js r170](https://img.shields.io/badge/three.js-r170-black) ![WebGL](https://img.shields.io/badge/platform-WebGL-blue)

> A river on the full-moon night of Loy Krathong, drawn in coloured ASCII letters and rendered live with three.js. Krathongs with lit candles drift away on the water, paper lanterns rise into the sky and fireworks burst over the far bank. You can float your own.

ThreeJSASCIILoyKrathong is a single-page WebGL piece. A full moon hangs over a dark river. On the far bank stand a line of trees, two floodlit golden chedis and the lights of a village. Krathongs (small floating baskets of banana leaf and flowers, each with a candle and incense) drift away from you toward the far bank, and new ones are set on the water at its edges. Dozens of paper lanterns (khom loy) drift up into the sky, and fireworks burst over the bank and light the river. Click the river to float a krathong there, or press **Float my own** to go through the whole custom: prepare it, light it, make a wish and let it go. Every pixel on screen is a letter from a 17-step ASCII ramp.

## Screenshots

![ThreeJSASCIILoyKrathong screenshot 1](screenshots/screenshot-1.jpg)
![ThreeJSASCIILoyKrathong screenshot 2](screenshots/screenshot-2.jpg)
![ThreeJSASCIILoyKrathong screenshot 3](screenshots/screenshot-3.jpg)
![ThreeJSASCIILoyKrathong screenshot 4](screenshots/screenshot-4.jpg)
![ThreeJSASCIILoyKrathong screenshot 5](screenshots/screenshot-5.jpg)

## Overview

The sky, the moon, the far bank and the river are painted by one fragment shader into a small off-screen image with two by three and a half texels per character cell. The water mirrors the bank and the moon, broken up by ripples from value noise, with a column of moonlight down the middle. The krathongs, lanterns, fireworks, stars, lotus pads and reeds are drawn over it as points in six layers. A full-screen shader then reads each cell's colour, picks a letter by its brightness and draws that letter in the cell's colour. Everything that moves comes from a seeded simulation in plain JavaScript, shared line for line with the terminal version, [PythonASCIILoyKrathongTerminal](https://github.com/SUDARSHANCHAUDHARI/PythonASCIILoyKrathongTerminal), so both show the same night. There is no model, no texture file, no npm install and no build step.

## Features

- **Krathongs** on the river: about 22 at a time, in four flowers (lotus, jasmine, marigold and orchid), each with a candle, incense sticks and a glow on the water. They only ever drift away from you, slower and smaller with distance, and fade out near the far bank. New ones are set on the water at the left and right edges, from near you to mid-river.
- **Click the river** to float a krathong with the chosen flowers where you clicked, with a ripple.
- **Float my own** (or `T`): a card at the top walks you through four steps.
  1. **Prepare**: pick the flowers, and put in a coin for the river spirits or a lock of your hair to carry away last year's bad luck.
  2. **Light**: light the candle and the three incense sticks.
  3. **Wish**: press and hold for 3 seconds while a bar fills. Let go early and the wish starts again.
  4. **Let go**: swipe the water and your krathong floats away. A swipe in any direction, even toward you, gives it to the river; it never comes back. A show of seven fireworks goes up as it leaves.
- **Khom loy lanterns**: around 40 in the sky at once, a new one from the far bank about every second. Each is a warm orange paper body with a bright flame at its open bottom and a soft glow; it drifts up and sideways, gets smaller as it rises, and wavers in the river below. **Lantern** (or `L`) sends a big one up from near you.
- **Fireworks** burst over the far bank every 5 to 10 seconds, one to three at a time, in six colours: peonies, rings and gold willows with drooping trails. Each burst lights up the river and is reflected in it. **Fireworks** (or `F`) sends up three now. Sparks that fall to the river go out.
- A full moon with its reflection, stars that twinkle, two floodlit golden chedis (terraces, stacked rings, a bell and a thin ringed spire, dark on the side away from the moon, with small lights), a tree line, twinkling village lights along the bank, a wide shimmering path of moonlight on the water, lotus pads with a few flowers, and reeds with cattails at the near corners.
- A status line such as `loy krathong · lotus · krathongs 22 · lanterns 40 · next fireworks in 8 s`.
- A cell size slider from 4 to 10 pixels: small cells give fine detail, big cells give chunky letters.
- **Screenshot** saves a PNG; **Record** saves a video (MP4 where the browser supports it, otherwise WebM).
- A hamburger button opens the settings: **Flowers**, **On the river** (Float my own, Lantern, Fireworks), **Cell size** and **Capture**.
- Keyboard shortcuts: `1`-`4` flowers, `T` float my own, `L` lantern, `F` fireworks, `H` cell size, `S` screenshot, `V` record, `Space` pause, `R` restart. While you float your own: `C` coin, `O` lock of hair, `Enter` next step, hold `Space` to wish, an arrow key to let it go.
- URL option: `?flower=jasmine` (or `lotus`, `marigold`, `orchid`).
- Reduced-motion support: with `prefers-reduced-motion`, the night starts paused. Clicks, keys and the panel still work.
- A plain message instead of a blank screen when WebGL is not available.

## Usage

Open the page through any static file server:

```sh
git clone https://github.com/SUDARSHANCHAUDHARI/ThreeJSASCIILoyKrathong.git
cd ThreeJSASCIILoyKrathong
python3 -m http.server -b 127.0.0.1 8080
# open http://127.0.0.1:8080
```

Requirements: a current browser with WebGL 2 and an internet connection. three.js and the fonts load from a CDN.

## How It Works

- **Two passes.** The river renders into an off-screen target with 2 texels per character cell across and 3.5 down, so a texel is square on screen and round lanterns stay round. A full-screen shader samples each cell, takes its brightest colour channel as brightness and picks glyph `floor(clamp(lum^0.75 × 1.1, 0, 0.999) × 17)` from the ramp ` .,:-~=+*vxo%#&W@`. The letter comes from a glyph atlas drawn on a 2D canvas and is tinted with the cell's colour.
- **The river.** The view is 60 units tall; the water runs up to 34 and the far bank stands at 35.4, and the moon, chedis and village stand at fractions of the view's width. Above the waterline the shader paints the sky (lighter near the horizon), the moon and its halo, the tree line from value noise, the bank and the chedis with their terraces, three stacked rings, bell and thin ringed spire, gold and bright on the side facing the moon, dark on the other, with a sheen on the bell and a dark line under each terrace and ring. Below it, each point of water takes the mirror image of the bank and sky, shifted by two layers of value noise that shrink with distance, plus a wide column of moonlight.
- **Perspective.** On the water, a thing's size and speed scale with `1 - y/38`, so krathongs near you are big and quick and far ones are small and slow.
- **Six point layers.** Back to front: lights on the sky and water (stars, village lights, glints, reflections, ripples), the lotus pads, the krathongs and incense smoke, the reeds, the lanterns and fireworks, and a soft additive glow. The lights and the lanterns keep the brightest colour where points overlap. The pads and reeds never move, so they are uploaded once; the rest is rebuilt every frame.
- **Krathongs.** Each one is a round base cut from a banana trunk, ringed with banana leaf folded into 13 pleats, with a dome of petals in its flower's colours, a candle and incense sticks, and a coin or a lock of hair tied with red thread if you put them in. A new krathong comes every 0.8 to 2.6 seconds while fewer than 22 are on the water.
- **Fireworks.** A shell rises from the bank to between 45 and 55 units and bursts as one of three kinds: a peony (90 sparks flying out at different speeds into a filled ball, in two colours), a ring (64 sparks at one speed) or a gold willow whose long trails droop as they fall. Each burst briefly lights the sky around it and the river below, and every other spark is reflected in the water. Letting your own krathong go sends up a show of seven.
- **Shared maths.** The shader uses a GLSL port of the simulation's integer hash, value noise, tree line and chedi shape with unsigned 32-bit maths, so the river matches the terminal version.
- **Colour.** three.js colour management is off and the output is linear, so the colours in the code reach the screen unchanged.
- **Same night every time.** All placement and every random choice use a seeded generator (mulberry32), so the krathongs, lanterns and fireworks start the same on every load.

## Tech Stack

- [three.js](https://threejs.org/) r170, loaded as ES modules from jsDelivr through an import map
- WebGL 2 and GLSL
- `MediaRecorder` for video capture
- HTML and CSS, no framework and no build step
- Fonts: Chakra Petch and IBM Plex Mono from Google Fonts
- Node checks: three.js r170 (MIT), fetched into `checks/vendor/` and not committed

## Deployment

Served by the shared **threejs-sites** Cloudflare Worker at
**https://loykrathong.three.sudarshantechlabs.com**. A push to `main` does not deploy: after a change, redeploy from the `stl-edge` repo.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | None |
| Build command | (empty, there is no build) |
| Build output directory | `/` |

`_headers` adds the security headers. There is no `_redirects`: it is one page with no routes.

**Visit counter.** `functions/api/visits.js` is a Cloudflare Pages Function at `/api/visits` (GET reads, POST adds one). The page counts one visit per browser per day and shows the total in the top-left corner; while a recording is running the `● REC` line shares that corner. The count is stored in the shared D1 database `sudarshantechlabs-visits`, bound to the Pages project as `DB`, in the row `loykrathong`; the table creates itself. Without the binding, or on a local server, the counter simply stays hidden.

## License

MIT © 2026 Sudarshan Kishor Chaudhari (SudarshanTechLabs) — see [LICENSE](LICENSE).

---

## About

I'm Sudarshan Kishor Chaudhari, a Senior Quality Engineer, Test Automation specialist, and AI systems builder based in Bangkok, Thailand.

I have 13+ years of experience in software quality engineering, working across SaaS, fintech, gaming, web, mobile, cloud, and digital signage platforms. My background combines hands-on test automation with QA leadership, test strategy, CI/CD, release quality, production investigation, and cross-platform validation.

Alongside my professional QA career, I run [SudarshanTechLabs](https://sudarshantechlabs.com/), my independent engineering and product lab where I design, build, test, and ship software across Android, web, AI, cybersecurity, developer tooling, and cross-platform applications.

### What I work on

- ⚙️ **Quality Engineering & Test Automation** — Playwright, Selenium, Cypress, Appium, API testing, automation frameworks, end-to-end testing, CI/CD, release gates, GitHub Actions, risk-based testing, and production validation
- 🤖 **AI Systems & Automation** — AI agents, multi-agent orchestration, MCP servers, AI-assisted QA, prompt tooling, developer workflows, automation systems, and Claude Code plugins
- 📱 **Mobile & Cross-Platform Applications** — Android applications built with Kotlin and Jetpack Compose, Google Play releases, automated build and publishing pipelines, and cross-platform development spanning iOS, web, Windows, and macOS
- 🌐 **Web Applications & Platforms** — Full-stack applications using Next.js, TypeScript, Firebase, Cloudflare, REST APIs, and modern web infrastructure
- 🛠️ **Developer Tooling & CLI Engineering** — Rust, Python, TypeScript, CLI utilities, multi-repository tooling, build automation, release tooling, and engineering productivity systems
- 🛡️ **Cybersecurity & Observability** — Threat detection, log analysis, security auditing, vulnerability assessment, monitoring, and security-focused developer tools
- 📺 **Digital Signage & Device Platforms** — Content validation, playback testing, device compatibility, production investigation, monitoring, and QA across diverse hardware and operating-system environments

My work sits at the intersection of quality engineering, automation, AI, and software development. I approach products with a QA mindset from the beginning: understanding failure modes, designing for testability, automating repetitive work, and building release confidence into the engineering process.

Through SudarshanTechLabs, I also build products and tools from idea to production, covering architecture, development, testing, CI/CD, release automation, monitoring, and ongoing maintenance.

🌐 [sudarshantechlabs.com](https://sudarshantechlabs.com/) · 💼 [LinkedIn](https://linkedin.com/in/sudarshan-chaudhari) · 🐙 [GitHub](https://github.com/SUDARSHANCHAUDHARI) · ✉️ [sunny.sudarshan@gmail.com](mailto:sunny.sudarshan@gmail.com)
