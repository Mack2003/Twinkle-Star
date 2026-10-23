import { LocalizedText } from '@/utils/speech';

export interface BalloonLevel {
  word: string;
  startSpeech: LocalizedText;
  wrongSpeech: LocalizedText;
  letterSpeeches: Record<number, LocalizedText>;
  difficulty: {
    timeLimitMs: number | null;
    balloonWordSimilarity: number;
  };
}

export const balloonLevels: BalloonLevel[] = [
  {
    word: 'MONKEY',
    startSpeech: {
      en: 'Let us spell the word, MONKEY. Pop the balloons to find the letters!',
      bn: 'চলো MONKEY বানান করি। অক্ষরগুলো খুঁজতে বেলুনগুলো ফাটাও!',
    },
    wrongSpeech: {
      en: 'Oops, that is not the right letter. Keep looking!',
      bn: 'উফ, এটি সঠিক অক্ষর নয়। খুঁজতে থাকো!',
    },
    letterSpeeches: {
      0: { en: 'M!', bn: 'M!' },
      1: { en: 'O!', bn: 'O!' },
      2: { en: 'N!', bn: 'N!' },
      3: { en: 'K!', bn: 'K!' },
      4: { en: 'E!', bn: 'E!' },
      5: { en: 'Y! Great job, you spelled MONKEY!', bn: 'Y! দারুণ! তুমি MONKEY বানান করেছো!' },
    },
    difficulty: {
      timeLimitMs: null, // No timer for the first level
      balloonWordSimilarity: 100,
    },
  },
  {
    word: 'DOG',
    startSpeech: {
      en: 'Time to spell, DOG. Can you find the letters?',
      bn: 'এবার DOG বানান করার পালা। তুমি কি অক্ষরগুলো খুঁজে পাবে?',
    },
    wrongSpeech: {
      en: 'Not quite! Try a different balloon.',
      bn: 'প্রায় ঠিক! অন্য একটি বেলুন ফাটাও।',
    },
    letterSpeeches: {
      0: { en: 'D!', bn: 'D!' },
      1: { en: 'O!', bn: 'O!' },
      2: { en: 'G! Awesome, you spelled DOG!', bn: 'G! খুব ভালো! তুমি DOG বানান করেছো!' },
    },
    difficulty: {
      timeLimitMs: 60000, // 1 minute
      balloonWordSimilarity: 40, // Slightly harder
    },
  },
  {
    word: 'SUN',
    startSpeech: {
      en: 'Let us build the word, SUN. Pop the right balloons.',
      bn: 'চলো SUN শব্দটি তৈরি করি। সঠিক বেলুনগুলো ফাটাও।',
    },
    wrongSpeech: {
      en: 'Oh no, wrong letter! Try again.',
      bn: 'ওহ না, ভুল অক্ষর! আবার চেষ্টা করো।',
    },
    letterSpeeches: {
      0: { en: 'S!', bn: 'S!' },
      1: { en: 'U!', bn: 'U!' },
      2: { en: 'N! Perfect, you spelled SUN!', bn: 'N! চমৎকার! তুমি SUN শব্দটি তৈরি করেছো!' },
    },
    difficulty: {
      timeLimitMs: 45000, // 45 seconds
      balloonWordSimilarity: 30, // Harder
    },
  },
];
