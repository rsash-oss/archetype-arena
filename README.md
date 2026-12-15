# Archetype Arena

Cross-era **Cricket & NBA** player archetype duels with era-normalized percentiles, interactive 6-axis dual radar charts, automated *"Did You Know?"* insights, **Free in-browser Kokoro-82M Neural AI voiceovers**, and instant **9:16 MP4 Reels / PNG** broadcast card exports.

## Features

- **Multi-Sport Switcher: Cricket (default) & NBA** — switch instantaneously between **12 Cricket archetypes × 4 eras (`1990s`–`2020s`)** (normalized per 100 balls) and **12 NBA archetypes × 4 eras** (normalized per 100 possessions).
- **Player-First Face-Offs & Quick Search** — pit legends against 2025–26 stars (*Sachin vs. Bumrah*, *Kohli vs. SKY*, *Abhishek vs. Sehwag*, *MJ vs. Wemby*, *Kobe vs. Ant*, *Steph vs. Shai*) via instant presets, clickable headliner chips, or nickname search (*Boom*, *SKY*, *King Kohli*, *Wemby*, *Ant*, *SGA*).
- **Era Normalization + Era Time-Machine** — era-relative percentiles (`1–99`), z-scores, 2K-style `OVR` ratings, and a cross-era Time-Machine projecting how one era's star translates to another decade's scoring environment.
- **Plain-English Labels Mode (Default ON)** — translates stat abbreviations (`SR`, `ECON`, `BDRY%`, `PTS/100`, `DRtg`, `3PA%`) into beginner-friendly labels across the UI and card exports.
- **Zero-Overflow Broadcast Dark 9:16 Reels & 4:5 Post Cards** — instant client-side Canvas export in **9:16 Reels/Shorts (`1080×1920`, default)** or **4:5 IG Post (`1080×1350`)** with monogram crests, visual comparison bars, and kinetic captions.
- **Audio & MP4 Reel Studio** — editable 15–20s / 30s spoken script + `.srt` captions, **Free in-browser Kokoro-82M Neural AI Voice** (zero API key), optional Cloud BYOK (ElevenLabs Flash v2.5 / OpenAI TTS), Upload MP3/WAV, Mic Record, procedural Reel SFX Beat, and native H.264+AAC **MP4** export.
- **Deep Links & JSON Schema** — URL query parameters (`?sport=cricket&...`) restore any duel; inspect or copy the Core Data Schema JSON in one click.

## Project Structure

```text
archetype-arena/
├── index.html                    # Main app shell (Cricket + NBA tabs)
├── styles.css                    # Broadcast & editorial sports design system
├── package.json                  # Dev server & unit test scripts
├── README.md                     # Project documentation
├── src/
│   ├── app.js                    # Multi-sport UI state, event handlers, deep-link sync, export studio
│   ├── data/
│   │   ├── cricketArchetypes.js  # 12 Cricket archetypes x 4 eras dataset, presets & aliases
│   │   └── archetypes.js         # 12 NBA archetypes x 4 eras dataset, presets & aliases
│   ├── engine/
│   │   ├── duelEngine.js         # Multi-sport percentile/z-score math, Time-Machine, insight & script engine
│   │   └── speechEngine.js       # Cricket/NBA phonetic normalizer, Free Kokoro-82M & Cloud TTS
│   └── render/
│       ├── radarSvg.js           # Zero-dependency 6-axis SVG dual radar chart
│       └── cardCanvas.js         # 9:16 & 4:5 Broadcast card renderer + MP4 audio-muxed Reel recorder
└── test/
    └── duelEngine.test.mjs       # Zero-dependency Node unit tests (Cricket + NBA)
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

Because the app is 100% static (HTML + CSS + ES Modules), it deploys for free with zero build configuration on:
- **GitHub Pages** (`https://rsash-oss.github.io/archetype-arena/`)
- **Vercel**
- **Netlify**
- **Cloudflare Pages**

## Roadmap

- **v1.2**: Automated `nba_api` / ESPNcricinfo clustering refresh pipeline + server-rendered Open Graph PNG cards via Next.js / Supabase Edge Functions.
