import manifest from '@word-clash/dictionary/manifest.json';
import dictionaryText from '@word-clash/dictionary/wordlist?raw';
import type {DictionaryManifest} from '@word-clash/dictionary';
import {
  loadDictionaryFromText,
  type LoadedDictionary,
} from '@word-clash/dictionary/load-from-text';

let cached: LoadedDictionary | null = null;

function loadProductionDictionary(): LoadedDictionary {
  if (!cached) {
    cached = loadDictionaryFromText(
      dictionaryText,
      manifest as DictionaryManifest,
    );
  }
  return cached;
}

export function loadDictionary(): LoadedDictionary['dictionary'] {
  return loadProductionDictionary().dictionary;
}

export function getLocalDictionaryManifest(): DictionaryManifest {
  return loadProductionDictionary().manifest;
}