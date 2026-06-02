import { useState } from 'react';
import { useRoom } from '../context/RoomContext';
import { setSharePermission } from '../services/roomService';

export function MemberList() {
  const { roomId, user, members, meta, isOwner } = useRoom();
  const [contextId, setContextId] = useState<string | null>(null);

  const sorted = Object.entries(members).sort(
    ([, a], [, b]) => (a.joinedAt ?? 0) - (b.joinedAt ?? 0),
  );

  const handleContext = (memberId: string, e: React.MouseEvent) => {
    e.preventDefault();
    if (!isOwner || memberId === user.uid) return;
    setContextId(contextId === memberId ? null : memberId);
  };

  const toggleShare = async (memberId: string, current: boolean) => {
    await setSharePermission(roomId, memberId, !current);
    setContextId(null);
  };

  return (
    <div className="panel-glass w-56 p-3">
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
        In the room · {sorted.length}/{meta?.maxCapacity ?? 6}
      </h3>
      <ul className="space-y-2">
        {sorted.map(([id, m]) => (
          <li
            key={id}
            className="member-pop relative flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-black/5"
            onContextMenu={(e) => handleContext(id, e)}
          >
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
              style={{ backgroundColor: m.color }}
            >
              {m.name.charAt(0).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm text-ink">
              {m.name}
              {id === meta?.ownerId && (
                <span className="ml-1 text-xs text-muted">👑</span>
              )}
              {id === user.uid && (
                <span className="ml-1 text-xs text-muted">(you)</span>
              )}
            </span>
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                m.online !== false ? 'bg-emerald-400' : 'bg-stone-400'
              }`}
              title="Online"
            />
            {contextId === id && isOwner && (
              <div className="absolute right-0 top-full z-20 mt-1 rounded-lg border border-border bg-surface-elevated py-1 shadow-panel">
                <button
                  type="button"
                  className="block w-full whitespace-nowrap px-3 py-1.5 text-left text-xs hover:bg-black/5"
                  onClick={() => void toggleShare(id, m.canShare ?? false)}
                >
                  {m.canShare ? 'Revoke screenshare' : 'Allow screenshare'}
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
