import type { QuestionVisual, ShapeKind } from '../../../types';

function ShapeSvg({ shape }: { shape: ShapeKind }) {
  switch (shape) {
    case 'circle':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" aria-label="Circle">
          <circle cx="21" cy="21" r="16" fill="#4F6AF5" fillOpacity="0.18" stroke="#4F6AF5" strokeWidth="3" />
        </svg>
      );
    case 'square':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" aria-label="Square">
          <rect x="6" y="6" width="30" height="30" rx="5" fill="#E86F51" fillOpacity="0.18" stroke="#E86F51" strokeWidth="3" />
        </svg>
      );
    case 'triangle':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" aria-label="Triangle">
          <polygon points="21,5 37,35 5,35" fill="#2E9B78" fillOpacity="0.18" stroke="#2E9B78" strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );
    case 'star':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" aria-label="Star">
          <polygon
            points="21,4 25.5,15.5 38,16.5 28.5,24.5 31.5,37 21,30 10.5,37 13.5,24.5 4,16.5 16.5,15.5"
            fill="#F59E0B"
            fillOpacity="0.22"
            stroke="#D97706"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'diamond':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" aria-label="Diamond">
          <polygon points="21,4 37,21 21,38 5,21" fill="#7C5CBF" fillOpacity="0.2" stroke="#7C5CBF" strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );
  }
}

function ClockFace({ hours, minutes, label }: { hours: number; minutes: number; label?: string }) {
  const minAngle = minutes * 6;
  const hourAngle = ((hours % 12) + minutes / 60) * 30;
  return (
    <div className="qvis-clock">
      <svg width="110" height="110" viewBox="0 0 110 110" role="img" aria-label={label || `${hours}:${String(minutes).padStart(2, '0')}`}>
        <circle cx="55" cy="55" r="48" fill="var(--surface)" stroke="var(--primary)" strokeWidth="3" />
        {Array.from({ length: 12 }, (_, i) => {
          const angle = ((i + 1) * 30 - 90) * (Math.PI / 180);
          const x = 55 + Math.cos(angle) * 37;
          const y = 55 + Math.sin(angle) * 37 + 4;
          return (
            <text
              key={i}
              x={x}
              y={y}
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="var(--text-muted)"
            >
              {i + 1}
            </text>
          );
        })}
        {/* Hour hand */}
        <line
          x1="55"
          y1="55"
          x2="55"
          y2="30"
          stroke="var(--text)"
          strokeWidth="3.5"
          strokeLinecap="round"
          transform={`rotate(${hourAngle} 55 55)`}
        />
        {/* Minute hand */}
        <line
          x1="55"
          y1="55"
          x2="55"
          y2="20"
          stroke="var(--math)"
          strokeWidth="2.4"
          strokeLinecap="round"
          transform={`rotate(${minAngle} 55 55)`}
        />
        <circle cx="55" cy="55" r="3.5" fill="var(--text)" />
      </svg>
      {label ? <span className="qvis-caption">{label}</span> : null}
    </div>
  );
}

