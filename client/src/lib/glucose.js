export const SLOTS = [
  { value: 'morning_fasting', label: 'Morning (fasting)', shortLabel: 'Fasting' },
  { value: 'after_breakfast', label: 'After breakfast', shortLabel: 'Breakfast' },
  { value: 'after_lunch', label: 'After lunch', shortLabel: 'Lunch' },
  { value: 'after_dinner', label: 'After dinner', shortLabel: 'Dinner' },
];

export const SLOT_LABEL_MAP = Object.fromEntries(SLOTS.map((s) => [s.value, s.label]));
export const SLOT_SHORT_MAP = Object.fromEntries(SLOTS.map((s) => [s.value, s.shortLabel]));

export function classifyGlucose(value, slot) {
  const num = Number(value);
  if (num < 70) {
    return {
      key: 'low',
      label: 'Low',
      textClass: 'text-[#B3362F]',
      bgClass: 'bg-[#FFE6E4]',
      borderClass: 'border-[#F7BDBA]',
    };
  }
  if (num > 180) {
    return {
      key: 'high',
      label: 'High',
      textClass: 'text-[#B3362F]',
      bgClass: 'bg-[#FFE6E4]',
      borderClass: 'border-[#F7BDBA]',
    };
  }
  if (slot === 'morning_fasting' && num > 140) {
    return {
      key: 'elevated',
      label: 'Above target',
      textClass: 'text-[#A04906]',
      bgClass: 'bg-[#FFEDDD]',
      borderClass: 'border-[#F8D0AA]',
    };
  }
  return {
    key: 'normal',
    label: 'In range',
    textClass: 'text-[#4F6914]',
    bgClass: 'bg-[#EEF5DF]',
    borderClass: 'border-[#DDEABE]',
  };
}

export function formatAverage(avg) {
  if (avg === null || avg === undefined || Number.isNaN(Number(avg))) return '—';
  return Number(avg).toFixed(1);
}

export function formatValue(val) {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return '—';
  return String(Math.round(Number(val)));
}
