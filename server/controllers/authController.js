const bcrypt = require('bcryptjs');
const pool = require('../db/pool');
const { registerSchema, loginSchema, formatZodErrors } = require('../utils/validation');
const {
  COOKIE_NAME,
  signToken,
  getBaseCookieOptions,
  getCookieOptions,
} = require('../middleware/auth');

const SALT_ROUNDS = 10;

async function register(req, res, next) {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json(formatZodErrors(parsed.error));
    }

    const { name, email, password } = parsed.data;

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rowCount > 0) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
        errors: { email: 'An account with this email already exists.' },
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [name, email, passwordHash]
    );

    const user = result.rows[0];
    const token = signToken(user);
    res.cookie(COOKIE_NAME, token, getCookieOptions());

    return res.status(201).json({ token, user });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({
        message: 'An account with this email already exists.',
        errors: { email: 'An account with this email already exists.' },
      });
    }
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json(formatZodErrors(parsed.error));
    }

    const { email, password } = parsed.data;

    const result = await pool.query(
      'SELECT id, name, email, password_hash, created_at FROM users WHERE email = $1',
      [email]
    );

    if (result.rowCount === 0) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const record = result.rows[0];
    const valid = await bcrypt.compare(password, record.password_hash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const user = {
      id: record.id,
      name: record.name,
      email: record.email,
      created_at: record.created_at,
    };

    const token = signToken(user);
    res.cookie(COOKIE_NAME, token, getCookieOptions());

    return res.json({ token, user });
  } catch (err) {
    return next(err);
  }
}

async function logout(_req, res) {
  res.clearCookie(COOKIE_NAME, getBaseCookieOptions());
  return res.json({ message: 'Signed out.' });
}

async function me(req, res, next) {
  try {
    const result = await pool.query(
      'SELECT id, name, email, created_at FROM users WHERE id = $1',
      [req.user.id]
    );

    if (result.rowCount === 0) {
      return res.status(401).json({ message: 'Session user not found.' });
    }

    return res.json({ user: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}

module.exports = { register, login, logout, me };
