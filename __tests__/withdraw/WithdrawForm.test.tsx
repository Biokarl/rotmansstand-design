import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WithdrawForm } from '@/components/withdraw/WithdrawForm';
import { useWithdrawStore } from '@/stores/withdrawStore';
import { createWithdrawal } from '@/lib/api/withdrawals';

vi.mock('@/lib/api/withdrawals', () => ({
  createWithdrawal: vi.fn(),
}));

describe('WithdrawForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useWithdrawStore.getState().reset();
  });

  it('happy-path: submit creates withdrawal and shows result', async () => {
    const user = userEvent.setup();
    const mockWithdrawal = {
      id: 'wd-123',
      amount: '100',
      currency: 'USDT',
      destination: '0xabc',
      status: 'pending' as const,
      created_at: new Date().toISOString(),
    };

    vi.mocked(createWithdrawal).mockResolvedValue(mockWithdrawal);

    render(<WithdrawForm />);

    await user.type(screen.getByLabelText(/Сумма/), '100');
    await user.type(screen.getByLabelText(/Адрес назначения/), '0xabc');
    await user.click(screen.getByLabelText(/Подтверждаю/));

    await user.click(screen.getByRole('button', { name: /Вывести/ }));

    await waitFor(() => {
      expect(createWithdrawal).toHaveBeenCalledWith(
        expect.objectContaining({
          amount: '100',
          currency: 'USDT',
          destination: '0xabc',
        }),
        expect.any(String)
      );
    });

    await waitFor(() => {
      expect(screen.getByText('Заявка создана успешно')).toBeInTheDocument();
      expect(screen.getByText('wd-123')).toBeInTheDocument();
      expect(screen.getByText('Ожидает обработки')).toBeInTheDocument();
    });
  });

  it('API error: shows error message on failed request', async () => {
    const user = userEvent.setup();
    vi.mocked(createWithdrawal).mockRejectedValue(new Error('Server error'));

    render(<WithdrawForm />);

    await user.type(screen.getByLabelText(/Сумма/), '50');
    await user.type(screen.getByLabelText(/Адрес назначения/), '0xdef');
    await user.click(screen.getByLabelText(/Подтверждаю/));

    await user.click(screen.getByRole('button', { name: /Вывести/ }));

    await waitFor(() => {
      expect(screen.getByText('Server error')).toBeInTheDocument();
    });

    expect(createWithdrawal).toHaveBeenCalledTimes(1);
  });

  it('double submit: only one API call when clicking submit twice quickly', async () => {
    const user = userEvent.setup();
    const mockWithdrawal = {
      id: 'wd-456',
      amount: '200',
      currency: 'USDT',
      destination: '0xghi',
      status: 'pending' as const,
      created_at: new Date().toISOString(),
    };

    vi.mocked(createWithdrawal).mockImplementation(
      () =>
        new Promise((resolve) => {
          setTimeout(() => resolve(mockWithdrawal), 100);
        })
    );

    render(<WithdrawForm />);

    await user.type(screen.getByLabelText(/Сумма/), '200');
    await user.type(screen.getByLabelText(/Адрес назначения/), '0xghi');
    await user.click(screen.getByLabelText(/Подтверждаю/));

    const submitButton = screen.getByRole('button', { name: /Вывести/ });
    await user.dblClick(submitButton);

    await waitFor(() => {
      expect(createWithdrawal).toHaveBeenCalledTimes(1);
    });
  });
});
