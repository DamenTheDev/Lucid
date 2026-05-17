import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
} from 'react-native';

interface Props {
  onSend: (content: string) => Promise<void>;
}

const COLORS = {
  bgSecondary: '#16213e',
  bgPrimary: '#1a1a2e',
  accent: '#e94560',
  textPrimary: '#eaeaea',
  textSecondary: '#a0a0b0',
  border: '#2a2a4a',
};

export function MessageInput({ onSend }: Props): JSX.Element {
  const [value, setValue] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async (): Promise<void> => {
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

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={setValue}
        placeholder="Type a message..."
        placeholderTextColor={COLORS.textSecondary}
        multiline
        editable={!sending}
        accessibilityLabel="Message input"
      />
      <TouchableOpacity
        style={[styles.sendBtn, (!value.trim() || sending) && styles.sendBtnDisabled]}
        onPress={handleSend}
        disabled={!value.trim() || sending}
        accessibilityLabel="Send message"
      >
        <Text style={styles.sendBtnText}>{sending ? '...' : 'Send'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.bgSecondary,
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    color: COLORS.textPrimary,
    padding: 10,
    fontSize: 14,
    maxHeight: 100,
  },
  sendBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sendBtnDisabled: {
    opacity: 0.4,
  },
  sendBtnText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});
