import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Plus,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { classifyGlucose, SLOTS } from '../lib/glucose';
import { AnimatedNumber } from './AnimatedNumber';

function computeInsights(reports, selectedDate) {
  const dailyReadings = reports?.daily?.readings || [];
  const mtdSeries = reports?.monthToDate?.series || [];
  const mtdAvg = reports?.monthToDate?.stats?.average ?? null;
  const prevAvg = reports?.monthly?.stats?.average ?? null;

  const counts = { normal: 0, low: 0, elevated: 0, high: 0 };
  const slotTotals = {
    morning_fasting: { sum: 0, count: 0 },
    after_breakfast: { sum: 0, count: 0 },
    after_lunch: { sum: 0, count: 0 },
    after_dinner: { sum: 0, count: 0 },
  };
  const loggedDays = new Set();

  for (const r of mtdSeries) {
    const status = classifyGlucose(r.value, r.slot);
    counts[status.key] = (counts[status.key] || 0) + 1;
    if (slotTotals[r.slot]) {
      slotTotals[r.slot].sum += r.value;
      slotTotals[r.slot].count += 1;
    }
    loggedDays.add(r.date);
  }

  const totalMtd = mtdSeries.length;
  const timeInRangePct = totalMtd > 0 ? Math.round((counts.normal / totalMtd) * 100) : null;
  const estHba1c = mtdAvg !== null ? Math.round(((mtdAvg + 46.7) / 28.7) * 10) / 10 : null;
  const deltaAvg =
    mtdAvg !== null && prevAvg !== null ? Math.round((mtdAvg - prevAvg) * 10) / 10 : null;

  const elapsedDays = selectedDate ? Number(selectedDate.split('-')[2]) : 1;
  const consistencyPct =
    elapsedDays > 0 ? Math.min(100, Math.round((loggedDays.size / elapsedDays) * 100)) : 0;

  const takenSlots = new Set(dailyReadings.map((r) => r.slot));
  const missingSlot = SLOTS.find((s) => !takenSlots.has(s.value)) || null;

  const slotAverages = SLOTS.map((s) => ({
    ...s,
    avg:
      slotTotals[s.value].count > 0
        ? Math.round(slotTotals[s.value].sum / slotTotals[s.value].count)
        : null,
  }));

  return {
    counts,
    totalMtd,
    timeInRangePct,
    estHba1c,
    mtdAvg,
    prevAvg,
    deltaAvg,
    dailyCount: dailyReadings.length,
    missingSlot,
    slotAverages,
    loggedDaysCount: loggedDays.size,
    elapsedDays,
    consistencyPct,
  };
}

