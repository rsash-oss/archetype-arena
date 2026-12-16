import { useMemo, useState } from 'react';
import { ArrowLeftRight, Shuffle, Search } from 'lucide-react';
import type { ComputedSide, EraId, SplitId, SportPluginConfig, TierId } from '@core/types';
import { filterPlayers, searchPlayers } from '@core/engine/duelEngine';

interface PlayerSelectorProps {
  cfg: SportPluginConfig;
  sideA: ComputedSide;
  sideB: ComputedSide;
  split: SplitId;
  tier: TierId;
  onSelectA: (playerId: string) => void;
  onSelectB: (playerId: string) => void;
  onSwap: () => void;
  onRandom: () => void;
  onSplitChange: (split: SplitId) => void;
  onTierChange: (tier: TierId) => void;
}

export function PlayerSelector({
  cfg,
  sideA,
  sideB,
  split,
  tier,
  onSelectA,
  onSelectB,
  onSwap,
  onRandom,
  onSplitChange,
  onTierChange,
}: PlayerSelectorProps) {
  const [query, setQuery] = useState('');
  const [archFilterA, setArchFilterA] = useState<string>('all');
  const [eraFilterA, setEraFilterA] = useState<EraId | 'all'>('all');
  const [archFilterB, setArchFilterB] = useState<string>('all');
  const [eraFilterB, setEraFilterB] = useState<EraId | 'all'>('all');

  const searchResults = useMemo(
    () => (query.trim() ? searchPlayers(query, cfg.id, 8) : []),
    [query, cfg.id]
  );

  const poolA = useMemo(() => {
    const filtered = filterPlayers(cfg.id, { archetypeSlug: archFilterA, era: eraFilterA });
    if (!filtered.some((p) => p.id === sideA.playerId)) {
      const cur = cfg.players.find((p) => p.id === sideA.playerId);
      if (cur) return [cur, ...filtered];
    }
    return filtered;
  }, [cfg.id, cfg.players, archFilterA, eraFilterA, sideA.playerId]);

  const poolB = useMemo(() => {
    const filtered = filterPlayers(cfg.id, { archetypeSlug: archFilterB, era: eraFilterB });
    if (!filtered.some((p) => p.id === sideB.playerId)) {
      const cur = cfg.players.find((p) => p.id === sideB.playerId);
      if (cur) return [cur, ...filtered];
    }
    return filtered;
  }, [cfg.id, cfg.players, archFilterB, eraFilterB, sideB.playerId]);

  const handleAssign = (side: 'a' | 'b', playerId: string) => {
    if (side === 'a') {
      setArchFilterA('all');
      setEraFilterA('all');
      onSelectA(playerId);
    } else {
      setArchFilterB('all');
      setEraFilterB('all');
      onSelectB(playerId);
    }
    setQuery('');
  };

  return (
    <section className="selector-card" aria-label="Player comparison selector">
      <div className="search-bar-wrap">
        <div className="search-bar-inner">
          <Search size={16} color="var(--ink-muted)" />
          <input
            id="player-search"
            type="search"
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setQuery('');
              if (e.key === 'Enter' && searchResults[0]) handleAssign('a', searchResults[0].id);
            }}
            placeholder={cfg.searchPlaceholder}
            aria-label="Search individual players"
          />
          <span className="search-count">{cfg.players.length} players</span>
        </div>

        {searchResults.length > 0 && (
          <div className="search-dropdown" role="listbox">
            {searchResults.map((p) => {
              const arch = cfg.archetypes.find((a) => a.slug === p.archetypeSlug);
              return (
                <div key={p.id} className="search-item">
                  <div className="search-item-info">
                    <span className="search-item-name">{p.name}</span>
                    <span className="search-item-meta">
                      {p.countryOrTeam} · {p.era} · {arch?.label || p.roleLabel}
                    </span>
                  </div>
                  <div className="search-item-actions">
                    <button type="button" className="assign-btn is-a" onClick={() => handleAssign('a', p.id)}>
                      Set A
                    </button>
                    <button type="button" className="assign-btn is-b" onClick={() => handleAssign('b', p.id)}>
                      Set B
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="versus-grid">
        {/* Side A */}
        <div className="side-column">
          <div className="side-header-row">
            <span className="side-title-tag">
              <span className="side-dot is-a" />
              Player A
            </span>
            <span className="ovr-pill is-a">OVR {sideA.ovr} · {sideA.era}</span>
          </div>

          <select
            id="select-player-a"
            className="field-select is-primary"
            value={sideA.playerId}
            onChange={(e) => onSelectA(e.target.value)}
            aria-label="Select Player A"
          >
            {poolA.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — {p.era} ({p.roleLabel} · {p.countryOrTeam})
              </option>
            ))}
          </select>

          <div className="side-filters-row">
            <select
              className="field-select is-compact"
              value={archFilterA}
              onChange={(e) => {
                const next = e.target.value;
                setArchFilterA(next);
                const list = filterPlayers(cfg.id, { archetypeSlug: next, era: eraFilterA });
                if (list.length && !list.some((p) => p.id === sideA.playerId)) onSelectA(list[0].id);
              }}
              aria-label="Filter Player A by Archetype"
            >
              <option value="all">All Roles / Archetypes ({cfg.players.length})</option>
              {cfg.archetypes.map((a) => (
                <option key={a.slug} value={a.slug}>
                  {a.label} ({a.roleTag})
                </option>
              ))}
            </select>

            <select
              className="field-select is-compact"
              value={eraFilterA}
              onChange={(e) => {
                const next = e.target.value as EraId | 'all';
                setEraFilterA(next);
                const list = filterPlayers(cfg.id, { archetypeSlug: archFilterA, era: next });
                if (list.length && !list.some((p) => p.id === sideA.playerId)) onSelectA(list[0].id);
              }}
              aria-label="Filter Player A by Era"
            >
              <option value="all">All Eras</option>
              {cfg.eras.map((era) => (
                <option key={era.id} value={era.id}>{era.label}</option>
              ))}
            </select>
          </div>

          <div className="player-blurb">
            <span className="player-tag-chip">{sideA.label}</span>
            <span>{sideA.tagline}</span>
          </div>
        </div>

        {/* Center Swap & Random */}
        <div className="center-controls">
          <button type="button" id="btn-swap" className="action-pill-btn" onClick={onSwap} title="Swap Player A and B">
            <ArrowLeftRight size={14} />
            Swap
          </button>
          <button type="button" id="btn-random" className="action-pill-btn" onClick={onRandom} title="Randomize two players">
            <Shuffle size={14} />
            Random
          </button>
        </div>

        {/* Side B */}
        <div className="side-column">
          <div className="side-header-row">
            <span className="side-title-tag">
              <span className="side-dot is-b" />
              Player B
            </span>
            <span className="ovr-pill is-b">OVR {sideB.ovr} · {sideB.era}</span>
          </div>

          <select
            id="select-player-b"
            className="field-select is-primary"
            value={sideB.playerId}
            onChange={(e) => onSelectB(e.target.value)}
            aria-label="Select Player B"
          >
            {poolB.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — {p.era} ({p.roleLabel} · {p.countryOrTeam})
              </option>
            ))}
          </select>

          <div className="side-filters-row">
            <select
              className="field-select is-compact"
              value={archFilterB}
              onChange={(e) => {
                const next = e.target.value;
                setArchFilterB(next);
                const list = filterPlayers(cfg.id, { archetypeSlug: next, era: eraFilterB });
                if (list.length && !list.some((p) => p.id === sideB.playerId)) onSelectB(list[0].id);
              }}
              aria-label="Filter Player B by Archetype"
            >
              <option value="all">All Roles / Archetypes ({cfg.players.length})</option>
              {cfg.archetypes.map((a) => (
                <option key={a.slug} value={a.slug}>
                  {a.label} ({a.roleTag})
                </option>
              ))}
            </select>

            <select
              className="field-select is-compact"
              value={eraFilterB}
              onChange={(e) => {
                const next = e.target.value as EraId | 'all';
                setEraFilterB(next);
                const list = filterPlayers(cfg.id, { archetypeSlug: archFilterB, era: next });
                if (list.length && !list.some((p) => p.id === sideB.playerId)) onSelectB(list[0].id);
              }}
              aria-label="Filter Player B by Era"
            >
              <option value="all">All Eras</option>
              {cfg.eras.map((era) => (
                <option key={era.id} value={era.id}>{era.label}</option>
              ))}
            </select>
          </div>

          <div className="player-blurb">
            <span className="player-tag-chip">{sideB.label}</span>
            <span>{sideB.tagline}</span>
          </div>
        </div>
      </div>

      <div className="filters-footer">
        <div className="filter-group">
          <span className="filter-caption">Split</span>
          <div className="segmented">
            {(['regular', 'playoffs'] as SplitId[]).map((s) => (
              <button
                key={s}
                type="button"
                className={`seg-btn ${split === s ? 'is-active' : ''}`}
                onClick={() => onSplitChange(s)}
              >
                {cfg.splitLabels[s]}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <span className="filter-caption">Form Tier</span>
          <div className="segmented">
            {(['p50', 'p75', 'p90'] as TierId[]).map((t) => (
              <button
                key={t}
                type="button"
                className={`seg-btn ${tier === t ? 'is-active' : ''}`}
                onClick={() => onTierChange(t)}
              >
                {cfg.tierLabels[t]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
