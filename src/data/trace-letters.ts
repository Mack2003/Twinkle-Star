import { LocalizedText } from '@/utils/speech';

export interface TraceLetterData {
  letter: string;
  startSpeech: LocalizedText;
  wrongSpeech: LocalizedText;
  successSpeech: LocalizedText;
  hintSpeech: LocalizedText;
  dots: { x: number; y: number }[];
}

export const traceLetterLevels: TraceLetterData[] = [
  {
    letter: 'A',
    startSpeech: {
      en: 'Let us draw the letter A! Drag your finger over all the dots.',
      bn: 'চলো A অক্ষরটি আঁকি! সমস্ত বিন্দুর ওপর দিয়ে তোমার আঙুল ঘোরাও।',
    },
    wrongSpeech: {
      en: 'Oops! Make sure to fill in the entire letter.',
      bn: 'উফ! নিশ্চিত করো যে পুরো অক্ষরটি আঁকা হয়েছে।',
    },
    successSpeech: { en: 'Awesome! You drew the letter A!', bn: 'দারুণ! তুমি A অক্ষরটি এঁকেছো!' },
    hintSpeech: {
      en: 'A is for Apple. Drag your finger across the shape.',
      bn: 'A তে Apple. আকৃতির ওপর দিয়ে তোমার আঙুল ঘোরাও।',
    },
    dots: [
      { x: 50, y: 250 },
      { x: 60, y: 230 },
      { x: 70, y: 210 },
      { x: 80, y: 190 },
      { x: 90, y: 170 },
      { x: 100, y: 150 },
      { x: 110, y: 130 },
      { x: 120, y: 110 },
      { x: 130, y: 90 },
      { x: 140, y: 70 },
      { x: 150, y: 50 },
      { x: 160, y: 70 },
      { x: 170, y: 90 },
      { x: 180, y: 110 },
      { x: 190, y: 130 },
      { x: 200, y: 150 },
      { x: 210, y: 170 },
      { x: 220, y: 190 },
      { x: 230, y: 210 },
      { x: 240, y: 230 },
      { x: 250, y: 250 },
      { x: 110, y: 150 },
      { x: 125, y: 150 },
      { x: 140, y: 150 },
      { x: 155, y: 150 },
      { x: 170, y: 150 },
      { x: 185, y: 150 },
    ],
  },
  {
    letter: 'B',
    startSpeech: { en: 'Now let us draw the letter B.', bn: 'এবার চলো B অক্ষরটি আঁকি।' },
    wrongSpeech: { en: 'Oops! Try again!', bn: 'উফ! আবার চেষ্টা করো!' },
    successSpeech: {
      en: 'Great job, you drew the letter B!',
      bn: 'খুব ভালো, তুমি B অক্ষরটি এঁকেছো!',
    },
    hintSpeech: { en: 'B is for Bear.', bn: 'B তে Bear.' },
    dots: [
      { x: 50, y: 50 },
      { x: 50, y: 75 },
      { x: 50, y: 100 },
      { x: 50, y: 125 },
      { x: 50, y: 150 },
      { x: 50, y: 175 },
      { x: 50, y: 200 },
      { x: 50, y: 225 },
      { x: 50, y: 250 },
      { x: 75, y: 50 },
      { x: 100, y: 60 },
      { x: 125, y: 75 },
      { x: 140, y: 100 },
      { x: 125, y: 125 },
      { x: 100, y: 140 },
      { x: 75, y: 150 },
      { x: 100, y: 160 },
      { x: 125, y: 175 },
      { x: 140, y: 200 },
      { x: 125, y: 225 },
      { x: 100, y: 240 },
      { x: 75, y: 250 },
    ],
  },
  {
    letter: 'C',
    startSpeech: { en: 'Can you draw the letter C?', bn: 'তুমি কি C অক্ষরটি আঁকতে পারবে?' },
    wrongSpeech: {
      en: 'Make sure to trace the whole curve!',
      bn: 'পুরো বাঁকা অংশটি আঁকতে ভুলবে না!',
    },
    successSpeech: { en: 'Perfect! You drew C!', bn: 'চমৎকার! তুমি C এঁকেছো!' },
    hintSpeech: { en: 'C is for Cat.', bn: 'C তে Cat.' },
    dots: [
      { x: 220, y: 70 },
      { x: 200, y: 55 },
      { x: 175, y: 45 },
      { x: 150, y: 45 },
      { x: 125, y: 55 },
      { x: 100, y: 70 },
      { x: 80, y: 90 },
      { x: 65, y: 120 },
      { x: 60, y: 150 },
      { x: 65, y: 180 },
      { x: 80, y: 210 },
      { x: 100, y: 230 },
      { x: 125, y: 245 },
      { x: 150, y: 255 },
      { x: 175, y: 255 },
      { x: 200, y: 245 },
      { x: 220, y: 230 },
    ],
  },
];