function RadialRing({ percent }) {
  const safe = percent === null ? 0 : Math.max(0, Math.min(100, percent));
  const radius = 25;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (safe / 100) * circumference;

  return (
    <svg width="68" height="68" viewBox="0 0 68 68" className="shrink-0 -rotate-90">
      <circle cx="34" cy="34" r={radius} fill="none" stroke="#DDEABE" strokeWidth="7" />
      <motion.circle
        cx="34"
        cy="34"
        r={radius}
        fill="none"
        stroke={safe >= 70 ? '#8EB927' : safe >= 50 ? '#E86A0F' : '#CC463E'}
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

export function InsightsCarousel({ reports, selectedDate, onAddReading }) {
  const autoplayPlugin = useRef(
    Autoplay({ delay: 4400, stopOnInteraction: false, stopOnMouseEnter: true })
  );

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: 'start', slidesToScroll: 1 },
    [autoplayPlugin.current]
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState([]);
  const [isPlaying, setIsPlaying] = useState(true);

  const insights = useMemo(
    () => computeInsights(reports, selectedDate),
    [reports, selectedDate]
  );

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    setScrollSnaps(emblaApi.scrollSnapList());
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', () => {
      setScrollSnaps(emblaApi.scrollSnapList());
      onSelect();
    });
  }, [emblaApi, onSelect]);

  function toggleAutoplay() {
    const auto = autoplayPlugin.current;
    if (!auto) return;
    if (isPlaying) {
      auto.stop();
      setIsPlaying(false);
    } else {
      auto.play();
      setIsPlaying(true);
    }
  }

  const slides = [
    {
      id: 'tir',
      content: (
        <div className="bg-mybrand-soft border border-mybrand-tint rounded-2xl journal-card-interactive p-5 h-full flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-mybrand-shade">Time in range</div>
              <div className="mt-2.5 text-[34px] font-extrabold tracking-tight text-mybrand-ink leading-none tabular-nums-mono">
                <AnimatedNumber value={insights.timeInRangePct} suffix="%" />
              </div>
              <p className="mt-2 text-xs text-mybrand-ink/75 font-body">
                {insights.counts.normal} of {insights.totalMtd} readings in target
              </p>
            </div>
            <RadialRing percent={insights.timeInRangePct} />
          </div>
          <div className="mt-5 pt-3 border-t border-mybrand-tint flex items-center justify-between text-[11px]">
            <span className="text-mybrand-ink/70 font-medium">Target goal</span>
            <span className="font-bold text-mybrand-shade tabular-nums-mono">70%+</span>
          </div>
        </div>
      ),
    },
    {
      id: 'daily-checklist',
      content: (
        <div className="bg-mybolus-soft border border-[#CBECEF] rounded-2xl journal-card-interactive p-5 h-full flex flex-col justify-between">
          <div>
            <div className="flex items-baseline justify-between">
              <div className="text-xs font-bold text-[#146D77]">Daily slots</div>
              <span className="text-xs font-extrabold text-[#0A383D] tabular-nums-mono">
                {insights.dailyCount} / 4
              </span>
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2">
              {SLOTS.map((slot) => {
                const done = (reports?.daily?.readings || []).some((r) => r.slot === slot.value);
                return (
                  <div key={slot.value} className="space-y-1.5">
                    <div
                      className={`h-2 rounded-full transition-colors ${
                        done ? 'bg-mybolus' : 'bg-white border border-[#CBECEF]'
                      }`}
                    />
                    <div
                      className={`text-[10px] truncate ${
                        done ? 'text-[#0A383D] font-bold' : 'text-[#146D77]/70'
                      }`}
                    >
                      {slot.shortLabel}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-[#CBECEF] flex items-center justify-between gap-2 text-[11px]">
            <span className="text-[#0A383D]/75 truncate">
              {insights.missingSlot ? `Next: ${insights.missingSlot.label}` : 'All 4 slots done'}
            </span>
            {insights.missingSlot && (
              <button
                type="button"
                onClick={onAddReading}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-[#146D77] font-bold border border-[#CBECEF] hover:bg-mybolus hover:text-white transition-colors shrink-0"
              >
                <Plus className="w-3 h-3" />
                Log
              </button>
            )}
          </div>
        </div>
      ),
    },
    {
      id: 'mtd-delta',
      content: (
        <div className="bg-white border border-hairline rounded-2xl journal-card-interactive p-5 h-full flex flex-col justify-between shadow-card">
          <div>
            <div className="text-xs font-bold text-muted">Month vs prior average</div>
            <div className="mt-2.5 flex items-baseline gap-1.5">
              <span className="text-[34px] font-extrabold tracking-tight text-ink leading-none tabular-nums-mono">
                <AnimatedNumber value={insights.mtdAvg} decimals={1} />
              </span>
              <span className="text-xs text-muted font-body">mg/dl</span>
            </div>

            <div className="mt-2.5">
              {insights.deltaAvg !== null ? (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    insights.deltaAvg <= 0
                      ? 'bg-mybrand-soft text-mybrand-shade'
                      : 'bg-mycarrot-soft text-[#A04906]'
                  }`}
                >
                  {insights.deltaAvg <= 0 ? (
                    <TrendingDown className="w-3.5 h-3.5" />
                  ) : (
                    <TrendingUp className="w-3.5 h-3.5" />
                  )}
                  <span className="tabular-nums-mono">
                    {insights.deltaAvg > 0 ? '+' : ''}
                    {insights.deltaAvg.toFixed(1)} mg/dl
                  </span>
                </span>
              ) : (
                <span className="text-xs text-muted">Need prior month data</span>
              )}
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-hairline flex items-center justify-between text-[11px]">
            <span className="text-muted">Previous month</span>
            <span className="font-bold text-ink tabular-nums-mono">
              {insights.prevAvg !== null ? `${insights.prevAvg.toFixed(1)} mg/dl` : '—'}
            </span>
          </div>
        </div>
      ),
    },
    {
      id: 'hba1c',
      content: (
        <div className="bg-myhoney-soft border border-[#F2E09C] rounded-2xl journal-card-interactive p-5 h-full flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold text-[#8A6C00]">Estimated HbA1c</div>
            <div className="mt-2.5 text-[34px] font-extrabold tracking-tight text-[#4D3D00] leading-none tabular-nums-mono">
              <AnimatedNumber value={insights.estHba1c} decimals={1} suffix="%" />
            </div>
            <p className="mt-2 text-xs text-[#6B5400] font-body">
              Estimated from your month-to-date mean
            </p>
          </div>
          <div className="mt-5 pt-3 border-t border-[#F2E09C] flex items-center justify-between text-[11px]">
            <span className="text-[#6B5400]">eAG formula</span>
            <span className="font-bold text-[#4D3D00] tabular-nums-mono">Indicative</span>
          </div>
        </div>
      ),
    },
    {
      id: 'slot-bars',
      content: (
        <div className="bg-mybasal-soft border border-[#C6E8E2] rounded-2xl journal-card-interactive p-5 h-full flex flex-col justify-between">
          <div className="text-xs font-bold text-[#0A5952]">Slot averages (MTD)</div>

          <div className="mt-3 space-y-2.5">
            {insights.slotAverages.map((slot) => {
              const pct = slot.avg ? Math.min(100, Math.round((slot.avg / 220) * 100)) : 0;
              const status = slot.avg ? classifyGlucose(slot.avg, slot.value) : null;
              const barColor =
                status?.key === 'high'
                  ? 'bg-myhypo'
                  : status?.key === 'low' || status?.key === 'elevated'
                  ? 'bg-mycarrot'
                  : 'bg-mybrand';

              return (
                <div
                  key={slot.value}
                  className="grid grid-cols-[62px_1fr_34px] items-center gap-2.5 text-[11px]"
                >
                  <span className="text-[#0A5952] font-medium truncate">{slot.shortLabel}</span>
                  <div className="h-2 rounded-full bg-white overflow-hidden border border-[#C6E8E2]">
                    <motion.div
                      className={`h-full rounded-full ${barColor}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                  <span className="text-right tabular-nums-mono text-ink font-bold">
                    {slot.avg ?? '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ),
    },
    {
      id: 'consistency',
      content: (
        <div className="bg-mycarrot-soft border border-[#F8D0AA] rounded-2xl journal-card-interactive p-5 h-full flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold text-[#A04906]">Logging consistency</div>
            <div className="mt-2.5 text-[34px] font-extrabold tracking-tight text-[#592702] leading-none tabular-nums-mono">
              <AnimatedNumber value={insights.consistencyPct} suffix="%" />
            </div>
            <p className="mt-2 text-xs text-[#7D3A06] font-body">
              {insights.loggedDaysCount} of {insights.elapsedDays} days logged this month
            </p>
          </div>
          <div className="mt-5 pt-3 border-t border-[#F8D0AA]">
            <div className="h-2 rounded-full bg-white overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-mycarrot"
                initial={{ width: 0 }}
                animate={{ width: `${insights.consistencyPct}%` }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <section aria-label="Glucose highlights" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-mybrand-ink">Your highlights</h2>
          <p className="text-xs text-muted font-body">Swipe to browse live glucose summaries</p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleAutoplay}
            aria-label={isPlaying ? 'Pause carousel' : 'Play carousel'}
            className="w-9 h-9 rounded-full border border-hairline bg-white text-muted hover:text-mybrand-ink hover:border-mybrand flex items-center justify-center transition-colors shadow-xs"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => emblaApi?.scrollPrev()}
            aria-label="Previous highlight"
            className="w-9 h-9 rounded-full border border-hairline bg-white text-mybrand-ink hover:bg-mybrand hover:text-mybrand-ink hover:border-mybrand flex items-center justify-center transition-colors shadow-xs"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => emblaApi?.scrollNext()}
            aria-label="Next highlight"
            className="w-9 h-9 rounded-full border border-hairline bg-white text-mybrand-ink hover:bg-mybrand hover:text-mybrand-ink hover:border-mybrand flex items-center justify-center transition-colors shadow-xs"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="overflow-hidden -mx-1.5 px-1.5 py-1.5" ref={emblaRef}>
        <div className="flex -ml-4">
          {slides.map((slide) => (
            <div
              key={slide.id}
              className="pl-4 flex-[0_0_88%] sm:flex-[0_0_50%] lg:flex-[0_0_33.333%] min-w-0"
            >
              {slide.content}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-center gap-1.5 pt-0.5">
        {scrollSnaps.map((_, idx) => {
          const active = idx === selectedIndex;
          return (
            <button
              key={idx}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => emblaApi?.scrollTo(idx)}
              className={`h-2 rounded-full transition-all duration-300 ${
                active ? 'w-6 bg-mybrand' : 'w-2 bg-hairline-strong hover:bg-mybrand/60'
              }`}
            />
          );
        })}
      </div>
    </section>
  );
}
