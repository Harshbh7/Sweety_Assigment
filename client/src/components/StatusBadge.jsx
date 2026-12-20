import { classifyGlucose } from '../lib/glucose';

export function StatusBadge({ value, slot }) {
  const status = classifyGlucose(value, slot);

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${status.bgClass} ${status.textClass} ${status.borderClass}`}
    >
      {status.label}
    </span>
  );
}
