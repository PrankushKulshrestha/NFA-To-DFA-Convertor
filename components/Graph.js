// ─── GRAPH (SVG) ─────────────────────────────────────────────────────────────

/**
 * Renders an automaton as an SVG graph with circular node layout,
 * curved/self-loop edges, and annotated arrow markers.
 */
function Graph({ states, transitions, startState, acceptStates, color }) {
  if (!states || states.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-sm font-body text-gray-400">
        Nothing to show yet
      </div>
    );
  }

  // FIX: detect dark mode to adjust SVG fill colors (SVG doesn't support Tailwind dark: classes)
  const isDark = document.documentElement.classList.contains('dark');
  const nodeFill   = isDark ? '#1f2937' : '#ffffff';  // gray-800 in dark, white in light
  const nodeText   = isDark ? '#f3f4f6' : '#374151';  // gray-100 in dark, gray-700 in light
  const acceptRing = isDark ? '#f3f4f6' : '#111827';  // light ring in dark, dark ring in light

  const W = 660, H = 340, R = 26;

  // Lay nodes out in a circle
  const nodes = {};
  states.forEach((s, i) => {
    const angle = (2 * Math.PI * i / states.length) - Math.PI / 2;
    nodes[s] = {
      x: states.length === 1 ? W / 2 : W / 2 + 150 * Math.cos(angle),
      y: states.length === 1 ? H / 2 : H / 2 + 130 * Math.sin(angle),
    };
  });

  // Group parallel edges by from→to pair so labels stack neatly
  const edgeMap = {};
  transitions.forEach(({ from, symbol, to }) => {
    const key = `${from}→${to}`;
    if (!edgeMap[key]) edgeMap[key] = { from, to, symbols: [] };
    edgeMap[key].symbols.push(symbol);
  });
  const edges   = Object.values(edgeMap);
  const pairSet = new Set(edges.map(e => `${e.from}→${e.to}`));

  /** Returns an SVG path string for an edge. */
  function makePath(fx, fy, tx, ty, isSelf, isCurved) {
    if (isSelf)
      return `M ${fx - R} ${fy} C ${fx - R - 35} ${fy - 65}, ${fx + R + 35} ${fy - 65}, ${fx + R} ${fy}`;
    const dx = tx - fx, dy = ty - fy, d = Math.sqrt(dx * dx + dy * dy);
    const ux = dx / d, uy = dy / d;
    const sx = fx + ux * R, sy = fy + uy * R;
    const ex = tx - ux * R, ey = ty - uy * R;
    if (isCurved) {
      const mx = (sx + ex) / 2, my = (sy + ey) / 2;
      return `M ${sx} ${sy} Q ${mx - uy * 40} ${my + ux * 40} ${ex} ${ey}`;
    }
    return `M ${sx} ${sy} L ${ex} ${ey}`;
  }

  /** Returns {x, y} for positioning the edge label. */
  function labelPos(fx, fy, tx, ty, isSelf, isCurved) {
    if (isSelf) return { x: fx, y: fy - R - 40 };
    const dx = tx - fx, dy = ty - fy, d = Math.sqrt(dx * dx + dy * dy);
    const ux = dx / d, uy = dy / d;
    const sx = fx + ux * R, sy = fy + uy * R;
    const ex = tx - ux * R, ey = ty - uy * R;
    if (isCurved) {
      return { x: (sx + ex) / 2 - uy * 22, y: (sy + ey) / 2 + ux * 22 };
    }
    return { x: (sx + ex) / 2, y: (sy + ey) / 2 - 7 };
  }

  // Unique marker IDs per graph instance
  const markerId   = `arrow-main-${color.replace(/[^a-z0-9]/gi, '')}`;
  const markerGray = `arrow-gray-${color.replace(/[^a-z0-9]/gi, '')}`;
  // FIX: use a color that's visible in both light and dark mode for dead-state edges
  const deadColor  = isDark ? '#6b7280' : '#9ca3af';

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" aria-label="Automaton graph">
      <defs>
        <marker id={markerId}   markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L0,6 L8,3z" fill={color} />
        </marker>
        <marker id={markerGray} markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L0,6 L8,3z" fill={deadColor} />
        </marker>
      </defs>

      {/* Start arrow */}
      {startState && nodes[startState] && (() => {
        const { x, y } = nodes[startState];
        return (
          <g>
            <line x1={x - R - 42} y1={y} x2={x - R - 2} y2={y}
              stroke={color} strokeWidth="2" markerEnd={`url(#${markerId})`} />
            <text x={x - R - 44} y={y - 7} fill={color} fontSize="9" textAnchor="middle" fontFamily="Roboto Mono">
              start
            </text>
          </g>
        );
      })()}

      {/* Edges */}
      {edges.map((e, i) => {
        const fn     = nodes[e.from];
        const isDead = e.to === '∅';
        const tn     = isDead ? null : nodes[e.to];
        const isSelf   = e.from === e.to;
        const isCurved = !isSelf && pairSet.has(`${e.to}→${e.from}`);
        const edgeColor = isDead ? deadColor : color;
        const marker    = isDead ? `url(#${markerGray})` : `url(#${markerId})`;
        const label     = e.symbols.join(', ');

        if (isDead) {
          return (
            <g key={i}>
              <line x1={fn.x} y1={fn.y + R} x2={fn.x} y2={fn.y + R + 44}
                stroke={edgeColor} strokeWidth="1.5" strokeDasharray="4,3" markerEnd={marker} />
              <rect x={fn.x - 12} y={fn.y + R + 44} width={24} height={18} rx={3}
                fill="none" stroke={edgeColor} strokeWidth="1.2" />
              <text x={fn.x} y={fn.y + R + 57} textAnchor="middle" fill={edgeColor}
                fontSize="11" fontFamily="Roboto Mono">∅</text>
              <text x={fn.x + 3} y={fn.y + R + 31} textAnchor="middle" fill={edgeColor}
                fontSize="11" fontFamily="Roboto Mono" fontWeight="600">{label}</text>
            </g>
          );
        }
        if (!tn) return null;

        const d  = makePath(fn.x, fn.y, tn.x, tn.y, isSelf, isCurved);
        const lp = labelPos(fn.x, fn.y, tn.x, tn.y, isSelf, isCurved);
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={edgeColor} strokeWidth="2" markerEnd={marker} />
            <text x={lp.x} y={lp.y} textAnchor="middle" fill={edgeColor}
              fontSize="12" fontWeight="600" fontFamily="Roboto Mono">
              {label}
            </text>
          </g>
        );
      })}

      {/* Nodes */}
      {states.map(s => {
        const { x, y }  = nodes[s];
        const isAccept  = acceptStates?.includes(s);
        const isStart   = s === startState;
        const display   = s.length > 12 ? s.slice(0, 11) + '…' : s;
        // FIX: use dark-aware colors for node stroke and text instead of hardcoded '#111827'
        const strokeColor = isAccept ? acceptRing : (isStart ? color : (isDark ? '#4b5563' : '#d1d5db'));
        const textColor   = isAccept ? acceptRing : (isStart ? color : nodeText);
        return (
          <g key={s}>
            <circle cx={x} cy={y} r={R}
              fill={nodeFill}
              stroke={strokeColor}
              strokeWidth={isAccept || isStart ? 2.5 : 1.5}
            />
            {/* Double ring for accept states */}
            {isAccept && (
              <circle cx={x} cy={y} r={R - 5} fill="none" stroke={acceptRing} strokeWidth="1.5" />
            )}
            <text x={x} y={y + 1} textAnchor="middle" dominantBaseline="middle"
              fill={textColor}
              fontSize={display.length > 7 ? 9 : 11} fontWeight="600" fontFamily="Roboto Mono">
              {display}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
