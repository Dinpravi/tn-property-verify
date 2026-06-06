import { create } from 'zustand';
import { Message } from '../types';

interface ChatState {
  activeThreadId: string | null;
  unreadCount: number;
  messages: Record<string, Message[]>; // keyed by "senderId_receiverId"
  // Actions
  setActiveThread: (threadId: string | null) => void;
  setUnreadCount: (count: number) => void;
  addMessage: (threadKey: string, message: Message) => void;
  setMessages: (threadKey: string, messages: Message[]) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  activeThreadId: null,
  unreadCount: 0,
  messages: {},

  setActiveThread: (activeThreadId) => set({ activeThreadId }),

  setUnreadCount: (unreadCount) => set({ unreadCount }),

  addMessage: (threadKey, message) =>
    set((s) => ({
      messages: {
        ...s.messages,
        [threadKey]: [...(s.messages[threadKey] ?? []), message],
      },
    })),

  setMessages: (threadKey, messages) =>
    set((s) => ({
      messages: { ...s.messages, [threadKey]: messages },
    })),
}));
