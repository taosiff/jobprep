import { StudyChapter } from '../types';
import { SUBJECT_ORDER, slotOrderIndex } from './syllabus';

const chapterModules = import.meta.glob('./chapters/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, StudyChapter>;

export function getBuiltInChapters(): StudyChapter[] {
  const list = Object.values(chapterModules);
  return list.sort((a, b) => {
    const subjDiff = SUBJECT_ORDER.indexOf(a.subject) - SUBJECT_ORDER.indexOf(b.subject);
    if (subjDiff !== 0) return subjDiff;
    const slotDiff = slotOrderIndex(a.subject, a.id) - slotOrderIndex(b.subject, b.id);
    if (slotDiff !== 0) return slotDiff;
    return a.title.localeCompare(b.title);
  });
}
