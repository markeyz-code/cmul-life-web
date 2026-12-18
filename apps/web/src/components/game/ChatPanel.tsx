import { useEffect, useRef, useState } from 'react';
import { Flag, Send, Smile, Wifi, WifiOff } from 'lucide-react';
import type { ChatMessage } from '@cmul/shared';
import { cn } from '../../lib/cn';
import { Button } from '../Button';
import { Avatar } from '../Avatar';
import { useAuthStore } from '../../store/auth';
import { DEFAULT_AVATAR } from '@cmul/shared';

const emojis = ['👋', '😂', '🔥', '📚', '🩺', '🧡', '🙏', '💪'];

export function ChatPanel({
  messages,
  typing,
  connected,
  online,
  onSend,
  onTyping,
  onReport,
  compact = false,
  blockedUserIds = [],
}: {
  messages: ChatMessage[];
  typing: { displayName: string } | null;
  connected: boolean;
  online: number;
  onSend: (text: string) => boolean;
  onTyping: () => void;
  onReport: (message: ChatMessage) => void;
  compact?: boolean;
  blockedUserIds?: string[];
}) {
  const [text, setText] = useState('');
  const [showEmojis, setShowEmojis] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);
  const user = useAuthStore((state) => state.user);
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages.length]);

  const send = () => {
    if (!text.trim()) return;
    if (onSend(text)) setText('');
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between border-b border-ink/15 px-3 py-2">
        <div className="flex items-center gap-2">
          <span className={cn('h-2 w-2 rounded-full', connected ? 'bg-forest' : 'bg-danger')} />
          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-ink/55">
            Campus channel · {online} online
          </p>
        </div>
        {connected ? <Wifi className="h-3.5 w-3.5 text-forest" /> : <WifiOff className="h-3.5 w-3.5 text-danger" />}
      </div>
      <div ref={listRef} className={cn('no-scrollbar min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3', compact ? 'max-h-[260px]' : '')}>
        {messages.length === 0 && (
          <div className="border border-dashed border-ink/25 p-3 text-center text-[11px] text-ink/45">
            No messages yet. Say hello, but never share real patient data or personal health details.
          </div>
        )}
        {messages.filter((message) => !blockedUserIds.includes(message.userId)).map((message) => {
          const mine = message.userId === user?.id;
          return (
            <div key={message.id} className={cn('flex gap-2', mine && 'flex-row-reverse')}>
              <Avatar avatar={DEFAULT_AVATAR} size={26} />
              <div className={cn('max-w-[82%]', mine && 'text-right')}>
                <div className={cn('mb-0.5 flex items-center gap-1.5 text-[9px] text-ink/40', mine && 'justify-end')}>
                  <span className="font-bold text-ink/60">{mine ? 'You' : message.displayName}</span>
                  <span>{new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  {message.filtered && <span className="bg-sun px-1 font-bold text-ink">filtered</span>}
                </div>
                <div className={cn('inline-block border border-ink/25 px-2.5 py-1.5 text-left text-[11px] leading-relaxed', mine ? 'bg-lime/70' : 'bg-paper')}>
                  {message.text}
                </div>
                {!mine && (
                  <button
                    onClick={() => onReport(message)}
                    className="mt-0.5 inline-flex items-center gap-0.5 text-[8px] font-semibold uppercase tracking-wider text-ink/30 hover:text-danger"
                  >
                    <Flag className="h-2.5 w-2.5" /> Report
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {typing && (
          <p className="text-[9px] italic text-ink/35">{typing.displayName} is typing…</p>
        )}
      </div>
      <div className="border-t-2 border-ink bg-cream p-2">
        {showEmojis && (
          <div className="mb-2 flex flex-wrap gap-1">
            {emojis.map((emoji) => (
              <button
                key={emoji}
                className="h-7 w-7 border border-ink/20 bg-paper text-sm hover:bg-sun"
                onClick={() => {
                  setText((value) => `${value}${emoji}`);
                  setShowEmojis(false);
                }}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
        <div className="flex items-end gap-1.5">
          <button
            onClick={() => setShowEmojis((value) => !value)}
            className="border-2 border-ink bg-paper p-1.5 text-ink/60 hover:bg-sun"
            aria-label="Open emoji picker"
          >
            <Smile className="h-4 w-4" />
          </button>
          <input
            className="input min-h-9 flex-1 py-1.5 text-xs"
            placeholder={connected ? 'Message campus…' : 'Chat offline'}
            value={text}
            maxLength={280}
            disabled={!connected}
            onChange={(event) => {
              setText(event.target.value);
              onTyping();
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                send();
              }
            }}
            aria-label="Chat message"
          />
          <Button size="sm" onClick={send} disabled={!connected || !text.trim()} aria-label="Send chat message">
            <Send className="h-3.5 w-3.5" />
          </Button>
        </div>
        <p className="mt-1 text-[8px] leading-tight text-ink/35">
          Filtered · rate-limited · no real patient data. Report abuse with the flag control.
        </p>
      </div>
    </div>
  );
}
