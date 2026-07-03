import { adjustColor } from '@/utils/color';
import { triggerVibration } from '@/utils/vibrationControl';
import { Image } from 'expo-image';
import { ImageSourcePropType, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface SubjectCardProps {
  title: string;
  subtitle: string;
  color: string;
  imageSource: ImageSourcePropType;
  onPress: () => void;
}

export default function SubjectCard({
  title,
  subtitle,
  color,
  imageSource,
  onPress,
}: SubjectCardProps) {
  // Generate a darker shade for the 3D bottom border
  const darkerColor = adjustColor(color, 0.2);

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={triggerVibration(onPress, 'click')}
      style={[
        styles.card,
        {
          borderColor: color,
          borderBottomColor: darkerColor,
        },
      ]}
    >
      <View style={styles.imageContainer}>
        <Image source={imageSource} style={styles.image} contentFit="cover" />
      </View>
      <View style={styles.textContainer}>
        <Text style={[styles.title, { color: color }]}>{title}</Text>
        <Text style={styles.subtitle} numberOfLines={2}>
          {subtitle}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 15,
    marginVertical: 10,
    borderWidth: 2,
    borderBottomWidth: 8,
    width: '100%',
  },
  imageContainer: {
    width: 120,
    height: 120,
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 15,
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
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666666',
  },
});
