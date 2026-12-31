import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  LayoutGrid,
  Lightbulb,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  SquareStack,
} from 'lucide-react';
import { StudyChapter, VisualStudyCard } from '../types';

interface VisualPhraseDeckProps {
  chapter: StudyChapter;
  finishedVisualCardIds: string[];
  onToggleCardFinished: (cardId: string) => void;
  onSetCardsFinished: (cardIds: string[], finished: boolean) => void;
  onStartMcq: (chapter: StudyChapter) => void;
  onMarkStudiedToday: (chapterId: string) => void;
  onBack: () => void;
}

function renderHighlightedTerm(card: VisualStudyCard) {
  const prep = card.prepositionHighlight?.trim();
  if (!prep) return <span>{card.term}</span>;
  const escaped = prep.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = card.term.split(new RegExp(`(\\b${escaped}\\b)`, 'gi'));
  if (parts.length <= 1) {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{card.term}</span>
        <span className="rounded-md bg-indigo-100 border border-indigo-200 px-1.5 py-0.5 text-xs font-bold text-indigo-800">
          {prep}
        </span>
      </span>
    );
  }
  return (
    <span>
      {parts.map((part, i) =>
        part.toLowerCase() === prep.toLowerCase() ? (
          <span
            key={i}
            className="mx-0.5 inline-block rounded-md bg-indigo-100 border border-indigo-300 px-1.5 py-0.5 text-indigo-900 font-bold"
          >
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
}

function renderHighlightedExample(example: string, prep?: string) {
  if (!prep) return example;
  const tokens = prep
    .split(/[,/]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
  if (tokens.length === 0) return example;
  const pattern = tokens
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
  const regex = new RegExp(`(\\b(?:${pattern})\\b)`, 'gi');
  const parts = example.split(regex);
  return parts.map((part, i) =>
    tokens.some((t) => t.toLowerCase() === part.toLowerCase()) ? (
      <mark
        key={i}
        className="rounded bg-indigo-100 px-1 py-0.5 font-semibold text-indigo-900"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}

export const VisualPhraseDeck: React.FC<VisualPhraseDeckProps> = ({
  chapter,
  finishedVisualCardIds,
  onToggleCardFinished,
  onSetCardsFinished,
  onStartMcq,
  onMarkStudiedToday,
  onBack,
}) => {
  const cards = chapter.visualCards ?? [];
  const [filter, setFilter] = useState<'all' | 'todo' | 'done'>('all');
  const [search, setSearch] = useState('');
  const [hideMeanings, setHideMeanings] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [viewMode, setViewMode] = useState<'grid' | 'focus'>('grid');
  const [focusIndex, setFocusIndex] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);

  const finishedSet = useMemo(
    () => new Set(finishedVisualCardIds),
    [finishedVisualCardIds]
  );

  const totalCount = cards.length;
  const doneCount = useMemo(
    () => cards.reduce((acc, c) => acc + (finishedSet.has(c.id) ? 1 : 0), 0),
    [cards, finishedSet]
  );
  const progressPct =
    totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cards.filter((c) => {
      const isDone = finishedSet.has(c.id);
      if (filter === 'todo' && isDone) return false;
      if (filter === 'done' && !isDone) return false;
      if (!q) return true;
      return (
        c.term.toLowerCase().includes(q) ||
        c.simpleMeaning.toLowerCase().includes(q) ||
        c.banglaMeaning.toLowerCase().includes(q) ||
        c.simpleExplanation.toLowerCase().includes(q) ||
        (c.category ?? '').toLowerCase().includes(q)
      );
    });
  }, [cards, filter, search, finishedSet]);

  const safeFocusIndex = Math.min(
    focusIndex,
    Math.max(0, filteredCards.length - 1)
  );
  const activeCard = filteredCards[safeFocusIndex] ?? null;

  useEffect(() => {
    if (viewMode !== 'focus') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'ArrowRight') {
        setFocusIndex((i) => Math.min(filteredCards.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setFocusIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, filteredCards.length]);

  const jumpToNextUnfinished = () => {
    const firstTodo = filteredCards.findIndex((c) => !finishedSet.has(c.id));
    if (firstTodo >= 0) {
      setFocusIndex(firstTodo);
      setViewMode('focus');
      return;
    }
    const globalTodo = cards.findIndex((c) => !finishedSet.has(c.id));
    if (globalTodo >= 0) {
      setFilter('all');
      setSearch('');
      setFocusIndex(globalTodo);
      setViewMode('focus');
    }
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const heroSrc = chapter.heroImageUrl
    ? `${import.meta.env.BASE_URL}${chapter.heroImageUrl.replace(/^\/+/, '')}`
    : null;

  const isIdiomDeck = chapter.partId === 'english-idioms';
  const accentPillClass = isIdiomDeck
    ? 'border-amber-200 bg-amber-50 text-amber-800'
    : 'border-indigo-200 bg-indigo-50 text-indigo-800';

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {isIdiomDeck ? 'Idioms & Phrases' : 'Appropriate Prepositions'}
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

      {/* Illustrated Hero Card + Daily Checkpoint Progress */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        {heroSrc && (
          <div className="relative h-40 w-full overflow-hidden bg-slate-100 sm:h-52">
            <img
              src={heroSrc}
              alt={chapter.title}
              className="h-full w-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/65 via-slate-900/20 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-2 text-white">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-slate-900">
                  <Sparkles className="h-3 w-3 text-amber-500" />
                  {isIdiomDeck ? 'Visual Idioms Deck' : 'Visual Prepositions Deck'}
                </span>
                <h1 className="mt-1.5 text-lg font-bold leading-snug sm:text-2xl drop-shadow-sm">
                  {chapter.title}
                </h1>
              </div>
              <span className="rounded-xl bg-emerald-500/95 px-3 py-1 text-xs font-bold text-white shadow">
                {doneCount} / {totalCount} Finished ({progressPct}%)
              </span>
            </div>
          </div>
        )}

        <div className="p-5 sm:p-6 space-y-4">
          {!heroSrc && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-semibold ${accentPillClass}`}>
                  {isIdiomDeck ? 'Visual Idioms Deck' : 'Visual Prepositions Deck'}
                </span>
                <h1 className="mt-2 text-xl font-semibold text-slate-900 sm:text-2xl">
                  {chapter.title}
                </h1>
              </div>
              <span className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
                {doneCount} / {totalCount} Finished ({progressPct}%)
              </span>
            </div>
          )}

          <p className="text-sm text-slate-600">{chapter.subtitle}</p>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-500">
                Daily Checkpoint: <strong className="text-emerald-700">{doneCount} done</strong> •{' '}
                <strong className="text-amber-700">{Math.max(0, totalCount - doneCount)} left</strong>
                {doneCount === totalCount && totalCount > 0 && ' — All finished!'}
              </span>

              <div className="flex flex-wrap items-center gap-2">
                {doneCount < totalCount && (
                  <button
                    type="button"
                    onClick={jumpToNextUnfinished}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                  >
                    Next Unfinished
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
                {doneCount < totalCount && (
                  <button
                    type="button"
                    onClick={() =>
                      onSetCardsFinished(
                        cards.map((c) => c.id),
                        true
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                  >
                    <CheckCheck className="h-3 w-3" />
                    Mark All Done
                  </button>
                )}
                {doneCount > 0 &&
                  (!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset Checkpoints
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px]">
                      <span className="font-medium text-rose-800">Reset all?</span>
                      <button
                        type="button"
                        onClick={() => {
                          onSetCardsFinished(
                            cards.map((c) => c.id),
                            false
                          );
                          setConfirmReset(false);
                        }}
                        className="font-bold text-rose-700 hover:underline cursor-pointer"
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="text-slate-600 hover:underline cursor-pointer"
                      >
                        Cancel
                      </button>
                    </span>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `All (${totalCount})` },
              { id: 'todo', label: `To Study (${totalCount - doneCount})` },
              { id: 'done', label: `Finished ✓ (${doneCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setFilter(tab.id);
                setFocusIndex(0);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                filter === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setFocusIndex(0);
              }}
              placeholder="Search words..."
              className="w-40 rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none sm:w-48"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setHideMeanings((v) => !v);
              setRevealedIds({});
            }}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              hideMeanings
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {hideMeanings ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {hideMeanings ? 'Self-Test ON' : 'Hide Meanings'}
          </button>

          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('focus')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                viewMode === 'focus'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <SquareStack className="h-3.5 w-3.5" />
              Focus
            </button>
          </div>
        </div>
      </div>

      {/* Empty Filter State */}
      {filteredCards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-800">No cards match this filter.</p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setSearch('');
            }}
            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white cursor-pointer"
          >
            Show All {totalCount} Cards
          </button>
        </div>
      ) : viewMode === 'focus' && activeCard ? (
        /* FOCUS MODE (1-by-1) */
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              Card <strong className="text-slate-900">{safeFocusIndex + 1}</strong> of{' '}
              {filteredCards.length}
            </span>
            <span className="hidden sm:inline">Tip: Use ← / → arrow keys</span>
          </div>

          {(() => {
            const isDone = finishedSet.has(activeCard.id);
            const isHidden = hideMeanings && !revealedIds[activeCard.id];
            return (
              <div
                className={`rounded-3xl border-2 p-6 sm:p-8 shadow-sm transition space-y-5 ${
                  isDone
                    ? 'border-emerald-300 bg-emerald-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {activeCard.visualSceneIcon && (
                        <span className="text-2xl leading-none" role="img" aria-label="scene">
                          {activeCard.visualSceneIcon}
                        </span>
                      )}
                      {activeCard.category && (
                        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${accentPillClass}`}>
                          {activeCard.category}
                        </span>
                      )}
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 leading-snug">
                      {renderHighlightedTerm(activeCard)}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleCardFinished(activeCard.id)}
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      isDone
                        ? 'border-emerald-400 bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-400 hover:text-emerald-700'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    {isDone ? 'Finished' : 'Mark Done'}
                  </button>
                </div>

                {isHidden ? (
                  <button
                    type="button"
                    onClick={() => toggleReveal(activeCard.id)}
                    className="w-full rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/70 py-10 text-sm font-semibold text-amber-900 hover:bg-amber-100/70 cursor-pointer"
                  >
                    Tap to reveal simple meaning, Bangla &amp; memory picture
                  </button>
                ) : (
                  <div className="space-y-3.5">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-teal-200/80 bg-teal-50/60 p-3.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-teal-700">
                          Simple Meaning
                        </p>
                        <p className="mt-1 text-base font-semibold text-slate-900">
                          {activeCard.simpleMeaning}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/60 p-3.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                          সহজ বাংলা অর্থ
                        </p>
                        <p className="mt-1 text-base font-semibold text-slate-900">
                          {activeCard.banglaMeaning}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Simple Explanation (In Easy Words)
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-700">
                        {activeCard.simpleExplanation}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-amber-200/90 bg-amber-50/75 p-4 flex items-start gap-2.5">
                      <Lightbulb className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                          Memory Picture
                        </p>
                        <p className="mt-0.5 text-sm leading-relaxed text-amber-950">
                          {activeCard.memoryPicture}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-sky-200/70 bg-sky-50/50 p-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-sky-700">
                        Example
                      </p>
                      <p className="mt-1 text-sm italic text-slate-800 leading-relaxed">
                        &ldquo;{renderHighlightedExample(activeCard.example, activeCard.prepositionHighlight)}&rdquo;
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              disabled={safeFocusIndex === 0}
              onClick={() => setFocusIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </button>

            <button
              type="button"
              onClick={() => {
                if (!finishedSet.has(activeCard.id)) {
                  onToggleCardFinished(activeCard.id);
                }
                if (safeFocusIndex < filteredCards.length - 1) {
                  setFocusIndex((i) => i + 1);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              Mark Finished &amp; Next
            </button>

            <button
              type="button"
              disabled={safeFocusIndex >= filteredCards.length - 1}
              onClick={() => setFocusIndex((i) => Math.min(filteredCards.length - 1, i + 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 disabled:opacity-40 cursor-pointer"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        /* VISUAL GRID VIEW */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredCards.map((card, idx) => {
            const isDone = finishedSet.has(card.id);
            const isHidden = hideMeanings && !revealedIds[card.id];
            return (
              <article
                key={card.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition space-y-3.5 ${
                  isDone
                    ? 'border-emerald-300 bg-emerald-50/45 shadow-2xs'
                    : 'border-slate-200 bg-white hover:border-teal-300 shadow-2xs'
                }`}
              >
                <div className="space-y-3">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[11px] font-semibold text-slate-400">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        {card.visualSceneIcon && (
                          <span className="text-lg leading-none" role="img" aria-label="icon">
                            {card.visualSceneIcon}
                          </span>
                        )}
                        {card.category && (
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${accentPillClass}`}>
                            {card.category}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 leading-snug">
                        {renderHighlightedTerm(card)}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleCardFinished(card.id)}
                      className={`shrink-0 inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                        isDone
                          ? 'border-emerald-500 bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-400 hover:text-emerald-700'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      {isDone ? 'Finished' : 'Done'}
                    </button>
                  </div>

                  {/* Body (tap-to-reveal in self-test mode) */}
                  {isHidden ? (
                    <button
                      type="button"
                      onClick={() => toggleReveal(card.id)}
                      className="w-full rounded-xl border border-dashed border-amber-300 bg-amber-50/70 py-6 text-xs font-semibold text-amber-900 hover:bg-amber-100/70 cursor-pointer"
                    >
                      Tap to reveal meaning &amp; explanation
                    </button>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap gap-2 text-xs">
                        <span className="rounded-lg bg-teal-50 border border-teal-200/80 px-2.5 py-1 font-semibold text-teal-900">
                          {card.simpleMeaning}
                        </span>
                        <span className="rounded-lg bg-indigo-50 border border-indigo-200/80 px-2.5 py-1 font-semibold text-indigo-900">
                          {card.banglaMeaning}
                        </span>
                      </div>

                      <p className="text-xs leading-relaxed text-slate-700">
                        <strong className="text-slate-900">Easy way:</strong>{' '}
                        {card.simpleExplanation}
                      </p>

                      <div className="rounded-xl bg-amber-50/80 border border-amber-200/70 px-3 py-2 text-xs text-amber-950 flex items-start gap-2">
                        <Lightbulb className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{card.memoryPicture}</span>
                      </div>

                      <p className="rounded-xl bg-sky-50/55 border border-sky-200/60 px-3 py-2 text-xs italic text-slate-800 leading-relaxed">
                        &ldquo;{renderHighlightedExample(card.example, card.prepositionHighlight)}&rdquo;
                      </p>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Quick Summary Points Footer */}
      {chapter.summaryPoints.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Quick Revision Takeaways
          </h3>
          <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-5">
            {chapter.summaryPoints.map((pt, i) => (
              <li key={i} className="leading-relaxed">
                {pt}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
