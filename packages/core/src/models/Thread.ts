import { nanoid } from 'nanoid';
import type { Lucid } from '../Lucid';
import type { Platform } from './Platform';
import type { User } from './User';
import type { Message } from './Message';

export interface ThreadDTO {
  id: string;
  platformId: string;
  participantIds: string[];
  name?: string;
  messageIds: string[];
}

export class Thread {
  readonly id: string;
  readonly platform: Platform;
  readonly participants: Set<User>;
  name?: string;
  readonly messages: Message[];

  constructor(
    private readonly lucid: Lucid,
    params: {
      id?: string;
      platform: Platform;
      participants?: User[];
      name?: string;
    }
  ) {
    this.id = params.id ?? nanoid();
    this.platform = params.platform;
    this.participants = new Set(params.participants ?? []);
    this.name = params.name;
    this.messages = [];
    lucid.registerThread(this);
  }

  addParticipant(user: User): void {
    this.participants.add(user);
    this.lucid.store.setState((s) => ({
      threads: { ...s.threads, [this.id]: this.dump() },
    }));
  }

  async sendMessage(content: string): Promise<void> {
    const adapter = this.lucid.getAdapter(this.platform.id);
    if (!adapter) throw new Error(`No adapter for platform ${this.platform.id}`);
    await adapter.sendMessage(this, content);
  }

  dump(): ThreadDTO {
    return {
      id: this.id,
      platformId: this.platform.id,
      participantIds: Array.from(this.participants).map((u) => u.id),
      name: this.name,
      messageIds: this.messages.map((m) => m.id),
    };
  }

  static load(lucid: Lucid, dto: ThreadDTO): Thread {
    const platform = lucid.platforms.get(dto.platformId);
    if (!platform) throw new Error(`Platform ${dto.platformId} not found`);
    const participants = dto.participantIds.map((id) => {
      const u = lucid.users.get(id);
      if (!u) throw new Error(`User ${id} not found`);
      return u;
    });
    return new Thread(lucid, { id: dto.id, platform, participants, name: dto.name });
  }
}
