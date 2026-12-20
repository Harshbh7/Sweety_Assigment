const request = require('supertest');
const bcrypt = require('bcryptjs');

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

describe('Auth API', () => {
  test('registers a user with hashed password and returns token', async () => {
    pool.query
      .mockResolvedValueOnce({ rowCount: 0, rows: [] })
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [
          {
            id: USER_ID,
            name: 'Asha Rao',
            email: 'asha@example.com',
            created_at: '2026-12-20T00:00:00.000Z',
          },
        ],
      });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Asha Rao',
      email: 'ASHA@example.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe('asha@example.com');
    expect(res.body.user.password_hash).toBeUndefined();

    const insertCall = pool.query.mock.calls[1];
    expect(insertCall[1][1]).toBe('asha@example.com');
    expect(insertCall[1][2]).not.toBe('Password123!');
    expect(await bcrypt.compare('Password123!', insertCall[1][2])).toBe(true);
  });

  test('returns 409 when registering with an existing email', async () => {
    pool.query.mockResolvedValueOnce({ rowCount: 1, rows: [{ id: USER_ID }] });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Asha Rao',
      email: 'asha@example.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/already exists/i);
  });

  test('logs in with valid credentials', async () => {
    const hash = await bcrypt.hash('Password123!', 4);
    pool.query.mockResolvedValueOnce({
      rowCount: 1,
      rows: [
        {
          id: USER_ID,
          name: 'Asha Rao',
          email: 'asha@example.com',
          password_hash: hash,
          created_at: '2026-12-20T00:00:00.000Z',
        },
      ],
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'asha@example.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe('asha@example.com');
    expect(res.body.user.password_hash).toBeUndefined();
  });

  test('rejects login with wrong password', async () => {
    const hash = await bcrypt.hash('Password123!', 4);
    pool.query.mockResolvedValueOnce({
      rowCount: 1,
      rows: [
        {
          id: USER_ID,
          name: 'Asha Rao',
          email: 'asha@example.com',
          password_hash: hash,
        },
      ],
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'asha@example.com',
      password: 'WrongPassword!',
    });

    expect(res.status).toBe(401);
  });

  test('protects /api/auth/me and returns user when token is valid', async () => {
    const unauth = await request(app).get('/api/auth/me');
    expect(unauth.status).toBe(401);

    const token = signToken({ id: USER_ID, email: 'asha@example.com' });
    pool.query.mockResolvedValueOnce({
      rowCount: 1,
      rows: [{ id: USER_ID, name: 'Asha Rao', email: 'asha@example.com' }],
    });

    const authed = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(authed.status).toBe(200);
    expect(authed.body.user.id).toBe(USER_ID);
  });

  test('fails closed when JWT_SECRET is missing or too short', () => {
    const { assertJwtConfig } = require('../middleware/auth');
    const original = process.env.JWT_SECRET;
    try {
      delete process.env.JWT_SECRET;
      expect(() => assertJwtConfig()).toThrow(/JWT_SECRET/);
      process.env.JWT_SECRET = 'too-short';
      expect(() => assertJwtConfig()).toThrow(/JWT_SECRET/);
    } finally {
      process.env.JWT_SECRET = original;
    }
  });

  test('clears httpOnly cookie on logout with matching attributes', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(200);
    const setCookie = res.headers['set-cookie'] || [];
    expect(setCookie.some((c) => c.startsWith('sweety_token=;') && c.includes('HttpOnly') && c.includes('SameSite=Lax'))).toBe(true);
  });
});
