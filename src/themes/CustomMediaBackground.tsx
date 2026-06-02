import { useState } from 'react';
import type { BackgroundMediaKind } from '../utils/backgroundMedia';

export function CustomMediaBackground({
  url,
  kind,
  onFailed,
}: {
  url: string;
  kind: BackgroundMediaKind;
  onFailed?: () => void;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) return null;

  const handleError = () => {
    setFailed(true);
    onFailed?.();
  };

  return (
    <div className="custom-media-bg absolute inset-0">
      {kind === 'video' ? (
        <video
          key={url}
          src={url}
          className="h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onError={handleError}
        />
      ) : (
        <img
          key={url}
          src={url}
          alt=""
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
          onError={handleError}
        />
      )}
      <div className="custom-media-scrim absolute inset-0" aria-hidden />
    </div>
  );
}
