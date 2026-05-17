import { Lucid } from '../Lucid';
import { Platform } from '../models/Platform';

describe('Platform', () => {
  let lucid: Lucid;

  beforeEach(() => {
    lucid = new Lucid();
  });

  it('should create a platform with generated id', () => {
    const p = new Platform(lucid, { name: 'Discord', type: 'discord' });
    expect(p.id).toBeDefined();
    expect(p.name).toBe('Discord');
    expect(p.type).toBe('discord');
  });

  it('should create a platform with specified id', () => {
    const p = new Platform(lucid, { id: 'discord-1', name: 'Discord', type: 'discord' });
    expect(p.id).toBe('discord-1');
  });

  it('should self-register with lucid', () => {
    const p = new Platform(lucid, { name: 'Discord', type: 'discord' });
    expect(lucid.platforms.get(p.id)).toBe(p);
  });

  it('should dump to DTO', () => {
    const p = new Platform(lucid, { id: 'p1', name: 'Discord', type: 'discord' });
    const dto = p.dump();
    expect(dto).toEqual({ id: 'p1', name: 'Discord', type: 'discord' });
  });

  it('should load from DTO', () => {
    const dto = { id: 'p1', name: 'Instagram', type: 'instagram' as const };
    const p = Platform.load(lucid, dto);
    expect(p.id).toBe('p1');
    expect(p.name).toBe('Instagram');
    expect(p.type).toBe('instagram');
    expect(lucid.platforms.get('p1')).toBe(p);
  });
});
