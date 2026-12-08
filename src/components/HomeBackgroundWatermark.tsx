import { StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { ThemeMode, ThemeType } from '@/constants/theme';

interface HomeBackgroundWatermarkProps {
  theme: ThemeType;
}

/**
 * Decorative, non-interactive watermark layer behind the Home screen content.
 * Provides balanced playful shapes, stars, and bilingual letterforms in the top and edge regions.
 */
export default function HomeBackgroundWatermark({ theme }: HomeBackgroundWatermarkProps) {
  const isDark = theme === ThemeMode.DARK;
  const blobOpacity = isDark ? 0.09 : 0.1;
  const iconOpacity = isDark ? 0.08 : 0.1;
  const glyphColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(138, 109, 0, 0.07)';

  return (
    <View style={[StyleSheet.absoluteFill, styles.container]} pointerEvents="none">
      {/* Top-section soft decorative blobs */}
      <View
        style={[
          styles.blob,
          styles.topLeftBlob,
          { backgroundColor: '#FFD13B', opacity: blobOpacity },
        ]}
      />
      <View
        style={[
          styles.blob,
          styles.topRightBlob,
          { backgroundColor: '#0099FF', opacity: blobOpacity },
        ]}
      />
      <View
        style={[
          styles.blob,
          styles.midLeftBlob,
          { backgroundColor: '#00B55B', opacity: blobOpacity * 0.85 },
        ]}
      />
      <View
        style={[
          styles.blob,
          styles.bottomRightBlob,
          { backgroundColor: '#A32CC4', opacity: blobOpacity * 0.85 },
        ]}
      />

      {/* Top balanced watermarks */}
      <Ionicons
        name="sparkles"
        size={62}
        color="#E5B900"
        style={[styles.icon, styles.topSparkle, { opacity: iconOpacity * 1.3 }]}
      />
      <Ionicons
        name="planet"
        size={78}
        color="#0099FF"
        style={[styles.icon, styles.topPlanet, { opacity: iconOpacity }]}
      />
      <Text style={[styles.glyph, styles.topLetterEn, { color: glyphColor }]}>A</Text>
      <Text style={[styles.glyph, styles.topLetterBn, { color: glyphColor }]}>অ</Text>

      {/* Mid-screen balanced watermarks */}
      <Ionicons
        name="musical-notes"
        size={56}
        color="#FF3333"
        style={[styles.icon, styles.midMusic, { opacity: iconOpacity }]}
      />
      <Ionicons
        name="star"
        size={68}
        color="#FFD13B"
        style={[styles.icon, styles.midStar, { opacity: iconOpacity * 1.2 }]}
      />
      <Ionicons
        name="color-palette"
        size={64}
        color="#00B55B"
        style={[styles.icon, styles.midPalette, { opacity: iconOpacity }]}
      />

      {/* Lower balanced watermarks */}
      <Ionicons
        name="book"
        size={58}
        color="#A32CC4"
        style={[styles.icon, styles.bottomBook, { opacity: iconOpacity }]}
      />
      <Ionicons
        name="rocket"
        size={66}
        color="#FF7A00"
        style={[styles.icon, styles.bottomRocket, { opacity: iconOpacity }]}
      />
      <Text style={[styles.glyph, styles.bottomNumberEn, { color: glyphColor }]}>123</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  blob: {
    position: 'absolute',
    borderRadius: 999,
  },
  topLeftBlob: {
    width: 210,
    height: 210,
    top: -65,
    left: -70,
  },
  topRightBlob: {
    width: 180,
    height: 180,
    top: 24,
    right: -65,
  },
  midLeftBlob: {
    width: 160,
    height: 160,
    top: '44%',
    left: -75,
  },
  bottomRightBlob: {
    width: 220,
    height: 220,
    bottom: -70,
    right: -70,
  },
  icon: {
    position: 'absolute',
  },
  topSparkle: {
    top: 12,
    right: 66,
    transform: [{ rotate: '14deg' }],
  },
  topPlanet: {
    top: 78,
    left: 14,
    transform: [{ rotate: '-18deg' }],
  },
  midMusic: {
    top: '36%',
    right: 12,
    transform: [{ rotate: '16deg' }],
  },
  midStar: {
    top: '55%',
    left: 18,
    transform: [{ rotate: '-12deg' }],
  },
  midPalette: {
    top: '68%',
    right: 18,
    transform: [{ rotate: '20deg' }],
  },
  bottomBook: {
    bottom: 92,
    left: 16,
    transform: [{ rotate: '-14deg' }],
  },
  bottomRocket: {
    bottom: 24,
    right: 26,
    transform: [{ rotate: '-20deg' }],
  },
  glyph: {
    position: 'absolute',
    fontFamily: 'LilitaOne',
  },
  topLetterEn: {
    top: 66,
    right: 22,
    fontSize: 66,
    transform: [{ rotate: '12deg' }],
  },
  topLetterBn: {
    top: 148,
    left: 24,
    fontSize: 64,
    transform: [{ rotate: '-10deg' }],
  },
  bottomNumberEn: {
    bottom: 140,
    right: 16,
    fontSize: 48,
    transform: [{ rotate: '-8deg' }],
  },
});
