import {z} from 'zod';
import {ROOM_CODE_LENGTH} from '../lib/room-code.ts';

export const ROUND_OPTIONS = [3, 5, 10] as const;
export const TURN_SECONDS_OPTIONS = [10, 15, 20, 30] as const;

const roundsToPlaySchema = z.union([
  z.literal(3),
  z.literal(5),
  z.literal(10),
]);

const turnSecondsSchema = z.union([
  z.literal(10),
  z.literal(15),
  z.literal(20),
  z.literal(30),
]);

export const createRoomBodySchema = z.object({
  roundsToPlay: roundsToPlaySchema.default(5),
  turnSeconds: turnSecondsSchema.default(15),
});

const roomCodeSchema = z
  .string()
  .trim()
  .min(ROOM_CODE_LENGTH, 'Room code is required')
  .max(ROOM_CODE_LENGTH)
  .transform((value) => value.toUpperCase());

export const joinRoomBodySchema = z.object({
  code: roomCodeSchema,
});

export const roomCodeParamsSchema = z.object({
  code: roomCodeSchema,
});

export const setRoomReadyBodySchema = z.object({
  ready: z.boolean(),
});

export const updateRoomSettingsBodySchema = z
  .object({
    roundsToPlay: roundsToPlaySchema.optional(),
    turnSeconds: turnSecondsSchema.optional(),
  })
  .refine(
    (value) =>
      value.roundsToPlay !== undefined || value.turnSeconds !== undefined,
    {message: 'At least one setting must be provided'},
  );

export type CreateRoomBody = z.infer<typeof createRoomBodySchema>;
export type JoinRoomBody = z.infer<typeof joinRoomBodySchema>;
export type UpdateRoomSettingsBody = z.infer<
  typeof updateRoomSettingsBodySchema
>;