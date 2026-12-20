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

const USER_ID = '11111111-1111-4111-8111-111111111111';
const token = signToken({ id: USER_ID, email: 'demo@sweety.app' });

describe('Reports API', () => {
  test('returns daily, month-to-date, and previous month reports rounded to 1 decimal', async () => {
    pool.query
      .mockResolvedValueOnce({
        rows: [
          { id: '1', date: '2026-10-15', slot: 'morning_fasting', value: 92 },
          { id: '2', date: '2026-10-15', slot: 'after_lunch', value: 141 },
        ],
      })
      .mockResolvedValueOnce({
        rows: [
          { id: '1', date: '2026-10-01', slot: 'morning_fasting', value: 90 },
          { id: '2', date: '2026-10-15', slot: 'morning_fasting', value: 92 },
          { id: '3', date: '2026-10-15', slot: 'after_lunch', value: 141 },
        ],
      })
      .mockResolvedValueOnce({ rows: [] });

    const res = await request(app)
      .get('/api/reports?date=2026-10-15')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.daily).toMatchObject({
      label: '15 Oct 2026',
      stats: { highest: 141, lowest: 92, average: 116.5, count: 2 },
    });
    expect(res.body.monthToDate).toMatchObject({
      label: '1 Oct – 15 Oct 2026',
      stats: { highest: 141, lowest: 90, average: 107.7, count: 3 },
    });
    expect(res.body.monthToDate.series).toHaveLength(3);
    expect(res.body.monthly).toMatchObject({
      label: '1 Sep – 30 Sep 2026',
      stats: { highest: null, lowest: null, average: null, count: 0 },
    });
  });

  test('rejects future date in reports query', async () => {
    const res = await request(app)
      .get('/api/reports?date=2099-05-01')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Date cannot be in the future.');
  });
});
