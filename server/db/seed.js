const bcrypt = require('bcryptjs');
const pool = require('./pool');
const { formatDateISO, getTodayISO } = require('../utils/dates');

const DEMO_USER = {
  name: 'Maya Patel',
  email: 'demo@sweety.app',
  password: 'Password123!',
};

const SLOT_BASELINES = [
  { slot: 'morning_fasting', base: 102, spread: 24, min: 64, max: 168 },
  { slot: 'after_breakfast', base: 142, spread: 34, min: 82, max: 218 },
  { slot: 'after_lunch', base: 136, spread: 32, min: 76, max: 214 },
  { slot: 'after_dinner', base: 132, spread: 30, min: 66, max: 205 },
];

function seededUnit(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function generateValue(dayIndex, slotIndex, config) {
  const u1 = seededUnit(dayIndex * 11 + slotIndex * 3 + 1);
  const u2 = seededUnit(dayIndex * 17 + slotIndex * 7 + 5);
  let val = Math.round(config.base + (u1 - 0.5) * config.spread * 1.6);

  if (u2 > 0.91) {
    val += Math.round(35 + u1 * 32);
  } else if (u2 < 0.06 && slotIndex === 0) {
    val = 62 + Math.round(u1 * 6);
  }

  return Math.max(config.min, Math.min(config.max, val));
}

function buildSampleReadings(todayISO) {
  const [year, month, day] = todayISO.split('-').map(Number);
  const prevMonthDate = new Date(year, month - 2, 1);
  const prevYear = prevMonthDate.getFullYear();
  const prevMonth = prevMonthDate.getMonth() + 1;
  const daysInPrevMonth = new Date(prevYear, prevMonth, 0).getDate();

  const readings = [];
  let dayIndex = 1;

  for (let d = 1; d <= daysInPrevMonth; d += 1) {
    const dateISO = formatDateISO(prevYear, prevMonth, d);
    for (let s = 0; s < SLOT_BASELINES.length; s += 1) {
      if (s === 2 && d % 6 === 0) continue;
      readings.push({
        date: dateISO,
        slot: SLOT_BASELINES[s].slot,
        value: generateValue(dayIndex, s, SLOT_BASELINES[s]),
      });
    }
    dayIndex += 1;
  }

  for (let d = 1; d <= day; d += 1) {
    const dateISO = formatDateISO(year, month, d);
    for (let s = 0; s < SLOT_BASELINES.length; s += 1) {
      if (d === day && s === 3) continue;
      if (s === 1 && d % 7 === 0) continue;
      readings.push({
        date: dateISO,
        slot: SLOT_BASELINES[s].slot,
        value: generateValue(dayIndex, s, SLOT_BASELINES[s]),
      });
    }
    dayIndex += 1;
  }

  return readings;
}

async function seed() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to seed demo credentials in production.');
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const passwordHash = await bcrypt.hash(DEMO_USER.password, 10);
    const userRes = await client.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
       RETURNING id, email`,
      [DEMO_USER.name, DEMO_USER.email.toLowerCase(), passwordHash]
    );

    const userId = userRes.rows[0].id;
    const todayISO = getTodayISO();
    const samples = buildSampleReadings(todayISO);

    let inserted = 0;
    for (const row of samples) {
      const result = await client.query(
        `INSERT INTO readings (user_id, reading_date, slot, value)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, reading_date, slot) DO NOTHING`,
        [userId, row.date, row.slot, row.value]
      );
      inserted += result.rowCount;
    }

    await client.query('COMMIT');
    console.log(
      `Seed complete for ${DEMO_USER.email}. Inserted ${inserted} readings (${samples.length - inserted} already present).`
    );
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

if (require.main === module) {
  seed()
    .catch((err) => {
      console.error('Seed failed:', err.message);
      process.exitCode = 1;
    })
    .finally(async () => {
      await pool.end();
    });
}

module.exports = { seed, buildSampleReadings };
