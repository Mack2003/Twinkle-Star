import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';

import AvoidingViewScreenWrapper from '@/components/AvoidingViewScreenWrapper';
import Button3D from '@/components/Button3D';
import { PENCIL_DRAW_YOUR_ALPHABET, ROBOT_PLAY_GAMES_AND_LEARN_ALPHABET } from '@/constants/images';
import { StaticColors } from '@/constants/theme';
import { useTranslation } from '@/utils/i18n';
import { triggerInteraction } from '@/utils/vibrationControl';

export default function GamesMenuScreen() {
  const { t } = useTranslation();
  const { lang } = useLocalSearchParams();
  return (
    <AvoidingViewScreenWrapper backgroundColor="#F7F7F7">
      {/* Header */}
      <View style={styles.header}>
        <Button3D
          backgroundColor="#00D8FF"
          shadowColor="#00B5D6"
          depth={4}
          borderRadius={20}
          onPress={triggerInteraction(() => router.back(), 'click')}
          containerStyle={styles.backButtonContainer}
          innerStyle={styles.backButtonInner}
        >
          <Ionicons name="arrow-back" size={24} color="#000" />
        </Button3D>
        <Text style={styles.headerTitle}>{t('mini_games')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Real Game */}
        <GameCard
          title={t('physics_word_builder')}
          imageSource={ROBOT_PLAY_GAMES_AND_LEARN_ALPHABET} // Placeholder
          onPress={() => router.push({ pathname: '/games/physics-word-builder', params: { lang } })}
        />

        <GameCard
          title={t('alphabet_bubble_pop')}
          imageSource={PENCIL_DRAW_YOUR_ALPHABET} // Placeholder
          onPress={() =>
            router.push({ pathname: '/games/pop-baloon-to-make-word', params: { lang } })
          }
        />
      </ScrollView>
    </AvoidingViewScreenWrapper>
  );
}

interface GameCardProps {
  title: string;
  imageSource: any;
  onPress: () => void;
}

function GameCard({ title, imageSource, onPress }: GameCardProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={triggerInteraction(onPress, 'click')}
      style={styles.cardContainer}
    >
      <Image source={imageSource} style={styles.cardImage} contentFit="cover" />

      {/* Dark gradient/overlay at the bottom for text readability */}
      <View style={styles.cardTextOverlay}>
        <Text style={styles.cardTitle}>{title}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButtonContainer: {
    width: 40,
    height: 44,
    marginRight: 15,
  },
  backButtonInner: {
    width: 40,
    height: 40,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: StaticColors.BrownText,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  cardContainer: {
    width: '100%',
    height: 200, // Large card
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 20,
    backgroundColor: '#FFF',
    // Shadow for depth
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
  },
  cardImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  cardTextOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70, // Tall enough for nice text
    backgroundColor: 'rgba(0, 0, 0, 0.4)', // Simple dark overlay instead of gradient for now
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  cardTitle: {
    fontFamily: 'LilitaOne',
    fontSize: 24,
    color: '#FFF',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
});
