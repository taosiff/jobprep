import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  BookMarked,
  BookOpen,
  Calendar,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  PenLine,
  Play,
  Search,
} from 'lucide-react';
import { SUBJECT_META } from '../data/jobBlueprints';
import { SUBJECT_ORDER, SYLLABUS, resourceUrl } from '../data/syllabus';
import {
  ChapterProgress,
  InProgressMcqSession,
  SavedRevisionSet,
  StudyChapter,
  SubjectId,
} from '../types';
import {
  ChapterRevisionStatus,
  buildIcsReminderFile,
  formatIsoDateLocal,
} from '../utils/revisionEngine';
import { classifyProgress } from './TrackerView';
import { BcsBdAnalysisPanel } from './BcsBdAnalysisPanel';
import { BcsIntlAnalysisPanel } from './BcsIntlAnalysisPanel';
import { CseAnalysisPanel } from './CseAnalysisPanel';
import { EngLitAnalysisPanel } from './EngLitAnalysisPanel';
import { MathAnalysisPanel } from './MathAnalysisPanel';
import {
  HomeHeroBackdropSvg,
  ProgressRingSvg,
  SUBJECT_VISUAL_THEME,
  SectionEmblemSvg,
  SubjectEmblemSvg,
} from './SubjectIllustrations';

export type HubId = 'petrobangla-prev' | 'buet-nondept-prev';

const IS_LOCAL_HOST =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

interface SubjectsViewProps {
  selectedSubject: SubjectId | null;
  selectedPartId: string | null;
  activeHub: HubId | null;
  onSelectSubject: (subject: SubjectId | null) => void;
  onSelectPartId: (partId: string | null) => void;
  onSelectHub: (hub: HubId | null) => void;
  statuses: ChapterRevisionStatus[];
  progressMap: Record<string, ChapterProgress>;
  overdueTotalCount: number;
  reminderThresholdDays: number;
  onOpenRevisionQueue: () => void;
  onOpenTracker: () => void;
  onResumeInProgress: (session: InProgressMcqSession) => void;
  onOpenChapterReader: (chapter: StudyChapter) => void;
  onOpenRevisionSheet: (title: string, subtitle: string, chapters: StudyChapter[]) => void;
  onStartAllSubjectMcq: (subject: SubjectId, chapters: StudyChapter[]) => void;
  onStartChapterMcq: (chapter: StudyChapter) => void;
  onStartCustomMcqSet: (
    title: string,
    chapterIds: string[],
    onlyQuestionIds: string[],
    progressKey?: string
  ) => void;
  onStartChapterWritten: (chapter: StudyChapter) => void;
  onMarkLearnedDate: (chapterId: string, isoDate: string) => void;
  onOpenStudio: () => void;
  savedRevisionSets: SavedRevisionSet[];
  onToggleSavedRevisionSet: (item: Omit<SavedRevisionSet, 'addedAt'>) => void;
  finishedVisualCardIds: string[];
}

function getCompletionStyle(progress?: ChapterProgress) {
  const cat = classifyProgress(progress);
  const practiceCount = progress?.practiceCount ?? 0;

  if (cat === 'in_progress' && progress?.inProgressMcq) {
    return {
      rowClass: 'bg-amber-50/70 border-l-4 border-l-amber-500 hover:bg-amber-50',
      pillClass:
        'border-amber-300 bg-amber-100 text-amber-900 font-semibold hover:bg-amber-200/70',
      badgeText: `In Progress (${progress.inProgressMcq.answeredCount}/${progress.inProgressMcq.totalCount})`,
      badgeClass: 'bg-amber-100 text-amber-900 border border-amber-300',
      isInProgress: true,
    };
  }
  if (practiceCount >= 3) {
    return {
      rowClass: 'bg-emerald-50/75 border-l-4 border-l-emerald-500 hover:bg-emerald-50',
      pillClass:
        'border-emerald-300 bg-emerald-100 text-emerald-900 font-semibold hover:bg-emerald-200/70',
      badgeText: `${practiceCount}× Mastered`,
      badgeClass: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
      isInProgress: false,
    };
  }
  if (practiceCount === 2) {
    return {
      rowClass: 'bg-violet-50/75 border-l-4 border-l-violet-500 hover:bg-violet-50',
      pillClass:
        'border-violet-300 bg-violet-100 text-violet-900 font-semibold hover:bg-violet-200/70',
      badgeText: '2× Done',
      badgeClass: 'bg-violet-100 text-violet-800 border border-violet-200',
      isInProgress: false,
    };
  }
  if (practiceCount === 1) {
    return {
      rowClass: 'bg-sky-50/75 border-l-4 border-l-sky-500 hover:bg-sky-50',
      pillClass:
        'border-sky-300 bg-sky-100 text-sky-900 font-semibold hover:bg-sky-200/70',
      badgeText: '1× Done',
      badgeClass: 'bg-sky-100 text-sky-800 border border-sky-200',
      isInProgress: false,
    };
  }
  if (cat === 'opened') {
    return {
      rowClass: 'bg-slate-50/80 border-l-4 border-l-slate-300 hover:bg-slate-100/60',
      pillClass:
        'border-slate-300 bg-slate-100 text-slate-700 hover:border-teal-400 hover:bg-teal-50',
      badgeText: 'Opened',
      badgeClass: 'bg-white text-slate-600 border border-slate-300',
      isInProgress: false,
    };
  }
  return {
    rowClass: 'bg-white hover:bg-slate-50/70',
    pillClass:
      'border-slate-200 bg-slate-50 text-slate-700 hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800',
    badgeText: null as string | null,
    badgeClass: '',
    isInProgress: false,
  };
}

