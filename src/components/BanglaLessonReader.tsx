import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Globe,
  HelpCircle,
  Lightbulb,
  Maximize2,
  Play,
  RotateCw,
  ScrollText,
  Search,
  Sparkles,
  Target,
} from 'lucide-react';
import { StudyChapter, TutorTable } from '../types';

export const BANGLA_TUTOR_STORAGE_KEY = 'bangla-tutor-understood-v1';

export function loadUnderstoodMap(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(BANGLA_TUTOR_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
  } catch {
    return {};
  }
}

export function saveUnderstoodMap(map: Record<string, string[]>): void {
  try {
    localStorage.setItem(BANGLA_TUTOR_STORAGE_KEY, JSON.stringify(map));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('jobprep-local-action'));
    }
  } catch {
    // ignore storage errors
  }
}

interface BanglaLessonReaderProps {
  chapter: StudyChapter;
  masteredFlashcardIds: string[];
  onToggleFlashcardMastered: (cardId: string) => void;
  onStartMcq: (chapter: StudyChapter) => void;
  onMarkStudiedToday: (chapterId: string) => void;
  onBack: () => void;
  backLabel?: string;
  prevChapter?: StudyChapter | null;
  nextChapter?: StudyChapter | null;
  onOpenChapter?: (chapter: StudyChapter) => void;
  onProgressChange?: () => void;
}

type FontSize = 'normal' | 'large' | 'xl';

