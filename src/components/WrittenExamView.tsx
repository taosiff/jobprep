import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Eye,
  Lightbulb,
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

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header & Mode Switcher */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Written Questions &amp; Model Answers
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {viewMode === 'memorize'
              ? 'Clean structured answers with diagrams and tables for quick memorization.'
              : 'Write your own answer script, then reveal the model answer and self-grade with the rubric.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              onClick={() => setViewMode('memorize')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                viewMode === 'memorize'
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Read &amp; Memorize
            </button>
            <button
              onClick={() => setViewMode('practice')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                viewMode === 'practice'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PenLine className="h-3.5 w-3.5" />
              Write &amp; Self-Grade
            </button>
          </div>
          {filterChapterId && (
            <button
              onClick={onClearChapterFilter}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              All Chapters
            </button>
          )}
          <button
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
        </div>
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

      {/* Quick Question Jump Pills */}
      {questions.length > 3 && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <span className="text-[11px] font-semibold text-slate-500 mr-1">
            Jump to ({questions.length}):
          </span>
          {questions.map((q, i) => (
            <button
              key={q.id}
              onClick={() => {
                document.getElementById(`written-card-${q.id}`)?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start',
                });
              }}
              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-mono font-medium text-slate-700 hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800 cursor-pointer"
            >
              Q{i + 1}
            </button>
          ))}
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-6">
        {questions.map((q, idx) => {
          const saved = savedSubmissions[q.id];
          const textValue = drafts[q.id] ?? saved?.userResponse ?? '';
          const wordCount = textValue.trim() ? textValue.trim().split(/\s+/).length : 0;
          const isRevealed = viewMode === 'memorize' || revealedIds[q.id] || Boolean(saved);
          const activeChecks = checkedRubrics[q.id] ?? saved?.checkedRubricIds ?? [];
          const awarded = q.rubric
            .filter((r) => activeChecks.includes(r.id))
            .reduce((sum, r) => sum + r.marks, 0);

          return (
            <article
              id={`written-card-${q.id}`}
              key={q.id}
              className="scroll-mt-6 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs"
            >
              {/* Question Header */}
              <div className="border-b border-slate-100 bg-slate-50/80 px-6 py-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-md bg-teal-700 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                      Q{String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-semibold text-slate-700">
                      {q.totalMarks} Marks
                    </span>
                    <span
                      className={`rounded border px-2 py-0.5 text-[11px] font-medium ${SUBJECT_META[q.subject].badgeClass}`}
                    >
                      {SUBJECT_META[q.subject].short}
                    </span>
                    <span className="text-slate-500">
                      {q.examTaker} • ~{q.suggestedMinutes}m
                    </span>
                  </div>
                  {saved && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 font-semibold text-teal-800">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {awarded} / {q.totalMarks}
                    </span>
                  )}
                </div>

                <h3 className="text-base font-semibold text-slate-900 leading-relaxed">
                  {q.prompt}
                </h3>
              </div>

              <div className="p-6 space-y-5">
                {q.codeContext && (
                  <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-900 p-4 font-mono text-xs text-slate-100">
                    <code>{q.codeContext}</code>
                  </pre>
                )}

                {/* Practice Answer Script Box (only in Write & Self-Grade mode) */}
                {viewMode === 'practice' && (
                  <>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Your Answer Script</span>
                        <span>{wordCount} words</span>
                      </div>
                      <textarea
                        rows={6}
                        value={textValue}
                        onChange={(e) =>
                          setDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        placeholder="Write your solution here..."
                        className={`w-full rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none ${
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

                {/* Full-Width Formatted Model Answer */}
                {isRevealed && (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-slate-200/90 bg-white p-5 space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                          Structured Model Answer
                        </span>
                      </div>
                      <RichAnswer content={q.modelAnswer} />
                      {q.keyTakeaway && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50/90 p-3 text-xs text-amber-950 flex items-start gap-2.5">
                          <Lightbulb className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                          <div>
                            <span className="font-semibold">Quick Memory Hook: </span>
                            {q.keyTakeaway}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Marking Rubric (compact below answer in Practice Mode) */}
                    {viewMode === 'practice' && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <h4 className="font-semibold uppercase tracking-wider text-slate-600">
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
        })}
      </div>
    </div>
  );
};
