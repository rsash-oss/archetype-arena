import test from 'node:test';
import assert from 'node:assert/strict';
import { ARCHETYPES, ERAS } from '../src/data/archetypes.js';
import { CRICKET_ARCHETYPES, CRICKET_ERAS } from '../src/data/cricketArchetypes.js';
import {
  buildDuel,
  parseDuelFromQuery,
  searchPlayers,
  computeEraTranslation,
  generateVoiceoverScript,
  generateSrtFromScript,
  resolveCricketComparisonMode,
} from '../src/engine/duelEngine.js';
import { wrapTextBounded } from '../src/render/cardCanvas.js';
import {
  toSpokenText,
  rankBrowserVoices,
  groupBrowserVoices,
  getLocalVoicesForLang,
  VOICE_DELIVERY_PRESETS,
  chunkSpeechText,
} from '../src/engine/speechEngine.js';

test('dataset includes 12 NBA archetypes across all 4 eras', () => {
  assert.equal(ARCHETYPES.length, 12);
  for (const arch of ARCHETYPES) {
    for (const era of ERAS) {
      const e = arch.eras[era.id];
      assert.ok(e, `Missing era ${era.id} for ${arch.slug}`);
      assert.ok(e.cohort_size >= 15, `Cohort too small for ${arch.slug} ${era.id}`);
      assert.ok(e.exemplars.length >= 3, `Need >= 3 exemplars for ${arch.slug} ${era.id}`);
    }
  }
});

test('flagship duel matches prompt schema & signature insight', () => {
  const duel = buildDuel({
    a: 'two-way-wing',
    eraA: '1990s',
    b: 'stretch-five',
    eraB: '2020s',
    split: 'regular',
    tier: 'p50',
  });

  assert.equal(duel.sport, 'NBA');
  assert.equal(duel.duel_id, 'duel_twowaywing_vs_stretchfive_20261214_001');
  assert.equal(duel.sideA.metrics.pts_per_100, 24.1);
  assert.equal(duel.sideA.metrics.stl_per_100, 2.3);
  assert.equal(duel.sideA.percentiles.stl_per_100, 92);
  assert.equal(duel.sideA.percentiles.drtg, 15);
  assert.equal(duel.sideB.metrics.pts_per_100, 26.8);
  assert.equal(duel.sideB.percentiles.three_pt_rate, 94);
  assert.match(duel.insight, /3\.3x more steals/);
  assert.match(duel.insight, /4\.2x more spacing gravity/);
  assert.equal(duel.schemaPayload.archetype_a.cohort_size, 47);
  assert.equal(duel.schemaPayload.archetype_b.cohort_size, 31);
});

test('era-evolution duel generates shift insight when archetype slugs match', () => {
  const duel = buildDuel({
    a: 'stretch-five',
    eraA: '1990s',
    b: 'stretch-five',
    eraB: '2020s',
  });
  assert.match(duel.insight, /Era evolution for Stretch Fives/);
  assert.match(duel.insight, /3PA rate shifted/);
});

test('playoffs and cohort tier modifiers adjust metrics deterministically', () => {
  const regP50 = buildDuel({ a: 'two-way-wing', eraA: '1990s', b: 'stretch-five', eraB: '2020s', split: 'regular', tier: 'p50' });
  const poP90 = buildDuel({ a: 'two-way-wing', eraA: '1990s', b: 'stretch-five', eraB: '2020s', split: 'playoffs', tier: 'p90' });
  assert.ok(poP90.sideA.metrics.pts_per_100 > regP50.sideA.metrics.pts_per_100);
  assert.ok(poP90.sideA.metrics.drtg < regP50.sideA.metrics.drtg);
});

test('parseDuelFromQuery validates and falls back cleanly', () => {
  const parsed = parseDuelFromQuery('?a=floor-general-pg&eraA=2000s&b=invalid&eraB=2020s&split=playoffs&tier=p75');
  assert.equal(parsed.sport, 'nba');
  assert.equal(parsed.a, 'floor-general-pg');
  assert.equal(parsed.eraA, '2000s');
  assert.equal(parsed.b, 'stretch-five');
  assert.equal(parsed.split, 'playoffs');
  assert.equal(parsed.tier, 'p75');

  const defaultParsed = parseDuelFromQuery('');
  assert.equal(defaultParsed.sport, 'cricket');
  assert.equal(defaultParsed.a, 'anchor-batter');
  assert.equal(defaultParsed.eraA, '1990s');
  assert.equal(defaultParsed.b, 'death-specialist');
  assert.equal(defaultParsed.eraB, '2020s');
});

