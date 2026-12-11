import { alphabetLessonsBn } from '@/data/alphabetsBn';
import { buildTraceLevels, TraceLetterData } from '@/data/trace-letters';

export type { TraceLetterData };

export const traceLetterLevelsBn: TraceLetterData[] = buildTraceLevels(alphabetLessonsBn);
