import {readFileSync} from 'node:fs';
import {
  parseDictionary,
  type WordDictionary,
} from '@word-clash/game-engine';
import {assertWordListMatchesManifest} from './content-version.ts';
import type {DictionaryManifest} from './manifest-types.ts';
import {getDictionaryManifest} from './manifest.ts';
import {getWordListPath} from './paths.ts';

export type LoadedDictionary = {
  dictionary: WordDictionary;
  manifest: DictionaryManifest;
};

export function loadDictionarySync(): LoadedDictionary {
  const manifest = getDictionaryManifest();
  const text = readFileSync(getWordListPath(), 'utf8');
  const dictionary = parseDictionary(text);

  if (dictionary.size === 0) {
    throw new Error('The production word list is empty.');
  }

  assertWordListMatchesManifest(
    text,
    manifest.version,
    manifest.wordCount,
    dictionary.size,
  );

  return {dictionary, manifest};
}