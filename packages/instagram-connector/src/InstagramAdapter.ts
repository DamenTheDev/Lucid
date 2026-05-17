import {
  Lucid,
  Platform,
  User,
  Thread,
  Message,
  type NetworkAdapter,
} from '@lucid/core';

const INSTAGRAM_API_BASE = 'https://www.instagram.com';
const POLL_INTERVAL_MS = 5000;

interface IGUser {
  pk: string;
  username: string;
  full_name: string;
  profile_pic_url: string;
}

interface IGItem {
  item_id: string;
  user_id: string;
  text?: string;
  timestamp: number;
  item_type: string;
}

interface IGThread {
  thread_id: string;
  thread_title: string;
  users: IGUser[];
  items: IGItem[];
  newest_cursor?: string;
}

interface IGInboxResponse {
  inbox: {
    threads: IGThread[];
    oldest_cursor?: string;
    has_older?: boolean;
  };
  status: string;
}

export class InstagramAdapter implements NetworkAdapter {
  readonly platform: Platform;
  private pollInterval: ReturnType<typeof setInterval> | null = null;
  private messageCallbacks: ((msg: Message) => void)[] = [];
  private lastCursor: string | undefined;
  private selfUser: User | null = null;

  constructor(
    private readonly lucid: Lucid,
    private readonly credentials: {
      sessionId: string;
      csrfToken: string;
      dsUserId: string;
    }
  ) {
    this.platform = new Platform(lucid, { name: 'Instagram', type: 'instagram' });
    lucid.addAdapter(this.platform.id, this);
  }

  async connect(): Promise<void> {
    this.selfUser = new User(this.lucid, {
      externalId: this.credentials.dsUserId,
      platform: this.platform,
      username: 'me',
      displayName: 'Me',
    });

    await this.fetchThreads();
    this.pollInterval = setInterval(() => {
      this.poll().catch(console.error);
    }, POLL_INTERVAL_MS);
  }

  async disconnect(): Promise<void> {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
  }

  async fetchThreads(): Promise<void> {
    const data = await this.fetchInbox();
    if (!data) return;
    for (const igThread of data.inbox.threads) {
      this.processThread(igThread);
    }
  }

  async fetchMessages(thread: Thread, limit = 20): Promise<void> {
    const url = `${INSTAGRAM_API_BASE}/api/v1/direct_v2/threads/${thread.id}/?limit=${limit}`;
    const response = await this.igFetch(url);
    if (!response.ok) return;
    const data = (await response.json()) as { thread: IGThread };
    if (data.thread) {
      this.processThread(data.thread);
    }
  }

  async sendMessage(thread: Thread, content: string): Promise<void> {
    const url = `${INSTAGRAM_API_BASE}/api/v1/direct_v2/threads/${thread.id}/items/`;
    const body = new URLSearchParams({
      text: content,
      _csrftoken: this.credentials.csrfToken,
      _uid: this.credentials.dsUserId,
    });
    const response = await this.igFetch(url, { method: 'POST', body: body.toString() });
    if (!response.ok) {
      throw new Error(`Instagram sendMessage failed: ${response.status}`);
    }
  }

  onMessage(callback: (msg: Message) => void): () => void {
    this.messageCallbacks.push(callback);
    return () => {
      this.messageCallbacks = this.messageCallbacks.filter((cb) => cb !== callback);
    };
  }

  private async poll(): Promise<void> {
    const data = await this.fetchInbox(this.lastCursor);
    if (!data) return;
    for (const igThread of data.inbox.threads) {
      this.processThread(igThread, true);
    }
    if (data.inbox.oldest_cursor) {
      this.lastCursor = data.inbox.oldest_cursor;
    }
  }

  private processThread(igThread: IGThread, emitCallbacks = false): Thread {
    let thread = this.lucid.threads.get(igThread.thread_id);
    if (!thread) {
      const participants: User[] = [];
      for (const igUser of igThread.users) {
        let user = Array.from(this.lucid.users.values()).find(
          (u) => u.externalId === igUser.pk && u.platform.id === this.platform.id
        );
        if (!user) {
          user = new User(this.lucid, {
            externalId: igUser.pk,
            platform: this.platform,
            username: igUser.username,
            displayName: igUser.full_name || igUser.username,
            avatarUrl: igUser.profile_pic_url,
          });
        }
        participants.push(user);
      }
      thread = new Thread(this.lucid, {
        id: igThread.thread_id,
        platform: this.platform,
        participants,
        name: igThread.thread_title,
      });
    }

    for (const item of igThread.items) {
      if (item.item_type !== 'text' || !item.text) continue;
      if (this.lucid.messages.has(item.item_id)) continue;

      const sender =
        Array.from(this.lucid.users.values()).find(
          (u) => u.externalId === String(item.user_id) && u.platform.id === this.platform.id
        ) ?? this.selfUser;

      if (!sender) continue;

      const message = new Message(this.lucid, {
        id: item.item_id,
        thread,
        platform: this.platform,
        sender,
        content: item.text,
        // Instagram timestamps are in microseconds; divide by 1_000_000 → seconds → ms for Date
        timestamp: new Date(item.timestamp / 1_000_000 * 1000),
      });

      if (emitCallbacks) {
        for (const cb of this.messageCallbacks) cb(message);
      }
    }

    return thread;
  }

  private async fetchInbox(cursor?: string): Promise<IGInboxResponse | null> {
    let url = `${INSTAGRAM_API_BASE}/api/v1/direct_v2/inbox/`;
    if (cursor) url += `?cursor=${cursor}`;
    const response = await this.igFetch(url);
    if (!response.ok) return null;
    return response.json() as Promise<IGInboxResponse>;
  }

  private igFetch(url: string, options: RequestInit = {}): Promise<Response> {
    return fetch(url, {
      ...options,
      headers: {
        Cookie: `sessionid=${this.credentials.sessionId}; csrftoken=${this.credentials.csrfToken}; ds_user_id=${this.credentials.dsUserId}`,
        'X-CSRFToken': this.credentials.csrfToken,
        'User-Agent':
          'Mozilla/5.0 (Linux; Android 10; SM-G975U) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
        'X-IG-App-ID': '936619743392459',
        ...(options.headers as Record<string, string>),
      },
    });
  }
}
