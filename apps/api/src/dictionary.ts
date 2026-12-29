import {loadDictionarySync, type LoadedDictionary} from '@word-clash/dictionary';

/**
 * Single production dictionary in-process. Persisted sessions pin manifest `{ id, version }`;
 * mutations verify pins still match this manifest before using `dictionary` for validation.
 */
let cached: LoadedDictionary | null = null;

export function getProductionDictionary(): LoadedDictionary {
  if (!cached) {
    cached = loadDictionarySync();
  }

  return cached;
}