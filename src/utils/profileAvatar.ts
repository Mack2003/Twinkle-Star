import { ImageSourcePropType } from 'react-native';

import * as ImagePicker from 'expo-image-picker';

import { CARTOON_BABBYCOW_LEARN_ALPHABET } from '@/constants/images';

const CUSTOM_IMAGE_URI_PREFIXES = [
  'file://',
  'content://',
  'http://',
  'https://',
  'data:',
  'ph://',
  'assets-library://',
  '/',
];

/**
 * Returns true when `profileImage` holds a user-uploaded image URI rather than
 * empty/default character placeholders like `'baby_cow'`.
 */
export function hasCustomProfileImage(profileImage: string | null | undefined): boolean {
  if (!profileImage) return false;
  const trimmed = profileImage.trim();
  if (!trimmed || trimmed === 'baby_cow') return false;
  return CUSTOM_IMAGE_URI_PREFIXES.some((prefix) => trimmed.startsWith(prefix));
}

/**
 * Resolves the avatar source for Home and Settings screens, defaulting to the
 * English Alphabet Baby Cow illustration whenever no custom photo has been set.
 */
export function resolveProfileAvatarSource(
  profileImage: string | null | undefined,
): ImageSourcePropType | { uri: string } {
  if (hasCustomProfileImage(profileImage)) {
    return { uri: profileImage!.trim() };
  }
  return CARTOON_BABBYCOW_LEARN_ALPHABET;
}

export type ProfilePhotoPickResult =
  | { status: 'picked'; uri: string }
  | { status: 'cancelled' }
  | { status: 'permission_denied' }
  | { status: 'unavailable' };

/**
 * Opens the system photo library with square 1:1 cropping enabled so kids or parents
 * can frame a round-ready profile photo cleanly.
 */
export async function pickCroppedProfileImage(): Promise<ProfilePhotoPickResult> {
  try {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return { status: 'permission_denied' };
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
      allowsMultipleSelection: false,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return { status: 'cancelled' };
    }

    const pickedUri = result.assets[0]?.uri;
    if (!pickedUri) {
      return { status: 'cancelled' };
    }

    return { status: 'picked', uri: pickedUri };
  } catch (error) {
    console.warn('[profileAvatar] Failed to open cropped image picker:', error);
    return { status: 'unavailable' };
  }
}
