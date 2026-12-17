import { describe, expect, it } from 'vitest';
import { CRICKET_PLAYERS } from '@core/sports/cricketData';
import { NBA_PLAYERS } from '@core/sports/nbaData';
import {
  buildDuel,
  computeEraTranslation,
  filterPlayers,
  generateVoiceoverScript,
  parseDuelFromQuery,
  resolveCricketComparisonMode,
  searchPlayers,
} from '@core/engine/duelEngine';
import { chunkSpeechText, generateSrtFromScript, toSpokenText } from '@core/engine/speechText';
import { hasPermission } from '@core/auth/permissions';
import {
  VOICE_DELIVERY_PRESETS,
  getLocalVoicesForLang,
  groupBrowserVoices,
} from '@core/audio/voiceCatalog';
import { MUSIC_TRACKS } from '@core/audio/musicCatalog';

describe('Expanded Player-Specific Databases (Cricket & NBA)', () => {
  it('loads elaborative Cricket (120+) and NBA (120+) player rosters across 6 decades (1970s–2020s) with unique IDs', () => {
    expect(CRICKET_PLAYERS.length).toBeGreaterThanOrEqual(120);
    expect(NBA_PLAYERS.length).toBeGreaterThanOrEqual(120);

    const cricketIds = new Set(CRICKET_PLAYERS.map((p) => p.id));
    const nbaIds = new Set(NBA_PLAYERS.map((p) => p.id));
    expect(cricketIds.size).toBe(CRICKET_PLAYERS.length);
    expect(nbaIds.size).toBe(NBA_PLAYERS.length);

    const cricketEras = new Set(CRICKET_PLAYERS.map((p) => p.era));
    const nbaEras = new Set(NBA_PLAYERS.map((p) => p.era));
    for (const era of ['1970s', '1980s', '1990s', '2000s', '2010s', '2020s'] as const) {
      expect(cricketEras.has(era)).toBe(true);
      expect(nbaEras.has(era)).toBe(true);
    }
  });

  it('gives MS Dhoni and Rishabh Pant completely distinct player stats despite sharing Wicketkeeper role', () => {
    const duel = buildDuel({
      sport: 'cricket',
      lang: 'en',
      playerA: 'ms-dhoni',
      playerB: 'rishabh-pant',
    });

    expect(duel.comparisonMode?.id).toBe('keeping');
    expect(duel.sideA.slug).toBe('keeper-enforcer');
    expect(duel.sideB.slug).toBe('keeper-enforcer');
    expect(duel.sideA.metrics.stumping_speed).toBeGreaterThan(duel.sideB.metrics.stumping_speed);
    expect(duel.sideA.metrics.bat_avg).toBeGreaterThan(duel.sideB.metrics.bat_avg);
    expect(duel.sideB.metrics.sr_per_100).toBeGreaterThan(duel.sideA.metrics.sr_per_100);
    expect(duel.sideB.metrics.boundary_pct).toBeGreaterThan(duel.sideA.metrics.boundary_pct);
    expect(duel.axisComparison.map((x) => x.key)).toEqual([
      'sr_per_100',
      'bat_avg',
      'boundary_pct',
      'keep_dismissals',
      'stumping_speed',
      'clean_glove_pct',
    ]);
    expect(duel.insight).toContain('MS Dhoni');
    expect(duel.insight).toContain('Rishabh Pant');
  });

  it('gives Michael Jordan, Kawhi Leonard, and Scottie Pippen distinct NBA stats inside Two-Way Wing', () => {
    const mjVsKawhi = buildDuel({
      sport: 'nba',
      lang: 'en',
      playerA: 'michael-jordan',
      playerB: 'kawhi-leonard',
    });
    expect(mjVsKawhi.sideA.slug).toBe('two-way-wing');
    expect(mjVsKawhi.sideB.slug).toBe('two-way-wing');
    expect(mjVsKawhi.sideA.metrics.pts_per_100).toBeGreaterThan(mjVsKawhi.sideB.metrics.pts_per_100);
    expect(mjVsKawhi.sideB.metrics.three_pt_rate).toBeGreaterThan(mjVsKawhi.sideA.metrics.three_pt_rate);
    expect(mjVsKawhi.sideA.metrics.ast_per_100).not.toBe(mjVsKawhi.sideB.metrics.ast_per_100);

    const mjVsPippen = buildDuel({
      sport: 'nba',
      lang: 'en',
      playerA: 'michael-jordan',
      playerB: 'scottie-pippen',
    });
    expect(mjVsPippen.sideA.metrics.pts_per_100).toBeGreaterThan(mjVsPippen.sideB.metrics.pts_per_100);
    expect(mjVsPippen.sideB.metrics.reb_per_100).toBeGreaterThan(mjVsPippen.sideA.metrics.reb_per_100);
  });
});

