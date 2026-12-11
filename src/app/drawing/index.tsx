import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import AvoidingViewScreenWrapper from '@/components/AvoidingViewScreenWrapper';
import Button3D from '@/components/Button3D';
import HomeBackgroundWatermark from '@/components/HomeBackgroundWatermark';
import MenuCard from '@/components/MenuCard';
import {
  CARTOON_BABBYCOW_LEARN_ALPHABET_BENGALI,
  PENCIL_DRAW_YOUR_ALPHABET,
} from '@/constants/images';
import { AppFonts, Colors, StaticColors, ThemeMode } from '@/constants/theme';
import { useSettingsStore } from '@/store/settingsStore';
import { useTranslation } from '@/utils/i18n';
import { triggerInteraction } from '@/utils/vibrationControl';

export default function DrawingHubScreen() {
  const { t } = useTranslation();
  const theme = useSettingsStore((s) => s.theme);
  const currentColors = Colors[theme];

  return (
    <AvoidingViewScreenWrapper backgroundColor={currentColors.background}>
      <HomeBackgroundWatermark theme={theme} />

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
          {t('drawing_fun')}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <MenuCard
          title={t('draw_english_alphabets')}
          subtitle={t('draw_english_alphabets_subtitle')}
          color="#FFD13B"
          imageSource={PENCIL_DRAW_YOUR_ALPHABET}
          onPress={() => router.push({ pathname: '/drawing/letters', params: { lang: 'english' } })}
        />

        <MenuCard
          title={t('draw_bengali_alphabets')}
          subtitle={t('draw_bengali_alphabets_subtitle')}
          color="#00B55B"
          imageSource={CARTOON_BABBYCOW_LEARN_ALPHABET_BENGALI}
          onPress={() => router.push({ pathname: '/drawing/letters', params: { lang: 'bengali' } })}
        />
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
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
});
