import { Lucid } from '../Lucid';
import { Platform } from '../models/Platform';
import { User } from '../models/User';
import { Thread } from '../models/Thread';
import { Message } from '../models/Message';

describe('Message', () => {
  let lucid: Lucid;
  let platform: Platform;
  let user: User;
  let thread: Thread;

  beforeEach(() => {
    lucid = new Lucid();
    platform = new Platform(lucid, { name: 'Discord', type: 'discord' });
    user = new User(lucid, { externalId: 'ext-1', platform, username: 'alice' });
    thread = new Thread(lucid, { platform, participants: [user] });
  });

  it('should create message with generated id', () => {
    const m = new Message(lucid, { thread, platform, sender: user, content: 'Hello!' });
    expect(m.id).toBeDefined();
    expect(m.content).toBe('Hello!');
    expect(m.sender).toBe(user);
    expect(m.thread).toBe(thread);
    expect(m.platform).toBe(platform);
  });

  it('should self-register with lucid', () => {
    const m = new Message(lucid, { thread, platform, sender: user, content: 'Hi' });
    expect(lucid.messages.get(m.id)).toBe(m);
  });

  it('should be added to thread messages', () => {
    const m = new Message(lucid, { thread, platform, sender: user, content: 'Hi' });
    expect(thread.messages).toContain(m);
  });

  it('should dump to DTO', () => {
    const ts = new Date('2024-01-01T00:00:00Z');
    const m = new Message(lucid, {
      id: 'm1',
      thread,
      platform,
      sender: user,
      content: 'Hello!',
      timestamp: ts,
    });
    const dto = m.dump();
    expect(dto).toEqual({
      id: 'm1',
      threadId: thread.id,
      platformId: platform.id,
      senderId: user.id,
      content: 'Hello!',
      timestamp: ts.toISOString(),
    });
  });

  it('should load from DTO', () => {
    const ts = new Date('2024-01-01T00:00:00Z');
    const dto = {
      id: 'm1',
      threadId: thread.id,
      platformId: platform.id,
      senderId: user.id,
      content: 'Loaded!',
      timestamp: ts.toISOString(),
    };
    const m = Message.load(lucid, dto);
    expect(m.id).toBe('m1');
    expect(m.content).toBe('Loaded!');
    expect(m.thread).toBe(thread);
    expect(m.sender).toBe(user);
  });

  it('should use provided timestamp', () => {
    const ts = new Date('2024-06-15T12:00:00Z');
    const m = new Message(lucid, { thread, platform, sender: user, content: 'Hi', timestamp: ts });
    expect(m.timestamp).toEqual(ts);
  });
});
