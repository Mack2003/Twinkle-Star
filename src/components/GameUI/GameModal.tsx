import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

type GameState = 'playing' | 'paused' | 'level_complete' | 'level_failed';

interface GameModalProps {
  visible: boolean;
  gameState: GameState;
  hasNextLevel: boolean;
  hasPreviousLevel: boolean;
  onClose: () => void;
  onResume: () => void;
  onRestart: () => void;
  onNextLevel: () => void;
  onPreviousLevel: () => void;
  onQuit: () => void;
}

export default function GameModal({
  visible,
  gameState,
  hasNextLevel,
  hasPreviousLevel,
  onClose,
  onResume,
  onRestart,
  onNextLevel,
  onPreviousLevel,
  onQuit,
}: GameModalProps) {
  const getModalTitle = () => {
    if (gameState === 'level_complete') return 'Awesome Job!';
    if (gameState === 'level_failed') return "Time's Up!";
    return 'Paused';
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <Pressable style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={32} color="#FF5252" />
          </Pressable>

          <Text style={styles.modalTitle}>{getModalTitle()}</Text>

          {gameState === 'paused' && (
            <Pressable
              style={[styles.menuButton, { backgroundColor: '#4CAF50' }]}
              onPress={onResume}
            >
              <Text style={styles.menuButtonText}>Resume</Text>
            </Pressable>
          )}

          <Pressable
            style={[styles.menuButton, { backgroundColor: '#2196F3' }]}
            onPress={onRestart}
          >
            <Text style={styles.menuButtonText}>
              {gameState === 'level_failed' ? 'Try Again' : 'Play Again'}
            </Text>
          </Pressable>

          {gameState === 'level_complete' && hasNextLevel && (
            <Pressable
              style={[styles.menuButton, { backgroundColor: '#9C27B0' }]}
              onPress={onNextLevel}
            >
              <Text style={styles.menuButtonText}>Next Level</Text>
            </Pressable>
          )}

          {gameState === 'level_failed' && hasPreviousLevel && (
            <Pressable
              style={[styles.menuButton, { backgroundColor: '#9C27B0' }]}
              onPress={onPreviousLevel}
            >
              <Text style={styles.menuButtonText}>Previous Level</Text>
            </Pressable>
          )}

          <Pressable style={[styles.menuButton, { backgroundColor: '#FF5252' }]} onPress={onQuit}>
            <Text style={styles.menuButtonText}>Quit</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: 320,
    backgroundColor: '#FFF8E1',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#FFCA28',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 15,
    zIndex: 10,
  },
  modalTitle: {
    fontFamily: 'LilitaOne',
    fontSize: 32,
    color: '#FF8F00',
    marginBottom: 20,
    textAlign: 'center',
  },
  menuButton: {
    width: '100%',
    paddingVertical: 15,
    borderRadius: 25,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.4)',
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  menuButtonText: {
    fontFamily: 'LilitaOne',
    fontSize: 24,
    color: '#FFF',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});
