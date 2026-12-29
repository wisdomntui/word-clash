import {createHash} from 'node:crypto';

export function sha256Prefix(contents: string): string {
  return createHash('sha256').update(contents).digest('hex').slice(0, 16);
}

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