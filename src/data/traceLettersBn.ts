import { LocalizedText } from '@/utils/speech';

export interface TraceLetterData {
  letter: string;
  startSpeech: LocalizedText;
  wrongSpeech: LocalizedText;
  successSpeech: LocalizedText;
  hintSpeech: LocalizedText;
  dots: { x: number; y: number }[];
}

export const traceLetterLevelsBn: TraceLetterData[] = [
  {
    letter: 'অ',
    startSpeech: {
      en: 'Let us draw the letter অ! Drag your finger over all the dots.',
      bn: 'চলো অ অক্ষরটি আঁকি! সমস্ত বিন্দুর ওপর দিয়ে তোমার আঙুল ঘোরাও।',
    },
    wrongSpeech: {
      en: 'Oops! Make sure to fill in the entire letter.',
      bn: 'উফ! নিশ্চিত করো যে পুরো অক্ষরটি আঁকা হয়েছে।',
    },
    successSpeech: { en: 'Awesome! You drew the letter অ!', bn: 'দারুণ! তুমি অ অক্ষরটি এঁকেছো!' },
    hintSpeech: { en: 'অ is for অজগর.', bn: 'অ তে অজগর।' },
    dots: [
      // Matra
      { x: 50, y: 50 },
      { x: 80, y: 50 },
      { x: 110, y: 50 },
      { x: 140, y: 50 },
      { x: 170, y: 50 },
      { x: 200, y: 50 },
      // Circle
      { x: 80, y: 80 },
      { x: 70, y: 85 },
      { x: 75, y: 95 },
      { x: 85, y: 90 },
      // Top curve
      { x: 100, y: 75 },
      { x: 120, y: 75 },
      { x: 130, y: 90 },
      // Middle curve
      { x: 120, y: 110 },
      { x: 100, y: 130 },
      { x: 75, y: 145 },
      { x: 60, y: 165 },
      // Bottom curve
      { x: 70, y: 195 },
      { x: 100, y: 215 },
      { x: 135, y: 205 },
      { x: 160, y: 175 },
      // Vertical line
      { x: 180, y: 80 },
      { x: 180, y: 120 },
      { x: 180, y: 160 },
      { x: 180, y: 200 },
      { x: 180, y: 240 },
    ],
  },
  {
    letter: 'আ',
    startSpeech: { en: 'Now let us draw the letter আ.', bn: 'এবার চলো আ অক্ষরটি আঁকি।' },
    wrongSpeech: { en: 'Oops! Try again!', bn: 'উফ! আবার চেষ্টা করো!' },
    successSpeech: {
      en: 'Great job, you drew the letter আ!',
      bn: 'খুব ভালো, তুমি আ অক্ষরটি এঁকেছো!',
    },
    hintSpeech: { en: 'আ is for আম.', bn: 'আ তে আম।' },
    dots: [
      // Matra
      { x: 50, y: 50 },
      { x: 80, y: 50 },
      { x: 110, y: 50 },
      { x: 140, y: 50 },
      { x: 170, y: 50 },
      { x: 200, y: 50 },
      { x: 230, y: 50 },
      // Circle
      { x: 80, y: 80 },
      { x: 70, y: 85 },
      { x: 75, y: 95 },
      { x: 85, y: 90 },
      // Top curve
      { x: 100, y: 75 },
      { x: 120, y: 75 },
      { x: 130, y: 90 },
      // Middle curve
      { x: 120, y: 110 },
      { x: 100, y: 130 },
      { x: 75, y: 145 },
      { x: 60, y: 165 },
      // Bottom curve
      { x: 70, y: 195 },
      { x: 100, y: 215 },
      { x: 135, y: 205 },
      { x: 160, y: 175 },
      // 1st Vertical line
      { x: 180, y: 80 },
      { x: 180, y: 120 },
      { x: 180, y: 160 },
      { x: 180, y: 200 },
      { x: 180, y: 240 },
      // Akar connection
      { x: 180, y: 120 },
      { x: 205, y: 140 },
      { x: 230, y: 160 },
      // 2nd Vertical line
      { x: 240, y: 80 },
      { x: 240, y: 120 },
      { x: 240, y: 160 },
      { x: 240, y: 200 },
      { x: 240, y: 240 },
    ],
  },
];
