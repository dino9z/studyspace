import {
  ref,
  set,
  get,
  push,
  remove,
  update,
  onValue,
  onDisconnect,
  query,
  orderByChild,
  limitToLast,
} from 'firebase/database';
import { signInAnonymously } from 'firebase/auth';
import { getFirebaseAuth, getFirebaseDb } from '../firebase';
import type { RoomMeta, RoomMember, ChatMessage, ShareState } from '../types';
import { generateRoomCode } from '../utils/roomCode';
import { pickMemberColor } from '../utils/colors';
import { withTimeout } from '../utils/withTimeout';
import { waitForDatabaseConnection } from './databaseConnection';

const MESSAGE_CAP = 200;
const MESSAGE_PAGE = 50;

export async function ensureAuth(): Promise<string> {
  const auth = getFirebaseAuth();
  if (!auth.currentUser) {
    await withTimeout(
      signInAnonymously(auth),
      15000,
      'Sign-in timed out. Enable Anonymous Auth in Firebase Console, then restart npm run dev.',
    );
  }
  if (!auth.currentUser) {
    throw new Error('Could not sign in. Check Firebase Anonymous Authentication.');
  }
  return auth.currentUser.uid;
}

const db = () => getFirebaseDb();

export async function createRoom(
  displayName: string,
  theme: RoomMeta['theme'],
  maxCapacity: number,
  backgroundUrl?: string | null,
): Promise<{ roomId: string; user: { uid: string; displayName: string; color: string } }> {
  const uid = await ensureAuth();
  try {
    await waitForDatabaseConnection();
  } catch {
    // Continue — Firebase will retry writes when the socket connects
  }
  const color = pickMemberColor(uid);
  let roomId = generateRoomCode();

  for (let i = 0; i < 5; i++) {
    const snap = await get(ref(db(), `rooms/${roomId}`));
    if (!snap.exists()) break;
    roomId = generateRoomCode();
  }

  const meta: RoomMeta = {
    theme,
    maxCapacity,
    ownerId: uid,
    createdAt: Date.now(),
    ...(backgroundUrl ? { backgroundUrl } : {}),
  };

  const member: RoomMember = {
    name: displayName,
    color,
    joinedAt: Date.now(),
    online: true,
    canShare: false,
  };

  await withTimeout(
    set(ref(db(), `rooms/${roomId}/meta`), meta),
    15000,
    'Could not create room (database). Check Realtime Database is enabled and rules are deployed.',
  );
  await withTimeout(
    set(ref(db(), `rooms/${roomId}/members/${uid}`), member),
    15000,
    'Could not join as member. Deploy database rules: npx firebase-tools deploy --only database',
  );
  void setupMemberDisconnect(roomId, uid);

  try {
    await pushSystemMessage(
      roomId,
      `${displayName} created the room ${theme === 'rainy' ? '🌧️' : theme === 'cafe' ? '☕' : theme === 'night' ? '🌙' : '⛩️'}`,
    );
  } catch {
    // Room still usable if welcome message fails
  }

  return { roomId, user: { uid, displayName, color } };
}

export async function joinRoom(
  roomId: string,
  displayName: string,
): Promise<{ user: { uid: string; displayName: string; color: string }; meta: RoomMeta }> {
  const uid = await ensureAuth();
  try {
    await waitForDatabaseConnection();
  } catch {
    /* see createRoom */
  }
  const roomRef = ref(db(), `rooms/${roomId}`);
  const snap = await get(roomRef);

  if (!snap.exists()) {
    throw new Error('Room not found. Check the code and try again.');
  }

  const meta = snap.child('meta').val() as RoomMeta;
  const membersSnap = snap.child('members');
  const memberCount = membersSnap.exists() ? membersSnap.size : 0;

  const maxCapacity = meta.maxCapacity ?? 6;
  if (memberCount >= maxCapacity) {
    throw new Error('This room is full. Ask the host to raise capacity or try another code.');
  }

  const color = pickMemberColor(uid + displayName);
  const member: RoomMember = {
    name: displayName,
    color,
    joinedAt: Date.now(),
    online: true,
    canShare: false,
  };

  await withTimeout(
    set(ref(db(), `rooms/${roomId}/members/${uid}`), member),
    15000,
    'Could not join room. Check database rules and Anonymous Auth.',
  );
  void setupMemberDisconnect(roomId, uid);
  try {
    await pushSystemMessage(roomId, `${displayName} joined the room 🌿`);
  } catch {
    /* non-fatal */
  }

  return { user: { uid, displayName, color }, meta };
}

async function setupMemberDisconnect(roomId: string, uid: string): Promise<void> {
  const memberRef = ref(db(), `rooms/${roomId}/members/${uid}`);
  await onDisconnect(memberRef).remove();
}

export function subscribeMembers(
  roomId: string,
  callback: (members: Record<string, RoomMember>) => void,
): () => void {
  const membersRef = ref(db(), `rooms/${roomId}/members`);
  return onValue(membersRef, (snap) => {
    callback(snap.val() ?? {});
  });
}

export function subscribeMeta(
  roomId: string,
  callback: (meta: RoomMeta | null) => void,
): () => void {
  const metaRef = ref(db(), `rooms/${roomId}/meta`);
  return onValue(metaRef, (snap) => {
    callback(snap.val());
  });
}

