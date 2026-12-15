import test from 'node:test';
import assert from 'node:assert/strict';
import { ARCHETYPES, ERAS } from '../src/data/archetypes.js';
import { buildDuel, parseDuelFromQuery } from '../src/engine/duelEngine.js';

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
  assert.equal(parsed.a, 'floor-general-pg');
  assert.equal(parsed.eraA, '2000s');
  assert.equal(parsed.b, 'stretch-five');
  assert.equal(parsed.split, 'playoffs');
  assert.equal(parsed.tier, 'p75');
});
