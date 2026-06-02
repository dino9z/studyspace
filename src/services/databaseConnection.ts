import { ref, onValue } from 'firebase/database';
import { getFirebaseDb } from '../firebase';
import { withTimeout } from '../utils/withTimeout';

/** Wait until Realtime Database WebSocket is connected (or fail fast). */
export function waitForDatabaseConnection(): Promise<void> {
  const db = getFirebaseDb();
  const connectedRef = ref(db, '.info/connected');

  return withTimeout(
    new Promise<void>((resolve, reject) => {
      let unsub: (() => void) | undefined;
      unsub = onValue(
        connectedRef,
        (snap) => {
          if (snap.val() === true) {
            unsub?.();
            resolve();
          }
        },
        (err) => {
          unsub?.();
          reject(err);
        },
      );
    }),
    12000,
    'Cannot reach Firebase Realtime Database. In Firebase Console → Realtime Database, copy the exact Database URL into .env as VITE_FIREBASE_DATABASE_URL, then restart npm run dev.',
  );
}
