import { useState } from 'react';

// ----------------------------------------------------
// 1. DONUT/PIE CHART
// ----------------------------------------------------
export const SVGDonutChart = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const total = data.reduce((sum, item) => sum + item.value, 0) || 1;
  const radius = 35;
  const circumference = 2 * Math.PI * radius; // ~219.91
  
  return (
    <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-4">
      {/* Chart SVG */}
      <div className="relative w-40 h-40">
        <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
          <circle
            cx="50"
            cy="50"
            r={radius}
            className="stroke-slate-100 dark:stroke-slate-800"
            strokeWidth="10"
            fill="transparent"
          />
          {data.map((item, idx) => {
            const strokeLength = (item.value / total) * circumference;
            const accumulatedPercent = data.slice(0, idx).reduce((sum, d) => sum + (d.value / total) * 100, 0);
            const strokeOffset = circumference - (accumulatedPercent / 100) * circumference;

            const isHovered = hoveredIdx === idx;

            return (
              <circle
                key={idx}
                cx="50"
                cy="50"
                r={radius}
                fill="transparent"
                stroke={item.color}
                strokeWidth={isHovered ? 12 : 10}
                strokeDasharray={`${strokeLength} ${circumference}`}
                strokeDashoffset={strokeOffset}
                strokeLinecap="round"
                className="transition-all duration-300 cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            );
          })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          {hoveredIdx !== null ? (
            <>
              <span className="text-xl font-extrabold text-slate-800 dark:text-white font-outfit">
                {Math.round((data[hoveredIdx].value / total) * 100)}%
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
                {data[hoveredIdx].label}
              </span>
            </>
          ) : (
            <>
              <span className="text-2xl font-extrabold text-slate-800 dark:text-white font-outfit">
                {data.reduce((sum, item) => sum + item.value, 0)}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
                Items
              </span>
            </>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-col gap-2.5">
        {data.map((item, idx) => {
          const percentage = total > 0 ? Math.round((item.value / total) * 100) : 0;
          return (
            <div 
              key={idx} 
              className={`flex items-center gap-3 px-3 py-1.5 rounded-xl border border-transparent transition-all ${
                hoveredIdx === idx ? 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800' : ''
              }`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
              <div className="flex-1 text-xs">
                <p className="font-semibold text-slate-700 dark:text-slate-300">{item.label}</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500">{item.value} units ({percentage}%)</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};


// ----------------------------------------------------
// 2. LINE CHART (single series — kept for compat)
// ----------------------------------------------------
export const SVGLineChart = ({ data, points = [] }) => {
  const [hoveredPt, setHoveredPt] = useState(null);

  const width = 460;
  const height = 200;
  const paddingLeft = 35;
  const paddingRight = 15;
  const paddingTop = 15;
  const paddingBottom = 30;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const list = points.length ? points : data;
  const maxVal = Math.max(...list.map(d => d.value), 4);
  const totalPoints = list.length;

  const graphPoints = list.map((d, idx) => {
    const x = paddingLeft + (idx / (totalPoints - 1)) * chartWidth;
    const y = height - paddingBottom - (d.value / maxVal) * chartHeight;
    return { x, y, label: d.label, value: d.value };
  });

  const linePath = graphPoints.reduce((path, pt, idx) =>
    idx === 0 ? `M ${pt.x} ${pt.y}` : `${path} L ${pt.x} ${pt.y}`, '');

  const areaPath = totalPoints > 0
    ? `${linePath} L ${graphPoints[totalPoints - 1].x} ${height - paddingBottom} L ${graphPoints[0].x} ${height - paddingBottom} Z`
    : '';

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
          const y = paddingTop + ratio * chartHeight;
          return (
            <g key={idx} className="opacity-40">
              <line x1={paddingLeft} y1={y} x2={width - paddingRight} y2={y} stroke="#E2E8F0" className="dark:stroke-slate-800" strokeWidth="1" strokeDasharray="4 4" />
              <text x={paddingLeft - 8} y={y + 4} className="text-[10px] fill-slate-400 dark:fill-slate-500 font-semibold" textAnchor="end">{Math.round(maxVal * (1 - ratio))}</text>
            </g>
          );
        })}
        <path d={areaPath} fill="url(#lineGrad)" />
        <path d={linePath} fill="none" stroke="#6366F1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {graphPoints.map((pt, idx) => (
          <g key={idx}>
            <circle cx={pt.x} cy={pt.y} r={hoveredPt === idx ? 6 : 4} fill={hoveredPt === idx ? '#7C3AED' : '#6366F1'} stroke="white" className="dark:stroke-slate-900 transition-all cursor-pointer" strokeWidth="1.5" onMouseEnter={() => setHoveredPt(idx)} onMouseLeave={() => setHoveredPt(null)} />
            <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" className="cursor-pointer" onMouseEnter={() => setHoveredPt(idx)} onMouseLeave={() => setHoveredPt(null)} />
          </g>
        ))}
        {graphPoints.map((pt, idx) => (
          <text key={idx} x={pt.x} y={height - 10} className="text-[10px] fill-slate-400 dark:fill-slate-500 font-semibold" textAnchor="middle">{pt.label}</text>
        ))}
      </svg>
      {hoveredPt !== null && (
        <div className="absolute bg-slate-900 text-white text-xs px-2.5 py-1.5 rounded-lg shadow-soft-lg pointer-events-none animate-fade-in font-semibold" style={{ left: `${(graphPoints[hoveredPt].x / width) * 100}%`, top: `${(graphPoints[hoveredPt].y / height) * 100 - 24}%`, transform: 'translateX(-50%)' }}>
          {graphPoints[hoveredPt].label}: <span className="text-indigo-300 font-bold">{graphPoints[hoveredPt].value} tasks</span>
        </div>
      )}
    </div>
  );
};


// ----------------------------------------------------
// 2b. DUAL LINE CHART — tasks added vs completed per month
// ----------------------------------------------------
export const SVGDualLineChart = ({ seriesA, seriesB, labelA = 'Added', labelB = 'Completed' }) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const width = 460;
  const height = 210;
  const paddingLeft = 38;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 36;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const allValues = [...seriesA.map(d => d.value), ...seriesB.map(d => d.value)];
  const maxVal = Math.max(...allValues, 1);
  const totalPoints = seriesA.length;

  const makePoints = (series) =>
    series.map((d, idx) => ({
      x: totalPoints > 1 ? paddingLeft + (idx / (totalPoints - 1)) * chartWidth : paddingLeft + chartWidth / 2,
      y: height - paddingBottom - (d.value / maxVal) * chartHeight,
      label: d.label,
      value: d.value,
    }));

  const ptsA = makePoints(seriesA); // tasks added — indigo
  const ptsB = makePoints(seriesB); // tasks completed — green

  const makeLine = (pts) => pts.reduce((path, pt, idx) =>
    idx === 0 ? `M ${pt.x} ${pt.y}` : `${path} L ${pt.x} ${pt.y}`, '');

  const makeArea = (pts, line) =>
    pts.length > 0
      ? `${line} L ${pts[pts.length - 1].x} ${height - paddingBottom} L ${pts[0].x} ${height - paddingBottom} Z`
      : '';

  const lineA = makeLine(ptsA);
  const lineB = makeLine(ptsB);
  const areaA = makeArea(ptsA, lineA);
  const areaB = makeArea(ptsB, lineB);

  // Tooltip position: use the higher of the two y values (closer to top)
  const tooltipY = hoveredIdx !== null
    ? Math.min(ptsA[hoveredIdx]?.y ?? 999, ptsB[hoveredIdx]?.y ?? 999)
    : 0;

  return (
    <div className="relative w-full">
      {/* Legend */}
      <div className="flex items-center gap-5 mb-3 ml-1">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-0.5 rounded-full bg-primary-indigo" />
          <div className="w-2 h-2 rounded-full bg-primary-indigo" />
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{labelA}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-0.5 rounded-full bg-success" />
          <div className="w-2 h-2 rounded-full bg-success" />
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{labelB}</span>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
        <defs>
          <linearGradient id="dualGradA" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="dualGradB" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22C55E" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#22C55E" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
          const y = paddingTop + ratio * chartHeight;
          const val = Math.round(maxVal * (1 - ratio));
          return (
            <g key={idx}>
              <line x1={paddingLeft} y1={y} x2={width - paddingRight} y2={y} stroke="#E2E8F0" className="dark:stroke-slate-800" strokeWidth="1" strokeDasharray="4 4" opacity="0.5" />
              <text x={paddingLeft - 6} y={y + 4} fontSize="9" fill="#94A3B8" textAnchor="end" fontWeight="600">{val}</text>
            </g>
          );
        })}

        {/* Vertical hover line */}
        {hoveredIdx !== null && (
          <line
            x1={ptsA[hoveredIdx].x}
            y1={paddingTop}
            x2={ptsA[hoveredIdx].x}
            y2={height - paddingBottom}
            stroke="#6366F1"
            strokeOpacity="0.2"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
        )}

        {/* Area fills */}
        <path d={areaA} fill="url(#dualGradA)" />
        <path d={areaB} fill="url(#dualGradB)" />

        {/* Lines */}
        <path d={lineA} fill="none" stroke="#6366F1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d={lineB} fill="none" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

        {/* Dots — series A */}
        {ptsA.map((pt, idx) => (
          <g key={`a${idx}`}>
            <circle cx={pt.x} cy={pt.y} r={hoveredIdx === idx ? 5.5 : 3.5} fill={hoveredIdx === idx ? '#4F46E5' : '#6366F1'} stroke="white" strokeWidth="1.5" className="dark:stroke-slate-900 transition-all duration-150 cursor-pointer" onMouseEnter={() => setHoveredIdx(idx)} onMouseLeave={() => setHoveredIdx(null)} />
            <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" className="cursor-pointer" onMouseEnter={() => setHoveredIdx(idx)} onMouseLeave={() => setHoveredIdx(null)} />
          </g>
        ))}

        {/* Dots — series B */}
        {ptsB.map((pt, idx) => (
          <g key={`b${idx}`}>
            <circle cx={pt.x} cy={pt.y} r={hoveredIdx === idx ? 5.5 : 3.5} fill={hoveredIdx === idx ? '#16A34A' : '#22C55E'} stroke="white" strokeWidth="1.5" className="dark:stroke-slate-900 transition-all duration-150 cursor-pointer" onMouseEnter={() => setHoveredIdx(idx)} onMouseLeave={() => setHoveredIdx(null)} />
            <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" className="cursor-pointer" onMouseEnter={() => setHoveredIdx(idx)} onMouseLeave={() => setHoveredIdx(null)} />
          </g>
        ))}

        {/* X Labels */}
        {ptsA.map((pt, idx) => (
          <text key={idx} x={pt.x} y={height - 12} fontSize="9.5" fill={hoveredIdx === idx ? '#6366F1' : '#94A3B8'} textAnchor="middle" fontWeight={hoveredIdx === idx ? '700' : '600'}>
            {pt.label}
          </text>
        ))}
      </svg>

      {/* Tooltip */}
      {hoveredIdx !== null && (
        <div
          className="absolute bg-slate-900 text-white text-xs px-3 py-2 rounded-xl shadow-soft-lg pointer-events-none animate-fade-in z-10 whitespace-nowrap"
          style={{
            left: `${(ptsA[hoveredIdx].x / width) * 100}%`,
            top: `${(tooltipY / height) * 100 - 28}%`,
            transform: 'translateX(-50%)',
          }}
        >
          <p className="text-slate-300 text-[10px] font-bold uppercase tracking-wider mb-1">{ptsA[hoveredIdx].label}</p>
          <div className="flex gap-3">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-primary-indigo inline-block" />
              <span className="text-slate-300">{labelA}:</span>
              <span className="text-indigo-300 font-bold">{ptsA[hoveredIdx].value}</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-success inline-block" />
              <span className="text-slate-300">{labelB}:</span>
              <span className="text-green-400 font-bold">{ptsB[hoveredIdx].value}</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

// ----------------------------------------------------
// 3. BAR CHART
// ----------------------------------------------------
export const SVGBarChart = ({ data, valueLabel = 'task', valueFormatter }) => {
  const [hoveredBar, setHoveredBar] = useState(null);

  const width = 460;
  const height = 200;
  const paddingLeft = 35;
  const paddingRight = 15;
  const paddingTop = 15;
  const paddingBottom = 30;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const maxVal = Math.max(...data.map(d => d.value), 1); // min 1 to avoid division by zero
  const barCount = data.length;
  const barGap = 14;
  const barWidth = (chartWidth - barGap * (barCount - 1)) / barCount;

  const isEmpty = data.every(d => d.value === 0);

  // Find the first "future" bar (after today)
  const todayIdx = data.findIndex(d => d.isToday);

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
        <defs>
          {/* Today's bar — vivid indigo-to-purple */}
          <linearGradient id="barGradToday" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
          {/* Normal bar — softer purple */}
          <linearGradient id="barGradNormal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#818CF8" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0.5" />
          </linearGradient>
          {/* Future / upcoming days — muted */}
          <linearGradient id="barGradFuture" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#CBD5E1" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#E2E8F0" stopOpacity="0.3" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
          const y = paddingTop + ratio * chartHeight;
          const valLabel = Math.round(maxVal * (1 - ratio));
          return (
            <g key={idx} className="opacity-40">
              <line
                x1={paddingLeft}
                y1={y}
                x2={width - paddingRight}
                y2={y}
                stroke="#E2E8F0"
                className="dark:stroke-slate-800"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <text
                x={paddingLeft - 8}
                y={y + 4}
                className="text-[10px] fill-slate-400 dark:fill-slate-500 font-semibold"
                textAnchor="end"
              >
                {valLabel}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {data.map((d, idx) => {
          const x = paddingLeft + idx * (barWidth + barGap);
          const rawBarHeight = (d.value / maxVal) * chartHeight;
          const barHeight = d.value > 0 ? Math.max(rawBarHeight, 4) : 2;
          const y = height - paddingBottom - barHeight;
          const isHovered = hoveredBar === idx;
          const isFuture = todayIdx !== -1 && idx > todayIdx;
          const isToday = d.isToday;

          let fill;
          if (isHovered) fill = '#4F46E5';
          else if (isToday) fill = 'url(#barGradToday)';
          else if (isFuture) fill = 'url(#barGradFuture)';
          else fill = 'url(#barGradNormal)';

          return (
            <g key={idx}>
              {/* Invisible hit area */}
              <rect
                x={x}
                y={paddingTop}
                width={barWidth}
                height={chartHeight}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredBar(idx)}
                onMouseLeave={() => setHoveredBar(null)}
              />

              {/* Today glow ring */}
              {isToday && d.value > 0 && (
                <rect
                  x={x - 2}
                  y={y - 2}
                  width={barWidth + 4}
                  height={barHeight + 4}
                  rx="6"
                  fill="none"
                  stroke="#7C3AED"
                  strokeOpacity="0.25"
                  strokeWidth="3"
                />
              )}

              {/* Bar */}
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx="5"
                fill={fill}
                className="transition-all duration-200 cursor-pointer"
                onMouseEnter={() => setHoveredBar(idx)}
                onMouseLeave={() => setHoveredBar(null)}
              />

              {/* "TODAY" label above today's bar */}
              {isToday && (
                <text
                  x={x + barWidth / 2}
                  y={y - 6}
                  className="text-[8px] fill-primary-indigo font-bold"
                  textAnchor="middle"
                  fontSize="8"
                  fill="#6366F1"
                  fontWeight="700"
                >
                  TODAY
                </text>
              )}

              {/* X Axis label */}
              <text
                x={x + barWidth / 2}
                y={height - 10}
                className={`text-[10px] font-semibold ${isToday ? 'fill-primary-indigo' : 'fill-slate-400 dark:fill-slate-500'}`}
                textAnchor="middle"
                fill={isToday ? '#6366F1' : undefined}
                fontWeight={isToday ? '700' : '600'}
              >
                {d.label}
              </text>
            </g>
          );
        })}

        {/* Empty state overlay */}
        {isEmpty && (
          <text
            x={width / 2}
            y={height / 2}
            className="text-xs fill-slate-300 dark:fill-slate-700"
            textAnchor="middle"
            fontSize="11"
            fill="#CBD5E1"
          >
            No activity this week yet
          </text>
        )}
      </svg>

      {/* Tooltip */}
      {hoveredBar !== null && (
        <div
          className="absolute bg-slate-900 text-white dark:bg-slate-800 text-xs px-2.5 py-1.5 rounded-lg shadow-soft-lg pointer-events-none animate-fade-in font-semibold z-10 whitespace-nowrap"
          style={{
            left: `${((paddingLeft + hoveredBar * (barWidth + barGap) + barWidth / 2) / width) * 100}%`,
            top: `${((height - paddingBottom - Math.max((data[hoveredBar].value / maxVal) * chartHeight, 4)) / height) * 100 - 20}%`,
            transform: 'translateX(-50%)',
          }}
        >
          <span className="text-slate-300">{data[hoveredBar].label}{data[hoveredBar].isToday ? ' · Today' : ''}: </span>
          <span className="text-indigo-300 font-bold">
            {valueFormatter ? valueFormatter(data[hoveredBar].value) : `${data[hoveredBar].value} ${valueLabel}${data[hoveredBar].value !== 1 ? 's' : ''}`}
          </span>
        </div>
      )}
    </div>
  );
};


// ----------------------------------------------------
// 4. MINI CARD SPARKLINE
// ----------------------------------------------------
export const SVGSparkline = ({ points = [], color = '#6366F1' }) => {
  const width = 120;
  const height = 36;
  const maxVal = Math.max(...points, 2);
  const total = points.length;

  const graphPoints = points.map((val, idx) => {
    const x = (idx / (total - 1)) * width;
    const y = height - 2 - (val / maxVal) * (height - 6);
    return { x, y };
  });

  const linePath = graphPoints.reduce((path, pt, idx) => {
    return idx === 0 ? `M ${pt.x} ${pt.y}` : `${path} L ${pt.x} ${pt.y}`;
  }, '');

  const areaPath = total > 0 
    ? `${linePath} L ${graphPoints[total - 1].x} ${height} L ${graphPoints[0].x} ${height} Z`
    : '';

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
      <defs>
        <linearGradient id={`sparkGrad-${color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#sparkGrad-${color.replace('#','')})`} />
      <path d={linePath} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
