import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, StatusBar } from 'react-native';
import { Lucid } from '@lucid/core';
import { LucidProvider, useThreads, useMessages } from '@lucid/hooks';
import { ThreadList } from './components/ThreadList';
import { MessageList } from './components/MessageList';
import { MessageInput } from './components/MessageInput';

const lucid = new Lucid();

const COLORS = {
  bgPrimary: '#1a1a2e',
  bgSecondary: '#16213e',
  accent: '#e94560',
  textPrimary: '#eaeaea',
  textSecondary: '#a0a0b0',
  border: '#2a2a4a',
};

function Inner(): JSX.Element {
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const threads = useThreads();
  const messages = useMessages(selectedThreadId ?? '');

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
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bgPrimary} />
      <View style={styles.header}>
        <Text style={styles.logo}>Lucid</Text>
      </View>
      <View style={styles.body}>
        <View style={styles.sidebar}>
          <ThreadList
            threads={threads}
            selectedThreadId={selectedThreadId}
            onSelectThread={setSelectedThreadId}
          />
        </View>
        <View style={styles.main}>
          {selectedThreadId ? (
            <>
              <MessageList messages={messages} />
              <MessageInput onSend={handleSend} />
            </>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>Select a conversation</Text>
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

export function App(): JSX.Element {
  return (
    <LucidProvider lucid={lucid}>
      <Inner />
    </LucidProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.bgSecondary,
  },
  logo: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.accent,
    letterSpacing: 1,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 200,
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
    backgroundColor: COLORS.bgSecondary,
  },
  main: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 16,
  },
});
