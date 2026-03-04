import type { Withdrawal } from '@/types/withdrawal';

const STORAGE_KEY = 'last_withdrawal';
const TTL_MS = 5 * 60 * 1000;

interface StoredWithdrawal {
  withdrawal: Withdrawal;
  savedAt: number;
}

export function saveLastWithdrawal(withdrawal: Withdrawal): void {
  if (typeof window === 'undefined') return;
  try {
    const data: StoredWithdrawal = {
      withdrawal,
      savedAt: Date.now(),
    };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

export function getLastWithdrawal(): Withdrawal | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const data = JSON.parse(raw) as StoredWithdrawal;
    if (Date.now() - data.savedAt > TTL_MS) {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return data.withdrawal;
  } catch {
    return null;
  }
}

export function clearLastWithdrawal(): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {}
}