test('player quick-search handles accents, nicknames, and exact names', () => {
  const jokic = searchPlayers('Jokic');
  assert.ok(jokic.length > 0);
  assert.equal(jokic[0].slug, 'stretch-five');
  assert.equal(jokic[0].era, '2020s');

  const mj = searchPlayers('MJ');
  assert.ok(mj.some((m) => m.slug === 'two-way-wing' && m.era === '1990s'));

  const rodman = searchPlayers('Rodman');
  assert.ok(rodman.some((m) => m.slug === 'switchable-four' && m.era === '1990s'));

  assert.equal(searchPlayers('').length, 0);
});

test('Era Time-Machine projects cross-era pace & spacing shifts', () => {
  const duel = buildDuel({ a: 'two-way-wing', eraA: '1990s', b: 'stretch-five', eraB: '2020s' });
  const translated = computeEraTranslation(duel.sideA, '2020s');
  assert.equal(translated.sameEra, false);
  assert.ok(translated.projected.three_pt_rate > duel.sideA.metrics.three_pt_rate);
  assert.ok(translated.projected.pts_per_100 > duel.sideA.metrics.pts_per_100);
  assert.match(translated.summary, /2020s pace & spacing/);

  const same = computeEraTranslation(duel.sideA, '1990s');
  assert.equal(same.sameEra, true);
});

test('voiceover script generator covers hook, analysis, and Did You Know punchline', () => {
  const duel = buildDuel({ a: 'two-way-wing', eraA: '1990s', b: 'stretch-five', eraB: '2020s' });
  const vo15 = generateVoiceoverScript(duel, 15);
  assert.ok(vo15.wordCount >= 32 && vo15.wordCount <= 68, `Unexpected 15s word count: ${vo15.wordCount}`);
  assert.match(vo15.text, /Michael Jordan/);
  assert.match(vo15.text, /Victor Wembanyama/);
  assert.match(vo15.text, /Did you know\?/i);
  assert.ok(vo15.text.includes(duel.insight));

  const vo30 = generateVoiceoverScript(duel, 30);
  assert.ok(vo30.wordCount > vo15.wordCount);
  assert.ok(vo30.text.includes(duel.insight));
});

test('headliner metadata, OVR ratings, and trending 2025-26 players work cleanly', () => {
  const duel = buildDuel({
    a: 'two-way-wing',
    eraA: '1990s',
    playerA: 'Michael Jordan',
    b: 'stretch-five',
    eraB: '2020s',
    playerB: 'Victor Wembanyama',
  });
  assert.equal(duel.sideA.shortName, 'MJ');
  assert.equal(duel.sideA.initials, 'MJ');
  assert.equal(duel.sideB.shortName, 'Wemby');
  assert.equal(duel.sideB.initials, 'VW');
  assert.ok(duel.sideA.ovr >= 78 && duel.sideA.ovr <= 99);
  assert.ok(duel.sideB.ovr >= 78 && duel.sideB.ovr <= 99);

  const flagg = searchPlayers('Cooper Flagg');
  assert.ok(flagg.some((f) => f.slug === 'two-way-wing' && f.era === '2020s'));
  const wemby = searchPlayers('Wemby');
  assert.ok(wemby.some((w) => w.slug === 'stretch-five' && w.era === '2020s'));
});

test('SRT caption generator outputs valid timed blocks', () => {
  const duel = buildDuel({ a: 'two-way-wing', eraA: '1990s', b: 'stretch-five', eraB: '2020s' });
  const vo15 = generateVoiceoverScript(duel, 15);
  const srt = generateSrtFromScript(vo15.text, 16);
  assert.match(srt, /^1\n00:00:00,000 --> 00:00:\d{2},\d{3}\n/);
  assert.match(srt, /\n2\n00:00:/);
});

