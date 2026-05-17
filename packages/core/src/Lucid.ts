import { createStore } from 'zustand/vanilla';
import type { NetworkAdapter } from './adapters/NetworkAdapter';
import type { Platform, PlatformDTO } from './models/Platform';
import type { User, UserDTO } from './models/User';
import type { Thread, ThreadDTO } from './models/Thread';
import type { Message, MessageDTO } from './models/Message';

export interface LucidState {
  platforms: Record<string, PlatformDTO>;
  users: Record<string, UserDTO>;
  threads: Record<string, ThreadDTO>;
  messages: Record<string, MessageDTO>;
}

export interface LucidSnapshot {
  platforms: PlatformDTO[];
  users: UserDTO[];
  threads: ThreadDTO[];
  messages: MessageDTO[];
}

export class Lucid {
  readonly platforms = new Map<string, Platform>();
  readonly users = new Map<string, User>();
  readonly threads = new Map<string, Thread>();
  readonly messages = new Map<string, Message>();
  private readonly _adapters = new Map<string, NetworkAdapter>();

  readonly store = createStore<LucidState>(() => ({
    platforms: {},
    users: {},
    threads: {},
    messages: {},
  }));

  registerPlatform(p: Platform): void {
    this.platforms.set(p.id, p);
    this.store.setState((s) => ({
      platforms: { ...s.platforms, [p.id]: p.dump() },
    }));
  }

  registerUser(u: User): void {
    this.users.set(u.id, u);
    this.store.setState((s) => ({
      users: { ...s.users, [u.id]: u.dump() },
    }));
  }

  registerThread(t: Thread): void {
    this.threads.set(t.id, t);
    this.store.setState((s) => ({
      threads: { ...s.threads, [t.id]: t.dump() },
    }));
  }

  registerMessage(m: Message): void {
    this.messages.set(m.id, m);
    // Also append to thread
    if (!m.thread.messages.includes(m)) {
      m.thread.messages.push(m);
    }
    this.store.setState((s) => ({
      messages: { ...s.messages, [m.id]: m.dump() },
      threads: { ...s.threads, [m.thread.id]: m.thread.dump() },
    }));
  }

  addAdapter(platformId: string, adapter: NetworkAdapter): void {
    this._adapters.set(platformId, adapter);
  }

  getAdapter(platformId: string): NetworkAdapter | undefined {
    return this._adapters.get(platformId);
  }

  async connect(): Promise<void> {
    await Promise.all(Array.from(this._adapters.values()).map((a) => a.connect()));
  }

  async disconnect(): Promise<void> {
    await Promise.all(Array.from(this._adapters.values()).map((a) => a.disconnect()));
  }

  dump(): LucidSnapshot {
    return {
      platforms: Array.from(this.platforms.values()).map((p) => p.dump()),
      users: Array.from(this.users.values()).map((u) => u.dump()),
      threads: Array.from(this.threads.values()).map((t) => t.dump()),
      messages: Array.from(this.messages.values()).map((m) => m.dump()),
    };
  }

  static load(snapshot: LucidSnapshot): Lucid {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { Platform } = require('./models/Platform') as typeof import('./models/Platform');
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { User } = require('./models/User') as typeof import('./models/User');
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { Thread } = require('./models/Thread') as typeof import('./models/Thread');
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { Message } = require('./models/Message') as typeof import('./models/Message');

    const lucid = new Lucid();
    for (const dto of snapshot.platforms) Platform.load(lucid, dto);
    for (const dto of snapshot.users) User.load(lucid, dto);
    for (const dto of snapshot.threads) Thread.load(lucid, dto);
    for (const dto of snapshot.messages) Message.load(lucid, dto);
    return lucid;
  }
}
