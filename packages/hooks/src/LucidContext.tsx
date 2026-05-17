import React, { createContext, useContext, type ReactNode } from 'react';
import type { Lucid } from '@lucid/core';

const LucidContext = createContext<Lucid | null>(null);

export interface LucidProviderProps {
  lucid: Lucid;
  children: ReactNode;
}

export function LucidProvider({ lucid, children }: LucidProviderProps): JSX.Element {
  return <LucidContext.Provider value={lucid}>{children}</LucidContext.Provider>;
}

export function useLucidContext(): Lucid {
  const ctx = useContext(LucidContext);
  if (!ctx) throw new Error('useLucidContext must be used inside <LucidProvider>');
  return ctx;
}
