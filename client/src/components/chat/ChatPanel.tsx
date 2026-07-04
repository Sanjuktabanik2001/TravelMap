import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot } from 'lucide-react';
import { useChatStore } from '../../store/chatStore.js';
import { useChat } from '../../hooks/useChat.js';
import { MessageBubble } from './MessageBubble.js';
import { StreamingText } from './StreamingText.js';
import { ChatInput } from './ChatInput.js';

interface Props {
  tripId: string;
}

export function ChatPanel({ tripId }: Props) {
  const { messages, isStreaming, streamBuffer } = useChatStore();
  const { sendMessage } = useChat(tripId);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamBuffer]);

  return (
    <div className="flex flex-col h-full bg-background border-l border-border">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-card">
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
          <Bot className="w-4 h-4 text-primary" />
        </div>
        <div>
          <h3 className="text-sm font-semibold">RoamWise AI</h3>
          <p className="text-xs text-muted-foreground">Your intelligent travel planner</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground gap-3 py-8">
            <Bot className="w-10 h-10 opacity-30" />
            <div>
              <p className="text-sm font-medium">Start planning your trip</p>
              <p className="text-xs mt-1">Tell me your destination, budget, and preferences</p>
            </div>
            <div className="grid grid-cols-1 gap-2 mt-2 w-full max-w-xs">
              {[
                'Plan 3 days in Jaipur, ₹15k, vegetarian',
                '4-day Goa trip for couple, beach & nightlife',
                'Kerala backwaters, budget ₹20k family of 4',
              ].map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="text-xs bg-accent/60 hover:bg-accent px-3 py-2 rounded-lg text-left transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <MessageBubble key={msg._id} message={msg} />
          ))}
        </AnimatePresence>

        {isStreaming && streamBuffer && <StreamingText text={streamBuffer} />}
        <div ref={bottomRef} />
      </div>

      <ChatInput onSend={sendMessage} disabled={isStreaming} />
    </div>
  );
}
