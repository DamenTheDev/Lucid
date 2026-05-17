import { nanoid } from 'nanoid';
import type { Lucid } from '../Lucid';

export type PlatformType = 'discord' | 'instagram';

export interface PlatformDTO {
  id: string;
  name: string;
  type: PlatformType;
}

export class Platform {
  readonly id: string;
  name: string;
  readonly type: PlatformType;

  constructor(
    private readonly lucid: Lucid,
    params: { id?: string; name: string; type: PlatformType }
  ) {
    this.id = params.id ?? nanoid();
    this.name = params.name;
    this.type = params.type;
    lucid.registerPlatform(this);
  }

  dump(): PlatformDTO {
    return { id: this.id, name: this.name, type: this.type };
  }

  static load(lucid: Lucid, dto: PlatformDTO): Platform {
    return new Platform(lucid, dto);
  }
}
