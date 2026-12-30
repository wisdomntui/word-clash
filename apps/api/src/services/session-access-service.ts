import type {PrismaClient} from '@prisma/client';
import {forbiddenError} from '../errors/http-errors.ts';

export class SessionAccessService {
  constructor(private readonly prisma: PrismaClient) {}

  async isRoomLinkedSession(sessionId: string): Promise<boolean> {
    const count = await this.prisma.room.count({
      where: {matchSessionId: sessionId},
    });
    return count > 0;
  }

  async getLinkedRoomHostPlayerId(
    sessionId: string,
  ): Promise<string | undefined> {
    const room = await this.prisma.room.findFirst({
      where: {matchSessionId: sessionId},
      select: {hostPlayerId: true},
    });
    return room?.hostPlayerId;
  }

  async assertLinkedRoomHost(sessionId: string, playerId: string): Promise<void> {
    const hostPlayerId = await this.getLinkedRoomHostPlayerId(sessionId);
    if (hostPlayerId && hostPlayerId !== playerId) {
      throw forbiddenError('Only the host can start a round in an online match');
    }
  }

  async assertPlayerIsSessionParticipant(
    sessionId: string,
    playerId: string,
  ): Promise<void> {
    const membership = await this.prisma.roomMember.findFirst({
      where: {
        playerId,
        room: {matchSessionId: sessionId},
      },
    });
    if (!membership) {
      throw forbiddenError('You are not a participant in this match');
    }
  }
}