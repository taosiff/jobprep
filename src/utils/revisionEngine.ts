import { ChapterProgress, StudyChapter } from '../types';

export type RevisionHealthStatus = 'OVERDUE' | 'DUE_SOON' | 'FRESH' | 'UNLEARNED';

export interface ChapterRevisionStatus {
  chapter: StudyChapter;
  progress?: ChapterProgress;
  status: RevisionHealthStatus;
  daysSincePractice: number | null;
  daysUntilOverdue: number | null;
  nextReminderDate: string | null;
  retentionEstimatePct: number;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function toStartOfLocalDay(dateInput: string | Date): number {
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    const [y, m, d] = dateInput.split('-').map(Number);
    return new Date(y, m - 1, d).getTime();
  }
  const dt = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()).getTime();
}

export function formatIsoDateLocal(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(isoOrDate: string | Date, daysToAdd: number): string {
  const baseMs = toStartOfLocalDay(isoOrDate);
  return formatIsoDateLocal(new Date(baseMs + daysToAdd * MS_PER_DAY));
}

export function computeDaysElapsed(
  lastPracticedIso: string,
  now: Date = new Date()
): number {
  const nowDay = toStartOfLocalDay(now);
  const lastDay = toStartOfLocalDay(lastPracticedIso);
  return Math.max(0, Math.floor((nowDay - lastDay) / MS_PER_DAY));
}

/**
 * Evaluates a chapter against the user's >10-day spaced revision rule.
 * Whenever learning/last practice is MORE than `thresholdDays` (default 10),
 * status becomes 'OVERDUE' and triggers practice reminders.
 */
export function evaluateChapterRevision(
  chapter: StudyChapter,
  progress: ChapterProgress | undefined,
  thresholdDays: number = 10,
  now: Date = new Date()
): ChapterRevisionStatus {
  if (!progress || (!progress.lastPracticedAt && !progress.learnedAt)) {
    return {
      chapter,
      progress,
      status: 'UNLEARNED',
      daysSincePractice: null,
      daysUntilOverdue: null,
      nextReminderDate: null,
      retentionEstimatePct: 0,
    };
  }

  const anchorIso = progress.lastPracticedAt || progress.learnedAt;
  const daysSincePractice = computeDaysElapsed(anchorIso, now);
  // Reminder triggers strictly when learning/practice is MORE than thresholdDays (e.g. day 11 for 10-day threshold)
  const nextReminderDate = addDaysIso(anchorIso, thresholdDays + 1);
  const daysUntilOverdue = thresholdDays + 1 - daysSincePractice;

  // Ebbinghaus-inspired retention curve boosted by practiceCount & bestMcqAccuracy
  const stability = 12 + Math.min(progress.practiceCount * 4, 24) + (progress.bestMcqAccuracy / 100) * 6;
  const rawRetention = Math.round(100 * Math.exp(-daysSincePractice / stability));
  const retentionEstimatePct = Math.max(18, Math.min(99, rawRetention));

  let status: RevisionHealthStatus = 'FRESH';
  if (daysSincePractice > thresholdDays) {
    status = 'OVERDUE';
  } else if (daysSincePractice >= Math.max(1, thresholdDays - 2)) {
    status = 'DUE_SOON';
  }

  return {
    chapter,
    progress,
    status,
    daysSincePractice,
    daysUntilOverdue,
    nextReminderDate,
    retentionEstimatePct,
  };
}

export function buildIcsReminderFile(chapter: StudyChapter, reminderDateIso: string): string {
  const cleanDate = reminderDateIso.replace(/-/g, '');
  const uid = `${chapter.id}-${cleanDate}@grade9-nexus-bd`;
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const title = `10-Day Revision Due: ${chapter.title}`;
  const description = `More than 10 days since last practicing "${chapter.title}" (${chapter.mcqs.length} MCQs + ${chapter.written.length} Written). Take a quick revision test now to lock into long-term memory!`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Grade-9 Nexus BD//Job Prep Spaced Revision//EN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART;VALUE=DATE:${cleanDate}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT9H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${title}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
