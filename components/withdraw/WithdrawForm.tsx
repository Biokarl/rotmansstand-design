'use client';

import { useEffect, useCallback } from 'react';
import { useWithdrawStore } from '@/stores/withdrawStore';
import { WithdrawResult } from './WithdrawResult';

export function WithdrawForm() {
  const hydrateFromStorage = useWithdrawStore((s) => s.hydrateFromStorage);
  const status = useWithdrawStore((s) => s.status);
  const formData = useWithdrawStore((s) => s.formData);
  const result = useWithdrawStore((s) => s.result);
  const error = useWithdrawStore((s) => s.error);
  const submit = useWithdrawStore((s) => s.submit);
  const reset = useWithdrawStore((s) => s.reset);
  const setFormData = useWithdrawStore((s) => s.setFormData);

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      submit();
    },
    [submit]
  );

  const handleAmountChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => setFormData({ amount: e.target.value }),
    [setFormData]
  );
  const handleDestinationChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => setFormData({ destination: e.target.value }),
    [setFormData]
  );
  const handleConfirmChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => setFormData({ confirm: e.target.checked }),
    [setFormData]
  );

  const amount = parseFloat(formData.amount);
  const isValid =
    !isNaN(amount) &&
    amount > 0 &&
    formData.destination.trim().length > 0 &&
    formData.confirm;

  const isDisabled = !isValid || status === 'loading';

  if (status === 'success' && result) {
    return <WithdrawResult withdrawal={result} onReset={reset} />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="amount" className="mb-2 block text-sm font-medium">
          Сумма (USDT)
        </label>
        <input
          id="amount"
          type="number"
          step="0.01"
          min="0"
          value={formData.amount}
          onChange={handleAmountChange}
          disabled={status === 'loading'}
          className="w-full rounded-md border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800"
          placeholder="0.00"
          required
        />
        {formData.amount && (isNaN(amount) || amount <= 0) && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">
            Сумма должна быть больше 0
          </p>
        )}
      </div>

      <div>
        <label htmlFor="destination" className="mb-2 block text-sm font-medium">
          Адрес назначения
        </label>
        <input
          id="destination"
          type="text"
          value={formData.destination}
          onChange={handleDestinationChange}
          disabled={status === 'loading'}
          className="w-full rounded-md border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800"
          placeholder="0x..."
          required
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          id="confirm"
          type="checkbox"
          checked={formData.confirm}
          onChange={handleConfirmChange}
          disabled={status === 'loading'}
          className="h-4 w-4 rounded border-gray-300"
        />
        <label htmlFor="confirm" className="text-sm">
          Подтверждаю корректность данных
        </label>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isDisabled}
        className="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {status === 'loading' ? 'Отправка...' : 'Вывести'}
      </button>
    </form>
  );
}
