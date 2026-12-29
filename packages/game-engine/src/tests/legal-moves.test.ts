import {describe, expect, it} from 'vitest';
import {createWordDictionary} from '../dictionary.ts';
import {hasLegalMove} from '../legal-moves.ts';

describe('hasLegalMove', () => {
  const dictionary = createWordDictionary([
    'cat',
    'cot',
    'cut',
    'dog',
    'longer',
    'longet',
  ]);

  it('finds a legal move when one exists at the same length', () => {
    expect(hasLegalMove('cat', new Set(['cat']), dictionary)).toBe(true);
  });

  it('returns false when no same-length legal move exists', () => {
    expect(hasLegalMove('cat', new Set(['cat', 'cot', 'cut']), dictionary)).toBe(
      false,
    );
  });

  it('does not treat a different-length dictionary word as a legal move', () => {
    const onlyLonger = createWordDictionary(['longer', 'longet']);
    expect(hasLegalMove('cat', new Set(['cat']), onlyLonger)).toBe(false);
  });
});