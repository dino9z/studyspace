import type { RoomTheme } from '../types';

/** Bundled loops in public/backgrounds/ */
export const OFFICIAL_BACKGROUND_VIDEOS: Record<RoomTheme, readonly string[]> = {
  rainy: ['/backgrounds/rainy-forest.mp4'],
  cafe: ['/backgrounds/cafe.mp4'],
  night: ['/backgrounds/night-sky.mp4'],
  zen: ['/backgrounds/bamboos.mp4'],
};

export function getOfficialBackgroundCandidates(theme: RoomTheme): string[] {
  return [...OFFICIAL_BACKGROUND_VIDEOS[theme]];
}
