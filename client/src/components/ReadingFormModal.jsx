import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Coffee, Moon, Sun, Sunrise, X } from 'lucide-react';
import { SLOTS } from '../lib/glucose';
import { getTodayISO } from '../lib/dates';
import { validateReadingInput } from '../lib/validation';
import { api } from '../lib/api';
import { StatusBadge } from './StatusBadge';

const SLOT_ICONS = {
  morning_fasting: Sunrise,
  after_breakfast: Coffee,
  after_lunch: Sun,
  after_dinner: Moon,
};

function pickDefaultSlot(existingForDate) {
  const taken = new Set((existingForDate || []).map((r) => r.slot));
  const open = SLOTS.find((s) => !taken.has(s.value));
  return open ? open.value : SLOTS[0].value;
}

export function ReadingFormModal({
  isOpen,
  initialDate,
  initialSlot = null,
  editingReading,
  dailyReadings,
  onClose,
  onSaved,
}) {
  const todayISO = getTodayISO();
  const isEditing = Boolean(editingReading);

  const [date, setDate] = useState(initialDate || todayISO);
  const [slot, setSlot] = useState(SLOTS[0].value);
  const [value, setValue] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (editingReading) {
      setDate(editingReading.date);
      setSlot(editingReading.slot);
      setValue(String(editingReading.value));
    } else {
      const targetDate = initialDate || todayISO;
      setDate(targetDate);
      const forDate = (dailyReadings || []).filter((r) => r.date === targetDate);
      setSlot(initialSlot || pickDefaultSlot(forDate));
      setValue('');
    }
  }, [isOpen, editingReading, initialDate, initialSlot, dailyReadings, todayISO]);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const existingForSelectedDate = (dailyReadings || []).filter(
    (r) => r.date === date && r.id !== editingReading?.id
  );
  const takenSlots = new Set(existingForSelectedDate.map((r) => r.slot));

  const numericPreview = Number(String(value).trim());
  const showPreview =
    String(value).trim() !== '' &&
    Number.isInteger(numericPreview) &&
    numericPreview >= 40 &&
    numericPreview <= 600;

  async function handleSubmit(e) {
    e.preventDefault();

    const validation = validateReadingInput(
      { date, slot, value },
      {
        existingReadingsForDate: dailyReadings || [],
        editingId: editingReading?.id || null,
        todayISO,
      }
    );

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const payload = validation.data;
      const result = isEditing
        ? await api.updateReading(editingReading.id, payload)
        : await api.createReading(payload);
      onSaved(result.data, isEditing ? 'updated' : 'created');
      onClose();
    } catch (err) {
      const serverErrors = { ...(err.errors || {}) };
      if (!serverErrors.date && !serverErrors.slot && !serverErrors.value && !serverErrors.form) {
        serverErrors.form = err.message || 'Could not save reading.';
      }
      setErrors(serverErrors);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="reading-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reading-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            key="reading-modal-panel"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="w-full max-w-md bg-white border border-hairline rounded-3xl shadow-lift overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-hairline flex items-center justify-between bg-mybrand-soft/60">
              <div>
                <h2 id="reading-modal-title" className="text-base font-extrabold text-mybrand-ink">
                  {isEditing ? 'Edit glucose reading' : 'Add glucose reading'}
                </h2>
                <p className="text-[11px] text-mybrand-ink/70 mt-0.5 font-body">
                  One reading per slot, up to 4 readings per day.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface border border-transparent hover:border-hairline transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="p-5 space-y-4">
              {errors.form && (
                <div
                  role="alert"
                  className="px-3.5 py-2.5 rounded-lg border border-[#FECDD3] bg-[#FFF1F2] text-xs font-medium text-[#BE123C]"
                >
                  {errors.form}
                </div>
              )}

              <div>
                <label htmlFor="reading-date" className="block text-xs font-medium text-ink mb-1.5">
                  Date
                </label>
                <input
                  id="reading-date"
                  type="date"
                  max={todayISO}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    if (errors.date || errors.slot || errors.form) {
                      setErrors((prev) => ({ ...prev, date: undefined, slot: undefined, form: undefined }));
                    }
                  }}
                  className={`w-full h-10 px-3 rounded-lg border bg-surface text-sm text-ink tabular-nums-mono ${
                    errors.date ? 'border-[#BE123C]' : 'border-hairline focus:border-teal-brand'
                  }`}
                />
                {errors.date && (
                  <p className="mt-1.5 text-xs text-[#BE123C]" role="alert">
                    {errors.date}
                  </p>
                )}
              </div>

              <div>
                <span className="block text-xs font-medium text-ink mb-1.5">
                  Time slot
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {SLOTS.map((s) => {
                    const Icon = SLOT_ICONS[s.value];
                    const selected = slot === s.value;
                    const alreadyTaken = takenSlots.has(s.value);
                    return (
                      <button
                        key={s.value}
                        type="button"
                        onClick={() => {
                          setSlot(s.value);
                          if (errors.slot || errors.form) {
                            setErrors((prev) => ({ ...prev, slot: undefined, form: undefined }));
                          }
                        }}
                        className={`p-3 rounded-2xl border text-left transition-all ${
                          selected
                            ? 'border-mybrand bg-mybrand-soft text-mybrand-ink shadow-xs'
                            : 'border-hairline bg-white text-ink hover:border-mybrand-tint hover:bg-[#F9FAFB]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          {alreadyTaken && (
                            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-paper border border-hairline text-muted">
                              logged
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 text-xs font-medium leading-tight">
                          {s.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {errors.slot && (
                  <p className="mt-1.5 text-xs text-[#BE123C]" role="alert">
                    {errors.slot}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="reading-value" className="block text-xs font-medium text-ink">
                    Glucose value
                  </label>
                  {showPreview && <StatusBadge value={numericPreview} slot={slot} />}
                </div>
                <div className="relative">
                  <input
                    id="reading-value"
                    type="text"
                    inputMode="numeric"
                    placeholder="e.g. 112"
                    value={value}
                    autoFocus
                    onChange={(e) => {
                      setValue(e.target.value);
                      if (errors.value || errors.form) {
                        setErrors((prev) => ({ ...prev, value: undefined, form: undefined }));
                      }
                    }}
                    className={`w-full h-11 pl-3.5 pr-16 rounded-lg border bg-surface text-base font-medium text-ink tabular-nums-mono placeholder:font-sans placeholder:font-normal placeholder:text-sm placeholder:text-muted/70 ${
                      errors.value ? 'border-[#BE123C]' : 'border-hairline focus:border-teal-brand'
                    }`}
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-muted pointer-events-none">
                    mg/dl
                  </span>
                </div>
                {errors.value ? (
                  <p className="mt-1.5 text-xs text-[#BE123C]" role="alert">
                    {errors.value}
                  </p>
                ) : (
                  <p className="mt-1.5 text-[11px] text-muted">
                    Enter a whole number between 40 and 600 mg/dl.
                  </p>
                )}
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-hairline">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-2 rounded-lg text-xs font-medium text-muted hover:text-ink hover:bg-paper transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-mysugr px-5 py-2.5 text-xs disabled:opacity-60 shadow-xs"
                >
                  {submitting ? 'Saving…' : isEditing ? 'Save changes' : 'Save reading'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