test('wrapTextBounded keeps all 48 cohort exemplar lists within card column bounds', () => {
  const fakeCtx = { measureText: (s) => ({ width: s.length * 10.5 }) };
  const maxWidth = 374;

  for (const arch of ARCHETYPES) {
    for (const era of ERAS) {
      const text = arch.eras[era.id].exemplars.slice(0, 3).join(' · ');
      const lines = wrapTextBounded(fakeCtx, text, maxWidth, 2);
      assert.ok(lines.length <= 2, `Too many lines for ${arch.slug} ${era.id}`);
      for (const ln of lines) {
        assert.ok(
          fakeCtx.measureText(ln).width <= maxWidth,
          `Line overflowed (${ln}) for ${arch.slug} ${era.id}`
        );
      }
    }
  }
});

test('toSpokenText fixes tricky NBA names, decades, and stat abbreviations', () => {
  const sample = "90s Two-Way Wings vs 2020s Stretch Fives like Victor Wembanyama, Nikola Jokić and Kawhi Leonard: 3.3x steals, 4.2x 3PA rate, 24.1 PTS/100, 104 DRtg.";
  const spoken = toSpokenText(sample);
  assert.match(spoken, /nineties/i);
  assert.match(spoken, /twenty twenties/i);
  assert.match(spoken, /Wem-bahn-yah-mah/);
  assert.match(spoken, /Nee-ko-lah Yo-kitch/);
  assert.match(spoken, /Kuh-wye Leonard/);
  assert.match(spoken, /3\.3 times/);
  assert.match(spoken, /three-point attempt rate/);
  assert.match(spoken, /points per hundred possessions/);
  assert.match(spoken, /defensive rating/);
});

test('rankBrowserVoices prioritizes Natural/Neural/Google English voices over robotic ones', () => {
  const mockVoices = [
    { name: 'espeak English', lang: 'en-US' },
    { name: 'Zarvox', lang: 'en-US' },
    { name: 'Microsoft Andrew Online (Natural)', lang: 'en-US' },
    { name: 'Google US English', lang: 'en-US' },
    { name: 'French Voice', lang: 'fr-FR' },
  ];
  const ranked = rankBrowserVoices(mockVoices);
  assert.equal(ranked.length, 4);
  assert.equal(ranked[0].name, 'Microsoft Andrew Online (Natural)');
  assert.equal(ranked[1].name, 'Google US English');
  assert.equal(ranked[ranked.length - 1].name, 'Zarvox');
});

// ======================== CRICKET MULTI-SPORT TESTS ========================

test('Cricket dataset includes 12 archetypes across all 4 eras with healthy cohorts', () => {
  assert.equal(CRICKET_ARCHETYPES.length, 12);
  for (const arch of CRICKET_ARCHETYPES) {
    for (const era of CRICKET_ERAS) {
      const e = arch.eras[era.id];
      assert.ok(e, `Missing cricket era ${era.id} for ${arch.slug}`);
      assert.ok(e.cohort_size >= 15, `Cricket cohort too small for ${arch.slug} ${era.id}`);
      assert.ok(e.exemplars.length >= 3, `Need >= 3 cricket exemplars for ${arch.slug} ${era.id}`);
    }
  }
});

test('Cricket flagship duel builds Sachin (1990s) vs Bumrah (2020s) with full schema & extra rows', () => {
  const duel = buildDuel({
    sport: 'cricket',
    a: 'anchor-batter',
    eraA: '1990s',
    playerA: 'Sachin Tendulkar',
    b: 'death-specialist',
    eraB: '2020s',
    playerB: 'Jasprit Bumrah',
    split: 'regular',
    tier: 'p50',
  });

  assert.equal(duel.sport, 'Cricket');
  assert.equal(duel.sportId, 'cricket');
  assert.equal(duel.sideA.headliner, 'Sachin Tendulkar');
  assert.equal(duel.sideB.headliner, 'Jasprit Bumrah');
  assert.equal(duel.axisComparison.length, 6);
  assert.equal(duel.extraComparison.length, 2);
  assert.ok(duel.sideA.ovr >= 78 && duel.sideA.ovr <= 99);
  assert.ok(duel.sideB.ovr >= 78 && duel.sideB.ovr <= 99);
  assert.ok(duel.sideA.metrics.sr_per_100 > duel.sideB.metrics.sr_per_100);
  assert.ok(duel.sideB.metrics.wkts_per_100 > duel.sideA.metrics.wkts_per_100);
  assert.match(duel.deep_link, /sport=cricket/);
});

