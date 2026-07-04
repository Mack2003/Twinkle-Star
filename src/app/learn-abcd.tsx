import AnimatedSprite from '@/components/AnimatedSprite';
import Button3D from '@/components/Button3D';
import { StaticColors } from '@/constants/theme';
import { triggerVibration } from '@/utils/vibrationControl';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LearnAbcdScreen() {
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Button3D
          backgroundColor="#00D8FF"
          shadowColor="#00B5D6"
          depth={4}
          borderRadius={20}
          onPress={triggerVibration(() => router.back(), 'click')}
          containerStyle={styles.backButtonContainer}
          innerStyle={styles.backButtonInner}
        >
          <Ionicons name="arrow-back" size={24} color="#000" />
        </Button3D>
        <Text style={styles.headerTitle}>Play Alphabets</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Top Section (Relative Container for Video Overlay) */}
        <View style={styles.topSection}>
          {/* Chalkboard Section */}
          <View style={styles.chalkboardContainer}>
            <View style={styles.chalkboardGrid}>
              <Text style={styles.chalkboardLetterBig}>A</Text>
              <Text style={styles.chalkboardLetterSmall}>a</Text>
            </View>
          </View>

          {/* Video Character Section (Absolute Overlay) */}
          <View style={styles.videoCharacterWrapper} pointerEvents="none">
            <AnimatedSprite
              source={require('@assets/sprites/blue-bear-know-you-latter-spritesheet.png')} // Manually update this URL with your sprite sheet!
              columns={4}
              rows={18}
              totalFrames={71} // Skips the empty 72nd frame!
              fps={15}
              width={180} // Matches the height of the blackboard
              height={180}
            />
          </View>
        </View>

        {/* Main Interactive Card */}
        <View style={styles.mainCard}>
          <Text style={styles.goldenLetter}>A</Text>
          <Text style={styles.subtitleText}>Apple starts with A!</Text>

          <View style={styles.speakButtonContainer}>
            <Button3D
              backgroundColor="#0C7785"
              shadowColor="#084E57"
              depth={6}
              borderRadius={40}
              onPress={triggerVibration(() => console.log('Speak pressed'), 'click')}
              containerStyle={styles.speakCircleContainer}
              innerStyle={styles.speakCircleInner}
            >
              <Ionicons name="mic" size={40} color="#FFF" />
            </Button3D>
            <Text style={styles.speakText}>Speak Now</Text>
          </View>
        </View>

        {/* Action Buttons Row */}
        <View style={styles.actionRow}>
          <Button3D
            backgroundColor="#00E5FF"
            shadowColor="#0097A7"
            depth={6}
            borderRadius={30}
            onPress={triggerVibration(() => console.log('Hear Letter'), 'info')}
            containerStyle={styles.actionBtnContainerRightMargin}
            innerStyle={styles.actionBtnInner}
          >
            <Ionicons name="volume-high" size={24} color="#000" style={styles.btnIcon} />
            <Text style={styles.btnText}>Hear Letter</Text>
          </Button3D>

          <Button3D
            backgroundColor="#FFD700"
            shadowColor="#B39700"
            depth={6}
            borderRadius={30}
            onPress={triggerVibration(() => console.log('Trace Me'), 'click')}
            containerStyle={styles.actionBtnContainerLeftMargin}
            innerStyle={styles.actionBtnInner}
          >
            <Ionicons name="pencil" size={24} color="#000" style={styles.btnIcon} />
            <Text style={styles.btnText}>Trace Me</Text>
          </Button3D>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F7',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButtonContainer: {
    width: 40,
    height: 44, // 40 + 4 depth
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

  // Top Section
  topSection: {
    position: 'relative',
    marginBottom: 20, // Provides the space between blackboard and main card
  },
  videoCharacterWrapper: {
    position: 'absolute',
    left: -20, // Touches the absolute left edge of the screen (negating 20px padding)
    top: 0, // Touches the top of the blackboard
    bottom: -10, // Reaches through the 20px marginBottom to touch the main card
    width: 150, // Width for the character
    zIndex: 10,
  },
  videoStyle: {
    width: '100%',
    height: '100%',
    backgroundColor: 'transparent',
  },

  // Chalkboard
  chalkboardContainer: {
    backgroundColor: '#3E2723', // Dark brown border
    borderRadius: 24,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 4,
    height: 180, // Restored original fixed height
  },
  chalkboardGrid: {
    backgroundColor: '#1E3B32', // Dark green chalkboard
    borderRadius: 16,
    flex: 1, // Fill the container height
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  chalkboardLetterBig: {
    fontSize: 100,
    fontWeight: 'bold',
    color: '#FFF',
    marginRight: 15,
    textShadowColor: 'rgba(255,255,255,0.4)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 10,
  },
  chalkboardLetterSmall: {
    fontSize: 60,
    fontWeight: 'bold',
    color: '#FFF',
    marginTop: 40,
    textShadowColor: 'rgba(255,255,255,0.4)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 10,
  },

  // Main Card
  mainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    padding: 30,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  goldenLetter: {
    fontSize: 120,
    fontWeight: 'bold',
    color: '#B58600', // Golden/Brown
    textShadowColor: 'rgba(181, 134, 0, 0.3)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 5,
    marginBottom: 10,
  },
  subtitleText: {
    fontSize: 16,
    color: '#555',
    marginBottom: 40,
    fontWeight: '500',
  },
  speakButtonContainer: {
    alignItems: 'center',
  },
  speakCircleContainer: {
    width: 80,
    height: 86, // 80 + 6 depth
    marginBottom: 10,
  },
  speakCircleInner: {
    width: 80,
    height: 80,
  },
  speakText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0C7785',
  },

  // Action Row
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionBtnContainerRightMargin: {
    flex: 1,
    height: 60, // 54 inner height + 6 depth
    marginRight: 10,
  },
  actionBtnContainerLeftMargin: {
    flex: 1,
    height: 60,
    marginLeft: 10,
  },
  actionBtnInner: {
    flexDirection: 'row',
  },
  btnIcon: {
    marginRight: 8,
  },
  btnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
});
