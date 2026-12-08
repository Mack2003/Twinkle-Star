import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';

import AvoidingViewScreenWrapper from '@/components/AvoidingViewScreenWrapper';
import Button3D from '@/components/Button3D';
import SubjectCard from '@/components/SubjectCard';
import {
  BOOK_KNOW_YOUR_ALPHABET,
  PENCIL_DRAW_YOUR_ALPHABET,
  ROBOT_PLAY_GAMES_AND_LEARN_ALPHABET,
  STAR_SIGN_POEM_AND_LEARN,
} from '@/constants/images';
import { StaticColors } from '@/constants/theme';
import { LearningLanguage, useSettingsStore } from '@/store/settingsStore';
import { useTranslation } from '@/utils/i18n';
import { triggerInteraction } from '@/utils/vibrationControl';

export default function LearnAlphabetsScreen() {
  const { t } = useTranslation();
  const { lang } = useLocalSearchParams<{ lang?: string }>();
  const { learningLanguage, setLearningLanguage } = useSettingsStore();

  const language: LearningLanguage =
    lang === 'bengali' || lang === 'english' ? lang : learningLanguage;

  const handleLanguageChange = (nextLang: LearningLanguage) => {
    setLearningLanguage(nextLang);
    router.setParams({ lang: nextLang });
  };

  return (
    <AvoidingViewScreenWrapper backgroundColor="#F7F7F7">
      {/* Header */}
      <View style={styles.header}>
        <Button3D
          backgroundColor="#00D8FF"
          shadowColor="#00B5D6"
          depth={4}
          borderRadius={20}
          onPress={triggerInteraction(() => router.back(), 'click')}
          containerStyle={styles.backButtonContainer}
          innerStyle={styles.backButtonInner}
        >
          <Ionicons name="arrow-back" size={24} color="#000" />
        </Button3D>
        <Text style={styles.headerTitle}>{t('learn_alphabets')}</Text>
      </View>

      {/* Language Toggle */}
      <View style={styles.toggleContainer}>
        <View style={styles.toggleWrapper}>
          <TouchableOpacity
            style={[styles.toggleButton, language === 'english' && styles.toggleButtonActive]}
            onPress={() => handleLanguageChange('english')}
          >
            <Text style={[styles.toggleText, language === 'english' && styles.toggleTextActive]}>
              English
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, language === 'bengali' && styles.toggleButtonActive]}
            onPress={() => handleLanguageChange('bengali')}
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
          title={language === 'english' ? t('learn_abcd') : t('learn_bengali_vowels')}
          subtitle={
            language === 'english' ? t('learn_your_letters') : t('learn_bengali_vowels_subtitle')
          }
          color="#9A8C10" // Olive Gold
          imageSource={BOOK_KNOW_YOUR_ALPHABET}
          onPress={() => router.push({ pathname: '/learn-abcd', params: { lang: language } })}
        />

        <SubjectCard
          title={language === 'english' ? t('alphabet_games') : t('bengali_alphabet_games')}
          subtitle={
            language === 'english'
              ? t('play_and_match_letters')
              : t('play_and_match_bengali_letters')
          }
          color="#0C7785" // Teal
          imageSource={ROBOT_PLAY_GAMES_AND_LEARN_ALPHABET}
          onPress={() => router.push({ pathname: '/games', params: { lang: language } })}
        />

        <SubjectCard
          title={language === 'english' ? t('alphabet_poems') : t('bengali_alphabet_poems')}
          subtitle={
            language === 'english' ? t('sing_along_with_abcs') : t('sing_along_with_bengali_abcs')
          }
          color="#067851" // Green
          imageSource={STAR_SIGN_POEM_AND_LEARN}
          onPress={() => {}}
        />

        <SubjectCard
          title={language === 'english' ? t('draw_and_practice') : t('draw_and_practice_bengali')}
          subtitle={
            language === 'english'
              ? t('trace_and_color_letters')
              : t('trace_and_color_bengali_letters')
          }
          color="#06485E" // Navy Blue
          imageSource={PENCIL_DRAW_YOUR_ALPHABET}
          onPress={() =>
            router.push({ pathname: '/games/trace-letter', params: { lang: language } })
          }
        />
      </ScrollView>
    </AvoidingViewScreenWrapper>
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
