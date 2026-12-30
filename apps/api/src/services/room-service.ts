import {Prisma, type PrismaClient} from '@prisma/client';
import {
  domainError,
  forbiddenError,
  HttpError,
  notFoundError,
} from '../errors/http-errors.ts';
import {generateRoomCode, normalizeRoomCode} from '../lib/room-code.ts';
import {getProductionDictionary} from '../dictionary.ts';
import {
  ROOM_STATUS_LOBBY,
  ROOM_STATUS_STARTING,
  type RoomDto,
  type RoomMemberDto,
} from '../lib/room-dto.ts';
import type {SessionDto} from '../lib/session-dto.ts';
import type {GameSessionService} from './game-session-service.ts';
import type {
  CreateRoomBody,
  UpdateRoomSettingsBody,
} from '../schemas/rooms.ts';

const MAX_ROOM_MEMBERS = 6;
const ROOM_CODE_CREATE_ATTEMPTS = 8;

type RoomWithMembers = Prisma.RoomGetPayload<{
  include: {
    members: {
      include: {player: true};
      orderBy: {joinedAt: 'asc'};
    };
  };
}>;

function toRoomDto(room: RoomWithMembers): RoomDto {
  const members: RoomMemberDto[] = room.members.map((member) => ({
    playerId: member.playerId,
    displayName: member.player.displayName,
    isHost: member.playerId === room.hostPlayerId,
    isReady: member.isReady,
    joinedAt: member.joinedAt.toISOString(),
  }));

  return {
    code: room.code,
    status: room.status as RoomDto['status'],
    hostPlayerId: room.hostPlayerId,
    ...(room.matchSessionId ? {matchSessionId: room.matchSessionId} : {}),
    settings: {
      roundsToPlay: room.roundsToPlay,
      turnSeconds: room.turnSeconds,
    },
    members,
    updatedAt: room.updatedAt.toISOString(),
  };
}

export interface StartMatchResult {
  room: RoomDto;
  sessionId: string;
  session: SessionDto;
}