test('Cricket Era Time-Machine projects 1990s batter into 2020s T20 scoring conditions', () => {
  const duel = buildDuel({
    sport: 'cricket',
    a: 'anchor-batter',
    eraA: '1990s',
    playerA: 'Sachin Tendulkar',
    b: 'death-specialist',
    eraB: '2020s',
    playerB: 'Jasprit Bumrah',
  });
  const tm = computeEraTranslation(duel.sideA, '2020s');
  assert.equal(tm.sameEra, false);
  assert.ok(tm.projected.sr_per_100 > duel.sideA.metrics.sr_per_100);
  assert.ok(tm.projected.boundary_pct > duel.sideA.metrics.boundary_pct);
  assert.match(tm.summary, /2020s T20-era scoring conditions/);
});

test('Cricket player quick-search finds trending 2025-26 stars & nicknames', () => {
  const bumrah = searchPlayers('Boom', 6, 'cricket');
  assert.ok(bumrah.some((r) => r.player === 'Jasprit Bumrah' && r.era === '2020s'));

  const sky = searchPlayers('SKY', 6, 'cricket');
  assert.ok(sky.some((r) => r.player === 'Suryakumar Yadav'));

  const kohli = searchPlayers('King Kohli', 6, 'cricket');
  assert.ok(kohli.some((r) => r.player === 'Virat Kohli'));

  const abhishek = searchPlayers('Abhishek', 6, 'cricket');
  assert.ok(abhishek.some((r) => r.player === 'Abhishek Sharma' && r.era === '2020s'));
});

test('Cricket voiceover script and toSpokenText pronounce cricket names and stats cleanly', () => {
  const duel = buildDuel({
    sport: 'cricket',
    a: 'anchor-batter',
    eraA: '1990s',
    playerA: 'Sachin Tendulkar',
    b: 'death-specialist',
    eraB: '2020s',
    playerB: 'Jasprit Bumrah',
  });
  const vo15 = generateVoiceoverScript(duel, 15);
  assert.match(vo15.text, /Sachin Tendulkar/);
  assert.match(vo15.text, /Jasprit Bumrah/);
  assert.match(vo15.text, /Did you know\?/i);

  const spoken = toSpokenText('Sachin Tendulkar vs Jasprit Bumrah and Suryakumar Yadav: 145 SR, 6.95 ECON, 22% BDRY%, 4.2 WKT/100 in T20 IPL.');
  assert.match(spoken, /Suh-chin Ten-dool-kar/);
  assert.match(spoken, /Juss-preet Boom-rah/);
  assert.match(spoken, /Soor-yah-koo-mar Yah-duv/);
  assert.match(spoken, /strike rate/i);
  assert.match(spoken, /economy rate/i);
  assert.match(spoken, /boundary percentage/i);
  assert.match(spoken, /T-twenty/i);
});

test('wrapTextBounded keeps all 48 Cricket cohort exemplar lists within card column bounds', () => {
  const fakeCtx = { measureText: (s) => ({ width: s.length * 10.5 }) };
  const maxWidth = 374;

  for (const arch of CRICKET_ARCHETYPES) {
    for (const era of CRICKET_ERAS) {
      const text = arch.eras[era.id].exemplars.slice(0, 3).join(' · ');
      const lines = wrapTextBounded(fakeCtx, text, maxWidth, 2);
      assert.ok(lines.length <= 2, `Too many lines for cricket ${arch.slug} ${era.id}`);
      for (const ln of lines) {
        assert.ok(
          fakeCtx.measureText(ln).width <= maxWidth,
          `Line overflowed (${ln}) for cricket ${arch.slug} ${era.id}`
        );
      }
    }
  }
});

// ======================== HINDI TEXT & VOICE TESTS ========================

