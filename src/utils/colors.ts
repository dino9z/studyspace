const PALETTE = [
  '#7c9a92',
  '#c4a484',
  '#9b8aa8',
  '#6b8cae',
  '#b5838d',
  '#a4b494',
];

export function pickMemberColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return PALETTE[Math.abs(hash) % PALETTE.length];
}
