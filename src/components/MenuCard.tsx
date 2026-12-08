import { ImageSourcePropType, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';

import Button3D from '@/components/Button3D';
import { adjustColor } from '@/utils/color';
import { triggerInteraction } from '@/utils/vibrationControl';

interface MenuCardProps {
  title: string;
  subtitle: string;
  color: string;
  imageSource: ImageSourcePropType;
  onPress: () => void;
}

export default function MenuCard({ title, subtitle, color, imageSource, onPress }: MenuCardProps) {
  const shadowColor = adjustColor(color, 0.25);

  return (
    <Button3D
      onPress={triggerInteraction(onPress, 'click')}
      backgroundColor={color}
      shadowColor={shadowColor}
      depth={6}
      borderRadius={28}
      containerStyle={styles.cardContainer}
      innerStyle={styles.cardInner}
    >
      <View style={styles.imageWrapper}>
        <Image source={imageSource} style={styles.image} contentFit="cover" />
        <LinearGradient
          colors={[
            'transparent',
            'rgba(0, 0, 0, 0.28)',
            'rgba(0, 0, 0, 0.68)',
            'rgba(0, 0, 0, 0.88)',
          ]}
          locations={[0, 0.35, 0.72, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.gradientOverlay}
        >
          <View style={styles.textContainer}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle} numberOfLines={2}>
              {subtitle}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#FFF" style={styles.icon} />
        </LinearGradient>
      </View>
    </Button3D>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    width: '100%',
    aspectRatio: 1,
    marginVertical: 8,
  },
  cardInner: {
    padding: 6,
    overflow: 'hidden',
  },
  imageWrapper: {
    flex: 1,
    width: '100%',
    borderRadius: 22,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  gradientOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 64,
    paddingBottom: 18,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  textContainer: {
    flex: 1,
    marginRight: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.92)',
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  icon: {
    marginBottom: 4,
    opacity: 0.9,
  },
});
