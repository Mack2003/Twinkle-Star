import { useUserStore } from '@/store/userStore';
import enTranslations from '@/locales/en.json';
import bnTranslations from '@/locales/bn.json';

type LanguageKey = 'en' | 'bn';
type Translations = Record<string, string>;

const dictionaries: Record<LanguageKey, Translations> = {
  en: enTranslations,
  bn: bnTranslations,
};

/**
 * Hook to translate UI strings based on selected mother tongue.
 */
export function useTranslation() {
  const motherTongue = useUserStore((state) => state.motherTongue) as LanguageKey;

  const t = (key: string) => {
    const dictionary = dictionaries[motherTongue] || dictionaries.en;
    return dictionary[key] || key;
  };

  return { t, motherTongue };
}

/**
 * Direct translation utility function (for non-React contexts like speech).
 */
export function translateText(key: string, motherTongue: string) {
  const langKey = (motherTongue === 'bn' ? 'bn' : 'en') as LanguageKey;
  const dictionary = dictionaries[langKey] || dictionaries.en;
  return dictionary[key] || key;
}
