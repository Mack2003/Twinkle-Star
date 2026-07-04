import Button3D from '@/components/Button3D';
import SubjectCard from '@/components/SubjectCard';
import {
  BOOK_KNOW_YOUR_ALPHABET,
  PENCIL_DRAW_YOUR_ALPHABET,
  ROBOT_PLAY_GAMES_AND_LEARN_ALPHABET,
  STAR_SIGN_POEM_AND_LEARN,
  TURTLE_KNOW_YOUR_ALPHABET_WITH_OBJECT,
} from '@/constants/images';
import { StaticColors } from '@/constants/theme';
import { triggerVibration } from '@/utils/vibrationControl';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LearnAlphabetsScreen() {
  const [language, setLanguage] = useState<'english' | 'bengali'>('english');

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Button3D
          backgroundColor="#00D8FF"
          shadowColor="#00B5D6"
          depth={4}
          borderRadius={20}
          onPress={triggerVibration(() => router.back(), 'click')}
          containerStyle={styles.backButtonContainer}
          innerStyle={styles.backButtonInner}
        >
          <Ionicons name="arrow-back" size={24} color="#000" />
        </Button3D>
        <Text style={styles.headerTitle}>Learn Alphabets</Text>
      </View>

      {/* Language Toggle */}
      <View style={styles.toggleContainer}>
        <View style={styles.toggleWrapper}>
          <TouchableOpacity
            style={[styles.toggleButton, language === 'english' && styles.toggleButtonActive]}
            onPress={() => setLanguage('english')}
          >
            <Text style={[styles.toggleText, language === 'english' && styles.toggleTextActive]}>
              English
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, language === 'bengali' && styles.toggleButtonActive]}
            onPress={() => setLanguage('bengali')}
          >
            <Text style={[styles.toggleText, language === 'bengali' && styles.toggleTextActive]}>
              Bengali
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Cards ScrollView */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <SubjectCard
          title="Learn ABCD"
          subtitle="Learn your letters!"
          color="#9A8C10" // Olive Gold
          imageSource={BOOK_KNOW_YOUR_ALPHABET}
          onPress={() => router.push('/learn-abcd')}
        />

        <SubjectCard
          title="A is for Apple"
          subtitle="Words that start with A, B, C..."
          color="#E52323" // Red
          imageSource={TURTLE_KNOW_YOUR_ALPHABET_WITH_OBJECT}
          onPress={() => {}}
        />

        <SubjectCard
          title="Alphabet Games"
          subtitle="Play and match letters!"
          color="#0C7785" // Teal
          imageSource={ROBOT_PLAY_GAMES_AND_LEARN_ALPHABET}
          onPress={() => {}}
        />

        <SubjectCard
          title="Alphabet Poems"
          subtitle="Sing along with ABCs!"
          color="#067851" // Green
          imageSource={STAR_SIGN_POEM_AND_LEARN}
          onPress={() => {}}
        />

        <SubjectCard
          title="Draw & Practice"
          subtitle="Trace and color letters!"
          color="#06485E" // Navy Blue
          imageSource={PENCIL_DRAW_YOUR_ALPHABET}
          onPress={() => {}}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F7', // Very light grey off-white for the background
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#00D8FF', // Cyan background
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: '#00B5D6',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: StaticColors.BrownText, // Olive Gold
  },
  backButtonContainer: {
    width: 40,
    height: 44, // 40 + 4 depth
    marginRight: 15,
  },
  backButtonInner: {
    width: 40,
    height: 40,
  },
  toggleContainer: {
    paddingHorizontal: 20,
    marginBottom: 15,
    alignItems: 'center',
  },
  toggleWrapper: {
    flexDirection: 'row',
    backgroundColor: '#EAEAEA',
    borderRadius: 25,
    padding: 4,
    width: '100%',
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: '#FFD13B',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
  },
  toggleTextActive: {
    color: '#8A6D00',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
});
