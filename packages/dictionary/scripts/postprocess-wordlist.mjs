/**
 * Post-process a plain newline-separated word list into the committed dataset.
 *
 * Usage:
 *   node scripts/postprocess-wordlist.mjs <input-path>
 *   cat upstream.txt | node scripts/postprocess-wordlist.mjs
 *
 * Writes data/en-gb-ise-scowl-60.txt and updates manifest.json.
 */
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packageRoot = path.resolve(__dirname, '..');
const dataFileName = 'en-gb-ise-scowl-60.txt';
const dataPath = path.join(packageRoot, 'data', dataFileName);
const manifestPath = path.join(packageRoot, 'manifest.json');

const ALPHA_ONLY = /^[a-z]+$/;

function sha256Prefix(fileContents) {
  return createHash('sha256').update(fileContents).digest('hex').slice(0, 16);
}

function postprocessLines(contents) {
  const words = new Set();

  for (const rawLine of contents.split(/\r?\n/)) {
    const word = rawLine.trim().toLowerCase();
    if (!word || !ALPHA_ONLY.test(word)) {
      continue;
    }

    words.add(word);
  }

  return [...words].sort((a, b) => a.localeCompare(b));
}

const inputPath = process.argv[2];
const inputContents = inputPath
  ? readFileSync(inputPath, 'utf8')
  : readFileSync(0, 'utf8');

const words = postprocessLines(inputContents);
const body = `${words.join('\n')}\n`;
writeFileSync(dataPath, body, 'utf8');

const version = sha256Prefix(body);
const existingManifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

const manifest = {
  ...existingManifest,
  version,
  wordCount: words.length,
  generatedAt: new Date().toISOString().slice(0, 10),
  generationMethod: 'esdb-word-list-60-B-1',
  upstreamRelease: existingManifest.upstreamRelease ?? 'rel-2026.02.25',
  upstreamAsset:
    existingManifest.upstreamAsset ??
    'en-wl/wordlist ESDB (scowl.db from rel-2026.02.25)',
  dataFile: dataFileName,
};

writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

console.log(
  `Wrote ${words.length} words to ${path.relative(packageRoot, dataPath)} (version ${version})`,
);