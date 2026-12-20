import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { AnimatedNumber } from './AnimatedNumber';

export function KpiCardBox({
  title,
  periodLabel,
  stats,
  sparklineData = [],
  delta = null,
}) {
  const hasData = stats && stats.count > 0;
  const gradientId = `spark-${title.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;

  return (
    <div className="journal-card journal-card-interactive p-5 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold text-mybrand-ink leading-tight">{title}</h2>
            <p className="text-[11px] text-muted tabular-nums-mono mt-0.5 truncate">
              {periodLabel}
            </p>
          </div>

          {delta !== null && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                delta <= 0
                  ? 'bg-mybrand-soft text-mybrand-shade'
                  : 'bg-mycarrot-soft text-[#A04906]'
              }`}
            >
              {delta <= 0 ? (
                <TrendingDown className="w-3 h-3" />
              ) : (
                <TrendingUp className="w-3 h-3" />
              )}
              <span className="tabular-nums-mono">
                {delta > 0 ? '+' : ''}
                {delta.toFixed(1)}
              </span>
            </span>
          )}
        </div>

        <div className="mt-5 flex items-end justify-between gap-3">
          <div>
            <div className="text-[11px] text-muted font-medium">Average</div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="text-[34px] font-extrabold tracking-tight text-ink leading-none tabular-nums-mono">
                <AnimatedNumber value={hasData ? stats.average : null} decimals={1} />
              </span>
              <span className="text-xs text-muted font-body">mg/dl</span>
            </div>
          </div>

          {sparklineData.length > 1 && (
            <div className="w-24 h-12 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklineData}>
                  <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8EB927" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#8EB927" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#72941F"
                    strokeWidth={2}
                    fill={`url(#${gradientId})`}
                    isAnimationActive={true}
                    animationDuration={700}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <dl className="mt-5 pt-4 border-t border-hairline grid grid-cols-3 divide-x divide-hairline">
        <div className="pr-3">
          <dt className="text-[11px] text-muted font-medium">Lowest</dt>
          <dd className="text-sm font-extrabold text-ink tabular-nums-mono mt-0.5">
            {hasData ? stats.lowest : '—'}
          </dd>
        </div>
        <div className="px-3">
          <dt className="text-[11px] text-muted font-medium">Highest</dt>
          <dd className="text-sm font-extrabold text-ink tabular-nums-mono mt-0.5">
            {hasData ? stats.highest : '—'}
          </dd>
        </div>
        <div className="pl-3">
          <dt className="text-[11px] text-muted font-medium">Entries</dt>
          <dd className="text-sm font-extrabold text-ink tabular-nums-mono mt-0.5">
            {stats ? stats.count : 0}
          </dd>
        </div>
      </dl>
    </div>
  );
}
