import type {PrismaClient} from '@prisma/client';
import {Router} from 'express';
import {assertDatabaseReady} from '../db/prisma.ts';
import {getProductionDictionary} from '../dictionary.ts';

export function createHealthRouter(prisma: PrismaClient): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'word-clash-api',
    });
  });

  router.get('/ready', async (_req, res) => {
    try {
      getProductionDictionary();
      await assertDatabaseReady(prisma);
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