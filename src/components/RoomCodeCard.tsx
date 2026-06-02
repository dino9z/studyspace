import { useState } from 'react';

export function RoomCodeCard({ roomId }: { roomId: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(roomId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="panel-glass flex items-center gap-3 px-4 py-2">
      <span className="text-xs text-muted">Room code</span>
      <span className="font-mono text-lg font-semibold tracking-widest text-ink">
        {roomId}
      </span>
      <button type="button" className="btn-secondary text-xs" onClick={() => void copy()}>
        {copied ? 'Copied!' : 'Copy'}
      </button>
    </div>
  );
}
