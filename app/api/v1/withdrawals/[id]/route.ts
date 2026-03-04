import { NextRequest, NextResponse } from 'next/server';
import { mockWithdrawals } from '@/lib/api/mock-storage';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const withdrawal = mockWithdrawals.get(id);

  if (!withdrawal) {
    return NextResponse.json(
      { message: 'Withdrawal not found' },
      { status: 404 }
    );
  }

  const publicWithdrawal = { ...withdrawal };
  delete (publicWithdrawal as Record<string, unknown>).idempotency_key;
  return NextResponse.json(publicWithdrawal);
}
