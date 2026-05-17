import WebSocket from 'ws';
import {
  Lucid,
  Platform,
  User,
  Thread,
  Message,
  type NetworkAdapter,
} from '@lucid/core';

const GATEWAY_URL = 'wss://gateway.discord.gg/?v=10&encoding=json';
const DEFAULT_HEARTBEAT_INTERVAL_MS = 41_250;

const OP_DISPATCH = 0;
const OP_HEARTBEAT = 1;
const OP_IDENTIFY = 2;
const OP_RECONNECT = 7;
const OP_INVALID_SESSION = 9;
const OP_HELLO = 10;
const OP_HEARTBEAT_ACK = 11;

const DM_CHANNEL = 1;
const GROUP_DM = 3;

const DIRECT_MESSAGES_INTENT = 1 << 12;

interface GatewayPayload {
  op: number;
  d: unknown;
  s: number | null;
  t: string | null;
}

interface ReadyData {
  session_id: string;
  user: {
    id: string;
    username: string;
    discriminator: string;
    avatar: string | null;
  };
}

interface MessageCreateData {
  id: string;
  channel_id: string;
  guild_id?: string;
  author: {
    id: string;
    username: string;
    discriminator: string;
    avatar: string | null;
  };
  content: string;
  timestamp: string;
  channel_type?: number;
}

interface ChannelCreateData {
  id: string;
  type: number;
  name?: string;
  recipients?: Array<{ id: string; username: string; discriminator: string; avatar: string | null }>;
}

