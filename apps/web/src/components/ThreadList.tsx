import React from 'react';
import type { ThreadDTO, PlatformDTO } from '@lucid/core';
import { PlatformBadge } from './PlatformBadge';

interface Props {
  threads: ThreadDTO[];
  platforms: PlatformDTO[];
  selectedThreadId: string | null;
  onSelectThread: (id: string) => void;
}

export function ThreadList({ threads, platforms, selectedThreadId, onSelectThread }: Props): JSX.Element {
  const getPlatform = (platformId: string): PlatformDTO | undefined =>
    platforms.find((p) => p.id === platformId);

  if (threads.length === 0) {
    return (
      <div className="thread-list-empty">
        <p>No conversations yet</p>
      </div>
    );
  }

  return (
    <ul className="thread-list" role="listbox" aria-label="Conversations">
      {threads.map((thread) => (
        <li
          key={thread.id}
          role="option"
          aria-selected={thread.id === selectedThreadId}
          className={`thread-item ${thread.id === selectedThreadId ? 'selected' : ''}`}
          onClick={() => onSelectThread(thread.id)}
        >
          <div className="thread-item-content">
            <PlatformBadge platform={getPlatform(thread.platformId)} />
            <span className="thread-name">{thread.name ?? 'Direct Message'}</span>
          </div>
          <span className="thread-message-count">{thread.messageIds.length}</span>
        </li>
      ))}
    </ul>
  );
}
