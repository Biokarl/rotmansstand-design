import { create } from 'zustand';
import { createWithdrawal } from '@/lib/api/withdrawals';
import type { Withdrawal } from '@/types/withdrawal';
import { ApiError } from '@/lib/api/client';
import { generateIdempotencyKey } from '@/lib/utils/idempotency';
import {
  saveLastWithdrawal,
  getLastWithdrawal,
  clearLastWithdrawal,
} from '@/lib/utils/last-withdrawal-storage';

export type WithdrawStatus = 'idle' | 'loading' | 'success' | 'error';

export interface WithdrawFormData {
  amount: string;
  destination: string;
  confirm: boolean;
}

interface WithdrawState {
  status: WithdrawStatus;
  formData: WithdrawFormData;
  result: Withdrawal | null;
  error: string | null;
  isSubmitting: boolean;
  submit: () => Promise<void>;
  reset: () => void;
  setFormData: (data: Partial<WithdrawFormData>) => void;
  hydrateFromStorage: () => void;
}

const initialFormData: WithdrawFormData = {
  amount: '',
  destination: '',
  confirm: false,
};

export const useWithdrawStore = create<WithdrawState>((set, get) => ({
  status: 'idle',
  formData: initialFormData,
  result: null,
  error: null,
  isSubmitting: false,

  hydrateFromStorage: () => {
    const last = getLastWithdrawal();
    if (last) {
      set({ status: 'success', result: last });
    }
  },

  setFormData: (data) => {
    set((state) => ({
      formData: { ...state.formData, ...data },
      error: null,
    }));
  },

  submit: async () => {
    const { status, isSubmitting, formData } = get();

    if (status === 'loading' || isSubmitting) {
      return;
    }

    const amount = parseFloat(formData.amount);
    if (isNaN(amount) || amount <= 0 || !formData.destination.trim() || !formData.confirm) {
      set({ error: 'Заполните все поля корректно' });
      return;
    }

    set({
      status: 'loading',
      isSubmitting: true,
      error: null,
    });

    const idempotencyKey = generateIdempotencyKey();

    try {
      const withdrawal = await createWithdrawal(
        {
          amount: formData.amount,
          currency: 'USDT',
          destination: formData.destination.trim(),
        },
        idempotencyKey
      );

      saveLastWithdrawal(withdrawal);
      set({
        status: 'success',
        result: withdrawal,
        error: null,
        isSubmitting: false,
      });
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Произошла ошибка при создании заявки';

      set({
        status: 'error',
        error: message,
        isSubmitting: false,
      });
    }
  },

  reset: () => {
    clearLastWithdrawal();
    set({
      status: 'idle',
      formData: initialFormData,
      result: null,
      error: null,
      isSubmitting: false,
    });
  },
}));
