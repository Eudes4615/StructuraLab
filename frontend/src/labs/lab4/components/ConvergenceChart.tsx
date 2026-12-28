import React, { useState } from 'react';

interface DataPoint {
  x: number;
  y: number;
  label?: string;
}

interface ConvergenceChartProps {
  series: DataPoint[];
  referenceSeries?: DataPoint[];
  xLabel: string;
  yLabel: string;
  logScale?: boolean;
  height?: number;
  primaryLabel?: string;
  referenceLabel?: string;
}

export const ConvergenceChart: React.FC<ConvergenceChartProps> = ({
  series,
  referenceSeries,
  xLabel,
  yLabel,
  logScale = false,
  height = 200,
  primaryLabel = 'Solveur',
  referenceLabel = 'Référence',
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (series.length < 2) {
    return (
      <div className="h-36 flex items-center justify-center rounded border border-light-outline-variant dark:border-dark-outline-variant text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
        Données de convergence insuffisantes.
      </div>
    );
  }

  const width = 560;
  const padL = 58;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const transformY = (v: number) => (logScale ? Math.log10(Math.max(1e-13, v)) : v);

  const allPts = [...series, ...(referenceSeries ?? [])];
  const minX = Math.min(...allPts.map((p) => p.x));
  const maxX = Math.max(...allPts.map((p) => p.x));
  const rawMinY = Math.min(...allPts.map((p) => transformY(p.y)));
  const rawMaxY = Math.max(...allPts.map((p) => transformY(p.y)));
  const ySpan = Math.max(1e-6, rawMaxY - rawMinY);
  const minY = rawMinY - ySpan * 0.08;
  const maxY = rawMaxY + ySpan * 0.08;

  const sx = (x: number) => padL + ((x - minX) / Math.max(1e-6, maxX - minX)) * plotW;
  const sy = (y: number) => padT + (1 - (transformY(y) - minY) / Math.max(1e-6, maxY - minY)) * plotH;

  const toPath = (pts: DataPoint[]) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`).join(' ');

  const gridTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    const tv = minY + t * (maxY - minY);
    return {
      y: padT + (1 - t) * plotH,
      label: logScale ? `10^${Math.round(tv)}` : `${tv.toFixed(tv >= 10 ? 1 : 2)}`,
    };
  });

  const activePt = hoverIdx !== null ? series[hoverIdx] : null;

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-0.5 bg-light-primary dark:bg-dark-primary inline-block" />
            <span>{primaryLabel}</span>
          </span>
          {referenceSeries && referenceSeries.length > 1 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-0 border-t border-dashed border-light-on-surface-variant dark:border-dark-on-surface-variant inline-block" />
              <span>{referenceLabel}</span>
            </span>
          )}
        </div>
        {activePt ? (
          <span className="tabular-nums text-light-primary dark:text-dark-primary">
            {xLabel}: {activePt.x.toLocaleString('fr-FR')} · {yLabel}:{' '}
            {logScale ? activePt.y.toExponential(2) : `${activePt.y.toFixed(2)} %`}
          </span>
        ) : (
          <span className="opacity-80">Survoler la courbe pour inspecter</span>
        )}
      </div>

      <div className="relative w-full overflow-hidden rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block cursor-crosshair"
          onMouseLeave={() => setHoverIdx(null)}
          role="img"
          aria-label={`Graphique ${yLabel} en fonction de ${xLabel}`}
        >
          {/* Horizontal gridlines */}
          {gridTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={padL}
                y1={tick.y}
                x2={width - padR}
                y2={tick.y}
                className="stroke-light-outline-variant/60 dark:stroke-dark-outline-variant/80"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px] tabular-nums"
              >
                {tick.label}
              </text>
            </g>
          ))}

          {/* Reference dashed curve */}
          {referenceSeries && referenceSeries.length > 1 && (
            <path
              d={toPath(referenceSeries)}
              fill="none"
              className="stroke-light-on-surface-variant/70 dark:stroke-dark-on-surface-variant/60"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
          )}

          {/* Subtle area envelope beneath primary curve */}
          <path
            d={`${toPath(series)} L ${sx(series[series.length - 1].x).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${sx(series[0].x).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`}
            className="fill-light-primary/10 dark:fill-dark-primary/12"
            stroke="none"
          />

          {/* Primary solid curve */}
          <path
            d={toPath(series)}
            fill="none"
            className="stroke-light-primary dark:stroke-dark-primary"
            strokeWidth="2.2"
          />

          {/* Interactive crosshair */}
          {activePt && (
            <line
              x1={sx(activePt.x)}
              y1={padT}
              x2={sx(activePt.x)}
              y2={height - padB}
              className="stroke-light-primary/40 dark:stroke-dark-primary/40"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          )}

          {/* Data nodes */}
          {series.map((p, i) => {
            const cx = sx(p.x);
            const cy = sy(p.y);
            const isActive = hoverIdx === i;
            return (
              <g key={i}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={isActive ? 5 : 3}
                  className="fill-light-primary dark:fill-dark-primary"
                />
                <rect
                  x={cx - 18}
                  y={padT}
                  width={36}
                  height={plotH}
                  fill="transparent"
                  onMouseEnter={() => setHoverIdx(i)}
                />
              </g>
            );
          })}

          {/* X-axis endpoints */}
          <text
            x={padL}
            y={height - 10}
            className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]"
          >
            {minX.toLocaleString('fr-FR')}
          </text>
          <text
            x={padL + plotW / 2}
            y={height - 10}
            textAnchor="middle"
            className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]"
          >
            {xLabel}
          </text>
          <text
            x={width - padR}
            y={height - 10}
            textAnchor="end"
            className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]"
          >
            {maxX.toLocaleString('fr-FR')}
          </text>
        </svg>
      </div>
    </div>
  );
};
