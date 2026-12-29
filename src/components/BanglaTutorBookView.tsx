import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Lightbulb,
  Play,
  Search,
  Sparkles,
} from 'lucide-react';
import { SYLLABUS } from '../data/syllabus';
import { StudyChapter } from '../types';
import { BanglaLessonReader, loadUnderstoodMap } from './BanglaLessonReader';

interface BanglaTutorBookViewProps {
  allChapters: StudyChapter[];
  activeChapterId: string | null;
  masteredFlashcardIds: string[];
  onToggleFlashcardMastered: (cardId: string) => void;
  onSelectChapterId: (chapterId: string | null) => void;
  onStartMcq: (chapter: StudyChapter) => void;
  onMarkStudiedToday: (chapterId: string) => void;
}

export const BanglaTutorBookView: React.FC<BanglaTutorBookViewProps> = ({
  allChapters,
  activeChapterId,
  masteredFlashcardIds,
  onToggleFlashcardMastered,
  onSelectChapterId,
  onStartMcq,
  onMarkStudiedToday,
}) => {
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);

  const part = useMemo(
    () => SYLLABUS.bangla.find((p) => p.id === 'bangla-class9-book'),
    []
  );

  const chapterMap = useMemo(() => {
    const m = new Map<string, StudyChapter>();
    for (const c of allChapters) {
      if (c.partId === 'bangla-class9-book') m.set(c.id, c);
    }
    return m;
  }, [allChapters]);

  const readyChapters = useMemo(() => {
    if (!part) return [];
    return part.chapters
      .map((slot) => chapterMap.get(slot.id))
      .filter((c): c is StudyChapter => Boolean(c && c.literatureLesson));
  }, [part, chapterMap]);

  const understoodMap = useMemo(() => loadUnderstoodMap(), [refreshTick, activeChapterId]);

  const bookStats = useMemo(() => {
    let totalSegs = 0;
    let doneSegs = 0;
    let completedChapters = 0;
    let totalMcqs = 0;
    for (const ch of readyChapters) {
      const segs = ch.literatureLesson?.segments ?? [];
      const doneList = understoodMap[ch.id] ?? [];
      const chDone = segs.filter((s, i) => doneList.includes(s.id || `seg-${i + 1}`)).length;
      totalSegs += segs.length;
      doneSegs += chDone;
      if (segs.length > 0 && chDone === segs.length) completedChapters++;
      totalMcqs += ch.mcqs.length;
    }
    return { totalSegs, doneSegs, completedChapters, totalMcqs };
  }, [readyChapters, understoodMap]);

  // If a lesson is open, render the full interactive ChatGPT-Tutor Reader!
  if (activeChapterId) {
    const openChapter = chapterMap.get(activeChapterId);
    if (openChapter && openChapter.literatureLesson) {
      const readyIdx = readyChapters.findIndex((c) => c.id === openChapter.id);
      const prevChapter = readyIdx > 0 ? readyChapters[readyIdx - 1] : null;
      const nextChapter =
        readyIdx >= 0 && readyIdx < readyChapters.length - 1
          ? readyChapters[readyIdx + 1]
          : null;

      return (
        <BanglaLessonReader
          chapter={openChapter}
          masteredFlashcardIds={masteredFlashcardIds}
          onToggleFlashcardMastered={onToggleFlashcardMastered}
          onStartMcq={onStartMcq}
          onMarkStudiedToday={onMarkStudiedToday}
          onBack={() => onSelectChapterId(null)}
          backLabel="Back to Bangla Easy Book"
          prevChapter={prevChapter}
          nextChapter={nextChapter}
          onOpenChapter={(ch) => onSelectChapterId(ch.id)}
          onProgressChange={() => setRefreshTick((t) => t + 1)}
        />
      );
    }
  }

  const slots = part?.chapters ?? [];
  const groups = Array.from(new Set(slots.map((s) => s.group ?? 'পরিচ্ছেদসমূহ')));
  const q = searchQuery.trim().toLowerCase();

  const filteredSlots = slots.filter((s) => {
    if (selectedGroup !== 'ALL' && (s.group ?? 'পরিচ্ছেদসমূহ') !== selectedGroup) return false;
    if (
      q &&
      !s.title.toLowerCase().includes(q) &&
      !s.topics.some((t) => t.toLowerCase().includes(q))
    ) {
      return false;
    }
    return true;
  });

  const overallPct =
    bookStats.totalSegs > 0
      ? Math.round((bookStats.doneSegs / bookStats.totalSegs) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Cheerful Warm Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-teal-800 via-emerald-800 to-indigo-900 p-6 sm:p-8 text-white shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-300/20 border border-amber-200/40 px-3 py-0.5 text-[11px] font-semibold text-amber-100">
              <Sparkles className="h-3.5 w-3.5" />
              বাংলা সহজ পাঠ • Interactive Tutor Book
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Bangla Easy Book (নবম-দশম ব্যাকরণ ও নির্মিতি)
            </h1>
            <p className="text-sm text-emerald-100/90 leading-relaxed">
              বাংলায় দুর্বল? কোনো চিন্তা নেই! প্রতিটি কঠিন শব্দ ভেঙে ভেঙে উদাহরণসহ বোঝানো হয়েছে — ঠিক যেন একজন ধৈর্যশীল টিউটর পাশে বসে পড়াচ্ছে। সাথে আছে তুলনামূলক ছক, BCS মনে রাখার সূত্র ও ট্যাপ করে উত্তর দেখার প্রশ্নোত্তর!
            </p>
          </div>

          {readyChapters.length > 0 && (
            <button
              onClick={() => onSelectChapterId(readyChapters[0].id)}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-teal-900 hover:bg-amber-50 cursor-pointer shadow-xs shrink-0"
            >
              <BookOpenCheck className="h-4 w-4" />
              পড়া শুরু করো (পরিচ্ছেদ ১)
            </button>
          )}
        </div>

        {/* Stat Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'প্রস্তুত পরিচ্ছেদ', value: `${readyChapters.length} / ${slots.length}`, sub: `${readyChapters.length}টি পরিচ্ছেদ প্রস্তুত` },
            { label: 'বোঝা হয়েছে', value: `${bookStats.doneSegs} / ${bookStats.totalSegs}`, sub: `${overallPct}% অংশ সম্পন্ন` },
            { label: 'শেষ পরিচ্ছেদ', value: `${bookStats.completedChapters}`, sub: '১০০% বোঝা সম্পন্ন' },
            { label: 'অনুশীলনী MCQ', value: `${bookStats.totalMcqs}`, sub: 'Add to Revision সহ' },
          ].map((st) => (
            <div
              key={st.label}
              className="rounded-xl border border-white/15 bg-white/10 backdrop-blur-xs px-3.5 py-2.5"
            >
              <div className="font-mono text-lg font-bold text-white">{st.value}</div>
              <div className="text-[11px] font-semibold text-amber-200">{st.label}</div>
              <div className="text-[10px] text-emerald-100/80">{st.sub}</div>
            </div>
          ))}
        </div>

        <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-300 via-emerald-300 to-teal-200 transition-all duration-300"
            style={{ width: `${overallPct}%` }}
          />
        </div>
      </section>

      {/* Group Tabs + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1">
          <button
            onClick={() => setSelectedGroup('ALL')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer transition ${
              selectedGroup === 'ALL' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            সব ({slots.length})
          </button>
          {groups.map((g) => (
            <button
              key={g}
              onClick={() => setSelectedGroup(g)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer transition ${
                selectedGroup === g ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {g.split('(')[0].trim()}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="পরিচ্ছেদ বা বিষয় খুঁজুন..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs focus:border-teal-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Chapter Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSlots.map((slot) => {
          const ch = chapterMap.get(slot.id);
          const ready = Boolean(ch && ch.literatureLesson);

          if (!ready || !ch || !ch.literatureLesson) {
            return (
              <div
                key={slot.id}
                className="flex flex-col justify-between rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-5 space-y-3"
              >
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-200/70 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                    <Clock className="h-3 w-3" />
                    পরবর্তী ধাপে আসছে
                  </span>
                  <h3 className="text-sm font-semibold text-slate-600 leading-snug">
                    {slot.title}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {slot.topics.join(' • ')}
                  </p>
                </div>
              </div>
            );
          }

          const segs = ch.literatureLesson.segments ?? [];
          const doneList = understoodMap[ch.id] ?? [];
          const doneCnt = segs.filter((s, i) => doneList.includes(s.id || `seg-${i + 1}`)).length;
          const pct = segs.length > 0 ? Math.round((doneCnt / segs.length) * 100) : 0;
          const firstTrick = segs.find((s) => s.memoryTrick)?.memoryTrick;
          const qaCount = ch.literatureLesson.quickQAs?.length ?? 0;

          return (
            <div
              key={ch.id}
              onClick={() => onSelectChapterId(ch.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectChapterId(ch.id);
                }
              }}
              className={`group flex flex-col justify-between rounded-2xl border bg-white p-5 text-left shadow-xs transition hover:shadow-md cursor-pointer space-y-4 ${
                pct === 100
                  ? 'border-emerald-300 bg-emerald-50/20'
                  : 'border-slate-200 hover:border-teal-400'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[10px] font-bold text-teal-800">
                    {pct === 100 ? (
                      <>
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        সম্পন্ন!
                      </>
                    ) : (
                      `${segs.length} অংশ • ${qaCount > 0 ? `${qaCount} Q&A • ` : ''}${ch.mcqs.length} MCQ`
                    )}
                  </span>
                  <span className="font-mono text-[11px] font-bold text-slate-400">
                    {pct}%
                  </span>
                </div>

                <h3 className="text-[15.5px] font-bold text-slate-900 group-hover:text-teal-800 leading-snug">
                  {ch.title}
                </h3>

                {firstTrick && (
                  <div className="rounded-xl bg-amber-50/80 border border-amber-200/70 px-3 py-2 text-[11px] text-amber-950 flex items-start gap-1.5">
                    <Lightbulb className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-600" />
                    <span className="truncate">
                      <strong>সূত্র:</strong> {firstTrick.formula}
                    </span>
                  </div>
                )}

                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div
                className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => onSelectChapterId(ch.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
                >
                  পড়ুন
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => onStartMcq(ch)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-teal-400 hover:text-teal-800 cursor-pointer"
                >
                  <Play className="h-3 w-3" />
                  MCQ ({ch.mcqs.length})
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
