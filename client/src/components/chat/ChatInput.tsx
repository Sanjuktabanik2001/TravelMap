import { useState, useRef, useCallback } from 'react';
import { Send, Mic, MicOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { useVoiceInput } from '../../hooks/useVoiceInput.js';

interface Props {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: Props) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleTranscript = useCallback((text: string) => {
    setValue((v) => v + (v ? ' ' : '') + text);
  }, []);

  const { isListening, interim, startListening, stopListening, isSupported } =
    useVoiceInput(handleTranscript);

  const submit = () => {
    const msg = value.trim();
    if (!msg || disabled) return;
    onSend(msg);
    setValue('');
    textareaRef.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="border-t border-border p-3 bg-background">
      {isListening && interim && (
        <div className="text-xs text-muted-foreground italic mb-2 px-1">{interim}</div>
      )}
      <div className="flex gap-2 items-end">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Tell me about your trip... e.g. 3 days in Jaipur, ₹15k, vegetarian"
          rows={2}
          disabled={disabled}
          className="flex-1 resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
        />
        <div className="flex flex-col gap-1">
          {isSupported && (
            <button
              onClick={isListening ? stopListening : startListening}
              className={`p-2 rounded-lg transition-colors ${isListening ? 'bg-red-100 text-red-600' : 'bg-muted text-muted-foreground hover:bg-accent'}`}
              title={isListening ? 'Stop listening' : 'Voice input'}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          )}
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={submit}
            disabled={!value.trim() || disabled}
            className="p-2 bg-primary text-primary-foreground rounded-lg disabled:opacity-40 hover:bg-primary/90 transition-colors"
          >
            <Send className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
