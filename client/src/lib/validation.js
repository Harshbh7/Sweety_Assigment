import { z } from 'zod';
import { getTodayISO, isFutureDate, isValidDateISO } from './dates.js';
import { SLOT_LABEL_MAP } from './glucose.js';

export const SLOT_VALUES = [
  'morning_fasting',
  'after_breakfast',
  'after_lunch',
  'after_dinner',
];

export const ERRORS = {
  VALUE_REQUIRED: 'Please enter a glucose value.',
  VALUE_RANGE: 'Value must be between 40 and 600 mg/dl.',
  DATE_FUTURE: 'Date cannot be in the future.',
  DATE_INVALID: 'Please enter a valid date.',
  SLOT_INVALID: 'Please select a time slot.',
  DAILY_LIMIT: 'You can add only 4 readings per day.',
  duplicateSlot: (slot) => {
    const label = SLOT_LABEL_MAP[slot] || slot;
    const article = /^[aeiou]/i.test(label) ? 'an' : 'a';
    return `You already have ${article} ${label} reading for this date.`;
  },
};

export function validateReadingInput(
  { date, slot, value },
  { existingReadingsForDate = [], editingId = null, todayISO = getTodayISO() } = {}
) {
  const schema = z.object({
    date: z
      .string({ required_error: ERRORS.DATE_INVALID })
      .trim()
      .refine((v) => isValidDateISO(v), { message: ERRORS.DATE_INVALID })
      .refine((v) => !isFutureDate(v, todayISO), { message: ERRORS.DATE_FUTURE }),
    slot: z.enum(SLOT_VALUES, {
      errorMap: () => ({ message: ERRORS.SLOT_INVALID }),
    }),
    value: z
      .any()
      .superRefine((raw, ctx) => {
        if (raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '')) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: ERRORS.VALUE_REQUIRED });
          return;
        }
        if (typeof raw !== 'number' && typeof raw !== 'string') {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: ERRORS.VALUE_RANGE });
          return;
        }
        const num = typeof raw === 'number' ? raw : Number(raw.trim());
        if (!Number.isFinite(num) || !Number.isInteger(num) || num < 40 || num > 600) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: ERRORS.VALUE_RANGE });
        }
      })
      .transform((raw) => Number(String(raw).trim())),
  });

  const parsed = schema.safeParse({ date, slot, value });
  const fieldErrors = {};

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] || 'form';
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { valid: false, errors: fieldErrors, data: null };
  }

  const othersOnDate = existingReadingsForDate.filter(
    (r) => r.date === parsed.data.date && r.id !== editingId
  );

  if (othersOnDate.length >= 4) {
    fieldErrors.form = ERRORS.DAILY_LIMIT;
    return { valid: false, errors: fieldErrors, data: null };
  }

  if (othersOnDate.some((r) => r.slot === parsed.data.slot)) {
    fieldErrors.slot = ERRORS.duplicateSlot(parsed.data.slot);
    return { valid: false, errors: fieldErrors, data: null };
  }

  return { valid: true, errors: {}, data: parsed.data };
}

export const loginFormSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Please enter your password.'),
});

export const registerFormSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.'),
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});
