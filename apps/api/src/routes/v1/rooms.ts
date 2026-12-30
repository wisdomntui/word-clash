import {Router} from 'express';
import type {RequestHandler} from 'express';
import type {RequestWithPlayer} from '../../middleware/require-bearer-auth.ts';
import {validateRequest} from '../../middleware/validate.ts';
import {
  createRoomBodySchema,
  joinRoomBodySchema,
  roomCodeParamsSchema,
  setRoomReadyBodySchema,
  updateRoomSettingsBodySchema,
} from '../../schemas/rooms.ts';
import type {RoomService} from '../../services/room-service.ts';

export interface RoomsRouterOptions {
  roomService: RoomService;
  requireBearerAuth: RequestHandler;
}

function roomCodeFromParams(params: {code?: string | string[]}): string {
  const value = params.code;
  const raw = Array.isArray(value) ? (value[0] ?? '') : (value ?? '');
  return raw.trim().toUpperCase();
}

export function createRoomsRouter(options: RoomsRouterOptions): Router {
  const router = Router();
  const {roomService, requireBearerAuth} = options;

  router.post(
    '/rooms',
    requireBearerAuth,
    validateRequest(createRoomBodySchema),
    async (req, res) => {
      const {player} = req as RequestWithPlayer;
      const room = await roomService.createRoom(player.id, req.body);
      res.status(201).json({room});
    },
  );

  router.post(
    '/rooms/join',
    requireBearerAuth,
    validateRequest(joinRoomBodySchema),
    async (req, res) => {
      const {player} = req as RequestWithPlayer;
      const room = await roomService.joinRoom(player.id, req.body.code);
      res.json({room});
    },
  );

  router.get(
    '/rooms/:code',
    requireBearerAuth,
    validateRequest(roomCodeParamsSchema, 'params'),
    async (req, res) => {
      const {player} = req as RequestWithPlayer;
      const code = roomCodeFromParams(req.params);
      const room = await roomService.getRoom(player.id, code);
      res.json({room});
    },
  );

  router.patch(
    '/rooms/:code/ready',
    requireBearerAuth,
    validateRequest(roomCodeParamsSchema, 'params'),
    validateRequest(setRoomReadyBodySchema),
    async (req, res) => {
      const {player} = req as RequestWithPlayer;
      const code = roomCodeFromParams(req.params);
      const room = await roomService.setReady(player.id, code, req.body.ready);
      res.json({room});
    },
  );

  router.patch(
    '/rooms/:code/settings',
    requireBearerAuth,
    validateRequest(roomCodeParamsSchema, 'params'),
    validateRequest(updateRoomSettingsBodySchema),
    async (req, res) => {
      const {player} = req as RequestWithPlayer;
      const code = roomCodeFromParams(req.params);
      const room = await roomService.updateSettings(
        player.id,
        code,
        req.body,
      );
      res.json({room});
    },
  );

  router.post(
    '/rooms/:code/leave',
    requireBearerAuth,
    validateRequest(roomCodeParamsSchema, 'params'),
    async (req, res) => {
      const {player} = req as RequestWithPlayer;
      const code = roomCodeFromParams(req.params);
      const room = await roomService.leaveRoom(player.id, code);
      if (!room) {
        res.status(204).send();
        return;
      }
      res.json({room});
    },
  );

  router.post(
    '/rooms/:code/start',
    requireBearerAuth,
    validateRequest(roomCodeParamsSchema, 'params'),
    async (req, res) => {
      const {player} = req as RequestWithPlayer;
      const code = roomCodeFromParams(req.params);
      const result = await roomService.startMatch(player.id, code);
      res.status(201).json(result);
    },
  );

  return router;
}