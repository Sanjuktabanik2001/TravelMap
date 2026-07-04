import { create } from 'zustand';
import type { Message } from '@roamwise/shared';

interface ChatState {
  messages: Message[];
  isStreaming: boolean;
  streamBuffer: string;
  addMessage: (msg: Message) => void;
  setMessages: (msgs: Message[]) => void;
  setStreaming: (v: boolean) => void;
  appendBuffer: (token: string) => void;
  clearBuffer: () => void;
}

export const useChatStore = create<ChatState>()((set) => ({
  messages: [],
  isStreaming: false,
  streamBuffer: '',
  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
  setMessages: (messages) => set({ messages }),
  setStreaming: (isStreaming) => set({ isStreaming }),
  appendBuffer: (token) => set((s) => ({ streamBuffer: s.streamBuffer + token })),
  clearBuffer: () => set({ streamBuffer: '' }),
}));
