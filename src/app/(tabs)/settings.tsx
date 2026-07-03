import { Colors, ThemeMode } from '@/constants/theme';
import { useUserStore } from '@/store/userStore';
import { router } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { triggerVibration } from '@/utils/vibrationControl';

export default function SettingsScreen() {
  const {
    name,
    age,
    theme,
    vibrationEnabled,
    setOnboarded,
    setUser,
    setTheme,
    setVibrationEnabled,
  } = useUserStore();
  const currentColors = Colors[theme];

  const handleReset = () => {
    triggerVibration('error');
    // Clear user data and send back to onboarding
    setUser('', 0, '');
    setOnboarded(false);
    router.replace('/');
  };

  const toggleTheme = () => {
    triggerVibration('click');
    setTheme(theme === ThemeMode.LIGHT ? ThemeMode.DARK : ThemeMode.LIGHT);
  };

  const toggleVibration = () => {
    const newState = !vibrationEnabled;
    setVibrationEnabled(newState);
    // If we just turned it on, play a confirming vibration (forcing it since state hasn't flushed everywhere yet)
    if (newState) {
      triggerVibration('info', true);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: currentColors.background }]}>
      <Text style={[styles.title, { color: currentColors.text }]}>Settings</Text>

      <View style={[styles.profileSection, { backgroundColor: currentColors.backgroundElement }]}>
        <Text style={[styles.label, { color: '#FFD700' }]}>Current Profile</Text>
        <Text style={[styles.info, { color: currentColors.text }]}>Name: {name || 'Not set'}</Text>
        <Text style={[styles.info, { color: currentColors.text }]}>Age: {age || 'Not set'}</Text>
      </View>

      <TouchableOpacity
        style={[styles.themeButton, { backgroundColor: currentColors.backgroundSelected }]}
        onPress={toggleTheme}
      >
        <Text style={[styles.buttonText, { color: currentColors.text }]}>
          Toggle Theme (Current: {theme})
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.themeButton, { backgroundColor: currentColors.backgroundSelected }]}
        onPress={toggleVibration}
      >
        <Text style={[styles.buttonText, { color: currentColors.text }]}>
          Vibration: {vibrationEnabled ? 'ON' : 'OFF'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={handleReset}>
        <Text style={styles.buttonText}>Reset Profile & Restart</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 40,
  },
  profileSection: {
    width: '100%',
    padding: 20,
    borderRadius: 12,
    marginBottom: 40,
  },
  label: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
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
    marginBottom: 20,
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
