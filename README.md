# Archetype Arena

Cross-era NBA player archetype duels with pace-adjusted percentiles, interactive 6-axis dual radar charts, automated *"Did You Know?"* stat insights, and instant **1080×1350 Instagram-ready PNG** card export.

## Features (v1 MVP)

- **12 Universal NBA Archetypes × 4 Eras (`1990s`–`2020s`)** — compare playstyles across decades (e.g., *'90s Two-Way Wing* vs *'20s Stretch Five*) or compare the same archetype across two eras (*Era Shift*).
- **Pace & Era Normalization** — metrics normalized per 100 possessions, era-relative percentiles (`1–99`), and z-scores against each decade's league average.
- **Filters** — Regular Season vs Playoffs split, plus Cohort Tier (`Median 50th`, `Star 75th`, `All-NBA 90th`).
- **Interactive Dual Radar Chart** — hover or click any axis to inspect raw per-100 stats, percentiles, and z-scores.
- **Instant 1080×1350 PNG Export** — client-side HTML5 Canvas renderer with *Paper* and *Broadcast* themes plus optional free-tier watermark.
- **Deep Links & JSON Schema** — URL query parameters restore any exact duel; Core Data Schema JSON can be inspected or copied in one click.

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
