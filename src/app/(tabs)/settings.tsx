import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';

import AvoidingViewScreenWrapper from '@/components/AvoidingViewScreenWrapper';
import Button3D from '@/components/Button3D';
import SimpleSlider from '@/components/SimpleSlider';
import { AppFonts, Colors, StaticColors, ThemeMode } from '@/constants/theme';
import { useSettingsStore } from '@/store/settingsStore';
import { MOTHER_TONGUE_SELECTION_ENABLED, useUserStore } from '@/store/userStore';
import { adjustColor } from '@/utils/color';
import { useTranslation } from '@/utils/i18n';
import {
  hasCustomProfileImage,
  pickCroppedProfileImage,
  resolveProfileAvatarSource,
} from '@/utils/profileAvatar';
import { triggerInteraction } from '@/utils/vibrationControl';

export default function SettingsScreen() {
  const {
    name,
    age,
    profileImage,
    motherTongue,
    setOnboarded,
    setUser,
    setProfileImage,
    setMotherTongue,
  } = useUserStore();
  const { t } = useTranslation();
  const [isPickingPhoto, setIsPickingPhoto] = useState(false);
  const [photoFeedback, setPhotoFeedback] = useState<string | null>(null);

  const {
    theme,
    vibrationEnabled,
    soundEnabled,
    musicEnabled,
    musicVolume,
    setTheme,
    setVibrationEnabled,
    setSoundEnabled,
    setMusicEnabled,
    setMusicVolume,
  } = useSettingsStore();

  const currentColors = Colors[theme];
  const hasCustomAvatar = hasCustomProfileImage(profileImage);
  const avatarSource = resolveProfileAvatarSource(profileImage);

  const handlePickProfilePhoto = async () => {
    if (isPickingPhoto) return;
    triggerInteraction('click');
    setPhotoFeedback(null);
    setIsPickingPhoto(true);

    try {
      const outcome = await pickCroppedProfileImage();
      if (outcome.status === 'picked') {
        triggerInteraction('info', true);
        setProfileImage(outcome.uri);
      } else if (outcome.status === 'permission_denied') {
        setPhotoFeedback(t('photo_permission_needed'));
      } else if (outcome.status === 'unavailable') {
        setPhotoFeedback(t('photo_picker_unavailable'));
      }
    } finally {
      setIsPickingPhoto(false);
    }
  };

  const handleUseDefaultAvatar = () => {
    triggerInteraction('click');
    setPhotoFeedback(null);
    setProfileImage(null);
  };

  const handleReset = () => {
    triggerInteraction('error');
    // Clear user data and send back to onboarding
    setUser('', null, '');
    setOnboarded(false);
    router.replace('/');
  };

  const toggleTheme = () => {
    triggerInteraction('click');
    setTheme(theme === ThemeMode.LIGHT ? ThemeMode.DARK : ThemeMode.LIGHT);
  };

  const toggleVibration = () => {
    const newState = !vibrationEnabled;
    setVibrationEnabled(newState);
    // If we just turned it on, play a confirming vibration (forcing it since state hasn't flushed everywhere yet)
    if (newState) {
      triggerInteraction('info', true);
    }
  };

  const toggleSound = () => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    if (newState) {
      triggerInteraction('info', true);
    }
  };

  const toggleMusic = () => {
    triggerInteraction('click');
    setMusicEnabled(!musicEnabled);
  };

  const toggleLanguage = () => {
    triggerInteraction('click');
    setMotherTongue(motherTongue === 'en' ? 'bn' : 'en');
  };

  return (
    <AvoidingViewScreenWrapper backgroundColor={currentColors.background}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: currentColors.text }]}>{t('settings')}</Text>

        <View style={[styles.profileSection, { backgroundColor: currentColors.backgroundElement }]}>
          <View style={styles.profileHeaderRow}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={hasCustomAvatar ? t('change_photo') : t('upload_photo')}
              activeOpacity={0.85}
              disabled={isPickingPhoto}
              onPress={() => void handlePickProfilePhoto()}
              style={styles.avatarTapWrapper}
            >
              <Image
                source={avatarSource}
                style={styles.profileAvatar}
                contentFit="cover"
                onError={() => {
                  if (hasCustomAvatar) {
                    setProfileImage(null);
                  }
                }}
              />
              <View style={styles.avatarCameraBadge}>
                <Ionicons name="camera" size={16} color={StaticColors.BrownText} />
              </View>
            </TouchableOpacity>

            <View style={styles.profileMetaColumn}>
              <Text
                style={[styles.label, { color: theme === ThemeMode.LIGHT ? '#B56900' : '#FFD700' }]}
              >
                {t('current_profile')}
              </Text>
              <Text style={[styles.info, { color: currentColors.text }]}>
                {t('name')}: {name || '---'}
              </Text>
              <Text style={[styles.info, { color: currentColors.text }]}>
                {t('age')}: {age && age > 0 ? age : '---'}
              </Text>
            </View>
          </View>

          <View style={styles.profilePhotoActions}>
            <Button3D
              backgroundColor="#FFD13B"
              shadowColor={adjustColor('#FFD13B', 0.25)}
              depth={5}
              borderRadius={18}
              disabled={isPickingPhoto}
              onPress={() => void handlePickProfilePhoto()}
              containerStyle={styles.photoUploadBtnContainer}
              innerStyle={styles.photoUploadBtnInner}
            >
              <Ionicons name="images" size={20} color={StaticColors.BrownText} />
              <Text style={styles.photoUploadBtnText}>
                {hasCustomAvatar ? t('change_photo') : t('upload_photo')}
              </Text>
            </Button3D>

            {hasCustomAvatar && (
              <TouchableOpacity
                style={[
                  styles.defaultAvatarBtn,
                  { backgroundColor: currentColors.backgroundSelected },
                ]}
                onPress={handleUseDefaultAvatar}
              >
                <Ionicons name="sparkles-outline" size={18} color={currentColors.text} />
                <Text style={[styles.defaultAvatarBtnText, { color: currentColors.text }]}>
                  {t('use_default_avatar')}
                </Text>
              </TouchableOpacity>
            )}

            {photoFeedback && (
              <Text style={[styles.photoFeedbackText, { color: currentColors.textSecondary }]}>
                {photoFeedback}
              </Text>
            )}
          </View>
        </View>

        {MOTHER_TONGUE_SELECTION_ENABLED && (
          <TouchableOpacity
            style={[styles.themeButton, { backgroundColor: currentColors.backgroundSelected }]}
            onPress={toggleLanguage}
          >
            <Text style={[styles.buttonText, { color: currentColors.text }]}>
              {t('mother_tongue')}: {motherTongue === 'en' ? 'English' : 'Bengali (বাংলা)'}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.themeButton, { backgroundColor: currentColors.backgroundSelected }]}
          onPress={toggleTheme}
        >
          <Text style={[styles.buttonText, { color: currentColors.text }]}>
            {t('toggle_theme')} (Current: {theme})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.themeButton, { backgroundColor: currentColors.backgroundSelected }]}
          onPress={toggleVibration}
        >
          <Text style={[styles.buttonText, { color: currentColors.text }]}>
            {t('vibration')}: {vibrationEnabled ? 'ON' : 'OFF'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.themeButton, { backgroundColor: currentColors.backgroundSelected }]}
          onPress={toggleSound}
        >
          <Text style={[styles.buttonText, { color: currentColors.text }]}>
            {t('tap_sounds')}: {soundEnabled ? 'ON' : 'OFF'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.themeButton, { backgroundColor: currentColors.backgroundSelected }]}
          onPress={toggleMusic}
        >
          <Text style={[styles.buttonText, { color: currentColors.text }]}>
            {t('app_music')}: {musicEnabled ? 'ON' : 'OFF'}
          </Text>
        </TouchableOpacity>

        <View style={[styles.sliderCard, { backgroundColor: currentColors.backgroundSelected }]}>
          <View style={styles.sliderHeader}>
            <Text style={[styles.sliderTitle, { color: currentColors.text }]}>
              {t('music_intensity')}
            </Text>
            <Text style={[styles.sliderValue, { color: currentColors.textSecondary }]}>
              {Math.round(musicVolume * 100)}%
            </Text>
          </View>
          <SimpleSlider
            value={musicVolume}
            onChange={setMusicVolume}
            disabled={!musicEnabled}
            trackColor={theme === ThemeMode.DARK ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.14)'}
          />
        </View>

        <TouchableOpacity style={styles.button} onPress={handleReset}>
          <Text style={styles.buttonText}>{t('reset_profile_and_restart')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </AvoidingViewScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  profileSection: {
    width: '100%',
    padding: 18,
    borderRadius: 20,
    marginBottom: 22,
  },
  profileHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarTapWrapper: {
    position: 'relative',
  },
  profileAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: '#FFD13B',
    backgroundColor: '#FFFFFF',
  },
  avatarCameraBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFD13B',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileMetaColumn: {
    flex: 1,
  },
  profilePhotoActions: {
    marginTop: 14,
    gap: 10,
  },
  photoUploadBtnContainer: {
    width: '100%',
    height: 52,
  },
  photoUploadBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  photoUploadBtnText: {
    fontFamily: AppFonts.Mogra,
    fontWeight: 'normal',
    fontSize: 17,
    color: StaticColors.BrownText,
  },
  defaultAvatarBtn: {
    height: 44,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  defaultAvatarBtnText: {
    fontSize: 15,
    fontWeight: '600',
  },
  photoFeedbackText: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 2,
  },
  label: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  info: {
    fontSize: 16,
    marginBottom: 5,
  },
  themeButton: {
    width: '100%',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  sliderCard: {
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 20,
  },
  sliderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  sliderTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  sliderValue: {
    fontSize: 15,
    fontWeight: '600',
  },
  button: {
    width: '100%',
    height: 56,
    backgroundColor: '#FF4444',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
});
