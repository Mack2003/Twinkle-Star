import { CharacterConfig } from '@/components/AnimatedSprite';
import {
  SOUND_A_FOR_APPLE,
  SOUND_B_FOR_BEAR,
  SOUND_C_FOR_CAT,
  SOUND_D_FOR_DOG,
  SOUND_E_FOR_ELEPHANT,
  SOUND_F_FOR_FISH,
  SOUND_G_FOR_GRAPE,
  SOUND_H_FOR_HOUSE,
  SOUND_I_FOR_ICEREEM,
  SOUND_J_FOR_JUG,
  SOUND_L_FOR_LION,
  SOUND_M_FOR_MANGO,
  SOUND_N_FOR_NEST,
  SOUND_O_FOR_OWL,
  SOUND_P_FOR_PARROT,
  SOUND_Q_FOR_QUEEN,
  SOUND_R_FOR_RABBIT,
  SOUND_S_FOR_SUN,
  SOUND_T_FOR_TIGER,
  SOUND_U_FOR_UBMRELLA,
  SOUND_V_FOR_VAN,
  SOUND_W_FOR_WATERMELON,
  SOUND_X_FOR_XMAS,
  SOUND_Y_FOR_YAK,
  SOUND_Z_FOR_ZEEBRA,
} from '@/constants/sound-effects';
import { aForAppleCharacter } from '@/data/characters/aForApple';
import { bForBearCharacter } from '@/data/characters/bForBear';
import { cForCatCharacter } from '@/data/characters/cForCat';
import { dForDogCharacter } from '@/data/characters/dForDog';
import { eForElephantCharacter } from '@/data/characters/eForElephant';
import { fForFishCharacter } from '@/data/characters/fForFish';
import { gForGrapeCharacter } from '@/data/characters/gForGrape';
import { hForHouseCharacter } from '@/data/characters/hForHouse';
import { iForIcereemCharacter } from '@/data/characters/iForIcereem';
import { jForJugCharacter } from '@/data/characters/jForJug';
import { kForKiteCharacter } from '@/data/characters/kForKite';
import { lForLionCharacter } from '@/data/characters/lForLion';
import { mForMangoCharacter } from '@/data/characters/mForMango';
import { nForNestCharacter } from '@/data/characters/nForNest';
import { oForOwlCharacter } from '@/data/characters/oForOwl';
import { pForParrotCharacter } from '@/data/characters/pForParrot';
import { qForQueenCharacter } from '@/data/characters/qForQueen';
import { rForRabbitCharacter } from '@/data/characters/rForRabbit';
import { sForSunCharacter } from '@/data/characters/sForSun';
import { tForTigerCharacter } from '@/data/characters/tForTiger';
import { uForUbmrellaCharacter } from '@/data/characters/uForUbmrella';
import { vForVanCharacter } from '@/data/characters/vForVan';
import { wForWatermelonCharacter } from '@/data/characters/wForWatermelon';
import { xForXmasCharacter } from '@/data/characters/xForXmas';
import { yForYakCharacter } from '@/data/characters/yForYak';
import { zForZeebraCharacter } from '@/data/characters/zForZeebra';
import { LocalizedText } from '@/utils/speech';

export interface LessonSpriteConfig {
  /** Character config holding the spritesheet frames for this letter */
  character: CharacterConfig;
  /** Animation key shown while waiting for the user to answer */
  idleAnimation: string;
  /** Animation key played when the user gets the word correct before advancing */
  rewardAnimation: string;
  /** Optional audio asset played alongside the reward animation when answered correctly */
  rewardAudio?: number;
}

export interface AlphabetLesson {
  letter: string;
  /** Optional spoken name for TTS when bare glyph is ambiguous or silent (e.g. 'হ্রস্ব ই') */
  spokenLetter?: string;
  /** Optional grouping category used for Bengali vowels vs consonants */
  category?: 'vowel' | 'consonant';
  openingSpeech: LocalizedText;
  wrongSpeech: LocalizedText;
  rightSpeech: LocalizedText;
  hintSpeech: LocalizedText;
  expectedAudioKeywords: string[];
  /** Optional per-letter sprite sheet shown in the left area on Play Alphabets */
  rewardSprite?: LessonSpriteConfig;
}

