import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  Clock,
  Lightbulb,
  Play,
  Shuffle,
  SlidersHorizontal,
  Trophy,
  XCircle,
} from 'lucide-react';
import { SUBJECT_META } from '../data/jobBlueprints';
import { buildShuffledExam } from '../utils/mcqShuffle';
import {
  ExamAttemptRecord,
  ExamTakerId,
  InProgressMcqSession,
  McqQuestion,
  SavedRevisionSet,
  StudyChapter,
  SubjectId,
} from '../types';

export interface ActiveMcqPreset {
  mode: 'mcq' | 'revision-10d' | 'mistake-drill';
  title: string;
  chapterIds: string[];
  onlyQuestionIds?: string[];
  progressKey?: string;
  initialNegativeMark?: number;
  initialAnswers?: Record<string, number>;
  initialElapsedSec?: number;
  customQuestions?: { question: McqQuestion; chapterId: string; chapterTitle: string; subject: SubjectId }[];
}

interface EnrichedMcq extends McqQuestion {
  chapterId: string;
  chapterTitle: string;
  subject: SubjectId;
}

interface McqExamViewProps {
  allChapters: StudyChapter[];
  preset: ActiveMcqPreset | null;
  onClearPreset: () => void;
  onCompleteExam: (
    record: ExamAttemptRecord,
    correctQuestionIds: string[],
    wrongQuestionIds: string[]
  ) => void;
  onRecordWrongAnswer?: (questionId: string) => void;
  onSaveInProgress?: (session: InProgressMcqSession) => void;
  savedRevisionQuestionIds?: string[];
  onToggleSavedRevision?: (questionId: string) => void;
  savedRevisionSets?: SavedRevisionSet[];
  onToggleSavedRevisionSet?: (item: Omit<SavedRevisionSet, 'addedAt'>) => void;
  onBackToDashboard: () => void;
}

