import {
  parseDictionary,
  type WordDictionary,
} from '@word-clash/game-engine';
import {assertWordListMatchesManifest} from './content-version.ts';
import type {DictionaryManifest} from './manifest-types.ts';

export type LoadedDictionary = {
  dictionary: WordDictionary;
  manifest: DictionaryManifest;
};

/**
 * Parse and verify word-list text against a manifest (no filesystem I/O).
 * Used by the API via {@link loadDictionarySync} and by the web app with bundled text.
 */
export function loadDictionaryFromText(
  wordListText: string,
  manifest: DictionaryManifest,
): LoadedDictionary {
  const dictionary = parseDictionary(wordListText);

  if (dictionary.size === 0) {
    throw new Error('The production word list is empty.');
  }

  assertWordListMatchesManifest(
    wordListText,
    manifest.version,
    manifest.wordCount,
    dictionary.size,
  );

  return {dictionary, manifest};
}