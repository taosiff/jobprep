import { describe, expect, it } from 'vitest';
import { StudyChapter } from '../types';
import {
  buildIcsReminderFile,
  computeDaysElapsed,
  evaluateChapterRevision,
} from './revisionEngine';

const mockChapter: StudyChapter = {
  id: 'test-chapter',
  subject: 'cse',
  title: 'Test CSE Chapter',
  subtitle: 'Subtitle',
  examTakers: ['BUET'],
  targetOrgs: ['bangladesh-bank-it'],
  createdAt: '2026-12-01',
  summaryPoints: ['Point 1'],
  flashcards: [],
  mcqs: [
    {
      id: 'q1',
      question: 'Sample?',
      options: ['A', 'B', 'C', 'D'],
      correctIndex: 0,
      explanation: 'Exp',
      examTaker: 'BUET',
      difficulty: 'Standard',
    },
  ],
  written: [],
};

describe('10-Day Spaced Revision Engine', () => {
  const refNow = new Date(2026, 11, 19, 10, 30, 0); // 2026-12-19 local

  it('marks unlearned chapters as UNLEARNED', () => {
    const res = evaluateChapterRevision(mockChapter, undefined, 10, refNow);
    expect(res.status).toBe('UNLEARNED');
    expect(res.daysSincePractice).toBeNull();
  });

  it('keeps chapters practiced <= 7 days ago as FRESH', () => {
    const res = evaluateChapterRevision(
      mockChapter,
      {
        chapterId: mockChapter.id,
        learnedAt: '2026-12-15',
        lastPracticedAt: '2026-12-15',
        practiceCount: 1,
        bestMcqAccuracy: 80,
      },
      10,
      refNow
    );
    expect(res.daysSincePractice).toBe(4);
    expect(res.status).toBe('FRESH');
  });

  it('marks chapters at 8-10 days as DUE_SOON (approaching >10 day threshold)', () => {
    const res10 = evaluateChapterRevision(
      mockChapter,
      {
        chapterId: mockChapter.id,
        learnedAt: '2026-12-09',
        lastPracticedAt: '2026-12-09',
        practiceCount: 1,
        bestMcqAccuracy: 75,
      },
      10,
      refNow
    );
    expect(res10.daysSincePractice).toBe(10);
    expect(res10.status).toBe('DUE_SOON');
  });

  it('triggers OVERDUE reminder strictly whenever learning/practice is MORE than 10 days (e.g. 11+ days)', () => {
    const res11 = evaluateChapterRevision(
      mockChapter,
      {
        chapterId: mockChapter.id,
        learnedAt: '2026-12-08',
        lastPracticedAt: '2026-12-08',
        practiceCount: 1,
        bestMcqAccuracy: 75,
      },
      10,
      refNow
    );
    expect(computeDaysElapsed('2026-12-08', refNow)).toBe(11);
    expect(res11.status).toBe('OVERDUE');
    expect(res11.nextReminderDate).toBe('2026-12-19');
  });

  it('generates a valid RFC 5545 VCALENDAR .ics reminder with VALARM', () => {
    const ics = buildIcsReminderFile(mockChapter, '2026-12-30');
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('DTSTART;VALUE=DATE:20261230');
    expect(ics).toContain('BEGIN:VALARM');
    expect(ics).toContain('Test CSE Chapter');
  });
});