export class RoomService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly gameSessionService: GameSessionService,
  ) {}

  async createRoom(
    playerId: string,
    input: CreateRoomBody,
  ): Promise<RoomDto> {
    await this.assertPlayerNotInAnotherLobby(playerId);

    for (let attempt = 0; attempt < ROOM_CODE_CREATE_ATTEMPTS; attempt++) {
      const code = generateRoomCode();
      try {
        const room = await this.prisma.room.create({
          data: {
            code,
            hostPlayerId: playerId,
            status: ROOM_STATUS_LOBBY,
            roundsToPlay: input.roundsToPlay,
            turnSeconds: input.turnSeconds,
            members: {
              create: {
                playerId,
                isReady: false,
              },
            },
          },
          include: this.roomInclude(),
        });
        return toRoomDto(room);
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2002'
        ) {
          continue;
        }
        throw error;
      }
    }

    throw new Error('Failed to allocate a unique room code');
  }

  async joinRoom(playerId: string, rawCode: string): Promise<RoomDto> {
    const code = normalizeRoomCode(rawCode);

    await this.prisma.$transaction(async (tx) => {
      const room = await tx.room.findFirst({
        where: {code, status: ROOM_STATUS_LOBBY},
        select: {id: true},
      });
      if (!room) {
        throw notFoundError(`Room ${code} was not found`);
      }

      const existingMembership = await tx.roomMember.findUnique({
        where: {
          roomId_playerId: {
            roomId: room.id,
            playerId,
          },
        },
      });
      if (existingMembership) {
        return;
      }

      const otherLobby = await tx.roomMember.findFirst({
        where: {
          playerId,
          room: {status: ROOM_STATUS_LOBBY, id: {not: room.id}},
        },
      });
      if (otherLobby) {
        throw domainError(
          409,
          'ALREADY_IN_ROOM',
          'You are already in another lobby',
        );
      }

      const memberCount = await tx.roomMember.count({
        where: {roomId: room.id},
      });
      if (memberCount >= MAX_ROOM_MEMBERS) {
        throw domainError(409, 'ROOM_FULL', 'This room is full');
      }

      await tx.roomMember.create({
        data: {
          roomId: room.id,
          playerId,
          isReady: false,
        },
      });
    });

    const updated = await this.requireLobbyRoomForMember(playerId, code);
    return toRoomDto(updated);
  }

  async getRoom(playerId: string, rawCode: string): Promise<RoomDto> {
    const code = normalizeRoomCode(rawCode);
    const room = await this.requireActiveRoomForMember(playerId, code);
    return toRoomDto(room);
  }

  async startMatch(hostPlayerId: string, rawCode: string): Promise<StartMatchResult> {
    const code = normalizeRoomCode(rawCode);
    const room = await this.requireActiveRoomForMember(hostPlayerId, code);

    if (room.status !== ROOM_STATUS_LOBBY) {
      throw domainError(409, 'ROOM_ALREADY_STARTED', 'This match has already started');
    }

    if (room.hostPlayerId !== hostPlayerId) {
      throw forbiddenError('Only the host can start the match');
    }

    if (room.members.length < 2) {
      throw domainError(
        409,
        'NOT_ENOUGH_PLAYERS',
        'At least 2 players are required to start',
      );
    }

    if (!room.members.every((member) => member.isReady)) {
      throw domainError(
        409,
        'NOT_ALL_READY',
        'All players must be ready before starting',
      );
    }

    const players = room.members.map((member) => ({
      id: member.playerId,
      name: member.player.displayName,
    }));

    const created = await this.gameSessionService.createSession({
      players,
      roundsToPlay: room.roundsToPlay,
    });

    const {manifest} = getProductionDictionary();
    const linked = await this.prisma.room.updateMany({
      where: {id: room.id, status: ROOM_STATUS_LOBBY},
      data: {
        matchSessionId: created.sessionId,
        status: ROOM_STATUS_STARTING,
      },
    });

    if (linked.count === 0) {
      await this.discardCreatedSession(created.sessionId);
      throw domainError(409, 'ROOM_ALREADY_STARTED', 'This match has already started');
    }

    const updated = await this.findActiveRoomByCode(code);
    if (!updated) {
      await this.discardCreatedSession(created.sessionId);
      throw new HttpError(
        500,
        'ROOM_START_FAILED',
        'Room was not found after starting the match',
      );
    }

    if (
      created.sessionId !== updated.matchSessionId ||
      updated.matchSessionId === null
    ) {
      await this.discardCreatedSession(created.sessionId);
      throw new HttpError(
        500,
        'ROOM_START_FAILED',
        'Room session link failed after start',
      );
    }

    const stored = await this.prisma.matchSession.findUnique({
      where: {id: created.sessionId},
      select: {dictionaryId: true, dictionaryVersion: true},
    });
    if (
      !stored ||
      stored.dictionaryId !== manifest.id ||
      stored.dictionaryVersion !== manifest.version
    ) {
      await this.discardCreatedSession(created.sessionId);
      throw new HttpError(
        503,
        'DICTIONARY_MISMATCH',
        'Session dictionary pin missing after room start',
      );
    }

    return {
      room: toRoomDto(updated),
      sessionId: created.sessionId,
      session: created.session,
    };
  }

  async setReady(
    playerId: string,
    rawCode: string,
    ready: boolean,
  ): Promise<RoomDto> {
    const code = normalizeRoomCode(rawCode);
    const room = await this.requireLobbyRoomForMember(playerId, code);

    await this.prisma.roomMember.update({
      where: {
        roomId_playerId: {
          roomId: room.id,
          playerId,
        },
      },
      data: {isReady: ready},
    });

    const updated = await this.requireLobbyRoomForMember(playerId, code);
    return toRoomDto(updated);
  }

  async updateSettings(
    playerId: string,
    rawCode: string,
    input: UpdateRoomSettingsBody,
  ): Promise<RoomDto> {
    const code = normalizeRoomCode(rawCode);
    const room = await this.requireLobbyRoomForMember(playerId, code);

    if (room.hostPlayerId !== playerId) {
      throw forbiddenError('Only the host can change lobby settings');
    }

    await this.prisma.$transaction([
      this.prisma.room.update({
        where: {id: room.id},
        data: {
          ...(input.roundsToPlay !== undefined
            ? {roundsToPlay: input.roundsToPlay}
            : {}),
          ...(input.turnSeconds !== undefined
            ? {turnSeconds: input.turnSeconds}
            : {}),
        },
      }),
      this.prisma.roomMember.updateMany({
        where: {roomId: room.id},
        data: {isReady: false},
      }),
    ]);

    const updated = await this.requireLobbyRoomForMember(playerId, code);
    return toRoomDto(updated);
  }

  async leaveRoom(
    playerId: string,
    rawCode: string,
  ): Promise<RoomDto | null> {
    const code = normalizeRoomCode(rawCode);
    const room = await this.prisma.room.findFirst({
      where: {code},
      include: this.roomInclude(),
    });
    if (!room) {
      throw notFoundError(`Room ${code} was not found`);
    }
    if (room.status === ROOM_STATUS_STARTING) {
      throw domainError(
        409,
        'MATCH_STARTING',
        'Cannot leave the room after the match has started',
      );
    }
    if (room.status !== ROOM_STATUS_LOBBY) {
      throw notFoundError(`Room ${code} was not found`);
    }

    const membership = room.members.find(
      (member) => member.playerId === playerId,
    );
    if (!membership) {
      throw forbiddenError('You are not a member of this room');
    }

    await this.prisma.roomMember.delete({
      where: {id: membership.id},
    });

    const remaining = await this.prisma.roomMember.findMany({
      where: {roomId: room.id},
      orderBy: {joinedAt: 'asc'},
    });

    if (remaining.length === 0) {
      await this.prisma.room.delete({where: {id: room.id}});
      return null;
    }

    const hostChanged = room.hostPlayerId === playerId;
    if (hostChanged) {
      await this.prisma.$transaction([
        this.prisma.room.update({
          where: {id: room.id},
          data: {hostPlayerId: remaining[0]!.playerId},
        }),
        this.prisma.roomMember.updateMany({
          where: {roomId: room.id},
          data: {isReady: false},
        }),
      ]);
    }

    const updated = await this.findLobbyRoomByCode(code);
    return updated ? toRoomDto(updated) : null;
  }

  private roomInclude() {
    return {
      members: {
        include: {player: true},
        orderBy: {joinedAt: 'asc' as const},
      },
    };
  }

  private async findLobbyRoomByCode(
    code: string,
  ): Promise<RoomWithMembers | null> {
    return this.prisma.room.findFirst({
      where: {code, status: ROOM_STATUS_LOBBY},
      include: this.roomInclude(),
    });
  }

  private async findActiveRoomByCode(
    code: string,
  ): Promise<RoomWithMembers | null> {
    return this.prisma.room.findFirst({
      where: {
        code,
        status: {in: [ROOM_STATUS_LOBBY, ROOM_STATUS_STARTING]},
      },
      include: this.roomInclude(),
    });
  }

  private async requireLobbyRoomForMember(
    playerId: string,
    code: string,
  ): Promise<RoomWithMembers> {
    const room = await this.findLobbyRoomByCode(code);
    if (!room) {
      throw notFoundError(`Room ${code} was not found`);
    }

    return this.assertRoomMember(room, playerId);
  }

  private async requireActiveRoomForMember(
    playerId: string,
    code: string,
  ): Promise<RoomWithMembers> {
    const room = await this.findActiveRoomByCode(code);
    if (!room) {
      throw notFoundError(`Room ${code} was not found`);
    }

    return this.assertRoomMember(room, playerId);
  }

  private assertRoomMember(
    room: RoomWithMembers,
    playerId: string,
  ): RoomWithMembers {
    const isMember = room.members.some(
      (member) => member.playerId === playerId,
    );
    if (!isMember) {
      throw forbiddenError('You are not a member of this room');
    }

    return room;
  }

  private async discardCreatedSession(sessionId: string): Promise<void> {
    await this.prisma.matchSession
      .delete({where: {id: sessionId}})
      .catch(() => undefined);
  }

  private async assertPlayerNotInAnotherLobby(playerId: string): Promise<void> {
    const existing = await this.prisma.roomMember.findFirst({
      where: {
        playerId,
        room: {status: ROOM_STATUS_LOBBY},
      },
    });
    if (existing) {
      throw domainError(
        409,
        'ALREADY_IN_ROOM',
        'Leave your current lobby before creating a new room',
      );
    }
  }
}