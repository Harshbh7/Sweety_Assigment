const pool = require('../db/pool');
const {
  getTodayISO,
  isValidDateISO,
  isFutureDate,
  formatDisplayDate,
  getMonthToDateRange,
  getPreviousMonthRange,
} = require('../utils/dates');
const { SLOT_LABELS, SLOT_ORDER_SQL, ERRORS } = require('../utils/validation');

function computeStats(rows) {
  if (!rows || rows.length === 0) {
    return {
      highest: null,
      lowest: null,
      average: null,
      count: 0,
    };
  }

  let highest = -Infinity;
  let lowest = Infinity;
  let sum = 0;

  for (const row of rows) {
    const val = Number(row.value);
    if (val > highest) highest = val;
    if (val < lowest) lowest = val;
    sum += val;
  }

  return {
    highest,
    lowest,
    average: Math.round((sum / rows.length) * 10) / 10,
    count: rows.length,
  };
}

function mapReading(row) {
  return {
    id: row.id,
    date: row.date,
    slot: row.slot,
    slotLabel: SLOT_LABELS[row.slot] || row.slot,
    value: Number(row.value),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getReports(req, res, next) {
  try {
    const todayISO = getTodayISO();
    const dateISO = req.query.date ? String(req.query.date).trim() : todayISO;

    if (!isValidDateISO(dateISO)) {
      return res.status(400).json({ message: ERRORS.DATE_INVALID });
    }

    if (isFutureDate(dateISO, todayISO)) {
      return res.status(400).json({ message: ERRORS.DATE_FUTURE });
    }

    const userId = req.user.id;
    const mtdRange = getMonthToDateRange(dateISO);
    const prevMonthRange = getPreviousMonthRange(dateISO);

    const [dailyResult, mtdResult, prevMonthResult] = await Promise.all([
      pool.query(
        `SELECT
           id,
           TO_CHAR(reading_date, 'YYYY-MM-DD') AS date,
           slot,
           value,
           created_at,
           updated_at
         FROM readings
         WHERE user_id = $1 AND reading_date = $2
         ORDER BY ${SLOT_ORDER_SQL} ASC`,
        [userId, dateISO]
      ),
      pool.query(
        `SELECT
           id,
           TO_CHAR(reading_date, 'YYYY-MM-DD') AS date,
           slot,
           value,
           created_at,
           updated_at
         FROM readings
         WHERE user_id = $1 AND reading_date >= $2 AND reading_date <= $3
         ORDER BY reading_date ASC, ${SLOT_ORDER_SQL} ASC`,
        [userId, mtdRange.startDate, mtdRange.endDate]
      ),
      pool.query(
        `SELECT value
         FROM readings
         WHERE user_id = $1 AND reading_date >= $2 AND reading_date <= $3`,
        [userId, prevMonthRange.startDate, prevMonthRange.endDate]
      ),
    ]);

    const dailyReadings = dailyResult.rows.map(mapReading);
    const mtdReadings = mtdResult.rows.map(mapReading);

    const series = mtdReadings.map((r) => ({
      id: r.id,
      date: r.date,
      slot: r.slot,
      slotLabel: r.slotLabel,
      value: r.value,
    }));

    return res.json({
      selectedDate: dateISO,
      daily: {
        label: formatDisplayDate(dateISO),
        startDate: dateISO,
        endDate: dateISO,
        stats: computeStats(dailyReadings),
        readings: dailyReadings,
      },
      monthToDate: {
        label: mtdRange.label,
        startDate: mtdRange.startDate,
        endDate: mtdRange.endDate,
        stats: computeStats(mtdReadings),
        series,
      },
      monthly: {
        label: prevMonthRange.label,
        startDate: prevMonthRange.startDate,
        endDate: prevMonthRange.endDate,
        stats: computeStats(prevMonthResult.rows),
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getReports, computeStats };
