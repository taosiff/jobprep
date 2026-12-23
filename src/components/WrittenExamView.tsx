import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  LayoutList,
  Lightbulb,
  Maximize2,
  PenLine,
} from 'lucide-react';
import { SUBJECT_META } from '../data/jobBlueprints';
import {
  StudyChapter,
  SubjectId,
  WrittenQuestion,
  WrittenSubmissionRecord,
} from '../types';
import { RichAnswer } from './RichAnswer';

interface EnrichedWritten extends WrittenQuestion {
  chapterId: string;
  chapterTitle: string;
  subject: SubjectId;
}

interface WrittenExamViewProps {
  allChapters: StudyChapter[];
  filterChapterId: string | null;
  savedSubmissions: Record<string, WrittenSubmissionRecord>;
  onClearChapterFilter: () => void;
  onSaveWrittenEvaluation: (submission: WrittenSubmissionRecord) => void;
  onBackToDashboard: () => void;
}

export const WrittenExamView: React.FC<WrittenExamViewProps> = ({
  allChapters,
  filterChapterId,
  savedSubmissions,
  onClearChapterFilter,
  onSaveWrittenEvaluation,
  onBackToDashboard,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'ALL'>('ALL');
  const [viewMode, setViewMode] = useState<'memorize' | 'practice'>('memorize');
  const [layoutMode, setLayoutMode] = useState<'focus' | 'list'>('focus');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [hideAnswerInFocus, setHideAnswerInFocus] = useState<boolean>(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [checkedRubrics, setCheckedRubrics] = useState<Record<string, string[]>>({});

  const questions: EnrichedWritten[] = useMemo(() => {
    const out: EnrichedWritten[] = [];
    for (const ch of allChapters) {
      if (filterChapterId && ch.id !== filterChapterId) continue;
      if (!filterChapterId && subjectFilter !== 'ALL' && ch.subject !== subjectFilter) continue;
      for (const w of ch.written) {
        out.push({
          ...w,
          chapterId: ch.id,
          chapterTitle: ch.title,
          subject: ch.subject,
        });
      }
    }
    return out;
  }, [allChapters, filterChapterId, subjectFilter]);

  useEffect(() => {
    setActiveIndex(0);
    setHideAnswerInFocus(false);
  }, [filterChapterId, subjectFilter]);

  const safeIndex = Math.min(activeIndex, Math.max(0, questions.length - 1));

  const memorizedCount = useMemo(
    () => questions.filter((q) => Boolean(savedSubmissions[q.id])).length,
    [questions, savedSubmissions]
  );

  const toggleRubricItem = (q: EnrichedWritten, rubricId: string) => {
    const existing =
      checkedRubrics[q.id] ?? savedSubmissions[q.id]?.checkedRubricIds ?? [];
    const updated = existing.includes(rubricId)
      ? existing.filter((id) => id !== rubricId)
      : [...existing, rubricId];

    setCheckedRubrics((prev) => ({ ...prev, [q.id]: updated }));

    const awardedMarks = q.rubric
      .filter((r) => updated.includes(r.id))
      .reduce((sum, r) => sum + r.marks, 0);

    onSaveWrittenEvaluation({
      questionId: q.id,
      chapterId: q.chapterId,
      submittedAt: new Date().toISOString(),
      userResponse: drafts[q.id] ?? savedSubmissions[q.id]?.userResponse ?? '',
      awardedMarks,
      totalMarks: q.totalMarks,
      checkedRubricIds: updated,
    });
  };

  const handleMarkMemorized = (q: EnrichedWritten) => {
    const allRubricIds = q.rubric.map((r) => r.id);
    setCheckedRubrics((prev) => ({ ...prev, [q.id]: allRubricIds }));
    onSaveWrittenEvaluation({
      questionId: q.id,
      chapterId: q.chapterId,
      submittedAt: new Date().toISOString(),
      userResponse: drafts[q.id] ?? savedSubmissions[q.id]?.userResponse ?? 'Memorized in Focus Mode',
      awardedMarks: q.totalMarks,
      totalMarks: q.totalMarks,
      checkedRubricIds: allRubricIds,
    });
  };

  const renderCard = (q: EnrichedWritten, idx: number) => {
    const saved = savedSubmissions[q.id];
    const textValue = drafts[q.id] ?? saved?.userResponse ?? '';
    const wordCount = textValue.trim() ? textValue.trim().split(/\s+/).length : 0;
    const isRevealed =
      viewMode === 'memorize'
        ? !(layoutMode === 'focus' && hideAnswerInFocus)
        : revealedIds[q.id] || Boolean(saved);
    const activeChecks = checkedRubrics[q.id] ?? saved?.checkedRubricIds ?? [];
    const awarded = q.rubric
      .filter((r) => activeChecks.includes(r.id))
      .reduce((sum, r) => sum + r.marks, 0);

    // Split optional [source tag] onto a neat badge line
    const promptLines = q.prompt.split('\n');
    const mainPrompt = promptLines[0];
    const sourceBadge = promptLines.slice(1).join(' ').replace(/^\[|\]$/g, '').trim();

    return (
      <article
        id={`written-card-${q.id}`}
        key={q.id}
        className="scroll-mt-6 rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-sm"
      >
        {/* Question Header */}
        <div className="border-b border-slate-200/80 bg-gradient-to-r from-slate-900 via-slate-800 to-teal-950 px-6 py-5 text-white space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-lg bg-teal-500/20 border border-teal-400/40 px-2.5 py-0.5 font-mono text-xs font-bold text-teal-200">
                Q{String(idx + 1).padStart(2, '0')} / {questions.length}
              </span>
              <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-medium text-slate-200">
                {q.totalMarks} Marks • ~{q.suggestedMinutes}m
              </span>
              <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-medium text-amber-200">
                {q.examTaker}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {viewMode === 'memorize' && (
                <button
                  onClick={() => handleMarkMemorized(q)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    saved
                      ? 'bg-emerald-500/25 border border-emerald-400/50 text-emerald-200'
                      : 'bg-white/10 border border-white/20 text-white hover:bg-emerald-500/25'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {saved ? 'Memorized' : 'Mark Memorized'}
                </button>
              )}
              {viewMode === 'practice' && saved && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/25 border border-emerald-400/40 px-2.5 py-0.5 font-semibold text-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {awarded} / {q.totalMarks}
                </span>
              )}
            </div>
          </div>

          <h3 className="text-[17px] font-semibold text-white leading-snug">
            {mainPrompt}
          </h3>

          {sourceBadge && (
            <p className="text-[11px] text-slate-300/90 font-medium">
              Past Exams: {sourceBadge}
            </p>
          )}
        </div>

        <div className="p-6 space-y-5 bg-[#FBFDFF]">
          {q.codeContext && (
            <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0F172A]">
              <div className="border-b border-slate-800 bg-slate-900 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Given Code / Input
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-xs text-sky-100 leading-relaxed">
                <code>{q.codeContext}</code>
              </pre>
            </div>
          )}

          {/* Active Recall Hide/Show button in Focus Memorize Mode */}
          {viewMode === 'memorize' && layoutMode === 'focus' && (
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                {hideAnswerInFocus
                  ? 'Try recalling the key points before revealing the answer.'
                  : 'Read Intuition first, then memorize the Exam-Ready Answer.'}
              </span>
              <button
                onClick={() => setHideAnswerInFocus(!hideAnswerInFocus)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {hideAnswerInFocus ? (
                  <>
                    <Eye className="h-3.5 w-3.5 text-teal-700" />
                    Reveal Answer
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5 text-slate-500" />
                    Hide Answer (Self-Test)
                  </>
                )}
              </button>
            </div>
          )}

          {/* Practice Answer Script Box */}
          {viewMode === 'practice' && (
            <>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-medium">Your Answer Script</span>
                  <span>{wordCount} words</span>
                </div>
                <textarea
                  rows={6}
                  value={textValue}
                  onChange={(e) =>
                    setDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))
                  }
                  placeholder="Write your exam answer here..."
                  className={`w-full rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-900 focus:border-teal-500 focus:outline-none shadow-2xs ${
                    q.answerType === 'code-sql' ? 'font-mono text-xs' : ''
                  }`}
                />
              </div>

              <button
                onClick={() =>
                  setRevealedIds((prev) => ({ ...prev, [q.id]: !isRevealed }))
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
                {isRevealed ? 'Hide Model Answer' : 'Check Model Answer & Rubric'}
              </button>
            </>
          )}

          {/* Formatted Model Answer */}
          {isRevealed && (
            <div className="space-y-4">
              <RichAnswer content={q.modelAnswer} />

              {q.keyTakeaway && (
                <div className="rounded-xl border border-amber-300/70 bg-gradient-to-r from-amber-50 to-yellow-50/60 px-4 py-3 text-xs text-amber-950 flex items-start gap-2.5 shadow-2xs">
                  <Lightbulb className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                  <div className="leading-relaxed">
                    <span className="font-bold">Memory Anchor: </span>
                    {q.keyTakeaway}
                  </div>
                </div>
              )}

              {/* Marking Rubric in Practice Mode */}
              {viewMode === 'practice' && (
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <h4 className="font-bold uppercase tracking-wider text-slate-600">
                      Self-Grading Marking Rubric
                    </h4>
                    <span className="font-mono font-bold text-teal-700">
                      {awarded} / {q.totalMarks}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.rubric.map((r) => {
                      const checked = activeChecks.includes(r.id);
                      return (
                        <label
                          key={r.id}
                          onClick={() => toggleRubricItem(q, r.id)}
                          className={`flex items-start gap-2.5 rounded-lg border p-2.5 text-xs cursor-pointer transition ${
                            checked
                              ? 'border-teal-400 bg-teal-50/70 text-teal-950'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {}}
                            className="mt-0.5 accent-teal-700"
                          />
                          <span className="flex-1">{r.criterion}</span>
                          <span className="font-mono font-semibold text-teal-700">
                            +{r.marks}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </article>
    );
  };

  const progressPct =
    questions.length > 0 ? Math.round((memorizedCount / questions.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {/* Focus vs All List Toggle */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              onClick={() => setLayoutMode('focus')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                layoutMode === 'focus'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Maximize2 className="h-3 w-3" />
              Focus (1-by-1)
            </button>
            <button
              onClick={() => setLayoutMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                layoutMode === 'list'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutList className="h-3 w-3" />
              All List
            </button>
          </div>

          {/* Memorize vs Practice Toggle */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              onClick={() => setViewMode('memorize')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                viewMode === 'memorize'
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="h-3 w-3" />
              Read
            </button>
            <button
              onClick={() => setViewMode('practice')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                viewMode === 'practice'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PenLine className="h-3 w-3" />
              Write
            </button>
          </div>

          {filterChapterId && (
            <button
              onClick={onClearChapterFilter}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              All Chapters
            </button>
          )}
        </div>
      </div>

      {/* Title + Visual Progress Tracker */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              {filterChapterId && questions[0]
                ? questions[0].chapterTitle
                : 'Written Questions & Model Answers'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {questions.length} solved questions • {memorizedCount} memorized ({progressPct}%)
            </p>
          </div>
          <span className="rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-bold text-teal-800">
            {memorizedCount} / {questions.length} Mastered
          </span>
        </div>

        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Question Pills */}
        {questions.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {questions.map((q, i) => {
              const isDone = Boolean(savedSubmissions[q.id]);
              const isCurrent = layoutMode === 'focus' && i === safeIndex;
              return (
                <button
                  key={q.id}
                  onClick={() => {
                    if (layoutMode === 'focus') {
                      setActiveIndex(i);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    } else {
                      document.getElementById(`written-card-${q.id}`)?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      });
                    }
                  }}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-mono font-semibold transition cursor-pointer ${
                    isCurrent
                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-2xs'
                      : isDone
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-teal-400 hover:bg-teal-50'
                  }`}
                >
                  Q{i + 1}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {!filterChapterId && (
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setSubjectFilter('ALL')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
              subjectFilter === 'ALL'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            All
          </button>
          {(Object.keys(SUBJECT_META) as SubjectId[]).map((s) => (
            <button
              key={s}
              onClick={() => setSubjectFilter(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                subjectFilter === s
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              {SUBJECT_META[s].short}
            </button>
          ))}
        </div>
      )}

      {/* Main Content: Focus Mode (1-by-1) vs All List */}
      {questions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          No written questions found for this filter.
        </div>
      ) : layoutMode === 'focus' ? (
        <div className="space-y-4">
          {renderCard(questions[safeIndex], safeIndex)}

          {/* Prev / Next Navigation Bar */}
          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-2xs">
            <button
              disabled={safeIndex <= 0}
              onClick={() => {
                setActiveIndex((p) => Math.max(0, p - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            <span className="text-xs font-mono font-semibold text-slate-500">
              Question {safeIndex + 1} of {questions.length}
            </span>

            <button
              disabled={safeIndex >= questions.length - 1}
              onClick={() => {
                setActiveIndex((p) => Math.min(questions.length - 1, p + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              Next Question
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {questions.map((q, idx) => renderCard(q, idx))}
        </div>
      )}
    </div>
  );
};
