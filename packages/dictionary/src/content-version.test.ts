import {describe, expect, it} from 'vitest';
import {
  assertWordListMatchesManifest,
  sha256Prefix,
} from './content-version.ts';

describe('sha256Prefix', () => {
  it('returns a stable 16-character prefix', () => {
    expect(sha256Prefix('cat\ncot\n')).toHaveLength(16);
    expect(sha256Prefix('cat\ncot\n')).toBe(sha256Prefix('cat\ncot\n'));
  });
});