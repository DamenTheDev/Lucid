import React, { useState, type FormEvent } from 'react';
import type { Lucid } from '@lucid/core';

interface Props {
  lucid: Lucid;
  onClose: () => void;
}

type Tab = 'discord' | 'instagram';

export function ConnectModal({ lucid, onClose }: Props): JSX.Element {
  const [activeTab, setActiveTab] = useState<Tab>('discord');
  const [discordToken, setDiscordToken] = useState('');
  const [igSessionId, setIgSessionId] = useState('');
  const [igCsrfToken, setIgCsrfToken] = useState('');
  const [igDsUserId, setIgDsUserId] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDiscordConnect = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    setError(null);
    setConnecting(true);
    try {
      const { DiscordAdapter } = await import('@lucid/discord-connector');
      const adapter = new DiscordAdapter(lucid, discordToken);
      await adapter.connect();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection failed');
    } finally {
      setConnecting(false);
    }
  };

  const handleInstagramConnect = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    setError(null);
    setConnecting(true);
    try {
      const { InstagramAdapter } = await import('@lucid/instagram-connector');
      const adapter = new InstagramAdapter(lucid, {
        sessionId: igSessionId,
        csrfToken: igCsrfToken,
        dsUserId: igDsUserId,
      });
      await adapter.connect();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection failed');
    } finally {
      setConnecting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Connect platform">
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Connect Platform</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <div className="modal-tabs">
          <button
            className={`tab-btn ${activeTab === 'discord' ? 'active' : ''}`}
            onClick={() => setActiveTab('discord')}
          >
            Discord
          </button>
          <button
            className={`tab-btn ${activeTab === 'instagram' ? 'active' : ''}`}
            onClick={() => setActiveTab('instagram')}
          >
            Instagram
          </button>
        </div>

        {error && <div className="modal-error" role="alert">{error}</div>}

        {activeTab === 'discord' && (
          <form className="modal-form" onSubmit={handleDiscordConnect}>
            <label htmlFor="discord-token">User Token</label>
            <input
              id="discord-token"
              type="password"
              value={discordToken}
              onChange={(e) => setDiscordToken(e.target.value)}
              placeholder="Your Discord user token"
              required
              autoComplete="off"
            />
            <p className="modal-hint">
              ⚠️ Use your personal user token, not a bot token.
            </p>
            <button type="submit" disabled={connecting || !discordToken}>
              {connecting ? 'Connecting…' : 'Connect'}
            </button>
          </form>
        )}

        {activeTab === 'instagram' && (
          <form className="modal-form" onSubmit={handleInstagramConnect}>
            <label htmlFor="ig-session">Session ID</label>
            <input
              id="ig-session"
              type="password"
              value={igSessionId}
              onChange={(e) => setIgSessionId(e.target.value)}
              placeholder="sessionid cookie value"
              required
              autoComplete="off"
            />
            <label htmlFor="ig-csrf">CSRF Token</label>
            <input
              id="ig-csrf"
              type="text"
              value={igCsrfToken}
              onChange={(e) => setIgCsrfToken(e.target.value)}
              placeholder="csrftoken cookie value"
              required
              autoComplete="off"
            />
            <label htmlFor="ig-user">DS User ID</label>
            <input
              id="ig-user"
              type="text"
              value={igDsUserId}
              onChange={(e) => setIgDsUserId(e.target.value)}
              placeholder="ds_user_id cookie value"
              required
              autoComplete="off"
            />
            <button type="submit" disabled={connecting || !igSessionId || !igCsrfToken || !igDsUserId}>
              {connecting ? 'Connecting…' : 'Connect'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
