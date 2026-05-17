import React, { useState, type FormEvent, type KeyboardEvent } from 'react';

interface Props {
  onSend: (content: string) => Promise<void>;
}

export function MessageInput({ onSend }: Props): JSX.Element {
  const [value, setValue] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || sending) return;
    setSending(true);
    try {
      await onSend(trimmed);
      setValue('');
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>): void => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSubmit(e as unknown as FormEvent);
    }
  };

  return (
    <form className="message-input-form" onSubmit={handleSubmit}>
      <textarea
        className="message-input"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Type a message... (Enter to send, Shift+Enter for newline)"
        disabled={sending}
        rows={3}
        aria-label="Message input"
      />
      <button
        type="submit"
        className="send-btn"
        disabled={!value.trim() || sending}
        aria-label="Send message"
      >
        {sending ? '...' : 'Send'}
      </button>
    </form>
  );
}