export function QuestionVisualView({ visual }: { visual?: QuestionVisual }) {
  if (!visual) return null;

  return (
    <div className="qvis-box">
      {visual.kind === 'shapePattern' ? (
        <div className="qvis-row">
          {visual.shapes.map((shape, idx) => (
            <ShapeSvg key={idx} shape={shape} />
          ))}
          {visual.repeatEllipsis ? <span className="qvis-ellipsis">…</span> : null}
        </div>
      ) : null}

      {visual.kind === 'numberSeries' ? (
        <div className="qvis-row">
          {visual.items.map((item, idx) => (
            <span
              key={idx}
              className={`qvis-tile${item === '?' ? ' qvis-tile--blank' : ''}`}
            >
              {item}
            </span>
          ))}
        </div>
      ) : null}

      {visual.kind === 'letterTiles' ? (
        <div className="qvis-row">
          {visual.tiles.map((t) => (
            <div key={t.num} className="qvis-letter-tile">
              <span className="qvis-letter-tile__char">{t.letter}</span>
              <span className="qvis-letter-tile__num">{t.num}</span>
            </div>
          ))}
        </div>
      ) : null}

      {visual.kind === 'rectangle' ? (
        <svg width="240" height="128" viewBox="0 0 240 128" role="img" aria-label={`Rectangle ${visual.lengthLabel} by ${visual.breadthLabel}`}>
          <rect
            x="36"
            y="30"
            width="160"
            height="72"
            rx="6"
            fill="var(--rough-soft)"
            stroke="var(--rough)"
            strokeWidth="3"
          />
          <text x="116" y="21" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--text)">
            {visual.lengthLabel}
          </text>
          <text x="116" y="120" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--text)">
            {visual.lengthLabel}
          </text>
          <text x="214" y="70" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--text)">
            {visual.breadthLabel}
          </text>
          <text x="18" y="70" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--text)">
            {visual.breadthLabel}
          </text>
        </svg>
      ) : null}

      {visual.kind === 'cube' ? (
        <svg width="140" height="126" viewBox="0 0 140 126" role="img" aria-label="3D Cube">
          {/* Back edges */}
          <path d="M46 20 H106 V80" fill="none" stroke="var(--notes)" strokeWidth="2.2" strokeDasharray="4 4" />
          <path d="M46 20 V80 H106" fill="none" stroke="var(--notes)" strokeWidth="2" strokeDasharray="4 4" />
          <path d="M24 42 L46 20 M84 42 L106 20 M84 102 L106 80 M24 102 L46 80" stroke="var(--notes)" strokeWidth="2.5" />
          {/* Front face */}
          <rect x="24" y="42" width="60" height="60" fill="var(--notes-soft)" stroke="var(--notes)" strokeWidth="2.8" />
          {/* Top face */}
          <polygon points="24,42 46,20 106,20 84,42" fill="var(--notes)" fillOpacity="0.16" stroke="var(--notes)" strokeWidth="2.5" />
          {/* Right face */}
          <polygon points="84,42 106,20 106,80 84,102" fill="var(--notes)" fillOpacity="0.24" stroke="var(--notes)" strokeWidth="2.5" />
          {visual.highlightVertices
            ? [
                [24, 42],
                [84, 42],
                [84, 102],
                [24, 102],
                [46, 20],
                [106, 20],
                [106, 80],
                [46, 80],
              ].map(([cx, cy], idx) => (
                <circle key={idx} cx={cx} cy={cy} r="4.2" fill="var(--math)" />
              ))
            : null}
        </svg>
      ) : null}

      {visual.kind === 'fractionBar' ? (
        <div className="qvis-col">
          <div
            className="qvis-grid"
            style={{ gridTemplateColumns: `repeat(${visual.cols}, 28px)` }}
            role="img"
            aria-label={`${visual.shaded} of ${visual.rows * visual.cols} squares shaded`}
          >
            {Array.from({ length: visual.rows * visual.cols }, (_, idx) => (
              <span
                key={idx}
                className={`qvis-cell${idx < visual.shaded ? ' qvis-cell--shaded' : ''}`}
              />
            ))}
          </div>
          {visual.label ? <span className="qvis-caption">{visual.label}</span> : null}
        </div>
      ) : null}

      {visual.kind === 'fractionPie' ? (
        <div className="qvis-col">
          <svg width="116" height="116" viewBox="0 0 116 116" role="img" aria-label={`${visual.shaded} of ${visual.slices} slices shaded`}>
            {Array.from({ length: visual.slices }, (_, i) => {
              const start = (i * 360) / visual.slices - 90;
              const end = ((i + 1) * 360) / visual.slices - 90;
              const sr = (start * Math.PI) / 180;
              const er = (end * Math.PI) / 180;
              const x1 = 58 + 48 * Math.cos(sr);
              const y1 = 58 + 48 * Math.sin(sr);
              const x2 = 58 + 48 * Math.cos(er);
              const y2 = 58 + 48 * Math.sin(er);
              const d = `M 58 58 L ${x1} ${y1} A 48 48 0 0 1 ${x2} ${y2} Z`;
              const shaded = i < visual.shaded;
              return (
                <path
                  key={i}
                  d={d}
                  fill={shaded ? 'var(--math)' : 'var(--surface)'}
                  fillOpacity={shaded ? 0.35 : 1}
                  stroke="var(--math)"
                  strokeWidth="2.2"
                />
              );
            })}
          </svg>
          {visual.label ? <span className="qvis-caption">{visual.label}</span> : null}
        </div>
      ) : null}

      {visual.kind === 'clock' ? (
        <div className="qvis-row" style={{ gap: '1.25rem' }}>
          <ClockFace hours={visual.hours} minutes={visual.minutes} label={visual.label} />
          {visual.second ? (
            <>
              <span className="qvis-arrow" aria-hidden="true">→</span>
              <ClockFace
                hours={visual.second.hours}
                minutes={visual.second.minutes}
                label={visual.second.label}
              />
            </>
          ) : null}
        </div>
      ) : null}

      {visual.kind === 'compass' ? (
        <svg width="124" height="124" viewBox="0 0 124 124" role="img" aria-label="Compass directions North, South, East, West">
          <circle cx="62" cy="62" r="44" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="2" />
          <line x1="62" y1="24" x2="62" y2="100" stroke="var(--primary)" strokeWidth="2.5" />
          <line x1="24" y1="62" x2="100" y2="62" stroke="var(--primary)" strokeWidth="2.5" />
          <polygon points="62,22 57,34 67,34" fill="var(--math)" />
          <text x="62" y="15" textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--text)">N</text>
          <text x="62" y="118" textAnchor="middle" fontSize="13" fontWeight="800" fill={visual.startDir === 'S' ? 'var(--math)' : 'var(--text)'}>S</text>
          <text x="114" y="66" textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--text)">E</text>
          <text x="10" y="66" textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--text)">W</text>
        </svg>
      ) : null}

      {visual.kind === 'balance' ? (
        <div className="qvis-balance" role="img" aria-label={`${visual.leftCount} ${visual.leftLabel} balances ${visual.rightCount} ${visual.rightLabel}`}>
          <div className="qvis-pan">
            <span className="qvis-pan__badge">{visual.leftCount}×</span>
            <span>{visual.leftLabel}</span>
          </div>
          <span className="qvis-eq">=</span>
          <div className="qvis-pan">
            <span className="qvis-pan__badge">{visual.rightCount}×</span>
            <span>{visual.rightLabel}</span>
          </div>
        </div>
      ) : null}

      {visual.kind === 'containers' ? (
        <div className="qvis-row" style={{ gap: '1rem' }}>
          {visual.items.map((item) => (
            <div key={item.title} className="qvis-container">
              <div className="qvis-jar">
                <div
                  className="qvis-jar__fill"
                  style={{ height: `${item.fillPct}%`, backgroundColor: item.color }}
                />
              </div>
              <span className="qvis-container__title">{item.title}</span>
              <span className="qvis-caption">{item.subtitle}</span>
            </div>
          ))}
        </div>
      ) : null}

      {visual.kind === 'symbolEquation' ? (
        <div className="qvis-col" style={{ gap: '0.45rem' }}>
          {visual.lines.map((line, idx) => (
            <div key={idx} className="qvis-eq-line">
              {line}
            </div>
          ))}
        </div>
      ) : null}

      {visual.kind === 'columnMath' ? (
        <div className="qvis-colmath" aria-label={`${visual.top} ${visual.operator} ${visual.bottom} equals ${visual.result}`}>
          <div className="qvis-colmath__row">
            <span className="qvis-colmath__op" />
            <span>{visual.top}</span>
          </div>
          <div className="qvis-colmath__row qvis-colmath__row--line">
            <span className="qvis-colmath__op">{visual.operator}</span>
            <span>{visual.bottom}</span>
          </div>
          <div className="qvis-colmath__row qvis-colmath__row--res">
            <span className="qvis-colmath__op" />
            <span>{visual.result}</span>
          </div>
        </div>
      ) : null}

      {visual.kind === 'combinations' ? (
        <div className="qvis-col" style={{ gap: '0.6rem' }}>
          <div className="qvis-row" style={{ gap: '0.45rem' }}>
            {visual.groupA.map((p) => (
              <span key={p.label} className="qvis-combo-chip">
                <span className="qvis-dot" style={{ backgroundColor: p.color }} />
                {p.label}
              </span>
            ))}
          </div>
          <div className="qvis-row" style={{ gap: '0.45rem' }}>
            {visual.groupB.map((b) => (
              <span key={b} className="qvis-combo-chip">
                {b}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {visual.kind === 'bridgeVehicle' ? (
        <svg
          width="360"
          height="112"
          viewBox="0 0 360 112"
          style={{ maxWidth: '100%', height: 'auto' }}
          role="img"
          aria-label={`Vehicle (${visual.vehicleLabel}) crossing a bridge (${visual.bridgeLabel})`}
        >
          {/* Road line */}
          <line x1="10" y1="74" x2="350" y2="74" stroke="var(--text)" strokeWidth="2.2" />

          {/* Left Truck (Before) */}
          <g transform="translate(14, 34)">
            <rect x="2" y="10" width="32" height="22" rx="4" fill="var(--notes-soft)" stroke="var(--text)" strokeWidth="2" />
            <path d="M34 16H46L52 24V32H34V16Z" fill="var(--surface)" stroke="var(--text)" strokeWidth="2" strokeLinejoin="round" />
            <rect x="37" y="19" width="8" height="6" rx="1" fill="var(--notes-soft)" />
            <circle cx="13" cy="34" r="6" fill="var(--surface)" stroke="var(--text)" strokeWidth="2.2" />
            <circle cx="13" cy="34" r="2" fill="var(--text)" />
            <circle cx="42" cy="34" r="6" fill="var(--surface)" stroke="var(--text)" strokeWidth="2.2" />
            <circle cx="42" cy="34" r="2" fill="var(--text)" />
          </g>
          <text x="41" y="92" textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--text)">
            Before
          </text>
          <text x="41" y="106" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--primary)">
            {visual.vehicleLabel}
          </text>

          {/* Truss Bridge */}
          <g transform="translate(80, 26)">
            <rect x="0" y="0" width="200" height="48" fill="none" stroke="var(--text)" strokeWidth="2.2" />
            {[0, 40, 80, 120, 160].map((x) => (
              <g key={x}>
                {x > 0 ? <line x1={x} y1="0" x2={x} y2="48" stroke="var(--text)" strokeWidth="1.8" /> : null}
                <line x1={x} y1="0" x2={x + 40} y2="48" stroke="var(--text-muted)" strokeWidth="1.6" />
                <line x1={x + 40} y1="0" x2={x} y2="48" stroke="var(--text-muted)" strokeWidth="1.6" />
              </g>
            ))}
          </g>
          <text x="180" y="17" textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--math)">
            Bridge: {visual.bridgeLabel}
          </text>

          {/* Right Truck (After) */}
          <g transform="translate(292, 34)">
            <rect x="2" y="10" width="32" height="22" rx="4" fill="var(--notes-soft)" stroke="var(--text)" strokeWidth="2" />
            <path d="M34 16H46L52 24V32H34V16Z" fill="var(--surface)" stroke="var(--text)" strokeWidth="2" strokeLinejoin="round" />
            <rect x="37" y="19" width="8" height="6" rx="1" fill="var(--notes-soft)" />
            <circle cx="13" cy="34" r="6" fill="var(--surface)" stroke="var(--text)" strokeWidth="2.2" />
            <circle cx="13" cy="34" r="2" fill="var(--text)" />
            <circle cx="42" cy="34" r="6" fill="var(--surface)" stroke="var(--text)" strokeWidth="2.2" />
            <circle cx="42" cy="34" r="2" fill="var(--text)" />
          </g>
          <text x="319" y="92" textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--text)">
            After
          </text>
        </svg>
      ) : null}

      {visual.kind === 'squarePyramid' ? (
        (() => {
          const maxCols = Math.max(...visual.rowCounts);
          const cell = 28;
          const pad = 10;
          const w = maxCols * cell + pad * 2;
          const h = visual.rowCounts.length * cell + pad * 2;
          return (
            <svg
              width={w}
              height={h}
              viewBox={`0 0 ${w} ${h}`}
              style={{ maxWidth: '100%', height: 'auto' }}
              role="img"
              aria-label={`Stepped pyramid of unit squares with rows of ${visual.rowCounts.join(', ')} squares`}
            >
              {visual.rowCounts.map((count, rowIdx) => {
                const startX = pad + ((maxCols - count) * cell) / 2;
                const y = pad + rowIdx * cell;
                return Array.from({ length: count }, (_, colIdx) => (
                  <rect
                    key={`${rowIdx}-${colIdx}`}
                    x={startX + colIdx * cell}
                    y={y}
                    width={cell}
                    height={cell}
                    fill="var(--surface)"
                    stroke="var(--text)"
                    strokeWidth="2"
                  />
                ));
              })}
            </svg>
          );
        })()
      ) : null}

      {visual.kind === 'triangleFigure' ? (
        <svg width="200" height="128" viewBox="0 0 200 128" role="img" aria-label={`Triangle divided into ${visual.splits} parts from the top vertex`}>
          <polygon
            points="100,14 184,112 16,112"
            fill="var(--notes-soft)"
            stroke="var(--text)"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {Array.from({ length: visual.splits - 1 }, (_, i) => {
            const x = 16 + ((184 - 16) * (i + 1)) / visual.splits;
            return (
              <line key={i} x1="100" y1="14" x2={x} y2="112" stroke="var(--text)" strokeWidth="2" />
            );
          })}
        </svg>
      ) : null}

      {visual.kind === 'routeMap' ? (
        <svg
          width="320"
          height="112"
          viewBox="0 0 320 112"
          style={{ maxWidth: '100%', height: 'auto' }}
          role="img"
          aria-label={`Two routes from House to School: ${visual.routeALabel} and ${visual.routeBLabel}`}
        >
          {/* Upper curved route P */}
          <path d="M58 56 Q160 8 262 56" fill="none" stroke="var(--primary)" strokeWidth="3" strokeDasharray="6 4" />
          <text x="160" y="22" textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--primary)">
            {visual.routeALabel}
          </text>
          {/* Lower curved route Q */}
          <path d="M58 56 Q160 104 262 56" fill="none" stroke="var(--rough)" strokeWidth="3" />
          <text x="160" y="102" textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--rough)">
            {visual.routeBLabel}
          </text>
          {/* House node */}
          <rect x="14" y="38" width="52" height="36" rx="10" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="2" />
          <text x="40" y="60" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--text)">
            House
          </text>
          {/* School node */}
          <rect x="254" y="38" width="54" height="36" rx="10" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="2" />
          <text x="281" y="60" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--text)">
            School
          </text>
        </svg>
      ) : null}

      {visual.kind === 'cubeStack' ? (
        (() => {
          const dx = 22;
          const dy = 11;
          const dz = 22;
          const cubes: { r: number; c: number; z: number }[] = [];
          visual.heights.forEach((row, r) => {
            row.forEach((h, c) => {
              for (let z = 0; z < h; z++) {
                cubes.push({ r, c, z });
              }
            });
          });
          // Painter's order: back to front, bottom to top
          cubes.sort((a, b) => a.r + a.c - (b.r + b.c) || a.z - b.z);
          const originX = 115;
          const originY = 124;
          return (
            <svg width="240" height="158" viewBox="0 0 240 158" role="img" aria-label="3D stack of unit cubes">
              {cubes.map(({ r, c, z }) => {
                const x = originX + (c - r) * dx;
                const y = originY + (c + r) * dy - z * dz;
                const top = `${x},${y - dz} ${x + dx},${y - dz + dy} ${x},${y - dz + 2 * dy} ${x - dx},${y - dz + dy}`;
                const left = `${x - dx},${y - dz + dy} ${x},${y - dz + 2 * dy} ${x},${y + 2 * dy} ${x - dx},${y + dy}`;
                const right = `${x + dx},${y - dz + dy} ${x},${y - dz + 2 * dy} ${x},${y + 2 * dy} ${x + dx},${y + dy}`;
                return (
                  <g key={`${r}-${c}-${z}`}>
                    <polygon points={left} fill="var(--notes-soft)" stroke="var(--text)" strokeWidth="1.6" strokeLinejoin="round" />
                    <polygon points={right} fill="var(--surface-muted)" stroke="var(--text)" strokeWidth="1.6" strokeLinejoin="round" />
                    <polygon points={top} fill="var(--surface)" stroke="var(--text)" strokeWidth="1.6" strokeLinejoin="round" />
                  </g>
                );
              })}
            </svg>
          );
        })()
      ) : null}

      {visual.kind === 'steppedPolygon' ? (
        <svg width="240" height="154" viewBox="0 0 240 154" role="img" aria-label="Polygon with labeled side lengths">
          <polygon
            points={visual.points.map(([x, y]) => `${x},${y}`).join(' ')}
            fill="var(--notes-soft)"
            stroke="var(--primary)"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {visual.edgeLabels.map((lbl, idx) => (
            <text
              key={idx}
              x={lbl.x}
              y={lbl.y}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="800"
              fill="var(--text)"
            >
              {lbl.text}
            </text>
          ))}
        </svg>
      ) : null}

      {visual.kind === 'numberBond' ? (
        <svg width="260" height="150" viewBox="0 0 260 150" role="img" aria-label={`Number bond with center ${visual.center}`}>
          {/* Spokes */}
          <line x1="130" y1="75" x2="48" y2="34" stroke="var(--primary)" strokeWidth="2.4" />
          <line x1="130" y1="75" x2="212" y2="34" stroke="var(--primary)" strokeWidth="2.4" />
          <line x1="130" y1="75" x2="130" y2="128" stroke="var(--primary)" strokeWidth="2.4" />
          {/* Center circle */}
          <circle cx="130" cy="75" r="24" fill="var(--primary)" stroke="var(--surface)" strokeWidth="3" />
          <text x="130" y="81" textAnchor="middle" fontSize="17" fontWeight="900" fill="#ffffff">
            {visual.center}
          </text>
          {/* Branch pills */}
          {[
            { x: 48, y: 30, text: visual.branches[0] ?? '' },
            { x: 212, y: 30, text: visual.branches[1] ?? '' },
            { x: 130, y: 128, text: visual.branches[2] ?? '' },
          ].map((b, i) => (
            <g key={i}>
              <rect
                x={b.x - 36}
                y={b.y - 16}
                width="72"
                height="32"
                rx="16"
                fill="var(--surface)"
                stroke="var(--primary)"
                strokeWidth="2"
              />
              <text x={b.x} y={b.y + 5} textAnchor="middle" fontSize="13.5" fontWeight="800" fill="var(--text)">
                {b.text}
              </text>
            </g>
          ))}
        </svg>
      ) : null}

      {visual.kind === 'priceTags' ? (
        <div className="qvis-row" style={{ gap: '0.85rem' }}>
          {visual.items.map((item) => (
            <div key={item.name} className="qvis-price-card">
              <span className="qvis-price-emoji" aria-hidden="true">
                {item.emoji}
              </span>
              <span className="qvis-price-name">{item.name}</span>
              <span className="qvis-price-tag">{item.price}</span>
              {item.qty ? <span className="qvis-price-qty">{item.qty}</span> : null}
            </div>
          ))}
        </div>
      ) : null}

      {visual.kind === 'tokenBaskets' ? (
        <div className="qvis-row" style={{ gap: '1.1rem' }}>
          {visual.baskets.map((basket) => (
            <div key={basket.title} className="qvis-basket" style={{ borderColor: basket.color }}>
              <div className="qvis-basket__tokens">
                {basket.tokens.map((num, idx) => (
                  <span key={idx} className="qvis-token" style={{ borderColor: basket.color }}>
                    {num}
                  </span>
                ))}
              </div>
              <div className="qvis-basket__label" style={{ background: basket.color }}>
                {basket.title}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {visual.kind === 'pathGraph' ? (
        <svg
          width="320"
          height="136"
          viewBox="0 0 320 136"
          style={{ maxWidth: '100%', height: 'auto' }}
          role="img"
          aria-label={`Pathways from ${visual.startLabel} to ${visual.endLabel}`}
        >
          {(() => {
            // Node positions: 0 = Start, 1..N = Midpoints, last = End
            const coords: [number, number][] = [
              [42, 68],
              [136, 26],
              [136, 68],
              [136, 110],
              [224, 44],
              [224, 92],
              [282, 68],
            ];
            return (
              <>
                {visual.edges.map(([a, b], idx) => {
                  const [x1, y1] = coords[a] ?? [0, 0];
                  const [x2, y2] = coords[b] ?? [0, 0];
                  return (
                    <line
                      key={idx}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="var(--primary)"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                  );
                })}
                {/* Start */}
                <rect x="8" y="50" width="68" height="36" rx="10" fill="var(--surface)" stroke="var(--primary)" strokeWidth="2.2" />
                <text x="42" y="72" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="var(--text)">
                  {visual.startLabel}
                </text>
                {/* Midpoints */}
                {visual.midLabels.map((lbl, i) => {
                  const [x, y] = coords[i + 1] ?? [160, 68];
                  return (
                    <g key={lbl}>
                      <circle cx={x} cy={y} r="13" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="2" />
                      <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--text)">
                        {lbl}
                      </text>
                    </g>
                  );
                })}
                {/* End */}
                <rect x="248" y="50" width="64" height="36" rx="10" fill="var(--surface)" stroke="var(--rough)" strokeWidth="2.2" />
                <text x="280" y="72" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="var(--text)">
                  {visual.endLabel}
                </text>
              </>
            );
          })()}
        </svg>
      ) : null}

      {visual.kind === 'calendarCard' ? (
        <div className="qvis-calendar">
          <div className="qvis-calendar__head">{visual.month}</div>
          <div className="qvis-calendar__body">
            <span className="qvis-calendar__day">{visual.highlightDay}</span>
            <span className="qvis-calendar__wd">{visual.highlightWeekday}</span>
          </div>
          {visual.targetDay ? (
            <div className="qvis-calendar__foot">Find day for: {visual.targetDay} {visual.month}</div>
          ) : null}
        </div>
      ) : null}

      {visual.kind === 'equationBox' ? (
        <div className="qvis-row" style={{ gap: '0.45rem' }}>
          {visual.parts.map((part, idx) => (
            <span
              key={idx}
              className={`qvis-eq-part${part === '☐' || part === '?' ? ' qvis-eq-part--blank' : ''}`}
            >
              {part}
            </span>
          ))}
        </div>
      ) : null}

      {visual.kind === 'placeValue' ? (
        <div className="qvis-pv">
          {['Th', 'H', 'T', 'O'].map((col, idx) => (
            <div
              key={col}
              className={`qvis-pv__cell${visual.highlightIndex === idx ? ' qvis-pv__cell--hi' : ''}`}
            >
              <span className="qvis-pv__head">{col}</span>
              <span className="qvis-pv__digit">{visual.digits[idx]}</span>
            </div>
          ))}
        </div>
      ) : null}

      {visual.kind === 'rulerCut' ? (
        <svg width="310" height="74" viewBox="0 0 310 74" style={{ maxWidth: '100%', height: 'auto' }} role="img" aria-label={`Total ${visual.totalLabel}, cut ${visual.cutLabel}`}>
          <text x="155" y="15" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="var(--text)">
            Total: {visual.totalLabel}
          </text>
          {/* Full ribbon */}
          <rect x="16" y="24" width="278" height="22" rx="6" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="2" />
          {/* Cut part */}
          <rect
            x="16"
            y="24"
            width={Math.round(278 * visual.cutRatio)}
            height="22"
            rx="6"
            fill="var(--warn-soft)"
            stroke="var(--warn)"
            strokeWidth="2"
          />
          {/* Scissor cut dashed line */}
          <line
            x1={16 + Math.round(278 * visual.cutRatio)}
            y1="19"
            x2={16 + Math.round(278 * visual.cutRatio)}
            y2="52"
            stroke="var(--danger)"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
          <text
            x={16 + Math.round((278 * visual.cutRatio) / 2)}
            y="64"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="var(--warn)"
          >
            Cut: {visual.cutLabel}
          </text>
          <text
            x={16 + Math.round(278 * visual.cutRatio) + Math.round((278 * (1 - visual.cutRatio)) / 2)}
            y="64"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill="var(--primary)"
          >
            Left: ?
          </text>
        </svg>
      ) : null}

      {visual.kind === 'rankingLine' ? (
        <div className="qvis-col" style={{ gap: '0.45rem', width: '100%' }}>
          <div className="qvis-row" style={{ gap: '0.32rem' }}>
            {Array.from({ length: visual.totalSlots }, (_, i) => {
              const isPerson = i === visual.highlightPos;
              return (
                <span key={i} className={`qvis-rank-dot${isPerson ? ' qvis-rank-dot--me' : ''}`}>
                  {isPerson ? visual.personName[0] : '•'}
                </span>
              );
            })}
          </div>
          <div className="qvis-row" style={{ gap: '1.1rem', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>
            <span>← {visual.leftLabel}</span>
            <span style={{ color: 'var(--primary)' }}>{visual.personName}</span>
            <span>{visual.rightLabel} →</span>
          </div>
        </div>
      ) : null}

      {visual.kind === 'infoCards' ? (
        <div className="qvis-row" style={{ gap: '0.65rem' }}>
          {visual.cards.map((c) => (
            <div key={c.title} className="qvis-info-card">
              <span className="qvis-info-emoji" aria-hidden="true">
                {c.emoji}
              </span>
              <span className="qvis-info-title">{c.title}</span>
              <span className="qvis-info-val" style={c.accent ? { color: c.accent } : undefined}>
                {c.value}
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
