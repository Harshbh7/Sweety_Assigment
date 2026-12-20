import { motion } from 'framer-motion';
import { classifyGlucose } from '../lib/glucose';

const SEGMENTS = [
  { key: 'normal', label: 'In range', color: 'bg-mybrand', dot: 'bg-mybrand' },
  { key: 'elevated', label: 'Above target', color: 'bg-mycarrot', dot: 'bg-mycarrot' },
  { key: 'low', label: 'Low', color: 'bg-myhoney', dot: 'bg-myhoney' },
  { key: 'high', label: 'High', color: 'bg-myhypo', dot: 'bg-myhypo' },
];

export function DistributionBar({ series }) {
  const total = series?.length || 0;
  const counts = { normal: 0, elevated: 0, low: 0, high: 0 };

  for (const row of series || []) {
    const c = classifyGlucose(row.value, row.slot);
    counts[c.key] = (counts[c.key] || 0) + 1;
  }

  return (
    <div className="space-y-3.5">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-extrabold text-mybrand-ink">Range breakdown</h3>
        <span className="text-[11px] text-muted font-bold tabular-nums-mono">
          {total} {total === 1 ? 'reading' : 'readings'}
        </span>
      </div>

      {total === 0 ? (
        <p className="text-xs text-muted font-body">Log readings this month to see range distribution.</p>
      ) : (
        <>
          <div className="h-3 w-full rounded-full bg-[#F1F1F1] overflow-hidden flex gap-0.5">
            {SEGMENTS.map((seg) => {
              const pct = (counts[seg.key] / total) * 100;
              if (pct === 0) return null;
              return (
                <motion.div
                  key={seg.key}
                  className={`h-full ${seg.color} first:rounded-l-full last:rounded-r-full`}
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  title={`${seg.label}: ${counts[seg.key]} (${Math.round(pct)}%)`}
                />
              );
            })}
          </div>

          <div className="divide-y divide-hairline text-xs">
            {SEGMENTS.map((seg) => {
              const count = counts[seg.key];
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={seg.key} className="py-2 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-[#364153] font-medium">
                    <span className={`w-2.5 h-2.5 rounded-full ${seg.dot}`} />
                    {seg.label}
                  </span>
                  <span className="tabular-nums-mono text-ink font-bold">
                    {pct}%
                    <span className="text-muted font-normal ml-1.5">({count})</span>
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
