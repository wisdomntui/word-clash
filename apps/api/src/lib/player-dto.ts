export interface PlayerDto {
  id: string;
  displayName: string;
  createdAt: string;
}

export function toPlayerDto(player: {
  id: string;
  displayName: string;
  createdAt: Date;
}): PlayerDto {
  return {
    id: player.id,
    displayName: player.displayName,
    createdAt: player.createdAt.toISOString(),
  };
}