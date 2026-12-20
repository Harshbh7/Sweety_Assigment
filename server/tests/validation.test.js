const {
  ERRORS,
  buildReadingSchema,
  formatZodErrors,
} = require('../utils/validation');
const {
  isValidDateISO,
  formatDisplayDate,
  getMonthToDateRange,
  getPreviousMonthRange,
} = require('../utils/dates');

describe('Validation rules and date helpers', () => {
  const schema = buildReadingSchema('2026-10-15');

  test('accepts valid reading with integer bounds 40 and 600', () => {
    expect(
      schema.safeParse({ date: '2026-10-15', slot: 'morning_fasting', value: 40 }).success
    ).toBe(true);
    expect(
      schema.safeParse({ date: '2026-10-15', slot: 'after_dinner', value: 600 }).success
    ).toBe(true);
    expect(
      schema.safeParse({ date: '2026-10-15', slot: 'after_lunch', value: '128' }).data.value
    ).toBe(128);
  });

  test('returns exact message when glucose value is missing', () => {
    for (const raw of [undefined, null, '', '   ']) {
      const res = schema.safeParse({ date: '2026-10-15', slot: 'after_lunch', value: raw });
      expect(res.success).toBe(false);
      expect(formatZodErrors(res.error).message).toBe('Please enter a glucose value.');
    }
  });

  test('returns exact message when glucose value is outside 40–600 or non-integer', () => {
    for (const raw of [39, 601, 120.5, -10, 'abc', true, []]) {
      const res = schema.safeParse({ date: '2026-10-15', slot: 'after_lunch', value: raw });
      expect(res.success).toBe(false);
      expect(formatZodErrors(res.error).message).toBe('Value must be between 40 and 600 mg/dl.');
    }
  });

  test('returns exact message when date is in the future', () => {
    const res = schema.safeParse({
      date: '2026-10-16',
      slot: 'morning_fasting',
      value: 98,
    });
    expect(res.success).toBe(false);
    expect(formatZodErrors(res.error).message).toBe('Date cannot be in the future.');
  });

  test('formats duplicate slot error message accurately', () => {
    expect(ERRORS.duplicateSlot('after_lunch')).toBe(
      'You already have an After lunch reading for this date.'
    );
    expect(ERRORS.duplicateSlot('morning_fasting')).toBe(
      'You already have an Morning (fasting) reading for this date.'
    );
  });

  test('rejects invalid calendar dates and computes report windows', () => {
    expect(isValidDateISO('2026-02-29')).toBe(false);
    expect(isValidDateISO('2026-10-15')).toBe(true);
    expect(formatDisplayDate('2026-10-15')).toBe('15 Oct 2026');
    expect(getMonthToDateRange('2026-10-15')).toEqual({
      startDate: '2026-10-01',
      endDate: '2026-10-15',
      label: '1 Oct – 15 Oct 2026',
    });
    expect(getPreviousMonthRange('2026-10-15')).toEqual({
      startDate: '2026-09-01',
      endDate: '2026-09-30',
      label: '1 Sep – 30 Sep 2026',
    });
    expect(getPreviousMonthRange('2026-01-12')).toEqual({
      startDate: '2025-12-01',
      endDate: '2025-12-31',
      label: '1 Dec – 31 Dec 2025',
    });
  });
});
