import { useStore } from 'zustand';
import { useLucidContext } from './LucidContext';
import type { ThreadDTO } from '@lucid/core';

export function useThreads(platformId?: string): ThreadDTO[] {
  const lucid = useLucidContext();
  return useStore(lucid.store, (s) => {
    const all = Object.values(s.threads);
    return platformId ? all.filter((t) => t.platformId === platformId) : all;
  });
}
