import { useLucidContext } from './LucidContext';
import type { Lucid } from '@lucid/core';

export function useLucid(): Lucid {
  return useLucidContext();
}
