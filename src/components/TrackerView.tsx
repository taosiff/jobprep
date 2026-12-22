import React, { useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  Play,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { SUBJECT_META } from '../data/jobBlueprints';
import { SUBJECT_ORDER } from '../data/syllabus';
import {
  ChapterProgress,
  InProgressMcqSession,
  StudyChapter,
  SubjectId,
} from '../types';

export type TrackerCategory = 'in_progress' | 'opened' | 'completed' | 'mastered';

export function classifyProgress(progress?: ChapterProgress): TrackerCategory | 'not_started' {
  if (!progress) return 'not_started';
  if (progress.inProgressMcq && progress.inProgressMcq.answeredCount > 0) {
    return 'in_progress';
  }
  if (progress.practiceCount >= 3) return 'mastered';
  if (progress.practiceCount >= 1) return 'completed';
  if (progress.firstOpenedAt || progress.lastOpenedAt || (progress.revisionReadCount ?? 0) > 0) {
    return 'opened';
  }
  return 'not_started';
}

interface TrackerViewProps {
  allChapters: StudyChapter[];
  progressMap: Record<string, ChapterProgress>;
  onResumeInProgress: (session: InProgressMcqSession) => void;
  onDiscardInProgress: (progressKey: string) => void;
  onOpenChapterReader: (chapter: StudyChapter) => void;
  onOpenRevisionSheet: (title: string, subtitle: string, chapters: StudyChapter[]) => void;
  onStartChapterMcq: (chapter: StudyChapter) => void;
  onStartCustomMcqSet: (
    title: string,
    chapterIds: string[],
    onlyQuestionIds: string[],
    progressKey?: string
  ) => void;
}

interface TrackedRow {
  key: string;
  chapter: StudyChapter;
  title: string;
  progress: ChapterProgress;
  category: TrackerCategory;
  sortTime: number;
  setSliceIds?: string[];
  isSetSlice: boolean;
}

function formatRelativeTime(iso?: string): string {
  if (!iso) return '';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  const diffMs = Date.now() - dt.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;
  return iso.slice(0, 10);
}

export const TrackerView: React.FC<TrackerViewProps> = ({
  allChapters,
  progressMap,
  onResumeInProgress,
  onDiscardInProgress,
  onOpenChapterReader,
  onOpenRevisionSheet,
  onStartChapterMcq,
  onStartCustomMcqSet,
}) => {
  const [filterTab, setFilterTab] = useState<'ALL' | TrackerCategory>('ALL');
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'ALL'>('ALL');

  const chapterById = useMemo(() => {
    const map = new Map<string, StudyChapter>();
    for (const c of allChapters) map.set(c.id, c);
    return map;
  }, [allChapters]);

  const trackedRows = useMemo<TrackedRow[]>(() => {
    const rows: TrackedRow[] = [];
    for (const [key, prog] of Object.entries(progressMap)) {
      const cat = classifyProgress(prog);
      if (cat === 'not_started') continue;

      const isSetSlice = key.includes('::set-');
      const baseChapterId = isSetSlice ? key.split('::set-')[0] : key;
      const chapter = chapterById.get(baseChapterId);
      if (!chapter) continue;

      let title = chapter.title;
      let setSliceIds: string[] | undefined;

      if (isSetSlice) {
        const setNum = Number(key.split('::set-')[1]);
        const startIdx = (setNum - 1) * 30;
        const endIdx = Math.min(startIdx + 30, chapter.mcqs.length);
        setSliceIds = chapter.mcqs.slice(startIdx, endIdx).map((q) => q.id);
        title =
          prog.inProgressMcq?.title ??
          `${chapter.title} — Set ${String(setNum).padStart(2, '0')} (Q${startIdx + 1}–${endIdx})`;
      }

      const rawTime =
        prog.inProgressMcq?.updatedAt ||
        prog.lastOpenedAt ||
        prog.lastMcqScore?.attemptedAt ||
        prog.lastPracticedAt ||
        prog.learnedAt ||
        '';
      const sortTime = rawTime ? new Date(rawTime).getTime() || 0 : 0;

      rows.push({
        key,
        chapter,
        title,
        progress: prog,
        category: cat,
        sortTime,
        setSliceIds,
        isSetSlice,
      });
    }
    return rows.sort((a, b) => b.sortTime - a.sortTime);
  }, [progressMap, chapterById]);

  const counts = useMemo(() => {
    let inProgress = 0;
    let opened = 0;
    let completed = 0;
    let mastered = 0;
    for (const r of trackedRows) {
      if (r.category === 'in_progress') inProgress++;
      else if (r.category === 'opened') opened++;
      else if (r.category === 'completed') completed++;
      else if (r.category === 'mastered') mastered++;
    }
    return {
      total: trackedRows.length,
      inProgress,
      opened,
      completed: completed + mastered,
      mastered,
    };
  }, [trackedRows]);

  const filteredRows = useMemo(() => {
    return trackedRows.filter((r) => {
      if (subjectFilter !== 'ALL' && r.chapter.subject !== subjectFilter) return false;
      if (filterTab === 'ALL') return true;
      if (filterTab === 'completed') {
        return r.category === 'completed' || r.category === 'mastered';
      }
      return r.category === filterTab;
    });
  }, [trackedRows, filterTab, subjectFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Progress Tracker
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Track every chapter and set you have opened, started in progress, completed, or mastered.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <button
          onClick={() => setFilterTab(filterTab === 'in_progress' ? 'ALL' : 'in_progress')}
          className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
            filterTab === 'in_progress'
              ? 'border-amber-400 bg-amber-50'
              : 'border-slate-200 bg-white hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between text-amber-700">
            <span className="text-xs font-medium">In Progress</span>
            <Clock className="h-4 w-4" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{counts.inProgress}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Unfinished quizzes</p>
        </button>

        <button
          onClick={() => setFilterTab(filterTab === 'opened' ? 'ALL' : 'opened')}
          className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
            filterTab === 'opened'
              ? 'border-slate-400 bg-slate-100/80'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-slate-600">
            <span className="text-xs font-medium">Opened</span>
            <Eye className="h-4 w-4" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{counts.opened}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Viewed / reading</p>
        </button>

        <button
          onClick={() => setFilterTab(filterTab === 'completed' ? 'ALL' : 'completed')}
          className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
            filterTab === 'completed'
              ? 'border-sky-400 bg-sky-50'
              : 'border-slate-200 bg-white hover:border-sky-300'
          }`}
        >
          <div className="flex items-center justify-between text-sky-700">
            <span className="text-xs font-medium">Completed</span>
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{counts.completed}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Submitted 1× or more</p>
        </button>

        <button
          onClick={() => setFilterTab(filterTab === 'mastered' ? 'ALL' : 'mastered')}
          className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
            filterTab === 'mastered'
              ? 'border-emerald-400 bg-emerald-50'
              : 'border-slate-200 bg-white hover:border-emerald-300'
          }`}
        >
          <div className="flex items-center justify-between text-emerald-700">
            <span className="text-xs font-medium">Mastered (3×+)</span>
            <Trophy className="h-4 w-4" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{counts.mastered}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Completed 3+ times</p>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1">
          {(
            [
              { id: 'ALL', label: `All (${counts.total})` },
              { id: 'in_progress', label: `In Progress (${counts.inProgress})` },
              { id: 'opened', label: `Opened (${counts.opened})` },
              { id: 'completed', label: `Completed (${counts.completed})` },
              { id: 'mastered', label: `Mastered (${counts.mastered})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterTab(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                filterTab === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setSubjectFilter('ALL')}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer ${
              subjectFilter === 'ALL'
                ? 'border-teal-600 bg-teal-50 text-teal-800'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            All Subjects
          </button>
          {SUBJECT_ORDER.map((s) => (
            <button
              key={s}
              onClick={() => setSubjectFilter(s)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                subjectFilter === s
                  ? 'border-teal-600 bg-teal-50 text-teal-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {SUBJECT_META[s].short}
            </button>
          ))}
        </div>
      </div>

      {/* Tracked Items List */}
      {filteredRows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center space-y-2">
          <Activity className="mx-auto h-7 w-7 text-slate-300" />
          <p className="text-sm font-semibold text-slate-700">No items in this category yet</p>
          <p className="text-xs text-slate-500">
            Open any chapter, read notes, or start an MCQ set — your activity will be tracked here automatically.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
          {filteredRows.map((row) => {
            const { chapter, progress, category, title, isSetSlice, setSliceIds } = row;
            const sMeta = SUBJECT_META[chapter.subject];
            const inProg = progress.inProgressMcq;

            let badgeEl: React.ReactNode = null;
            let rowBorder = '';
            if (category === 'in_progress' && inProg) {
              rowBorder = 'bg-amber-50/50 border-l-4 border-l-amber-500';
              badgeEl = (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-600 animate-pulse" />
                  In Progress ({inProg.answeredCount}/{inProg.totalCount})
                </span>
              );
            } else if (category === 'mastered') {
              rowBorder = 'bg-emerald-50/40 border-l-4 border-l-emerald-500';
              badgeEl = (
                <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                  {progress.practiceCount}× Mastered
                </span>
              );
            } else if (category === 'completed') {
              rowBorder =
                progress.practiceCount === 2
                  ? 'bg-violet-50/40 border-l-4 border-l-violet-500'
                  : 'bg-sky-50/40 border-l-4 border-l-sky-500';
              badgeEl = (
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                    progress.practiceCount === 2
                      ? 'border-violet-200 bg-violet-100 text-violet-800'
                      : 'border-sky-200 bg-sky-100 text-sky-800'
                  }`}
                >
                  {progress.practiceCount}× Completed
                </span>
              );
            } else {
              rowBorder = 'bg-slate-50/40 border-l-4 border-l-slate-300';
              badgeEl = (
                <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  Opened
                </span>
              );
            }

            const lastTimeStr = formatRelativeTime(
              inProg?.updatedAt || progress.lastOpenedAt || progress.lastPracticedAt
            );

            return (
              <div
                key={row.key}
                className={`flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-center lg:justify-between ${rowBorder}`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex rounded-md border px-2 py-0.5 text-[10px] font-semibold ${sMeta.badgeClass}`}
                    >
                      {sMeta.short}
                    </span>
                    <button
                      onClick={() => onOpenChapterReader(chapter)}
                      className="text-sm font-semibold text-slate-900 hover:text-teal-700 text-left cursor-pointer"
                    >
                      {title}
                    </button>
                    {badgeEl}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                    {lastTimeStr && <span>Last activity: {lastTimeStr}</span>}
                    {progress.bestMcqAccuracy > 0 && (
                      <span className="font-medium text-slate-700">
                        Best Score: {progress.bestMcqAccuracy}%
                      </span>
                    )}
                    {(progress.revisionReadCount ?? 0) > 0 && (
                      <span>Revised: {progress.revisionReadCount}×</span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {inProg && (
                    <>
                      <button
                        onClick={() => onResumeInProgress(inProg)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Resume ({inProg.answeredCount}/{inProg.totalCount})
                      </button>
                      <button
                        title="Discard saved in-progress answers"
                        onClick={() => onDiscardInProgress(row.key)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-rose-700 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                  {!isSetSlice && (
                    <>
                      <button
                        onClick={() => onOpenChapterReader(chapter)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-slate-500" />
                        Study
                      </button>
                      <button
                        onClick={() =>
                          onOpenRevisionSheet(chapter.title, chapter.subtitle, [chapter])
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        No-MCQ
                      </button>
                    </>
                  )}
                  {!inProg && (
                    <button
                      onClick={() =>
                        isSetSlice && setSliceIds
                          ? onStartCustomMcqSet(title, [chapter.id], setSliceIds, row.key)
                          : onStartChapterMcq(chapter)
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-800 cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5" />
                      {progress.practiceCount > 0 ? 'Practice Again' : 'Start MCQ'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
