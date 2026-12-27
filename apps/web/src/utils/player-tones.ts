export const playerAvatarTones = [
  'bg-primary/15 text-primary',
  'bg-warning/15 text-warning',
  'bg-accent/20 text-text',
  'bg-success/15 text-success',
  'bg-danger/15 text-danger',
  'bg-surface-muted text-text',
] as const;

export function playerAvatarTone(index: number): string {
  return playerAvatarTones[index % playerAvatarTones.length] ?? playerAvatarTones[0];
}
