import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReadingFormModal } from './ReadingFormModal';
import { api } from '../lib/api';
import { getTodayISO } from '../lib/dates';

vi.mock('../lib/api', () => ({
  api: {
    createReading: vi.fn(),
    updateReading: vi.fn(),
  },
}));

const TODAY = getTodayISO();

function renderModal(overrides = {}) {
  const props = {
    isOpen: true,
    initialDate: TODAY,
    initialSlot: null,
    editingReading: null,
    dailyReadings: [],
    onClose: vi.fn(),
    onSaved: vi.fn(),
    ...overrides,
  };
  return { ...render(<ReadingFormModal {...props} />), props };
}

describe('ReadingFormModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows exact error when glucose value is empty', async () => {
    const user = userEvent.setup();
    renderModal();

    await user.click(screen.getByRole('button', { name: 'Save reading' }));
    expect(await screen.findByText('Please enter a glucose value.')).toBeInTheDocument();
    expect(api.createReading).not.toHaveBeenCalled();
  });

  it('shows exact error when glucose value is outside 40–600', async () => {
    const user = userEvent.setup();
    renderModal();

    await user.type(screen.getByLabelText('Glucose value'), '650');
    await user.click(screen.getByRole('button', { name: 'Save reading' }));
    expect(
      await screen.findByText('Value must be between 40 and 600 mg/dl.')
    ).toBeInTheDocument();
    expect(api.createReading).not.toHaveBeenCalled();
  });

  it('shows exact error when date is in the future', async () => {
    const user = userEvent.setup();
    renderModal();

    const dateInput = screen.getByLabelText('Date');
    await user.clear(dateInput);
    await user.type(dateInput, '2099-01-01');
    await user.type(screen.getByLabelText('Glucose value'), '112');
    await user.click(screen.getByRole('button', { name: 'Save reading' }));

    expect(await screen.findByText('Date cannot be in the future.')).toBeInTheDocument();
    expect(api.createReading).not.toHaveBeenCalled();
  });

  it('shows exact error when slot already has a reading for that date', async () => {
    const user = userEvent.setup();
    renderModal({
      dailyReadings: [{ id: 'r1', date: TODAY, slot: 'after_lunch', value: 132 }],
    });

    await user.click(screen.getByRole('button', { name: /After lunch/i }));
    await user.type(screen.getByLabelText('Glucose value'), '145');
    await user.click(screen.getByRole('button', { name: 'Save reading' }));

    expect(
      await screen.findByText('You already have an After lunch reading for this date.')
    ).toBeInTheDocument();
    expect(api.createReading).not.toHaveBeenCalled();
  });

  it('shows exact error when day already has 4 readings', async () => {
    const user = userEvent.setup();
    renderModal({
      dailyReadings: [
        { id: '1', date: TODAY, slot: 'morning_fasting', value: 98 },
        { id: '2', date: TODAY, slot: 'after_breakfast', value: 140 },
        { id: '3', date: TODAY, slot: 'after_lunch', value: 130 },
        { id: '4', date: TODAY, slot: 'after_dinner', value: 128 },
      ],
    });

    await user.type(screen.getByLabelText('Glucose value'), '115');
    await user.click(screen.getByRole('button', { name: 'Save reading' }));

    expect(
      await screen.findByText('You can add only 4 readings per day.')
    ).toBeInTheDocument();
    expect(api.createReading).not.toHaveBeenCalled();
  });

  it('submits valid reading and triggers onSaved and onClose', async () => {
    const user = userEvent.setup();
    const created = { id: 'new-1', date: TODAY, slot: 'after_dinner', value: 124 };
    api.createReading.mockResolvedValueOnce({ data: created });

    const { props } = renderModal({ initialSlot: 'after_dinner' });

    await user.type(screen.getByLabelText('Glucose value'), '124');
    await user.click(screen.getByRole('button', { name: 'Save reading' }));

    await waitFor(() => {
      expect(api.createReading).toHaveBeenCalledWith({
        date: TODAY,
        slot: 'after_dinner',
        value: 124,
      });
    });
    expect(props.onSaved).toHaveBeenCalledWith(created, 'created');
    expect(props.onClose).toHaveBeenCalledTimes(1);
  });
});
