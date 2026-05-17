import { nanoid } from 'nanoid';
import type { Lucid } from '../Lucid';
import type { Platform } from './Platform';
import type { Thread } from './Thread';
import type { User } from './User';

export interface MessageDTO {
  id: string;
  threadId: string;
  platformId: string;
  senderId: string;
  content: string;
  timestamp: string;
}

export class Message {
  readonly id: string;
  readonly thread: Thread;
  readonly platform: Platform;
  readonly sender: User;
  readonly content: string;
  readonly timestamp: Date;

  constructor(
    private readonly lucid: Lucid,
    params: {
      id?: string;
      thread: Thread;
      platform: Platform;
      sender: User;
      content: string;
      timestamp?: Date;
    }
  ) {
    this.id = params.id ?? nanoid();
    this.thread = params.thread;
    this.platform = params.platform;
    this.sender = params.sender;
    this.content = params.content;
    this.timestamp = params.timestamp ?? new Date();
    lucid.registerMessage(this);
  }

  dump(): MessageDTO {
    return {
      id: this.id,
      threadId: this.thread.id,
      platformId: this.platform.id,
      senderId: this.sender.id,
      content: this.content,
      timestamp: this.timestamp.toISOString(),
    };
  }

  static load(lucid: Lucid, dto: MessageDTO): Message {
    const thread = lucid.threads.get(dto.threadId);
    if (!thread) throw new Error(`Thread ${dto.threadId} not found`);
    const platform = lucid.platforms.get(dto.platformId);
    if (!platform) throw new Error(`Platform ${dto.platformId} not found`);
    const sender = lucid.users.get(dto.senderId);
    if (!sender) throw new Error(`User ${dto.senderId} not found`);
    return new Message(lucid, {
      id: dto.id,
      thread,
      platform,
      sender,
      content: dto.content,
      timestamp: new Date(dto.timestamp),
    });
  }
}