test('parseDuelFromQuery defaults to Hindi for Cricket and English for NBA', () => {
  const cricketDefault = parseDuelFromQuery('');
  assert.equal(cricketDefault.sport, 'cricket');
  assert.equal(cricketDefault.lang, 'hi');

  const cricketEn = parseDuelFromQuery('?sport=cricket&lang=en');
  assert.equal(cricketEn.sport, 'cricket');
  assert.equal(cricketEn.lang, 'en');

  const nbaDefault = parseDuelFromQuery('?sport=nba');
  assert.equal(nbaDefault.sport, 'nba');
  assert.equal(nbaDefault.lang, 'en');

  const nbaHi = parseDuelFromQuery('?sport=nba&lang=hi');
  assert.equal(nbaHi.sport, 'nba');
  assert.equal(nbaHi.lang, 'hi');
});

test('Hindi duel generates natural Devanagari insight, 15s/30s scripts, and Time-Machine summary', () => {
  const duel = buildDuel({
    sport: 'cricket',
    lang: 'hi',
    a: 'anchor-batter',
    eraA: '1990s',
    playerA: 'Sachin Tendulkar',
    b: 'death-specialist',
    eraB: '2020s',
    playerB: 'Jasprit Bumrah',
  });

  assert.equal(duel.lang, 'hi');
  assert.match(duel.insight, /[\u0900-\u097F]/);
  assert.match(duel.insight, /90 के दशक/);
  assert.match(duel.insight, /2020 के दशक/);

  const vo15 = generateVoiceoverScript(duel, 15, 'hi');
  assert.equal(vo15.lang, 'hi');
  assert.match(vo15.text, /सचिन तेंदुलकर/);
  assert.match(vo15.text, /जसप्रीत बुमराह/);
  assert.match(vo15.text, /क्या आप जानते हैं\?/);

  const vo30 = generateVoiceoverScript(duel, 30, 'hi');
  assert.ok(vo30.wordCount > vo15.wordCount);
  assert.match(vo30.text, /कमेंट में बताओ/);

  const tm = computeEraTranslation(duel.sideA, '2020s', 'hi');
  assert.match(tm.summary, /सचिन तेंदुलकर/);
  assert.match(tm.summary, /स्ट्राइक रेट/);

  const srt = generateSrtFromScript(vo15.text, 16);
  assert.match(srt, /^1\n00:00:00,000 -->/);
});

test('Hindi local neural voices, Hindi spoken normalizer, and Microsoft/Google hi-IN ranking work cleanly', () => {
  const hiVoices = getLocalVoicesForLang('hi');
  assert.ok(hiVoices.some((v) => v.engine === 'supertonic3' && v.id === 'M1'));
  assert.ok(hiVoices.some((v) => v.engine === 'mms' && v.id === 'mms-hin'));

  const enVoices = getLocalVoicesForLang('en');
  assert.ok(enVoices.some((v) => v.id === 'am_michael'));

  const spokenHi = toSpokenText('सचिन तेंदुलकर vs बुमराह: +12.5% बाउंड्री, 145 SR, 6.95 ECON, 360° शॉट्स।', 'hi');
  assert.match(spokenHi, /बनाम/);
  assert.match(spokenHi, /प्लस 12\.5 प्रतिशत/);
  assert.match(spokenHi, /स्ट्राइक रेट/);
  assert.match(spokenHi, /इकोनॉमी रेट/);
  assert.match(spokenHi, /360 डिग्री/);

  const chunks = chunkSpeechText('पहला वाक्य यहाँ खत्म होता है। दूसरा वाक्य थोड़ा लंबा है और क्रिकेट के आंकड़े बताता है। तीसरा वाक्य निष्कर्ष है।', 55);
  assert.ok(chunks.length >= 2);
  for (const c of chunks) assert.ok(c.length <= 120);

  const mockBrowserVoices = [
    { name: 'Google US English', lang: 'en-US' },
    { name: 'Microsoft Hemant - Hindi (India)', lang: 'hi-IN' },
    { name: 'Google हिन्दी', lang: 'hi-IN' },
    { name: 'Microsoft Swara Online (Natural) - Hindi (India)', lang: 'hi-IN' },
    { name: 'Microsoft Madhur Online (Natural) - Hindi (India)', lang: 'hi-IN' },
    { name: 'espeak Hindi', lang: 'hi' },
  ];
  const rankedHi = rankBrowserVoices(mockBrowserVoices, 'hi');
  assert.equal(rankedHi[0].name, 'Microsoft Madhur Online (Natural) - Hindi (India)');
  assert.equal(rankedHi[1].name, 'Microsoft Swara Online (Natural) - Hindi (India)');
  assert.equal(rankedHi[2].name, 'Google हिन्दी');
  assert.equal(rankedHi[rankedHi.length - 1].name, 'espeak Hindi');
});