export class DiscordAdapter implements NetworkAdapter {
  readonly platform: Platform;
  private ws: WebSocket | null = null;
  private heartbeatInterval: ReturnType<typeof setInterval> | null = null;
  private sequence: number | null = null;
  private sessionId: string | null = null;
  private selfUser: User | null = null;
  private messageCallbacks: ((msg: Message) => void)[] = [];
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private readonly lucid: Lucid,
    private readonly token: string
  ) {
    this.platform = new Platform(lucid, { name: 'Discord', type: 'discord' });
    lucid.addAdapter(this.platform.id, this);
  }

  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(GATEWAY_URL);

      this.ws.on('open', () => {
        // connected, waiting for Hello
      });

      this.ws.on('message', (data: WebSocket.RawData) => {
        const payload = JSON.parse(data.toString()) as GatewayPayload;
        this.handlePayload(payload, resolve);
      });

      this.ws.on('error', (err) => {
        reject(err);
      });

      this.ws.on('close', (code) => {
        this.cleanup();
        if (code !== 1000) {
          this.scheduleReconnect();
        }
      });
    });
  }

  async disconnect(): Promise<void> {
    this.cleanup();
    if (this.ws) {
      this.ws.close(1000);
      this.ws = null;
    }
  }

  async fetchThreads(): Promise<void> {
    // Discord pushes DM channels via CHANNEL_CREATE
  }

  async fetchMessages(_thread: Thread, _limit?: number): Promise<void> {
    // Gateway-based adapter
  }

  async sendMessage(thread: Thread, content: string): Promise<void> {
    const response = await fetch(`https://discord.com/api/v10/channels/${thread.id}/messages`, {
      method: 'POST',
      headers: {
        Authorization: this.token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ content }),
    });
    if (!response.ok) {
      throw new Error(`Discord sendMessage failed: ${response.status}`);
    }
  }

  onMessage(callback: (msg: Message) => void): () => void {
    this.messageCallbacks.push(callback);
    return () => {
      this.messageCallbacks = this.messageCallbacks.filter((cb) => cb !== callback);
    };
  }

  private handlePayload(payload: GatewayPayload, onReady: (value: void) => void): void {
    if (payload.s !== null) {
      this.sequence = payload.s;
    }

    switch (payload.op) {
      case OP_HELLO: {
        const d = payload.d as { heartbeat_interval: number };
        this.startHeartbeat(d.heartbeat_interval);
        this.identify();
        break;
      }
      case OP_HEARTBEAT_ACK:
        break;
      case OP_HEARTBEAT:
        this.sendHeartbeat();
        break;
      case OP_RECONNECT:
        this.ws?.close();
        break;
      case OP_INVALID_SESSION:
        setTimeout(() => this.identify(), 2500);
        break;
      case OP_DISPATCH:
        this.handleDispatch(payload.t!, payload.d, onReady);
        break;
    }
  }

  private handleDispatch(event: string, data: unknown, onReady: (value: void) => void): void {
    switch (event) {
      case 'READY': {
        const d = data as ReadyData;
        this.sessionId = d.session_id;
        this.selfUser = new User(this.lucid, {
          externalId: d.user.id,
          platform: this.platform,
          username: d.user.username,
          displayName: d.user.username,
          avatarUrl: d.user.avatar
            ? `https://cdn.discordapp.com/avatars/${d.user.id}/${d.user.avatar}.png`
            : undefined,
        });
        onReady();
        break;
      }
      case 'MESSAGE_CREATE': {
        const d = data as MessageCreateData;
        if (d.guild_id) return;
        this.handleMessageCreate(d);
        break;
      }
      case 'CHANNEL_CREATE': {
        const d = data as ChannelCreateData;
        if (d.type === DM_CHANNEL || d.type === GROUP_DM) {
          this.ensureThread(d);
        }
        break;
      }
    }
  }

  private handleMessageCreate(d: MessageCreateData): void {
    const externalUserId = d.author.id;
    let sender = Array.from(this.lucid.users.values()).find(
      (u) => u.externalId === externalUserId && u.platform.id === this.platform.id
    );
    if (!sender) {
      sender = new User(this.lucid, {
        externalId: d.author.id,
        platform: this.platform,
        username: d.author.username,
        displayName: d.author.discriminator !== '0'
          ? `${d.author.username}#${d.author.discriminator}`
          : d.author.username,
        avatarUrl: d.author.avatar
          ? `https://cdn.discordapp.com/avatars/${d.author.id}/${d.author.avatar}.png`
          : undefined,
      });
    }

    let thread = this.lucid.threads.get(d.channel_id);
    if (!thread) {
      thread = new Thread(this.lucid, {
        id: d.channel_id,
        platform: this.platform,
      });
    }

    const message = new Message(this.lucid, {
      id: d.id,
      thread,
      platform: this.platform,
      sender,
      content: d.content,
      timestamp: new Date(d.timestamp),
    });

    for (const cb of this.messageCallbacks) cb(message);
  }

  private ensureThread(d: ChannelCreateData): Thread {
    let thread = this.lucid.threads.get(d.id);
    if (!thread) {
      const participants: User[] = [];
      for (const r of d.recipients ?? []) {
        let user = Array.from(this.lucid.users.values()).find(
          (u) => u.externalId === r.id && u.platform.id === this.platform.id
        );
        if (!user) {
          user = new User(this.lucid, {
            externalId: r.id,
            platform: this.platform,
            username: r.username,
            displayName: r.discriminator !== '0'
              ? `${r.username}#${r.discriminator}`
              : r.username,
            avatarUrl: r.avatar
              ? `https://cdn.discordapp.com/avatars/${r.id}/${r.avatar}.png`
              : undefined,
          });
        }
        participants.push(user);
      }
      thread = new Thread(this.lucid, {
        id: d.id,
        platform: this.platform,
        participants,
        name: d.name,
      });
    }
    return thread;
  }

  private identify(): void {
    this.send({
      op: OP_IDENTIFY,
      d: {
        token: this.token,
        intents: DIRECT_MESSAGES_INTENT,
        properties: {
          os: 'linux',
          browser: 'lucid',
          device: 'lucid',
        },
      },
    });
  }

  private startHeartbeat(serverIntervalMs: number): void {
    // Use the server-suggested interval, clamped to a safe range (10s–60s).
    // Discord typically sends 41250ms; we validate before use.
    const safeInterval = Number.isFinite(serverIntervalMs) && serverIntervalMs >= 10_000 && serverIntervalMs <= 60_000
      ? serverIntervalMs
      : DEFAULT_HEARTBEAT_INTERVAL_MS;
    this.heartbeatInterval = setInterval(() => {
      this.sendHeartbeat();
    }, safeInterval);
  }

  private sendHeartbeat(): void {
    this.send({ op: OP_HEARTBEAT, d: this.sequence });
  }

  private send(payload: object): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    }
  }

  private cleanup(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
  }

  private scheduleReconnect(): void {
    this.reconnectTimeout = setTimeout(() => {
      this.connect().catch(console.error);
    }, 5000);
  }
}
