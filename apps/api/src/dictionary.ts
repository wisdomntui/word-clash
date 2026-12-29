import {loadDictionarySync, type LoadedDictionary} from '@word-clash/dictionary';

/** Online matches will pin `{ id, version }` from this manifest when persistence exists. */
let cached: LoadedDictionary | null = null;

export function getProductionDictionary(): LoadedDictionary {
  if (!cached) {
    cached = loadDictionarySync();
  }

  return cached;
}