describe('Role-Adaptive Cricket Modes & Cross-Era Engine', () => {
  it('resolves all 5 Cricket comparison modes accurately', () => {
    expect(resolveCricketComparisonMode({ discipline: 'batter' }, { discipline: 'batter' })).toBe('batting');
    expect(resolveCricketComparisonMode({ discipline: 'keeper' }, { discipline: 'batter' })).toBe('batting');
    expect(resolveCricketComparisonMode({ discipline: 'allrounder' }, { discipline: 'batter' })).toBe('batting');
    expect(resolveCricketComparisonMode({ discipline: 'keeper' }, { discipline: 'allrounder' })).toBe('batting');

    expect(resolveCricketComparisonMode({ discipline: 'bowler' }, { discipline: 'bowler' })).toBe('bowling');
    expect(resolveCricketComparisonMode({ discipline: 'allrounder' }, { discipline: 'bowler' })).toBe('bowling');

    expect(resolveCricketComparisonMode({ discipline: 'keeper' }, { discipline: 'keeper' })).toBe('keeping');
    expect(resolveCricketComparisonMode({ discipline: 'allrounder' }, { discipline: 'allrounder' })).toBe('allround');

    expect(resolveCricketComparisonMode({ discipline: 'batter' }, { discipline: 'bowler' })).toBe('clash');
    expect(resolveCricketComparisonMode({ discipline: 'keeper' }, { discipline: 'bowler' })).toBe('clash');
  });

  it('builds Bat vs Ball clash for Sachin vs Bumrah and pure Bowling Duel for Bumrah vs Wasim', () => {
    const clash = buildDuel({ sport: 'cricket', lang: 'hi', playerA: 'sachin-tendulkar', playerB: 'jasprit-bumrah' });
    expect(clash.comparisonMode?.id).toBe('clash');
    expect(clash.axisComparison.map((a) => a.key)).toEqual([
      'pp_battle', 'mid_battle', 'death_index', 'clutch_index', 'discipline_ctrl', 'impact_rating',
    ]);
    expect(clash.insight).toMatch(/सचिन तेंदुलकर/);
    expect(clash.insight).toMatch(/जसप्रीत बुमराह/);

    const bowl = buildDuel({ sport: 'cricket', lang: 'en', playerA: 'jasprit-bumrah', playerB: 'wasim-akram' });
    expect(bowl.comparisonMode?.id).toBe('bowling');
    expect(bowl.axisComparison.map((a) => a.key)).toEqual([
      'wkts_per_100', 'econ_rate', 'dot_pct', 'bowl_sr', 'false_shot_pct', 'death_econ',
    ]);

    const tm = computeEraTranslation(bowl.sideB, '2020s', 'en', bowl.tmKeys);
    expect(tm.sameEra).toBe(false);
    expect(tm.projected.wkts_per_100).toBeGreaterThan(0);
    expect(tm.summary).toContain('Wasim Akram');
  });

  it('searches and filters players cleanly across both sports', () => {
    expect(searchPlayers('Thala', 'cricket').some((p) => p.id === 'ms-dhoni')).toBe(true);
    expect(searchPlayers('Wemby', 'nba').some((p) => p.id === 'victor-wembanyama')).toBe(true);
    expect(filterPlayers('cricket', { archetypeSlug: 'keeper-enforcer' }).length).toBeGreaterThanOrEqual(7);
    expect(filterPlayers('nba', { era: '2020s' }).length).toBeGreaterThanOrEqual(25);
  });

  it('parses deep-link query params with Cricket + Hindi defaults', () => {
    const def = parseDuelFromQuery('');
    expect(def.sport).toBe('cricket');
    expect(def.lang).toBe('hi');

    const nbaParsed = parseDuelFromQuery('?sport=nba&pA=michael-jordan&pB=kawhi-leonard&split=playoffs&tier=p75');
    expect(nbaParsed.sport).toBe('nba');
    expect(nbaParsed.lang).toBe('en');
    expect(nbaParsed.playerA).toBe('michael-jordan');
    expect(nbaParsed.playerB).toBe('kawhi-leonard');
    expect(nbaParsed.split).toBe('playoffs');
    expect(nbaParsed.tier).toBe('p75');
  });
});

