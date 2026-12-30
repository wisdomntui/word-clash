import type {PrismaClient} from '@prisma/client';
import {createPrismaClient} from '../db/prisma.ts';
import {PrismaSessionStore} from '../services/prisma-session-store.ts';

let prisma: PrismaClient | null = null;

export function getTestPrisma(): PrismaClient {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      'DATABASE_URL is not set. API integration tests require Docker for Testcontainers.',
    );
  }

  if (!prisma) {
    prisma = createPrismaClient(databaseUrl);
  }

  return prisma;
}

export function getTestSessionStore(): PrismaSessionStore {
  return new PrismaSessionStore(getTestPrisma());
}

export async function resetTestDatabase(): Promise<void> {
  const client = getTestPrisma();
  await client.matchEvent.deleteMany();
  await client.matchSession.deleteMany();
  await client.roomMember.deleteMany();
  await client.room.deleteMany();
  await client.player.deleteMany();
}