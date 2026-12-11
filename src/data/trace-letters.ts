import { AlphabetLesson, alphabetLessons } from '@/data/alphabets';
import { LocalizedText } from '@/utils/speech';

export interface TraceLetterData {
  letter: string;
  spokenLetter: string;
  startSpeech: LocalizedText;
  wrongSpeech: LocalizedText;
  hintSpeech: LocalizedText;
}

/**
 * Builds gentle, kid-friendly tracing prompts with explicit `||` pauses around
 * each target alphabet so TTS cleanly separates the letter name from the guidance sentence.
 * Note: Success speech is intentionally omitted per UX specification.
 */
export function buildTraceLevels(lessons: AlphabetLesson[]): TraceLetterData[] {
  return lessons.map((lesson) => {
    const spoken = lesson.spokenLetter ?? lesson.letter;
    return {
      letter: lesson.letter,
      spokenLetter: spoken,
      startSpeech: {
        en: `Draw the letter || ${spoken}`,
        bn: `চলো, || ${spoken} || অক্ষরটি আঁকি!`,
      },
      wrongSpeech: {
        en: `That's okay! Trace || ${spoken} || slowly along the guide.`,
        bn: `${spoken} || এর দাগের ওপর দিয়ে আঁকো।`,
      },
      hintSpeech: {
        en: `Trace || ${spoken} || slowly along the guide.`,
        bn: `শোনো, || ${spoken} || দাগ ধরে, ধীরে ধীরে আঁকো।`,
      },
    };
  });
}

export const traceLetterLevels: TraceLetterData[] = buildTraceLevels(alphabetLessons);
