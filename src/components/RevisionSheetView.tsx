import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lightbulb, Play } from 'lucide-react';
import { StudyChapter } from '../types';

interface RevisionSheetViewProps {
  title: string;
  subtitle: string;
  chapters: StudyChapter[];
  onStartMcq: () => void;
  onBack: () => void;
}

export const RevisionSheetView: React.FC<RevisionSheetViewProps> = ({
  title,
  subtitle,
  chapters,
  onStartMcq,
  onBack,
}) => {
  const [hideAnswers, setHideAnswers] = useState(false);

  const totalItems = chapters.reduce((acc, c) => acc + c.mcqs.length, 0);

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
            {hideAnswers ? 'Show Answers' : 'Hide Answers (Self-Test)'}
          </button>
          <button
            onClick={onStartMcq}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            Switch to MCQ Exam ({totalItems})
          </button>
        </div>
      </div>

      <div>
        <span className="inline-flex rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-800">
          Direct Revision Sheet (No MCQ Distractors)
        </span>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {subtitle} • {chapters.length} {chapters.length === 1 ? 'chapter' : 'chapters'} •{' '}
          {totalItems} direct Q&amp;A items
        </p>
      </div>

      {/* Chapter-by-Chapter Revision Blocks */}
      <div className="space-y-8">
        {chapters.map((ch) => (
          <section
            key={ch.id}
            className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
          >
            <div className="border-b border-slate-100 bg-slate-50/70 px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">
                {ch.title}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{ch.subtitle}</p>
            </div>

            {/* Key Rules Summary */}
            {ch.summaryPoints.length > 0 && (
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
              {ch.mcqs.map((q, qIdx) => {
                const answerText = q.options[q.correctIndex];
                return (
                  <div key={q.id} className="px-6 py-4 space-y-1.5">
                    <div className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-semibold text-slate-400 mt-0.5">
                        {String(qIdx + 1).padStart(2, '0')}
                      </span>
                      <div className="flex-1 space-y-1.5">
                        <p className="text-sm font-medium text-slate-900 leading-relaxed">
                          {q.question}
                        </p>

                        {!hideAnswers ? (
                          <>
                            <p className="text-sm font-semibold text-teal-800">
                              → {answerText}
                            </p>
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {q.explanation.replace(/`/g, '')}
                            </p>
                            {q.mnemonic && (
                              <p className="inline-flex items-center gap-1 text-[11px] text-amber-800 bg-amber-50 border border-amber-200/70 rounded-md px-2 py-0.5">
                                <Lightbulb className="h-3 w-3 shrink-0" />
                                {q.mnemonic.replace(/`/g, '')}
                              </p>
                            )}
                          </>
                        ) : (
                          <p className="text-xs italic text-slate-400">
                            Answer hidden — click "Show Answers" above to check.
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
    </div>
  );
};
