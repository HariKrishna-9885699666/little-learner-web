import { useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, MapPin, Search, Volume2, X } from 'lucide-react';
import { isSpeechSupported, speakText } from '../../../lib/speech';
import {
  INDIA_REGION_LIST,
  INDIA_REGIONS,
  WORLD_COUNTRIES,
  WORLD_COUNTRY_LIST,
} from '../data/maps/capitalsData';

interface GeoPath {
  id: string;
  name: string;
  d: string;
}

interface GeoMapJson {
  viewBox: string;
  paths: GeoPath[];
}

const INDIA_REGION_COLOR: Record<string, string> = {
  North: '#fde68a',
  South: '#bbf7d0',
  East: '#bfdbfe',
  West: '#fed7aa',
  Central: '#fecaca',
  Northeast: '#ddd6fe',
  UT: '#fbcfe8',
};

const WORLD_CONTINENT_COLOR: Record<string, string> = {
  Asia: '#ddd6fe',
  Europe: '#fef08a',
  'North America': '#bbf7d0',
  'South America': '#86efac',
  Africa: '#fed7aa',
  Oceania: '#fecaca',
};

const INDIA_FILTERS = ['All', 'North', 'South', 'East', 'West', 'Central', 'Northeast', 'UT'] as const;
const WORLD_FILTERS = ['All', 'Asia', 'Europe', 'North America', 'South America', 'Africa', 'Oceania'] as const;

