import {describe, expect, it} from 'vitest';
import {
  generateGuestAuthToken,
  hashGuestAuthToken,
  parseBearerToken,
} from '../lib/auth-token.ts';

describe('auth-token helpers', () => {
  const pepper = 'test-auth-token-pepper-value';

  it('generates distinct tokens', () => {
    const a = generateGuestAuthToken();
    const b = generateGuestAuthToken();
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThan(20);
  });

  it('hashes deterministically for the same pepper', () => {
    const token = 'example-token';
    expect(hashGuestAuthToken(token, pepper)).toBe(
      hashGuestAuthToken(token, pepper),
    );
    expect(hashGuestAuthToken(token, pepper)).not.toBe(
      hashGuestAuthToken(token, 'different-pepper-value!!'),
    );
  });

  it('parses Bearer authorization headers', () => {
    expect(parseBearerToken('Bearer abc.def')).toBe('abc.def');
    expect(parseBearerToken('bearer single-token-value')).toBe(
      'single-token-value',
    );
    expect(parseBearerToken(undefined)).toBeNull();
    expect(parseBearerToken('Basic xyz')).toBeNull();
    expect(parseBearerToken('Bearer')).toBeNull();
  });
});