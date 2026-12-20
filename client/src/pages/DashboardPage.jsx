import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import {
  formatDisplayDate,
  getTodayISO,
  isFutureDate,
  shiftDateISO,
} from '../lib/dates';
import { TopBar } from '../components/TopBar';
import { InsightsCarousel } from '../components/InsightsCarousel';
import { SlotCardsGrid } from '../components/SlotCardsGrid';
import { KpiCardBox } from '../components/KpiCardBox';
import { DistributionBar } from '../components/DistributionBar';
import { TrendChart } from '../components/TrendChart';
import { HistoryTable } from '../components/HistoryTable';
import { ReadingFormModal } from '../components/ReadingFormModal';

export function DashboardPage() {
  const { user, logout } = useAuth();
  const todayISO = getTodayISO();

  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [dateError, setDateError] = useState('');
  const [reports, setReports] = useState(null);
  const [reportsLoading, setReportsLoading] = useState(true);
  const [reportsError, setReportsError] = useState('');

  const [history, setHistory] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [historyLoading, setHistoryLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [defaultSlot, setDefaultSlot] = useState(null);
  const [notice, setNotice] = useState('');

  const loadReports = useCallback(async (dateISO) => {
    setReportsLoading(true);
    setReportsError('');
    try {
      const data = await api.getReports(dateISO);
      setReports(data);
    } catch (err) {
      setReportsError(err.message || 'Unable to load reports.');
    } finally {
      setReportsLoading(false);
    }
  }, []);

  const loadHistory = useCallback(async (page = 1) => {
    setHistoryLoading(true);
    try {
      const res = await api.listReadings({ page, limit: 20 });
      setHistory(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 20, total: 0, totalPages: 1 });
    } catch (err) {
      setReportsError(err.message || 'Unable to load reading history.');
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports(selectedDate);
  }, [selectedDate, loadReports]);

  useEffect(() => {
    loadHistory(1);
  }, [loadHistory]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function handleDateChange(nextISO) {
    if (!nextISO) return;
    if (isFutureDate(nextISO, todayISO)) {
      setDateError('Date cannot be in the future.');
      return;
    }
    setDateError('');
    setSelectedDate(nextISO);
  }

  function handleOpenAdd(slot = null) {
    setEditingReading(null);
    setDefaultSlot(slot);
    setModalOpen(true);
  }

  function handleOpenEdit(reading) {
    setEditingReading(reading);
    setDefaultSlot(null);
    setModalOpen(true);
  }

  async function handleSaved(reading, action) {
    setNotice(action === 'updated' ? 'Reading updated.' : 'Reading saved.');
    if (reading.date !== selectedDate && !isFutureDate(reading.date, todayISO)) {
      setSelectedDate(reading.date);
    } else {
      await loadReports(selectedDate);
    }
    await loadHistory(pagination.page);
  }

  async function handleDelete(id) {
    try {
      await api.deleteReading(id);
      setNotice('Reading deleted.');
      await Promise.all([loadReports(selectedDate), loadHistory(pagination.page)]);
    } catch (err) {
      setReportsError(err.message || 'Could not delete reading.');
    }
  }

  const dailyReadings = reports?.daily?.readings || [];
  const mtdSeries = reports?.monthToDate?.series || [];
  const nextDisabled = selectedDate >= todayISO;

  const mtdDelta = useMemo(() => {
    const m = reports?.monthToDate?.stats?.average;
    const p = reports?.monthly?.stats?.average;
    if (m === null || m === undefined || p === null || p === undefined) return null;
    return Math.round((m - p) * 10) / 10;
  }, [reports]);

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <TopBar user={user} onLogout={logout} />

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        <section className="rounded-3xl bg-mybrand-soft border border-mybrand-tint p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="hidden sm:block w-20 h-20 rounded-2xl overflow-hidden border-2 border-white shadow-card shrink-0 bg-mybrand-soft">
              <img
                src="/images/character-green.jpg"
                alt="Friendly Sweety buddy"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div>
              <span className="inline-flex items-center px-3 py-0.5 rounded-full bg-white text-mybrand-shade text-xs font-bold tabular-nums-mono shadow-xs">
                {reports?.daily?.label || formatDisplayDate(selectedDate)}
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-mybrand-ink mt-2">
                Your glucose dashboard
              </h1>
              <p className="text-sm text-mybrand-ink/75 font-body mt-1">
                Log your four daily readings and keep every month’s progress easy to read.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="inline-flex items-center bg-white border border-mybrand-tint rounded-full h-11 shadow-xs">
              <button
                type="button"
                aria-label="Previous day"
                onClick={() => handleDateChange(shiftDateISO(selectedDate, -1))}
                className="px-3 h-full text-mybrand-ink/70 hover:text-mybrand-ink transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <input
                type="date"
                aria-label="Report date"
                max={todayISO}
                value={selectedDate}
                onChange={(e) => handleDateChange(e.target.value)}
                className="px-2 h-full bg-transparent text-xs font-bold text-mybrand-ink tabular-nums-mono focus:outline-none"
              />
              <button
                type="button"
                aria-label="Next day"
                disabled={nextDisabled}
                onClick={() => handleDateChange(shiftDateISO(selectedDate, 1))}
                className="px-3 h-full text-mybrand-ink/70 hover:text-mybrand-ink disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {selectedDate !== todayISO && (
              <button
                type="button"
                onClick={() => handleDateChange(todayISO)}
                className="h-11 px-4 rounded-full bg-white border border-mybrand-tint text-xs font-bold text-mybrand-ink hover:bg-mybrand-tint/40 transition-colors"
              >
                Today
              </button>
            )}

            <button
              type="button"
              onClick={() => handleOpenAdd()}
              className="btn-mysugr h-11 px-5 text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-card"
            >
              <Plus className="w-4 h-4" />
              <span>Add reading</span>
            </button>
          </div>
        </section>

        {(dateError || reportsError) && (
          <div className="space-y-2">
            {dateError && (
              <div
                role="alert"
                className="px-4 py-3 rounded-2xl border border-[#F7BDBA] bg-myhypo-soft text-xs font-bold text-[#B3362F]"
              >
                {dateError}
              </div>
            )}
            {reportsError && (
              <div
                role="alert"
                className="px-4 py-3 rounded-2xl border border-[#F7BDBA] bg-myhypo-soft text-xs font-bold text-[#B3362F]"
              >
                {reportsError}
              </div>
            )}
          </div>
        )}

        <InsightsCarousel
          reports={reports}
          selectedDate={selectedDate}
          onAddReading={() => handleOpenAdd()}
        />

        <section className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-base font-extrabold text-mybrand-ink">
              Daily slots
              <span className="ml-2 text-xs font-medium text-muted tabular-nums-mono">
                {reports?.daily?.label || formatDisplayDate(selectedDate)}
              </span>
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-mybrand-soft text-mybrand-shade text-xs font-bold tabular-nums-mono">
              {dailyReadings.length}/4 logged
            </span>
          </div>

          {reportsLoading && !reports ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="journal-card h-[186px] animate-pulse bg-white" />
              ))}
            </div>
          ) : (
            <SlotCardsGrid
              readings={dailyReadings}
              onAddSlot={(slot) => handleOpenAdd(slot)}
              onEdit={handleOpenEdit}
              onDelete={handleDelete}
            />
          )}
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <KpiCardBox
            title="Daily report"
            periodLabel={reports?.daily?.label || formatDisplayDate(selectedDate)}
            stats={reports?.daily?.stats}
            sparklineData={dailyReadings}
          />
          <KpiCardBox
            title="Month-to-date"
            periodLabel={reports?.monthToDate?.label || '—'}
            stats={reports?.monthToDate?.stats}
            sparklineData={mtdSeries.slice(-16)}
            delta={mtdDelta}
          />
          <KpiCardBox
            title="Previous month"
            periodLabel={reports?.monthly?.label || '—'}
            stats={reports?.monthly?.stats}
          />
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.9fr)_minmax(290px,1fr)] gap-5 items-stretch">
          <TrendChart
            series={mtdSeries}
            periodLabel={reports?.monthToDate?.label || ''}
            onAdd={() => handleOpenAdd()}
          />

          <aside className="journal-card p-5 flex flex-col justify-between gap-6">
            <DistributionBar series={mtdSeries} />

            <div className="pt-5 border-t border-hairline space-y-2.5">
              <h3 className="text-sm font-extrabold text-mybrand-ink">Reference ranges</h3>
              <ul className="space-y-2 text-xs font-body">
                <li className="flex items-center justify-between gap-3">
                  <span className="text-[#364153]">Fasting target</span>
                  <span className="tabular-nums-mono font-bold text-mybrand-shade">70–140 mg/dl</span>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="text-[#364153]">Post-meal target</span>
                  <span className="tabular-nums-mono font-bold text-mybrand-shade">70–180 mg/dl</span>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="text-[#364153]">Above target (fasting)</span>
                  <span className="tabular-nums-mono font-bold text-[#A04906]">141–180 mg/dl</span>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="text-[#364153]">Low / High</span>
                  <span className="tabular-nums-mono font-bold text-[#B3362F]">&lt;70 / &gt;180</span>
                </li>
              </ul>
            </div>
          </aside>
        </section>

        <HistoryTable
          items={history}
          pagination={pagination}
          loading={historyLoading}
          onPageChange={(page) => loadHistory(page)}
          onEdit={handleOpenEdit}
          onDelete={handleDelete}
          onSelectDate={(dateISO) => {
            handleDateChange(dateISO);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </main>

      <ReadingFormModal
        isOpen={modalOpen}
        initialDate={selectedDate}
        initialSlot={defaultSlot}
        editingReading={editingReading}
        dailyReadings={dailyReadings}
        onClose={() => setModalOpen(false)}
        onSaved={handleSaved}
      />

      <AnimatePresence>
        {notice && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 450, damping: 32 }}
            className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-mybrand-ink text-white text-xs font-bold shadow-lift"
          >
            <CheckCircle2 className="w-4 h-4 text-mybrand" />
            <span>{notice}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
