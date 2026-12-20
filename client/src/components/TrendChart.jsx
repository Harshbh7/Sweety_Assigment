import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
} from 'recharts';
import { Activity } from 'lucide-react';
import { classifyGlucose } from '../lib/glucose';
import { formatDisplayDate, formatShortDate } from '../lib/dates';
import { EmptyState } from './EmptyState';

function dotColor(value, slot) {
  const status = classifyGlucose(value, slot);
  if (status.key === 'low' || status.key === 'high') return '#CC463E';
  if (status.key === 'elevated') return '#E86A0F';
  return '#72941F';
}

function CustomDot(props) {
  const { cx, cy, payload } = props;
  if (cx === undefined || cy === undefined || !payload) return null;
  return (
    <circle
      cx={cx}
      cy={cy}
      r={3.5}
      fill={dotColor(payload.value, payload.slot)}
      stroke="#FFFFFF"
      strokeWidth={1.6}
    />
  );
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;
  const status = classifyGlucose(point.value, point.slot);

  return (
    <div className="bg-white border border-hairline rounded-xl px-3.5 py-2.5 shadow-lift text-xs">
      <div className="font-bold text-ink tabular-nums-mono">
        {formatDisplayDate(point.date)}
      </div>
      <div className="text-muted mt-0.5 font-body">{point.slotLabel}</div>
      <div className="mt-2 flex items-center gap-2">
        <span className="text-base font-extrabold text-ink tabular-nums-mono">
          {point.value} mg/dl
        </span>
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${status.bgClass} ${status.textClass} ${status.borderClass}`}
        >
          {status.label}
        </span>
      </div>
    </div>
  );
}

export function TrendChart({ series, periodLabel, onAdd }) {
  const [chartType, setChartType] = useState('area');
  const [windowMode, setWindowMode] = useState('mtd');

  const filteredSeries = useMemo(() => {
    if (!series || series.length === 0) return [];
    if (windowMode === 'mtd') return series;
    const daysBack = windowMode === '7d' ? 7 : 14;
    const uniqueDates = [...new Set(series.map((r) => r.date))].sort();
    const keepDates = new Set(uniqueDates.slice(-daysBack));
    return series.filter((r) => keepDates.has(r.date));
  }, [series, windowMode]);

  if (!series || series.length === 0) {
    return (
      <section className="journal-card">
        <div className="px-5 py-4 border-b border-hairline flex items-baseline justify-between gap-2">
          <h2 className="text-sm font-extrabold text-mybrand-ink">Glucose trend</h2>
          <span className="text-xs text-muted tabular-nums-mono">{periodLabel}</span>
        </div>
        <EmptyState
          icon={Activity}
          title="No readings in this window yet"
          description="Add entries this month to plot your readings against target thresholds."
          actionLabel="Add reading"
          onAction={onAdd}
        />
      </section>
    );
  }

  const values = filteredSeries.map((p) => p.value);
  const minVal = Math.min(...values, 60);
  const maxVal = Math.max(...values, 195);
  const yMin = Math.max(40, Math.floor((minVal - 10) / 10) * 10);
  const yMax = Math.min(600, Math.ceil((maxVal + 15) / 10) * 10);

  const chartData = filteredSeries.map((point, index) => ({
    ...point,
    index,
    shortDate: formatShortDate(point.date),
  }));

  const tickIndices = [];
  const desiredTicks = Math.min(7, chartData.length);
  if (desiredTicks <= 1) {
    tickIndices.push(0);
  } else {
    const step = (chartData.length - 1) / (desiredTicks - 1);
    for (let i = 0; i < desiredTicks; i += 1) {
      const idx = Math.round(i * step);
      if (!tickIndices.includes(idx)) tickIndices.push(idx);
    }
  }

  return (
    <section className="journal-card overflow-hidden flex flex-col justify-between">
      <div className="px-5 py-4 border-b border-hairline flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-extrabold text-mybrand-ink">Glucose trend</h2>
          <p className="text-[11px] text-muted mt-0.5 tabular-nums-mono">{periodLabel}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-0.5 rounded-full bg-[#F3F4F6] text-[11px] font-bold">
            {[
              { id: '7d', label: '7d' },
              { id: '14d', label: '14d' },
              { id: 'mtd', label: 'MTD' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setWindowMode(opt.id)}
                className="relative px-3 py-1 rounded-full transition-colors"
              >
                {windowMode === opt.id && (
                  <motion.span
                    layoutId="trend-window-pill"
                    className="absolute inset-0 rounded-full bg-mybrand shadow-xs"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  />
                )}
                <span className={`relative z-10 ${windowMode === opt.id ? 'text-mybrand-ink' : 'text-muted'}`}>
                  {opt.label}
                </span>
              </button>
            ))}
          </div>

          <div className="inline-flex p-0.5 rounded-full bg-[#F3F4F6] text-[11px] font-bold">
            {[
              { id: 'area', label: 'Area' },
              { id: 'line', label: 'Line' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setChartType(opt.id)}
                className="relative px-3 py-1 rounded-full transition-colors"
              >
                {chartType === opt.id && (
                  <motion.span
                    layoutId="trend-type-pill"
                    className="absolute inset-0 rounded-full bg-white shadow-xs"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  />
                )}
                <span className={`relative z-10 ${chartType === opt.id ? 'text-mybrand-ink' : 'text-muted'}`}>
                  {opt.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-3 sm:px-5 pt-5 pb-3 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 8, right: 14, left: -12, bottom: 4 }}>
            <defs>
              <linearGradient id="glucoseAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8EB927" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#8EB927" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#F3F4F6" vertical={false} />
            <ReferenceArea y1={70} y2={140} fill="#EEF5DF" fillOpacity={0.75} />
            <XAxis
              dataKey="index"
              ticks={tickIndices}
              tickFormatter={(idx) => chartData[idx]?.shortDate || ''}
              axisLine={{ stroke: '#E5E7EB' }}
              tickLine={false}
              tick={{ fill: '#6A7282', fontSize: 11, fontFamily: 'Roboto, sans-serif' }}
              dy={8}
            />
            <YAxis
              domain={[yMin, yMax]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#6A7282', fontSize: 11, fontFamily: 'Roboto, sans-serif' }}
              width={48}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ stroke: '#8EB927', strokeOpacity: 0.45, strokeDasharray: '3 3' }}
            />
            <ReferenceLine y={70} stroke="#C89D00" strokeDasharray="4 4" strokeOpacity={0.65} />
            <ReferenceLine y={140} stroke="#72941F" strokeDasharray="4 4" strokeOpacity={0.65} />
            <ReferenceLine y={180} stroke="#CC463E" strokeDasharray="4 4" strokeOpacity={0.65} />
            {chartType === 'area' ? (
              <Area
                type="monotone"
                dataKey="value"
                stroke="#72941F"
                strokeWidth={2.2}
                fill="url(#glucoseAreaGrad)"
                dot={<CustomDot />}
                activeDot={{ r: 5.5, fill: '#8EB927', stroke: '#2B380C', strokeWidth: 2 }}
                isAnimationActive={true}
                animationDuration={500}
              />
            ) : (
              <Line
                type="monotone"
                dataKey="value"
                stroke="#72941F"
                strokeWidth={2.2}
                dot={<CustomDot />}
                activeDot={{ r: 5.5, fill: '#8EB927', stroke: '#2B380C', strokeWidth: 2 }}
                isAnimationActive={true}
                animationDuration={500}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="px-5 py-3 border-t border-hairline bg-[#FAFAFA] flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-muted font-medium">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-2 rounded-sm bg-mybrand-soft border border-mybrand-tint" />
          <span>70–140 fasting zone</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 border-t-2 border-dashed border-myhoney" />
          <span className="tabular-nums-mono">70 low</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 border-t-2 border-dashed border-mybrand-dark" />
          <span className="tabular-nums-mono">140 fasting</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 border-t-2 border-dashed border-myhypo" />
          <span className="tabular-nums-mono">180 post-meal</span>
        </span>
      </div>
    </section>
  );
}
