const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function pad2(n) {
  return String(n).padStart(2, '0');
}

export function formatDateISO(year, month, day) {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

export function getTodayISO(now = new Date()) {
  return formatDateISO(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function isValidDateISO(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function isFutureDate(dateISO, todayISO = getTodayISO()) {
  return dateISO > todayISO;
}

export function shiftDateISO(dateISO, deltaDays) {
  const [year, month, day] = dateISO.split('-').map(Number);
  const date = new Date(year, month - 1, day + deltaDays);
  return formatDateISO(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

export function formatDisplayDate(dateISO) {
  if (!isValidDateISO(dateISO)) return dateISO;
  const [year, month, day] = dateISO.split('-').map(Number);
  return `${day} ${MONTH_SHORT[month - 1]} ${year}`;
}

export function formatShortDate(dateISO) {
  if (!isValidDateISO(dateISO)) return dateISO;
  const [, month, day] = dateISO.split('-').map(Number);
  return `${day} ${MONTH_SHORT[month - 1]}`;
}
