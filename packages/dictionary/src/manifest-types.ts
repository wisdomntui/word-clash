export type DictionaryManifest = {
  id: string;
  version: string;
  locale: string;
  scowlSize: number;
  wordCount: number;
  generatedAt: string;
  generationMethod: string;
  upstreamRelease: string;
  upstreamAsset: string;
  dataFile: string;
};