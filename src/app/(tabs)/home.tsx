import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';

import AvoidingViewScreenWrapper from '@/components/AvoidingViewScreenWrapper';
import HomeBackgroundWatermark from '@/components/HomeBackgroundWatermark';
import LearningLanguageToggle from '@/components/LearningLanguageToggle';
import MenuCard from '@/components/MenuCard';
import {
  BACKGROUNDIMAGE_FOREST_DARK,
  CARTOON_BABBYCOW_LEARN_ALPHABET,
  CARTOON_BABBYCOW_LEARN_ALPHABET_BENGALI,
  CARTOON_TADDYBARE_LEARN_NUMBERS,
  CARTOON_TADDYBARE_LEARN_NUMBERS_BENGALI,
  CARTTON_BRUSH_DRAW_AND_FUN,
  CARTOON_BLUE_BARE_LISTEN_AND_LEARN_POEMS,
  CARTOON_GIRL_EXPLORE_AND_LEARN_WORDS,
} from '@/constants/images';
import { Colors, ThemeMode } from '@/constants/theme';
import { useSettingsStore } from '@/store/settingsStore';
import { useUserStore } from '@/store/userStore';
import { useTranslation } from '@/utils/i18n';
import { triggerInteraction } from '@/utils/vibrationControl';

export default function HomeScreen() {
  const { name } = useUserStore();
  const { theme, learningLanguage, setLearningLanguage } = useSettingsStore();
  const currentColors = Colors[theme];
  const { t } = useTranslation();

  // Using the requested dummy image
  const dummyAvatar = BACKGROUNDIMAGE_FOREST_DARK;

  const alphabetImage =
    learningLanguage === 'bengali'
      ? CARTOON_BABBYCOW_LEARN_ALPHABET_BENGALI
      : CARTOON_BABBYCOW_LEARN_ALPHABET;
  const numbersImage =
    learningLanguage === 'bengali'
      ? CARTOON_TADDYBARE_LEARN_NUMBERS_BENGALI
      : CARTOON_TADDYBARE_LEARN_NUMBERS;

  return (
    <AvoidingViewScreenWrapper backgroundColor={currentColors.background}>
      <HomeBackgroundWatermark theme={theme} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Image source={dummyAvatar} style={styles.avatar} contentFit="cover" />
          <Text
            style={[
              styles.headerName,
              { color: ThemeMode.LIGHT === theme ? '#8a4704ff' : currentColors.text },
            ]}
          >
            {t('hi')}, {name || t('little_learner')}!
          </Text>
        </View>
        <TouchableOpacity
          onPress={triggerInteraction(() => router.push('/(tabs)/settings'), 'click')}
        >
          <Ionicons name="settings-outline" size={28} color={currentColors.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Learning Language Toggle */}
        <LearningLanguageToggle value={learningLanguage} onChange={setLearningLanguage} />

        {/* Menu Cards */}
        <MenuCard
          title={t('learn_alphabets')}
          subtitle={t('learn_alphabets_subtitle')}
          color="#FFD13B" // Yellow
          imageSource={alphabetImage}
          onPress={() =>
            router.push({ pathname: '/learn-alphabets', params: { lang: learningLanguage } })
          }
        />

        <MenuCard
          title={t('learn_numbers')}
          subtitle={t('learn_numbers_subtitle')}
          color="#0099FF" // Blue
          imageSource={numbersImage}
          onPress={() => {}}
        />

        <MenuCard
          title={t('drawing_fun')}
          subtitle={t('drawing_fun_subtitle')}
          color="#00B55B" // Green
          imageSource={CARTTON_BRUSH_DRAW_AND_FUN}
          onPress={() => {}}
        />

        <MenuCard
          title={t('poetry_and_games')}
          subtitle={t('poetry_and_games_subtitle')}
          color="#FF3333" // Red
          imageSource={CARTOON_BLUE_BARE_LISTEN_AND_LEARN_POEMS}
          onPress={() => {}}
        />

        <MenuCard
          title={t('word_explorer')}
          subtitle={t('word_explorer_subtitle')}
          color="#A32CC4" // Purple
          imageSource={CARTOON_GIRL_EXPLORE_AND_LEARN_WORDS}
          onPress={() => {}}
        />

        {/* Weekly Star Progress */}
        <View style={styles.progressContainer}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>{t('weekly_star_progress')}</Text>
            <Text style={styles.progressScore}>12 / 20 ⭐</Text>
          </View>
          <View style={styles.dotsContainer}>
            {/* Active Dots */}
            <View style={[styles.dot, styles.dotActive]} />
            <View style={[styles.dot, styles.dotActive]} />
            <View style={[styles.dot, styles.dotActive]} />
            <View style={[styles.dot, styles.dotActive]} />
            {/* Inactive Dots */}
            <View style={[styles.dot, styles.dotInactive]} />
            <View style={[styles.dot, styles.dotInactive]} />
            <View style={[styles.dot, styles.dotInactive]} />
          </View>
        </View>
      </ScrollView>
    </AvoidingViewScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  headerName: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  progressContainer: {
    backgroundColor: '#E0E1E6',
    borderRadius: 30,
    padding: 20,
    marginTop: 20,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  progressTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#60646C',
  },
  progressScore: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#954e02ff',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dot: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  dotActive: {
    backgroundColor: '#8A6D00',
  },
  dotInactive: {
    backgroundColor: '#D0D0D0',
  },
});