const StyledTutorTable: React.FC<{ table: TutorTable }> = ({ table }) => (
  <div className="space-y-1.5">
    {table.title && (
      <p className="text-[11px] font-bold uppercase tracking-wider text-teal-900">
        {table.title}
      </p>
    )}
    <div className="overflow-x-auto rounded-xl border border-teal-200/80 bg-white shadow-2xs">
      <table className="w-full border-collapse text-left text-xs sm:text-[13.5px]">
        <thead>
          <tr className="bg-gradient-to-r from-teal-700 to-emerald-700 text-white">
            {table.headers.map((h, hi) => (
              <th key={hi} className="px-3.5 py-2 font-semibold whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {table.rows.map((row, ri) => (
            <tr
              key={ri}
              className={ri % 2 === 1 ? 'bg-teal-50/35' : 'bg-white'}
            >
              {row.map((cell, ci) => (
                <td
                  key={ci}
                  className={`px-3.5 py-2 align-top leading-relaxed ${
                    ci === 0 ? 'font-semibold text-slate-900' : 'text-slate-700'
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export const BanglaLessonReader: React.FC<BanglaLessonReaderProps> = ({
  chapter,
  masteredFlashcardIds,
  onToggleFlashcardMastered,
  onStartMcq,
  onMarkStudiedToday,
  onBack,
  backLabel = 'Back to Bangla Easy Book',
  prevChapter,
  nextChapter,
  onOpenChapter,
  onProgressChange,
}) => {
  const lesson = chapter.literatureLesson!;
  const [layoutMode, setLayoutMode] = useState<'scroll' | 'focus'>('scroll');
  const [focusIdx, setFocusIdx] = useState(0);
  const [showEnglish, setShowEnglish] = useState(true);
  const [fontSize, setFontSize] = useState<FontSize>('large');
  const [glossarySearch, setGlossarySearch] = useState('');
  const [openQaIndices, setOpenQaIndices] = useState<number[]>([0]);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [understoodIds, setUnderstoodIds] = useState<string[]>(
    () => loadUnderstoodMap()[chapter.id] ?? []
  );

  useEffect(() => {
    setUnderstoodIds(loadUnderstoodMap()[chapter.id] ?? []);
    setFocusIdx(0);
    setCardIndex(0);
    setFlipped(false);
    setOpenQaIndices([0]);
    const onCloud = () => setUnderstoodIds(loadUnderstoodMap()[chapter.id] ?? []);
    window.addEventListener('jobprep-cloud-restored', onCloud);
    return () => window.removeEventListener('jobprep-cloud-restored', onCloud);
  }, [chapter.id]);

  const toggleUnderstood = (segId: string) => {
    setUnderstoodIds((prev) => {
      const next = prev.includes(segId)
        ? prev.filter((id) => id !== segId)
        : [...prev, segId];
      const allMap = loadUnderstoodMap();
      allMap[chapter.id] = next;
      saveUnderstoodMap(allMap);
      onProgressChange?.();
      return next;
    });
  };

  const toggleQa = (idx: number) => {
    setOpenQaIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const segments = lesson.segments ?? [];
  const safeFocusIdx = Math.min(focusIdx, Math.max(0, segments.length - 1));
  const cards = chapter.flashcards ?? [];
  const currentCard = cards[cardIndex];
  const isCardMastered = currentCard ? masteredFlashcardIds.includes(currentCard.id) : false;

  const understoodCount = segments.filter((s, i) =>
    understoodIds.includes(s.id || `seg-${i + 1}`)
  ).length;
  const pctDone = segments.length > 0 ? Math.round((understoodCount / segments.length) * 100) : 0;

  const origFontCls =
    fontSize === 'xl'
      ? 'text-[19px] leading-[1.95]'
      : fontSize === 'large'
      ? 'text-[16.5px] leading-[1.85]'
      : 'text-[15px] leading-[1.75]';

  const bodyFontCls =
    fontSize === 'xl'
      ? 'text-[17.5px] leading-[1.85]'
      : fontSize === 'large'
      ? 'text-[15.5px] leading-[1.8]'
      : 'text-[14.5px] leading-[1.75]';

  const filteredGlossary = useMemo(() => {
    const q = glossarySearch.trim().toLowerCase();
    if (!q) return lesson.glossary ?? [];
    return (lesson.glossary ?? []).filter(
      (g) => g.word.toLowerCase().includes(q) || g.meaning.toLowerCase().includes(q)
    );
  }, [lesson.glossary, glossarySearch]);

  const kindLabel =
    lesson.kind === 'poem'
      ? 'কবিতা (Poem)'
      : lesson.kind === 'prose'
      ? 'গদ্য (Prose)'
      : 'ব্যাকরণ সহজ পাঠ (Tutor Book)';

  const renderSegmentCard = (seg: (typeof segments)[number], idx: number) => {
    const segKey = seg.id || `seg-${idx + 1}`;
    const isDone = understoodIds.includes(segKey);
    const hasBreakdowns = Array.isArray(seg.wordBreakdowns) && seg.wordBreakdowns.length > 0;

    return (
      <article
        key={segKey}
        className={`rounded-2xl border overflow-hidden shadow-xs transition ${
          isDone
            ? 'border-emerald-300 bg-emerald-50/15 ring-1 ring-emerald-200/60'
            : 'border-slate-200/90 bg-white'
        }`}
      >
        {/* Header Bar with "বুঝেছি! ✓" Toggle */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3 ${
            isDone
              ? 'border-emerald-200/70 bg-emerald-50/70'
              : 'border-slate-100 bg-slate-50/80'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold text-white shadow-2xs ${
                isDone ? 'bg-emerald-600' : 'bg-gradient-to-br from-teal-700 to-indigo-700'
              }`}
            >
              {idx + 1}
            </span>
            <h3 className="text-[15px] font-bold text-slate-900 truncate">
              {seg.heading || `অংশ ${idx + 1}`}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => toggleUnderstood(segKey)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
              isDone
                ? 'border-emerald-400 bg-emerald-600 text-white shadow-2xs'
                : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-400 hover:text-emerald-700'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {isDone ? 'বুঝেছি! ✓' : 'বুঝেছি চিহ্ন দাও'}
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* 1. Original Book Quote */}
          <div className="rounded-2xl border border-amber-200/90 border-l-4 border-l-amber-500 bg-[#FFFDF7] p-4 sm:p-5 space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
              <BookOpen className="h-3 w-3" />
              মূল বইয়ের অংশ
            </span>
            <p className={`text-slate-900 whitespace-pre-line font-medium ${origFontCls}`}>
              {seg.original}
            </p>
          </div>

          {/* 2. Cheerful Simple Tutor Explanation */}
          <div className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50/60 via-teal-50/35 to-white p-4 sm:p-5 space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-700 px-2.5 py-0.5 text-[10px] font-bold text-white">
              <Sparkles className="h-3 w-3" />
              একদম সহজ করে বুঝি
            </span>
            <p className={`text-slate-800 whitespace-pre-line ${bodyFontCls}`}>
              {seg.simpleBangla}
            </p>

            {showEnglish && seg.englishHint && (
              <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/75 px-3.5 py-2 text-xs text-indigo-950 flex items-start gap-2">
                <Globe className="h-3.5 w-3.5 shrink-0 mt-0.5 text-indigo-600" />
                <span className="leading-relaxed">
                  <strong>English Gist:</strong> {seg.englishHint}
                </span>
              </div>
            )}
          </div>

          {/* 3. Numbered Hard-Word Breakdowns (Exact ChatGPT-Tutor Style!) */}
          {hasBreakdowns && (
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <HelpCircle className="h-3.5 w-3.5 text-indigo-600" />
                কঠিন শব্দ ভেঙে ভেঙে বুঝি:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {seg.wordBreakdowns!.map((wb, wi) => (
                  <div
                    key={wi}
                    className="rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50/50 via-white to-white p-3.5 space-y-1.5 shadow-2xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-indigo-600 font-mono text-[10px] font-bold text-white">
                        {wi + 1}
                      </span>
                      <span className="text-sm font-bold text-indigo-950">
                        {wb.word} মানে কী?
                      </span>
                    </div>
                    <p className="text-[13px] text-slate-800 leading-relaxed pl-7">
                      {wb.meaning}
                    </p>
                    {wb.example && (
                      <div className="ml-7 rounded-lg bg-amber-50/80 border border-amber-200/70 px-2.5 py-1.5 text-xs text-amber-950 leading-relaxed">
                        <strong>উদাহরণ:</strong> {wb.example}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Fallback compact hard-word chips if no detailed breakdowns */}
          {!hasBreakdowns && seg.hardWords && seg.hardWords.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {seg.hardWords.map((hw, hIdx) => (
                <span
                  key={hIdx}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
                >
                  <strong className="text-teal-900">{hw.word}</strong>
                  <span className="text-slate-400">=</span>
                  <span>{hw.meaning}</span>
                </span>
              ))}
            </div>
          )}

          {/* 4. Side-by-Side Comparison Table */}
          {seg.comparisonTable && seg.comparisonTable.rows.length > 0 && (
            <StyledTutorTable table={seg.comparisonTable} />
          )}

          {/* 5. Memory Trick + One-Line Exam Answer Strip */}
          {(seg.memoryTrick || seg.oneLineExamAnswer) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              {seg.memoryTrick && (
                <div className="rounded-xl border border-amber-300/80 bg-gradient-to-r from-amber-50 via-orange-50/60 to-yellow-50/50 p-4 space-y-1 shadow-2xs">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                    <Lightbulb className="h-3.5 w-3.5 text-amber-600" />
                    BCS মনে রাখার সূত্র
                  </div>
                  <p className="text-base font-extrabold text-amber-950 tracking-wide">
                    {seg.memoryTrick.formula}
                  </p>
                  <p className="text-xs text-amber-900 leading-relaxed">
                    {seg.memoryTrick.decode}
                  </p>
                </div>
              )}

              {seg.oneLineExamAnswer && (
                <div className="rounded-xl border border-emerald-300/80 bg-gradient-to-r from-emerald-50 via-teal-50/50 to-white p-4 space-y-1 shadow-2xs">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                    <Target className="h-3.5 w-3.5 text-emerald-600" />
                    এক লাইনের পরীক্ষার উত্তর
                  </div>
                  <p className="text-[13.5px] font-semibold text-emerald-950 leading-relaxed">
                    {seg.oneLineExamAnswer}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {backLabel}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onMarkStudiedToday(chapter.id)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
            Log Studied Today
          </button>
          {chapter.mcqs.length > 0 && (
            <button
              onClick={() => onStartMcq(chapter)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              Take MCQ ({chapter.mcqs.length})
            </button>
          )}
        </div>
      </div>

      {/* Cheerful Hero Banner with Reading Progress */}
      <section className="rounded-2xl bg-gradient-to-r from-teal-800 via-emerald-800 to-indigo-900 p-6 sm:p-7 text-white shadow-sm space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="rounded-full bg-white/15 border border-white/25 px-3 py-0.5 font-semibold text-white">
            {kindLabel}
          </span>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-emerald-100">
            {lesson.author}
          </span>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-amber-200">
            {lesson.bookPages}
          </span>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug">
            {lesson.title}
          </h1>
          <p className="text-sm text-emerald-100/90 mt-1.5 leading-relaxed">
            আনন্দের সাথে গল্পের মতো পড়ো! প্রতিটি কঠিন শব্দ ভেঙে বোঝানো আছে, সাথে আছে ছক, শর্টকাট সূত্র ও এক লাইনের পরীক্ষার উত্তর।
          </p>
        </div>

        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-teal-100">
              পড়ার অগ্রগতি: {understoodCount} / {segments.length} অংশ বুঝেছো
            </span>
            <span className="font-mono text-amber-200">{pctDone}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-300 via-emerald-300 to-teal-200 transition-all duration-300"
              style={{ width: `${pctDone}%` }}
            />
          </div>
        </div>
      </section>

      {/* Before-You-Read Anchor Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/90 via-sky-50/40 to-white p-5 space-y-2 shadow-2xs">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-950">
              ৩০ সেকেন্ডে পুরো পরিচ্ছেদ বুঝে নাও
            </h2>
          </div>
          <p className="text-[14.5px] text-slate-800 leading-relaxed whitespace-pre-line">
            {lesson.storyOverview}
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200/90 bg-gradient-to-br from-amber-50/85 via-yellow-50/35 to-white p-5 space-y-2 shadow-2xs">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-amber-600 text-white">
              <Lightbulb className="h-3.5 w-3.5" />
            </span>
            <h2 className="text-xs font-bold uppercase tracking-wider text-amber-950">
              মনে রাখার শর্টকাট ও মূল সূত্র
            </h2>
          </div>
          <p className="text-[14.5px] text-slate-800 leading-relaxed whitespace-pre-line">
            {lesson.authorBioSimple}
          </p>
        </div>
      </div>

      {/* Reading Comfort Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-2xs">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
          <button
            type="button"
            onClick={() => setLayoutMode('scroll')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer transition ${
              layoutMode === 'scroll'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ScrollText className="h-3.5 w-3.5" />
            সব অংশ একসাথে
          </button>
          <button
            type="button"
            onClick={() => setLayoutMode('focus')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer transition ${
              layoutMode === 'focus'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Focus (১টি করে)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowEnglish((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer transition ${
              showEnglish
                ? 'border-indigo-300 bg-indigo-50 text-indigo-800'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            English Gist: {showEnglish ? 'ON' : 'OFF'}
          </button>
          <div className="inline-flex items-center gap-0.5 rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold">
            {(['normal', 'large', 'xl'] as FontSize[]).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setFontSize(sz)}
                className={`rounded px-2 py-0.5 cursor-pointer transition ${
                  fontSize === sz
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {sz === 'normal' ? 'A' : sz === 'large' ? 'A+' : 'A++'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Segments */}
      {layoutMode === 'focus' && segments.length > 0 ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              অংশ <strong>{safeFocusIdx + 1}</strong> / {segments.length}
            </span>
            <div className="flex flex-wrap gap-1">
              {segments.map((s, i) => {
                const done = understoodIds.includes(s.id || `seg-${i + 1}`);
                return (
                  <button
                    key={i}
                    onClick={() => setFocusIdx(i)}
                    className={`h-7 w-7 rounded-lg font-mono text-[11px] font-bold cursor-pointer transition ${
                      i === safeFocusIdx
                        ? 'bg-indigo-600 text-white'
                        : done
                        ? 'bg-emerald-100 border border-emerald-300 text-emerald-800'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {renderSegmentCard(segments[safeFocusIdx], safeFocusIdx)}

          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
            <button
              disabled={safeFocusIdx <= 0}
              onClick={() => {
                setFocusIdx((p) => Math.max(0, p - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              আগের অংশ
            </button>
            <button
              disabled={safeFocusIdx >= segments.length - 1}
              onClick={() => {
                setFocusIdx((p) => Math.min(segments.length - 1, p + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-40 cursor-pointer"
            >
              পরের অংশ
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {segments.map((seg, idx) => renderSegmentCard(seg, idx))}
        </div>
      )}

      {/* Celebratory Banner when 100% understood! */}
      {segments.length > 0 && understoodCount === segments.length && (
        <div className="rounded-2xl border border-emerald-300 bg-gradient-to-r from-emerald-50 via-teal-50 to-amber-50 p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-emerald-950">
                দারুণ! এই পরিচ্ছেদের সব অংশ শেষ করেছো!
              </h3>
              <p className="text-xs text-emerald-800">
                এবার নিচের প্রশ্নোত্তর আর MCQ দিয়ে নিজেকে যাচাই করে নাও।
              </p>
            </div>
          </div>
          {chapter.mcqs.length > 0 && (
            <button
              onClick={() => onStartMcq(chapter)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              Take Quiz ({chapter.mcqs.length})
            </button>
          )}
        </div>
      )}

      {/* Interactive Tutor Q&A Cards ("শিক্ষকের সাথে প্রশ্নোত্তর") */}
      {lesson.quickQAs && lesson.quickQAs.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <HelpCircle className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                শিক্ষকের সাথে প্রশ্নোত্তর (Tap to Reveal Answer)
              </h2>
              <p className="text-xs text-slate-500">
                পরীক্ষায় বারবার আসা গুরুত্বপূর্ণ প্রশ্নগুলো সহজ ব্যাখ্যাসহ — ক্লিক করে উত্তর দেখো!
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {lesson.quickQAs.map((qa, qi) => {
              const isOpen = openQaIndices.includes(qi);
              return (
                <div
                  key={qi}
                  className="rounded-2xl border border-indigo-200/80 bg-white overflow-hidden shadow-2xs"
                >
                  <button
                    type="button"
                    onClick={() => toggleQa(qi)}
                    className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-indigo-50/40 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-100 font-mono text-xs font-bold text-indigo-800">
                        Q{qi + 1}
                      </span>
                      <span className="text-sm sm:text-[15px] font-bold text-slate-900 leading-snug">
                        {qa.question}
                      </span>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-indigo-600" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="border-t border-indigo-100 bg-gradient-to-br from-indigo-50/35 via-white to-white p-5 space-y-3.5">
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-sm font-bold text-emerald-950">
                        উত্তর: {qa.shortAnswer}
                      </div>
                      <p className="text-[14.5px] text-slate-800 leading-relaxed whitespace-pre-line">
                        {qa.simpleExplain}
                      </p>
                      {qa.table && qa.table.rows.length > 0 && (
                        <StyledTutorTable table={qa.table} />
                      )}
                      {qa.trick && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50/85 px-3.5 py-2.5 text-xs text-amber-950 flex items-start gap-2">
                          <Lightbulb className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                          <span>
                            <strong>মনে রাখার ট্রিক:</strong> {qa.trick}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Central Theme */}
      {lesson.centralTheme && (
        <section className="rounded-2xl border border-teal-200 border-l-4 border-l-teal-600 bg-gradient-to-br from-teal-50/45 via-white to-white p-5 sm:p-6 space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-teal-900">
            মূল কথা ও সারসংক্ষেপ (এক নজরে)
          </h2>
          <p className="text-[15px] text-slate-800 leading-relaxed whitespace-pre-line">
            {lesson.centralTheme}
          </p>
        </section>
      )}

      {/* Exam Takeaways + Glossary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {lesson.examTakeaways && lesson.examTakeaways.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-2xs">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              বিসিএস ও চাকরির পরীক্ষার গুরুত্বপূর্ণ তথ্য
            </h2>
            <ul className="space-y-2">
              {lesson.examTakeaways.map((t, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 rounded-xl bg-slate-50/90 border border-slate-100 px-3.5 py-2.5 text-sm text-slate-800 leading-relaxed"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-teal-700 font-mono text-[10px] font-bold text-white">
                    {i + 1}
                  </span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {lesson.glossary && lesson.glossary.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                শব্দার্থ ও পরিভাষা ({lesson.glossary.length})
              </h2>
              <div className="relative w-40">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={glossarySearch}
                  onChange={(e) => setGlossarySearch(e.target.value)}
                  placeholder="খুঁজুন..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-7 pr-2 py-1 text-[11px] focus:border-teal-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-96 overflow-y-auto pr-1">
              {filteredGlossary.map((g, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-100 bg-amber-50/40 px-3 py-2 text-xs leading-relaxed"
                >
                  <strong className="text-slate-900">{g.word}</strong>
                  <p className="text-slate-600 mt-0.5">{g.meaning}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Flashcards + Bottom Quiz CTA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Active-Recall Flashcards
            </h2>
            {cards.length > 0 && (
              <span className="text-xs font-mono text-slate-400">
                {cardIndex + 1} / {cards.length}
              </span>
            )}
          </div>
          {currentCard ? (
            <>
              <div
                onClick={() => setFlipped(!flipped)}
                className="min-h-40 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/70 p-5 flex flex-col justify-between transition hover:border-teal-400"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-semibold uppercase text-teal-700">
                    {flipped ? 'উত্তর' : currentCard.tag ?? 'প্রশ্ন'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <RotateCw className="h-3 w-3" /> Flip
                  </span>
                </div>
                {!flipped ? (
                  <p className="my-4 text-base font-semibold text-slate-900 leading-relaxed">
                    {currentCard.front}
                  </p>
                ) : (
                  <div className="my-3 space-y-2">
                    <p className="text-sm font-semibold text-teal-900 leading-relaxed">
                      {currentCard.back}
                    </p>
                    {currentCard.mnemonic && (
                      <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                        {currentCard.mnemonic}
                      </p>
                    )}
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setFlipped(false);
                      setCardIndex((p) => (p - 1 + cards.length) % cards.length);
                    }}
                    className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Prev
                  </button>
                  <button
                    onClick={() => {
                      setFlipped(false);
                      setCardIndex((p) => (p + 1) % cards.length);
                    }}
                    className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
                <button
                  onClick={() => onToggleFlashcardMastered(currentCard.id)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-xs font-medium cursor-pointer ${
                    isCardMastered
                      ? 'border-teal-300 bg-teal-50 text-teal-800'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {isCardMastered ? 'Mastered' : 'Mark Mastered'}
                </button>
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-400">No flashcards added yet.</p>
          )}
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-teal-700 to-emerald-800 p-6 text-white flex flex-col justify-between space-y-4">
          <div className="space-y-1.5">
            <h3 className="text-base font-bold">পড়া শেষ? এবার কুইজ খেলো!</h3>
            <p className="text-xs text-teal-100 leading-relaxed">
              এই পরিচ্ছেদের {chapter.mcqs.length}টি অনুশীলনী ও গুরুত্বপূর্ণ MCQ দিয়ে যাচাই করো। কঠিন প্রশ্নগুলো এক ক্লিকে **Add to Revision** করে রেখো!
            </p>
          </div>
          {chapter.mcqs.length > 0 && (
            <button
              onClick={() => onStartMcq(chapter)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-teal-900 hover:bg-teal-50 cursor-pointer shadow-xs"
            >
              <Play className="h-4 w-4" />
              Start Lesson MCQ ({chapter.mcqs.length})
            </button>
          )}
        </div>
      </div>

      {/* Flip to Prev / Next Chapter */}
      {(prevChapter || nextChapter) && onOpenChapter && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-2xs">
          {prevChapter ? (
            <button
              onClick={() => onOpenChapter(prevChapter)}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-teal-700 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="text-left">
                <span className="block text-[10px] text-slate-400">আগের পরিচ্ছেদ</span>
                {prevChapter.title.split('(')[0].trim()}
              </span>
            </button>
          ) : (
            <div />
          )}

          {nextChapter && (
            <button
              onClick={() => onOpenChapter(nextChapter)}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
            >
              <span className="text-right">
                <span className="block text-[10px] text-slate-300">পরের পরিচ্ছেদ</span>
                {nextChapter.title.split('(')[0].trim()}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
