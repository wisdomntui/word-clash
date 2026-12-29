import {z} from 'zod';

const playerSchema = z.object({
  id: z.string().trim().min(1, 'Player id is required'),
  name: z.string().trim().min(1, 'Player name is required'),
});

export const createSessionBodySchema = z
  .object({
    players: z
      .array(playerSchema)
      .min(2, 'A match requires between 2 and 6 players')
      .max(6, 'A match requires between 2 and 6 players'),
    roundsToPlay: z.number().int().positive(),
  })
  .superRefine((value, ctx) => {
    const ids = value.players.map((player) => player.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['players'],
        message: 'Player IDs must be unique',
      });
    }
  });

export const sessionIdParamsSchema = z.object({
  sessionId: z.string().trim().min(1, 'Session id is required'),
});

export const startRoundBodySchema = z.object({
  startingWord: z.string().trim().min(1, 'Starting word is required'),
});

export const submitMoveBodySchema = z.object({
  playerId: z.string().trim().min(1, 'Player id is required'),
  word: z.string().trim().min(1, 'Word is required'),
});

export type CreateSessionBody = z.infer<typeof createSessionBodySchema>;
export type StartRoundBody = z.infer<typeof startRoundBodySchema>;
export type SubmitMoveBody = z.infer<typeof submitMoveBodySchema>;
