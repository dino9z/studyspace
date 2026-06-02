import { useState } from 'react';
import { Landing } from './components/Landing';
import { RoomView } from './components/RoomView';
import { isFirebaseConfigured } from './firebase';
import type { RoomTheme, SessionUser } from './types';

type AppState =
  | { screen: 'landing' }
  | { screen: 'room'; roomId: string; user: SessionUser; theme: RoomTheme };

export default function App() {
  const [state, setState] = useState<AppState>({ screen: 'landing' });

  if (!isFirebaseConfigured()) {
    return (
      <div
        className="flex min-h-screen items-center justify-center p-8"
        style={{
          background: 'linear-gradient(180deg, #0f1228 0%, #080a18 100%)',
          color: '#e6edf3',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div
          style={{
            maxWidth: 480,
            padding: '2rem',
            borderRadius: 16,
            background: 'rgba(36, 40, 64, 0.95)',
            border: '1px solid rgba(155, 138, 168, 0.3)',
          }}
        >
          <h1 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>
            Firebase not configured yet
          </h1>
          <p style={{ fontSize: '0.9rem', lineHeight: 1.6, opacity: 0.9 }}>
            1. In your project folder, copy <strong>.env.example</strong> to{' '}
            <strong>.env</strong>
            <br />
            2. Paste your Firebase web app keys from the Firebase Console
            <br />
            3. Enable <strong>Realtime Database</strong> and{' '}
            <strong>Anonymous Authentication</strong>
            <br />
            4. Stop the terminal (Ctrl+C) and run <strong>npm run dev</strong> again
          </p>
        </div>
      </div>
    );
  }

  if (state.screen === 'room') {
    return (
      <RoomView
        roomId={state.roomId}
        user={state.user}
        theme={state.theme}
        onLeave={() => setState({ screen: 'landing' })}
      />
    );
  }

  return (
    <Landing
      onEnterRoom={(roomId, user, theme) =>
        setState({ screen: 'room', roomId, user, theme })
      }
    />
  );
}
