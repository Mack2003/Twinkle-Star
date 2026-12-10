import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import AnimatedSprite from '@/components/AnimatedSprite';
import AvoidingViewScreenWrapper from '@/components/AvoidingViewScreenWrapper';
import Button3D from '@/components/Button3D';
import WelcomeBackgroundWatermark from '@/components/WelcomeBackgroundWatermark';
import { AppFonts, StaticColors } from '@/constants/theme';
import { babyCowCharacter } from '@/data/characters/babyCow';
import { useAnimatedSprite } from '@/hooks/useAnimatedSprite';
import { MOTHER_TONGUE_SELECTION_ENABLED, useUserStore } from '@/store/userStore';
import { adjustColor } from '@/utils/color';
import { useTranslation } from '@/utils/i18n';
import { triggerInteraction } from '@/utils/vibrationControl';

const WELCOME_BG = '#FFFDF5';
const GETTING_UP_FALLBACK_MS = 2600;

export default function OnboardingScreen() {
  const {
    name: storedName,
    age: storedAge,
    hasOnboarded,
    hasLanguageSet,
    _hasHydrated,
    setUser,
    setMotherTongue,
  } = useUserStore();

  const { t } = useTranslation();

  const [stepOverride, setStepOverride] = useState<'language' | 'profile' | null>(null);
  const [name, setName] = useState(storedName || '');
  const [age, setAge] = useState(storedAge ? storedAge.toString() : '');
  const [focusedField, setFocusedField] = useState<'name' | 'age' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submittingRef = useRef(false);
  const hasStartedIntroRef = useRef(false);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { spriteState, play } = useAnimatedSprite('leaning', { loop: false });

  const activeStep = MOTHER_TONGUE_SELECTION_ENABLED
    ? (stepOverride ?? (hasLanguageSet ? 'profile' : 'language'))
    : 'profile';

  // Redirect if already onboarded, waiting for storage hydration first
  useEffect(() => {
    if (_hasHydrated && hasOnboarded && (hasLanguageSet || !MOTHER_TONGUE_SELECTION_ENABLED)) {
      router.replace('/(tabs)/home' as any);
    }
  }, [hasOnboarded, hasLanguageSet, _hasHydrated]);

  // Play leaning animation first, then transition seamlessly into idle loop
  useEffect(() => {
    if (_hasHydrated && activeStep === 'profile' && !hasStartedIntroRef.current) {
      hasStartedIntroRef.current = true;
      play('leaning', { loop: false }).playAfter('idle', { loop: true });
    }
  }, [_hasHydrated, activeStep, play]);

  useEffect(() => {
    return () => {
      if (fallbackTimerRef.current) {
        clearTimeout(fallbackTimerRef.current);
      }
    };
  }, []);

  const finalizeOnboarding = useCallback(
    (trimmedName: string, parsedAge: number) => {
      if (fallbackTimerRef.current) {
        clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
      setUser(trimmedName, parsedAge, 'baby_cow');
      router.replace('/(tabs)/home' as any);
    },
    [setUser],
  );

  if (!_hasHydrated) {
    return null;
  }

  const handleSave = () => {
    if (submittingRef.current) {
      return;
    }

    const trimmedName = name.trim();
    const parsedAge = parseInt(age.trim(), 10);

    if (!trimmedName || !age.trim() || Number.isNaN(parsedAge) || parsedAge <= 0) {
      triggerInteraction('error');
      setErrorMessage(t('please_enter_both_name_and_age'));
      return;
    }

    setErrorMessage(null);
    submittingRef.current = true;
    setIsSubmitting(true);
    triggerInteraction('click');

    let hasCompleted = false;
    const completeOnce = () => {
      if (hasCompleted) return;
      hasCompleted = true;
      finalizeOnboarding(trimmedName, parsedAge);
    };

    fallbackTimerRef.current = setTimeout(completeOnce, GETTING_UP_FALLBACK_MS);

    play('gettingup', {
      loop: false,
      onComplete: completeOnce,
    });
  };

  const handleLanguageSelect = (lang: 'en' | 'bn') => {
    setMotherTongue(lang);
    setStepOverride('profile');
  };

  if (MOTHER_TONGUE_SELECTION_ENABLED && activeStep === 'language') {
    return (
      <AvoidingViewScreenWrapper backgroundColor={WELCOME_BG}>
        <WelcomeBackgroundWatermark />
        <View style={styles.languageContainer}>
          <View style={styles.languageBadge}>
            <Ionicons name="sparkles" size={34} color="#8A6D00" />
          </View>
          <Text style={styles.title}>Select Mother Tongue</Text>
          <Text style={styles.subtitle}>মাতৃভাষা নির্বাচন করো</Text>

          <Button3D
            backgroundColor="#FFFFFF"
            shadowColor="#D8DFE8"
            depth={6}
            borderRadius={24}
            containerStyle={styles.langButtonContainer}
            innerStyle={styles.langButtonInner}
            onPress={triggerInteraction(() => handleLanguageSelect('en'), 'click')}
          >
            <Text style={styles.langButtonText}>English</Text>
          </Button3D>

          <Button3D
            backgroundColor="#FFD13B"
            shadowColor={adjustColor('#FFD13B', 0.25)}
            depth={6}
            borderRadius={24}
            containerStyle={styles.langButtonContainer}
            innerStyle={styles.langButtonInner}
            onPress={triggerInteraction(() => handleLanguageSelect('bn'), 'click')}
          >
            <Text style={[styles.langButtonText, { color: StaticColors.BrownText }]}>
              Bengali (বাংলা)
            </Text>
          </Button3D>
        </View>
      </AvoidingViewScreenWrapper>
    );
  }

  return (
    <AvoidingViewScreenWrapper backgroundColor={WELCOME_BG}>
      <WelcomeBackgroundWatermark />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerBlock}>
          <Text style={styles.title}>{t('lets_get_started')}</Text>
        </View>

        {/* Baby Cow Animated Sprite Stage */}
        <View style={styles.spriteStageOuter}>
          <View style={styles.spriteStageInner}>
            <AnimatedSprite character={babyCowCharacter} {...spriteState} />
          </View>
        </View>

        {/* Inputs Card */}
        <View style={styles.formCard}>
          <View
            style={[
              styles.inputRow,
              focusedField === 'name' && styles.inputRowFocused,
              isSubmitting && styles.inputRowDisabled,
            ]}
          >
            <View style={[styles.inputIconBadge, { backgroundColor: '#FFF3C4' }]}>
              <Ionicons name="happy-outline" size={22} color="#8A6D00" />
            </View>
            <TextInput
              style={styles.input}
              placeholder={t('enter_your_name')}
              placeholderTextColor="#9AA2B1"
              value={name}
              editable={!isSubmitting}
              onFocus={() => setFocusedField('name')}
              onBlur={() => setFocusedField((prev) => (prev === 'name' ? null : prev))}
              onChangeText={(text) => {
                setName(text);
                if (errorMessage) setErrorMessage(null);
              }}
              returnKeyType="next"
            />
          </View>

          <View
            style={[
              styles.inputRow,
              focusedField === 'age' && styles.inputRowFocused,
              isSubmitting && styles.inputRowDisabled,
            ]}
          >
            <View style={[styles.inputIconBadge, { backgroundColor: '#E6F4FE' }]}>
              <Ionicons name="sparkles-outline" size={22} color="#0077CC" />
            </View>
            <TextInput
              style={styles.input}
              placeholder={t('enter_your_age')}
              placeholderTextColor="#9AA2B1"
              keyboardType="numeric"
              maxLength={2}
              value={age}
              editable={!isSubmitting}
              onFocus={() => setFocusedField('age')}
              onBlur={() => setFocusedField((prev) => (prev === 'age' ? null : prev))}
              onChangeText={(text) => {
                setAge(text);
                if (errorMessage) setErrorMessage(null);
              }}
              returnKeyType="done"
            />
          </View>

          {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

          <Button3D
            backgroundColor={isSubmitting ? '#FFE07A' : '#FFD13B'}
            shadowColor={adjustColor('#FFD13B', 0.25)}
            depth={6}
            borderRadius={26}
            disabled={isSubmitting}
            onPress={handleSave}
            containerStyle={[styles.saveButtonContainer, isSubmitting && styles.saveButtonDisabled]}
            innerStyle={styles.saveButtonInner}
          >
            <Text style={styles.saveButtonText}>{t('save_and_continue')}</Text>
            <Ionicons
              name={isSubmitting ? 'sparkles' : 'arrow-forward-circle'}
              size={26}
              color={StaticColors.BrownText}
              style={styles.saveButtonIcon}
            />
          </Button3D>
        </View>
      </ScrollView>
    </AvoidingViewScreenWrapper>
  );
}

const styles = StyleSheet.create({
  languageContainer: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  languageBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFF3C4',
    borderWidth: 3,
    borderColor: '#FFD13B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  langButtonContainer: {
    width: '100%',
    height: 74,
    marginBottom: 18,
  },
  langButtonInner: {
    borderWidth: 2,
    borderColor: '#EAECEF',
  },
  langButtonText: {
    fontFamily: AppFonts.Mogra,
    fontSize: 24,
    color: '#0077CC',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBlock: {
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontFamily: AppFonts.Mogra,
    fontSize: 32,
    color: StaticColors.BrownText,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: AppFonts.Mogra,
    fontSize: 20,
    color: '#5C6473',
    marginTop: 6,
    marginBottom: 32,
    textAlign: 'center',
  },
  spriteStageOuter: {
    width: 226,
    height: 226,
    borderRadius: 113,
    backgroundColor: '#FFF8DF',
    borderWidth: 4,
    borderColor: '#FFD13B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 22,
    shadowColor: '#D4A000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 6,
  },
  spriteStageInner: {
    width: 210,
    height: 210,
    borderRadius: 105,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  formCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 20,
    borderWidth: 2,
    borderColor: '#EFEBD8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 5,
  },
  inputRow: {
    width: '100%',
    height: 60,
    backgroundColor: '#FAFBFD',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#E5E9F2',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    marginBottom: 14,
  },
  inputRowFocused: {
    borderColor: '#0099FF',
    backgroundColor: '#FFFFFF',
  },
  inputRowDisabled: {
    opacity: 0.7,
  },
  inputIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: '100%',
    fontFamily: AppFonts.Mogra,
    fontSize: 18,
    color: '#2B303A',
    paddingRight: 8,
  },
  errorText: {
    fontFamily: AppFonts.Mogra,
    fontSize: 14,
    color: StaticColors.Red,
    textAlign: 'center',
    marginBottom: 10,
  },
  saveButtonContainer: {
    width: '100%',
    height: 66,
    marginTop: 6,
  },
  saveButtonDisabled: {
    opacity: 0.85,
  },
  saveButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  saveButtonText: {
    fontFamily: AppFonts.Mogra,
    fontSize: 21,
    color: StaticColors.BrownText,
  },
  saveButtonIcon: {
    marginLeft: 10,
  },
});
