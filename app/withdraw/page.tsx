import Link from 'next/link';
import { WithdrawForm } from '@/components/withdraw/WithdrawForm';

export default function WithdrawPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="mb-8">
        <Link
          href="/"
          className="text-sm text-blue-600 hover:underline dark:text-blue-400"
        >
          ← На главную
        </Link>
      </div>
      <h1 className="mb-6 text-2xl font-bold">Вывод средств</h1>
      <WithdrawForm />
    </div>
  );
}
