import { useEffect, useRef, useState } from 'react';
import { useRoom } from '../context/RoomContext';
import { sendChatMessage, subscribeMessages } from '../services/roomService';
import type { ChatMessage } from '../types';
import { expandEmojiShortcodes, EMOJI_PICKER } from '../utils/emoji';
import { Panel } from './ui/Panel';

export function Chat({
  collapsed,
  onToggle,
  unread,
  onRead,
}: {
  collapsed: boolean;
  onToggle: () => void;
  unread: number;
  onRead: () => void;
}) {
  const { roomId, user } = useRoom();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const atBottomRef = useRef(true);

  useEffect(() => {
    return subscribeMessages(roomId, setMessages);
  }, [roomId]);

  useEffect(() => {
    if (atBottomRef.current && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
      onRead();
    }
  }, [messages, onRead]);

  const handleScroll = () => {
    const el = listRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    atBottomRef.current = nearBottom;
    setShowScrollBtn(!nearBottom);
    if (nearBottom) onRead();
  };

  const send = async () => {
    const text = expandEmojiShortcodes(input.trim());
    if (!text) return;
    setInput('');
    await sendChatMessage(roomId, user.uid, user.displayName, user.color, text);
  };

  const scrollToBottom = () => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
      atBottomRef.current = true;
      setShowScrollBtn(false);
      onRead();
    }
  };

  return (
    <Panel
      title="Chat"
      collapsed={collapsed}
      onToggle={onToggle}
      badge={collapsed ? unread : 0}
      className="h-[min(55vh,440px)] w-80"
    >
      <div className="relative flex h-full min-h-[280px] flex-col">
        <div
          ref={listRef}
          onScroll={handleScroll}
          className="flex-1 space-y-3 overflow-y-auto pr-1"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`animate-fade-in text-sm ${
                msg.type === 'system' ? 'text-center text-muted italic' : ''
              }`}
            >
              {msg.type !== 'system' && (
                <div className="flex gap-2">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: msg.color }}
                  >
                    {msg.name.charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <span className="text-xs font-medium text-ink">{msg.name}</span>
                    <span className="ml-2 text-[10px] text-muted">
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <p className="mt-0.5 text-ink/90">{msg.text}</p>
                  </div>
                </div>
              )}
              {msg.type === 'system' && <p>{msg.text}</p>}
            </div>
          ))}
        </div>

        {showScrollBtn && (
          <button
            type="button"
            className="absolute bottom-16 right-2 rounded-full bg-accent px-3 py-1 text-xs text-white shadow"
            onClick={scrollToBottom}
          >
            ↓ New messages
          </button>
        )}

        <div className="relative mt-2 flex gap-2">
          <button
            type="button"
            className="btn-ghost px-2"
            onClick={() => setShowEmoji((s) => !s)}
            aria-label="Emoji picker"
          >
            😊
          </button>
          {showEmoji && (
            <div className="absolute bottom-full left-0 mb-1 flex flex-wrap gap-1 rounded-lg border border-border bg-surface-elevated p-2 shadow-panel">
              {EMOJI_PICKER.map((e) => (
                <button
                  key={e}
                  type="button"
                  className="text-lg hover:scale-110"
                  onClick={() => setInput((i) => i + e)}
                >
                  {e}
                </button>
              ))}
            </div>
          )}
          <input
            className="input-field flex-1 text-sm"
            placeholder="Say something calm…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && void send()}
          />
          <button type="button" className="btn-primary px-3" onClick={() => void send()}>
            Send
          </button>
        </div>
      </div>
    </Panel>
  );
}
