const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatDateISO(year, month, day) {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

function getTodayISO(now = new Date()) {
  return formatDateISO(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

function isValidDateISO(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function isFutureDate(dateISO, todayISO = getTodayISO()) {
  return dateISO > todayISO;
}

function formatDisplayDate(dateISO) {
  const [year, month, day] = dateISO.split('-').map(Number);
  return `${day} ${MONTH_SHORT[month - 1]} ${year}`;
}

function formatDateRangeLabel(startISO, endISO) {
  const [sy, sm, sd] = startISO.split('-').map(Number);
  const [ey, em, ed] = endISO.split('-').map(Number);
  if (sy === ey) {
    return `${sd} ${MONTH_SHORT[sm - 1]} – ${ed} ${MONTH_SHORT[em - 1]} ${ey}`;
  }
  return `${sd} ${MONTH_SHORT[sm - 1]} ${sy} – ${ed} ${MONTH_SHORT[em - 1]} ${ey}`;
}

function getMonthToDateRange(dateISO) {
  const [year, month] = dateISO.split('-').map(Number);
  const startDate = formatDateISO(year, month, 1);
  return {
    startDate,
    endDate: dateISO,
    label: formatDateRangeLabel(startDate, dateISO),
  };
}

function getPreviousMonthRange(dateISO) {
  const [year, month] = dateISO.split('-').map(Number);
  const prev = new Date(year, month - 2, 1);
  const prevYear = prev.getFullYear();
  const prevMonth = prev.getMonth() + 1;
  const lastDay = new Date(prevYear, prevMonth, 0).getDate();
  const startDate = formatDateISO(prevYear, prevMonth, 1);
  const endDate = formatDateISO(prevYear, prevMonth, lastDay);
  return {
    startDate,
    endDate,
    label: formatDateRangeLabel(startDate, endDate),
  };
}

module.exports = {
  formatDateISO,
  getTodayISO,
  isValidDateISO,
  isFutureDate,
  formatDisplayDate,
  formatDateRangeLabel,
  getMonthToDateRange,
  getPreviousMonthRange,
};
