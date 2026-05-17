import React, { useEffect, useRef } from 'react';
import type { MessageDTO } from '@lucid/core';

interface Props {
  messages: MessageDTO[];
}

export function MessageList({ messages }: Props): JSX.Element {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="message-list-empty">
        <p>No messages yet</p>
      </div>
    );
  }

  return (
    <div className="message-list" role="log" aria-live="polite">
      {messages.map((msg) => (
        <div key={msg.id} className="message-item">
          <div className="message-header">
            <span className="message-sender">{msg.senderId}</span>
            <time className="message-timestamp" dateTime={msg.timestamp}>
              {new Date(msg.timestamp).toLocaleTimeString()}
            </time>
          </div>
          <p className="message-content">{msg.content}</p>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
