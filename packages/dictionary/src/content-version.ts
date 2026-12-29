import {sha256Prefix} from './sha256.ts';

export {sha256Prefix} from './sha256.ts';

export function assertWordListMatchesManifest(
  fileContents: string,
  manifestVersion: string,
  manifestWordCount: number,
  parsedWordCount: number,
): void {
  const actualVersion = sha256Prefix(fileContents);
  if (actualVersion !== manifestVersion) {
    throw new Error('Word list does not match manifest version.');
  }

  if (parsedWordCount !== manifestWordCount) {
    throw new Error('Word list entry count does not match manifest wordCount.');
  }
}