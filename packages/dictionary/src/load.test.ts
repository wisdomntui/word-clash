import {readFileSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import {isDictionaryWord} from '@word-clash/game-engine';
import {assertWordListMatchesManifest} from './content-version.ts';
import {sha256Prefix} from './sha256.ts';
import {getDictionaryManifest} from './manifest.ts';
import {loadDictionaryFromText} from './load-from-text.ts';
import {loadDictionarySync} from './load.ts';
import {getWordListPath} from './paths.ts';

describe('assertWordListMatchesManifest', () => {
  it('throws when the content hash does not match', () => {
    expect(() =>
      assertWordListMatchesManifest('cat\n', 'deadbeef00000000', 1, 1),
    ).toThrow('Word list does not match manifest version.');
  });

  it('throws when parsed count does not match manifest wordCount', () => {
    const body = 'cat\n';
    const version = sha256Prefix(body);
    expect(() =>
      assertWordListMatchesManifest(body, version, 99, 1),
    ).toThrow('Word list entry count does not match manifest wordCount.');
  });
});

describe('production dictionary', () => {
  it('manifest hash matches the committed word list file', () => {
    const manifest = getDictionaryManifest();
    const fileContents = readFileSync(getWordListPath(), 'utf8');
    expect(manifest.version).toBe(sha256Prefix(fileContents));
    expect(manifest.wordCount).toBe(
      fileContents.trimEnd().split('\n').filter(Boolean).length,
    );
    expect(manifest.generationMethod).toBe('esdb-word-list-60-B-1');
  });

  it('loadDictionaryFromText matches loadDictionarySync for the committed list', () => {
    const manifest = getDictionaryManifest();
    const fileContents = readFileSync(getWordListPath(), 'utf8');
    const fromText = loadDictionaryFromText(fileContents, manifest);
    const fromDisk = loadDictionarySync();
    expect(fromText.manifest).toEqual(fromDisk.manifest);
    expect(fromText.dictionary.size).toBe(fromDisk.dictionary.size);
  });

  it('loads an expanded ESDB word list', () => {
    const {dictionary, manifest} = loadDictionarySync();
    expect(manifest.id).toBe('scowl-en-gb-ise-60');
    expect(manifest.locale).toBe('en-GB-ise');
    expect(manifest.scowlSize).toBe(60);
    expect(dictionary.size).toBeGreaterThan(80_000);
    expect(dictionary.size).toBe(manifest.wordCount);
  });

  it('accepts British spellings, inflections, and E2E chain words', () => {
    const {dictionary} = loadDictionarySync();
    expect(isDictionaryWord('cat', dictionary)).toBe(true);
    expect(isDictionaryWord('cats', dictionary)).toBe(true);
    expect(isDictionaryWord('cot', dictionary)).toBe(true);
    expect(isDictionaryWord('cut', dictionary)).toBe(true);
    expect(isDictionaryWord('colour', dictionary)).toBe(true);
    expect(isDictionaryWord('colours', dictionary)).toBe(true);
    expect(isDictionaryWord('COLOR', dictionary)).toBe(false);
    expect(isDictionaryWord('color', dictionary)).toBe(false);
    expect(isDictionaryWord('organizing', dictionary)).toBe(false);
    expect(isDictionaryWord('notawordxyz', dictionary)).toBe(false);
  });
});