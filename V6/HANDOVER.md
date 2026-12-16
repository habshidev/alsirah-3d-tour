# ALSIRAH 3D — V6.3 Handover

## Source Layout (`V6/`)
- `i18n.js`: Complete bilingual AR/EN dictionary (`STRINGS.ar`, `STRINGS.en`), `getLang()`, `setLang()` (persists to `localStorage` `'alsirah_lang'`, supports `?lang=ar|en`), `onLangChange()`, `applyI18n()`, plus place names, compass directions, 3D sign labels, and 24 category translations.
- `main.js`: App entry, language initialization + `#langToggle` wiring, `ابدأ الجولة` / `Start Tour` home CTA (opens `المخطط العام` / `Master Plan`), scenario loader from `allocation.js`.
- `world.js`: Three.js renderer/camera loop, header mode switcher (`جولة ثلاثية الأبعاد` / `3D Tour`, `المخطط العام` / `Master Plan`, `درون` / `Drone`), unit dropdown navigation (`#sohbahUnits`, `#jiwarUnits`), `#places`, live language sync (`setLang()`), high-speed drone controls (`Shift` turbo, `Space`/`Ctrl` lift), localized compass (`#bearing`), distance-hysteresis labels (`#labels`, `#gardenPin`), mobile `#pad` arrow controls, `?qa` test hook.
- `scene.js` / `site.js` / `architecture.js`: Core project geometry, 66 commercial plots, canopies, Al-Masjid Quba, exhibition shells, rear palm/orchard groves (`bustan()`), landscaping, dynamic AR/EN shop signs.
- `open-units.js` / `units-view.js`: Open-unit interior layouts, staircases, landings, private/shared terraces, collision checks, 103 plan sheet viewer with live AR/EN labels and floor descriptions.
- `district.js`: Surrounding illustrative city blocks, Quba/Prophet's Mosque plazas, extended Darb Al-Sunnah without residential buildings along the route.
- `streets.js`: Perimeter wall (`fence()`), unnamed secondary entrance near parking, billboards, flags, Darb Al-Sunnah lighting, 3-bus shuttle loop (`x=165`), and live AR/EN 3D road/gantry signs (`Darb Al-Sunnah`, `To Al-Masjid an-Nabawi`, `To Alsirah Gardens`).
- `life.js`: Instanced pedestrians (gardens, Darb, Quba loop, Prophet's Mosque plaza, both entrances), birds, golf carts, surrounding vehicle traffic, localized visitor count tooltip.
- `lighting.js`: Day/Sunset/Night presets, sky shader, fog density, `T.Points` lamp halos, instanced shop ground pools, night emissives.
- `navigation.js`: 2D collision/pathfinding grid (`path`, `grid`, `idx`) used by `life.js` (minimap and yellow guidance dots removed).
- `audio.js`: Procedural footsteps/ambient audio + optional Wikimedia Commons streams with localized AR/EN status labels.
- `allocation.js` / `units.json` / `outline.json` / `sheets.json` / `art.json`: Commercial unit metadata, plan sheet index, optimized WebP advertising textures (`ad0`–`ad10`).
- `body.html` / `style.css`: Bilingual RTL Arabic & LTR English UI, `#langToggle` button on `#home`, separated header mode boxes, market dropdowns, frosted-glass HUD controls, mobile-only arrow pad (`#pad`).
- `build.cjs` / `serve.cjs` / `START.bat`: esbuild bundler (`dist/index.html`, embedding `@fontsource/vazirmatn` Arabic + Latin WOFF2 subsets), local HTTP server, Windows launcher.

## Build, QA & Packaging Commands
From `V6/`:
- `node build.cjs` — Builds `V6/dist/index.html` (embeds `node_modules` Three.js and Vazirmatn font).

From workspace root:
- `node full63.cjs` — Geometry & navigation regression (0 Darb buildings, 9585 tree/bush clipping checks, 66 units, 37 upper floors, 31 terraces, 30 crossings, 31 rail checks).
- `node gates64.cjs` — Gate openings, perimeter wall collision, bus lane, and surrounding vehicle lane checks.
- `node qa65.cjs` — Playwright Desktop + Mobile QA suite (pure Arabic check, single home button, header mode switcher, market unit dropdown jumps, S07 entry, drone Space/Ctrl, mobile `#pad` visibility & movement).
- `node qa66_bilingual.cjs` — Playwright Bilingual AR/EN Desktop + Mobile QA suite (homepage toggle, zero Arabic leak in English overview/unit card/plan modal/shell/drone compass/Darb sign, `localStorage` persistence across reload, round-trip back to Arabic, mobile LTR `#pad`).
- `python web63.py` — Generates `Alsirah-V6.3-Web.zip` (~10 MB) with `data-web` HTML, assets, `api/mix.js`, `units.json`, and 103 WebP plans.

## QA Hook (`?qa`)
Appending `?qa` to the URL exposes `window.alsirahQA` in `world.js` for automated camera placement, unit/plan inspection, and render stats (`info()`, `state()`). Inactive during normal usage.

## Known Limitations & Notes
- Original high-resolution banners folder (`بانارات`) is no longer present in the workspace; the build uses the previously extracted and WebP-compressed `ad0.png`–`ad10.png` / `V6/art.json`.
- Commercial unit interiors, surrounding city blocks, perimeter wall, and bus/vehicle routes are simplified architectural and visual simulations (official areas remain strictly from `units.json`).
- Environmental audio streams are fetched online from Wikimedia Commons when enabled by the user (falls back to procedural WebAudio offline).
- Chrome reserves `Ctrl+W`/`T`/`N`; avoid pressing `W` while holding `Ctrl` in drone mode (use `Ctrl` alone, or `Q`).
