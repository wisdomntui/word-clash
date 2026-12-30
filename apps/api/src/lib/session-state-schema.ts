import {z} from 'zod';

const playerSchema = z.object({
  id: z.string(),
  name: z.string(),
});

const serializedRoundSchema = z.object({
  players: z.array(playerSchema),
  currentWord: z.string(),
  usedWords: z.array(z.string()),
  eliminatedPlayerIds: z.array(z.string()),
  activePlayerIndex: z.number().int().nonnegative(),
  status: z.enum(['active', 'completed']),
  winnerId: z.string().nullable(),
  endReason: z.enum(['winner', 'stalemate']).nullable(),
  eliminatedPlayerOrder: z.array(z.string()),
});

const serializedMatchSchema = z.object({
  players: z.array(playerSchema),
  scores: z.record(z.string(), z.number()),
  roundsToPlay: z.number().int().positive(),
  roundsPlayed: z.number().int().nonnegative(),
  status: z.enum(['active', 'completed']),
  winnerId: z.string().nullable(),
  suddenDeath: z.boolean(),
  recordedRoundInstanceIds: z.array(z.string()),
});

export const serializedGameSessionSchema = z.object({
  match: serializedMatchSchema,
  phase: z.enum(['awaiting-round', 'round-active', 'match-complete']),
  currentRound: serializedRoundSchema.nullable(),
  lastCompletedRound: serializedRoundSchema.nullable().optional(),
  activeRoundInstanceId: z.string().nullable(),
  nextRoundInstanceSequence: z.number().int().positive(),
});

export type ValidatedSerializedGameSession = z.infer<
  typeof serializedGameSessionSchema
>;