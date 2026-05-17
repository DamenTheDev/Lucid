import type { Platform } from '../models/Platform';
import type { Thread } from '../models/Thread';
import type { Message } from '../models/Message';

export interface NetworkAdapter {
  readonly platform: Platform;
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  fetchThreads(): Promise<void>;
  fetchMessages(thread: Thread, limit?: number): Promise<void>;
  sendMessage(thread: Thread, content: string): Promise<void>;
  onMessage(callback: (message: Message) => void): () => void;
}
