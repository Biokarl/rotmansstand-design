import { apiRequest } from './client';
import { generateIdempotencyKey } from '@/lib/utils/idempotency';
import type { Withdrawal, CreateWithdrawalRequest } from '@/types/withdrawal';

export async function createWithdrawal(
  data: CreateWithdrawalRequest,
  idempotencyKey?: string
): Promise<Withdrawal> {
  const key = idempotencyKey ?? generateIdempotencyKey();
  return apiRequest<Withdrawal>('/v1/withdrawals', {
    method: 'POST',
    body: data,
    idempotencyKey: key,
    retryOnNetworkError: true,
  });
}