// ======================== ROLE-ADAPTIVE CRICKET MODES & VOICE UPGRADE TESTS ========================

test('resolveCricketComparisonMode maps all 10 role combinations to the right fair 6-skill mode', () => {
  // Batting mode (6 pure batting skills)
  assert.equal(resolveCricketComparisonMode('anchor-batter', '360-innovator'), 'batting');
  assert.equal(resolveCricketComparisonMode('keeper-enforcer', 'anchor-batter'), 'batting');
  assert.equal(resolveCricketComparisonMode('seam-allrounder', 'anchor-batter'), 'batting');
  assert.equal(resolveCricketComparisonMode('keeper-enforcer', 'seam-allrounder'), 'batting');

  // Bowling mode (6 pure bowling skills)
  assert.equal(resolveCricketComparisonMode('death-specialist', 'swing-king'), 'bowling');
  assert.equal(resolveCricketComparisonMode('seam-allrounder', 'death-specialist'), 'bowling');
  assert.equal(resolveCricketComparisonMode('spin-allrounder', 'mystery-spinner'), 'bowling');

  // Keeping mode (3 batting + 3 keeping skills)
  assert.equal(resolveCricketComparisonMode('keeper-enforcer', 'keeper-enforcer'), 'keeping');

  // All-Round mode (3 batting + 3 bowling skills)
  assert.equal(resolveCricketComparisonMode('seam-allrounder', 'spin-allrounder'), 'allround');

  // Bat vs Ball Clash mode (6 universal phase & impact skills)
  assert.equal(resolveCricketComparisonMode('anchor-batter', 'death-specialist'), 'clash');
  assert.equal(resolveCricketComparisonMode('keeper-enforcer', 'death-specialist'), 'clash');
});

