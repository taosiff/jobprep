import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  PenLine,
  Play,
  RotateCw,
} from 'lucide-react';
import { SUBJECT_META } from '../data/jobBlueprints';
import { StudyChapter } from '../types';
import { BanglaLessonReader } from './BanglaLessonReader';
import { MathAnalysisPanel } from './MathAnalysisPanel';
import { SimpleMarkdown } from './SimpleMarkdown';
import { VisualPhraseDeck } from './VisualPhraseDeck';

interface ChapterReaderViewProps {
  chapter: StudyChapter;
  masteredFlashcardIds: string[];
  finishedVisualCardIds: string[];
  onToggleFlashcardMastered: (cardId: string) => void;
  onToggleVisualCardFinished: (cardId: string) => void;
  onSetVisualCardsFinished: (cardIds: string[], finished: boolean) => void;
  onStartMcq: (chapter: StudyChapter) => void;
  onStartWritten: (chapter: StudyChapter) => void;
  onMarkStudiedToday: (chapterId: string) => void;
  onBack: () => void;
}

export const ChapterReaderView: React.FC<ChapterReaderViewProps> = ({
  chapter,
  masteredFlashcardIds,
  finishedVisualCardIds,
  onToggleFlashcardMastered,
  onToggleVisualCardFinished,
  onSetVisualCardsFinished,
  onStartMcq,
  onStartWritten,
  onMarkStudiedToday,
  onBack,
}) => {
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const cards = chapter.flashcards ?? [];
  const summaryPoints = chapter.summaryPoints ?? [];
  const quickRules = chapter.quickFormulasOrRules ?? [];
  const mcqs = chapter.mcqs ?? [];
  const written = chapter.written ?? [];
  const currentCard = cards[cardIndex];
  const isMastered = currentCard ? masteredFlashcardIds.includes(currentCard.id) : false;
  const subjMeta = SUBJECT_META[chapter.subject];

  if (chapter.literatureLesson) {
    return (
      <BanglaLessonReader
        chapter={chapter}
        masteredFlashcardIds={masteredFlashcardIds}
        onToggleFlashcardMastered={onToggleFlashcardMastered}
        onStartMcq={onStartMcq}
        onMarkStudiedToday={onMarkStudiedToday}
        onBack={onBack}
      />
    );
  }

  if (chapter.visualCards && chapter.visualCards.length > 0) {
    return (
      <VisualPhraseDeck
        chapter={chapter}
        finishedVisualCardIds={finishedVisualCardIds}
        onToggleCardFinished={onToggleVisualCardFinished}
        onSetCardsFinished={onSetVisualCardsFinished}
        onStartMcq={onStartMcq}
        onMarkStudiedToday={onMarkStudiedToday}
        onBack={onBack}
      />
    );
  }

  if (chapter.id === 'math-bcs-vs-iba-master-guide') {
    return (
      <div className="mx-auto max-w-5xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to {subjMeta.label}
          </button>
          <button
            onClick={() => onMarkStudiedToday(chapter.id)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
            Log Studied Today
          </button>
        </div>
        <MathAnalysisPanel guideChapter={chapter} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {subjMeta.label}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onMarkStudiedToday(chapter.id)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
            Log Studied Today
          </button>
          {mcqs.length > 0 && (
            <button
              onClick={() => onStartMcq(chapter)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              Take MCQ ({mcqs.length})
            </button>
          )}
          {written.length > 0 && (
            <button
              onClick={() => onStartWritten(chapter)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs cursor-pointer ${
                mcqs.length === 0
                  ? 'bg-teal-700 font-semibold text-white hover:bg-teal-800'
                  : 'border border-slate-200 bg-white font-medium text-slate-700 hover:bg-slate-50'
              }`}
            >
              <PenLine className="h-3.5 w-3.5" />
              Written ({written.length})
            </button>
          )}
        </div>
      </div>

      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <span className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-medium ${subjMeta.badgeClass}`}>
          {subjMeta.label}
        </span>
        <h1 className="mt-2.5 text-xl font-semibold text-slate-900 sm:text-2xl">
          {chapter.title}
        </h1>
        <p className="mt-1 text-sm text-slate-500">{chapter.subtitle}</p>
        {chapter.sourceNote && (
          <p className="mt-2 text-xs text-slate-400">Source: {chapter.sourceNote}</p>
        )}
      </div>

      {chapter.sourceImageUrl && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Attached Study Image
          </h2>
          <img
            src={chapter.sourceImageUrl}
            alt={chapter.title}
            className="max-h-96 rounded-xl border border-slate-200 object-contain bg-slate-50"
          />
        </div>
      )}

      {chapter.notesMarkdown && chapter.notesMarkdown.trim().length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Study Notes &amp; Analysis
          </h2>
          <SimpleMarkdown content={chapter.notesMarkdown} />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Key Notes & Formulas */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              High-Yield Notes
            </h2>
            {summaryPoints.length > 0 ? (
              <ul className="space-y-3">
                {summaryPoints.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                    <span className="mt-0.5 font-mono text-xs font-semibold text-teal-700">
                      {idx + 1}.
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">
                This set contains {mcqs.length} verified practice MCQs with detailed explanations. Click <strong>Take MCQ</strong> above or open <strong>No-MCQ</strong> mode to read all Q&amp;As directly.
              </p>
            )}
          </div>

          {quickRules.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Quick Formulas &amp; Rules
              </h2>
              {quickRules.map((rule, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-800"
                >
                  {rule}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Flashcard Deck */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Active-Recall Flashcards
              </h2>
              {cards.length > 0 && (
                <span className="text-xs font-mono text-slate-400">
                  {cardIndex + 1} / {cards.length}
                </span>
              )}
            </div>

            {cards.length === 0 ? (
              <p className="mt-6 text-sm text-slate-500">No flashcards in this chapter yet.</p>
            ) : (
              <div
                onClick={() => setFlipped(!flipped)}
                className="mt-4 min-h-56 cursor-pointer rounded-2xl border border-slate-200 bg-slate-50/70 p-6 flex flex-col justify-between transition hover:border-teal-400"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-semibold uppercase tracking-wider text-teal-700">
                    {flipped ? 'Answer' : currentCard.tag ?? 'Prompt'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <RotateCw className="h-3 w-3" />
                    Flip
                  </span>
                </div>

                {!flipped ? (
                  <p className="my-6 text-base font-semibold text-slate-900 leading-relaxed">
                    {currentCard.front}
                  </p>
                ) : (
                  <div className="my-4 space-y-3">
                    <p className="text-sm text-slate-800 leading-relaxed">{currentCard.back}</p>
                    {currentCard.mnemonic && (
                      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                        <strong>Memory Hook:</strong> {currentCard.mnemonic}
                      </div>
                    )}
                  </div>
                )}

                <span className="text-[11px] text-slate-400">
                  Click card to reveal answer
                </span>
              </div>
            )}
          </div>

          {cards.length > 0 && currentCard && (
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setFlipped(false);
                    setCardIndex((prev) => (prev - 1 + cards.length) % cards.length);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  onClick={() => {
                    setFlipped(false);
                    setCardIndex((prev) => (prev + 1) % cards.length);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                onClick={() => onToggleFlashcardMastered(currentCard.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  isMastered
                    ? 'border-teal-300 bg-teal-50 text-teal-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {isMastered ? 'Mastered' : 'Mark Mastered'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
