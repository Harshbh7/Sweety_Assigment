const pool = require('../db/pool');
const {
  SLOT_LABELS,
  SLOT_ORDER_SQL,
  ERRORS,
  buildReadingSchema,
  formatZodErrors,
  isUuid,
} = require('../utils/validation');
const { isValidDateISO } = require('../utils/dates');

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

async function listReadings(req, res, next) {
  try {
    const userId = req.user.id;
    const rawPage = Number.parseInt(req.query.page || '1', 10);
    const rawLimit = Number.parseInt(req.query.limit || '20', 10);

    const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;
    const limit =
      Number.isInteger(rawLimit) && rawLimit >= 1 ? Math.min(rawLimit, 100) : 20;
    const offset = (page - 1) * limit;

    const conditions = ['user_id = $1'];
    const params = [userId];

    if (req.query.date) {
      if (!isValidDateISO(req.query.date)) {
        return res.status(400).json({ message: ERRORS.DATE_INVALID });
      }
      params.push(req.query.date);
      conditions.push(`reading_date = $${params.length}`);
    }

    if (req.query.startDate) {
      if (!isValidDateISO(req.query.startDate)) {
        return res.status(400).json({ message: ERRORS.DATE_INVALID });
      }
      params.push(req.query.startDate);
      conditions.push(`reading_date >= $${params.length}`);
    }

    if (req.query.endDate) {
      if (!isValidDateISO(req.query.endDate)) {
        return res.status(400).json({ message: ERRORS.DATE_INVALID });
      }
      params.push(req.query.endDate);
      conditions.push(`reading_date <= $${params.length}`);
    }

    const whereClause = conditions.join(' AND ');

    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total FROM readings WHERE ${whereClause}`,
      params
    );
    const total = countResult.rows[0].total;

    const dataParams = [...params, limit, offset];
    const dataResult = await pool.query(
      `SELECT
         id,
         TO_CHAR(reading_date, 'YYYY-MM-DD') AS date,
         slot,
         value,
         created_at,
         updated_at
       FROM readings
       WHERE ${whereClause}
       ORDER BY reading_date DESC, ${SLOT_ORDER_SQL} ASC
       LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`,
      dataParams
    );

    const totalPages = total === 0 ? 1 : Math.ceil(total / limit);

    return res.json({
      data: dataResult.rows.map(mapReading),
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function getReading(req, res, next) {
  try {
    const { id } = req.params;
    if (!isUuid(id)) {
      return res.status(400).json({ message: 'Invalid reading ID.' });
    }

    const result = await pool.query(
      `SELECT
         id,
         TO_CHAR(reading_date, 'YYYY-MM-DD') AS date,
         slot,
         value,
         created_at,
         updated_at
       FROM readings
       WHERE id = $1 AND user_id = $2`,
      [id, req.user.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Reading not found.' });
    }

    return res.json({ data: mapReading(result.rows[0]) });
  } catch (err) {
    return next(err);
  }
}

async function createReading(req, res, next) {
  try {
    const schema = buildReadingSchema();
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json(formatZodErrors(parsed.error));
    }

    const { date, slot, value } = parsed.data;
    const userId = req.user.id;

    const existingForDay = await pool.query(
      `SELECT slot FROM readings WHERE user_id = $1 AND reading_date = $2`,
      [userId, date]
    );

    if (existingForDay.rowCount >= 4) {
      return res.status(409).json({
        message: ERRORS.DAILY_LIMIT,
        errors: { form: ERRORS.DAILY_LIMIT },
      });
    }

    if (existingForDay.rows.some((r) => r.slot === slot)) {
      const msg = ERRORS.duplicateSlot(slot);
      return res.status(409).json({
        message: msg,
        errors: { slot: msg },
      });
    }

    const insertResult = await pool.query(
      `INSERT INTO readings (user_id, reading_date, slot, value)
       VALUES ($1, $2, $3, $4)
       RETURNING
         id,
         TO_CHAR(reading_date, 'YYYY-MM-DD') AS date,
         slot,
         value,
         created_at,
         updated_at`,
      [userId, date, slot, value]
    );

    return res.status(201).json({ data: mapReading(insertResult.rows[0]) });
  } catch (err) {
    if (err.code === '23505') {
      const slot = req.body?.slot;
      const msg = SLOT_LABELS[slot] ? ERRORS.duplicateSlot(slot) : ERRORS.DAILY_LIMIT;
      return res.status(409).json({
        message: msg,
        errors: { slot: msg },
      });
    }
    return next(err);
  }
}

async function updateReading(req, res, next) {
  try {
    const { id } = req.params;
    if (!isUuid(id)) {
      return res.status(400).json({ message: 'Invalid reading ID.' });
    }

    const schema = buildReadingSchema();
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json(formatZodErrors(parsed.error));
    }

    const { date, slot, value } = parsed.data;
    const userId = req.user.id;

    const current = await pool.query(
      `SELECT id, TO_CHAR(reading_date, 'YYYY-MM-DD') AS date, slot
       FROM readings
       WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );

    if (current.rowCount === 0) {
      return res.status(404).json({ message: 'Reading not found.' });
    }

    const otherForDay = await pool.query(
      `SELECT id, slot
       FROM readings
       WHERE user_id = $1 AND reading_date = $2 AND id <> $3`,
      [userId, date, id]
    );

    if (otherForDay.rowCount >= 4) {
      return res.status(409).json({
        message: ERRORS.DAILY_LIMIT,
        errors: { form: ERRORS.DAILY_LIMIT },
      });
    }

    if (otherForDay.rows.some((r) => r.slot === slot)) {
      const msg = ERRORS.duplicateSlot(slot);
      return res.status(409).json({
        message: msg,
        errors: { slot: msg },
      });
    }

    const updateResult = await pool.query(
      `UPDATE readings
       SET reading_date = $1, slot = $2, value = $3, updated_at = NOW()
       WHERE id = $4 AND user_id = $5
       RETURNING
         id,
         TO_CHAR(reading_date, 'YYYY-MM-DD') AS date,
         slot,
         value,
         created_at,
         updated_at`,
      [date, slot, value, id, userId]
    );

    return res.json({ data: mapReading(updateResult.rows[0]) });
  } catch (err) {
    if (err.code === '23505') {
      const slot = req.body?.slot;
      const msg = SLOT_LABELS[slot] ? ERRORS.duplicateSlot(slot) : ERRORS.DAILY_LIMIT;
      return res.status(409).json({
        message: msg,
        errors: { slot: msg },
      });
    }
    return next(err);
  }
}

async function deleteReading(req, res, next) {
  try {
    const { id } = req.params;
    if (!isUuid(id)) {
      return res.status(400).json({ message: 'Invalid reading ID.' });
    }

    const result = await pool.query(
      'DELETE FROM readings WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.user.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Reading not found.' });
    }

    return res.json({ message: 'Reading deleted.', id: result.rows[0].id });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listReadings,
  getReading,
  createReading,
  updateReading,
  deleteReading,
};