export const alphabetLessons: AlphabetLesson[] = [
  {
    letter: 'A',
    openingSpeech: {
      en: 'A is for Apple! Can you say Apple?',
      bn: 'A তে Apple! তুমি কি Apple বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Almost! Try saying Apple again.',
      bn: 'প্রায় ঠিক! আবার Apple বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Perfect! A is for Apple.', bn: 'চমৎকার! A তে Apple!' },
    hintSpeech: { en: 'Say Apple', bn: 'Apple বলো' },
    expectedAudioKeywords: ['apple', 'a'],
    rewardSprite: {
      character: aForAppleCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_A_FOR_APPLE,
    },
  },
  {
    letter: 'B',
    openingSpeech: {
      en: 'B is for Bear! Can you say Bear?',
      bn: 'B তে Bear! তুমি কি Bear বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Not quite! Try saying Bear again.',
      bn: 'প্রায় ঠিক! আবার Bear বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Awesome! B is for Bear!', bn: 'চমৎকার! B তে Bear!' },
    hintSpeech: { en: 'Say Bear', bn: 'Bear বলো' },
    expectedAudioKeywords: ['bear', 'b'],
    rewardSprite: {
      character: bForBearCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_B_FOR_BEAR,
    },
  },
  {
    letter: 'C',
    openingSpeech: { en: 'C is for Cat! Can you say Cat?', bn: 'C তে Cat! তুমি কি Cat বলতে পারো?' },
    wrongSpeech: { en: 'Try one more time! Say Cat.', bn: 'প্রায় ঠিক! আবার Cat বলার চেষ্টা করো।' },
    rightSpeech: { en: 'Perfect! C is for Cat.', bn: 'চমৎকার! C তে Cat!' },
    hintSpeech: { en: 'Say Cat', bn: 'Cat বলো' },
    expectedAudioKeywords: ['cat', 'c'],
    rewardSprite: {
      character: cForCatCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_C_FOR_CAT,
    },
  },
  {
    letter: 'D',
    openingSpeech: { en: 'D is for Dog! Can you say Dog?', bn: 'D তে Dog! তুমি কি Dog বলতে পারো?' },
    wrongSpeech: {
      en: 'Almost! Try saying Dog again.',
      bn: 'প্রায় ঠিক! আবার Dog বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Fantastic! D is for Dog!', bn: 'চমৎকার! D তে Dog!' },
    hintSpeech: { en: 'Say Dog', bn: 'Dog বলো' },
    expectedAudioKeywords: ['dog', 'd'],
    rewardSprite: {
      character: dForDogCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_D_FOR_DOG,
    },
  },
  {
    letter: 'E',
    openingSpeech: {
      en: 'E is for Elephant! Can you say Elephant?',
      bn: 'E তে Elephant! তুমি কি Elephant বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Oops! Let us try saying Elephant one more time.',
      bn: 'প্রায় ঠিক! আবার Elephant বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Excellent! E is for Elephant!', bn: 'চমৎকার! E তে Elephant!' },
    hintSpeech: { en: 'Say Elephant', bn: 'Elephant বলো' },
    expectedAudioKeywords: ['elephant', 'e'],
    rewardSprite: {
      character: eForElephantCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_E_FOR_ELEPHANT,
    },
  },
  {
    letter: 'F',
    openingSpeech: {
      en: 'F is for Fish! Can you say Fish?',
      bn: 'F তে Fish! তুমি কি Fish বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Give it another try! Say Fish.',
      bn: 'প্রায় ঠিক! আবার Fish বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Wonderful! F is for Fish!', bn: 'চমৎকার! F তে Fish!' },
    hintSpeech: { en: 'Say Fish', bn: 'Fish বলো' },
    expectedAudioKeywords: ['fish', 'f'],
    rewardSprite: {
      character: fForFishCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_F_FOR_FISH,
    },
  },
  {
    letter: 'G',
    openingSpeech: {
      en: 'G is for Grapes! Can you say Grapes?',
      bn: 'G তে Grapes! তুমি কি Grapes বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Not quite. Try saying Grapes again.',
      bn: 'প্রায় ঠিক! আবার Grapes বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Great! G is for Grapes!', bn: 'চমৎকার! G তে Grapes!' },
    hintSpeech: { en: 'Say Grapes', bn: 'Grapes বলো' },
    expectedAudioKeywords: ['grapes', 'g'],
    rewardSprite: {
      character: gForGrapeCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_G_FOR_GRAPE,
    },
  },
  {
    letter: 'H',
    openingSpeech: {
      en: 'H is for House! Can you say House?',
      bn: 'H তে House! তুমি কি House বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Almost! Say House one more time.',
      bn: 'প্রায় ঠিক! আবার House বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Amazing! H is for House!', bn: 'চমৎকার! H তে House!' },
    hintSpeech: { en: 'Say House', bn: 'House বলো' },
    expectedAudioKeywords: ['house', 'h'],
    rewardSprite: {
      character: hForHouseCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_H_FOR_HOUSE,
    },
  },
  {
    letter: 'I',
    openingSpeech: {
      en: 'I is for Ice Cream! Can you say Ice Cream?',
      bn: 'I তে Ice Cream! তুমি কি Ice Cream বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Try again! Say Ice Cream.',
      bn: 'প্রায় ঠিক! আবার Ice Cream বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Perfect! I is for Ice Cream!', bn: 'চমৎকার! I তে Ice Cream!' },
    hintSpeech: { en: 'Say Ice Cream', bn: 'Ice Cream বলো' },
    expectedAudioKeywords: ['ice cream', 'ice', 'i'],
    rewardSprite: {
      character: iForIcereemCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_I_FOR_ICEREEM,
    },
  },
  {
    letter: 'J',
    openingSpeech: {
      en: 'J is for Jug! Can you say Jug?',
      bn: 'J তে Jug! তুমি কি Jug বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Oops! Let us try saying Jug again.',
      bn: 'প্রায় ঠিক! আবার Jug বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Awesome! J is for Jug!', bn: 'চমৎকার! J তে Jug!' },
    hintSpeech: { en: 'Say Jug', bn: 'Jug বলো' },
    expectedAudioKeywords: ['jug', 'j'],
    rewardSprite: {
      character: jForJugCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_J_FOR_JUG,
    },
  },
  {
    letter: 'K',
    openingSpeech: {
      en: 'K is for Kite! Can you say Kite?',
      bn: 'K তে Kite! তুমি কি Kite বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Almost there! Say Kite again.',
      bn: 'প্রায় ঠিক! আবার Kite বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Great! K is for Kite!', bn: 'চমৎকার! K তে Kite!' },
    hintSpeech: { en: 'Say Kite', bn: 'Kite বলো' },
    expectedAudioKeywords: ['kite', 'k'],
    rewardSprite: {
      character: kForKiteCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
    },
  },
  {
    letter: 'L',
    openingSpeech: {
      en: 'L is for Lion! Can you say Lion?',
      bn: 'L তে Lion! তুমি কি Lion বলতে পারো?',
    },
    wrongSpeech: { en: 'Try once more! Say Lion.', bn: 'প্রায় ঠিক! আবার Lion বলার চেষ্টা করো।' },
    rightSpeech: { en: 'Excellent! L is for Lion!', bn: 'চমৎকার! L তে Lion!' },
    hintSpeech: { en: 'Say Lion', bn: 'Lion বলো' },
    expectedAudioKeywords: ['lion', 'l'],
    rewardSprite: {
      character: lForLionCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_L_FOR_LION,
    },
  },
  {
    letter: 'M',
    openingSpeech: {
      en: 'M is for Mango! Can you say Mango?',
      bn: 'M তে Mango! তুমি কি Mango বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Not quite! Try saying Mango again.',
      bn: 'প্রায় ঠিক! আবার Mango বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Fantastic! M is for Mango!', bn: 'চমৎকার! M তে Mango!' },
    hintSpeech: { en: 'Say Mango', bn: 'Mango বলো' },
    expectedAudioKeywords: ['mango', 'm'],
    rewardSprite: {
      character: mForMangoCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_M_FOR_MANGO,
    },
  },
  {
    letter: 'N',
    openingSpeech: {
      en: 'N is for Nest! Can you say Nest?',
      bn: 'N তে Nest! তুমি কি Nest বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Oops! Let us try saying Nest again.',
      bn: 'প্রায় ঠিক! আবার Nest বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Wonderful! N is for Nest!', bn: 'চমৎকার! N তে Nest!' },
    hintSpeech: { en: 'Say Nest', bn: 'Nest বলো' },
    expectedAudioKeywords: ['nest', 'n'],
    rewardSprite: {
      character: nForNestCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_N_FOR_NEST,
    },
  },
  {
    letter: 'O',
    openingSpeech: {
      en: '"O" is for Owl! Can you say Owl?',
      bn: '"O" তে Owl! তুমি কি Owl বলতে পারো?',
    },
    wrongSpeech: { en: 'Try again! Say Owl.', bn: 'প্রায় ঠিক! আবার Owl বলার চেষ্টা করো।' },
    rightSpeech: { en: 'Perfect! O is for Owl!', bn: 'চমৎকার! O তে Owl!' },
    hintSpeech: { en: 'Say Owl', bn: 'Owl বলো' },
    expectedAudioKeywords: ['owl', 'o'],
    rewardSprite: {
      character: oForOwlCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_O_FOR_OWL,
    },
  },
  {
    letter: 'P',
    openingSpeech: {
      en: 'P is for Parrot! Can you say Parrot?',
      bn: 'P তে Parrot! তুমি কি Parrot বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Almost! Try saying Parrot again.',
      bn: 'প্রায় ঠিক! আবার Parrot বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Awesome! P is for Parrot!', bn: 'চমৎকার! P তে Parrot!' },
    hintSpeech: { en: 'Say Parrot', bn: 'Parrot বলো' },
    expectedAudioKeywords: ['parrot', 'p'],
    rewardSprite: {
      character: pForParrotCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_P_FOR_PARROT,
    },
  },
  {
    letter: 'Q',
    openingSpeech: {
      en: 'Q is for Queen! Can you say Queen?',
      bn: 'Q তে Queen! তুমি কি Queen বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Give it another try! Say Queen.',
      bn: 'প্রায় ঠিক! আবার Queen বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Great! Q is for Queen!', bn: 'চমৎকার! Q তে Queen!' },
    hintSpeech: { en: 'Say Queen', bn: 'Queen বলো' },
    expectedAudioKeywords: ['queen', 'q'],
    rewardSprite: {
      character: qForQueenCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_Q_FOR_QUEEN,
    },
  },
  {
    letter: 'R',
    openingSpeech: {
      en: 'R is for Rabbit! Can you say Rabbit?',
      bn: 'R তে Rabbit! তুমি কি Rabbit বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Oops! Try saying Rabbit one more time.',
      bn: 'প্রায় ঠিক! আবার Rabbit বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Excellent! R is for Rabbit!', bn: 'চমৎকার! R তে Rabbit!' },
    hintSpeech: { en: 'Say Rabbit', bn: 'Rabbit বলো' },
    expectedAudioKeywords: ['rabbit', 'r'],
    rewardSprite: {
      character: rForRabbitCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_R_FOR_RABBIT,
    },
  },
  {
    letter: 'S',
    openingSpeech: {
      en: 'S is for Sunday or Sun! Can you say Sunday or Sun?',
      bn: 'S তে Sunday! তুমি কি Sunday বা, Sun বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Almost! Say Sunday or Sun again.',
      bn: 'প্রায় ঠিক! আবার Sunday অথবা Sun বলার চেষ্টা করো।',
    },
    rightSpeech: {
      en: 'Fantastic! S is for Sunday and Sun!',
      bn: 'চমৎকার! S তে Sunday ও Sun!',
    },
    hintSpeech: { en: 'Say Sunday or Sun', bn: 'Sunday অথবা Sun বলো' },
    expectedAudioKeywords: ['sunday', 'sun', 's'],
    rewardSprite: {
      character: sForSunCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_S_FOR_SUN,
    },
  },
  {
    letter: 'T',
    openingSpeech: {
      en: 'T is for Tiger! Can you say Tiger?',
      bn: 'T তে Tiger! তুমি কি Tiger বলতে পারো?',
    },
    wrongSpeech: { en: 'Try once more! Say Tiger.', bn: 'প্রায় ঠিক! আবার Tiger বলার চেষ্টা করো।' },
    rightSpeech: { en: 'Wonderful! T is for Tiger!', bn: 'চমৎকার! T তে Tiger!' },
    hintSpeech: { en: 'Say Tiger', bn: 'Tiger বলো' },
    expectedAudioKeywords: ['tiger', 't'],
    rewardSprite: {
      character: tForTigerCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_T_FOR_TIGER,
    },
  },
  {
    letter: 'U',
    openingSpeech: {
      en: 'U is for Umbrella! Can you say Umbrella?',
      bn: 'U তে Umbrella! তুমি কি Umbrella বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Not quite! Try saying Umbrella again.',
      bn: 'প্রায় ঠিক! আবার Umbrella বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Perfect! U is for Umbrella!', bn: 'চমৎকার! U তে Umbrella!' },
    hintSpeech: { en: 'Say Umbrella', bn: 'Umbrella বলো' },
    expectedAudioKeywords: ['umbrella', 'u'],
    rewardSprite: {
      character: uForUbmrellaCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_U_FOR_UBMRELLA,
    },
  },
  {
    letter: 'V',
    openingSpeech: { en: 'V is for Van! Can you say Van?', bn: 'V তে Van! তুমি কি Van বলতে পারো?' },
    wrongSpeech: { en: 'Oops! Try saying Van again.', bn: 'প্রায় ঠিক! আবার Van বলার চেষ্টা করো।' },
    rightSpeech: { en: 'Awesome! V is for Van!', bn: 'চমৎকার! V তে Van!' },
    hintSpeech: { en: 'Say Van', bn: 'Van বলো' },
    expectedAudioKeywords: ['van', 'v'],
    rewardSprite: {
      character: vForVanCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_V_FOR_VAN,
    },
  },
  {
    letter: 'W',
    openingSpeech: {
      en: 'W is for Watermelon! Can you say Watermelon?',
      bn: 'W তে Watermelon! তুমি কি Watermelon বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Almost! Let us try saying Watermelon again.',
      bn: 'প্রায় ঠিক! আবার Watermelon বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Great! W is for Watermelon!', bn: 'চমৎকার! W তে Watermelon!' },
    hintSpeech: { en: 'Say Watermelon', bn: 'Watermelon বলো' },
    expectedAudioKeywords: ['watermelon', 'w'],
    rewardSprite: {
      character: wForWatermelonCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_W_FOR_WATERMELON,
    },
  },
  {
    letter: 'X',
    openingSpeech: {
      en: 'X is for Xmas! Can you say Xmas?',
      bn: 'X তে Xমাস! তুমি কি Xমাস বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Try one more time! Say Xmas.',
      bn: 'প্রায় ঠিক! আবার Xমাস বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Excellent! X is for Xmas!', bn: 'চমৎকার! X তে Xমাস!' },
    hintSpeech: { en: 'Say Xmas', bn: 'Xমাস বলো' },
    expectedAudioKeywords: ['xmas', 'x-mas', 'x mas', 'christmas', 'x'],
    rewardSprite: {
      character: xForXmasCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_X_FOR_XMAS,
    },
  },
  {
    letter: 'Y',
    openingSpeech: { en: 'Y is for Yak! Can you say Yak?', bn: 'Y তে Yak! তুমি কি Yak বলতে পারো?' },
    wrongSpeech: { en: 'Oops! Try saying Yak again.', bn: 'প্রায় ঠিক! আবার Yak বলার চেষ্টা করো।' },
    rightSpeech: { en: 'Amazing! Y is for Yak!', bn: 'চমৎকার! Y তে Yak!' },
    hintSpeech: { en: 'Say Yak', bn: 'Yak বলো' },
    expectedAudioKeywords: ['yak', 'y'],
    rewardSprite: {
      character: yForYakCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_Y_FOR_YAK,
    },
  },
  {
    letter: 'Z',
    openingSpeech: {
      en: 'Z is for Zebra! Can you say Zebra?',
      bn: 'Z তে Zebra! তুমি কি Zebra বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Almost! Say Zebra one more time.',
      bn: 'প্রায় ঠিক! আবার Zebra বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Fantastic! Z is for Zebra!', bn: 'চমৎকার! Z তে Zebra!' },
    hintSpeech: { en: 'Say Zebra', bn: 'Zebra বলো' },
    expectedAudioKeywords: ['zebra', 'z'],
    rewardSprite: {
      character: zForZeebraCharacter,
      idleAnimation: 'celebrate',
      rewardAnimation: 'celebrate',
      rewardAudio: SOUND_Z_FOR_ZEEBRA,
    },
  },
];
