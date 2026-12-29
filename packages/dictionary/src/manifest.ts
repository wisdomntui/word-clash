import {readFileSync} from 'node:fs';
import type {DictionaryManifest} from './manifest-types.ts';
import {getManifestPath} from './paths.ts';

export function getDictionaryManifest(): DictionaryManifest {
  const contents = readFileSync(getManifestPath(), 'utf8');
  return JSON.parse(contents) as DictionaryManifest;
}