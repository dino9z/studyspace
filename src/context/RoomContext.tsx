import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { RoomMeta, RoomMember, SessionUser } from '../types';
import {
  subscribeMembers,
  subscribeMeta,
  transferOwnershipIfNeeded,
  leaveRoom,
} from '../services/roomService';
import { validateLocalBackgroundFile } from '../utils/localBackground';

interface RoomContextValue {
  roomId: string;
  user: SessionUser;
  meta: RoomMeta | null;
  members: Record<string, RoomMember>;
  isOwner: boolean;
  /** Wallpaper from a file on this device only (no Firebase Storage). */
  localBackgroundUrl: string | null;
  setLocalBackgroundFromFile: (file: File | null) => void;
  clearLocalBackground: () => void;
  /** Shared URL from Firebase, or local file URL for this browser. */
  effectiveBackgroundUrl: string | null;
  leave: () => Promise<void>;
}

const RoomContext = createContext<RoomContextValue | null>(null);

export function RoomProvider({
  roomId,
  user,
  children,
}: {
  roomId: string;
  user: SessionUser;
  children: ReactNode;
}) {
  const [meta, setMeta] = useState<RoomMeta | null>(null);
  const [members, setMembers] = useState<Record<string, RoomMember>>({});
  const [localBackgroundUrl, setLocalBackgroundUrl] = useState<string | null>(null);
  const localUrlRef = useRef<string | null>(null);

  useEffect(() => {
    const unsubMeta = subscribeMeta(roomId, setMeta);
    const unsubMembers = subscribeMembers(roomId, (m) => {
      setMembers(m);
      void transferOwnershipIfNeeded(roomId, user.uid);
    });
    return () => {
      unsubMeta();
      unsubMembers();
    };
  }, [roomId, user.uid]);

  useEffect(() => {
    return () => {
      if (localUrlRef.current) {
        URL.revokeObjectURL(localUrlRef.current);
        localUrlRef.current = null;
      }
    };
  }, []);

  const clearLocalBackground = useCallback(() => {
    if (localUrlRef.current) {
      URL.revokeObjectURL(localUrlRef.current);
      localUrlRef.current = null;
    }
    setLocalBackgroundUrl(null);
  }, []);

  const setLocalBackgroundFromFile = useCallback(
    (file: File | null) => {
      clearLocalBackground();
      if (!file) return;
      validateLocalBackgroundFile(file);
      const url = URL.createObjectURL(file);
      localUrlRef.current = url;
      setLocalBackgroundUrl(url);
    },
    [clearLocalBackground],
  );

  const isOwner = meta?.ownerId === user.uid;
  const effectiveBackgroundUrl = meta?.backgroundUrl ?? localBackgroundUrl ?? null;

  const value = useMemo(
    () => ({
      roomId,
      user,
      meta,
      members,
      isOwner,
      localBackgroundUrl,
      setLocalBackgroundFromFile,
      clearLocalBackground,
      effectiveBackgroundUrl,
      leave: async () => {
        await leaveRoom(roomId, user.uid, user.displayName);
      },
    }),
    [
      roomId,
      user,
      meta,
      members,
      isOwner,
      localBackgroundUrl,
      setLocalBackgroundFromFile,
      clearLocalBackground,
      effectiveBackgroundUrl,
    ],
  );

  return <RoomContext.Provider value={value}>{children}</RoomContext.Provider>;
}

export function useRoom(): RoomContextValue {
  const ctx = useContext(RoomContext);
  if (!ctx) throw new Error('useRoom must be used within RoomProvider');
  return ctx;
}
