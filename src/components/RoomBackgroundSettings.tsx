import { useRef, useState } from 'react';
import { useRoom } from '../context/RoomContext';
import { updateRoomBackground } from '../services/roomService';
import { parseBackgroundUrl } from '../utils/backgroundMedia';
import { formatFirebaseError } from '../utils/firebaseErrors';

export function RoomBackgroundSettings() {
  const {
    roomId,
    meta,
    isOwner,
    localBackgroundUrl,
    setLocalBackgroundFromFile,
    clearLocalBackground,
  } = useRoom();
  const fileRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState(meta?.backgroundUrl ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const onFileChosen = (file: File | undefined) => {
    if (!file) return;
    setError('');
    try {
      setLocalBackgroundFromFile(file);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not use that file.');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const applySharedUrl = async () => {
    if (!isOwner) return;
    setError('');
    const trimmed = input.trim();
    if (!trimmed) {
      setSaving(true);
      try {
        await updateRoomBackground(roomId, null);
        setOpen(false);
      } catch (e) {
        setError(formatFirebaseError(e));
      } finally {
        setSaving(false);
      }
      return;
    }

    const parsed = parseBackgroundUrl(trimmed);
    if (!parsed) {
      setError('Paste a direct https link that ends in .mp4, .webm, .gif, or .jpg');
      return;
    }

    setSaving(true);
    try {
      await updateRoomBackground(roomId, parsed.url);
      setOpen(false);
    } catch (e) {
      setError(formatFirebaseError(e));
    } finally {
      setSaving(false);
    }
  };

  const clearShared = async () => {
    if (!isOwner) return;
    setSaving(true);
    setError('');
    try {
      await updateRoomBackground(roomId, null);
      setInput('');
    } catch (e) {
      setError(formatFirebaseError(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="panel-glass w-56 p-3">
      <input
        ref={fileRef}
        type="file"
        accept="video/mp4,video/webm,image/*,.gif"
        className="sr-only"
        onChange={(e) => onFileChosen(e.target.files?.[0])}
      />

      <button
        type="button"
        className="flex w-full items-center justify-between text-left text-xs font-semibold uppercase tracking-wide text-muted"
        onClick={() => {
          setOpen((o) => !o);
          setInput(meta?.backgroundUrl ?? '');
          setError('');
        }}
      >
        Background
        <span className="text-base normal-case">{open ? '▾' : '▸'}</span>
      </button>

      {open && (
        <div className="mt-3 space-y-3">
          <div className="space-y-2">
            <p className="text-[11px] font-medium text-ink">On your screen (free)</p>
            <button
              type="button"
              className="btn-secondary w-full text-xs"
              onClick={() => fileRef.current?.click()}
            >
              Choose from device
            </button>
            {localBackgroundUrl && (
              <button type="button" className="btn-ghost w-full text-xs" onClick={clearLocalBackground}>
                Clear my file
              </button>
            )}
          </div>

          {isOwner && (
            <div className="space-y-2 border-t border-border pt-3">
              <p className="text-[11px] font-medium text-ink">Share with everyone (link)</p>
              <input
                className="input-field w-full text-xs"
                placeholder="https://…/clip.mp4"
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              {error && <p className="text-[11px] text-red-300">{error}</p>}
              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn-primary flex-1 text-xs"
                  disabled={saving}
                  onClick={() => void applySharedUrl()}
                >
                  {saving ? 'Saving…' : 'Apply link'}
                </button>
                {meta?.backgroundUrl && (
                  <button
                    type="button"
                    className="btn-ghost text-xs"
                    disabled={saving}
                    onClick={() => void clearShared()}
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
