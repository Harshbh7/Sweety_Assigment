const { z } = require('zod');
const { isValidDateISO, isFutureDate, getTodayISO } = require('./dates');

const SLOTS = [
  'morning_fasting',
  'after_breakfast',
  'after_lunch',
  'after_dinner',
];

const SLOT_LABELS = {
  morning_fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

const SLOT_ORDER_SQL = `CASE slot
  WHEN 'morning_fasting' THEN 1
  WHEN 'after_breakfast' THEN 2
  WHEN 'after_lunch' THEN 3
  WHEN 'after_dinner' THEN 4
  ELSE 5
END`;

const ERRORS = {
  VALUE_REQUIRED: 'Please enter a glucose value.',
  VALUE_RANGE: 'Value must be between 40 and 600 mg/dl.',
  DATE_FUTURE: 'Date cannot be in the future.',
  DATE_INVALID: 'Please enter a valid date (YYYY-MM-DD).',
  SLOT_INVALID: 'Please select a valid time slot.',
  DAILY_LIMIT: 'You can add only 4 readings per day.',
  duplicateSlot: (slot) => {
    const label = SLOT_LABELS[slot];
    const article = /^[aeiou]/i.test(label) ? 'an' : 'a';
    return `You already have ${article} ${label} reading for this date.`;
  },
};

const registerSchema = z.object({
  name: z
    .string({ required_error: 'Name is required.' })
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(100, 'Name must be 100 characters or fewer.'),
  email: z
    .string({ required_error: 'Email is required.' })
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.')
    .max(255),
  password: z
    .string({ required_error: 'Password is required.' })
    .min(8, 'Password must be at least 8 characters.')
    .max(128),
});

const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required.' })
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.'),
  password: z
    .string({ required_error: 'Password is required.' })
    .min(1, 'Password is required.'),
});

function buildReadingSchema(todayISO = getTodayISO()) {
  return z.object({
    date: z
      .string({ required_error: ERRORS.DATE_INVALID })
      .trim()
      .refine((v) => isValidDateISO(v), { message: ERRORS.DATE_INVALID })
      .refine((v) => !isFutureDate(v, todayISO), { message: ERRORS.DATE_FUTURE }),
    slot: z.enum(SLOTS, {
      errorMap: () => ({ message: ERRORS.SLOT_INVALID }),
    }),
    value: z
      .any()
      .superRefine((raw, ctx) => {
        if (raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '')) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: ERRORS.VALUE_REQUIRED,
          });
          return;
        }
        if (typeof raw !== 'number' && typeof raw !== 'string') {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: ERRORS.VALUE_RANGE,
          });
          return;
        }
        const num = typeof raw === 'number' ? raw : Number(raw.trim());
        if (!Number.isFinite(num) || !Number.isInteger(num) || num < 40 || num > 600) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: ERRORS.VALUE_RANGE,
          });
        }
      })
      .transform((raw) => Number(String(raw).trim())),
  });
}

function formatZodErrors(error) {
  const fieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0] || 'form';
    if (!fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }
  const firstMessage = error.issues[0]?.message || 'Validation failed.';
  return { message: firstMessage, errors: fieldErrors };
}

function isUuid(id) {
  return (
    typeof id === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  );
}

module.exports = {
  SLOTS,
  SLOT_LABELS,
  SLOT_ORDER_SQL,
  ERRORS,
  registerSchema,
  loginSchema,
  buildReadingSchema,
  formatZodErrors,
  isUuid,
};
