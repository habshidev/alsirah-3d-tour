# Alsirah 3D Tour

Interactive 3D tour of **Alsirah Gardens** (حدائق السيرة), the commercial development next to Quba Mosque in Madinah, built for **Sawabe Real Estate** (سوابع العقارية).

The tour is one WebGL page: a master plan, a walkable 3D tour and a drone mode across 66 commercial units in two souqs (سوق الصحبة, 30 units, and سوق الجوار, 36 units), a 103-sheet unit plan viewer, and a full Arabic/English switch with RTL/LTR layout. A small serverless endpoint stores unit-mix scenarios in Redis.

**Client work.** The designs, plan sheets, unit data and brand assets belong to Sawabe Real Estate. This repository is kept for maintenance and handover; it is not open source.

## Layout

```
V6/                  the app
  main.js            entry point, language init, tour start
  world.js           renderer and camera loop, header modes, unit navigation
  scene.js           core geometry and 66 plots
  site.js            site layout, canopies, landscaping, shop signs
  architecture.js    unit shells and facades
  open-units.js      unit interiors, stairs, terraces, collision
  units-view.js      plan sheet viewer and unit cards
  district.js        surrounding city, plazas, Darb Al-Sunnah
  streets.js         perimeter wall, bus loop, road signs
  life.js            instanced pedestrians, birds, traffic
  lighting.js        day/sunset/night presets
  navigation.js      2D collision grid used by life.js
  audio.js           procedural footsteps/ambience, optional streams
  i18n.js            AR/EN dictionary and language switching
  body.html          markup
  style.css          styles
  allocation.js, units.json, outline.json, sheets.json, art.json
                     unit data, plan index, advertising textures
  build.cjs          esbuild bundle to dist/index.html (Three.js and fonts inlined)
  serve.cjs          static server for dist on 127.0.0.1:4173
  api/mix.js         serverless function: save and list unit-mix scenarios
  dist/              built site, ready to open
full63.cjs           geometry and navigation regression checks (Node)
gates64.cjs          gate, wall and lane checks (Node)
qa65.cjs, qa66_bilingual.cjs, logoqa.cjs, vercelqa.cjs
                     browser QA suites (Playwright)
web63.py             packs the web delivery zip
vercelpack.py        packs the deploy folder
```

## Run it

Needs Node 22 or newer.

```
cd V6
npm install
npm start
```

That builds `dist/index.html` and serves it at http://127.0.0.1:4173. To skip the build, open `V6/dist/index.html` in a WebGL2 browser (Chrome or Edge with hardware acceleration), keeping `assets/` and `plans/` next to it.

`node build.cjs` alone rebuilds the bundle. `?qa` on the URL exposes `window.alsirahQA` for scripted camera and unit checks.

## Scenario API

`V6/api/mix.js` reads three environment variables from the host. They are never committed:

- `ADMIN_CODE` the shared code that authorises saving
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

Without them the endpoint answers 503 and the tour still runs; only saving and loading scenarios is off.

To deploy on Vercel, use `V6/vercel.json` (build `npm run build`, output `dist`) and set the same variables in the project settings.

## What is not in this repository

- `V6/dist/plans/*.pdf`: the 66 high-resolution plan sheets (about 44 MB). The unit card's plan PDF link points at them, so copy them into `V6/dist/plans/` from the delivery package if you need that link. The WebP previews the plan viewer uses are included.
- `node_modules/`.

## QA

`full63.cjs` and `gates64.cjs` run on plain Node from the repository root. The `qa*.cjs` and `logoqa.cjs` suites need Playwright installed separately (`npm i -D playwright && npx playwright install chromium`).
