import express from 'express';
import {getProductionDictionary} from './dictionary.js';

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json());

const {manifest: dictionaryManifest} = getProductionDictionary();

app.get('/health', (_req: express.Request, res: express.Response) => {
  res.json({
    status: 'ok',
    service: 'word-clash-api',
  });
});

app.get('/dictionary', (_req: express.Request, res: express.Response) => {
  res.json({
    id: dictionaryManifest.id,
    version: dictionaryManifest.version,
    locale: dictionaryManifest.locale,
    scowlSize: dictionaryManifest.scowlSize,
    wordCount: dictionaryManifest.wordCount,
  });
});

app.listen(port, () => {
  console.log(`Word Clash API running at http://localhost:${port}`);
});
