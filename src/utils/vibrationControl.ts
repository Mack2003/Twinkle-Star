import * as Haptics from 'expo-haptics';
import { useUserStore } from '@/store/userStore';

export type VibrationType = 'error' | 'click' | 'info' | 'win';

// Overload 1: Direct trigger
export function triggerVibration(type: VibrationType, force?: boolean): void;

// Overload 2: Higher Order Function (HOF) to wrap a callback
export function triggerVibration<T extends (...args: any[]) => any>(
  callback: T,
  type: VibrationType,
  force?: boolean,
): (...args: Parameters<T>) => ReturnType<T>;

// Implementation
export function triggerVibration(
  arg1: VibrationType | ((...args: any[]) => any),
  arg2?: boolean | VibrationType,
  arg3: boolean = false,
): any {
  // If the first argument is a function, return a new wrapped function
  if (typeof arg1 === 'function') {
    const callback = arg1;
    const type = arg2 as VibrationType;
    const force = arg3 as boolean;

    return (...args: any[]) => {
      playVibration(type, force);
      return callback(...args);
    };
  }

  // If the first argument is a string, trigger the vibration immediately
  const type = arg1 as VibrationType;
  const force = (arg2 as boolean) || false;
  playVibration(type, force);
}

/**
 * Internal helper to actually execute the haptics
 */
function playVibration(type: VibrationType, force: boolean = false) {
  // Check global user settings using getState() to read without a React Hook context
  const { vibrationEnabled } = useUserStore.getState();

  // If the user turned off vibrations and this is not a forced/higher-order call, do nothing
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
