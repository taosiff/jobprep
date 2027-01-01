import { describe, expect, it } from 'vitest';
import { CloudSyncPayload, mergeCloudPayloads } from './cloudSync';

function makePayload(overrides: Partial<CloudSyncPayload> = {}): CloudSyncPayload {
  return {
    schemaVersion: 1,
    updatedAt: '2027-01-01T10:00:00.000Z',
    studyState: {
      chapterProgress: {},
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
    },
    extras: {
      banglaUnderstood: {},
      cseRoadmapDone: [],
      mathRoadmapDone: [],
    },
    ...overrides,
  };
}

describe('mergeCloudPayloads', () => {
  it('merges progress from two PCs without losing any completed work', () => {
    const pc1 = makePayload({
      updatedAt: '2027-01-01T09:00:00.000Z',
      studyState: {
        chapterProgress: {
          'english-grammar-article': {
            chapterId: 'english-grammar-article',
            learnedAt: '2026-12-20',
            lastPracticedAt: '2026-12-25',
            practiceCount: 2,
            bestMcqAccuracy: 85,
          },
          'math-bcs-exam-10': {
            chapterId: 'math-bcs-exam-10',
            learnedAt: '2026-12-29',
            lastPracticedAt: '2026-12-29',
            practiceCount: 1,
            bestMcqAccuracy: 70,
          },
        },
        examHistory: [
          {
            id: 'exam-1',
            timestamp: '2026-12-25T10:00:00.000Z',
            mode: 'mcq',
            title: 'Article Quiz',
            chapterIds: ['english-grammar-article'],
            examTakerFilter: 'ALL',
            negativeMarkPerWrong: 0.25,
            obtainedMarks: 17,
            totalMarks: 20,
            accuracyPct: 85,
            durationSeconds: 300,
            wrongQuestionIds: ['q1'],
          },
        ],
        mistakeQuestionIds: ['q1', 'q2'],
        savedRevisionQuestionIds: ['q1'],
        savedRevisionSets: [
          {
            id: 'math-bcs-exam-10',
            title: '10th BCS',
            subject: 'math',
            chapterId: 'math-bcs-exam-10',
            addedAt: '2026-12-29T10:00:00.000Z',
          },
        ],
        finishedVisualCardIds: ['idiom-1'],
        masteredFlashcardIds: ['fc-1'],
        writtenSubmissions: {},
        customChapters: [],
        reminderThresholdDays: 10,
        targetOrgFilter: 'ALL',
      },
      extras: {
        banglaUnderstood: { ch1: ['s1', 's2'] },
        cseRoadmapDone: [1, 2],
        mathRoadmapDone: [1],
      },
    });

    const pc2 = makePayload({
      updatedAt: '2027-01-01T12:00:00.000Z',
      studyState: {
        chapterProgress: {
          'english-grammar-article': {
            chapterId: 'english-grammar-article',
            learnedAt: '2026-12-22',
            lastPracticedAt: '2027-01-01',
            practiceCount: 3,
            bestMcqAccuracy: 80,
          },
          'bangla-topic-05-sondhi': {
            chapterId: 'bangla-topic-05-sondhi',
            learnedAt: '2027-01-01',
            lastPracticedAt: '2027-01-01',
            practiceCount: 1,
            bestMcqAccuracy: 90,
          },
        },
        examHistory: [
          {
            id: 'exam-2',
            timestamp: '2027-01-01T11:00:00.000Z',
            mode: 'mcq',
            title: 'Sondhi Quiz',
            chapterIds: ['bangla-topic-05-sondhi'],
            examTakerFilter: 'ALL',
            negativeMarkPerWrong: 0.25,
            obtainedMarks: 9,
            totalMarks: 10,
            accuracyPct: 90,
            durationSeconds: 180,
            wrongQuestionIds: ['q3'],
          },
        ],
        mistakeQuestionIds: ['q2', 'q3'],
        savedRevisionQuestionIds: ['q3'],
        savedRevisionSets: [
          {
            id: 'bangla-topic-05-sondhi',
            title: 'Sondhi',
            subject: 'bangla',
            chapterId: 'bangla-topic-05-sondhi',
            addedAt: '2027-01-01T11:00:00.000Z',
          },
        ],
        finishedVisualCardIds: ['idiom-2'],
        masteredFlashcardIds: ['fc-2'],
        writtenSubmissions: {},
        customChapters: [],
        reminderThresholdDays: 7,
        targetOrgFilter: 'ALL',
      },
      extras: {
        banglaUnderstood: { ch1: ['s2', 's3'], ch2: ['a1'] },
        cseRoadmapDone: [2, 3],
        mathRoadmapDone: [1, 3],
      },
    });

    const merged = mergeCloudPayloads(pc1, pc2);

    // Chapter progress keeps earliest learnedAt, latest lastPracticedAt, max count & accuracy
    const art = merged.studyState.chapterProgress['english-grammar-article'];
    expect(art.learnedAt).toBe('2026-12-20');
    expect(art.lastPracticedAt).toBe('2027-01-01');
    expect(art.practiceCount).toBe(3);
    expect(art.bestMcqAccuracy).toBe(85);

    // Chapters exclusive to each PC are preserved
    expect(merged.studyState.chapterProgress['math-bcs-exam-10']).toBeDefined();
    expect(merged.studyState.chapterProgress['bangla-topic-05-sondhi']).toBeDefined();

    // Lists unioned with no duplicates
    expect(merged.studyState.examHistory.map((e) => e.id)).toEqual(['exam-2', 'exam-1']);
    expect(merged.studyState.mistakeQuestionIds.sort()).toEqual(['q1', 'q2', 'q3']);
    expect(merged.studyState.savedRevisionQuestionIds.sort()).toEqual(['q1', 'q3']);
    expect(merged.studyState.savedRevisionSets).toHaveLength(2);
    expect(merged.studyState.finishedVisualCardIds.sort()).toEqual(['idiom-1', 'idiom-2']);
    expect(merged.studyState.masteredFlashcardIds.sort()).toEqual(['fc-1', 'fc-2']);

    // Newer settings win
    expect(merged.studyState.reminderThresholdDays).toBe(7);

    // Extras unioned cleanly
    expect(merged.extras.banglaUnderstood.ch1.sort()).toEqual(['s1', 's2', 's3']);
    expect(merged.extras.banglaUnderstood.ch2).toEqual(['a1']);
    expect(merged.extras.cseRoadmapDone).toEqual([1, 2, 3]);
    expect(merged.extras.mathRoadmapDone).toEqual([1, 3]);
  });
});
