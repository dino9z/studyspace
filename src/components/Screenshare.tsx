import { useEffect, useRef, useState } from 'react';
import { useScreenshare } from '../hooks/useScreenshare';
import { Panel } from './ui/Panel';

export function ScreensharePanel({
  collapsed,
  onToggle,
  onToast,
}: {
  collapsed: boolean;
  onToggle: () => void;
  onToast: (msg: string) => void;
}) {
  const {
    allowed,
    isSharing,
    activeSharer,
    localStream,
    remoteStream,
    startSharing,
    stopSharing,
  } = useScreenshare(onToast);

  const videoRef = useRef<HTMLVideoElement>(null);
  const [minimized, setMinimized] = useState(false);
  const [position, setPosition] = useState({ x: 80, y: 80 });
  const dragRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

  const stream = isSharing ? localStream : remoteStream;

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const onPointerDown = (e: React.PointerEvent) => {
    dragRef.current = {
      x: e.clientX,
      y: e.clientY,
      px: position.x,
      py: position.y,
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    setPosition({
      x: dragRef.current.px + (e.clientX - dragRef.current.x),
      y: dragRef.current.py + (e.clientY - dragRef.current.y),
    });
  };

  const onPointerUp = () => {
    dragRef.current = null;
  };

  const showOverlay = stream || activeSharer;

  return (
    <>
      <Panel title="Screenshare" collapsed={collapsed} onToggle={onToggle} className="w-56">
        {activeSharer && !isSharing && (
          <p className="mb-2 text-xs text-muted">
            {activeSharer.name} is sharing their screen
          </p>
        )}
        {isSharing && (
          <p className="mb-2 rounded-full bg-red-500/20 px-2 py-1 text-xs text-red-100">
            🔴 You are sharing
          </p>
        )}
        {allowed ? (
          <div className="flex flex-col gap-2">
            {!isSharing ? (
              <button
                type="button"
                className="btn-primary text-sm"
                onClick={() => void startSharing()}
              >
                Start sharing
              </button>
            ) : (
              <button
                type="button"
                className="btn-secondary text-sm"
                onClick={() => void stopSharing()}
              >
                Stop sharing
              </button>
            )}
          </div>
        ) : (
          <p className="text-xs text-muted">
            Only the owner (or permitted members) can share.
          </p>
        )}
      </Panel>

      {showOverlay && stream && !collapsed && (
        <div
          className="fixed z-40 overflow-hidden rounded-panel border border-border shadow-panel"
          style={{
            left: position.x,
            top: position.y,
            width: minimized ? 200 : 420,
            height: minimized ? 48 : 280,
          }}
        >
          <div
            className="flex cursor-move items-center justify-between bg-surface-elevated px-2 py-1 text-xs"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
          >
            <span className="truncate text-ink">
              {isSharing ? 'Your screen' : `${activeSharer?.name ?? 'Peer'}’s screen`}
            </span>
            <button
              type="button"
              className="btn-ghost px-2 py-0.5"
              onClick={() => setMinimized((m) => !m)}
            >
              {minimized ? '▢' : '—'}
            </button>
          </div>
          {!minimized && (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted={isSharing}
              className="h-full w-full bg-black object-contain"
            />
          )}
        </div>
      )}
    </>
  );
}