export const McqExamView: React.FC<McqExamViewProps> = ({
  allChapters,
  preset,
  onClearPreset,
  onCompleteExam,
  onRecordWrongAnswer,
  onSaveInProgress,
  savedRevisionQuestionIds = [],
  onToggleSavedRevision,
  savedRevisionSets = [],
  onToggleSavedRevisionSet,
  onBackToDashboard,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'ALL'>('ALL');
  const [selectedTaker, setSelectedTaker] = useState<ExamTakerId | 'ALL'>('ALL');
  const [negativeMark, setNegativeMark] = useState<number>(0.25);
  const [instantFeedback, setInstantFeedback] = useState<boolean>(true);

  const [isRunning, setIsRunning] = useState<boolean>(Boolean(preset));
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [shuffleNonce, setShuffleNonce] = useState<number>(1);

  useEffect(() => {
    if (preset) {
      setAnswers(preset.initialAnswers ?? {});
      setIsSubmitted(false);
      setElapsedSec(preset.initialElapsedSec ?? 0);
      if (typeof preset.initialNegativeMark === 'number') {
        setNegativeMark(preset.initialNegativeMark);
      }
      setShuffleNonce((n) => n + 1);
      setIsRunning(true);
    }
  }, [preset]);

  const activePool: EnrichedMcq[] = useMemo(() => {
    if (preset?.customQuestions) {
      return preset.customQuestions.map((item) => ({
        ...item.question,
        chapterId: item.chapterId,
        chapterTitle: item.chapterTitle,
        subject: item.subject,
      }));
    }

    const flat: EnrichedMcq[] = [];
    for (const ch of allChapters) {
      if (preset && preset.chapterIds.length > 0 && !preset.chapterIds.includes(ch.id)) {
        continue;
      }
      if (!preset && selectedSubject !== 'ALL' && ch.subject !== selectedSubject) {
        continue;
      }
      for (const q of ch.mcqs) {
        if (preset?.onlyQuestionIds && !preset.onlyQuestionIds.includes(q.id)) {
          continue;
        }
        if (!preset && selectedTaker !== 'ALL' && q.examTaker !== selectedTaker) {
          continue;
        }
        flat.push({
          ...q,
          chapterId: ch.id,
          chapterTitle: ch.title,
          subject: ch.subject,
        });
      }
    }
    return flat;
  }, [allChapters, preset, selectedSubject, selectedTaker]);

  const { orderedQuestions: displayPool, optionOrderByQId } = useMemo(() => {
    void shuffleNonce;
    return buildShuffledExam(activePool);
  }, [activePool, shuffleNonce]);

  const timeLimitSec = Math.max(60, activePool.length * 45);

  useEffect(() => {
    if (!isRunning || isSubmitted) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => (prev + 1 >= timeLimitSec ? timeLimitSec : prev + 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning, isSubmitted, timeLimitSec]);

  const handleSelectOption = (qId: string, optIdx: number) => {
    if (isSubmitted) return;
    if (instantFeedback && answers[qId] !== undefined) return;
    const targetQ = activePool.find((q) => q.id === qId);
    if (targetQ && optIdx !== targetQ.correctIndex) {
      onRecordWrongAnswer?.(qId);
    }
    setAnswers((prev) => {
      let next: Record<string, number>;
      if (prev[qId] === optIdx && !instantFeedback) {
        const copy = { ...prev };
        delete copy[qId];
        next = copy;
      } else {
        next = { ...prev, [qId]: optIdx };
      }

      if (onSaveInProgress && preset && (preset.progressKey || preset.chapterIds.length === 1)) {
        const answeredCount = Object.keys(next).length;
        onSaveInProgress({
          title: preset.title,
          mode: preset.mode,
          chapterIds: preset.chapterIds,
          onlyQuestionIds: preset.onlyQuestionIds,
          progressKey: preset.progressKey,
          answers: next,
          answeredCount,
          totalCount: activePool.length,
          elapsedSec,
          updatedAt: new Date().toISOString(),
        });
      }
      return next;
    });
  };

  const handleSubmitExam = () => {
    if (isSubmitted || activePool.length === 0) return;
    setIsSubmitted(true);

    let correctCount = 0;
    let wrongCount = 0;
    const correctIds: string[] = [];
    const wrongIds: string[] = [];
    const touchedIds = preset?.progressKey
      ? [preset.progressKey]
      : Array.from(
          new Set([
            ...activePool.map((q) => q.chapterId),
            ...(preset?.chapterIds ?? []),
          ])
        );

    for (const q of activePool) {
      const chosen = answers[q.id];
      if (chosen === undefined) continue;
      if (chosen === q.correctIndex) {
        correctCount++;
        correctIds.push(q.id);
      } else {
        wrongCount++;
        wrongIds.push(q.id);
      }
    }

    const obtained = Math.max(0, correctCount - wrongCount * negativeMark);
    const total = activePool.length;
    const accuracyPct = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    onCompleteExam(
      {
        id: `exam-${Date.now()}`,
        timestamp: new Date().toISOString(),
        mode: preset?.mode ?? 'mcq',
        title:
          preset?.title ??
          `Custom MCQ (${selectedSubject === 'ALL' ? 'Mixed' : SUBJECT_META[selectedSubject].short})`,
        chapterIds: touchedIds,
        examTakerFilter: selectedTaker,
        negativeMarkPerWrong: negativeMark,
        obtainedMarks: obtained,
        totalMarks: total,
        accuracyPct,
        durationSeconds: elapsedSec,
        wrongQuestionIds: wrongIds,
      },
      correctIds,
      wrongIds
    );
  };

  const resultMetrics = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    for (const q of activePool) {
      const ans = answers[q.id];
      if (ans === undefined) skipped++;
      else if (ans === q.correctIndex) correct++;
      else wrong++;
    }
    const penalty = wrong * negativeMark;
    const netMarks = Math.max(0, correct - penalty);
    return { correct, wrong, skipped, penalty, netMarks };
  }, [activePool, answers, negativeMark]);

  const remainingSec = Math.max(0, timeLimitSec - elapsedSec);
  const mins = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const secs = String(remainingSec % 60).padStart(2, '0');

  if (!isRunning) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Custom MCQ Exam
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Filter by subject, exam authority, and negative marking rule.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Subject</label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value as SubjectId | 'ALL')}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
              >
                <option value="ALL">All Subjects</option>
                {(Object.keys(SUBJECT_META) as SubjectId[]).map((s) => (
                  <option key={s} value={s}>
                    {SUBJECT_META[s].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Exam Taker</label>
              <select
                value={selectedTaker}
                onChange={(e) => setSelectedTaker(e.target.value as ExamTakerId | 'ALL')}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
              >
                <option value="ALL">All Authorities</option>
                <option value="BUET">BUET</option>
                <option value="IBA">IBA (DU)</option>
                <option value="BIBM">BIBM (Bank)</option>
                <option value="BPSC">BPSC / BMA</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Negative Marking</label>
              <select
                value={negativeMark}
                onChange={(e) => setNegativeMark(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
              >
                <option value={0.25}>-0.25 per wrong (BB / IBA / BIBM)</option>
                <option value={0.5}>-0.50 per wrong (BPSC / NSI)</option>
                <option value={0}>0.00 — None (Selected BUET)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Feedback Mode</label>
              <select
                value={instantFeedback ? 'instant' : 'exam'}
                onChange={(e) => setInstantFeedback(e.target.value === 'instant')}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
              >
                <option value="exam">Exam Mode (Grade at end)</option>
                <option value="instant">Tutor Mode (Show answer immediately)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <span className="text-xs text-slate-600 inline-flex items-center gap-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
              <strong>{activePool.length}</strong> questions • ~
              {Math.ceil((activePool.length * 45) / 60)} min
            </span>
            <button
              disabled={activePool.length === 0}
              onClick={() => {
                setAnswers({});
                setIsSubmitted(false);
                setElapsedSec(0);
                setShuffleNonce((n) => n + 1);
                setIsRunning(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-40 cursor-pointer"
            >
              <Play className="h-4 w-4" />
              Start Exam (Shuffled)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Clean Sticky Bar */}
      <div className="sticky top-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 px-5 py-3.5 shadow-sm backdrop-blur">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            aria-label="Back"
            onClick={() => {
              if (preset) {
                onClearPreset();
                onBackToDashboard();
              } else {
                setIsRunning(false);
              }
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-slate-900 truncate">
              {preset?.title ?? 'MCQ Exam'}
            </h2>
            <p className="text-xs text-slate-500">
              {Object.keys(answers).length} / {activePool.length} answered • Neg -{negativeMark.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onToggleSavedRevisionSet && preset && preset.chapterIds.length === 1 && (() => {
            const setId = preset.progressKey ?? preset.chapterIds[0];
            const isSavedSet = savedRevisionSets.some((s) => s.id === setId);
            return (
              <button
                type="button"
                onClick={() =>
                  onToggleSavedRevisionSet({
                    id: setId,
                    title: preset.title,
                    subject: activePool[0]?.subject ?? 'gk',
                    chapterId: preset.chapterIds[0],
                    onlyQuestionIds: preset.onlyQuestionIds,
                  })
                }
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                  isSavedSet
                    ? 'border-indigo-300 bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700'
                }`}
              >
                {isSavedSet ? (
                  <BookmarkCheck className="h-3.5 w-3.5 text-indigo-600" />
                ) : (
                  <BookmarkPlus className="h-3.5 w-3.5" />
                )}
                {isSavedSet ? 'Set in Revision' : 'Add Set to Revision'}
              </button>
            );
          })()}
          {!isSubmitted && (
            <>
              <button
                type="button"
                onClick={() => setShuffleNonce((n) => n + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 transition cursor-pointer"
                title="Re-shuffle question and option order right now"
              >
                <Shuffle className="h-3 w-3" />
                Shuffle
              </button>
              <button
                type="button"
                onClick={() => setInstantFeedback((prev) => !prev)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                  instantFeedback
                    ? 'border-teal-200 bg-teal-50 text-teal-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
                title="Toggle showing the correct answer immediately after clicking"
              >
                {instantFeedback ? 'Instant Ans: ON' : 'Exam Mode'}
              </button>
            </>
          )}
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold ${
              remainingSec <= 30 && !isSubmitted
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-slate-200 bg-slate-50 text-slate-700'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            {mins}:{secs}
          </span>

          {!isSubmitted ? (
            <button
              onClick={handleSubmitExam}
              className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
            >
              Submit
            </button>
          ) : (
            <button
              onClick={onBackToDashboard}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              Done
            </button>
          )}
        </div>
      </div>

      {/* Scorecard */}
      {isSubmitted && (
        <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800">
              <Trophy className="h-4 w-4" />
              Exam Graded • 10-Day Revision Timer Reset
            </p>
            <h3 className="text-2xl font-bold text-slate-900">
              {resultMetrics.netMarks.toFixed(2)} / {activePool.length}
            </h3>
            <p className="text-xs text-slate-600">
              Correct: <strong className="text-teal-800">{resultMetrics.correct}</strong> • Wrong:{' '}
              <strong className="text-rose-700">{resultMetrics.wrong}</strong> (-
              {resultMetrics.penalty.toFixed(2)}) • Skipped: {resultMetrics.skipped}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onToggleSavedRevisionSet && preset && preset.chapterIds.length === 1 && (() => {
              const setId = preset.progressKey ?? preset.chapterIds[0];
              const isSavedSet = savedRevisionSets.some((s) => s.id === setId);
              return (
                <button
                  type="button"
                  onClick={() =>
                    onToggleSavedRevisionSet({
                      id: setId,
                      title: preset.title,
                      subject: activePool[0]?.subject ?? 'gk',
                      chapterId: preset.chapterIds[0],
                      onlyQuestionIds: preset.onlyQuestionIds,
                    })
                  }
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    isSavedSet
                      ? 'border-indigo-300 bg-indigo-600 text-white hover:bg-indigo-700'
                      : 'border-indigo-300 bg-white text-indigo-800 hover:bg-indigo-50'
                  }`}
                >
                  {isSavedSet ? (
                    <BookmarkCheck className="h-3.5 w-3.5" />
                  ) : (
                    <BookmarkPlus className="h-3.5 w-3.5" />
                  )}
                  {isSavedSet ? 'Set Saved for Revision' : 'Add Set to Revision'}
                </button>
              );
            })()}
            <button
              onClick={() => {
                setAnswers({});
                setIsSubmitted(false);
                setElapsedSec(0);
                setShuffleNonce((n) => n + 1);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-300 bg-white px-4 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-50 cursor-pointer"
            >
              <Shuffle className="h-3.5 w-3.5" />
              Retake (New Order)
            </button>
          </div>
        </div>
      )}

      {/* Question List */}
      <div className="space-y-4">
        {displayPool.map((q, index) => {
          const chosen = answers[q.id];
          const showSolution = isSubmitted || (instantFeedback && chosen !== undefined);
          const optOrder = optionOrderByQId[q.id] ?? [0, 1, 2, 3];

          return (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-slate-900">Q{index + 1}.</span>
                  <span
                    className={`rounded border px-2 py-0.5 text-[11px] font-medium ${SUBJECT_META[q.subject].badgeClass}`}
                  >
                    {SUBJECT_META[q.subject].short}
                  </span>
                  <span>{q.examTaker}</span>
                  {q.yearTag && <span className="text-slate-400">• {q.yearTag}</span>}
                </div>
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
                      title={
                        isSaved
                          ? 'Saved in your Revision Queue — click to remove'
                          : 'Add this MCQ to your Revision Queue until you clear it'
                      }
                    >
                      {isSaved ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5 text-amber-600" />
                          In Revision
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="h-3.5 w-3.5" />
                          Add to Revision
                        </>
                      )}
                    </button>
                  );
                })()}
              </div>

              <p className="text-[15px] font-medium text-slate-900 leading-relaxed">{q.question}</p>

              {q.codeSnippet && (
                <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-800">
                  <code>{q.codeSnippet}</code>
                </pre>
              )}

              <div className="space-y-2">
                {optOrder.map((origIdx, displayIdx) => {
                  const opt = q.options[origIdx];
                  const isPicked = chosen === origIdx;
                  const isRight = q.correctIndex === origIdx;

                  let style =
                    'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50';
                  if (showSolution) {
                    if (isRight) {
                      style = 'border-teal-500 bg-teal-50 text-teal-950 font-medium';
                    } else if (isPicked && !isRight) {
                      style = 'border-rose-400 bg-rose-50 text-rose-900 line-through';
                    }
                  } else if (isPicked) {
                    style = 'border-teal-600 bg-teal-50/70 text-teal-950 font-medium';
                  }

                  return (
                    <button
                      key={`${q.id}-${origIdx}`}
                      onClick={() => handleSelectOption(q.id, origIdx)}
                      className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition cursor-pointer ${style}`}
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs font-semibold">
                        {String.fromCharCode(65 + displayIdx)}
                      </span>
                      <span className="flex-1">{opt}</span>
                      {showSolution && isRight && (
                        <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0" />
                      )}
                      {showSolution && isPicked && !isRight && (
                        <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {showSolution && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5 text-xs text-slate-700">
                  <p className="leading-relaxed">
                    <strong className="text-slate-900">Explanation: </strong>
                    {q.explanation.replace(/`/g, '')}
                  </p>
                  {q.mnemonic && (
                    <p className="flex items-center gap-1.5 text-amber-800 pt-1">
                      <Lightbulb className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        <strong>Memory Hook:</strong> {q.mnemonic.replace(/`/g, '')}
                      </span>
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
