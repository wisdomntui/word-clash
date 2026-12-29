import {Router} from 'express';
import {getProductionDictionary} from '../dictionary.ts';

export function createHealthRouter(): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'word-clash-api',
    });
  });

  router.get('/ready', (_req, res) => {
    try {
      getProductionDictionary();
      res.json({
        status: 'ready',
        service: 'word-clash-api',
      });
    } catch {
      res.status(503).json({
        status: 'not_ready',
        service: 'word-clash-api',
      });
    }
  });

  return router;
}
