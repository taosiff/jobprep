import { StudyChapter } from '../types';
import { SUBJECT_ORDER, slotOrderIndex } from './syllabus';

const chapterModules = import.meta.glob('./chapters/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, StudyChapter>;

function extractSummaryFromMarkdown(md?: string): string[] {
  if (!md || typeof md !== 'string') return [];
  return md
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'))
    .map((line) => line.replace(/^[-*•]\s*/, '').replace(/\*\*/g, '').replace(/`/g, ''))
    .filter((line) => line.length > 3)
    .slice(0, 12);
}

function normalizeChapter(raw: StudyChapter): StudyChapter {
  const summaryPoints =
    Array.isArray(raw.summaryPoints) && raw.summaryPoints.length > 0
      ? raw.summaryPoints
      : extractSummaryFromMarkdown(raw.notesMarkdown);

  return {
    ...raw,
    summaryPoints,
    quickFormulasOrRules: Array.isArray(raw.quickFormulasOrRules)
      ? raw.quickFormulasOrRules
      : [],
    flashcards: Array.isArray(raw.flashcards) ? raw.flashcards : [],
    mcqs: Array.isArray(raw.mcqs) ? raw.mcqs : [],
    written: Array.isArray(raw.written) ? raw.written : [],
    examTakers: Array.isArray(raw.examTakers) ? raw.examTakers : ['GENERAL'],
    targetOrgs: Array.isArray(raw.targetOrgs) ? raw.targetOrgs : [],
  };
}

let cachedBuiltIn: StudyChapter[] | null = null;

export function getBuiltInChapters(): StudyChapter[] {
  if (cachedBuiltIn) return cachedBuiltIn;
  const list = Object.values(chapterModules).map(normalizeChapter);
  cachedBuiltIn = list.sort((a, b) => {
    const subjDiff = SUBJECT_ORDER.indexOf(a.subject) - SUBJECT_ORDER.indexOf(b.subject);
    if (subjDiff !== 0) return subjDiff;
    const slotDiff = slotOrderIndex(a.subject, a.id) - slotOrderIndex(b.subject, b.id);
    if (slotDiff !== 0) return slotDiff;
    return a.title.localeCompare(b.title);
  });
  return cachedBuiltIn;
}
