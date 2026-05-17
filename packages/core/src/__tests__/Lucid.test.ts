import { Lucid } from '../Lucid';
import { Platform } from '../models/Platform';
import { User } from '../models/User';
import { Thread } from '../models/Thread';
import { Message } from '../models/Message';

describe('Lucid', () => {
  let lucid: Lucid;

  beforeEach(() => {
    lucid = new Lucid();
  });

  it('should create a new Lucid instance with empty maps', () => {
    expect(lucid.platforms.size).toBe(0);
    expect(lucid.users.size).toBe(0);
    expect(lucid.threads.size).toBe(0);
    expect(lucid.messages.size).toBe(0);
  });

  it('should register platform via constructor', () => {
    const platform = new Platform(lucid, { name: 'Discord', type: 'discord' });
    expect(lucid.platforms.size).toBe(1);
    expect(lucid.platforms.get(platform.id)).toBe(platform);
  });

  it('should update the store when a platform is registered', () => {
    const platform = new Platform(lucid, { name: 'Discord', type: 'discord' });
    const state = lucid.store.getState();
    expect(state.platforms[platform.id]).toEqual(platform.dump());
  });

  it('should dump and load a snapshot', () => {
    const platform = new Platform(lucid, { name: 'Discord', type: 'discord' });
    const user = new User(lucid, {
      externalId: 'ext-1',
      platform,
      username: 'testuser',
    });
    const thread = new Thread(lucid, { platform, participants: [user], name: 'Test Thread' });
    new Message(lucid, { thread, platform, sender: user, content: 'Hello!' });

    const snapshot = lucid.dump();
    const restored = Lucid.load(snapshot);

    expect(restored.platforms.size).toBe(1);
    expect(restored.users.size).toBe(1);
    expect(restored.threads.size).toBe(1);
    expect(restored.messages.size).toBe(1);

    const restoredPlatform = Array.from(restored.platforms.values())[0];
    expect(restoredPlatform.name).toBe('Discord');
    expect(restoredPlatform.type).toBe('discord');
  });

  it('should add and retrieve an adapter', () => {
    const platform = new Platform(lucid, { name: 'Discord', type: 'discord' });
    const mockAdapter = {
      platform,
      connect: jest.fn(),
      disconnect: jest.fn(),
      fetchThreads: jest.fn(),
      fetchMessages: jest.fn(),
      sendMessage: jest.fn(),
      onMessage: jest.fn(),
    };
    lucid.addAdapter(platform.id, mockAdapter);
    expect(lucid.getAdapter(platform.id)).toBe(mockAdapter);
  });

  it('should call connect on all adapters', async () => {
    const platform = new Platform(lucid, { name: 'Discord', type: 'discord' });
    const mockAdapter = {
      platform,
      connect: jest.fn().mockResolvedValue(undefined),
      disconnect: jest.fn().mockResolvedValue(undefined),
      fetchThreads: jest.fn(),
      fetchMessages: jest.fn(),
      sendMessage: jest.fn(),
      onMessage: jest.fn(),
    };
    lucid.addAdapter(platform.id, mockAdapter);
    await lucid.connect();
    expect(mockAdapter.connect).toHaveBeenCalledTimes(1);
  });
});
