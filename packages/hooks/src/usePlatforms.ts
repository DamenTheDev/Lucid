import { useStore } from 'zustand';
import { useLucidContext } from './LucidContext';
import type { PlatformDTO } from '@lucid/core';

export function usePlatforms(): PlatformDTO[] {
  const lucid = useLucidContext();
  return useStore(lucid.store, (s) => Object.values(s.platforms));
}
