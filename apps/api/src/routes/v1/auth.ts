import {Router} from 'express';
import type {RequestHandler} from 'express';
import {validateRequest} from '../../middleware/validate.ts';
import {createGuestAuthBodySchema} from '../../schemas/auth.ts';
import type {GuestAuthService} from '../../services/guest-auth-service.ts';
import type {RequestWithPlayer} from '../../middleware/require-bearer-auth.ts';

export interface AuthRouterOptions {
  guestAuth: GuestAuthService;
  requireBearerAuth: RequestHandler;
}

export function createAuthRouter(options: AuthRouterOptions): Router {
  const router = Router();
  const {guestAuth} = options;

  router.post(
    '/auth/guest',
    validateRequest(createGuestAuthBodySchema),
    async (req, res) => {
      const result = await guestAuth.createGuest(req.body.displayName);
      res.status(201).json(result);
    },
  );

  router.get('/auth/me', options.requireBearerAuth, (req, res) => {
    const {player} = req as RequestWithPlayer;
    res.json({player});
  });

  return router;
}