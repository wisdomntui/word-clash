const ONLINE_DISPLAY_NAME_KEY = 'word-clash-online-display-name';

export function readPreferredDisplayName(): string {
  try {
    return localStorage.getItem(ONLINE_DISPLAY_NAME_KEY) ?? '';
  } catch {
    return '';
  }
}

export function persistPreferredDisplayName(displayName: string): void {
  try {
    localStorage.setItem(ONLINE_DISPLAY_NAME_KEY, displayName.trim());
  } catch {
    // ignore quota / private mode
  }
}