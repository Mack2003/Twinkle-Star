import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';

import AvoidingViewScreenWrapper from '@/components/AvoidingViewScreenWrapper';
import MenuCard from '@/components/MenuCard';
import {
  BACKGROUNDIMAGE_FOREST_DARK,
  CARTOON_BABBYCOW_LEARN_ALPHABET,
  CARTOON_TADDYBARE_LEARN_NUMBERS,
  CARTTON_BRUSH_DRAW_AND_FUN,
  CARTOON_BLUE_BARE_LISTEN_AND_LEARN_POEMS,
  CARTOON_GIRL_EXPLORE_AND_LEARN_WORDS,
} from '@/constants/images';
import { Colors, ThemeMode } from '@/constants/theme';
import { useSettingsStore } from '@/store/settingsStore';
import { useUserStore } from '@/store/userStore';
import { useTranslation } from '@/utils/i18n';

export default function HomeScreen() {
  const { name } = useUserStore();
  const { theme } = useSettingsStore();
  const currentColors = Colors[theme];
  const { t } = useTranslation();

  // Using the requested dummy image
  const dummyAvatar = BACKGROUNDIMAGE_FOREST_DARK;

  return (
    <AvoidingViewScreenWrapper backgroundColor={currentColors.background}>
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
        <TouchableOpacity onPress={() => router.push('/(tabs)/settings')}>
          <Ionicons name="settings-outline" size={28} color={currentColors.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerTextContainer}>
            <Text style={styles.bannerTitle}>{t('ready_for_fun')}</Text>
            <Text style={styles.bannerSubtitle}>{t('choose_an_island_to_explore')}</Text>
          </View>
          <Ionicons name="rocket" size={60} color="#E5B900" style={styles.bannerIcon} />
        </View>

        {/* Menu Cards */}
        <MenuCard
          title={t('learn_alphabets')}
          subtitle={t('learn_alphabets_subtitle')}
          color="#FFD13B" // Yellow
          imageSource={CARTOON_BABBYCOW_LEARN_ALPHABET}
          onPress={() => router.push('/learn-alphabets')}
        />

        <MenuCard
          title={t('learn_numbers')}
          subtitle={t('learn_numbers_subtitle')}
          color="#0099FF" // Blue
          imageSource={CARTOON_TADDYBARE_LEARN_NUMBERS}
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
  banner: {
    backgroundColor: '#FFD13B',
    borderRadius: 24,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
    marginBottom: 20,
    marginTop: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  bannerTextContainer: {
    flex: 1,
    zIndex: 2,
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#8A6D00',
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontSize: 14,
    color: '#8A6D00',
  },
  bannerIcon: {
    position: 'absolute',
    right: -10,
    bottom: -10,
    opacity: 0.5,
    transform: [{ rotate: '-15deg' }],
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
