import { UserStudyState } from '../types';
import { formatIsoDateLocal } from './revisionEngine';

const STORAGE_KEY = 'bd_grade9_job_prep_state_v3';

export function createInitialSeedState(now: Date = new Date()): UserStudyState {
  const today = formatIsoDateLocal(now);

  return {
    chapterProgress: {
      'english-wordsmart-1-10': {
        chapterId: 'english-wordsmart-1-10',
        learnedAt: today,
        lastPracticedAt: today,
        practiceCount: 1,
        bestMcqAccuracy: 0,
      },
    },
    examHistory: [],
    mistakeQuestionIds: [],
    savedRevisionQuestionIds: [],
    savedRevisionSets: [],
    finishedVisualCardIds: [],
    masteredFlashcardIds: [],
    writtenSubmissions: {},
    customChapters: [],
    reminderThresholdDays: 10,
    targetOrgFilter: 'ALL',
  };
}

export function loadStudyState(): UserStudyState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createInitialSeedState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as Partial<UserStudyState>;
    const fallback = createInitialSeedState();
    return {
      ...fallback,
      ...parsed,
      chapterProgress: parsed.chapterProgress ?? fallback.chapterProgress,
      examHistory: parsed.examHistory ?? [],
      mistakeQuestionIds: parsed.mistakeQuestionIds ?? [],
      savedRevisionQuestionIds: parsed.savedRevisionQuestionIds ?? [],
      savedRevisionSets: parsed.savedRevisionSets ?? [],
      finishedVisualCardIds: parsed.finishedVisualCardIds ?? [],
      masteredFlashcardIds: parsed.masteredFlashcardIds ?? [],
      writtenSubmissions: parsed.writtenSubmissions ?? {},
      customChapters: parsed.customChapters ?? [],
      reminderThresholdDays: parsed.reminderThresholdDays ?? 10,
      targetOrgFilter: parsed.targetOrgFilter ?? 'ALL',
    };
  } catch {
    return createInitialSeedState();
  }
}

export function saveStudyState(state: UserStudyState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}
