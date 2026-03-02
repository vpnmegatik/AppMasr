import crypto from 'crypto';
import type {NextRequest} from 'next/server';

export function getClientIp(request: NextRequest) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }

  return request.headers.get('x-real-ip') ?? '0.0.0.0';
}

export function hashValue(value: string) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function createGuestIdentifier() {
  return crypto.randomUUID();
}
