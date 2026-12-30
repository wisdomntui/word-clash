import type {PrismaClient} from '@prisma/client';
import {
  generateGuestAuthToken,
  hashGuestAuthToken,
} from '../lib/auth-token.ts';
import {toPlayerDto, type PlayerDto} from '../lib/player-dto.ts';

export interface GuestAuthResult {
  player: PlayerDto;
  token: string;
}

export class GuestAuthService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly authTokenPepper: string,
  ) {}

  async createGuest(displayName: string): Promise<GuestAuthResult> {
    const token = generateGuestAuthToken();
    const tokenHash = hashGuestAuthToken(token, this.authTokenPepper);

    const player = await this.prisma.player.create({
      data: {
        displayName,
        tokenHash,
      },
    });

    return {
      player: toPlayerDto(player),
      token,
    };
  }

  async findPlayerByToken(token: string): Promise<PlayerDto | null> {
    const tokenHash = hashGuestAuthToken(token, this.authTokenPepper);
    const player = await this.prisma.player.findUnique({
      where: {tokenHash},
    });

    if (!player) {
      return null;
    }

    return toPlayerDto(player);
  }
}