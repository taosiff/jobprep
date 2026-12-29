import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bell,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Layers,
  Lightbulb,
  Play,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { SUBJECT_META } from '../data/jobBlueprints';
import { SUBJECT_ORDER } from '../data/syllabus';
import {
  ChapterProgress,
  DailyLearningLog,
  McqQuestion,
  SavedRevisionSet,
  StudyChapter,
  SubjectId,
} from '../types';
import { ChapterRevisionStatus, computeDaysElapsed } from '../utils/revisionEngine';

interface SavedRevisionEntry {
  question: McqQuestion;
  chapterId: string;
  chapterTitle: string;
  subject: SubjectId;
}

interface RevisionViewProps {
  allChapters: StudyChapter[];
  statuses: ChapterRevisionStatus[];
  dailyLogs: DailyLearningLog[];
  progressMap: Record<string, ChapterProgress>;
  mistakeCount: number;
  savedRevisionQuestionIds: string[];
  savedRevisionSets: SavedRevisionSet[];
  reminderThresholdDays: number;
  onStartChapterMcq: (chapter: StudyChapter) => void;
  onStartLogMcq: (log: DailyLearningLog) => void;
  onStartAllOverdueMcq: () => void;
  onStartMistakeDrill: () => void;
  onStartSavedRevisionMcq: (questionIds: string[]) => void;
  onReadSavedRevisionSheet: (questionIds: string[]) => void;
  onRemoveSavedRevision: (questionId: string) => void;
  onClearAllSavedRevision: () => void;
  onStartSavedSetMcq: (set: SavedRevisionSet, questionIds: string[]) => void;
  onReadSavedSetSheet: (title: string, subtitle: string, chapters: StudyChapter[]) => void;
  onStartAllSavedSetsMcq: (title: string, questionIds: string[]) => void;
  onRemoveSavedRevisionSet: (setId: string) => void;
  onClearAllSavedRevisionSets: () => void;
}

