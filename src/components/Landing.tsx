import { useEffect, useRef, useState } from 'react';
import type { RoomTheme } from '../types';
import { THEMES, getThemeConfig } from '../themes/themes';
import { ThemeBackground } from '../themes/ThemeBackground';
import { isValidRoomCode } from '../utils/roomCode';
import { createRoom, joinRoom } from '../services/roomService';
import type { SessionUser } from '../types';
import { formatFirebaseError } from '../utils/firebaseErrors';
import { parseBackgroundUrl } from '../utils/backgroundMedia';

interface LandingProps {
  onEnterRoom: (roomId: string, user: SessionUser, theme: RoomTheme) => void;
}

export function Landing({ onEnterRoom }: LandingProps) {
  const [name, setName] = useState('');
  const [mode, setMode] = useState<'home' | 'create' | 'join'>('home');
  const [theme, setTheme] = useState<RoomTheme>('cafe');
  const [capacity, setCapacity] = useState(4);
  const [backgroundUrl, setBackgroundUrl] = useState('');
  const [backgroundFile, setBackgroundFile] = useState<File | null>(null);
  const [previewBlob, setPreviewBlob] = useState<string | null>(null);
  const createFileRef = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (previewBlob) URL.revokeObjectURL(previewBlob);
    };
  }, [previewBlob]);

  const handleCreate = async () => {
    if (!name.trim()) {
      setError('Please enter a display name.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const bg = parseBackgroundUrl(backgroundUrl);
      if (backgroundUrl.trim() && !bg) {
        setError('Background must be a direct https link to an image, GIF, or video file.');
        setLoading(false);
        return;
      }
      const { roomId, user } = await createRoom(name.trim(), theme, capacity, bg?.url ?? null);
      onEnterRoom(roomId, user, theme);
    } catch (e) {
      setError(formatFirebaseError(e));
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!name.trim()) {
      setError('Please enter a display name.');
      return;
    }
    if (!isValidRoomCode(code)) {
      setError('Enter a valid 6-digit room code.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { user, meta } = await joinRoom(code, name.trim());
      onEnterRoom(code, user, meta.theme);
    } catch (e) {
      setError(formatFirebaseError(e));
    } finally {
      setLoading(false);
    }
  };

  const previewTheme = mode === 'create' ? theme : 'night';
  const previewClass = getThemeConfig(previewTheme).className;
  const previewBg =
    mode === 'create'
      ? previewBlob ?? parseBackgroundUrl(backgroundUrl)?.url ?? null
      : null;

  return (
    <div className={`relative flex min-h-screen items-center justify-center p-6 theme-transition ${previewClass}`}>
      <ThemeBackground theme={previewTheme} customBackgroundUrl={previewBg} />
      <div className="panel-glass relative z-10 w-full max-w-lg animate-fade-in p-8">
        <h1 className="font-theme text-3xl font-semibold text-ink">StudySpace</h1>
        <p className="mt-2 text-muted">A calm room to focus with friends.</p>

        <label className="mt-6 block text-sm text-muted">Display name</label>
        <input
          className="input-field mt-1 w-full"
          placeholder="Aria"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={24}
        />

        {error && (
          <p className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-200">
            {error}
          </p>
        )}

        {mode === 'home' && (
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button type="button" className="btn-primary flex-1" onClick={() => setMode('create')}>
              Create Room
            </button>
            <button type="button" className="btn-secondary flex-1" onClick={() => setMode('join')}>
              Join Room
            </button>
          </div>
        )}

        {mode === 'create' && (
          <div className="mt-6 space-y-4">
            <p className="text-sm font-medium text-ink">Choose a vibe</p>
            <div className="grid grid-cols-2 gap-2">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id as RoomTheme)}
                  className={`rounded-panel border px-3 py-3 text-left text-sm transition hover:-translate-y-0.5 ${
                    theme === t.id
                      ? 'border-accent bg-accent/20 text-ink'
                      : 'border-border bg-surface text-muted opacity-80'
                  }`}
                >
                  <span className="text-lg">{t.emoji}</span>
                  <span className="mt-1 block font-medium">{t.label}</span>
                </button>
              ))}
            </div>

            <p className="text-[11px] leading-snug text-muted">
              Default video comes from <code className="text-ink/80">public/backgrounds/</code> (café is
              the default vibe). Optional: paste a direct https link everyone in the room will see.
            </p>
            <input
              className="input-field w-full text-sm"
              placeholder="https://…/clip.mp4 (optional)"
              value={backgroundUrl}
              onChange={(e) => {
                setBackgroundUrl(e.target.value);
                setBackgroundFile(null);
                if (previewBlob) URL.revokeObjectURL(previewBlob);
                setPreviewBlob(null);
              }}
            />
            <input
              ref={createFileRef}
              type="file"
              accept="video/mp4,video/webm,image/*,.gif"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setBackgroundFile(file);
                setBackgroundUrl('');
                if (previewBlob) URL.revokeObjectURL(previewBlob);
                setPreviewBlob(URL.createObjectURL(file));
              }}
            />
            <button
              type="button"
              className="btn-secondary w-full text-sm"
              onClick={() => createFileRef.current?.click()}
            >
              {backgroundFile ? `Preview: ${backgroundFile.name}` : 'Preview a file (your screen only in room)'}
            </button>

            <label className="block text-sm text-muted">
              Max members: {capacity}
              <input
                type="range"
                min={2}
                max={6}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--color-accent)]"
              />
            </label>

            <button
              type="button"
              className="btn-primary w-full"
              disabled={loading}
              onClick={() => void handleCreate()}
            >
              {loading ? 'Creating…' : 'Open Room'}
            </button>
            <button type="button" className="btn-ghost w-full" onClick={() => setMode('home')}>
              Back
            </button>
          </div>
        )}

        {mode === 'join' && (
          <div className="mt-6 space-y-4">
            <label className="block text-sm text-muted">6-digit room code</label>
            <input
              className="input-field w-full tracking-[0.3em]"
              placeholder="847291"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              inputMode="numeric"
            />
            <button
              type="button"
              className="btn-primary w-full"
              disabled={loading}
              onClick={() => void handleJoin()}
            >
              {loading ? 'Joining…' : 'Join'}
            </button>
            <button type="button" className="btn-ghost w-full" onClick={() => setMode('home')}>
              Back
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
