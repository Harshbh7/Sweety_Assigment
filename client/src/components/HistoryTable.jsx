import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Filter, Pencil, Trash2 } from 'lucide-react';
import { classifyGlucose, SLOTS } from '../lib/glucose';
import { StatusBadge } from './StatusBadge';
import { formatDisplayDate } from '../lib/dates';

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'normal', label: 'In range' },
  { key: 'elevated', label: 'Above target' },
  { key: 'low', label: 'Low' },
  { key: 'high', label: 'High' },
];

export function HistoryTable({
  items,
  pagination,
  loading,
  onPageChange,
  onEdit,
  onDelete,
  onSelectDate,
}) {
  const [confirmId, setConfirmId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [slotFilter, setSlotFilter] = useState('all');

  const visibleItems = useMemo(() => {
    return (items || []).filter((r) => {
      if (slotFilter !== 'all' && r.slot !== slotFilter) return false;
      if (statusFilter !== 'all' && classifyGlucose(r.value, r.slot).key !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [items, statusFilter, slotFilter]);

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
    <section className="journal-card overflow-hidden">
      <div className="px-5 py-4 border-b border-hairline flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-extrabold text-mybrand-ink">All readings</h2>
          <p className="text-xs text-muted mt-0.5 tabular-nums-mono">
            {pagination.total} entries · page {pagination.page} of {pagination.totalPages}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 bg-[#F3F4F6] p-1 rounded-full">
            {STATUS_FILTERS.map((f) => {
              const active = statusFilter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setStatusFilter(f.key)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors ${
                    active
                      ? 'bg-mybrand text-mybrand-ink shadow-xs'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="relative inline-flex items-center">
            <Filter className="w-3.5 h-3.5 text-muted absolute left-2.5 pointer-events-none" />
            <select
              aria-label="Filter by time slot"
              value={slotFilter}
              onChange={(e) => setSlotFilter(e.target.value)}
              className="h-8 pl-8 pr-3 rounded-lg border border-hairline bg-surface text-xs text-ink focus:border-teal-brand"
            >
              <option value="all">All slots</option>
              {SLOTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-muted">Loading history…</div>
      ) : visibleItems.length === 0 ? (
        <div className="py-12 text-center text-xs text-muted">
          {items.length === 0
            ? 'Your reading history will appear here once you log an entry.'
            : 'No entries on this page match the selected filters.'}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-hairline bg-paper/60 text-xs font-medium text-muted">
                <th className="py-2.5 px-5 font-medium">Date</th>
                <th className="py-2.5 px-4 font-medium">Time slot</th>
                <th className="py-2.5 px-4 font-medium text-right">Reading</th>
                <th className="py-2.5 px-4 font-medium">Status</th>
                <th className="py-2.5 px-5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {visibleItems.map((reading) => {
                const isConfirming = confirmId === reading.id;
                const isDeleting = deletingId === reading.id;

                return (
                  <tr
                    key={reading.id}
                    className="hover:bg-mybrand-soft/45 transition-colors"
                  >
                    <td className="py-3 px-5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectDate(reading.date)}
                        className="text-xs font-medium text-ink hover:text-teal-brand tabular-nums-mono transition-colors"
                      >
                        {formatDisplayDate(reading.date)}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-xs text-ink whitespace-nowrap">
                      {reading.slotLabel}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <span className="text-xs font-semibold text-ink tabular-nums-mono">
                        {reading.value}
                      </span>
                      <span className="ml-1 text-[11px] text-muted">mg/dl</span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusBadge value={reading.value} slot={reading.slot} />
                    </td>
                    <td className="py-3 px-5 text-right whitespace-nowrap">
                      {isConfirming ? (
                        <div className="inline-flex items-center gap-2 text-xs">
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => handleConfirmDelete(reading.id)}
                            className="px-2 py-0.5 rounded font-medium bg-[#FFF1F2] text-[#BE123C] border border-[#FECDD3] disabled:opacity-50"
                          >
                            {isDeleting ? '…' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => setConfirmId(null)}
                            className="px-1.5 py-0.5 rounded text-muted hover:text-ink"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEdit(reading)}
                            aria-label={`Edit ${reading.slotLabel} on ${reading.date}`}
                            className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-surface border border-transparent hover:border-hairline transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmId(reading.id)}
                            aria-label={`Delete ${reading.slotLabel} on ${reading.date}`}
                            className="p-1.5 rounded-md text-muted hover:text-[#BE123C] hover:bg-[#FFF1F2] transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {items.length > 0 && (
        <div className="px-5 py-3 border-t border-hairline bg-paper/40 flex items-center justify-between gap-4 text-xs text-muted">
          <span className="tabular-nums-mono">
            Showing {visibleItems.length} of {items.length} on page {pagination.page}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => onPageChange(pagination.page - 1)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-hairline bg-surface text-ink hover:bg-paper disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => onPageChange(pagination.page + 1)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-hairline bg-surface text-ink hover:bg-paper disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
