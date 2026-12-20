const request = require('supertest');

jest.mock('../db/pool', () => ({
  query: jest.fn(),
  connect: jest.fn(),
  end: jest.fn(),
  on: jest.fn(),
}));

const pool = require('../db/pool');
const app = require('../app');
const { signToken } = require('../middleware/auth');
const { getTodayISO } = require('../utils/dates');

const USER_ID = '11111111-1111-4111-8111-111111111111';
const READING_ID = '22222222-2222-4222-8222-222222222222';
const token = signToken({ id: USER_ID, email: 'demo@sweety.app' });
const TODAY = getTodayISO();

describe('Readings API', () => {
  test('requires authentication', async () => {
    const res = await request(app).get('/api/readings');
    expect(res.status).toBe(401);
  });

  test('lists paginated readings scoped to authenticated user', async () => {
    pool.query
      .mockResolvedValueOnce({ rows: [{ total: 42 }] })
      .mockResolvedValueOnce({
        rows: [
          {
            id: READING_ID,
            date: TODAY,
            slot: 'morning_fasting',
            value: 96,
            created_at: '2026-12-20T06:00:00.000Z',
            updated_at: '2026-12-20T06:00:00.000Z',
          },
        ],
      });

    const res = await request(app)
      .get('/api/readings?page=2&limit=20')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.pagination).toEqual({
      page: 2,
      limit: 20,
      total: 42,
      totalPages: 3,
    });
    expect(res.body.data[0].slotLabel).toBe('Morning (fasting)');
    expect(pool.query.mock.calls[0][1]).toEqual([USER_ID]);
    expect(pool.query.mock.calls[1][1]).toEqual([USER_ID, 20, 20]);
  });

  test('creates a valid reading', async () => {
    pool.query
      .mockResolvedValueOnce({ rowCount: 0, rows: [] })
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [
          {
            id: READING_ID,
            date: TODAY,
            slot: 'after_lunch',
            value: 134,
            created_at: '2026-12-20T08:00:00.000Z',
            updated_at: '2026-12-20T08:00:00.000Z',
          },
        ],
      });

    const res = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: TODAY, slot: 'after_lunch', value: 134 });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      date: TODAY,
      slot: 'after_lunch',
      slotLabel: 'After lunch',
      value: 134,
    });
  });

  test('enforces exact duplicate slot error message', async () => {
    pool.query.mockResolvedValueOnce({
      rowCount: 1,
      rows: [{ slot: 'after_lunch' }],
    });

    const res = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: TODAY, slot: 'after_lunch', value: 145 });

    expect(res.status).toBe(409);
    expect(res.body.message).toBe('You already have an After lunch reading for this date.');
  });

  test('enforces exact 4 readings per day error message', async () => {
    pool.query.mockResolvedValueOnce({
      rowCount: 4,
      rows: [
        { slot: 'morning_fasting' },
        { slot: 'after_breakfast' },
        { slot: 'after_lunch' },
        { slot: 'after_dinner' },
      ],
    });

    const res = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: TODAY, slot: 'after_dinner', value: 150 });

    expect(res.status).toBe(409);
    expect(res.body.message).toBe('You can add only 4 readings per day.');
  });

  test('maps PostgreSQL unique violation (23505) to 409', async () => {
    pool.query
      .mockResolvedValueOnce({ rowCount: 0, rows: [] })
      .mockRejectedValueOnce({ code: '23505' });

    const res = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: TODAY, slot: 'after_breakfast', value: 120 });

    expect(res.status).toBe(409);
    expect(res.body.message).toBe('You already have an After breakfast reading for this date.');
  });

  test('returns 404 when updating or deleting another user reading', async () => {
    pool.query.mockResolvedValueOnce({ rowCount: 0, rows: [] });
    const updateRes = await request(app)
      .put(`/api/readings/${READING_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ date: TODAY, slot: 'after_lunch', value: 112 });
    expect(updateRes.status).toBe(404);

    pool.query.mockResolvedValueOnce({ rowCount: 0, rows: [] });
    const deleteRes = await request(app)
      .delete(`/api/readings/${READING_ID}`)
      .set('Authorization', `Bearer ${token}`);
    expect(deleteRes.status).toBe(404);
  });

  test('rejects invalid future date, missing value, and out-of-range value', async () => {
    const missing = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: TODAY, slot: 'after_lunch', value: '' });
    expect(missing.status).toBe(400);
    expect(missing.body.message).toBe('Please enter a glucose value.');

    const range = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: TODAY, slot: 'after_lunch', value: 650 });
    expect(range.status).toBe(400);
    expect(range.body.message).toBe('Value must be between 40 and 600 mg/dl.');

    const future = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2099-01-01', slot: 'after_lunch', value: 110 });
    expect(future.status).toBe(400);
    expect(future.body.message).toBe('Date cannot be in the future.');
  });
});
