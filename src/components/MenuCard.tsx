import { adjustColor } from '@/utils/color';
import { triggerInteraction } from '@/utils/vibrationControl';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { ImageSourcePropType, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface MenuCardProps {
  title: string;
  subtitle: string;
  color: string;
  imageSource: ImageSourcePropType;
  onPress: () => void;
}

export default function MenuCard({ title, subtitle, color, imageSource, onPress }: MenuCardProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={triggerInteraction(onPress, 'click')}
      style={[styles.card, { backgroundColor: color, borderColor: adjustColor(color, 0.1) }]}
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
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 30,
    padding: 15,
    marginVertical: 5,
    borderBottomWidth: 10,
    borderLeftWidth: 3,
    borderRightWidth: 3,
    borderTopWidth: 1,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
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
