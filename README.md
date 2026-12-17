# Archetype Arena (v2.0)

**Cross-Era Cricket & NBA Player Duel Engine, Analytics Radar & 9:16 Reels Studio** — built with **React 19 + TypeScript + Vite 6** and a platform-agnostic `src/core/` engine designed for future **Expo / React Native** mobile reuse, multi-sport expansion, and **Admin vs. Viewer** user login.

Live Demo: **https://rsash-oss.github.io/archetype-arena/**

---

## Key Capabilities

- **182 Individual Players (91 Cricket + 91 NBA) with Player-Specific Stats**: Compare any two stars directly — even within the same archetype (e.g. **MS Dhoni vs. Rishabh Pant**, **Michael Jordan vs. Kawhi Leonard**) — each with their own authentic era-normalized stats, OVR rating, radar polygon, and Era Time-Machine projection.
- **Role-Adaptive Cricket 6-Skill Engine**: Automatically switches all 6 radar axes, card tiles, Time-Machine, insights, and scripts based on player roles:
  - `BATTING DUEL` (Batter/Keeper/All-Rounder vs. Batter)
  - `BOWLING DUEL` (Bowler/All-Rounder vs. Bowler)
  - `KEEPER DUEL` (Keeper vs. Keeper — 3 Batting + 3 Wicketkeeping skills)
  - `ALL-ROUND DUEL` (All-Rounder vs. All-Rounder — Batting + Bowling)
  - `BAT vs BALL CLASH` (Batter/Keeper vs. Bowler — 6 Phase & Impact Battle skills)
- **Admin vs. Viewer RBAC (Ready for Future Login)**:
  - **Admin** (default locally via `VITE_DEFAULT_ROLE=admin`): Full access to Stats Explorer + Broadcast Reels Studio (9:16 & 4:5 PNG/MP4 exports, Script/SRT/JSON, Voice Studio, Music Mixer).
  - **Viewer** (previewable in header): Full interactive stats, radar, Era Time-Machine, and deep-link sharing — Creator Studio downloads cleanly gated off.
- **Verified Voice Studio (Hindi & English · Non-Blocking Web Worker)**:
  - Free local browser AI voices running in a background Web Worker (zero UI freeze): **Meta MMS-TTS Hindi q8 (~36 MB)**, **Meta MMS-TTS English q8 (~36 MB)**, and **Kokoro-82M Studio English**.
  - All installed free system/Microsoft/Google/Apple browser voices grouped with **5 Delivery Style presets**.
  - Optional BYOK Cloud Studio (**ElevenLabs Flash v2.5** / **OpenAI TTS**), plus **Upload MP3/WAV** & **Mic Record**.
- **15 Configurable Script Styles + Per-Player Overrides**: Easily edit all 15 Hindi & English voiceover script templates or add custom player hooks/facts in `src/config/scriptTemplates.ts`, or shuffle styles in one click inside the Studio.
- **Live Free Sports Trivia & "On This Day" API**: Integrates zero-key Wikipedia REST Summary API (EN & Hindi) + Wikimedia "On This Day" Events API (with curated bilingual fallback in `src/config/playerFacts.ts`) displayed on screen and optionally injected into your spoken voiceover script.
- **Eye-Friendly Soft Dark Broadcast Theme & Tabbed Studio**: Refined matte charcoal-slate video/PNG palette for comfortable viewing, zero-clipping 6-skill radar chart, H2H scoreboard banner, and organized 3-tab Studio (`Script & Voice`, `Music Mixer`, `Card & JSON`).
- **Pro 6-Track Royalty-Free Background Music Mixer**: Choose from **Desi Trap · Cricket Hype**, **Stadium Anthem**, **Phonk Drift**, **Lo-Fi Analytics**, **Cinematic Knockout**, **No Music**, or **Upload Custom MP3/WAV** with volume control, live preview, and automatic ducking under narration.

---

## Architecture (Web + Future Mobile Ready)

```text
src/
├── config/
│   ├── appConfig.ts           # Typed VITE_* environment variables
│   ├── scriptTemplates.ts     # 15 editable EN/HI script templates + per-player custom hooks/facts
│   └── playerFacts.ts         # Curated bilingual player trivia bank & sports history fallback
├── core/                      # 100% pure TypeScript (ZERO DOM imports — shareable with Expo / React Native!)
│   ├── types.ts               # Domain types (Player, SportPlugin, Duel, RBAC)
│   ├── auth/permissions.ts    # Admin vs. Viewer RBAC matrix
│   ├── sports/                # Sport Plugin Architecture (add Football/Tennis/F1 in one file)
│   │   ├── cricketData.ts     # 91 Cricket stars & legends + 5 role comparison modes
│   │   ├── nbaData.ts         # 91 NBA stars & legends
│   │   └── registry.ts        # Multi-sport plugin registry
│   ├── engine/                # Duel engine, Era Time-Machine, Hindi/EN insights, template scripts, SRT
│   └── audio/                 # Voice & music catalogs
└── web/                       # React web UI, Canvas MP4/PNG studio, Web Audio music & TTS engines
    ├── context/AuthContext.tsx # Drop-in ready for Supabase / Clerk / Firebase Auth
    ├── services/factsService.ts # Free Wikipedia REST & Wikimedia On-This-Day API client + cache
    ├── audio/                 # Verified Web Worker TTS & 6-track Web Audio synthesizer
    ├── render/cardCanvas.ts   # Eye-friendly 1080×1920 & 1080×1350 broadcast canvas & MP4 muxer
    ├── components/            # Header, PlayerSelector, RadarChart, StatsPanel, BroadcastStudio
    └── styles/designSystem.css
```

---

## Local Development

```bash
cp .env.example .env.local   # Optional: customize VITE_DEFAULT_ROLE, VITE_DEFAULT_SPORT, etc.
npm install
npm run dev                  # Starts Vite dev server at http://localhost:5173
```

## Verification & Production Build

```bash
npm test                     # Run Vitest suite
npm run typecheck            # Strict TypeScript check
npm run build                # Build static production bundle into dist/
```

GitHub Pages automatically builds and deploys `dist/` on every push to `main` via `.github/workflows/deploy.yml`.
