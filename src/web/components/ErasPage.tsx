import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { EraId, PlayerRecord, SportPluginConfig } from '@core/types';

interface ErasPageProps {
  cfg: SportPluginConfig;
  onComparePlayer: (playerId: string) => void;
}

export function ErasPage({ cfg, onComparePlayer }: ErasPageProps) {
  const [selectedEra, setSelectedEra] = useState<EraId | 'all'>('all');
  const [selectedArch, setSelectedArch] = useState<string>('all');

  const filtered = useMemo(() => {
    return cfg.players.filter((p) => {
      if (selectedEra !== 'all' && p.era !== selectedEra) return false;
      if (selectedArch !== 'all' && p.archetypeSlug !== selectedArch) return false;
      return true;
    });
  }, [cfg.players, selectedEra, selectedArch]);

  const countsByEra = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of cfg.players) {
      map[p.era] = (map[p.era] || 0) + 1;
    }
    return map;
  }, [cfg.players]);

  const getEraHeadlineMetric = (eraId: EraId) => {
    const b = cfg.eraBaselines[eraId];
    if (cfg.id === 'cricket') {
      return `Avg SR ${b.sr_per_100} · Econ ${b.econ_rate} · Boundary ${b.boundary_pct}%`;
    }
    return `ORtg ${b.ortg} · 3PA Rate ${b.three_pt_rate}% · Avg PTS/100 ${b.pts_per_100}`;
  };

  const formatQuickStat = (p: PlayerRecord) => {
    if (cfg.id === 'cricket') {
      if (p.discipline === 'bowler') {
        return `${p.metrics.wkts_per_100} Wkts/100 · ${p.metrics.econ_rate} Econ`;
      }
      if (p.discipline === 'keeper') {
        return `${p.metrics.sr_per_100} SR · ${p.metrics.bat_avg} Avg · ${p.metrics.stumping_speed} Reflex`;
      }
      return `${p.metrics.sr_per_100} SR · ${p.metrics.bat_avg} Avg · ${p.metrics.boundary_pct}% Bdry`;
    }
    return `${p.metrics.pts_per_100} PTS · ${p.metrics.ast_per_100} AST · ${p.metrics.reb_per_100} REB`;
  };

  return (
    <section className="page-section" aria-label="Six decades of sports eras and legends">
      <div className="page-header-block">
        <span className="page-kicker">{cfg.label} Historical Archive</span>
        <h1 className="page-h1">Six Decades of {cfg.label} Eras (1970s – 2020s)</h1>
        <p className="page-lead">
          Explore how pace, scoring rates, and tactical roles evolved across 60 years — then select any player to
          benchmark them directly inside the Arena.
        </p>
      </div>

      {/* 6-Decade Era Cards */}
      <div className="era-timeline-grid">
        {cfg.eras.map((era) => {
          const isActive = selectedEra === era.id;
          return (
            <button
              key={era.id}
              type="button"
              className={`era-card ${isActive ? 'is-active' : ''}`}
              onClick={() => setSelectedEra(isActive ? 'all' : era.id)}
            >
              <div className="era-card-top">
                <span className="era-decade">{era.label}</span>
                <span className="era-count">{countsByEra[era.id] || 0} players</span>
              </div>
              <p className="era-desc">{era.desc}</p>
              <div className="era-baseline">{getEraHeadlineMetric(era.id)}</div>
            </button>
          );
        })}
      </div>

      {/* Directory Filters */}
      <div className="directory-toolbar">
        <div className="inline-row" style={{ flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`preset-chip ${selectedEra === 'all' ? 'is-active' : ''}`}
            onClick={() => setSelectedEra('all')}
          >
            All Eras ({cfg.players.length})
          </button>
          {cfg.eras.map((e) => (
            <button
              key={e.id}
              type="button"
              className={`preset-chip ${selectedEra === e.id ? 'is-active' : ''}`}
              onClick={() => setSelectedEra(e.id)}
            >
              {e.label}
            </button>
          ))}
        </div>

        <select
          className="field-select is-compact"
          style={{ maxWidth: 240 }}
          value={selectedArch}
          onChange={(e) => setSelectedArch(e.target.value)}
          aria-label="Filter archive by archetype"
        >
          <option value="all">All Roles / Archetypes</option>
          {cfg.archetypes.map((a) => (
            <option key={a.slug} value={a.slug}>{a.label}</option>
          ))}
        </select>
      </div>

      {/* Player Roster Grid */}
      <div className="roster-grid">
        {filtered.map((p) => {
          const arch = cfg.archetypes.find((a) => a.slug === p.archetypeSlug);
          return (
            <article key={p.id} className="roster-card">
              <div className="roster-card-head">
                <div className="roster-initials">{p.initials}</div>
                <div className="roster-title-wrap">
                  <h3 className="roster-name">{p.name}</h3>
                  <span className="roster-meta">
                    {p.countryOrTeam} · {p.era} · {arch?.label || p.roleLabel}
                  </span>
                </div>
              </div>
              <p className="roster-tagline">{p.tagline}</p>
              <div className="roster-card-foot">
                <span className="roster-stat">{formatQuickStat(p)}</span>
                <button
                  type="button"
                  className="roster-action-btn"
                  onClick={() => onComparePlayer(p.id)}
                >
                  Compare <ArrowRight size={13} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
