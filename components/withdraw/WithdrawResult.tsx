import { memo } from 'react';
import type { Withdrawal } from '@/types/withdrawal';
import Link from 'next/link';

interface WithdrawResultProps {
  withdrawal: Withdrawal;
  onReset?: () => void;
}

const statusLabels: Record<Withdrawal['status'], string> = {
  pending: 'Ожидает обработки',
  processing: 'В обработке',
  completed: 'Выполнено',
  failed: 'Ошибка',
};

export const WithdrawResult = memo(function WithdrawResult({
  withdrawal,
  onReset,
}: WithdrawResultProps) {
  return (
    <div className="rounded-lg border border-green-200 bg-green-50 p-6 dark:border-green-800 dark:bg-green-950/30">
      <h2 className="mb-4 text-lg font-semibold text-green-800 dark:text-green-200">
        Заявка создана успешно
      </h2>
      <dl className="space-y-2">
        <div>
          <dt className="text-sm text-gray-600 dark:text-gray-400">ID заявки</dt>
          <dd className="font-mono text-sm">{withdrawal.id}</dd>
        </div>
        <div>
          <dt className="text-sm text-gray-600 dark:text-gray-400">Сумма</dt>
          <dd>
            {withdrawal.amount} {withdrawal.currency}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-gray-600 dark:text-gray-400">Назначение</dt>
          <dd className="break-all font-mono text-sm">{withdrawal.destination}</dd>
        </div>
        <div>
          <dt className="text-sm text-gray-600 dark:text-gray-400">Статус</dt>
          <dd>{statusLabels[withdrawal.status]}</dd>
        </div>
      </dl>
      <div className="mt-6 flex gap-3">
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="rounded-md bg-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600"
          >
            Создать новую заявку
          </button>
        )}
        <Link
          href="/"
          className="rounded-md bg-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600"
        >
          На главную
        </Link>
      </div>
    </div>
  );
});
