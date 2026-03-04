import { NextRequest, NextResponse } from 'next/server';
import { v4 } from 'uuid';
import { mockWithdrawals } from '@/lib/api/mock-storage';

export async function POST(request: NextRequest) {
  try {
    const idempotencyKey = request.headers.get('Idempotency-Key');
    if (!idempotencyKey) {
      return NextResponse.json(
        { message: 'Idempotency-Key header is required' },
        { status: 400 }
      );
    }

    const existing = Array.from(mockWithdrawals.values()).find(
      (w) => w.idempotency_key === idempotencyKey
    );
    if (existing) {
      return NextResponse.json(
        { message: 'Заявка с таким idempotency_key уже существует' },
        { status: 409 }
      );
    }

    const body = await request.json();
    const { amount, currency = 'USDT', destination } = body;

    if (!amount || !destination) {
      return NextResponse.json(
        { message: 'amount and destination are required' },
        { status: 400 }
      );
    }

    const id = v4();
    const withdrawal = {
      id,
      amount: String(amount),
      currency: currency || 'USDT',
      destination: String(destination),
      status: 'pending' as const,
      created_at: new Date().toISOString(),
      idempotency_key: idempotencyKey,
    };

    mockWithdrawals.set(id, withdrawal);

    return NextResponse.json(withdrawal);
  } catch {
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