describe('Admin vs Viewer RBAC Permissions', () => {
  it('grants Creator Studio & export permissions to admin and restricts viewer to read-only stats', () => {
    expect(hasPermission('admin', 'stats:view')).toBe(true);
    expect(hasPermission('admin', 'studio:access')).toBe(true);
    expect(hasPermission('admin', 'export:video')).toBe(true);
    expect(hasPermission('admin', 'export:png')).toBe(true);

    expect(hasPermission('viewer', 'stats:view')).toBe(true);
    expect(hasPermission('viewer', 'duel:share')).toBe(true);
    expect(hasPermission('viewer', 'studio:access')).toBe(false);
    expect(hasPermission('viewer', 'export:video')).toBe(false);
    expect(hasPermission('viewer', 'export:png')).toBe(false);
  });
});

describe('Verified Audio Engine Catalogs & Multi-Track Music Mixer', () => {
  it('removes broken Ninada/Supertonic CDN paths and exposes verified MMS q8 (Hindi/EN) + Kokoro (English) voices', () => {
    const hiVoices = getLocalVoicesForLang('hi');
    const enVoices = getLocalVoicesForLang('en');

    expect(hiVoices.some((v) => v.id.includes('ninada'))).toBe(false);
    expect(enVoices.some((v) => v.id.includes('ninada'))).toBe(false);
    expect(hiVoices[0].id).toBe('mms-hin');
    expect(hiVoices[0].engine).toBe('mms');
    expect(enVoices[0].id).toBe('mms-eng');
    expect(enVoices.some((v) => v.engine === 'kokoro')).toBe(true);
    expect(VOICE_DELIVERY_PRESETS.length).toBeGreaterThanOrEqual(5);
  });

  it('exposes 6 background music options and groups all installed browser voices uncapped', () => {
    expect(MUSIC_TRACKS.length).toBe(6);
    expect(MUSIC_TRACKS.map((t) => t.id)).toContain('desi-trap');
    expect(MUSIC_TRACKS.map((t) => t.id)).toContain('stadium-anthem');
    expect(MUSIC_TRACKS.map((t) => t.id)).toContain('phonk-drift');
    expect(MUSIC_TRACKS.map((t) => t.id)).toContain('lofi-analytics');
    expect(MUSIC_TRACKS.map((t) => t.id)).toContain('cinematic-clash');

    const grouped = groupBrowserVoices(
      [
        { name: 'Microsoft Madhur Online (Natural)', lang: 'hi-IN' },
        { name: 'Google हिन्दी', lang: 'hi-IN' },
        { name: 'Microsoft Neerja Online (Natural)', lang: 'en-IN' },
        { name: 'Google US English', lang: 'en-US' },
        { name: 'Google Deutsch', lang: 'de-DE' },
      ],
      'hi'
    );
    expect(grouped.total).toBe(5);
    expect(grouped.groups.length).toBe(3);
    expect(grouped.flat[0].name).toBe('Microsoft Madhur Online (Natural)');
  });

  it('normalizes spoken text, chunks Devanagari sentences, and builds valid SRT subtitles', () => {
    expect(toSpokenText('Sachin Tendulkar vs Jasprit Bumrah: 145 SR, 6.42 ECON in T20 IPL.', 'en')).toMatch(/Suh-chin Ten-dool-kar/);
    expect(toSpokenText('सचिन बनाम बुमराह: +12% 360°', 'hi')).toMatch(/प्लस 12 प्रतिशत/);
    expect(chunkSpeechText('पहला वाक्य यहाँ खत्म होता है। दूसरा वाक्य थोड़ा लंबा है। तीसरा वाक्य निष्कर्ष है।', 45).length).toBeGreaterThanOrEqual(2);

    const duel = buildDuel({ sport: 'cricket', lang: 'hi', playerA: 'ms-dhoni', playerB: 'rishabh-pant' });
    const vo = generateVoiceoverScript(duel, 15, 'hi');
    const srt = generateSrtFromScript(vo.text, 15);
    expect(srt).toMatch(/^1\n00:00:00,000 -->/);
  });
});

