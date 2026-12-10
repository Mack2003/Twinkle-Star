import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';

import AvoidingViewScreenWrapper from '@/components/AvoidingViewScreenWrapper';
import Button3D from '@/components/Button3D';
import HomeBackgroundWatermark from '@/components/HomeBackgroundWatermark';
import { AppFonts, Colors, StaticColors, ThemeMode } from '@/constants/theme';
import { alphabetLessons } from '@/data/alphabets';
import { alphabetLessonsBn } from '@/data/alphabetsBn';
import { LearningLanguage, useSettingsStore } from '@/store/settingsStore';
import { adjustColor } from '@/utils/color';
import { useTranslation } from '@/utils/i18n';
import { triggerInteraction } from '@/utils/vibrationControl';

const TILE_PALETTE = [
  '#FF6B6B',
  '#4ECDC4',
  '#FFB300',
  '#45B7D1',
  '#9B5DE5',
  '#00BBF9',
  '#00C48C',
  '#FF70A6',
] as const;

const COLUMNS = 3;
const GRID_HORIZONTAL_PADDING = 20;
const GRID_GAP = 14;

export default function LearnAlphabetsScreen() {
  const { width } = useWindowDimensions();
  const { t } = useTranslation();
  const { lang } = useLocalSearchParams<{ lang?: string }>();
  const { learningLanguage, theme } = useSettingsStore();
  const currentColors = Colors[theme];

  const language: LearningLanguage =
    lang === 'bengali' || lang === 'english' ? lang : learningLanguage;
  const lessons = language === 'bengali' ? alphabetLessonsBn : alphabetLessons;

  const tileSize = Math.floor(
    (width - GRID_HORIZONTAL_PADDING * 2 - GRID_GAP * (COLUMNS - 1)) / COLUMNS,
  );
  const letterFontSize = Math.round(tileSize * 0.48);

  const indexedLessons = lessons.map((lesson, idx) => ({ lesson, idx }));
  const vowelLessons =
    language === 'bengali'
      ? indexedLessons.filter(({ lesson }) => lesson.category === 'vowel')
      : [];
  const consonantLessons =
    language === 'bengali'
      ? indexedLessons.filter(({ lesson }) => lesson.category === 'consonant')
      : [];

  const renderLessonGrid = (items: { lesson: (typeof lessons)[number]; idx: number }[]) => (
    <View style={styles.grid}>
      {items.map(({ lesson, idx }) => {
        const tileColor = TILE_PALETTE[idx % TILE_PALETTE.length];
        const shadowColor = adjustColor(tileColor, 0.25);

        return (
          <Button3D
            key={`${language}-${lesson.letter}-${idx}`}
            backgroundColor={tileColor}
            shadowColor={shadowColor}
            depth={6}
            borderRadius={24}
            onPress={triggerInteraction(
              () =>
                router.push({
                  pathname: '/learn-abcd',
                  params: { lang: language, index: String(idx) },
                }),
              'click',
            )}
            containerStyle={{ width: tileSize, height: tileSize }}
            innerStyle={styles.tileInner}
          >
            <Text
              style={[
                styles.letterText,
                {
                  fontSize: letterFontSize,
                  lineHeight: Math.round(letterFontSize * 1.2),
                },
              ]}
            >
              {lesson.letter}
            </Text>
          </Button3D>
        );
      })}
    </View>
  );

  const renderSectionHeader = ({
    title,
    rangeLabel,
    count,
    colors,
    icon,
  }: {
    title: string;
    rangeLabel: string;
    count: number;
    colors: [string, string];
    icon: keyof typeof Ionicons.glyphMap;
  }) => {
    const lipColor = adjustColor(colors[0], 0.28);
    return (
      <View style={[styles.sectionHeaderOuter, { backgroundColor: lipColor }]}>
        <LinearGradient
          colors={colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.sectionHeaderGradient}
        >
          <View style={styles.sectionDecorCircle} pointerEvents="none" />
          <View style={styles.sectionLeftGroup}>
            <View style={styles.sectionIconCircle}>
              <Ionicons name={icon} size={22} color="#FFFFFF" />
            </View>
            <View style={styles.sectionTextColumn}>
              <Text style={styles.sectionTitle} numberOfLines={1}>
                {title}
              </Text>
              <Text style={styles.sectionRangeText} numberOfLines={1}>
                {rangeLabel}
              </Text>
            </View>
          </View>
          <View style={styles.sectionBadge}>
            <Text style={[styles.sectionBadgeText, { color: lipColor }]}>{count}</Text>
          </View>
        </LinearGradient>
      </View>
    );
  };

  return (
    <AvoidingViewScreenWrapper backgroundColor={currentColors.background}>
      <HomeBackgroundWatermark theme={theme} />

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
        <Text
          style={[
            styles.headerTitle,
            { color: theme === ThemeMode.LIGHT ? StaticColors.BrownText : currentColors.text },
          ]}
        >
          {t('learn_alphabets')}
        </Text>
      </View>

      {/* 3-per-row Letter Buttons (Vowels & Consonants separated only for Bengali) */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {language === 'bengali' ? (
          <>
            {renderSectionHeader({
              title: t('vowels'),
              rangeLabel: 'অ – ঔ',
              count: vowelLessons.length,
              colors: ['#FF6B6B', '#FF9A5A'],
              icon: 'sparkles',
            })}
            {renderLessonGrid(vowelLessons)}

            <View style={styles.sectionSpacer} />

            {renderSectionHeader({
              title: t('consonants'),
              rangeLabel: 'ক – ঁ',
              count: consonantLessons.length,
              colors: ['#00A8CC', '#38D39F'],
              icon: 'extension-puzzle',
            })}
            {renderLessonGrid(consonantLessons)}
          </>
        ) : (
          renderLessonGrid(indexedLessons)
        )}
      </ScrollView>
    </AvoidingViewScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButtonContainer: {
    width: 40,
    height: 44,
    marginRight: 15,
  },
  backButtonInner: {
    width: 40,
    height: 40,
  },
  headerTitle: {
    fontFamily: AppFonts.Mogra,
    fontSize: 24,
  },
  scrollContent: {
    paddingHorizontal: GRID_HORIZONTAL_PADDING,
    paddingTop: 6,
    paddingBottom: 40,
  },
  sectionHeaderOuter: {
    width: '100%',
    borderRadius: 22,
    paddingBottom: 5,
    marginBottom: 16,
  },
  sectionHeaderGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    overflow: 'hidden',
  },
  sectionDecorCircle: {
    position: 'absolute',
    right: -18,
    top: -22,
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  sectionLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
    marginRight: 10,
  },
  sectionIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTextColumn: {
    flex: 1,
  },
  sectionTitle: {
    fontFamily: AppFonts.Mogra,
    fontSize: 21,
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.18)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  sectionRangeText: {
    fontFamily: AppFonts.Mogra,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.92)',
    marginTop: -2,
  },
  sectionBadge: {
    minWidth: 40,
    height: 32,
    paddingHorizontal: 11,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  sectionBadgeText: {
    fontFamily: AppFonts.Mogra,
    fontSize: 16,
  },
  sectionSpacer: {
    height: 28,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
  },
  tileInner: {
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  letterText: {
    fontFamily: AppFonts.Mogra,
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.22)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 4,
  },
});
