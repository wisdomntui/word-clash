import {Router} from 'express';
import {getProductionDictionary} from '../../dictionary.ts';

export function createDictionaryRouter(): Router {
  const router = Router();

  router.get('/dictionary', (_req, res) => {
    const {manifest} = getProductionDictionary();

    res.json({
      id: manifest.id,
      version: manifest.version,
      locale: manifest.locale,
      scowlSize: manifest.scowlSize,
      wordCount: manifest.wordCount,
    });
  });

  return router;
}