export function InteractiveGeoMap({
  mode,
  accent,
}: {
  mode: 'india' | 'world';
  accent: string;
}) {
  const [mapData, setMapData] = useState<GeoMapJson | null>(null);
  const [selectedId, setSelectedId] = useState<string>(mode === 'india' ? 'tg' : 'in');
  const [showCenterBanner, setShowCenterBanner] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [quizMode, setQuizMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const canSpeak = isSpeechSupported();

  useEffect(() => {
    let active = true;
    setMapData(null);
    setFilter('All');
    setQuery('');
    setQuizMode(false);
    setRevealedIds({});
    setSelectedId(mode === 'india' ? 'tg' : 'in');
    setShowCenterBanner(false);

    const loader =
      mode === 'india'
        ? import('../data/maps/indiaPaths.json')
        : import('../data/maps/worldPaths.json');

    void loader.then((mod) => {
      if (active) setMapData(mod.default as GeoMapJson);
    });
    return () => {
      active = false;
    };
  }, [mode]);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setShowCenterBanner(true);
    if (quizMode) {
      setRevealedIds((prev) => ({ ...prev, [id]: true }));
    }
  };

  const selectedInfo = useMemo(() => {
    if (mode === 'india') {
      const r = INDIA_REGIONS[selectedId];
      if (!r) return null;
      return {
        id: r.id,
        name: r.name,
        capital: r.capital,
        badge: `${r.kind} · ${r.region}`,
        fact: r.fact,
      };
    }
    const c = WORLD_COUNTRIES[selectedId];
    if (c) {
      return {
        id: c.id,
        name: c.name,
        capital: c.capital,
        badge: c.continent,
        fact: `${c.capital} is the capital city of ${c.name} (${c.continent}).`,
      };
    }
    const fallbackPath = mapData?.paths.find((p) => p.id === selectedId);
    if (!fallbackPath?.name) return null;
    return {
      id: fallbackPath.id,
      name: fallbackPath.name,
      capital: 'Territory / Region',
      badge: 'World Map',
      fact: `${fallbackPath.name} on the world map.`,
    };
  }, [mode, selectedId, mapData]);

  const filteredList = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (mode === 'india') {
      return INDIA_REGION_LIST.filter((r) => {
        if (filter !== 'All' && r.region !== filter) return false;
        if (!q) return true;
        return (
          r.name.toLowerCase().includes(q) ||
          r.capital.toLowerCase().includes(q) ||
          r.region.toLowerCase().includes(q)
        );
      });
    }
    return WORLD_COUNTRY_LIST.filter((c) => {
      if (filter !== 'All' && c.continent !== filter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.capital.toLowerCase().includes(q) ||
        c.continent.toLowerCase().includes(q)
      );
    });
  }, [mode, filter, query]);

  const hoveredName = useMemo(() => {
    if (!hoveredId) return null;
    if (mode === 'india') return INDIA_REGIONS[hoveredId]?.name ?? null;
    return (
      WORLD_COUNTRIES[hoveredId]?.name ??
      mapData?.paths.find((p) => p.id === hoveredId)?.name ??
      null
    );
  }, [hoveredId, mode, mapData]);

  const filters = mode === 'india' ? INDIA_FILTERS : WORLD_FILTERS;
  const isSelectedMasked = quizMode && selectedInfo ? !revealedIds[selectedInfo.id] : false;

  return (
    <div className="science-diagram-card">
      <div className="science-diagram-card__head">
        <div>
          <h2 className="science-diagram-card__title">
            {mode === 'india'
              ? 'Interactive Map of India — All 28 States & Union Territories'
              : 'Interactive World Map — Countries & Capitals'}
          </h2>
          <p className="muted" style={{ fontSize: '0.86rem' }}>
            Tap any {mode === 'india' ? 'state or union territory' : 'country'} directly on the map or pick one below.
          </p>
        </div>
        <button
          type="button"
          className={`btn btn--sm ${quizMode ? 'btn--primary' : 'btn--ghost'}`}
          onClick={() => {
            setQuizMode((prev) => !prev);
            setRevealedIds({});
          }}
        >
          {quizMode ? <Eye size={15} aria-hidden="true" /> : <EyeOff size={15} aria-hidden="true" />}
          {quizMode ? 'Show All Capitals' : 'Hide Capitals (Quiz Me)'}
        </button>
      </div>

      {/* Exact Geographic SVG Map */}
      <div className="geo-map-stage">
        {hoveredName ? (
          <div className="geo-map-tooltip" aria-live="polite">
            <MapPin size={13} aria-hidden="true" />
            {hoveredName}
          </div>
        ) : null}

        {showCenterBanner && selectedInfo ? (
          <div
            className="geo-center-callout"
            style={{ borderColor: accent }}
            role="status"
            aria-live="polite"
          >
            <button
              type="button"
              className="geo-center-callout__close"
              onClick={() => setShowCenterBanner(false)}
              aria-label="Close capital popup"
            >
              <X size={16} aria-hidden="true" />
            </button>
            <div className="geo-center-callout__region">{selectedInfo.name}</div>
            <div className="geo-center-callout__capital" style={{ color: accent }}>
              {selectedInfo.capital}
            </div>
            <div className="geo-center-callout__sub">Capital City</div>
          </div>
        ) : null}

        {!mapData ? (
          <p className="muted" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            Loading map…
          </p>
        ) : (
          <svg
            viewBox={mapData.viewBox}
            className={`geo-map-svg${mode === 'india' ? ' geo-map-svg--india' : ' geo-map-svg--world'}`}
            role="img"
            aria-label={mode === 'india' ? 'Map of India showing all states and union territories' : 'World map showing countries'}
          >
            {mapData.paths.map((p) => {
              const isSelected = p.id === selectedId;
              const isHovered = p.id === hoveredId;
              let fill = '#e2e8f0';
              if (mode === 'india') {
                const info = INDIA_REGIONS[p.id];
                fill = info ? INDIA_REGION_COLOR[info.region] ?? '#fde68a' : '#e2e8f0';
              } else {
                const info = WORLD_COUNTRIES[p.id];
                fill = info ? WORLD_CONTINENT_COLOR[info.continent] ?? '#cbd5e1' : '#e2e8f0';
              }

              return (
                <path
                  key={p.id}
                  d={p.d}
                  fill={isSelected ? accent : fill}
                  stroke={isSelected ? '#0f172a' : isHovered ? '#334155' : '#64748b'}
                  strokeWidth={isSelected ? (mode === 'india' ? 1.8 : 1.4) : mode === 'india' ? 0.9 : 0.6}
                  className="geo-map-path"
                  style={{ opacity: isHovered && !isSelected ? 0.82 : 1 }}
                  onMouseEnter={() => setHoveredId(p.id)}
                  onMouseLeave={() => setHoveredId((prev) => (prev === p.id ? null : prev))}
                  onClick={() => handleSelect(p.id)}
                >
                  <title>
                    {mode === 'india'
                      ? INDIA_REGIONS[p.id]?.name ?? p.name
                      : WORLD_COUNTRIES[p.id]?.name ?? p.name}
                  </title>
                </path>
              );
            })}
          </svg>
        )}
      </div>

      {/* Selected State / Country Fact Bar */}
      {selectedInfo ? (
        <div className="science-fact-bar" style={{ borderColor: accent }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="geo-selected-header">
              <span className="geo-selected-name" style={{ color: accent }}>
                {selectedInfo.name}
              </span>
              <span className="geo-selected-badge">{selectedInfo.badge}</span>
            </div>
            <div className="geo-selected-capital">
              Capital:{' '}
              <strong>
                {isSelectedMasked ? 'Tap card below to reveal ?' : selectedInfo.capital}
              </strong>
            </div>
            <p className="science-fact-bar__text" style={{ marginTop: '0.2rem' }}>
              {selectedInfo.fact}
            </p>
          </div>
          {canSpeak ? (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() =>
                speakText(
                  isSelectedMasked
                    ? selectedInfo.name
                    : `${selectedInfo.name}. Capital: ${selectedInfo.capital}.`,
                )
              }
              aria-label={`Listen to ${selectedInfo.name}`}
            >
              <Volume2 size={16} aria-hidden="true" />
              Listen
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Complete Searchable & Filterable States / Countries Directory */}
      <div className="geo-directory">
        <div className="geo-directory__controls">
          <div className="geo-filter-pills">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                className={`geo-filter-pill${filter === f ? ' geo-filter-pill--active' : ''}`}
                style={filter === f ? { borderColor: accent, color: accent } : undefined}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>

          <label className="geo-search-wrap">
            <Search size={15} aria-hidden="true" />
            <input
              type="search"
              className="geo-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                mode === 'india' ? 'Search state or capital…' : 'Search country or capital…'
              }
              aria-label={mode === 'india' ? 'Search Indian state or capital' : 'Search country or capital'}
            />
          </label>
        </div>

        <div className="geo-cards-grid">
          {filteredList.map((item) => {
            const isSelected = item.id === selectedId;
            const isMasked = quizMode && !revealedIds[item.id];
            return (
              <button
                key={item.id}
                type="button"
                className={`geo-card${isSelected ? ' geo-card--active' : ''}`}
                style={isSelected ? { borderColor: accent, background: 'var(--surface-hover)' } : undefined}
                onClick={() => handleSelect(item.id)}
              >
                <span className="geo-card__name">{item.name}</span>
                <span className="geo-card__capital" style={isSelected ? { color: accent } : undefined}>
                  {isMasked ? 'Tap to reveal ?' : item.capital}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
