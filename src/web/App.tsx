import { useEffect, useMemo, useState } from 'react';
import type { LangId, SplitId, SportId, TierId } from '@core/types';
import { APP_CONFIG } from '@config/appConfig';
import { FALLBACK_SPORT_HISTORY, getCuratedPlayerFact } from '@config/playerFacts';
import { getSportConfig } from '@core/sports/registry';
import { buildDuel, getPlayerById, parseDuelFromQuery } from '@core/engine/duelEngine';
import {
  fetchOnThisDayFact,
  fetchPlayerFact,
  type LiveFactCard,
  type OnThisDayFact,
} from '@web/services/factsService';
import { useAuth } from '@web/context/AuthContext';
import { Header } from '@web/components/Header';
import { PlayerSelector } from '@web/components/PlayerSelector';
import { StatsPanel, type FactSlot } from '@web/components/StatsPanel';
import { BroadcastStudio } from '@web/components/BroadcastStudio';
import { ViewerGateCard } from '@web/components/ViewerGateCard';

export function App() {
  const { can } = useAuth();
  const initial = useMemo(
    () => parseDuelFromQuery(window.location.search, APP_CONFIG.defaultSport),
    []
  );

  const [sport, setSport] = useState<SportId>(initial.sport);
  const [lang, setLang] = useState<LangId>(initial.lang);
  const [playerA, setPlayerA] = useState<string>(initial.playerA);
  const [playerB, setPlayerB] = useState<string>(initial.playerB);
  const [split, setSplit] = useState<SplitId>(initial.split);
  const [tier, setTier] = useState<TierId>(initial.tier);
  const [plainEnglish, setPlainEnglish] = useState<boolean>(true);
  const [activeAxisKey, setActiveAxisKey] = useState<string>('');
  const [shareToast, setShareToast] = useState<string>('');
  const [activeFactSlot, setActiveFactSlot] = useState<FactSlot>('A');

  const duel = useMemo(
    () =>
      buildDuel({
        sport,
        lang,
        playerA,
        playerB,
        split,
        tier,
        baseUrl: APP_CONFIG.publicAppUrl,
      }),
    [sport, lang, playerA, playerB, split, tier]
  );

  const cfg = duel.sportConfig;
  const resolvedAxisKey = duel.axisComparison.some((a) => a.key === activeAxisKey)
    ? activeAxisKey
    : duel.axisComparison[0].key;

  const recA = useMemo(() => getPlayerById(playerA, sport), [playerA, sport]);
  const recB = useMemo(() => getPlayerById(playerB, sport), [playerB, sport]);

  const [factA, setFactA] = useState<LiveFactCard>(() => ({
    text: getCuratedPlayerFact(recA, lang),
    source: 'Curated Fact',
  }));
  const [factB, setFactB] = useState<LiveFactCard>(() => ({
    text: getCuratedPlayerFact(recB, lang),
    source: 'Curated Fact',
  }));
  const [onThisDay, setOnThisDay] = useState<OnThisDayFact>(() => {
    const pool = FALLBACK_SPORT_HISTORY[sport] || FALLBACK_SPORT_HISTORY.cricket;
    const pick = pool[new Date().getDate() % pool.length];
    return {
      year: pick.year,
      text: lang === 'hi' ? pick.hi : pick.en,
      source: 'Era Archive',
    };
  });

  // Immediately show curated facts, then asynchronously enrich via free Wikipedia & Wikimedia APIs
  useEffect(() => {
    let cancelled = false;
    setFactA({ text: getCuratedPlayerFact(recA, lang), source: 'Curated Fact' });
    setFactB({ text: getCuratedPlayerFact(recB, lang), source: 'Curated Fact' });

    fetchPlayerFact(recA, lang).then((card) => {
      if (!cancelled) setFactA(card);
    });
    fetchPlayerFact(recB, lang).then((card) => {
      if (!cancelled) setFactB(card);
    });

    return () => {
      cancelled = true;
    };
  }, [recA, recB, lang]);

  useEffect(() => {
    let cancelled = false;
    const pool = FALLBACK_SPORT_HISTORY[sport] || FALLBACK_SPORT_HISTORY.cricket;
    const pick = pool[new Date().getDate() % pool.length];
    setOnThisDay({
      year: pick.year,
      text: lang === 'hi' ? pick.hi : pick.en,
      source: 'Era Archive',
    });

    fetchOnThisDayFact(sport, lang).then((item) => {
      if (!cancelled) setOnThisDay(item);
    });

    return () => {
      cancelled = true;
    };
  }, [sport, lang]);

  const selectedFactText = useMemo(() => {
    if (activeFactSlot === 'B') return factB.text;
    if (activeFactSlot === 'otd') {
      return lang === 'hi'
        ? `इतिहास में आज (${onThisDay.year}): ${onThisDay.text}`
        : `On this day in ${onThisDay.year}: ${onThisDay.text}`;
    }
    return factA.text;
  }, [activeFactSlot, factA.text, factB.text, onThisDay, lang]);

  // Sync deep-link query parameters
  useEffect(() => {
    if (window.history?.replaceState) {
      window.history.replaceState(null, '', `${window.location.pathname}${duel.local_link}`);
    }
  }, [duel.local_link]);

  useEffect(() => {
    if (!shareToast) return;
    const t = window.setTimeout(() => setShareToast(''), 3000);
    return () => window.clearTimeout(t);
  }, [shareToast]);

  const handleSportChange = (nextSport: SportId) => {
    if (nextSport === sport) return;
    const nextCfg = getSportConfig(nextSport);
    setSport(nextSport);
    setLang(nextSport === 'cricket' ? 'hi' : 'en');
    setPlayerA(nextCfg.defaultPlayerA);
    setPlayerB(nextCfg.defaultPlayerB);
    setSplit('regular');
    setTier('p50');
    setActiveAxisKey('');
  };

  const handleRandom = () => {
    const pool = cfg.players;
    const pick = () => pool[Math.floor(Math.random() * pool.length)];
    const a = pick();
    let b = pick();
    if (b.id === a.id) b = pick();
    setPlayerA(a.id);
    setPlayerB(b.id);
  };

  const handleCopyLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}${duel.local_link}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareToast('Copied interactive player duel link!');
    } catch {
      setShareToast(url);
    }
  };

  const canAccessStudio = can('studio:access');

  return (
    <div className="app-shell">
      <Header
        sport={sport}
        subtitle={cfg.subtitle}
        lang={lang}
        plainEnglish={plainEnglish}
        onSportChange={handleSportChange}
        onLangChange={setLang}
        onPlainEnglishChange={setPlainEnglish}
      />

      <nav className="preset-strip" aria-label="Featured player matchups">
        <span className="preset-kicker">{cfg.label} Matchups</span>
        {cfg.presets.map((p) => {
          const isActive = p.playerA === playerA && p.playerB === playerB && p.split === split && p.tier === tier;
          return (
            <button
              key={p.id}
              type="button"
              className={`preset-chip ${isActive ? 'is-active' : ''}`}
              onClick={() => {
                setPlayerA(p.playerA);
                setPlayerB(p.playerB);
                setSplit(p.split);
                setTier(p.tier);
              }}
            >
              {p.label}
            </button>
          );
        })}
      </nav>

      <PlayerSelector
        cfg={cfg}
        sideA={duel.sideA}
        sideB={duel.sideB}
        split={split}
        tier={tier}
        onSelectA={setPlayerA}
        onSelectB={setPlayerB}
        onSwap={() => {
          setPlayerA(playerB);
          setPlayerB(playerA);
        }}
        onRandom={handleRandom}
        onSplitChange={setSplit}
        onTierChange={setTier}
      />

      <main className={`workspace-grid ${canAccessStudio ? '' : 'is-viewer'}`}>
        <StatsPanel
          duel={duel}
          lang={lang}
          plainEnglish={plainEnglish}
          activeAxisKey={resolvedAxisKey}
          onSelectAxis={setActiveAxisKey}
          factA={factA}
          factB={factB}
          onThisDay={onThisDay}
          activeFactSlot={activeFactSlot}
          onSelectFactSlot={setActiveFactSlot}
          showShareButton={!canAccessStudio}
          onCopyLink={handleCopyLink}
        />

        {canAccessStudio && (
          <BroadcastStudio
            duel={duel}
            lang={lang}
            plainEnglish={plainEnglish}
            selectedFactText={selectedFactText}
            activeFactSlot={activeFactSlot}
            onSelectFactSlot={setActiveFactSlot}
            onCopyLink={handleCopyLink}
          />
        )}
      </main>

      {!canAccessStudio && <ViewerGateCard />}
      {shareToast && !canAccessStudio && <div className="toast-bar" style={{ marginTop: 12 }}>{shareToast}</div>}
    </div>
  );
}