export async function transferOwnershipIfNeeded(
  roomId: string,
  myUid: string,
): Promise<void> {
  const roomRef = ref(db(), `rooms/${roomId}`);
  const snap = await get(roomRef);
  if (!snap.exists()) return;

  const meta = snap.child('meta').val() as RoomMeta;
  const members = snap.child('members').val() as Record<string, RoomMember> | null;

  if (!members) {
    await remove(roomRef);
    return;
  }

  const memberIds = Object.keys(members);
  if (memberIds.length === 0) {
    await remove(roomRef);
    return;
  }

  if (meta.ownerId && members[meta.ownerId]) return;

  const sorted = memberIds.sort(
    (a, b) => (members[a].joinedAt ?? 0) - (members[b].joinedAt ?? 0),
  );
  const newOwner = sorted[0];
  if (newOwner === myUid) {
    await update(ref(db(), `rooms/${roomId}/meta`), { ownerId: newOwner });
    const name = members[newOwner]?.name ?? 'Someone';
    await pushSystemMessage(roomId, `${name} is now the room owner 👑`);
  }
}

export async function leaveRoom(roomId: string, uid: string, name: string): Promise<void> {
  await pushSystemMessage(roomId, `${name} left the room`);
  await remove(ref(db(), `rooms/${roomId}/members/${uid}`));

  const snap = await get(ref(db(), `rooms/${roomId}/members`));
  if (!snap.exists() || snap.size === 0) {
    await remove(ref(db(), `rooms/${roomId}`));
    return;
  }

  await transferOwnershipIfNeeded(roomId, uid);
}

export async function updateRoomBackground(
  roomId: string,
  backgroundUrl: string | null,
): Promise<void> {
  await update(ref(db(), `rooms/${roomId}/meta`), {
    backgroundUrl: backgroundUrl || null,
  });
}

export async function setSharePermission(
  roomId: string,
  memberId: string,
  canShare: boolean,
): Promise<void> {
  await update(ref(db(), `rooms/${roomId}/members/${memberId}`), { canShare });
}

export function subscribeShare(
  roomId: string,
  callback: (share: ShareState | null) => void,
): () => void {
  const shareRef = ref(db(), `rooms/${roomId}/share`);
  return onValue(shareRef, (snap) => {
    callback(snap.val());
  });
}

export async function setRoomActiveSharer(
  roomId: string,
  sharerId: string,
  sharerName: string,
): Promise<void> {
  await set(ref(db(), `rooms/${roomId}/share`), { sharerId, sharerName });
}

export async function clearActiveSharer(roomId: string): Promise<void> {
  await remove(ref(db(), `rooms/${roomId}/share`));
}

export function subscribeMessages(
  roomId: string,
  callback: (messages: ChatMessage[]) => void,
): () => void {
  const messagesQuery = query(
    ref(db(), `rooms/${roomId}/messages`),
    orderByChild('timestamp'),
    limitToLast(MESSAGE_PAGE),
  );

  return onValue(messagesQuery, (snap) => {
    const list: ChatMessage[] = [];
    snap.forEach((child) => {
      list.push({ id: child.key!, ...child.val() });
    });
    list.sort((a, b) => a.timestamp - b.timestamp);
    callback(list);
  });
}

export async function sendChatMessage(
  roomId: string,
  _uid: string,
  name: string,
  color: string,
  text: string,
): Promise<void> {
  const messagesRef = ref(db(), `rooms/${roomId}/messages`);
  const newRef = push(messagesRef);
  await set(newRef, {
    text,
    name,
    color,
    timestamp: Date.now(),
    type: 'user',
  });
  await trimMessages(roomId);
}

async function pushSystemMessage(roomId: string, text: string): Promise<void> {
  const messagesRef = ref(db(), `rooms/${roomId}/messages`);
  const newRef = push(messagesRef);
  await set(newRef, {
    text,
    name: 'StudySpace',
    color: '#888',
    timestamp: Date.now(),
    type: 'system',
  });
  await trimMessages(roomId);
}

async function trimMessages(roomId: string): Promise<void> {
  const messagesRef = ref(db(), `rooms/${roomId}/messages`);
  const snap = await get(messagesRef);
  if (!snap.exists()) return;

  const entries: { key: string; timestamp: number }[] = [];
  snap.forEach((child) => {
    entries.push({ key: child.key!, timestamp: child.val().timestamp ?? 0 });
  });

  if (entries.length <= MESSAGE_CAP) return;

  entries.sort((a, b) => a.timestamp - b.timestamp);
  const toRemove = entries.slice(0, entries.length - MESSAGE_CAP);
  await Promise.all(
    toRemove.map((e) => remove(ref(db(), `rooms/${roomId}/messages/${e.key}`))),
  );
}

export function isOwner(meta: RoomMeta | null, uid: string): boolean {
  return meta?.ownerId === uid;
}

export function canUserShare(
  meta: RoomMeta | null,
  members: Record<string, RoomMember>,
  uid: string,
): boolean {
  if (!meta) return false;
  if (meta.ownerId === uid) return true;
  return members[uid]?.canShare === true;
}
