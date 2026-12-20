import { useState } from 'react';
import { motion } from 'framer-motion';
import { Coffee, Moon, Pencil, Plus, Sun, Sunrise, Trash2 } from 'lucide-react';
import { classifyGlucose, SLOTS } from '../lib/glucose';
import { StatusBadge } from './StatusBadge';

const SLOT_ICONS = {
  morning_fasting: { Icon: Sunrise, badge: 'bg-myhoney-soft text-[#8A6C00]' },
  after_breakfast: { Icon: Coffee, badge: 'bg-mycarrot-soft text-[#A04906]' },
  after_lunch: { Icon: Sun, badge: 'bg-mybrand-soft text-mybrand-shade' },
  after_dinner: { Icon: Moon, badge: 'bg-mybolus-soft text-[#146D77]' },
};

const SLOT_TARGETS = {
  morning_fasting: { label: '70–140', upper: 140 },
  after_breakfast: { label: '70–180', upper: 180 },
  after_lunch: { label: '70–180', upper: 180 },
  after_dinner: { label: '70–180', upper: 180 },
};

function meterPercent(value) {
  const clamped = Math.max(40, Math.min(240, value));
  return ((clamped - 40) / 200) * 100;
}

export function SlotCardsGrid({ readings, onAddSlot, onEdit, onDelete }) {
  const [confirmId, setConfirmId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const bySlot = Object.fromEntries((readings || []).map((r) => [r.slot, r]));

  async function handleConfirmDelete(id) {
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
      setConfirmId(null);
    }
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {SLOTS.map((slot, idx) => {
        const { Icon, badge } = SLOT_ICONS[slot.value];
        const reading = bySlot[slot.value];
        const target = SLOT_TARGETS[slot.value];
        const targetLeft = meterPercent(70);
        const targetWidth = meterPercent(target.upper) - targetLeft;
        const markerLeft = reading ? meterPercent(reading.value) : 0;
        const status = reading ? classifyGlucose(reading.value, reading.slot) : null;

        const markerColor =
          status?.key === 'high' || status?.key === 'low'
            ? 'bg-myhypo'
            : status?.key === 'elevated'
            ? 'bg-mycarrot'
            : 'bg-mybrand';

        return (
          <motion.div
            key={slot.value}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.04 }}
            className={`rounded-2xl border p-4 flex flex-col justify-between min-h-[186px] journal-card-interactive ${
              reading
                ? 'bg-white border-hairline shadow-card'
                : 'bg-[#F9FAFB] border-dashed border-hairline-strong'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${badge}`}>
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-ink truncate">{slot.label}</div>
                    <div className="text-[11px] text-muted tabular-nums-mono">
                      Goal {target.label}
                    </div>
                  </div>
                </div>
                {reading && <StatusBadge value={reading.value} slot={reading.slot} />}
              </div>

              {reading ? (
                <div className="mt-4">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[30px] font-extrabold tracking-tight text-ink leading-none tabular-nums-mono">
                      {reading.value}
                    </span>
                    <span className="text-xs text-muted font-body">mg/dl</span>
                  </div>

                  <div className="mt-4 relative h-2.5 rounded-full bg-[#F1F1F1]">
                    <div
                      className="absolute top-0 bottom-0 rounded-full bg-mybrand-tint"
                      style={{ left: `${targetLeft}%`, width: `${targetWidth}%` }}
                    />
                    <motion.span
                      className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-2 border-white shadow-sm ${markerColor}`}
                      initial={{ left: `${targetLeft}%` }}
                      animate={{ left: `${markerLeft}%` }}
                      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[10px] text-muted tabular-nums-mono">
                    <span>40</span>
                    <span>{target.upper}</span>
                    <span>240+</span>
                  </div>
                </div>
              ) : (
                <p className="mt-6 text-xs text-muted font-body">
                  No reading logged yet for this meal slot.
                </p>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-hairline flex items-center justify-between gap-2">
              {reading ? (
                confirmId === reading.id ? (
                  <div className="flex items-center justify-between w-full text-xs">
                    <span className="text-muted">Delete?</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={deletingId === reading.id}
                        onClick={() => handleConfirmDelete(reading.id)}
                        className="px-2.5 py-0.5 rounded-full font-bold bg-myhypo-soft text-[#B3362F] disabled:opacity-50"
                      >
                        {deletingId === reading.id ? '…' : 'Yes'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmId(null)}
                        className="text-muted hover:text-ink font-medium"
                      >
                        No
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onEdit(reading)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F3F4F6] text-xs font-bold text-ink hover:bg-mybrand-soft hover:text-mybrand-ink transition-colors"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmId(reading.id)}
                      aria-label={`Delete ${reading.slotLabel} reading`}
                      className="p-1.5 rounded-full text-muted hover:text-[#B3362F] hover:bg-myhypo-soft transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )
              ) : (
                <button
                  type="button"
                  onClick={() => onAddSlot(slot.value)}
                  className="w-full py-2 rounded-full bg-mybrand-soft text-mybrand-ink text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-mybrand hover:text-mybrand-ink transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Log {slot.shortLabel.toLowerCase()}</span>
                </button>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
