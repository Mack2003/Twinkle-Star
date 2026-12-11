import { AlphabetLesson, LessonSpriteConfig } from '@/data/alphabets';

export type { AlphabetLesson, LessonSpriteConfig };

interface BnLessonSeed {
  letter: string;
  /** Full spoken name for TTS when a bare letter is ambiguous or silent */
  spokenLetter?: string;
  /** Bengali particle connecting spokenLetter and word (defaults to ' তে') */
  bnParticle?: string;
  word: string;
  category: 'vowel' | 'consonant';
  keywords?: string[];
}

function createBnLesson({
  letter,
  spokenLetter,
  bnParticle = ' তে',
  word,
  category,
  keywords = [],
}: BnLessonSeed): AlphabetLesson {
  const spoken = spokenLetter ?? letter;
  const bnIntro = `${spoken}${bnParticle} ${word}`;

  return {
    letter,
    spokenLetter,
    category,
    openingSpeech: {
      en: `${spoken} is for ${word}! Can you say ${word}?`,
      bn: `${bnIntro}! বলো তো ${word}?`,
    },
    wrongSpeech: {
      en: `Almost! Say ${word} again.`,
      bn: `প্রায় ঠিক! আবার ${word} বলো!`,
    },
    rightSpeech: {
      en: `Awesome! ${spoken} is for ${word}!`,
      bn: `দারুণ! ${bnIntro}!`,
    },
    hintSpeech: {
      en: `Say ${word}`,
      bn: `${word} বলো`,
    },
    expectedAudioKeywords: Array.from(
      new Set([word, ...keywords, letter, ...(spokenLetter ? [spokenLetter] : [])]),
    ),
  };
}

