import { useUserStore } from '@/store/userStore';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import AvoidingViewScreenWrapper from '@/components/AvoidingViewScreenWrapper';

import { useTranslation } from '@/utils/i18n';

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

  const [step, setStep] = useState<'language' | 'profile'>('profile');
  const [name, setName] = useState(storedName || '');
  const [age, setAge] = useState(storedAge ? storedAge.toString() : '');

  useEffect(() => {
    if (_hasHydrated && !hasLanguageSet) {
      setStep('language');
    }
  }, [_hasHydrated, hasLanguageSet]);

  // Redirect if already onboarded, but wait for AsyncStorage to hydrate first
  useEffect(() => {
    if (_hasHydrated && hasOnboarded && hasLanguageSet) {
      router.replace('/(tabs)/home' as any);
    }
  }, [hasOnboarded, hasLanguageSet, _hasHydrated]);

  if (!_hasHydrated) {
    // Show nothing or a loading spinner while waiting for async storage
    return null;
  }

  const handleSave = () => {
    if (name.trim() && age.trim()) {
      setUser(name.trim(), parseInt(age, 10), 'static_avatar_id');
      router.replace('/(tabs)/home' as any);
    } else {
      alert('Please enter both name and age!');
    }
  };

  const handleLanguageSelect = (lang: 'en' | 'bn') => {
    setMotherTongue(lang);
    setStep('profile');
  };

  if (step === 'language') {
    return (
      <AvoidingViewScreenWrapper>
        <LinearGradient colors={['#4c669f', '#3b5998', '#192f6a']} style={styles.container}>
          <View style={styles.content}>
            <Text style={styles.title}>Select Mother Tongue</Text>
            <Text style={styles.subtitle}>মাতৃভাষা নির্বাচন করো</Text>

            <TouchableOpacity style={styles.langButton} onPress={() => handleLanguageSelect('en')}>
              <Text style={styles.langButtonText}>English</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.langButton} onPress={() => handleLanguageSelect('bn')}>
              <Text style={styles.langButtonText}>Bengali (বাংলা)</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </AvoidingViewScreenWrapper>
    );
  }

  return (
    <AvoidingViewScreenWrapper>
      <LinearGradient colors={['#4c669f', '#3b5998', '#192f6a']} style={styles.container}>
        <ScrollView>
          <View style={styles.content}>
            <Text style={styles.title}>{t('lets_get_started')}</Text>

            {/* Dummy Profile Circle */}
            <View style={styles.profileCircle}>
              <Text style={styles.profileText}>{t('avatar')}</Text>
            </View>

            <TextInput
              style={styles.input}
              placeholder={t('enter_your_name')}
              placeholderTextColor="#999"
              value={name}
              onChangeText={setName}
            />

            <TextInput
              style={styles.input}
              placeholder={t('enter_your_age')}
              placeholderTextColor="#999"
              keyboardType="numeric"
              value={age}
              onChangeText={setAge}
            />

            <TouchableOpacity style={styles.button} onPress={handleSave}>
              <Text style={styles.buttonText}>{t('save_and_continue')}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>
    </AvoidingViewScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 40,
  },
  profileCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    borderWidth: 3,
    borderColor: '#FFD700',
  },
  profileText: {
    color: '#3b5998',
    fontWeight: 'bold',
    fontSize: 16,
  },
  input: {
    width: '100%',
    height: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 18,
    marginBottom: 20,
    color: '#333',
  },
  button: {
    width: '100%',
    height: 56,
    backgroundColor: '#FFD700',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  buttonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#192f6a',
  },
  subtitle: {
    fontSize: 20,
    color: '#FFF',
    marginBottom: 40,
    textAlign: 'center',
  },
  langButton: {
    width: '100%',
    height: 70,
    backgroundColor: '#FFF',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 6,
  },
  langButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#192f6a',
  },
});
