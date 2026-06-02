import { useCallback, useEffect, useRef, useState } from 'react';
import { RoomProvider, useRoom } from '../context/RoomContext';
import { ThemeProvider } from '../context/ThemeProvider';
import { ThemeBackground } from '../themes/ThemeBackground';
import type { UiTheme } from '../themes/themes';
import type { RoomTheme, SessionUser } from '../types';
import { subscribeMessages } from '../services/roomService';
import { Chat } from './Chat';
import { MemberList } from './MemberList';
import { RoomCodeCard } from './RoomCodeCard';
import { RoomBackgroundSettings } from './RoomBackgroundSettings';
import { PomodoroTimer } from './PomodoroTimer';
import { ScreensharePanel } from './Screenshare';
import { Toast } from './ui/Toast';

function RoomInterior({
  vibeTheme,
  onLeave,
  onToast,
}: {
  vibeTheme: RoomTheme;
  onLeave: () => void;
  onToast: (msg: string) => void;
}) {
  const { leave, roomId, effectiveBackgroundUrl } = useRoom();
  const [focusMode, setFocusMode] = useState(false);
  const [panels, setPanels] = useState({
    chat: false,
    timer: false,
    share: false,
  });
  const [unread, setUnread] = useState(0);
  const lastCountRef = useRef(0);

  useEffect(() => {
    return subscribeMessages(roomId, (msgs) => {
      const isChatOpen = !panels.chat;
      if (isChatOpen) {
        lastCountRef.current = msgs.length;
        return;
      }
      if (msgs.length > lastCountRef.current) {
        setUnread((u) => u + (msgs.length - lastCountRef.current));
      }
      lastCountRef.current = msgs.length;
    });
  }, [roomId, panels.chat]);

  const toggle = (key: keyof typeof panels) => {
    setPanels((p) => {
      const opening = p[key];
      const next = { ...p, [key]: !p[key] };
      if (key === 'chat' && opening) {
        setUnread(0);
      }
      return next;
    });
  };

  const handleLeave = async () => {
    await leave();
    onLeave();
  };

  if (focusMode) {
    return (
      <div className="relative min-h-screen">
        <ThemeBackground theme={vibeTheme} customBackgroundUrl={effectiveBackgroundUrl} />
        <button
          type="button"
          className="fixed right-4 top-4 z-30 rounded-full bg-surface-elevated px-4 py-2 text-sm shadow-panel hover:-translate-y-0.5"
          onClick={() => setFocusMode(false)}
        >
          🧘 Exit focus mode
        </button>
      </div>
    );
  }

  return (
    <div className="relative z-10 min-h-screen pb-8">
      <ThemeBackground theme={vibeTheme} customBackgroundUrl={effectiveBackgroundUrl} />

      <header className="relative z-20 flex flex-wrap items-start justify-between gap-4 p-4">
        <div className="flex flex-col gap-3">
          <RoomCodeCard roomId={roomId} />
          <RoomBackgroundSettings />
          <MemberList />
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            className="btn-ghost text-sm"
            onClick={() => setFocusMode(true)}
            title="Focus mode"
          >
            🧘
          </button>
          <button type="button" className="btn-secondary text-sm" onClick={() => void handleLeave()}>
            Leave room
          </button>
        </div>
      </header>

      <aside className="pointer-events-auto fixed bottom-4 right-4 z-20 flex max-h-[calc(100vh-2rem)] flex-col items-end gap-3">
        <Chat
          collapsed={panels.chat}
          onToggle={() => toggle('chat')}
          unread={unread}
          onRead={() => setUnread(0)}
        />
        <ScreensharePanel
          collapsed={panels.share}
          onToggle={() => toggle('share')}
          onToast={onToast}
        />
      </aside>

      <div className="pointer-events-auto fixed bottom-4 left-4 z-20">
        <PomodoroTimer collapsed={panels.timer} onToggle={() => toggle('timer')} />
      </div>
    </div>
  );
}

function RoomThemedShell({
  roomTheme,
  onLeave,
  onToast,
}: {
  roomTheme: RoomTheme;
  onLeave: () => void;
  onToast: (msg: string) => void;
}) {
  const { meta, effectiveBackgroundUrl } = useRoom();
  const vibeTheme = meta?.theme ?? roomTheme;
  const uiTheme: UiTheme = effectiveBackgroundUrl ? 'custom' : vibeTheme;

  return (
    <ThemeProvider theme={uiTheme}>
      <RoomInterior vibeTheme={vibeTheme} onLeave={onLeave} onToast={onToast} />
    </ThemeProvider>
  );
}

export function RoomView({
  roomId,
  user,
  theme,
  onLeave,
}: {
  roomId: string;
  user: SessionUser;
  theme: RoomTheme;
  onLeave: () => void;
}) {
  const [toast, setToast] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => setToast(msg), []);

  return (
    <RoomProvider roomId={roomId} user={user}>
      <RoomThemedShell roomTheme={theme} onLeave={onLeave} onToast={showToast} />
      <Toast message={toast} onClose={() => setToast(null)} />
    </RoomProvider>
  );
}