test('Cricket buildDuel swaps radar axes, card tiles, Time-Machine, and scripts per matchup mode', () => {
  // 1. Batter vs Bowler (Sachin vs Bumrah) -> clash mode (NO trivial 3-bat vs 3-bowl split!)
  const clash = buildDuel({
    sport: 'cricket', lang: 'hi',
    a: 'anchor-batter', eraA: '1990s', playerA: 'Sachin Tendulkar',
    b: 'death-specialist', eraB: '2020s', playerB: 'Jasprit Bumrah',
  });
  assert.equal(clash.comparisonMode.id, 'clash');
  assert.deepEqual(
    clash.axisComparison.map((x) => x.key),
    ['pp_battle', 'mid_battle', 'death_index', 'clutch_index', 'discipline_ctrl', 'impact_rating']
  );
  assert.equal(clash.schemaPayload.comparison_mode, 'clash');
  assert.match(generateVoiceoverScript(clash, 30, 'hi').text, /बैट बनाम बॉल/);

  // 2. Batter vs Batter (Kohli vs SKY) -> 6 pure batting skills
  const bat = buildDuel({
    sport: 'cricket', lang: 'en',
    a: 'anchor-batter', eraA: '2010s', playerA: 'Virat Kohli',
    b: '360-innovator', eraB: '2020s', playerB: 'Suryakumar Yadav',
  });
  assert.equal(bat.comparisonMode.id, 'batting');
  assert.deepEqual(
    bat.axisComparison.map((x) => x.key),
    ['sr_per_100', 'bat_avg', 'boundary_pct', 'control_pct', 'spin_sr', 'death_bat_sr']
  );
  assert.match(generateVoiceoverScript(bat, 30, 'en').text, /six pure batting skills/);

  // 3. Bowler vs Bowler (Bumrah vs Wasim) -> 6 pure bowling skills
  const bowl = buildDuel({
    sport: 'cricket', lang: 'en',
    a: 'death-specialist', eraA: '2020s', playerA: 'Jasprit Bumrah',
    b: 'swing-king', eraB: '1990s', playerB: 'Wasim Akram',
  });
  assert.equal(bowl.comparisonMode.id, 'bowling');
  assert.deepEqual(
    bowl.axisComparison.map((x) => x.key),
    ['wkts_per_100', 'econ_rate', 'dot_pct', 'bowl_sr', 'false_shot_pct', 'death_econ']
  );
  const bowlTm = computeEraTranslation(bowl.sideB, '2020s', 'en', bowl.tmKeys);
  assert.ok(bowlTm.projected.wkts_per_100 > 0);
  assert.ok(bowlTm.projected.death_econ > 0);
  assert.match(bowlTm.summary, /bowling dominance/);

  // 4. Keeper vs Keeper (Dhoni vs Pant) -> 3 batting + 3 keeping skills
  const keep = buildDuel({
    sport: 'cricket', lang: 'en',
    a: 'keeper-enforcer', eraA: '2010s', playerA: 'MS Dhoni',
    b: 'keeper-enforcer', eraB: '2020s', playerB: 'Rishabh Pant',
  });
  assert.equal(keep.comparisonMode.id, 'keeping');
  assert.deepEqual(
    keep.axisComparison.map((x) => x.key),
    ['sr_per_100', 'bat_avg', 'boundary_pct', 'keep_dismissals', 'stumping_speed', 'clean_glove_pct']
  );

  // 5. All-Rounder vs Batter -> batting; All-Rounder vs Bowler -> bowling; All-Rounder vs All-Rounder -> allround
  const arVsBat = buildDuel({ sport: 'cricket', a: 'seam-allrounder', eraA: '2020s', b: 'anchor-batter', eraB: '2010s' });
  const arVsBowl = buildDuel({ sport: 'cricket', a: 'seam-allrounder', eraA: '2020s', b: 'death-specialist', eraB: '2020s' });
  const arVsAr = buildDuel({ sport: 'cricket', a: 'seam-allrounder', eraA: '2020s', b: 'spin-allrounder', eraB: '2010s' });
  assert.equal(arVsBat.comparisonMode.id, 'batting');
  assert.equal(arVsBowl.comparisonMode.id, 'bowling');
  assert.equal(arVsAr.comparisonMode.id, 'allround');
});

test('Ninada 24kHz fast local voices, delivery presets, and uncapped grouped browser voices work cleanly', () => {
  const hiVoices = getLocalVoicesForLang('hi');
  assert.equal(hiVoices[0].id, 'ninada-hi-male');
  assert.equal(hiVoices[0].engine, 'ninada');
  assert.ok(hiVoices.some((v) => v.id === 'ninada-hi-female' && v.engine === 'ninada'));
  assert.ok(hiVoices.some((v) => v.id === 'mms-hin' && v.engine === 'mms'));
  assert.ok(hiVoices.some((v) => v.id === 'M1' && v.engine === 'supertonic3'));

  const enVoices = getLocalVoicesForLang('en');
  assert.ok(enVoices.some((v) => v.id === 'ninada-en-male' && v.engine === 'ninada'));
  assert.ok(VOICE_DELIVERY_PRESETS.length >= 5);

  const mockAllVoices = [
    { name: 'Microsoft Madhur Online (Natural)', lang: 'hi-IN' },
    { name: 'Google हिन्दी', lang: 'hi-IN' },
    { name: 'Microsoft Neerja Online (Natural)', lang: 'en-IN' },
    { name: 'Google US English', lang: 'en-US' },
    { name: 'Google UK English Male', lang: 'en-GB' },
    { name: 'Microsoft Aria Online (Natural)', lang: 'en-US' },
    { name: 'Google Deutsch', lang: 'de-DE' },
  ];
  const groupedHi = groupBrowserVoices(mockAllVoices, 'hi');
  // Must expose ALL 7 voices across groups without hiding non-Hindi voices!
  assert.equal(groupedHi.total, 7);
  assert.equal(groupedHi.groups.length, 3);
  assert.equal(groupedHi.flat[0].name, 'Microsoft Madhur Online (Natural)');
  assert.match(groupedHi.groups[0].label, /Hindi Voices/);
  assert.match(groupedHi.groups[1].label, /Indian English/);
  assert.match(groupedHi.groups[2].label, /All Other Free/);
});




