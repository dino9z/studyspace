import { useEffect, useState } from 'react';
import type { RoomTheme } from '../types';
import { getOfficialBackgroundCandidates } from '../constants/officialBackgrounds';

export function OfficialThemeVideo({
  theme,
  onFailed,
}: {
  theme: RoomTheme;
  onFailed: () => void;
}) {
  const candidates = getOfficialBackgroundCandidates(theme);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [theme]);

  useEffect(() => {
    if (candidates.length === 0) onFailed();
  }, [candidates.length, onFailed]);

  const src = candidates[index];
  if (!src) return null;

  return (
    <div className="custom-media-bg absolute inset-0">
      <video
        key={src}
        src={src}
        className="h-full w-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onError={() => {
          if (index + 1 < candidates.length) {
            setIndex((i) => i + 1);
          } else {
            onFailed();
          }
        }}
      />
      <div className="custom-media-scrim absolute inset-0" aria-hidden />
    </div>
  );
}
