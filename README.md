# Archetype Arena

Cross-era NBA player archetype duels with pace-adjusted percentiles, interactive 6-axis dual radar charts, automated *"Did You Know?"* stat insights, and instant **1080×1350 Instagram-ready PNG** card export.

## Features

- **12 Universal NBA Archetypes × 4 Eras (`1990s`–`2020s`)** — compare playstyles across decades (e.g., *'90s Two-Way Wing* vs *'20s Stretch Five*) or track one archetype's evolution across eras.
- **Find by Player Quick Search** — type any recognizable star or nickname (e.g., *Jordan*, *Jokic*, *Steph*, *Shaq*, *Luka*, *Rodman*) to auto-load their archetype and decade onto Side A or B.
- **Pace & Era Normalization + Era Time-Machine** — per-100-possession metrics, era-relative percentiles (`1–99`), z-scores, and a cross-era Time-Machine projecting how one side translates to the other's decade.
- **Plain-English Labels Mode** — one-click toggle that translates basketball abbreviations (`PTS/100`, `DRtg`, `3PA%`, `Z-Score`) into beginner-friendly labels across the UI and exports.
- **Zero-Overflow PNG & 9:16 Reels Card Export** — instant client-side Canvas export in **4:5 IG Post (`1080×1350`)** or **9:16 Reels/Shorts (`1080×1920`)** with safe-zone padding and Paper/Broadcast themes.
- **15–20s Animated Reel Video (`.webm`) + Voiceover Script & `.srt` Captions** — editable 15–20s / 30s spoken script (Hook → Analysis → *"Did You Know?"*), browser Voice Preview, downloadable `.txt` + `.srt` captions, and native browser `.webm` motion video recording.
- **Deep Links & JSON Schema** — URL query parameters restore any duel; inspect or copy the Core Data Schema JSON in one click.

## Project Structure

```text
archetype-arena/
├── index.html                 # Main app shell
├── styles.css                 # Editorial sports design system (vanilla CSS)
├── package.json               # Dev server & unit test scripts
├── README.md                  # Project documentation
├── src/
│   ├── app.js                 # UI state, event handlers, deep-link sync, export actions
│   ├── data/
│   │   └── archetypes.js      # 12 NBA archetypes x 4 eras dataset & presets
│   ├── engine/
│   │   └── duelEngine.js      # Percentile/z-score math, insight generator, JSON schema
│   └── render/
│       ├── radarSvg.js        # Zero-dependency 6-axis SVG dual radar chart
│       └── cardCanvas.js      # 1080x1350 Instagram portrait PNG canvas renderer
└── test/
    └── duelEngine.test.mjs    # Zero-dependency Node unit tests
```

## Run Locally

No build step or npm install is required — the app uses standard HTML, CSS, and browser ES Modules.

```bash
# Serve locally on http://localhost:3000
npm run dev

# Or use Python's built-in static server
python3 -m http.server 3000
```

## Run Tests

```bash
npm test
```

## Deployment

Because v1 is 100% static (HTML + CSS + ES Modules), it can be deployed for free with zero build configuration on:
- **GitHub Pages**
- **Vercel**
- **Netlify**
- **Cloudflare Pages**

## Roadmap

- **v1.1**: Cricket archetypes (per-100-balls phase metrics) + live `nba_api` / Basketball Reference clustering pipeline.
- **v1.2**: Server-rendered Open Graph PNG cards via Next.js / Supabase Edge Functions.
