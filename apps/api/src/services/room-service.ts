import {Prisma, type PrismaClient} from '@prisma/client';
import {
  domainError,
  forbiddenError,
  notFoundError,
} from '../errors/http-errors.ts';
import {generateRoomCode, normalizeRoomCode} from '../lib/room-code.ts';
import {
  ROOM_STATUS_LOBBY,
  type RoomDto,
  type RoomMemberDto,
} from '../lib/room-dto.ts';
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
    settings: {
      roundsToPlay: room.roundsToPlay,
      turnSeconds: room.turnSeconds,
    },
    members,
    updatedAt: room.updatedAt.toISOString(),
  };
}

export class RoomService {
  constructor(private readonly prisma: PrismaClient) {}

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
    const room = await this.requireLobbyRoomForMember(playerId, code);
    return toRoomDto(room);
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
    const room = await this.findLobbyRoomByCode(code);
    if (!room) {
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

  private async requireLobbyRoomForMember(
    playerId: string,
    code: string,
  ): Promise<RoomWithMembers> {
    const room = await this.findLobbyRoomByCode(code);
    if (!room) {
      throw notFoundError(`Room ${code} was not found`);
    }

    const isMember = room.members.some(
      (member) => member.playerId === playerId,
    );
    if (!isMember) {
      throw forbiddenError('You are not a member of this room');
    }

    return room;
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