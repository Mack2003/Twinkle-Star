import { LocalizedText } from '@/utils/speech';

export interface AlphabetLesson {
  letter: string;
  openingSpeech: LocalizedText;
  wrongSpeech: LocalizedText;
  rightSpeech: LocalizedText;
  hintSpeech: LocalizedText;
  expectedAudioKeywords: string[];
}

export const alphabetLessonsBn: AlphabetLesson[] = [
  {
    letter: 'অ',
    openingSpeech: {
      en: 'অ is for অজগর! Can you say অজগর?',
      bn: 'অ তে অজগর! তুমি কি অজগর বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Almost! Try saying অজগর again.',
      bn: 'প্রায় ঠিক! আবার অজগর বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Perfect! অ is for অজগর.', bn: 'চমৎকার! অ তে অজগর!' },
    hintSpeech: { en: 'Say অজগর', bn: 'অজগর বলো' },
    expectedAudioKeywords: ['অজগর', 'ojogor', 'অ'],
  },
  {
    letter: 'আ',
    openingSpeech: { en: 'আ is for আম! Can you say আম?', bn: 'আ তে আম! তুমি কি আম বলতে পারো?' },
    wrongSpeech: {
      en: 'Not quite! Try saying আম again.',
      bn: 'প্রায় ঠিক! আবার আম বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Awesome! আ is for আম!', bn: 'চমৎকার! আ তে আম!' },
    hintSpeech: { en: 'Say আম', bn: 'আম বলো' },
    expectedAudioKeywords: ['আম', 'aam', 'আ'],
  },
  {
    letter: 'ই',
    openingSpeech: {
      en: 'ই is for ইঁদুর! Can you say ইঁদুর?',
      bn: 'ই তে ইঁদুর! তুমি কি ইঁদুর বলতে পারো?',
    },
    wrongSpeech: {
      en: 'Try one more time! Say ইঁদুর.',
      bn: 'প্রায় ঠিক! আবার ইঁদুর বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Perfect! ই is for ইঁদুর.', bn: 'চমৎকার! ই তে ইঁদুর!' },
    hintSpeech: { en: 'Say ইঁদুর', bn: 'ইঁদুর বলো' },
    expectedAudioKeywords: ['ইঁদুর', 'idur', 'ই'],
  },
  {
    letter: 'ঈ',
    openingSpeech: { en: 'ঈ is for ঈগল! Can you say ঈগল?', bn: 'ঈ তে ঈগল! তুমি কি ঈগল বলতে পারো?' },
    wrongSpeech: {
      en: 'Almost! Try saying ঈগল again.',
      bn: 'প্রায় ঠিক! আবার ঈগল বলার চেষ্টা করো।',
    },
    rightSpeech: { en: 'Fantastic! ঈ is for ঈগল!', bn: 'চমৎকার! ঈ তে ঈগল!' },
    hintSpeech: { en: 'Say ঈগল', bn: 'ঈগল বলো' },
    expectedAudioKeywords: ['ঈগল', 'eagle', 'ঈগল', 'ঈ'],
  },
];
