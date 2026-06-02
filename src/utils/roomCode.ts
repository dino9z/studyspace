/** Generates a random 6-digit numeric room code. */
export function generateRoomCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function isValidRoomCode(code: string): boolean {
  return /^\d{6}$/.test(code);
}
