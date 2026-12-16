import { useEffect, useMemo, useState } from 'react';
import type { LangId, SplitId, SportId, TierId } from '@core/types';
import { APP_CONFIG } from '@config/appConfig';
import { getSportConfig } from '@core/sports/registry';
import { buildDuel, parseDuelFromQuery } from '@core/engine/duelEngine';
import { useAuth } from '@web/context/AuthContext';
import { Header } from '@web/components/Header';
import { PlayerSelector } from '@web/components/PlayerSelector';
import { StatsPanel } from '@web/components/StatsPanel';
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
          showShareButton={!canAccessStudio}
          onCopyLink={handleCopyLink}
        />

        {canAccessStudio && (
          <BroadcastStudio
            duel={duel}
            lang={lang}
            plainEnglish={plainEnglish}
            onCopyLink={handleCopyLink}
          />
        )}
      </main>

      {!canAccessStudio && <ViewerGateCard />}
      {shareToast && !canAccessStudio && <div className="toast-bar" style={{ marginTop: 12 }}>{shareToast}</div>}
    </div>
  );
}