const BENGALI_ALPHABET_SEEDS: BnLessonSeed[] = [
  // স্বরবর্ণ (11 Vowels)
  { letter: 'অ', word: 'অজগর', category: 'vowel', keywords: ['ojogor'] },
  { letter: 'আ', word: 'আম', category: 'vowel', keywords: ['aam'] },
  { letter: 'ই', spokenLetter: 'হ্রস্ব ই', word: 'ইঁদুর', category: 'vowel', keywords: ['idur'] },
  {
    letter: 'ঈ',
    spokenLetter: 'দীর্ঘ ঈ',
    word: 'ঈগল',
    category: 'vowel',
    keywords: ['eagle'],
  },
  { letter: 'উ', spokenLetter: 'হ্রস্ব উ', word: 'উট', category: 'vowel' },
  { letter: 'ঊ', spokenLetter: 'দীর্ঘ ঊ', word: 'ঊষা', category: 'vowel', keywords: ['উষা'] },
  { letter: 'ঋ', word: 'ঋষি', category: 'vowel', keywords: ['রিশি'] },
  { letter: 'এ', word: 'একতারা', category: 'vowel' },
  { letter: 'ঐ', word: 'ঐরাবত', category: 'vowel' },
  { letter: 'ও', word: 'ওল', category: 'vowel' },
  { letter: 'ঔ', word: 'ঔষধ', category: 'vowel', keywords: ['ওষুধ'] },

  // ব্যঞ্জনবর্ণ (39 Consonants)
  { letter: 'ক', word: 'কলম', category: 'consonant' },
  { letter: 'খ', word: 'খরগোশ', category: 'consonant' },
  { letter: 'গ', word: 'গরু', category: 'consonant' },
  { letter: 'ঘ', word: 'ঘড়ি', category: 'consonant', keywords: ['ঘড়ি'] },
  { letter: 'ঙ', word: 'ব্যাঙ', category: 'consonant', keywords: ['ব্যাং'] },
  { letter: 'চ', word: 'চশমা', category: 'consonant' },
  { letter: 'ছ', word: 'ছাতা', category: 'consonant' },
  { letter: 'জ', spokenLetter: 'বর্গীয় জ', word: 'জাহাজ', category: 'consonant' },
  { letter: 'ঝ', word: 'ঝুড়ি', category: 'consonant', keywords: ['ঝুড়ি'] },
  {
    letter: 'ঞ',
    word: 'মিঞাও',
    category: 'consonant',
    keywords: ['মিয়াও', 'মিয়াও', 'মিউ'],
  },
  { letter: 'ট', word: 'টিয়া', category: 'consonant', keywords: ['টিয়া'] },
  { letter: 'ঠ', word: 'ঠোঁট', category: 'consonant', keywords: ['ঠোট'] },
  { letter: 'ড', word: 'ডিম', category: 'consonant' },
  { letter: 'ঢ', word: 'ঢোল', category: 'consonant' },
  {
    letter: 'ণ',
    spokenLetter: 'মূর্ধন্য ণ',
    word: 'হরিণ',
    category: 'consonant',
    keywords: ['হরিন'],
  },
  { letter: 'ত', word: 'তালা', category: 'consonant' },
  { letter: 'থ', word: 'থালা', category: 'consonant' },
  { letter: 'দ', word: 'দোয়েল', category: 'consonant', keywords: ['দোয়েল'] },
  { letter: 'ধ', word: 'ধান', category: 'consonant' },
  { letter: 'ন', spokenLetter: 'দন্ত্য ন', word: 'নৌকা', category: 'consonant' },
  { letter: 'প', word: 'পাখি', category: 'consonant' },
  { letter: 'ফ', word: 'ফুল', category: 'consonant' },
  { letter: 'ব', word: 'বই', category: 'consonant' },
  { letter: 'ভ', word: 'ভালুক', category: 'consonant', keywords: ['ভাল্লুক'] },
  { letter: 'ম', word: 'মাছ', category: 'consonant' },
  {
    letter: 'য',
    spokenLetter: 'অন্তঃস্থ য',
    word: 'যন্ত্র',
    category: 'consonant',
    keywords: ['যাঁতা'],
  },
  { letter: 'র', word: 'রাজা', category: 'consonant' },
  { letter: 'ল', word: 'লাটিম', category: 'consonant' },
  { letter: 'শ', spokenLetter: 'তালব্য শ', word: 'শাপলা', category: 'consonant' },
  {
    letter: 'ষ',
    spokenLetter: 'মূর্ধন্য ষ',
    word: 'ষাঁড়',
    category: 'consonant',
    keywords: ['ষাঁড়', 'ষাড়', 'ষাড়'],
  },
  { letter: 'স', spokenLetter: 'দন্ত্য স', word: 'সিংহ', category: 'consonant' },
  { letter: 'হ', word: 'হাতি', category: 'consonant' },
  {
    letter: 'ড়',
    spokenLetter: 'ড-এ শূন্য ড়',
    word: 'ঘোড়া',
    category: 'consonant',
    keywords: ['ঘোড়া', 'ড়'],
  },
  {
    letter: 'ঢ়',
    spokenLetter: 'ঢ-এ শূন্য ঢ়',
    word: 'আষাঢ়',
    category: 'consonant',
    keywords: ['আষাঢ়', 'ঢ়', 'ঢ়'],
  },
  {
    letter: 'য়',
    spokenLetter: 'অন্তঃস্থ য়',
    word: 'পায়রা',
    category: 'consonant',
    keywords: ['পায়রা', 'য়'],
  },
  {
    letter: 'ৎ',
    spokenLetter: 'খণ্ড ত',
    word: 'উৎসব',
    category: 'consonant',
    keywords: ['শরৎ'],
  },
  {
    letter: 'ং',
    spokenLetter: 'অনুস্বার',
    bnParticle: 'ে',
    word: 'রং',
    category: 'consonant',
    keywords: ['রঙ'],
  },
  {
    letter: 'ঃ',
    spokenLetter: 'বিসর্গ',
    bnParticle: 'ে',
    word: 'দুঃখ',
    category: 'consonant',
    keywords: ['দুখ'],
  },
  {
    letter: 'ঁ',
    spokenLetter: 'চন্দ্রবিন্দু',
    bnParticle: 'তে',
    word: 'চাঁদ',
    category: 'consonant',
    keywords: ['চাদ'],
  },
];

export const alphabetLessonsBn: AlphabetLesson[] = BENGALI_ALPHABET_SEEDS.map(createBnLesson);