const CompletionLegend: React.FC = () => (
  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
    <span className="font-medium text-slate-600">Status:</span>
    <span className="inline-flex items-center gap-1.5">
      <span className="h-2.5 w-2.5 rounded-full border border-slate-300 bg-white" />
      New
    </span>
    <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
      <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
      Opened
    </span>
    <span className="inline-flex items-center gap-1.5 text-amber-800 font-medium">
      <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
      In Progress
    </span>
    <span className="inline-flex items-center gap-1.5 text-sky-800 font-medium">
      <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
      1× Done
    </span>
    <span className="inline-flex items-center gap-1.5 text-violet-800 font-medium">
      <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
      2× Done
    </span>
    <span className="inline-flex items-center gap-1.5 text-emerald-800 font-medium">
      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
      3×+ Mastered
    </span>
  </div>
);

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  selectedSubject,
  selectedPartId,
  activeHub,
  onSelectSubject,
  onSelectPartId,
  onSelectHub,
  statuses,
  progressMap,
  overdueTotalCount,
  reminderThresholdDays,
  onOpenRevisionQueue,
  onOpenTracker,
  onResumeInProgress,
  onOpenChapterReader,
  onOpenRevisionSheet,
  onStartAllSubjectMcq,
  onStartChapterMcq,
  onStartCustomMcqSet,
  onStartChapterWritten,
  onMarkLearnedDate,
  onOpenStudio,
  savedRevisionSets,
  onToggleSavedRevisionSet,
  finishedVisualCardIds,
}) => {
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<
    'ALL' | 'in_progress' | 'opened' | 'completed' | 'not_started'
  >('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [editingDateId, setEditingDateId] = useState<string | null>(null);
  const [dateDraft, setDateDraft] = useState<string>(formatIsoDateLocal());

  const savedSetIdSet = useMemo(
    () => new Set(savedRevisionSets.map((s) => s.id)),
    [savedRevisionSets]
  );
  const finishedVisualSet = useMemo(
    () => new Set(finishedVisualCardIds),
    [finishedVisualCardIds]
  );

  const statusById = useMemo(() => {
    const map = new Map<string, ChapterRevisionStatus>();
    for (const s of statuses) map.set(s.chapter.id, s);
    return map;
  }, [statuses]);

  const handleDownloadIcs = (item: ChapterRevisionStatus) => {
    const reminderDate =
      item.nextReminderDate && item.status !== 'OVERDUE'
        ? item.nextReminderDate
        : formatIsoDateLocal();
    const ics = buildIcsReminderFile(item.chapter, reminderDate);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `revision-10d-${item.chapter.id}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderSetsOf30 = (chapter: StudyChapter) => {
    const isPrevBank =
      chapter.partId === 'english-grammar' ||
      chapter.partId === 'english-literature-bcs' ||
      chapter.partId === 'bangla-topic-wise' ||
      chapter.partId === 'english-idioms' ||
      chapter.partId === 'english-prepositions' ||
      chapter.partId === 'cliffs-toefl' ||
      chapter.partId === 'math-bcs-prev' ||
      chapter.partId === 'math-iba-recent' ||
      chapter.partId === 'gk-bcs-prev-bd' ||
      chapter.partId === 'gk-bcs-prev-intl' ||
      chapter.partId === 'gk-bcs-prediction-current' ||
      chapter.partId === 'bma-gk' ||
      chapter.partId === 'petrobangla-prev' ||
      chapter.partId === 'buet-nondept-prev' ||
      chapter.partId === 'mp3-international' ||
      chapter.partId === 'george-gk-old-bd' ||
      chapter.partId === 'agradoot-bangla-sahitya' ||
      chapter.partId === 'agradoot-bangla-byakoron';
    if (!isPrevBank || chapter.mcqs.length <= 30) return null;
    const setSize = 30;
    const setCount = Math.ceil(chapter.mcqs.length / setSize);
    return (
      <div className="mt-3 pl-7 flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium text-slate-400 mr-1">30-MCQ Sets:</span>
        {Array.from({ length: setCount }, (_, i) => {
          const startIdx = i * setSize;
          const endIdx = Math.min(startIdx + setSize, chapter.mcqs.length);
          const sliceIds = chapter.mcqs.slice(startIdx, endIdx).map((q) => q.id);
          const setNumStr = String(i + 1).padStart(2, '0');
          const setLabel = `Set ${setNumStr}`;
          const pKey = `${chapter.id}::set-${setNumStr}`;
          const setProg = progressMap[pKey];
          const count = setProg?.practiceCount ?? 0;
          const style = getCompletionStyle(setProg);
          const isSavedSet = savedSetIdSet.has(pKey);
          return (
            <div
              key={setLabel}
              className={`inline-flex items-stretch rounded-lg border overflow-hidden transition ${
                isSavedSet
                  ? 'border-indigo-400 bg-indigo-50/60'
                  : style.pillClass.split(' hover:')[0]
              }`}
            >
              <button
                onClick={() =>
                  onStartCustomMcqSet(
                    `${chapter.title} — ${setLabel} (Q${startIdx + 1}–${endIdx})`,
                    [chapter.id],
                    sliceIds,
                    pKey
                  )
                }
                className={`px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${style.pillClass} border-0 rounded-none`}
              >
                {setLabel} ({startIdx + 1}–{endIdx})
                {setProg?.inProgressMcq && setProg.inProgressMcq.answeredCount > 0
                  ? ` • ${setProg.inProgressMcq.answeredCount}/${setProg.inProgressMcq.totalCount}`
                  : count > 0
                  ? ` • ${count}×`
                  : ''}
              </button>
              <button
                type="button"
                title={isSavedSet ? 'Remove this set from Revision' : 'Add this set to Revision'}
                onClick={() =>
                  onToggleSavedRevisionSet({
                    id: pKey,
                    title: `${chapter.title} — ${setLabel} (Q${startIdx + 1}–${endIdx})`,
                    subject: chapter.subject,
                    chapterId: chapter.id,
                    onlyQuestionIds: sliceIds,
                  })
                }
                className={`inline-flex items-center justify-center border-l px-1.5 transition cursor-pointer ${
                  isSavedSet
                    ? 'border-indigo-300 bg-indigo-600 text-white hover:bg-indigo-700'
                    : 'border-slate-200 bg-white/80 text-slate-400 hover:bg-indigo-50 hover:text-indigo-700'
                }`}
              >
                {isSavedSet ? (
                  <BookmarkCheck className="h-3 w-3" />
                ) : (
                  <BookmarkPlus className="h-3 w-3" />
                )}
              </button>
            </div>
          );
        })}
      </div>
    );
  };

  // DEDICATED EXAM-BANK HUBS (Petrobangla Prev & BUET Based Non-Dept Prev — Subject-Wise View)
  const petroStatuses = useMemo(
    () => statuses.filter((s) => s.chapter.partId === 'petrobangla-prev'),
    [statuses]
  );
  const buetNonDeptStatuses = useMemo(
    () => statuses.filter((s) => s.chapter.partId === 'buet-nondept-prev'),
    [statuses]
  );

  if (!selectedSubject && activeHub) {
    const isBuet = activeHub === 'buet-nondept-prev';
    const hubStatuses = isBuet ? buetNonDeptStatuses : petroStatuses;
    const hubChapters = hubStatuses.map((s) => s.chapter);
    const hubTotalMcqs = hubChapters.reduce((sum, c) => sum + c.mcqs.length, 0);
    const subjOrder: SubjectId[] = ['bangla', 'english', 'math', 'gk', 'cse'];
    const orderedHub = subjOrder
      .map((sub) => hubStatuses.find((s) => s.chapter.subject === sub))
      .filter((s): s is ChapterRevisionStatus => Boolean(s));

    const hubBadge = isBuet
      ? 'BUET Non-Dept • 18+ Engineering Exams'
      : 'Eminent Publication • 34 Previous Exams';
    const hubTitle = isBuet
      ? 'BUET Based Non-Dept Prev — Subject-Wise MCQs'
      : 'Petrobangla Prev — Subject-Wise MCQs';
    const hubDesc = isBuet
      ? 'BADC, BAPEX, BIWTA, CPGCBL, DESCO, EGCB, ERLB, DPDC, BPDB, RAJUK, BREB & RNPL non-departmental questions grouped by subject.'
      : 'BAPEX, Titas, GTCL, PGCL, BGFCL, KGDCL, SGCL, BREB, DESCO & NESCO previous year questions grouped by subject.';

    return (
      <div className="space-y-6">
        <div className="space-y-3">
          <button
            onClick={() => onSelectHub(null)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Subjects
          </button>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800">
                {hubBadge}
              </span>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                {hubTitle}
              </h1>
              <p className="text-sm text-slate-500">{hubDesc}</p>
            </div>

            {hubChapters.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() =>
                    onOpenRevisionSheet(
                      `${isBuet ? 'BUET Based Non-Dept Prev' : 'Petrobangla Prev'} — All Subjects Revision (No MCQ)`,
                      'Direct Q&A and explanations across Bangla, English, Math, GK & ICT',
                      hubChapters
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5 text-teal-700" />
                  Revise All (No MCQ)
                </button>
                <button
                  onClick={() => onStartAllSubjectMcq('english', hubChapters)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  All {isBuet ? 'BUET Non-Dept' : 'Petrobangla'} MCQ ({hubTotalMcqs})
                </button>
              </div>
            )}
          </div>
        </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <CompletionLegend />
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {(
            [
              { id: 'ALL', label: 'All' },
              { id: 'in_progress', label: 'In Progress' },
              { id: 'opened', label: 'Opened' },
              { id: 'completed', label: 'Completed' },
              { id: 'not_started', label: 'New' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id)}
              className={`rounded-lg border px-2.5 py-1 font-medium transition cursor-pointer ${
                statusFilter === f.id
                  ? 'border-teal-600 bg-teal-50 text-teal-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
          {orderedHub.map((item, idx) => {
            const { chapter, progress, status, daysSincePractice } = item;
            const sMeta = SUBJECT_META[chapter.subject];
            const cStyle = getCompletionStyle(progress);
            return (
              <div key={chapter.id} className={`px-5 py-4 transition ${cStyle.rowClass}`}>
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xs font-mono text-slate-400 w-5">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className={`inline-flex rounded-md border px-2 py-0.5 text-[10px] font-semibold ${sMeta.badgeClass}`}>
                        {sMeta.label}
                      </span>
                      <button
                        onClick={() => onOpenChapterReader(chapter)}
                        className="text-sm font-semibold text-slate-900 hover:text-teal-700 text-left cursor-pointer"
                      >
                        {chapter.title}
                      </button>
                      {status === 'FRESH' && (
                        <span className="inline-flex items-center rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-700">
                          {daysSincePractice === 0 ? 'Practiced today' : `Fresh • ${daysSincePractice}d ago`}
                        </span>
                      )}
                    </div>
                    <p className="pl-7 text-xs text-slate-500">
                      {chapter.mcqs.length} MCQs • {chapter.flashcards.length} Cards
                      {progress && progress.bestMcqAccuracy > 0 ? ` • Best: ${progress.bestMcqAccuracy}%` : ''}
                    </p>
                  </div>

                  <div className="pl-7 lg:pl-0 flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => onOpenChapterReader(chapter)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-slate-500" />
                      Study
                    </button>
                    <button
                      onClick={() => onOpenRevisionSheet(chapter.title, chapter.subtitle, [chapter])}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Read All (No-MCQ)
                    </button>
                    <button
                      onClick={() => onStartChapterMcq(chapter)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-800 cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5" />
                      All MCQ ({chapter.mcqs.length})
                    </button>
                    {(() => {
                      const isSavedSet = savedSetIdSet.has(chapter.id);
                      return (
                        <button
                          type="button"
                          onClick={() =>
                            onToggleSavedRevisionSet({
                              id: chapter.id,
                              title: chapter.title,
                              subject: chapter.subject,
                              chapterId: chapter.id,
                            })
                          }
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                            isSavedSet
                              ? 'border-indigo-300 bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700'
                          }`}
                        >
                          {isSavedSet ? (
                            <BookmarkCheck className="h-3.5 w-3.5 text-indigo-600" />
                          ) : (
                            <BookmarkPlus className="h-3.5 w-3.5" />
                          )}
                          {isSavedSet ? 'In Revision' : '+ Revision'}
                        </button>
                      );
                    })()}
                  </div>
                </div>
                {renderSetsOf30(chapter)}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // LEVEL 1: CLEAN SUBJECT-FIRST OVERVIEW
  if (!selectedSubject) {
    const petroTotalMcqs = petroStatuses.reduce((sum, s) => sum + s.chapter.mcqs.length, 0);
    const buetTotalMcqs = buetNonDeptStatuses.reduce((sum, s) => sum + s.chapter.mcqs.length, 0);
    const totalBuiltSets = statuses.length;
    const totalAllMcqs = statuses.reduce((sum, s) => sum + s.chapter.mcqs.length, 0);
    const totalAllWritten = statuses.reduce((sum, s) => sum + s.chapter.written.length, 0);
    const totalAllCards = statuses.reduce((sum, s) => sum + s.chapter.flashcards.length, 0);
    const totalLearnedSets = statuses.filter((s) => s.status !== 'UNLEARNED').length;
    const overallPct = totalBuiltSets > 0 ? Math.round((totalLearnedSets / totalBuiltSets) * 100) : 0;

    const trackerSummary = (() => {
      let inProgress = 0;
      let opened = 0;
      let completed = 0;
      const inProgSessions: InProgressMcqSession[] = [];
      for (const prog of Object.values(progressMap)) {
        const cat = classifyProgress(prog);
        if (cat === 'in_progress' && prog.inProgressMcq) {
          inProgress++;
          inProgSessions.push(prog.inProgressMcq);
        } else if (cat === 'opened') {
          opened++;
        } else if (cat === 'completed' || cat === 'mastered') {
          completed++;
        }
      }
      inProgSessions.sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
      return { inProgress, opened, completed, topSession: inProgSessions[0] ?? null };
    })();

    return (
      <div className="space-y-6">
        {/* Refined Eye-Pleasing Study Hero Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-500 via-sky-500 to-indigo-500" />
          <HomeHeroBackdropSvg />

          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200/80 bg-teal-50 px-3 py-1 text-[11px] font-semibold text-teal-800">
                <BookMarked className="h-3.5 w-3.5" />
                Bangladesh Govt &amp; Bank Prep
              </span>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Study Index &amp; Question Bank
              </h1>
              <p className="text-sm leading-relaxed text-slate-600">
                Pick a subject and section to study structured notes, practice shuffled MCQs, save hard sets to your revision queue, and track every 10-day review.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 tabular-nums">
                  <strong className="text-slate-900">{totalBuiltSets.toLocaleString()}</strong> Sets
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 tabular-nums">
                  <strong className="text-slate-900">{totalAllMcqs.toLocaleString()}</strong> MCQs
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 tabular-nums">
                  <strong className="text-slate-900">{totalAllWritten.toLocaleString()}</strong> Written
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 tabular-nums">
                  <strong className="text-slate-900">{totalAllCards.toLocaleString()}</strong> Cards
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 lg:flex-col lg:items-end lg:gap-3">
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-2.5">
                <ProgressRingSvg pct={overallPct} size={64} strokeWidth={6} label="Done" />
                <div className="text-xs leading-snug">
                  <p className="font-semibold text-slate-900 tabular-nums">
                    {totalLearnedSets} / {totalBuiltSets} sets
                  </p>
                  <p className="text-slate-500">practiced so far</p>
                </div>
              </div>

              <button
                onClick={onOpenTracker}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-2xs transition hover:border-teal-300 hover:text-teal-800 cursor-pointer"
              >
                <Activity className="h-3.5 w-3.5 text-teal-600" />
                <span className="tabular-nums">
                  <strong>{trackerSummary.inProgress}</strong> In Progress •{' '}
                  <strong>{trackerSummary.opened}</strong> Opened •{' '}
                  <strong>{trackerSummary.completed}</strong> Done
                </span>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              </button>
            </div>
          </div>
        </section>

        {trackerSummary.topSession && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3">
            <div className="flex items-center gap-2.5 text-sm text-amber-950 min-w-0">
              <Clock className="h-4 w-4 text-amber-600 shrink-0" />
              <span className="truncate">
                <strong>In Progress:</strong> {trackerSummary.topSession.title}{' '}
                <span className="text-xs font-semibold text-amber-800 tabular-nums">
                  ({trackerSummary.topSession.answeredCount}/{trackerSummary.topSession.totalCount})
                </span>
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => onResumeInProgress(trackerSummary.topSession!)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
              >
                <Play className="h-3 w-3" />
                Resume
              </button>
              <button
                onClick={onOpenTracker}
                className="text-xs font-medium text-amber-800 hover:text-amber-950 cursor-pointer"
              >
                All Activity
              </button>
            </div>
          </div>
        )}

        {overdueTotalCount > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3">
            <div className="flex items-center gap-2.5 text-sm text-amber-900">
              <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
              <span>
                <strong>{overdueTotalCount}</strong>{' '}
                {overdueTotalCount === 1 ? 'item is' : 'items are'} past your{' '}
                {reminderThresholdDays}-day revision window.
              </span>
            </div>
            <button
              onClick={onOpenRevisionQueue}
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 hover:text-amber-950 cursor-pointer"
            >
              Open Revision Queue
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SUBJECT_ORDER.map((subj) => {
            const meta = SUBJECT_META[subj];
            const vTheme = SUBJECT_VISUAL_THEME[subj];
            const parts = SYLLABUS[subj];
            const totalSlots = parts.reduce((acc, p) => acc + p.chapters.length, 0);
            const subjectStatuses = statuses.filter((s) => s.chapter.subject === subj);
            const builtCount = subjectStatuses.length;
            const learnedCount = subjectStatuses.filter((s) => s.status !== 'UNLEARNED').length;
            const overdueCount = subjectStatuses.filter((s) => s.status === 'OVERDUE').length;
            const mcqCount = subjectStatuses.reduce((a, s) => a + s.chapter.mcqs.length, 0);
            const pct = totalSlots > 0 ? Math.round((learnedCount / totalSlots) * 100) : 0;
            const visibleParts = parts.slice(0, 4);
            const hiddenCount = parts.length - visibleParts.length;

            return (
              <button
                key={subj}
                onClick={() => {
                  setSelectedGroup('ALL');
                  setStatusFilter('ALL');
                  setSearchQuery('');
                  onSelectSubject(subj);
                }}
                className={`group relative overflow-hidden flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${vTheme.borderHoverClass}`}
              >
                <div className={`h-1 w-full ${vTheme.stripClass}`} />

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <SubjectEmblemSvg kind={subj} />
                        <div className="min-w-0">
                          <h2
                            className={`font-display text-lg font-bold text-slate-900 leading-tight transition-colors ${vTheme.accentTextClass}`}
                          >
                            {meta.label}
                          </h2>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {meta.banglaLabel}
                          </p>
                        </div>
                      </div>

                      {overdueCount > 0 ? (
                        <span className="shrink-0 inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 tabular-nums">
                          {overdueCount} due
                        </span>
                      ) : (
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-teal-600" />
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {visibleParts.map((p) => (
                        <span
                          key={p.id}
                          className="max-w-full truncate rounded-md border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                        >
                          {p.label}
                        </span>
                      ))}
                      {hiddenCount > 0 && (
                        <span className="rounded-md border border-slate-200/80 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                          +{hiddenCount} more
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 space-y-2 border-t border-slate-100 pt-3.5">
                    <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                      <span>
                        <strong className="text-slate-800">{builtCount}</strong>/{totalSlots} sets •{' '}
                        <span className={`inline-flex rounded-md border px-1.5 py-0 text-[10px] font-semibold ${meta.badgeClass}`}>
                          {parts.length} sec
                        </span>
                      </span>
                      <span>
                        {learnedCount} done • <strong className="text-slate-800">{mcqCount.toLocaleString()}</strong> MCQs
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${vTheme.barClass}`}
                        style={{ width: `${Math.max(pct, builtCount > 0 && learnedCount === 0 ? 4 : pct)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}

          {petroStatuses.length > 0 && (
            <button
              onClick={() => onSelectHub('petrobangla-prev')}
              className="group relative overflow-hidden flex flex-col justify-between rounded-2xl border border-teal-200/90 bg-gradient-to-br from-teal-50/60 via-white to-white text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-400 hover:shadow-md cursor-pointer"
            >
              <div className={`h-1 w-full ${SUBJECT_VISUAL_THEME.petrobangla.stripClass}`} />
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <SubjectEmblemSvg kind="petrobangla" />
                      <div className="min-w-0">
                        <h2 className="font-display text-lg font-bold text-slate-900 leading-tight group-hover:text-teal-700">
                          Petrobangla Prev
                        </h2>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          পেট্রোবাংলা ও বিদ্যুৎ-জ্বালানি বিগত প্রশ্ন
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-teal-400 transition group-hover:translate-x-0.5 group-hover:text-teal-700" />
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {['Bangla', 'English', 'Math', 'GK', 'ICT'].map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-teal-200/70 bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-800"
                      >
                        {tag}
                      </span>
                    ))}
                    <span className="rounded-md border border-slate-200/80 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      BAPEX • Titas • PGCL
                    </span>
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-teal-100 pt-3.5 text-xs text-slate-600 tabular-nums">
                  <span>
                    <strong className="text-slate-900">{petroStatuses.length}</strong> subjects ready
                  </span>
                  <span className="font-semibold text-teal-700">
                    {petroTotalMcqs.toLocaleString()} MCQs
                  </span>
                </div>
              </div>
            </button>
          )}

          {buetNonDeptStatuses.length > 0 && (
            <button
              onClick={() => onSelectHub('buet-nondept-prev')}
              className="group relative overflow-hidden flex flex-col justify-between rounded-2xl border border-indigo-200/90 bg-gradient-to-br from-indigo-50/60 via-white to-white text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md cursor-pointer"
            >
              <div className={`h-1 w-full ${SUBJECT_VISUAL_THEME.buet.stripClass}`} />
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <SubjectEmblemSvg kind="buet" />
                      <div className="min-w-0">
                        <h2 className="font-display text-lg font-bold text-slate-900 leading-tight group-hover:text-indigo-700">
                          BUET Non-Dept Prev
                        </h2>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          বুয়েট ভিত্তিক নন-ডিপার্টমেন্ট বিগত প্রশ্ন
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-indigo-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-700" />
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {['Bangla', 'English', 'Math', 'GK', 'ICT'].map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-indigo-200/70 bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-800"
                      >
                        {tag}
                      </span>
                    ))}
                    <span className="rounded-md border border-slate-200/80 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      BPDB • DESCO • EGCB
                    </span>
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-indigo-100 pt-3.5 text-xs text-slate-600 tabular-nums">
                  <span>
                    <strong className="text-slate-900">{buetNonDeptStatuses.length}</strong> subjects ready
                  </span>
                  <span className="font-semibold text-indigo-700">
                    {buetTotalMcqs.toLocaleString()} MCQs
                  </span>
                </div>
              </div>
            </button>
          )}
        </div>
      </div>
    );
  }

  const meta = SUBJECT_META[selectedSubject];
  const parts = SYLLABUS[selectedSubject];
  const subjectBuiltChapters = statuses
    .filter((s) => s.chapter.subject === selectedSubject)
    .map((s) => s.chapter);
  const subjectTotalMcqs = subjectBuiltChapters.reduce((sum, c) => sum + c.mcqs.length, 0);

  const activePart = selectedPartId ? parts.find((p) => p.id === selectedPartId) ?? null : null;

  // LEVEL 2: INSIDE A SUBJECT — CLEAN CLICKABLE BOOK / SECTION CARDS
  if (!activePart) {
    const subjVTheme = SUBJECT_VISUAL_THEME[selectedSubject];

    return (
      <div className="space-y-6">
        <button
          onClick={() => onSelectSubject(null)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Subjects
        </button>

        {/* Subject Hero Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
          <div className={`absolute inset-x-0 top-0 h-1 ${subjVTheme.stripClass}`} />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <SubjectEmblemSvg kind={selectedSubject} sizeClass="h-12 w-12" />
              <div className="min-w-0">
                <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 leading-tight">
                  {meta.label}
                </h1>
                <p className="mt-0.5 text-xs text-slate-500">
                  {meta.banglaLabel} •{' '}
                  <span className="tabular-nums">
                    {parts.length} {parts.length === 1 ? 'Section' : 'Sections'} •{' '}
                    {subjectBuiltChapters.length} Sets • {subjectTotalMcqs.toLocaleString()} MCQs
                  </span>
                </p>
              </div>
            </div>

            {subjectBuiltChapters.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() =>
                    onOpenRevisionSheet(
                      `${meta.label} — All Sections Revision (No MCQ)`,
                      'Direct Q&A and core rules across all sections together',
                      subjectBuiltChapters
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5 text-teal-700" />
                  Revise All (No MCQ)
                </button>
                <button
                  onClick={() => onStartAllSubjectMcq(selectedSubject, subjectBuiltChapters)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-teal-800 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  All {meta.short} MCQ ({subjectTotalMcqs.toLocaleString()})
                </button>
              </div>
            )}
          </div>
        </section>

        {subjectBuiltChapters.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-800">No chapters in {meta.label} yet</p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Send your {meta.label} notes, book PDF, or photo in chat whenever you study a chapter — I will extract the questions and organize them here cleanly.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {parts.map((part) => {
              const partBuilt = part.chapters
                .map((c) => statusById.get(c.id))
                .filter((s): s is ChapterRevisionStatus => Boolean(s));
              const partChapters = partBuilt.map((s) => s.chapter);
              const partMcqs = partChapters.reduce((sum, c) => sum + c.mcqs.length, 0);
              const partWritten = partChapters.reduce((sum, c) => sum + c.written.length, 0);
              const partCards = partChapters.reduce((sum, c) => sum + c.flashcards.length, 0);
              const learnedInPart = partBuilt.filter((s) => s.status !== 'UNLEARNED').length;
              const partPct =
                partChapters.length > 0
                  ? Math.round((learnedInPart / partChapters.length) * 100)
                  : 0;
              const isSliced30 =
                (part.id === 'petrobangla-prev' || part.id === 'buet-nondept-prev') &&
                partChapters.length === 1 &&
                partMcqs > 30;
              const displaySetCount = isSliced30 ? Math.ceil(partMcqs / 30) : partChapters.length;
              const overdueCount = partBuilt.filter((s) => s.status === 'OVERDUE').length;
              const groups = Array.from(
                new Set(part.chapters.map((c) => c.group).filter(Boolean) as string[])
              );
              const partHero = partChapters.find((c) => c.heroImageUrl)?.heroImageUrl;

              const highlightBadge =
                part.id === 'math-bcs-vs-iba-guide'
                  ? { label: 'Analysis Guide', cls: 'bg-violet-50 text-violet-800 border-violet-200' }
                  : part.id === 'bangla-class9-book'
                  ? { label: 'Easy Reader', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' }
                  : partMcqs === 0 && partWritten > 0
                  ? { label: 'Solved Bank', cls: 'bg-teal-50 text-teal-800 border-teal-200' }
                  : part.id.includes('prediction') ||
                    part.id.includes('bcs-prev') ||
                    part.id === 'bma-gk' ||
                    part.id === 'petrobangla-prev'
                  ? { label: '2025–26 Updated', cls: 'bg-amber-50 text-amber-800 border-amber-200' }
                  : null;

              return (
                <div
                  key={part.id}
                  onClick={() => {
                    onSelectPartId(part.id);
                    setSelectedGroup('ALL');
                    setStatusFilter('ALL');
                    setSearchQuery('');
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectPartId(part.id);
                      setSelectedGroup('ALL');
                      setStatusFilter('ALL');
                      setSearchQuery('');
                    }
                  }}
                  className={`group overflow-hidden flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${subjVTheme.borderHoverClass}`}
                >
                  {partHero ? (
                    <div className="relative h-28 w-full overflow-hidden bg-slate-100 border-b border-slate-100">
                      <img
                        src={`${import.meta.env.BASE_URL}${partHero.replace(/^\/+/, '')}`}
                        alt={part.label}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <div className={`h-1 w-full opacity-80 ${subjVTheme.stripClass}`} />
                  )}

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <SectionEmblemSvg partId={part.id} subject={selectedSubject} />
                          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                            <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 tabular-nums">
                              {partMcqs === 0 && partWritten > 0
                                ? `${displaySetCount} Ch • ${partWritten.toLocaleString()} Qs`
                                : `${displaySetCount} ${displaySetCount === 1 ? 'Set' : 'Sets'} • ${partMcqs.toLocaleString()} MCQs`}
                            </span>
                            {highlightBadge && (
                              <span
                                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${highlightBadge.cls}`}
                              >
                                {highlightBadge.label}
                              </span>
                            )}
                          </div>
                        </div>
                        {overdueCount > 0 ? (
                          <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 tabular-nums">
                            {overdueCount} due
                          </span>
                        ) : (
                          <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-teal-600" />
                        )}
                      </div>

                      <h2
                        className={`font-display mt-3.5 text-[17px] font-bold leading-snug text-slate-900 transition-colors ${subjVTheme.accentTextClass}`}
                      >
                        {part.label}
                      </h2>
                      {part.description && (
                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                          {part.description}
                        </p>
                      )}

                      {groups.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {groups.slice(0, 4).map((g) => (
                            <span
                              key={g}
                              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                            >
                              {g}
                            </span>
                          ))}
                          {groups.length > 4 && (
                            <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                              +{groups.length - 4}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 space-y-3" onClick={(e) => e.stopPropagation()}>
                      {partChapters.length > 0 && (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                            <span>
                              {learnedInPart}/{partChapters.length} practiced
                            </span>
                            <span>{partPct}%</span>
                          </div>
                          <div className="h-1 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${subjVTheme.barClass}`}
                              style={{ width: `${partPct}%` }}
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                        <span className="text-[11px] text-slate-500 tabular-nums">
                          {partCards > 0
                            ? `${partCards} flashcards`
                            : partWritten > 0
                            ? `${partWritten} written`
                            : 'Click to open sets'}
                        </span>
                        {partChapters.length > 0 && (
                          <div className="flex items-center gap-1.5">
                            {partMcqs === 0 && partWritten > 0 ? (
                              <button
                                onClick={() => {
                                  onSelectPartId(part.id);
                                  setSelectedGroup('ALL');
                                  setStatusFilter('ALL');
                                  setSearchQuery('');
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1 text-[11px] font-semibold text-white hover:bg-teal-800 cursor-pointer"
                              >
                                Open Solved Bank
                                <ArrowRight className="h-3 w-3" />
                              </button>
                            ) : (
                              <>
                                <button
                                  onClick={() =>
                                    onOpenRevisionSheet(
                                      `${part.label} — Revision (No MCQ)`,
                                      part.description ?? 'Core notes and direct Q&A',
                                      partChapters
                                    )
                                  }
                                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  Revise
                                </button>
                                <button
                                  onClick={() => onStartAllSubjectMcq(selectedSubject, partChapters)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-teal-800 cursor-pointer tabular-nums"
                                >
                                  <Play className="h-3 w-3" />
                                  MCQ ({partMcqs.toLocaleString()})
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // LEVEL 3: INSIDE A BOOK / SECTION (e.g. English > Cliffs TOEFL)
  const pdfShortName = (path: string) =>
    (path.split('/').pop() ?? path).replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').slice(0, 28);

  const partGroups = Array.from(
    new Set(activePart.chapters.map((c) => c.group ?? activePart.label))
  );

  const partBuiltChapters = activePart.chapters
    .map((c) => statusById.get(c.id)?.chapter)
    .filter((c): c is StudyChapter => Boolean(c));
  const partTotalMcqs = partBuiltChapters.reduce((sum, c) => sum + c.mcqs.length, 0);
  const partTotalWritten = partBuiltChapters.reduce((sum, c) => sum + c.written.length, 0);

  const q = searchQuery.trim().toLowerCase();
  const visibleGroups =
    selectedGroup === 'ALL' ? partGroups : partGroups.filter((g) => g === selectedGroup);

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Section Header */}
      <div className="space-y-3">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <button
            onClick={() => onSelectSubject(null)}
            className="hover:text-slate-900 cursor-pointer"
          >
            All Subjects
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
          <button
            onClick={() => {
              onSelectPartId(null);
              setSelectedGroup('ALL');
              setStatusFilter('ALL');
              setSearchQuery('');
            }}
            className="hover:text-slate-900 cursor-pointer"
          >
            {meta.label}
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
          <span className="text-slate-900 font-semibold">{activePart.label}</span>
        </div>

        {(() => {
          const activeHero = partBuiltChapters.find((c) => c.heroImageUrl)?.heroImageUrl;
          if (!activeHero) return null;
          return (
            <div className="relative h-36 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 sm:h-44 shadow-2xs">
              <img
                src={`${import.meta.env.BASE_URL}${activeHero.replace(/^\/+/, '')}`}
                alt={activePart.label}
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/55 via-slate-900/10 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex flex-wrap items-end justify-between gap-2 text-white">
                <p className="text-xs font-semibold drop-shadow-sm">
                  Visual Study Deck — click any set&rsquo;s green <span className="underline">Visual Study</span> button to see illustrated cards &amp; daily checkpoints
                </p>
              </div>
            </div>
          );
        })()}

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <SectionEmblemSvg partId={activePart.id} subject={selectedSubject} sizeClass="h-11 w-11" />
            <div className="min-w-0">
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 leading-tight">
                {activePart.label}
              </h1>
              {activePart.description && (
                <p className="text-sm text-slate-500 mt-0.5 leading-relaxed">{activePart.description}</p>
              )}
            </div>
          </div>

          {partBuiltChapters.length > 0 && partTotalMcqs > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() =>
                  onOpenRevisionSheet(
                    `${activePart.label} — Complete Revision (No MCQ)`,
                    activePart.description ?? 'Core notes and direct Q&A',
                    partBuiltChapters
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5 text-teal-700" />
                Revise All (No MCQ)
              </button>
              <button
                onClick={() => onStartAllSubjectMcq(selectedSubject, partBuiltChapters)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                All {activePart.label} MCQ ({partTotalMcqs})
              </button>
            </div>
          )}
          {partBuiltChapters.length > 0 && partTotalMcqs === 0 && partTotalWritten > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-teal-50 border border-teal-200 px-3 py-1.5 text-xs font-semibold text-teal-800">
                {partBuiltChapters.length} Chapters • {partTotalWritten.toLocaleString()} Solved Q&amp;As
              </span>
            </div>
          )}
        </div>

        {/* Sub-group Tabs + Search (when section has multiple groups like Notes vs Practice Tests) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {partGroups.length > 1 ? (
            <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1">
              <button
                onClick={() => setSelectedGroup('ALL')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  selectedGroup === 'ALL'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({activePart.chapters.length})
              </button>
              {partGroups.map((g) => {
                const count = activePart.chapters.filter((c) => (c.group ?? activePart.label) === g).length;
                return (
                  <button
                    key={g}
                    onClick={() => setSelectedGroup(g)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                      selectedGroup === g
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {g} ({count})
                  </button>
                );
              })}
            </div>
          ) : (
            <div />
          )}

          {activePart.chapters.length > 3 && (
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chapter or topic..."
                className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none"
              />
            </div>
          )}
        </div>
      </div>

      {activePart.id === 'math-bcs-vs-iba-guide' ? (
        <MathAnalysisPanel
          guideChapter={partBuiltChapters[0]}
          allChapters={statuses.map((s) => s.chapter)}
          onStartChapterMcq={onStartChapterMcq}
          onOpenChapterReader={onOpenChapterReader}
        />
      ) : (
        <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CompletionLegend />
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {(
            [
              { id: 'ALL', label: 'All' },
              { id: 'in_progress', label: 'In Progress' },
              { id: 'opened', label: 'Opened' },
              { id: 'completed', label: 'Completed' },
              { id: 'not_started', label: 'New' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id)}
              className={`rounded-lg border px-2.5 py-1 font-medium transition cursor-pointer ${
                statusFilter === f.id
                  ? 'border-teal-600 bg-teal-50 text-teal-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive CSE Exam Intelligence Dashboard */}
      {activePart.id === 'cse-master-bank' && partBuiltChapters.length > 0 && (
        <CseAnalysisPanel
          chapters={partBuiltChapters}
          onOpenChapterWritten={onStartChapterWritten}
          onOpenChapterReader={onOpenChapterReader}
        />
      )}

      {/* Interactive BCS Bangladesh Affairs Analysis, Outdated Watchlist & Next-BCS Predictions */}
      {activePart.id === 'gk-bcs-prev-bd' && (
        <BcsBdAnalysisPanel
          onStartUpdatedMcqs={() => {
            const upd = partBuiltChapters.find((c) => c.id === 'gk-bcs-bd-updated-2026');
            if (upd) onStartChapterMcq(upd);
          }}
        />
      )}

      {/* Interactive BCS International Affairs Analysis, Outdated Watchlist & Next-BCS Predictions */}
      {activePart.id === 'gk-bcs-prev-intl' && (
        <BcsIntlAnalysisPanel
          onStartUpdatedMcqs={() => {
            const upd = partBuiltChapters.find((c) => c.id === 'gk-bcs-intl-updated-2026');
            if (upd) onStartChapterMcq(upd);
          }}
          onOpenPredictions={() => onSelectPartId('gk-bcs-prediction-current')}
        />
      )}

      {/* Interactive English Literature Analysis, Top Authors & Next-BCS Predictions */}
      {activePart.id === 'english-literature-bcs' && (
        <EngLitAnalysisPanel
          onStartPredictedMcqs={() => {
            const pred = partBuiltChapters.find((c) => c.id === 'english-lit-predicted-2026');
            if (pred) onStartChapterMcq(pred);
          }}
        />
      )}

      {/* Grouped Chapter List */}
      {(activePart.id === 'petrobangla-prev' || activePart.id === 'buet-nondept-prev') &&
      partBuiltChapters.length === 1 &&
      partBuiltChapters[0].mcqs.length > 30 ? (
        (() => {
          const ch = partBuiltChapters[0];
          const setSize = 30;
          const setCount = Math.ceil(ch.mcqs.length / setSize);
          return (
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-sm font-semibold text-slate-800">
                    Practice Sets (30 MCQs per Set)
                  </h2>
                  <span className="text-xs text-slate-400">
                    {setCount} sets • {ch.mcqs.length} MCQs total
                  </span>
                </div>
                <button
                  onClick={() => onOpenChapterReader(ch)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <BookOpen className="h-3 w-3 text-slate-500" />
                  Study Overview &amp; Flashcards ({ch.flashcards.length})
                </button>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
                {Array.from({ length: setCount }, (_, i) => {
                  const startIdx = i * setSize;
                  const endIdx = Math.min(startIdx + setSize, ch.mcqs.length);
                  const sliceMcqs = ch.mcqs.slice(startIdx, endIdx);
                  const sliceIds = sliceMcqs.map((m) => m.id);
                  const setNumStr = String(i + 1).padStart(2, '0');
                  const setLabel = `Set ${setNumStr}`;
                  const pKey = `${ch.id}::set-${setNumStr}`;
                  const setProg = progressMap[pKey];
                  const cStyle = getCompletionStyle(setProg);
                  const setCat = classifyProgress(setProg);
                  if (statusFilter !== 'ALL') {
                    if (statusFilter === 'completed' && setCat !== 'completed' && setCat !== 'mastered') return null;
                    if (statusFilter !== 'completed' && setCat !== statusFilter) return null;
                  }
                  const virtualSliceChapter: StudyChapter = {
                    ...ch,
                    title: `${ch.title} — ${setLabel} (Q${startIdx + 1}–${endIdx})`,
                    mcqs: sliceMcqs,
                  };
                  return (
                    <div
                      key={setLabel}
                      className={`flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between transition ${cStyle.rowClass}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-xs font-mono text-slate-400 w-5">
                          {setNumStr}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-slate-900">
                              {setLabel} (Questions {startIdx + 1}–{endIdx})
                            </p>
                            {cStyle.badgeText && (
                              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${cStyle.badgeClass}`}>
                                {cStyle.badgeText}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">
                            {sliceMcqs.length} MCQs • {activePart.label}
                            {setProg && setProg.bestMcqAccuracy > 0 ? ` • Best: ${setProg.bestMcqAccuracy}%` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="pl-8 sm:pl-0 flex items-center gap-2 shrink-0">
                        <button
                          onClick={() =>
                            onOpenRevisionSheet(
                              `${activePart.label} — ${setLabel} (Q${startIdx + 1}–${endIdx})`,
                              'Direct Q&A and explanations (No MCQ)',
                              [virtualSliceChapter]
                            )
                          }
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          Read (No-MCQ)
                        </button>
                        <button
                          onClick={() =>
                            onStartCustomMcqSet(
                              `${ch.title} — ${setLabel} (Q${startIdx + 1}–${endIdx})`,
                              [ch.id],
                              sliceIds,
                              pKey
                            )
                          }
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-white cursor-pointer ${
                            cStyle.isInProgress
                              ? 'bg-amber-600 hover:bg-amber-700'
                              : 'bg-teal-700 hover:bg-teal-800'
                          }`}
                        >
                          <Play className="h-3.5 w-3.5" />
                          {cStyle.isInProgress ? 'Resume' : `MCQ (${sliceMcqs.length})`}
                        </button>
                        {(() => {
                          const isSavedSet = savedSetIdSet.has(pKey);
                          return (
                            <button
                              type="button"
                              onClick={() =>
                                onToggleSavedRevisionSet({
                                  id: pKey,
                                  title: `${ch.title} — ${setLabel} (Q${startIdx + 1}–${endIdx})`,
                                  subject: ch.subject,
                                  chapterId: ch.id,
                                  onlyQuestionIds: sliceIds,
                                })
                              }
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                                isSavedSet
                                  ? 'border-indigo-300 bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
                                  : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700'
                              }`}
                            >
                              {isSavedSet ? (
                                <BookmarkCheck className="h-3.5 w-3.5 text-indigo-600" />
                              ) : (
                                <BookmarkPlus className="h-3.5 w-3.5" />
                              )}
                              {isSavedSet ? 'In Revision' : '+ Revision'}
                            </button>
                          );
                        })()}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })()
      ) : (
      <div className="space-y-8">
        {visibleGroups.map((groupLabel) => {
          const groupSlots = activePart.chapters.filter(
            (c) => (c.group ?? activePart.label) === groupLabel
          );
          const filteredSlots = groupSlots.filter((c) => {
            if (
              q &&
              !c.title.toLowerCase().includes(q) &&
              !c.topics.some((t) => t.toLowerCase().includes(q))
            ) {
              return false;
            }
            if (statusFilter !== 'ALL') {
              const cat = classifyProgress(progressMap[c.id]);
              if (statusFilter === 'completed') {
                return cat === 'completed' || cat === 'mastered';
              }
              return cat === statusFilter;
            }
            return true;
          });
          if (filteredSlots.length === 0) return null;

          const groupBuiltChapters = filteredSlots
            .map((c) => statusById.get(c.id)?.chapter)
            .filter((c): c is StudyChapter => Boolean(c));
          const groupMcqTotal = groupBuiltChapters.reduce((sum, c) => sum + c.mcqs.length, 0);
          const groupWrittenTotal = groupBuiltChapters.reduce((sum, c) => sum + c.written.length, 0);

          return (
            <section key={groupLabel} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-sm font-semibold text-slate-800">{groupLabel}</h2>
                  <span className="text-xs text-slate-400">
                    {filteredSlots.length} {filteredSlots.length === 1 ? 'set' : 'sets'} •{' '}
                    {groupMcqTotal === 0 && groupWrittenTotal > 0
                      ? `${groupWrittenTotal.toLocaleString()} Solved Qs`
                      : `${groupMcqTotal} MCQs`}
                  </span>
                </div>
                {groupBuiltChapters.length > 1 && partGroups.length > 1 && groupMcqTotal > 0 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() =>
                        onOpenRevisionSheet(
                          `${activePart.label} — ${groupLabel} (No MCQ)`,
                          'Direct Q&A and must-memorize rules for this group',
                          groupBuiltChapters
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <BookOpen className="h-3 w-3 text-teal-700" />
                      Revise Group
                    </button>
                    <button
                      onClick={() => onStartAllSubjectMcq(selectedSubject, groupBuiltChapters)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-slate-800 cursor-pointer"
                    >
                      <Play className="h-3 w-3" />
                      Group MCQ ({groupMcqTotal})
                    </button>
                  </div>
                )}
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
                {filteredSlots.map((slot, idx) => {
                  const item = statusById.get(slot.id);

                  if (!item) {
                    return (
                      <div
                        key={slot.id}
                        className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between bg-slate-50/40"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2.5">
                            <span className="text-xs font-mono text-slate-400 w-5">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="text-sm font-medium text-slate-600">{slot.title}</span>
                          </div>
                          <p className="pl-7 text-xs text-slate-400 truncate">
                            {slot.topics.join(' • ')}
                          </p>
                        </div>
                        <button
                          onClick={onOpenStudio}
                          className="rounded-lg border border-dashed border-slate-300 px-3 py-1 text-xs font-medium text-slate-600 hover:border-teal-400 hover:text-teal-700 cursor-pointer"
                        >
                          + Add Quiz
                        </button>
                      </div>
                    );
                  }

                  const { chapter, progress, status, daysSincePractice } = item;
                  const cStyle = getCompletionStyle(progress);

                  return (
                    <div key={chapter.id} className={`px-5 py-4 transition ${cStyle.rowClass}`}>
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0 flex items-start gap-3">
                          {chapter.heroImageUrl && (
                            <button
                              type="button"
                              onClick={() => onOpenChapterReader(chapter)}
                              className="hidden sm:block h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 cursor-pointer hover:ring-2 hover:ring-emerald-400 transition"
                              title="Open visual cards"
                            >
                              <img
                                src={`${import.meta.env.BASE_URL}${chapter.heroImageUrl.replace(/^\/+/, '')}`}
                                alt={slot.title}
                                className="h-full w-full object-cover"
                                loading="lazy"
                              />
                            </button>
                          )}
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-xs font-mono text-slate-400 w-5">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <button
                              onClick={() => onOpenChapterReader(chapter)}
                              className="text-sm font-semibold text-slate-900 hover:text-teal-700 text-left cursor-pointer"
                            >
                              {slot.title}
                            </button>

                            {cStyle.badgeText && (
                              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${cStyle.badgeClass}`}>
                                {cStyle.badgeText}
                              </span>
                            )}
                            {chapter.visualCards && chapter.visualCards.length > 0 && (() => {
                              const totalV = chapter.visualCards.length;
                              const doneV = chapter.visualCards.reduce(
                                (acc, vc) => acc + (finishedVisualSet.has(vc.id) ? 1 : 0),
                                0
                              );
                              const badgeCls =
                                doneV === totalV
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : doneV > 0
                                  ? 'bg-indigo-50 text-indigo-800 border border-indigo-200'
                                  : 'bg-slate-100 text-slate-600 border border-slate-200';
                              return (
                                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${badgeCls}`}>
                                  {doneV > 0 ? `✓ ${doneV}/${totalV} finished` : `0/${totalV} words`}
                                </span>
                              );
                            })()}

                            {status === 'OVERDUE' && (
                              <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                                Revise ({daysSincePractice}d &gt; {reminderThresholdDays}d)
                              </span>
                            )}
                            {status === 'DUE_SOON' && (
                              <span className="inline-flex items-center rounded-full bg-yellow-50 border border-yellow-200 px-2 py-0.5 text-[11px] font-medium text-yellow-800">
                                Day {daysSincePractice}/10
                              </span>
                            )}
                            {status === 'FRESH' && (
                              <span className="inline-flex items-center rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-700">
                                {daysSincePractice === 0 ? 'Practiced today' : `Fresh • ${daysSincePractice}d ago`}
                              </span>
                            )}
                          </div>

                          <div className="pl-7 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                            <span>
                              {chapter.mcqs.length === 0 && chapter.written.length > 0
                                ? `${chapter.written.length} Solved Qs${chapter.flashcards.length > 0 ? ` • ${chapter.flashcards.length} Cards` : ''}`
                                : `${chapter.mcqs.length} MCQs${chapter.flashcards.length > 0 ? ` • ${chapter.flashcards.length} Cards` : ''}${chapter.written.length > 0 ? ` • ${chapter.written.length} Written` : ''}`}
                            </span>
                            {progress && progress.bestMcqAccuracy > 0 && (
                              <span className="text-slate-600 font-medium">
                                Best: {progress.bestMcqAccuracy}%
                              </span>
                            )}
                            {slot.resources.slice(0, 1).map((pdf) =>
                              IS_LOCAL_HOST ? (
                                <a
                                  key={pdf}
                                  href={resourceUrl(pdf)}
                                  target="_blank"
                                  rel="noreferrer"
                                  title={`Open local PDF: ${pdf}`}
                                  className="inline-flex items-center gap-1 text-teal-700 hover:underline"
                                >
                                  <FileText className="h-3 w-3" />
                                  {pdfShortName(pdf)}
                                  <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                                </a>
                              ) : (
                                <span
                                  key={pdf}
                                  title={`Source book: ${pdf} (PDF opens locally in dev server)`}
                                  className="inline-flex items-center gap-1 text-slate-400"
                                >
                                  <FileText className="h-3 w-3" />
                                  {pdfShortName(pdf)}
                                </span>
                              )
                            )}
                          </div>
                        </div>
                        </div>

                        <div className="pl-7 lg:pl-0 flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            onClick={() => onOpenChapterReader(chapter)}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                              chapter.visualCards && chapter.visualCards.length > 0
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-900 font-semibold hover:bg-emerald-100'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <BookOpen className={`h-3.5 w-3.5 ${chapter.visualCards && chapter.visualCards.length > 0 ? 'text-emerald-600' : 'text-slate-500'}`} />
                            {chapter.visualCards && chapter.visualCards.length > 0 ? 'Visual Study' : 'Study'}
                          </button>
                          {chapter.mcqs.length > 0 && (
                            <>
                              <button
                                onClick={() =>
                                  onOpenRevisionSheet(slot.title, chapter.subtitle, [chapter])
                                }
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                              >
                                No-MCQ
                              </button>
                              <button
                                onClick={() => onStartChapterMcq(chapter)}
                                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-white cursor-pointer ${
                                  cStyle.isInProgress
                                    ? 'bg-amber-600 hover:bg-amber-700'
                                    : 'bg-teal-700 hover:bg-teal-800'
                                }`}
                              >
                                <Play className="h-3.5 w-3.5" />
                                {cStyle.isInProgress ? 'Resume' : 'MCQ'}
                              </button>
                              {(() => {
                                const isSavedSet = savedSetIdSet.has(chapter.id);
                                return (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onToggleSavedRevisionSet({
                                        id: chapter.id,
                                        title: slot.title,
                                        subject: chapter.subject,
                                        chapterId: chapter.id,
                                      })
                                    }
                                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                                      isSavedSet
                                        ? 'border-indigo-300 bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
                                        : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700'
                                    }`}
                                  >
                                    {isSavedSet ? (
                                      <BookmarkCheck className="h-3.5 w-3.5 text-indigo-600" />
                                    ) : (
                                      <BookmarkPlus className="h-3.5 w-3.5" />
                                    )}
                                    {isSavedSet ? 'In Revision' : '+ Revision'}
                                  </button>
                                );
                              })()}
                            </>
                          )}
                          {chapter.written.length > 0 && (
                            <button
                              onClick={() => onStartChapterWritten(chapter)}
                              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                                chapter.mcqs.length === 0
                                  ? 'bg-teal-700 text-white hover:bg-teal-800'
                                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <PenLine className={`h-3.5 w-3.5 ${chapter.mcqs.length === 0 ? 'text-white' : 'text-slate-500'}`} />
                              {chapter.mcqs.length === 0 ? `Solved Q&A (${chapter.written.length})` : 'Written'}
                            </button>
                          )}
                          <button
                            title="Set learned/practiced date"
                            onClick={() => {
                              setDateDraft(progress?.lastPracticedAt ?? formatIsoDateLocal());
                              setEditingDateId(editingDateId === chapter.id ? null : chapter.id);
                            }}
                            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                          >
                            <Calendar className="h-3.5 w-3.5" />
                          </button>
                          {progress && (
                            <button
                              title="Download 10-day calendar reminder (.ics)"
                              onClick={() => handleDownloadIcs(item)}
                              className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-medium text-slate-500 hover:text-amber-700 cursor-pointer"
                            >
                              .ics
                            </button>
                          )}
                        </div>
                      </div>
                      {renderSetsOf30(chapter)}

                      {editingDateId === chapter.id && (
                        <div className="mt-3 ml-7 flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                          <span className="text-slate-600 font-medium">Last practiced date:</span>
                          <input
                            type="date"
                            value={dateDraft}
                            onChange={(e) => setDateDraft(e.target.value)}
                            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-slate-800"
                          />
                          <button
                            onClick={() => {
                              onMarkLearnedDate(chapter.id, dateDraft);
                              setEditingDateId(null);
                            }}
                            className="rounded-md bg-teal-700 px-2.5 py-1 font-medium text-white cursor-pointer"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingDateId(null)}
                            className="text-slate-500 hover:text-slate-800 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      )}
        </>
      )}
    </div>
  );
};
