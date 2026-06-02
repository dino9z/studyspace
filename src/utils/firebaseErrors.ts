/** Turn Firebase errors into short, actionable messages. */
export function formatFirebaseError(error: unknown): string {
  const msg =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: string }).code)
        : String(error);

  if (msg.includes('timed out') || msg.includes('timeout')) {
    return msg;
  }
  if (
    msg.includes('firebasedatabase') ||
    msg.includes('websocket') ||
    msg.includes('WebSocket')
  ) {
    return (
      'Cannot connect to Realtime Database. Open Firebase Console → Realtime Database, ' +
      'copy the Database URL into .env (VITE_FIREBASE_DATABASE_URL), save, restart npm run dev.'
    );
  }
  if (msg.includes('auth/configuration-not-found')) {
    return (
      'Anonymous sign-in is not enabled in Firebase yet. ' +
      'Open Authentication → Sign-in method → Anonymous → Enable, then try again.'
    );
  }
  if (msg.includes('PERMISSION_DENIED') || msg.includes('permission_denied')) {
    return 'Database permission denied. Run: npx firebase-tools deploy --only database';
  }
  if (
    msg.includes('storage/unauthorized') ||
    msg.includes('storage/unauthenticated') ||
    msg.includes('storage/unknown')
  ) {
    return (
      'Firebase Storage blocked the upload. Enable Storage in Firebase Console, then run: ' +
      'npx firebase-tools deploy --only storage'
    );
  }
  if (msg.includes('storage/quota-exceeded')) {
    return 'Firebase Storage quota exceeded on the free plan. Try a smaller file (under 32 MB).';
  }
  if (msg.includes('auth/operation-not-allowed')) {
    return 'This sign-in method is disabled. Enable Anonymous Auth in the Firebase Console.';
  }

  return msg || 'Something went wrong. Check the browser console (F12) for details.';
}
