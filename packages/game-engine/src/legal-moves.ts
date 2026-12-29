import {validateMove} from './validate-move.ts';
import type {WordDictionary} from './dictionary.ts';
import {normalizeWord} from './word-history.ts';

export function hasLegalMove(
  currentWord: string,
  usedWords: ReadonlySet<string>,
  dictionary: WordDictionary,
): boolean {
  const targetLength = normalizeWord(currentWord).length;

  for (const word of dictionary) {
    if (word.length !== targetLength) {
      continue;
    }
    const result = validateMove({
      currentWord,
      nextWord: word,
      usedWords,
      dictionary,
    });

    if (result.valid) {
      return true;
    }
  }

  return false;
}
