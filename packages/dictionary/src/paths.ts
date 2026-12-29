import path from 'node:path';
import {fileURLToPath} from 'node:url';

export function getPackageRoot(): string {
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
}

export function getWordListPath(): string {
  return path.join(getPackageRoot(), 'data', 'en-gb-ise-scowl-60.txt');
}

export function getManifestPath(): string {
  return path.join(getPackageRoot(), 'manifest.json');
}