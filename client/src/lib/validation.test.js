import test from 'node:test';
import assert from 'node:assert/strict';
import { validateReadingInput, ERRORS } from './validation.js';

const TODAY = '2026-10-15';

test('accepts valid glucose reading', () => {
  const result = validateReadingInput(
    { date: TODAY, slot: 'morning_fasting', value: '104' },
    { todayISO: TODAY }
  );
  assert.equal(result.valid, true);
  assert.deepEqual(result.data, {
    date: TODAY,
    slot: 'morning_fasting',
    value: 104,
  });
});

test('returns exact message when value is missing', () => {
  const result = validateReadingInput(
    { date: TODAY, slot: 'after_lunch', value: '  ' },
    { todayISO: TODAY }
  );
  assert.equal(result.valid, false);
  assert.equal(result.errors.value, 'Please enter a glucose value.');
});

test('returns exact message when value is out of range or fractional', () => {
  for (const val of ['39', '601', '120.5']) {
    const result = validateReadingInput(
      { date: TODAY, slot: 'after_lunch', value: val },
      { todayISO: TODAY }
    );
    assert.equal(result.valid, false);
    assert.equal(result.errors.value, 'Value must be between 40 and 600 mg/dl.');
  }
});

test('returns exact message for future date', () => {
  const result = validateReadingInput(
    { date: '2026-10-16', slot: 'after_lunch', value: '120' },
    { todayISO: TODAY }
  );
  assert.equal(result.valid, false);
  assert.equal(result.errors.date, 'Date cannot be in the future.');
});

test('returns exact message for duplicate slot on same day', () => {
  const result = validateReadingInput(
    { date: TODAY, slot: 'after_lunch', value: '140' },
    {
      todayISO: TODAY,
      existingReadingsForDate: [{ id: '1', date: TODAY, slot: 'after_lunch', value: 122 }],
    }
  );
  assert.equal(result.valid, false);
  assert.equal(result.errors.slot, ERRORS.duplicateSlot('after_lunch'));
});

test('returns exact message when day already has 4 readings', () => {
  const fullDay = [
    { id: '1', date: TODAY, slot: 'morning_fasting', value: 95 },
    { id: '2', date: TODAY, slot: 'after_breakfast', value: 135 },
    { id: '3', date: TODAY, slot: 'after_lunch', value: 128 },
    { id: '4', date: TODAY, slot: 'after_dinner', value: 130 },
  ];
  const result = validateReadingInput(
    { date: TODAY, slot: 'after_dinner', value: '132' },
    { todayISO: TODAY, existingReadingsForDate: fullDay }
  );
  assert.equal(result.valid, false);
  assert.equal(result.errors.form, 'You can add only 4 readings per day.');
});

test('allows editing an existing reading in the same slot', () => {
  const result = validateReadingInput(
    { date: TODAY, slot: 'after_lunch', value: '118' },
    {
      todayISO: TODAY,
      editingId: '1',
      existingReadingsForDate: [{ id: '1', date: TODAY, slot: 'after_lunch', value: 122 }],
    }
  );
  assert.equal(result.valid, true);
});
