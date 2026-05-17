import { Lucid } from '../Lucid';
import { Platform } from '../models/Platform';
import { User } from '../models/User';
import { Thread } from '../models/Thread';

describe('Thread', () => {
  let lucid: Lucid;
  let platform: Platform;
  let user: User;

  beforeEach(() => {
    lucid = new Lucid();
    platform = new Platform(lucid, { name: 'Discord', type: 'discord' });
    user = new User(lucid, { externalId: 'ext-1', platform, username: 'alice' });
  });

  it('should create thread with generated id', () => {
    const t = new Thread(lucid, { platform, participants: [user] });
    expect(t.id).toBeDefined();
    expect(t.platform).toBe(platform);
    expect(t.participants.has(user)).toBe(true);
  });

  it('should self-register with lucid', () => {
    const t = new Thread(lucid, { platform });
    expect(lucid.threads.get(t.id)).toBe(t);
  });

  it('should dump to DTO', () => {
    const t = new Thread(lucid, { id: 't1', platform, participants: [user], name: 'Test' });
    const dto = t.dump();
    expect(dto).toEqual({
      id: 't1',
      platformId: platform.id,
      participantIds: [user.id],
      name: 'Test',
      messageIds: [],
    });
  });

  it('should load from DTO', () => {
    const dto = {
      id: 't1',
      platformId: platform.id,
      participantIds: [user.id],
      name: 'Test Thread',
      messageIds: [],
    };
    const t = Thread.load(lucid, dto);
    expect(t.id).toBe('t1');
    expect(t.platform).toBe(platform);
    expect(t.participants.has(user)).toBe(true);
    expect(t.name).toBe('Test Thread');
  });

  it('should add participant', () => {
    const t = new Thread(lucid, { platform });
    t.addParticipant(user);
    expect(t.participants.has(user)).toBe(true);
  });

  it('should throw when sending message without adapter', async () => {
    const t = new Thread(lucid, { platform });
    await expect(t.sendMessage('hello')).rejects.toThrow();
  });
});
