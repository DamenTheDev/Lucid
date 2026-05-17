import { Lucid } from '../Lucid';
import { Platform } from '../models/Platform';
import { User } from '../models/User';

describe('User', () => {
  let lucid: Lucid;
  let platform: Platform;

  beforeEach(() => {
    lucid = new Lucid();
    platform = new Platform(lucid, { name: 'Discord', type: 'discord' });
  });

  it('should create user with generated id', () => {
    const u = new User(lucid, { externalId: 'ext-1', platform, username: 'alice' });
    expect(u.id).toBeDefined();
    expect(u.externalId).toBe('ext-1');
    expect(u.platform).toBe(platform);
    expect(u.username).toBe('alice');
  });

  it('should self-register with lucid', () => {
    const u = new User(lucid, { externalId: 'ext-1', platform, username: 'alice' });
    expect(lucid.users.get(u.id)).toBe(u);
  });

  it('should dump to DTO', () => {
    const u = new User(lucid, {
      id: 'u1',
      externalId: 'ext-1',
      platform,
      username: 'alice',
      displayName: 'Alice',
      avatarUrl: 'https://example.com/alice.png',
    });
    const dto = u.dump();
    expect(dto).toEqual({
      id: 'u1',
      externalId: 'ext-1',
      platformId: platform.id,
      username: 'alice',
      displayName: 'Alice',
      avatarUrl: 'https://example.com/alice.png',
    });
  });

  it('should load from DTO', () => {
    const dto = {
      id: 'u1',
      externalId: 'ext-1',
      platformId: platform.id,
      username: 'bob',
    };
    const u = User.load(lucid, dto);
    expect(u.id).toBe('u1');
    expect(u.username).toBe('bob');
    expect(u.platform).toBe(platform);
  });

  it('should throw when loading with missing platform', () => {
    expect(() =>
      User.load(lucid, { id: 'u1', externalId: 'e1', platformId: 'nonexistent', username: 'x' })
    ).toThrow('Platform nonexistent not found');
  });
});
