import { v4 } from 'uuid';

export function generateIdempotencyKey(): string {
  return v4();
}
