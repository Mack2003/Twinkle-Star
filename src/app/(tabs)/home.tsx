import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';

import AvoidingViewScreenWrapper from '@/components/AvoidingViewScreenWrapper';
import HomeBackgroundWatermark from '@/components/HomeBackgroundWatermark';
import LearningLanguageToggle from '@/components/LearningLanguageToggle';
import MenuCard from '@/components/MenuCard';
import {
  CARTOON_BABBYCOW_LEARN_ALPHABET,
  CARTOON_BABBYCOW_LEARN_ALPHABET_BENGALI,
  CARTOON_TADDYBARE_LEARN_NUMBERS,
  CARTOON_TADDYBARE_LEARN_NUMBERS_BENGALI,
  CARTTON_BRUSH_DRAW_AND_FUN,
  CARTOON_BLUE_BARE_LISTEN_AND_LEARN_POEMS,
  CARTOON_GIRL_EXPLORE_AND_LEARN_WORDS,
  DRAW_LATTER_BENGALI,
  PENCIL_DRAW_YOUR_ALPHABET,
} from '@/constants/images';
import { Colors, ThemeMode } from '@/constants/theme';
import { useSettingsStore } from '@/store/settingsStore';
import { useUserStore } from '@/store/userStore';
import { useTranslation } from '@/utils/i18n';
import { hasCustomProfileImage, resolveProfileAvatarSource } from '@/utils/profileAvatar';
import { triggerInteraction } from '@/utils/vibrationControl';

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const { name, profileImage, setProfileImage } = useUserStore();
  const { theme, learningLanguage, setLearningLanguage } = useSettingsStore();
  const currentColors = Colors[theme];
  const { t } = useTranslation();

  const hasCustomAvatar = hasCustomProfileImage(profileImage);
  const avatarSource = resolveProfileAvatarSource(profileImage);

  const isBengali = learningLanguage === 'bengali';
  const alphabetImage = isBengali
    ? CARTOON_BABBYCOW_LEARN_ALPHABET_BENGALI
    : CARTOON_BABBYCOW_LEARN_ALPHABET;
  const numbersImage = isBengali
    ? CARTOON_TADDYBARE_LEARN_NUMBERS_BENGALI
    : CARTOON_TADDYBARE_LEARN_NUMBERS;
  const drawLettersImage = isBengali ? DRAW_LATTER_BENGALI : PENCIL_DRAW_YOUR_ALPHABET;
  const drawLettersTitle = isBengali ? t('draw_bengali_alphabets') : t('draw_english_alphabets');

  const cardSize = Math.floor((width - 40 - 12) / 2);
  const compactCardStyle = { width: cardSize, height: cardSize };

  return (
    <AvoidingViewScreenWrapper backgroundColor={currentColors.background}>
      <HomeBackgroundWatermark theme={theme} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={t('settings')}
            hitSlop={10}
            activeOpacity={0.8}
            onPress={triggerInteraction(() => router.push('/(tabs)/settings'), 'click')}
          >
            <Image
              source={avatarSource}
              style={styles.avatar}
              contentFit="cover"
              onError={() => {
                if (hasCustomAvatar) {
                  setProfileImage(null);
                }
              }}
            />
          </TouchableOpacity>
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

        {/* 2-per-row Title-Only Menu Cards */}
        <View style={styles.cardsGrid}>
          <MenuCard
            compact
            containerStyle={compactCardStyle}
            title={t('learn_alphabets')}
            color="#FFD13B" // Yellow
            imageSource={alphabetImage}
            onPress={() =>
              router.push({ pathname: '/learn-alphabets', params: { lang: learningLanguage } })
            }
          />

          <MenuCard
            compact
            containerStyle={compactCardStyle}
            title={drawLettersTitle}
            color="#FF9800" // Orange
            imageSource={drawLettersImage}
            onPress={() =>
              router.push({ pathname: '/drawing/letters', params: { lang: learningLanguage } })
            }
          />

          <MenuCard
            compact
            containerStyle={compactCardStyle}
            title={t('learn_numbers')}
            color="#0099FF" // Blue
            imageSource={numbersImage}
            onPress={() => {}}
          />

          <MenuCard
            compact
            containerStyle={compactCardStyle}
            title={t('drawing_fun')}
            color="#00B55B" // Green
            imageSource={CARTTON_BRUSH_DRAW_AND_FUN}
            onPress={() => router.push('/drawing')}
          />

          <MenuCard
            compact
            containerStyle={compactCardStyle}
            title={t('poetry_and_games')}
            color="#FF3333" // Red
            imageSource={CARTOON_BLUE_BARE_LISTEN_AND_LEARN_POEMS}
            onPress={() => {}}
          />

          <MenuCard
            compact
            containerStyle={compactCardStyle}
            title={t('word_explorer')}
            color="#A32CC4" // Purple
            imageSource={CARTOON_GIRL_EXPLORE_AND_LEARN_WORDS}
            onPress={() => {}}
          />
        </View>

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
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
    borderWidth: 2.5,
    borderColor: '#FFD700',
    backgroundColor: '#FFFFFF',
  },
  headerName: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 6,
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
