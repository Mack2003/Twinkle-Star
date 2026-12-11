import { router, useLocalSearchParams } from 'expo-router';

import AlphabetGridBrowser from '@/components/AlphabetGridBrowser';
import { LearningLanguage, useSettingsStore } from '@/store/settingsStore';
import { useTranslation } from '@/utils/i18n';

export default function DrawingLettersListScreen() {
  const { t } = useTranslation();
  const { lang } = useLocalSearchParams<{ lang?: string }>();
  const learningLanguage = useSettingsStore((s) => s.learningLanguage);

  const language: LearningLanguage =
    lang === 'bengali' || lang === 'english' ? lang : learningLanguage;

  const title = language === 'bengali' ? t('draw_bengali_alphabets') : t('draw_english_alphabets');

  return (
    <AlphabetGridBrowser
      title={title}
      language={language}
      onSelectLetter={(idx, selectedLang) =>
        router.push({
          pathname: '/games/trace-letter',
          params: { lang: selectedLang, index: String(idx) },
        })
      }
    />
  );
}
