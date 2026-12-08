import { StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { AppFonts } from '@/constants/theme';

/**
 * Light, playful watermark layer tailored for the onboarding / welcome screen.
 * Uses subtle pastel shapes, educational glyphs, and kids-friendly icons in app theme colors.
 */
export default function WelcomeBackgroundWatermark() {
  return (
    <View style={[StyleSheet.absoluteFill, styles.container]} pointerEvents="none">
      {/* Soft pastel theme blobs */}
      <View style={[styles.blob, styles.topLeftBlob, { backgroundColor: '#FFD13B' }]} />
      <View style={[styles.blob, styles.topRightBlob, { backgroundColor: '#0099FF' }]} />
      <View style={[styles.blob, styles.midLeftBlob, { backgroundColor: '#00B55B' }]} />
      <View style={[styles.blob, styles.midRightBlob, { backgroundColor: '#FF3333' }]} />
      <View style={[styles.blob, styles.bottomLeftBlob, { backgroundColor: '#A32CC4' }]} />
      <View style={[styles.blob, styles.bottomRightBlob, { backgroundColor: '#FFD13B' }]} />

      {/* Kids-friendly educational & playful watermark icons */}
      <Ionicons name="sunny" size={76} color="#E5B900" style={[styles.icon, styles.topSunny]} />
      <Ionicons name="cloud" size={82} color="#0099FF" style={[styles.icon, styles.topCloud]} />
      <Ionicons
        name="sparkles"
        size={54}
        color="#FFD13B"
        style={[styles.icon, styles.upperSparkles]}
      />
      <Ionicons name="planet" size={72} color="#A32CC4" style={[styles.icon, styles.midPlanet]} />
      <Ionicons
        name="musical-notes"
        size={56}
        color="#FF3333"
        style={[styles.icon, styles.midNotes]}
      />
      <Ionicons
        name="color-palette"
        size={64}
        color="#00B55B"
        style={[styles.icon, styles.lowerPalette]}
      />
      <Ionicons name="book" size={60} color="#0099FF" style={[styles.icon, styles.bottomBook]} />
      <Ionicons
        name="rocket"
        size={68}
        color="#FF7A00"
        style={[styles.icon, styles.bottomRocket]}
      />
      <Ionicons name="star" size={58} color="#FFD13B" style={[styles.icon, styles.bottomStar]} />

      {/* Subtle bilingual & numeric watermarks in Mogra */}
      <Text style={[styles.glyph, styles.glyphA]}>A</Text>
      <Text style={[styles.glyph, styles.glyphBn]}>অ</Text>
      <Text style={[styles.glyph, styles.glyphNum]}>123</Text>
      <Text style={[styles.glyph, styles.glyphB]}>B</Text>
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
    opacity: 0.1,
  },
  topLeftBlob: {
    width: 220,
    height: 220,
    top: -80,
    left: -70,
  },
  topRightBlob: {
    width: 190,
    height: 190,
    top: 30,
    right: -75,
  },
  midLeftBlob: {
    width: 150,
    height: 150,
    top: '38%',
    left: -65,
  },
  midRightBlob: {
    width: 140,
    height: 140,
    top: '52%',
    right: -55,
  },
  bottomLeftBlob: {
    width: 180,
    height: 180,
    bottom: -60,
    left: -60,
  },
  bottomRightBlob: {
    width: 210,
    height: 210,
    bottom: -70,
    right: -65,
  },
  icon: {
    position: 'absolute',
    opacity: 0.11,
  },
  topSunny: {
    top: 18,
    left: 20,
    transform: [{ rotate: '-12deg' }],
  },
  topCloud: {
    top: 26,
    right: 18,
    transform: [{ rotate: '8deg' }],
  },
  upperSparkles: {
    top: 130,
    right: 28,
    transform: [{ rotate: '16deg' }],
  },
  midPlanet: {
    top: '34%',
    left: 16,
    transform: [{ rotate: '-18deg' }],
  },
  midNotes: {
    top: '46%',
    right: 20,
    transform: [{ rotate: '14deg' }],
  },
  lowerPalette: {
    top: '64%',
    left: 22,
    transform: [{ rotate: '-15deg' }],
  },
  bottomBook: {
    bottom: 90,
    right: 22,
    transform: [{ rotate: '12deg' }],
  },
  bottomRocket: {
    bottom: 24,
    left: 24,
    transform: [{ rotate: '-20deg' }],
  },
  bottomStar: {
    bottom: 28,
    right: 88,
    transform: [{ rotate: '18deg' }],
  },
  glyph: {
    position: 'absolute',
    fontFamily: AppFonts.Mogra,
    color: 'rgba(117, 58, 6, 0.08)',
  },
  glyphA: {
    top: 112,
    left: 26,
    fontSize: 60,
    transform: [{ rotate: '-14deg' }],
  },
  glyphBn: {
    top: '55%',
    right: 24,
    fontSize: 62,
    transform: [{ rotate: '10deg' }],
  },
  glyphNum: {
    bottom: 138,
    left: 18,
    fontSize: 44,
    transform: [{ rotate: '12deg' }],
  },
  glyphB: {
    top: '25%',
    right: 20,
    fontSize: 52,
    transform: [{ rotate: '-10deg' }],
  },
});