export const RevisionView: React.FC<RevisionViewProps> = ({
  allChapters,
  statuses,
  dailyLogs,
  progressMap,
  mistakeCount,
  savedRevisionQuestionIds,
  savedRevisionSets,
  reminderThresholdDays,
  onStartChapterMcq,
  onStartLogMcq,
  onStartAllOverdueMcq,
  onStartMistakeDrill,
  onStartSavedRevisionMcq,
  onReadSavedRevisionSheet,
  onRemoveSavedRevision,
  onClearAllSavedRevision,
  onStartSavedSetMcq,
  onReadSavedSetSheet,
  onStartAllSavedSetsMcq,
  onRemoveSavedRevisionSet,
  onClearAllSavedRevisionSets,
}) => {
  const [notifPerm, setNotifPerm] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const [setSubjFilter, setSetSubjFilter] = useState<SubjectId | 'ALL'>('ALL');
  const [savedSubjFilter, setSavedSubjFilter] = useState<SubjectId | 'ALL'>('ALL');
  const [savedSearch, setSavedSearch] = useState('');
  const [showSavedAnswers, setShowSavedAnswers] = useState(true);

  const overdueChapters = statuses.filter((s) => s.status === 'OVERDUE');
  const dueSoonChapters = statuses.filter((s) => s.status === 'DUE_SOON');
  const overdueLogs = dailyLogs.filter((l) => {
    const last = progressMap[l.id]?.lastPracticedAt ?? l.date;
    return computeDaysElapsed(last) > reminderThresholdDays;
  });

  const totalOverdue = overdueChapters.length + overdueLogs.length;

  const chapterById = useMemo(() => {
    const m = new Map<string, StudyChapter>();
    for (const ch of allChapters) m.set(ch.id, ch);
    return m;
  }, [allChapters]);

  const resolvedSets = useMemo(() => {
    const out: {
      set: SavedRevisionSet;
      chapter: StudyChapter;
      mcqs: McqQuestion[];
      virtualChapter: StudyChapter;
    }[] = [];
    for (let i = savedRevisionSets.length - 1; i >= 0; i--) {
      const set = savedRevisionSets[i];
      const ch = chapterById.get(set.chapterId);
      if (!ch) continue;
      const mcqs = set.onlyQuestionIds
        ? ch.mcqs.filter((q) => set.onlyQuestionIds!.includes(q.id))
        : ch.mcqs;
      if (mcqs.length === 0) continue;
      out.push({
        set,
        chapter: ch,
        mcqs,
        virtualChapter: {
          ...ch,
          id: set.id,
          title: set.title,
          mcqs,
        },
      });
    }
    return out;
  }, [savedRevisionSets, chapterById]);

  const setCountBySubject = useMemo(() => {
    const m: Record<string, number> = {};
    for (const it of resolvedSets) m[it.set.subject] = (m[it.set.subject] ?? 0) + 1;
    return m;
  }, [resolvedSets]);

  const filteredSets = useMemo(
    () =>
      resolvedSets.filter(
        (it) => setSubjFilter === 'ALL' || it.set.subject === setSubjFilter
      ),
    [resolvedSets, setSubjFilter]
  );

  const filteredSetsUniqueMcqIds = useMemo(() => {
    const seen = new Set<string>();
    const ids: string[] = [];
    for (const it of filteredSets) {
      for (const q of it.mcqs) {
        if (!seen.has(q.id)) {
          seen.add(q.id);
          ids.push(q.id);
        }
      }
    }
    return ids;
  }, [filteredSets]);

  const totalUniqueAllSetMcqs = useMemo(() => {
    const seen = new Set<string>();
    for (const it of resolvedSets) {
      for (const q of it.mcqs) seen.add(q.id);
    }
    return seen.size;
  }, [resolvedSets]);

  const savedEntries = useMemo<SavedRevisionEntry[]>(() => {
    if (savedRevisionQuestionIds.length === 0) return [];
    const wanted = new Set(savedRevisionQuestionIds);
    const byId = new Map<string, SavedRevisionEntry>();
    for (const ch of allChapters) {
      for (const q of ch.mcqs) {
        if (wanted.has(q.id)) {
          byId.set(q.id, {
            question: q,
            chapterId: ch.id,
            chapterTitle: ch.title,
            subject: ch.subject,
          });
        }
      }
    }
    const ordered: SavedRevisionEntry[] = [];
    for (let i = savedRevisionQuestionIds.length - 1; i >= 0; i--) {
      const hit = byId.get(savedRevisionQuestionIds[i]);
      if (hit) ordered.push(hit);
    }
    return ordered;
  }, [allChapters, savedRevisionQuestionIds]);

  const savedCountBySubject = useMemo(() => {
    const m: Record<string, number> = {};
    for (const it of savedEntries) m[it.subject] = (m[it.subject] ?? 0) + 1;
    return m;
  }, [savedEntries]);

  const filteredSaved = useMemo(() => {
    const q = savedSearch.trim().toLowerCase();
    return savedEntries.filter((it) => {
      if (savedSubjFilter !== 'ALL' && it.subject !== savedSubjFilter) return false;
      if (!q) return true;
      return (
        it.question.question.toLowerCase().includes(q) ||
        it.chapterTitle.toLowerCase().includes(q) ||
        (it.question.explanation ?? '').toLowerCase().includes(q)
      );
    });
  }, [savedEntries, savedSubjFilter, savedSearch]);

  const enableAlerts = async () => {
    if (typeof Notification === 'undefined') return;
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
    if (perm === 'granted' && totalOverdue > 0) {
      new Notification('Grade-9 Prep: Revision Due (>10 Days)', {
        body: `${totalOverdue} chapter/daily batch(es) need practice today.`,
      });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Revision Queue
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            MCQs you manually add stay pinned here until you clear them — plus chapters past {reminderThresholdDays} days appear automatically below.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {notifPerm !== 'granted' && notifPerm !== 'unsupported' && (
            <button
              onClick={enableAlerts}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Bell className="h-3.5 w-3.5 text-slate-500" />
              Enable Browser Reminders
            </button>
          )}
          {mistakeCount > 0 && (
            <button
              onClick={onStartMistakeDrill}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Re-Drill Mistakes ({mistakeCount})
            </button>
          )}
          {overdueChapters.length > 0 && (
            <button
              onClick={onStartAllOverdueMcq}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              Revise Overdue Chapters
            </button>
          )}
        </div>
      </div>

      {/* SECTION 1: Set-by-Set Revision */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <Layers className="h-4 w-4 text-indigo-600" />
            Set-by-Set Revision ({resolvedSets.length}{' '}
            {resolvedSets.length === 1 ? 'set' : 'sets'} • {totalUniqueAllSetMcqs} MCQs)
            <span className="text-xs font-normal text-slate-400">
              • stays here until you clear
            </span>
          </h2>

          {resolvedSets.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() =>
                  onReadSavedSetSheet(
                    `Set-by-Set Revision — All Saved Sets (${filteredSets.length} sets, ${filteredSetsUniqueMcqIds.length} MCQs)`,
                    'All MCQs from your bookmarked sets together (No MCQ)',
                    filteredSets.map((it) => it.virtualChapter)
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Read All Sets (No-MCQ)
              </button>
              <button
                onClick={() =>
                  onStartAllSavedSetsMcq(
                    `All Saved Sets Revision (${filteredSets.length} sets • ${filteredSetsUniqueMcqIds.length} MCQs)`,
                    filteredSetsUniqueMcqIds
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                Practice All Sets MCQ ({filteredSetsUniqueMcqIds.length})
              </button>
              <button
                onClick={onClearAllSavedRevisionSets}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear All Sets
              </button>
            </div>
          )}
        </div>

        {resolvedSets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/30 p-6 text-sm text-slate-600">
            No sets saved yet. Click <strong>+ Revision</strong> on any chapter/set (or the bookmark icon on any 30-MCQ set pill, or <strong>Add Set to Revision</strong> inside an MCQ exam) to collect full sets here — then revise them set-by-set or all MCQs together until you clear them!
          </div>
        ) : (
          <div className="space-y-3">
            {Object.keys(setCountBySubject).length > 1 && (
              <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1">
                <button
                  onClick={() => setSetSubjFilter('ALL')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    setSubjFilter === 'ALL' ? 'bg-slate-900 text-white' : 'text-slate-600'
                  }`}
                >
                  All ({resolvedSets.length})
                </button>
                {SUBJECT_ORDER.map((s) => {
                  const cnt = setCountBySubject[s] ?? 0;
                  if (!cnt) return null;
                  return (
                    <button
                      key={s}
                      onClick={() => setSetSubjFilter(s)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${
                        setSubjFilter === s ? 'bg-slate-900 text-white' : 'text-slate-600'
                      }`}
                    >
                      {SUBJECT_META[s].short} ({cnt})
                    </button>
                  );
                })}
              </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-indigo-200/80 bg-white divide-y divide-slate-100 shadow-2xs">
              {filteredSets.map((it, idx) => {
                const { set, mcqs, virtualChapter } = it;
                const prog = progressMap[set.id];
                const practiceCount = prog?.practiceCount ?? 0;
                const bestAcc = prog?.bestMcqAccuracy ?? 0;
                return (
                  <div
                    key={set.id}
                    className="flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-center lg:justify-between hover:bg-indigo-50/30 transition"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-indigo-700">
                          #{idx + 1}
                        </span>
                        <span
                          className={`rounded border px-2 py-0.5 text-[10px] font-medium ${SUBJECT_META[set.subject].badgeClass}`}
                        >
                          {SUBJECT_META[set.subject].short}
                        </span>
                        <span className="text-sm font-semibold text-slate-900">
                          {set.title}
                        </span>
                        {practiceCount > 0 && (
                          <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
                            {practiceCount}× Done
                          </span>
                        )}
                      </div>
                      <p className="pl-6 text-xs text-slate-500">
                        {mcqs.length} MCQs
                        {bestAcc > 0 ? ` • Best: ${bestAcc}%` : ''}
                      </p>
                    </div>

                    <div className="pl-6 lg:pl-0 flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        onClick={() =>
                          onReadSavedSetSheet(
                            set.title,
                            `Saved Revision Set • ${mcqs.length} MCQs (No MCQ)`,
                            [virtualChapter]
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-slate-500" />
                        Read (No-MCQ)
                      </button>
                      <button
                        onClick={() =>
                          onStartSavedSetMcq(
                            set,
                            mcqs.map((q) => q.id)
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5" />
                        MCQ ({mcqs.length})
                      </button>
                      <button
                        onClick={() => onRemoveSavedRevisionSet(set.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Clear
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* SECTION 2: Manually Bookmarked "Add to Revision" MCQs */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <BookmarkCheck className="h-4 w-4 text-indigo-600" />
            My Saved Revision Queue ({savedEntries.length})
            <span className="text-xs font-normal text-slate-400">
              • stays here until you clear
            </span>
          </h2>

          {savedEntries.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowSavedAnswers((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {showSavedAnswers ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                {showSavedAnswers ? 'Hide Answers' : 'Show Answers'}
              </button>
              <button
                onClick={() => onReadSavedRevisionSheet(filteredSaved.map((s) => s.question.id))}
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Read (No-MCQ)
              </button>
              <button
                onClick={() => onStartSavedRevisionMcq(filteredSaved.map((s) => s.question.id))}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                Practice Saved ({filteredSaved.length})
              </button>
              <button
                onClick={onClearAllSavedRevision}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear All
              </button>
            </div>
          )}
        </div>

        {savedEntries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/30 p-6 text-sm text-slate-600">
            No MCQs pinned yet. Click <strong>Add to Revision</strong> on any MCQ inside quizzes, No-MCQ sheets, or Wrong Answers to keep it pinned here until you clear it!
          </div>
        ) : (
          <div className="space-y-3">
            {savedEntries.length > 5 && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1">
                  <button
                    onClick={() => setSavedSubjFilter('ALL')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${
                      savedSubjFilter === 'ALL' ? 'bg-slate-900 text-white' : 'text-slate-600'
                    }`}
                  >
                    All ({savedEntries.length})
                  </button>
                  {SUBJECT_ORDER.map((s) => {
                    const cnt = savedCountBySubject[s] ?? 0;
                    if (!cnt) return null;
                    return (
                      <button
                        key={s}
                        onClick={() => setSavedSubjFilter(s)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${
                          savedSubjFilter === s ? 'bg-slate-900 text-white' : 'text-slate-600'
                        }`}
                      >
                        {SUBJECT_META[s].short} ({cnt})
                      </button>
                    );
                  })}
                </div>
                <div className="relative w-full sm:w-56">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={savedSearch}
                    onChange={(e) => setSavedSearch(e.target.value)}
                    placeholder="Search saved MCQs..."
                    className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2.5">
              {filteredSaved.map((it, idx) => {
                const { question: q, chapterTitle, subject } = it;
                const ans = q.options[q.correctIndex] ?? '';
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-indigo-200/80 bg-white p-4 space-y-2 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-indigo-700">#{idx + 1}</span>
                        <span
                          className={`rounded border px-2 py-0.5 text-[10px] font-medium ${SUBJECT_META[subject].badgeClass}`}
                        >
                          {SUBJECT_META[subject].short}
                        </span>
                        <span className="text-slate-500 font-medium">{chapterTitle}</span>
                      </div>
                      <button
                        onClick={() => onRemoveSavedRevision(q.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Clear
                      </button>
                    </div>
                    <p className="text-sm font-medium text-slate-900 leading-relaxed">
                      {q.question}
                    </p>
                    {showSavedAnswers ? (
                      <div className="rounded-xl bg-teal-50/70 border border-teal-200/70 px-3.5 py-2.5 text-xs space-y-1">
                        <p className="font-semibold text-teal-900">→ {ans}</p>
                        {q.explanation && (
                          <p className="text-slate-600 leading-relaxed">{q.explanation}</p>
                        )}
                        {q.mnemonic && (
                          <p className="inline-flex items-center gap-1 text-amber-800">
                            <Lightbulb className="h-3 w-3 shrink-0" />
                            {q.mnemonic}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs italic text-slate-400">Answer hidden — click Show Answers above.</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* SECTION 3: 10-Day Overdue Section */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          Overdue (&gt;{reminderThresholdDays} Days Without Practice) — {totalOverdue}
        </h2>

        {totalOverdue === 0 ? (
          <div className="flex items-center gap-3 rounded-2xl border border-teal-200 bg-teal-50/50 p-5 text-sm text-teal-900">
            <CheckCircle2 className="h-5 w-5 text-teal-600 shrink-0" />
            <span>You are completely caught up! Nothing is past {reminderThresholdDays} days.</span>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-amber-200 bg-white divide-y divide-slate-100">
            {overdueLogs.map((log) => {
              const last = progressMap[log.id]?.lastPracticedAt ?? log.date;
              const days = computeDaysElapsed(last);
              return (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-800">
                        Daily Batch
                      </span>
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-medium ${SUBJECT_META[log.subject].badgeClass}`}
                      >
                        {SUBJECT_META[log.subject].short}
                      </span>
                      <span className="text-xs font-semibold text-amber-700">{days} days ago</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">{log.title}</p>
                  </div>
                  <button
                    onClick={() => onStartLogMcq(log)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-teal-800 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Take Revision MCQ ({log.mcqs.length})
                  </button>
                </div>
              );
            })}

            {overdueChapters.map((item) => (
              <div
                key={item.chapter.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded border px-2 py-0.5 text-[10px] font-medium ${SUBJECT_META[item.chapter.subject].badgeClass}`}
                    >
                      {SUBJECT_META[item.chapter.subject].short}
                    </span>
                    <span className="text-xs font-semibold text-amber-700">
                      {item.daysSincePractice} days since last practice
                    </span>
                    <span className="text-xs text-slate-400">
                      • Est. retention {item.retentionEstimatePct}%
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{item.chapter.title}</p>
                </div>
                <button
                  onClick={() => onStartChapterMcq(item.chapter)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-teal-800 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  Revise MCQ ({item.chapter.mcqs.length})
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Due Soon */}
      {dueSoonChapters.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <Clock className="h-4 w-4 text-yellow-600" />
            Approaching 10 Days (Days 7–10) — {dueSoonChapters.length}
          </h2>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
            {dueSoonChapters.map((item) => (
              <div
                key={item.chapter.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-slate-900">{item.chapter.title}</p>
                  <p className="text-xs text-slate-500">
                    Day {item.daysSincePractice} of {reminderThresholdDays} • Next reminder:{' '}
                    {item.nextReminderDate}
                  </p>
                </div>
                <button
                  onClick={() => onStartChapterMcq(item.chapter)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Practice Early
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
