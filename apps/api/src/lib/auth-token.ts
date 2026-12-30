import {createHmac, randomBytes} from 'node:crypto';

const TOKEN_BYTE_LENGTH = 32;

export function generateGuestAuthToken(): string {
  return randomBytes(TOKEN_BYTE_LENGTH).toString('base64url');
}

export function hashGuestAuthToken(
  token: string,
  authTokenPepper: string,
): string {
  return createHmac('sha256', authTokenPepper).update(token).digest('hex');
}

export function parseBearerToken(
  authorizationHeader: string | undefined,
): string | null {
  if (!authorizationHeader) {
    return null;
  }

  const [scheme, token] = authorizationHeader.split(/\s+/, 2);
  if (!scheme || scheme.toLowerCase() !== 'bearer' || !token?.trim()) {
    return null;
  }

  return token.trim();
}