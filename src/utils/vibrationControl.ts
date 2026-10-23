import * as Haptics from 'expo-haptics';

import { useSettingsStore } from '@/store/settingsStore';
import { playSound } from '@/utils/audioControl';

export type VibrationType = 'error' | 'click' | 'info' | 'win';

// ------------------------------------------------------------------
// 1. COMBINED INTERACTION WRAPPER (Sound + Vibration)
// ------------------------------------------------------------------

// Overload 1: Direct trigger
export function triggerInteraction(type: VibrationType, force?: boolean): void;
// Overload 2: Higher Order Function (HOF) to wrap a callback
export function triggerInteraction<T extends (...args: any[]) => any>(
  callback: T,
  type: VibrationType,
  force?: boolean,
): (...args: Parameters<T>) => ReturnType<T>;

export function triggerInteraction(
  arg1: VibrationType | ((...args: any[]) => any),
  arg2?: boolean | VibrationType,
  arg3: boolean = false,
): any {
  if (typeof arg1 === 'function') {
    const callback = arg1;
    const type = arg2 as VibrationType;
    const force = arg3 as boolean;
    return (...args: any[]) => {
      playSound(force);
      playVibration(type, force);
      return callback(...args);
    };
  }
  const type = arg1 as VibrationType;
  const force = (arg2 as boolean) || false;
  playSound(force);
  playVibration(type, force);
}

// ------------------------------------------------------------------
// 2. VIBRATION ONLY WRAPPER (No Sound)
// ------------------------------------------------------------------

// Overload 1: Direct trigger
export function triggerVibration(type: VibrationType, force?: boolean): void;
// Overload 2: Higher Order Function (HOF) to wrap a callback
export function triggerVibration<T extends (...args: any[]) => any>(
  callback: T,
  type: VibrationType,
  force?: boolean,
): (...args: Parameters<T>) => ReturnType<T>;

export function triggerVibration(
  arg1: VibrationType | ((...args: any[]) => any),
  arg2?: boolean | VibrationType,
  arg3: boolean = false,
): any {
  if (typeof arg1 === 'function') {
    const callback = arg1;
    const type = arg2 as VibrationType;
    const force = arg3 as boolean;
    return (...args: any[]) => {
      playVibration(type, force);
      return callback(...args);
    };
  }
  const type = arg1 as VibrationType;
  const force = (arg2 as boolean) || false;
  playVibration(type, force);
}

// ------------------------------------------------------------------
// 3. INTERNAL HELPERS (Exported for manual use if needed)
// ------------------------------------------------------------------

/**
 * Triggers just a vibration independently
 */
export function playVibration(type: VibrationType, force: boolean = false) {
  const { vibrationEnabled } = useSettingsStore.getState();

  if (!vibrationEnabled && !force) {
    return;
  }

  switch (type) {
    case 'error':
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      break;
    case 'click':
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      break;
    case 'info':
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      break;
    case 'win':
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 150);
      setTimeout(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success), 400);
      break;
    default:
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      break;
  }
}
