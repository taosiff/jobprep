import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  Lightbulb,
  Play,
  Search,
  Trash2,
} from 'lucide-react';
import { SUBJECT_META } from '../data/jobBlueprints';
import { SUBJECT_ORDER } from '../data/syllabus';
import { McqQuestion, StudyChapter, SubjectId } from '../types';

interface MistakeEntry {
  question: McqQuestion;
  chapterId: string;
  chapterTitle: string;
  subject: SubjectId;
}

interface MistakesBankViewProps {
  allChapters: StudyChapter[];
  mistakeQuestionIds: string[];
  onStartMistakeDrill: (questionIds: string[], title: string) => void;
  onRemoveMistake: (questionId: string) => void;
  onClearAllMistakes: () => void;
  savedRevisionQuestionIds?: string[];
  onToggleSavedRevision?: (questionId: string) => void;
}

export const MistakesBankView: React.FC<MistakesBankViewProps> = ({
  allChapters,
  mistakeQuestionIds,
  onStartMistakeDrill,
  onRemoveMistake,
  onClearAllMistakes,
  savedRevisionQuestionIds = [],
  onToggleSavedRevision,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const allMistakes = useMemo(() => {
    const idSet = new Set(mistakeQuestionIds);
    const byId = new Map<string, MistakeEntry>();
    for (const ch of allChapters) {
      for (const q of ch.mcqs) {
        if (idSet.has(q.id)) {
          byId.set(q.id, {
            question: q,
            chapterId: ch.id,
            chapterTitle: ch.title,
            subject: ch.subject,
          });
        }
      }
    }
    // Preserve most-recently-added order (reverse of array so newest wrong answers appear on top)
    const ordered: MistakeEntry[] = [];
    for (let i = mistakeQuestionIds.length - 1; i >= 0; i--) {
      const entry = byId.get(mistakeQuestionIds[i]);
      if (entry) ordered.push(entry);
    }
    return ordered;
  }, [allChapters, mistakeQuestionIds]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allMistakes.filter((item) => {
      if (subjectFilter !== 'ALL' && item.subject !== subjectFilter) return false;
      if (!q) return true;
      return (
        item.question.question.toLowerCase().includes(q) ||
        item.chapterTitle.toLowerCase().includes(q) ||
        item.question.explanation.toLowerCase().includes(q) ||
        item.question.options.some((o) => o.toLowerCase().includes(q))
      );
    });
  }, [allMistakes, subjectFilter, searchQuery]);

  const countBySubject = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of allMistakes) {
      counts[item.subject] = (counts[item.subject] ?? 0) + 1;
    }
    return counts;
  }, [allMistakes]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Wrong Answers Bank
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Every MCQ you answer wrong is automatically saved here with its correct answer and explanation so you can revise anytime.
          </p>
        </div>

        {allMistakes.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() =>
                onStartMistakeDrill(
                  filtered.map((f) => f.question.id),
                  subjectFilter === 'ALL'
                    ? `Wrong Answers Drill (${filtered.length} MCQs)`
                    : `${SUBJECT_META[subjectFilter].label} Wrong Answers (${filtered.length} MCQs)`
                )
              }
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-40 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              Practice Wrong MCQs ({filtered.length})
            </button>
            <button
              onClick={() => {
                if (window.confirm('Clear all saved wrong answers?')) {
                  onClearAllMistakes();
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:border-rose-300 hover:text-rose-700 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All
            </button>
          </div>
        )}
      </div>

      {allMistakes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center space-y-2">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 text-teal-700">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-slate-800">No saved wrong answers yet</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Whenever you pick a wrong option in any MCQ quiz across English, Bangla, Math, GK, or CSE, it will automatically be saved right here with the correct answer and full explanation.
          </p>
        </div>
      ) : (
        <>
          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1">
              <button
                onClick={() => setSubjectFilter('ALL')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  subjectFilter === 'ALL'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({allMistakes.length})
              </button>
              {SUBJECT_ORDER.map((subj) => {
                const cnt = countBySubject[subj] ?? 0;
                if (cnt === 0) return null;
                return (
                  <button
                    key={subj}
                    onClick={() => setSubjectFilter(subj)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                      subjectFilter === subj
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {SUBJECT_META[subj].short} ({cnt})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search saved mistakes..."
                className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Saved Mistakes List */}
          <div className="space-y-4">
            {filtered.map((item, idx) => {
              const { question: q, chapterTitle, subject } = item;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-rose-700">#{idx + 1}</span>
                      <span
                        className={`rounded border px-2 py-0.5 text-[11px] font-medium ${SUBJECT_META[subject].badgeClass}`}
                      >
                        {SUBJECT_META[subject].short}
                      </span>
                      <span className="font-medium text-slate-700">{chapterTitle}</span>
                      {q.yearTag && <span className="text-slate-400">• {q.yearTag}</span>}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {onToggleSavedRevision && (() => {
                        const isSaved = savedRevisionQuestionIds.includes(q.id);
                        return (
                          <button
                            type="button"
                            onClick={() => onToggleSavedRevision(q.id)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                              isSaved
                                ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                                : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-800'
                            }`}
                          >
                            {isSaved ? (
                              <>
                                <BookmarkCheck className="h-3 w-3 text-amber-600" />
                                In Revision
                              </>
                            ) : (
                              <>
                                <BookmarkPlus className="h-3 w-3" />
                                Add to Revision
                              </>
                            )}
                          </button>
                        );
                      })()}
                      <button
                        onClick={() => onRemoveMistake(q.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-teal-300 hover:text-teal-700 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Mark Mastered
                      </button>
                    </div>
                  </div>

                  <p className="text-[15px] font-medium text-slate-900 leading-relaxed">
                    {q.question}
                  </p>

                  {q.codeSnippet && (
                    <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-800">
                      <code>{q.codeSnippet}</code>
                    </pre>
                  )}

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => {
                      const isRight = q.correctIndex === optIdx;
                      return (
                        <div
                          key={optIdx}
                          className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm ${
                            isRight
                              ? 'border-teal-500 bg-teal-50 text-teal-950 font-semibold'
                              : 'border-slate-200 bg-slate-50/50 text-slate-600'
                          }`}
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[11px] font-semibold">
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className="flex-1">{opt}</span>
                          {isRight && <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0" />}
                        </div>
                      );
                    })}
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-xs text-slate-700 space-y-1.5">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <p className="leading-relaxed">
                        <strong className="text-slate-900">Answer &amp; Explanation:</strong>{' '}
                        {q.explanation}
                      </p>
                    </div>
                    {q.mnemonic && (
                      <div className="flex items-start gap-2 text-teal-800">
                        <Lightbulb className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        <p>
                          <strong>Memory Hook:</strong> {q.mnemonic}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
