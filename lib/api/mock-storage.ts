export interface StoredWithdrawal {
  id: string;
  amount: string;
  currency: string;
  destination: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: string;
  idempotency_key?: string;
}

export const mockWithdrawals = new Map<string, StoredWithdrawal>();
