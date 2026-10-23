import React from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';

import { Edge, SafeAreaView } from 'react-native-safe-area-context';

interface AvoidingViewScreenWrapperProps {
  children: React.ReactNode;
  /** Safe Area edges to apply padding to. Defaults to ["top", "left", "right"] */
  edges?: Edge[];
  /** Optional background color for the wrapper */
  backgroundColor?: string;
}

export default function AvoidingViewScreenWrapper({
  children,
  edges = ['top', 'left', 'right'],
  backgroundColor,
}: AvoidingViewScreenWrapperProps) {
  return (
    <KeyboardAvoidingView
      style={[styles.container, backgroundColor ? { backgroundColor } : null]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <SafeAreaView style={styles.container} edges={edges}>
        {children}
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
