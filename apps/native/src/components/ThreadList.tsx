import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import type { ThreadDTO } from '@lucid/core';

interface Props {
  threads: ThreadDTO[];
  selectedThreadId: string | null;
  onSelectThread: (id: string) => void;
}

const COLORS = {
  bgTertiary: '#0f3460',
  accent: '#e94560',
  textPrimary: '#eaeaea',
  textSecondary: '#a0a0b0',
  border: '#2a2a4a',
};

export function ThreadList({ threads, selectedThreadId, onSelectThread }: Props): JSX.Element {
  if (threads.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No conversations</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={threads}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={[styles.item, item.id === selectedThreadId && styles.selectedItem]}
          onPress={() => onSelectThread(item.id)}
          accessibilityRole="button"
        >
          <Text style={styles.itemName} numberOfLines={1}>
            {item.name ?? 'Direct Message'}
          </Text>
          <Text style={styles.messageCount}>{item.messageIds.length}</Text>
        </TouchableOpacity>
      )}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
    />
  );
}

const styles = StyleSheet.create({
  empty: {
    padding: 16,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
  },
  selectedItem: {
    backgroundColor: COLORS.bgTertiary,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.accent,
  },
  itemName: {
    color: COLORS.textPrimary,
    fontSize: 13,
    flex: 1,
    marginRight: 8,
  },
  messageCount: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.border,
  },
});
