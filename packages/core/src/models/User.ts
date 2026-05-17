import { nanoid } from 'nanoid';
import type { Lucid } from '../Lucid';
import type { Platform } from './Platform';

export interface UserDTO {
  id: string;
  externalId: string;
  platformId: string;
  username: string;
  displayName?: string;
  avatarUrl?: string;
}

export class User {
  readonly id: string;
  readonly externalId: string;
  readonly platform: Platform;
  username: string;
  displayName?: string;
  avatarUrl?: string;

  constructor(
    private readonly lucid: Lucid,
    params: {
      id?: string;
      externalId: string;
      platform: Platform;
      username: string;
      displayName?: string;
      avatarUrl?: string;
    }
  ) {
    this.id = params.id ?? nanoid();
    this.externalId = params.externalId;
    this.platform = params.platform;
    this.username = params.username;
    this.displayName = params.displayName;
    this.avatarUrl = params.avatarUrl;
    lucid.registerUser(this);
  }

  dump(): UserDTO {
    return {
      id: this.id,
      externalId: this.externalId,
      platformId: this.platform.id,
      username: this.username,
      displayName: this.displayName,
      avatarUrl: this.avatarUrl,
    };
  }

  static load(lucid: Lucid, dto: UserDTO): User {
    const platform = lucid.platforms.get(dto.platformId);
    if (!platform) throw new Error(`Platform ${dto.platformId} not found`);
    return new User(lucid, {
      id: dto.id,
      externalId: dto.externalId,
      platform,
      username: dto.username,
      displayName: dto.displayName,
      avatarUrl: dto.avatarUrl,
    });
  }
}
