import React, { useState, useCallback } from 'react';
import { Lucid } from '@lucid/core';
import { LucidProvider, useThreads, useMessages, usePlatforms } from '@lucid/hooks';
import { ThreadList } from './components/ThreadList';
import { MessageList } from './components/MessageList';
import { MessageInput } from './components/MessageInput';
import { ConnectModal } from './components/ConnectModal';

const lucid = new Lucid();

function Inner(): JSX.Element {
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const platforms = usePlatforms();
  const threads = useThreads();
  const messages = useMessages(selectedThreadId ?? '');

  const selectedThread = threads.find((t) => t.id === selectedThreadId);

  const handleSend = useCallback(
    async (content: string) => {
      if (!selectedThreadId) return;
      const thread = lucid.threads.get(selectedThreadId);
      if (!thread) return;
      await thread.sendMessage(content);
    },
    [selectedThreadId]
  );

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1 className="logo">Lucid</h1>
          <button
            className="connect-btn"
            onClick={() => setShowConnectModal(true)}
            aria-label="Connect platform"
          >
            +
          </button>
        </div>
        <ThreadList
          threads={threads}
          platforms={platforms}
          selectedThreadId={selectedThreadId}
          onSelectThread={setSelectedThreadId}
        />
      </aside>

      <main className="main-panel">
        {selectedThread ? (
          <>
            <header className="thread-header">
              <h2 className="thread-name">{selectedThread.name ?? 'Direct Message'}</h2>
              <span className="participant-count">
                {selectedThread.participantIds.length} participant
                {selectedThread.participantIds.length !== 1 ? 's' : ''}
              </span>
            </header>
            <MessageList messages={messages} />
            <MessageInput onSend={handleSend} />
          </>
        ) : (
          <div className="empty-state">
            <p>Select a conversation to get started</p>
            <button className="connect-btn-large" onClick={() => setShowConnectModal(true)}>
              Connect a Platform
            </button>
          </div>
        )}
      </main>

      {showConnectModal && (
        <ConnectModal lucid={lucid} onClose={() => setShowConnectModal(false)} />
      )}
    </div>
  );
}

export function App(): JSX.Element {
  return (
    <LucidProvider lucid={lucid}>
      <Inner />
    </LucidProvider>
  );
}
