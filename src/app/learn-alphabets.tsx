import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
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

      {/* 3-per-row Letter Buttons */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.grid}>
          {lessons.map((lesson, idx) => {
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
