import {readFileSync} from 'node:fs';
import {getDictionaryManifest} from './manifest.ts';
import {loadDictionaryFromText, type LoadedDictionary} from './load-from-text.ts';
import {getWordListPath} from './paths.ts';

export type {LoadedDictionary} from './load-from-text.ts';

export function loadDictionarySync(): LoadedDictionary {
  const manifest = getDictionaryManifest();
  const text = readFileSync(getWordListPath(), 'utf8');
  return loadDictionaryFromText(text, manifest);
}