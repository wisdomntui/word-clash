import {z} from 'zod';

export const createGuestAuthBodySchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, 'displayName is required')
    .max(32, 'displayName must be at most 32 characters'),
});

export type CreateGuestAuthBody = z.infer<typeof createGuestAuthBodySchema>;