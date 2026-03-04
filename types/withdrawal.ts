export interface Withdrawal {
  id: string;
  amount: string;
  currency: string;
  destination: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: string;
}

export interface CreateWithdrawalRequest {
  amount: string;
  currency: string;
  destination: string;
}
