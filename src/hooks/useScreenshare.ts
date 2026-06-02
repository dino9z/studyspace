import { useCallback, useEffect, useRef, useState } from 'react';
import Peer, { type MediaConnection } from 'peerjs';
import { useRoom } from '../context/RoomContext';
import {
  canUserShare,
  clearActiveSharer,
  setRoomActiveSharer,
  subscribeShare,
} from '../services/roomService';

const PEER_CONFIG = {
  host: import.meta.env.VITE_PEER_HOST || '0.peerjs.com',
  port: Number(import.meta.env.VITE_PEER_PORT || 443),
  path: import.meta.env.VITE_PEER_PATH || '/',
  secure: true,
};

export function useScreenshare(onToast: (msg: string) => void) {
  const { roomId, user, meta, members } = useRoom();
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [activeSharer, setActiveSharer] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const peerRef = useRef<Peer | null>(null);
  const callsRef = useRef<Map<string, MediaConnection>>(new Map());
  const localStreamRef = useRef<MediaStream | null>(null);
  const myPeerId = `${roomId}-${user.uid}`;

  const allowed = canUserShare(meta, members, user.uid);

  const ensurePeer = useCallback((): Peer => {
    if (peerRef.current && !peerRef.current.destroyed) {
      return peerRef.current;
    }

    const peer = new Peer(myPeerId, PEER_CONFIG);
    peerRef.current = peer;

    peer.on('call', (call) => {
      call.answer();
      call.on('stream', (stream) => setRemoteStream(stream));
      call.on('close', () => setRemoteStream(null));
      call.on('error', () => {
        onToast('Screenshare connection lost. Try again or use Chrome.');
      });
    });

    peer.on('error', () => {
      // Public PeerJS server often fails in Firefox — screenshare is optional
    });

    return peer;
  }, [myPeerId, onToast]);

  // Only connect PeerJS when someone is actually sharing (not on every room join)
  useEffect(() => {
    if (!activeSharer) return;
    ensurePeer();
  }, [activeSharer, ensurePeer]);

  useEffect(() => {
    return () => {
      callsRef.current.forEach((c) => c.close());
      callsRef.current.clear();
      peerRef.current?.destroy();
      peerRef.current = null;
    };
  }, [roomId, user.uid]);

  useEffect(() => {
    return subscribeShare(roomId, async (share) => {
      if (share) {
        setActiveSharer({ id: share.sharerId, name: share.sharerName });
        if (!members[share.sharerId]) {
          await clearActiveSharer(roomId);
          setActiveSharer(null);
          if (!isSharing) setRemoteStream(null);
        }
      } else {
        setActiveSharer(null);
        if (!isSharing) setRemoteStream(null);
      }
    });
  }, [roomId, isSharing, members]);

  const dialMember = useCallback(
    (memberId: string, stream: MediaStream) => {
      const peer = ensurePeer();
      if (memberId === user.uid) return;
      const remoteId = `${roomId}-${memberId}`;
      if (callsRef.current.has(remoteId)) return;

      try {
        const call = peer.call(remoteId, stream);
        if (!call) return;
        callsRef.current.set(remoteId, call);
        call.on('error', () => {
          onToast('Screenshare unavailable (try Chrome, or self-host PeerJS).');
          callsRef.current.delete(remoteId);
        });
        call.on('close', () => callsRef.current.delete(remoteId));
      } catch {
        onToast('Screenshare connection failed.');
      }
    },
    [roomId, user.uid, onToast, ensurePeer],
  );

  useEffect(() => {
    if (!isSharing || !localStreamRef.current) return;
    Object.keys(members).forEach((id) => {
      dialMember(id, localStreamRef.current!);
    });
  }, [members, isSharing, dialMember]);

  const stopSharing = useCallback(async () => {
    callsRef.current.forEach((c) => c.close());
    callsRef.current.clear();
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    setLocalStream(null);
    setIsSharing(false);
    await clearActiveSharer(roomId);
  }, [roomId]);

  const startSharing = useCallback(async () => {
    if (!allowed) {
      onToast('You do not have permission to share. Ask the owner.');
      return;
    }

    if (activeSharer && activeSharer.id !== user.uid) {
      onToast(`${activeSharer.name} is already sharing.`);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });

      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        void stopSharing();
      });

      ensurePeer();
      localStreamRef.current = stream;
      setLocalStream(stream);
      setIsSharing(true);
      await setRoomActiveSharer(roomId, user.uid, user.displayName);

      Object.keys(members).forEach((id) => dialMember(id, stream));
    } catch {
      onToast('Screenshare cancelled or permission denied.');
    }
  }, [allowed, activeSharer, user, roomId, members, stopSharing, onToast, dialMember, ensurePeer]);

  return {
    allowed,
    isSharing,
    activeSharer,
    localStream,
    remoteStream,
    startSharing,
    stopSharing,
  };
}
