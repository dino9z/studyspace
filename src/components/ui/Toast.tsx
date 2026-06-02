import { useEffect } from 'react';

export function Toast({
  message,
  onClose,
}: {
  message: string | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div
      role="alert"
      className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-panel bg-surface-elevated px-5 py-3 text-sm text-ink shadow-panel animate-fade-in"
    >
      {message}
    </div>
  );
}
