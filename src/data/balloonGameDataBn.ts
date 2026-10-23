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

export const balloonLevelsBn: BalloonLevel[] = [
  {
    word: 'জল', // Water
    startSpeech: {
      en: 'Let us spell the word, জল. Pop the balloons to find the letters!',
      bn: 'চলো জল বানান করি। অক্ষরগুলো খুঁজতে বেলুনগুলো ফাটাও!',
    },
    wrongSpeech: {
      en: 'Oops, that is not the right letter. Keep looking!',
      bn: 'উফ, এটি সঠিক অক্ষর নয়। খুঁজতে থাকো!',
    },
    letterSpeeches: {
      0: { en: 'জ!', bn: 'বর্গীয় জ!' },
      1: { en: 'ল! Great job, you spelled জল!', bn: 'ল! দারুণ! তুমি জল বানান করেছো!' },
    },
    difficulty: {
      timeLimitMs: null, // No timer for the first level
      balloonWordSimilarity: 100,
    },
  },
  {
    word: 'ফল', // Fruit
    startSpeech: {
      en: 'Time to spell, ফল. Can you find the letters?',
      bn: 'এবার ফল বানান করার পালা। তুমি কি অক্ষরগুলো খুঁজে পাবে?',
    },
    wrongSpeech: {
      en: 'Not quite! Try a different balloon.',
      bn: 'প্রায় ঠিক! অন্য একটি বেলুন ফাটাও।',
    },
    letterSpeeches: {
      0: { en: 'ফ!', bn: 'ফ!' },
      1: { en: 'ল! Awesome, you spelled ফল!', bn: 'ল! খুব ভালো! তুমি ফল বানান করেছো!' },
    },
    difficulty: {
      timeLimitMs: 60000, // 1 minute
      balloonWordSimilarity: 40, // Slightly harder
    },
  },
  {
    word: 'বই', // Book
    startSpeech: {
      en: 'Let us build the word, বই. Pop the right balloons.',
      bn: 'চলো বই শব্দটি তৈরি করি। সঠিক বেলুনগুলো ফাটাও।',
    },
    wrongSpeech: {
      en: 'Oh no, wrong letter! Try again.',
      bn: 'ওহ না, ভুল অক্ষর! আবার চেষ্টা করো।',
    },
    letterSpeeches: {
      0: { en: 'ব!', bn: 'ব!' },
      1: { en: 'ই! Perfect, you spelled বই!', bn: 'হ্রস্ব ই! চমৎকার! তুমি বই শব্দটি তৈরি করেছো!' },
    },
    difficulty: {
      timeLimitMs: 45000, // 45 seconds
      balloonWordSimilarity: 30, // Harder
    },
  },
];
