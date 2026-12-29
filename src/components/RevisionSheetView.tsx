import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Lightbulb,
  Play,
  Search,
} from 'lucide-react';
import { McqQuestion, StudyChapter } from '../types';

interface RevisionSheetViewProps {
  title: string;
  subtitle: string;
  chapters: StudyChapter[];
  onStartMcq: () => void;
  onMarkRevisedToday?: () => void;
  savedRevisionQuestionIds?: string[];
  onToggleSavedRevision?: (questionId: string) => void;
  onBack: () => void;
}

const PAGE_SIZE = 80;

interface FlatRevisionItem {
  chapterId: string;
  chapterTitle: string;
  chapterSubtitle: string;
  summaryPoints: string[];
  question: McqQuestion;
  globalIdx: number;
  inChapterIdx: number;
}

export const RevisionSheetView: React.FC<RevisionSheetViewProps> = ({
  title,
  subtitle,
  chapters,
  onStartMcq,
  onMarkRevisedToday,
  savedRevisionQuestionIds = [],
  onToggleSavedRevision,
  onBack,
}) => {
  const [hideAnswers, setHideAnswers] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [markedDone, setMarkedDone] = useState(false);

  const flatItems = useMemo<FlatRevisionItem[]>(() => {
    const out: FlatRevisionItem[] = [];
    let g = 0;
    for (const ch of chapters) {
      const pts = Array.isArray(ch.summaryPoints) ? ch.summaryPoints : [];
      const mcqs = Array.isArray(ch.mcqs) ? ch.mcqs : [];
      for (let i = 0; i < mcqs.length; i++) {
        g++;
        out.push({
          chapterId: ch.id,
          chapterTitle: ch.title,
          chapterSubtitle: ch.subtitle,
          summaryPoints: pts,
          question: mcqs[i],
          globalIdx: g,
          inChapterIdx: i + 1,
        });
      }
    }
    return out;
  }, [chapters]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return flatItems;
    return flatItems.filter((item) => {
      const ans = item.question.options[item.question.correctIndex] ?? '';
      return (
        item.question.question.toLowerCase().includes(q) ||
        ans.toLowerCase().includes(q) ||
        (item.question.explanation ?? '').toLowerCase().includes(q) ||
        item.chapterTitle.toLowerCase().includes(q)
      );
    });
  }, [flatItems, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredItems.slice(start, start + PAGE_SIZE);
  }, [filteredItems, safePage]);

  // Group current page items back by chapter for clean headers
  const groupedPage = useMemo(() => {
    const map = new Map<
      string,
      {
        chapterId: string;
        chapterTitle: string;
        chapterSubtitle: string;
        summaryPoints: string[];
        items: FlatRevisionItem[];
      }
    >();
    for (const it of pageItems) {
      let entry = map.get(it.chapterId);
      if (!entry) {
        entry = {
          chapterId: it.chapterId,
          chapterTitle: it.chapterTitle,
          chapterSubtitle: it.chapterSubtitle,
          summaryPoints: it.summaryPoints,
          items: [],
        };
        map.set(it.chapterId, entry);
      }
      entry.items.push(it);
    }
    return Array.from(map.values());
  }, [pageItems]);

  const handlePageChange = (next: number) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setHideAnswers(!hideAnswers)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {hideAnswers ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {hideAnswers ? 'Show Answers' : 'Hide Answers'}
          </button>
          {onMarkRevisedToday && (
            <button
              onClick={() => {
                onMarkRevisedToday();
                setMarkedDone(true);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer transition ${
                markedDone
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              {markedDone ? 'Marked Revised!' : 'Mark Revised'}
            </button>
          )}
          <button
            onClick={onStartMcq}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            Switch to MCQ Exam ({flatItems.length})
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-800">
            Direct Revision Sheet (No MCQ Distractors)
          </span>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {subtitle} • {chapters.length} {chapters.length === 1 ? 'chapter' : 'chapters'} •{' '}
            {flatItems.length} direct Q&amp;A items
          </p>
        </div>

        {flatItems.length > 15 && (
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Filter questions or answers..."
              className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Pagination Bar (Top) */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs">
          <span className="text-slate-600">
            Showing{' '}
            <strong>
              {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filteredItems.length)}
            </strong>{' '}
            of <strong>{filteredItems.length}</strong> Q&amp;A items (Page {safePage} of{' '}
            {totalPages})
          </span>
          <div className="flex items-center gap-1.5">
            <button
              disabled={safePage <= 1}
              onClick={() => handlePageChange(safePage - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              disabled={safePage >= totalPages}
              onClick={() => handlePageChange(safePage + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Chapter-by-Chapter Revision Blocks */}
      {groupedPage.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No matching Q&amp;A items found.
        </div>
      ) : (
        <div className="space-y-8">
          {groupedPage.map((ch) => (
            <section
              key={ch.chapterId}
              className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
            >
              <div className="border-b border-slate-100 bg-slate-50/70 px-6 py-4">
                <h2 className="text-base font-semibold text-slate-900">{ch.chapterTitle}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{ch.chapterSubtitle}</p>
              </div>

              {/* Key Rules Summary */}
              {ch.summaryPoints.length > 0 && ch.items[0]?.inChapterIdx === 1 && (
                <div className="border-b border-slate-100 px-6 py-4 space-y-2">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Core Rules &amp; Key Points
                  </h3>
                  <ul className="space-y-1.5">
                    {ch.summaryPoints.map((pt, i) => (
                      <li key={i} className="text-xs text-slate-700 leading-relaxed flex gap-2">
                        <span className="text-teal-600 font-semibold">•</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Direct Q&A Revision List (NO MCQ options!) */}
              <div className="divide-y divide-slate-100">
                {ch.items.map(({ question: q, inChapterIdx }) => {
                  const answerText = q.options?.[q.correctIndex] ?? '';
                  return (
                    <div key={q.id} className="px-6 py-4 space-y-1.5">
                      <div className="flex items-start gap-2.5">
                        <span className="font-mono text-xs font-semibold text-slate-400 mt-0.5">
                          {String(inChapterIdx).padStart(2, '0')}
                        </span>
                        <div className="flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <p className="text-sm font-medium text-slate-900 leading-relaxed flex-1">
                              {q.question}
                            </p>
                            {onToggleSavedRevision && (() => {
                              const isSaved = savedRevisionQuestionIds.includes(q.id);
                              return (
                                <button
                                  type="button"
                                  onClick={() => onToggleSavedRevision(q.id)}
                                  className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition cursor-pointer ${
                                    isSaved
                                      ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                                      : 'border-slate-200 bg-white text-slate-500 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-800'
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
                          </div>

                          {!hideAnswers ? (
                            <>
                              <p className="text-sm font-semibold text-teal-800">
                                → {answerText}
                              </p>
                              {q.explanation && (
                                <p className="text-xs text-slate-600 leading-relaxed">
                                  {q.explanation.replace(/`/g, '')}
                                </p>
                              )}
                              {q.mnemonic && (
                                <p className="inline-flex items-center gap-1 text-[11px] text-amber-800 bg-amber-50 border border-amber-200/70 rounded-md px-2 py-0.5">
                                  <Lightbulb className="h-3 w-3 shrink-0" />
                                  {q.mnemonic.replace(/`/g, '')}
                                </p>
                              )}
                            </>
                          ) : (
                            <p className="text-xs italic text-slate-400">
                              Answer hidden — click &quot;Show Answers&quot; above to check.
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Pagination Bar (Bottom) */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
          <span className="text-slate-500">
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={safePage <= 1}
              onClick={() => handlePageChange(safePage - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous Page
            </button>
            <button
              disabled={safePage >= totalPages}
              onClick={() => handlePageChange(safePage + 1)}
              className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 font-medium text-white hover:bg-teal-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              Next Page
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
