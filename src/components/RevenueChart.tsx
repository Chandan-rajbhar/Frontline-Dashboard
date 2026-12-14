import { WEEKLY_REVENUE_K } from '@/data/seed';
import { cn } from '@/lib/utils';

export function RevenueChart({
  compact = false,
  minimal = false,
}: {
  compact?: boolean;
  minimal?: boolean;
}) {
  const width = compact ? 880 : 560;
  const height = compact ? 176 : minimal ? 235 : 224;
  const padLeft = minimal ? 6 : 40;
  const padRight = minimal ? 6 : 14;
  const padTop = minimal ? 8 : 22;
  const padBottom = 26;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const maxY = 8;
  const yTicks = [0, 2, 4, 6, 8];

  const barSlot = plotW / WEEKLY_REVENUE_K.length;
  const barW = minimal ? barSlot * 0.78 : Math.min(28, barSlot * (compact ? 0.45 : 0.62));

  return (
    <div className="w-full">
      {!minimal && (
        <div className="flex items-center justify-between gap-2 mb-2 text-[12.5px]">
          <span className="text-mute">Weekly storefront &amp; custom deposits ($k)</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fdf8ea] border border-gold/50 px-2.5 py-0.5 font-semibold text-navy">
            <span className="w-2 h-2 rounded-full bg-gold" aria-hidden="true" />
            Peak W12 · $7.4k
          </span>
        </div>
      )}

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className={cn(
            'w-full h-auto min-w-[320px] block',
            compact && 'max-h-[200px]'
          )}
          role="img"
          aria-label="Revenue by week in thousands of dollars for weeks 1 to 12, ranging from $3.1k to $7.4k"
        >
          <defs>
            <linearGradient id="fc-bar-navy" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1b3e73" />
              <stop offset="100%" stopColor="#0b1f3a" />
            </linearGradient>
            <linearGradient id="fc-bar-gold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f1d77a" />
              <stop offset="100%" stopColor="#c9a227" />
            </linearGradient>
          </defs>

          {!minimal &&
            yTicks.map((tick) => {
              const y = padTop + plotH - (tick / maxY) * plotH;
              return (
                <g key={tick}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke="var(--line)"
                    strokeWidth="1"
                    strokeDasharray={tick === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="var(--mute)"
                  >
                    ${tick}k
                  </text>
                </g>
              );
            })}

          {WEEKLY_REVENUE_K.map((pt, idx) => {
            const isLast = idx === WEEKLY_REVENUE_K.length - 1;
            const barH = (pt.value / maxY) * plotH;
            const x = padLeft + idx * barSlot + (barSlot - barW) / 2;
            const y = padTop + plotH - barH;

            return (
              <g key={pt.label}>
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={barH}
                  rx={4}
                  fill={
                    minimal
                      ? isLast
                        ? '#c9a227'
                        : '#0d2547'
                      : isLast
                        ? 'url(#fc-bar-gold)'
                        : 'url(#fc-bar-navy)'
                  }
                  className="transition-opacity duration-150 hover:opacity-85"
                >
                  <title>{`${pt.label}: $${pt.value}k`}</title>
                </rect>
                {!minimal && isLast && (
                  <text
                    x={x + barW / 2}
                    y={y - 6}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="#8a5a00"
                  >
                    ${pt.value}k
                  </text>
                )}
                <text
                  x={x + barW / 2}
                  y={height - 8}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight={!minimal && isLast ? '700' : '400'}
                  fill={!minimal && isLast ? '#0b1f3a' : 'var(--mute)'}
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
