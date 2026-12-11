import { router, useLocalSearchParams } from 'expo-router';

import AlphabetGridBrowser from '@/components/AlphabetGridBrowser';
import { LearningLanguage, useSettingsStore } from '@/store/settingsStore';
import { useTranslation } from '@/utils/i18n';

export default function LearnAlphabetsScreen() {
  const { t } = useTranslation();
  const { lang } = useLocalSearchParams<{ lang?: string }>();
  const learningLanguage = useSettingsStore((s) => s.learningLanguage);

  const language: LearningLanguage =
    lang === 'bengali' || lang === 'english' ? lang : learningLanguage;

  return (
    <AlphabetGridBrowser
      title={t('learn_alphabets')}
      language={language}
      onSelectLetter={(idx, selectedLang) =>
        router.push({
          pathname: '/learn-abcd',
          params: { lang: selectedLang, index: String(idx) },
        })
      }
    />
  );
}
