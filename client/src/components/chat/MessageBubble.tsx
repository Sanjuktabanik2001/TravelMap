import { motion } from 'framer-motion';
import { Bot, User } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import type { Message } from '@roamwise/shared';

interface Props {
  message: Message;
}

export function MessageBubble({ message }: Props) {
  const isUser = message.role === 'user';

  const content = (() => {
    if (isUser) return message.content;
    try {
      const parsed = JSON.parse(message.content);
      return parsed.reply ?? message.content;
    } catch {
      return message.content;
    }
  })();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('flex gap-2 items-start', isUser && 'flex-row-reverse')}
    >
      <div
        className={cn(
          'shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-white',
          isUser ? 'bg-primary' : 'bg-emerald-500'
        )}
      >
        {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
      </div>
      <div
        className={cn(
          'max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
          isUser
            ? 'bg-primary text-primary-foreground rounded-tr-sm'
            : 'bg-muted text-foreground rounded-tl-sm'
        )}
      >
        <p className="whitespace-pre-wrap">{content}</p>
      </div>
    </motion.div>
  );
}
