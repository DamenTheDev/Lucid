import { useStore } from 'zustand';
import { useLucidContext } from './LucidContext';
import type { MessageDTO } from '@lucid/core';

export function useMessages(threadId: string): MessageDTO[] {
  const lucid = useLucidContext();
  return useStore(lucid.store, (s) =>
    Object.values(s.messages).filter((m) => m.threadId === threadId)
  );
}