describe('Configurable 15 Script Templates & Bilingual Player Facts', () => {
  it('generates distinct, clean scripts for all 15 templates in both Hindi and English with zero leftover placeholders', async () => {
    const { SCRIPT_TEMPLATES } = await import('@config/scriptTemplates');
    const { getCuratedPlayerFact } = await import('@config/playerFacts');

    expect(SCRIPT_TEMPLATES.length).toBe(15);

    const duelHi = buildDuel({ sport: 'cricket', lang: 'hi', playerA: 'ms-dhoni', playerB: 'rishabh-pant' });
    const duelEn = buildDuel({ sport: 'nba', lang: 'en', playerA: 'michael-jordan', playerB: 'victor-wembanyama' });

    const hiOutputs = new Set<string>();
    const enOutputs = new Set<string>();

    for (const tpl of SCRIPT_TEMPLATES) {
      const voHi = generateVoiceoverScript(duelHi, 15, 'hi', { templateId: tpl.id, includeFact: false });
      const voEn = generateVoiceoverScript(duelEn, 30, 'en', { templateId: tpl.id, includeFact: true });

      expect(voHi.text).not.toMatch(/\{\{.*\}\}/);
      expect(voEn.text).not.toMatch(/\{\{.*\}\}/);
      expect(voHi.text.length).toBeGreaterThan(40);
      expect(voEn.text.length).toBeGreaterThan(80);
      hiOutputs.add(voHi.text);
      enOutputs.add(voEn.text);
    }

    expect(hiOutputs.size).toBe(15);
    expect(enOutputs.size).toBe(15);

    // Optional fact toggle check
    const customFact = 'MS Dhoni recorded a 0.08 second stumping.';
    const withFact = generateVoiceoverScript(duelHi, 15, 'en', {
      templateId: 'debate-hook',
      includeFact: true,
      funFactText: customFact,
    });
    const withoutFact = generateVoiceoverScript(duelHi, 15, 'en', {
      templateId: 'debate-hook',
      includeFact: false,
      funFactText: customFact,
    });
    expect(withFact.text).toContain(customFact);
    expect(withoutFact.text).not.toContain(customFact);

    // Every single Cricket and NBA player has a valid bilingual fact fallback
    for (const p of [...CRICKET_PLAYERS, ...NBA_PLAYERS]) {
      expect(getCuratedPlayerFact(p, 'en').length).toBeGreaterThan(20);
      expect(getCuratedPlayerFact(p, 'hi').length).toBeGreaterThan(20);
    }
  });

  it('normalizes 1970s and 1980s legends against 2020s stars and enforces client upload & URL security', async () => {
    const { isSafeExternalUrl, sanitizeDisplayFilename, validateAudioUpload } = await import('@web/utils/security');

    const vivVsKohli = buildDuel({ sport: 'cricket', lang: 'hi', playerA: 'viv-richards', playerB: 'virat-kohli' });
    expect(vivVsKohli.sideA.era).toBe('1970s');
    expect(vivVsKohli.insight).toContain('70 के दशक');

    const kareemVsJokic = buildDuel({ sport: 'nba', lang: 'en', playerA: 'kareem-abdul-jabbar', playerB: 'nikola-jokic' });
    expect(kareemVsJokic.sideA.era).toBe('1970s');
    expect(kareemVsJokic.sideA.ovr).toBeGreaterThanOrEqual(90);

    expect(isSafeExternalUrl('https://en.wikipedia.org/wiki/Viv_Richards')).toBe(true);
    expect(isSafeExternalUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeExternalUrl('http://insecure.example')).toBe(false);

    expect(validateAudioUpload({ name: 'voice.mp3', size: 1024 * 500, type: 'audio/mpeg' }).ok).toBe(true);
    expect(validateAudioUpload({ name: 'malware.exe', size: 1024, type: 'application/x-msdownload' }).ok).toBe(false);
    expect(validateAudioUpload({ name: 'huge.wav', size: 30 * 1024 * 1024, type: 'audio/wav' }).ok).toBe(false);
    expect(sanitizeDisplayFilename('../../evil<script>.mp3')).not.toContain('<');
  });
});
