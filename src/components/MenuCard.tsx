import { ImageSourcePropType, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';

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
  const shadowColor = adjustColor(color, -0.2); // make it slightly darker for shadow

  return (
    <Button3D
      onPress={triggerInteraction(onPress, 'click')}
      backgroundColor={color}
      shadowColor={shadowColor}
      depth={6}
      borderRadius={30}
      containerStyle={styles.cardContainer}
      innerStyle={styles.cardInner}
    >
      <View style={styles.imageContainer}>
        <Image source={imageSource} style={styles.image} contentFit="cover" />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle} numberOfLines={2}>
          {subtitle}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={24} color="#FFF" style={styles.icon} />
    </Button3D>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    width: '100%',
    height: 90,
    marginVertical: 5,
  },
  cardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
  },
  imageContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginRight: 15,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#FFF',
    opacity: 0.9,
  },
  icon: {
    marginLeft: 10,
    opacity: 0.8,
  },
});
