import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Globe,
  Lightbulb,
  Maximize2,
  Play,
  RotateCw,
  Search,
  Sparkles,
} from 'lucide-react';
import { StudyChapter } from '../types';

interface BanglaLessonReaderProps {
  chapter: StudyChapter;
  masteredFlashcardIds: string[];
  onToggleFlashcardMastered: (cardId: string) => void;
  onStartMcq: (chapter: StudyChapter) => void;
  onMarkStudiedToday: (chapterId: string) => void;
  onBack: () => void;
}

type FontSize = 'normal' | 'large' | 'xl';

export const BanglaLessonReader: React.FC<BanglaLessonReaderProps> = ({
  chapter,
  masteredFlashcardIds,
  onToggleFlashcardMastered,
  onStartMcq,
  onMarkStudiedToday,
  onBack,
}) => {
  const lesson = chapter.literatureLesson!;
  const [layoutMode, setLayoutMode] = useState<'side-by-side' | 'focus'>('side-by-side');
  const [focusIdx, setFocusIdx] = useState(0);
  const [showEnglish, setShowEnglish] = useState(true);
  const [fontSize, setFontSize] = useState<FontSize>('large');
  const [glossarySearch, setGlossarySearch] = useState('');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const segments = lesson.segments ?? [];
  const safeFocusIdx = Math.min(focusIdx, Math.max(0, segments.length - 1));
  const cards = chapter.flashcards ?? [];
  const currentCard = cards[cardIndex];
  const isCardMastered = currentCard ? masteredFlashcardIds.includes(currentCard.id) : false;

  const fontCls =
    fontSize === 'xl'
      ? 'text-[19px] leading-[1.95]'
      : fontSize === 'large'
      ? 'text-[16.5px] leading-[1.85]'
      : 'text-[15px] leading-[1.75]';

  const simpleFontCls =
    fontSize === 'xl'
      ? 'text-[17.5px] leading-[1.85]'
      : fontSize === 'large'
      ? 'text-[15.5px] leading-[1.8]'
      : 'text-[14px] leading-[1.7]';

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
      : 'ব্যাকরণ পরিচ্ছেদ (Grammar)';

  const renderSegmentCard = (seg: (typeof segments)[number], idx: number) => (
    <article
      key={seg.id || idx}
      className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-xs"
    >
      {/* Segment header bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-5 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-teal-700 font-mono text-[11px] font-bold text-white">
            {idx + 1}
          </span>
          <h3 className="text-sm font-bold text-slate-900">
            {seg.heading || `অনুচ্ছেদ ${idx + 1}`}
          </h3>
        </div>
        <span className="text-[11px] font-medium text-slate-400">
          {idx + 1} / {segments.length}
        </span>
      </div>

      {/* Dual-panel reading area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80">
        {/* LEFT: Original NCTB Book Paragraph */}
        <div className="bg-[#FFFDF7] p-5 sm:p-6 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-100/80 border border-amber-200 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-900">
              <BookOpen className="h-3 w-3" />
              মূল বইয়ের অংশ
            </span>
          </div>
          <p className={`text-slate-900 whitespace-pre-line font-medium ${fontCls}`}>
            {seg.original}
          </p>
        </div>

        {/* RIGHT: Easy Beginner Explanation */}
        <div className="bg-gradient-to-br from-teal-50/55 via-sky-50/35 to-white p-5 sm:p-6 space-y-3.5">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-teal-100 border border-teal-200 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-900">
            <Sparkles className="h-3 w-3" />
            সহজ বাংলায় ব্যাখ্যা (একদম সোজা!)
          </span>

          <p className={`text-slate-800 whitespace-pre-line ${simpleFontCls}`}>
            {seg.simpleBangla}
          </p>

          {showEnglish && seg.englishHint && (
            <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3.5 py-2.5 text-xs text-indigo-950 flex items-start gap-2">
              <Globe className="h-3.5 w-3.5 shrink-0 mt-0.5 text-indigo-600" />
              <span className="leading-relaxed">
                <strong>English Gist:</strong> {seg.englishHint}
              </span>
            </div>
          )}

          {seg.hardWords && seg.hardWords.length > 0 && (
            <div className="pt-1 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                কঠিন শব্দ / পরিভাষা
              </span>
              <div className="flex flex-wrap gap-1.5">
                {seg.hardWords.map((hw, hIdx) => (
                  <span
                    key={hIdx}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 shadow-2xs"
                  >
                    <strong className="text-teal-900">{hw.word}</strong>
                    <span className="text-slate-400">=</span>
                    <span>{hw.meaning}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Top Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Bangla Book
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
              Practice MCQ ({chapter.mcqs.length})
            </button>
          )}
        </div>
      </div>

      {/* Warm Literary Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-slate-900 via-teal-950 to-emerald-950 p-6 sm:p-7 text-white shadow-sm space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="rounded-full bg-teal-400/20 border border-teal-300/35 px-3 py-0.5 font-semibold text-teal-100">
            {kindLabel}
          </span>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-slate-200">
            {lesson.author}
          </span>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-amber-200">
            {lesson.bookPages}
          </span>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-emerald-200">
            {segments.length}টি সহজ অংশ • {chapter.mcqs.length} MCQ
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug">
          {lesson.title}
        </h1>
        <p className="text-sm text-teal-100/90 max-w-3xl leading-relaxed">
          প্রতিটি অনুচ্ছেদের পাশে একদম সহজ বাংলায় ব্যাখ্যা, ইংরেজি মানে আর কঠিন শব্দের অর্থ দেওয়া আছে — মুখস্থ না করে গল্পের মতো পড়ে বুঝে নাও!
        </p>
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

      {/* Reading Comfort Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-2xs">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
          <button
            type="button"
            onClick={() => setLayoutMode('side-by-side')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer transition ${
              layoutMode === 'side-by-side'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            Side-by-Side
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

          <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold">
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

      {/* Main Paragraph-by-Paragraph Reader */}
      {layoutMode === 'focus' && segments.length > 0 ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              অংশ <strong>{safeFocusIdx + 1}</strong> / {segments.length}
            </span>
            <div className="flex flex-wrap gap-1">
              {segments.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setFocusIdx(i)}
                  className={`h-6 w-6 rounded-md font-mono text-[11px] font-semibold cursor-pointer ${
                    i === safeFocusIdx
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>

          {renderSegmentCard(segments[safeFocusIdx], safeFocusIdx)}

          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
            <button
              disabled={safeFocusIdx <= 0}
              onClick={() => setFocusIdx((p) => Math.max(0, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              আগের অংশ
            </button>
            <button
              disabled={safeFocusIdx >= segments.length - 1}
              onClick={() => setFocusIdx((p) => Math.min(segments.length - 1, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-40 cursor-pointer"
            >
              পরের অংশ
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {segments.map((seg, idx) => renderSegmentCard(seg, idx))}
        </div>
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
              <div className="relative w-44">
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

      {/* Flashcards + Bottom CTA */}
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
            <h3 className="text-base font-bold">পড়া শেষ? এবার পরীক্ষা দাও!</h3>
            <p className="text-xs text-teal-100 leading-relaxed">
              এই পরিচ্ছেদের {chapter.mcqs.length}টি অনুশীলনী ও গুরুত্বপূর্ণ MCQ দিয়ে যাচাই করো কতটুকু মনে আছে। কঠিন প্রশ্নগুলো এক ক্লিকে **Add to Revision** করে রেখো!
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
    </div>
  );
};
