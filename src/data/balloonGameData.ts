export interface BalloonLevel {
  word: string;
  startSpeech: string;
  wrongSpeech: string;
  letterSpeeches: Record<number, string>;
  difficulty: {
    timeLimitMs: number | null;
    balloonWordSimilarity: number;
  };
}

export const balloonLevels: BalloonLevel[] = [
  {
    word: 'MONKEY',
    startSpeech: 'Let us spell the word, MONKEY. Pop the balloons to find the letters!',
    wrongSpeech: 'Oops, that is not the right letter. Keep looking!',
    letterSpeeches: {
      0: 'M!',
      1: 'O!',
      2: 'N!',
      3: 'K!',
      4: 'E!',
      5: 'Y! Great job, you spelled MONKEY!',
    },
    difficulty: {
      timeLimitMs: null, // No timer for the first level
      balloonWordSimilarity: 100,
    },
  },
  {
    word: 'DOG',
    startSpeech: 'Time to spell, DOG. Can you find the letters?',
    wrongSpeech: 'Not quite! Try a different balloon.',
    letterSpeeches: {
      0: 'D!',
      1: 'O!',
      2: 'G! Awesome, you spelled DOG!',
    },
    difficulty: {
      timeLimitMs: 60000, // 1 minute
      balloonWordSimilarity: 40, // Slightly harder
    },
  },
  {
    word: 'SUN',
    startSpeech: 'Let us build the word, SUN. Pop the right balloons.',
    wrongSpeech: 'Oh no, wrong letter! Try again.',
    letterSpeeches: {
      0: 'S!',
      1: 'U!',
      2: 'N! Perfect, you spelled SUN!',
    },
    difficulty: {
      timeLimitMs: 45000, // 45 seconds
      balloonWordSimilarity: 30, // Harder
    },
  },
];
