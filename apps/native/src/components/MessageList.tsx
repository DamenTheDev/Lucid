import React, { useEffect, useRef } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import type { MessageDTO } from '@lucid/core';

interface Props {
  messages: MessageDTO[];
}

const COLORS = {
  bgSecondary: '#16213e',
  accent: '#e94560',
  textPrimary: '#eaeaea',
  textSecondary: '#a0a0b0',
};

export function MessageList({ messages }: Props): JSX.Element {
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    if (messages.length > 0) {
      listRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages]);

  if (messages.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No messages yet</Text>
      </View>
    );
  }

  return (
    <FlatList
      ref={listRef}
      data={messages}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <View style={styles.messageItem}>
          <View style={styles.messageHeader}>
            <Text style={styles.sender}>{item.senderId}</Text>
            <Text style={styles.timestamp}>
              {new Date(item.timestamp).toLocaleTimeString()}
            </Text>
          </View>
          <Text style={styles.content}>{item.content}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  list: {
    padding: 12,
    gap: 10,
  },
  messageItem: {
    backgroundColor: COLORS.bgSecondary,
    borderRadius: 8,
    padding: 10,
    maxWidth: '80%',
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  sender: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.accent,
  },
  timestamp: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  content: {
    fontSize: 14,
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
});
