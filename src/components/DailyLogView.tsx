import React, { useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Play,
  Sparkles,
} from 'lucide-react';
import { SUBJECT_META } from '../data/jobBlueprints';
import { ChapterProgress, DailyLearningLog, SubjectId } from '../types';
import { computeDaysElapsed, formatIsoDateLocal } from '../utils/revisionEngine';

interface DailyLogViewProps {
  logs: DailyLearningLog[];
  progressMap: Record<string, ChapterProgress>;
  reminderThresholdDays: number;
  onStartLogMcq: (log: DailyLearningLog) => void;
  onMarkLogRevisedToday: (logId: string) => void;
}

export const DailyLogView: React.FC<DailyLogViewProps> = ({
  logs,
  progressMap,
  reminderThresholdDays,
  onStartLogMcq,
  onMarkLogRevisedToday,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'ALL'>('ALL');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    if (logs[0]) init[logs[0].id] = true;
    return init;
  });

  const filtered =
    subjectFilter === 'ALL'
      ? logs
      : logs.filter((l) => l.subject === subjectFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Daily Study Log
        </h1>
        <p className="text-sm text-slate-500">
          Every daily batch you share in chat (e.g. 10 vocab words, Bangla grammar rules, or CSE topics) is saved here with its own MCQ quiz and 10-day revision countdown.
        </p>
      </div>

      {/* Concise how-to card */}
      <div className="flex items-start gap-3 rounded-xl border border-teal-200/80 bg-teal-50/60 px-4 py-3 text-xs text-teal-900">
        <Sparkles className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Regular Backend Upload:</strong> Tell me in chat what you learned today (e.g.,{' '}
          <em>"Today I learned these 10 vocab words: ..."</em> or attach a photo). I will save it into{' '}
          <code className="rounded bg-white px-1.5 py-0.5 text-teal-800 border border-teal-200">
            src/data/dailyLogs/
          </code>
          , generate MCQs, and automatically remind you after {reminderThresholdDays} days.
        </p>
      </div>

      {/* Subject filter */}
      <div className="flex flex-wrap gap-1.5">
        <button
          onClick={() => setSubjectFilter('ALL')}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
            subjectFilter === 'ALL'
              ? 'bg-slate-900 text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
          }`}
        >
          All ({logs.length})
        </button>
        {(['bangla', 'english', 'math', 'gk', 'cse'] as SubjectId[]).map((s) => {
          const count = logs.filter((l) => l.subject === s).length;
          return (
            <button
              key={s}
              onClick={() => setSubjectFilter(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                subjectFilter === s
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              {SUBJECT_META[s].short} ({count})
            </button>
          );
        })}
      </div>

      {/* Daily Log Entries */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No daily batches logged for this subject yet. Tell me what you learned today in chat!
          </div>
        ) : (
          filtered.map((log) => {
            const prog = progressMap[log.id];
            const lastDate = prog?.lastPracticedAt ?? log.date;
            const daysAgo = computeDaysElapsed(lastDate);
            const isOverdue = daysAgo > reminderThresholdDays;
            const isExpanded = Boolean(expandedIds[log.id]);
            const meta = SUBJECT_META[log.subject];

            return (
              <div
                key={log.id}
                className={`rounded-2xl border bg-white transition ${
                  isOverdue ? 'border-amber-300' : 'border-slate-200'
                }`}
              >
                <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-500">
                        <Calendar className="h-3.5 w-3.5" />
                        {log.date}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
                      >
                        {meta.short}
                      </span>
                      {isOverdue ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                          <AlertCircle className="h-3 w-3" />
                          Revision Due ({daysAgo}d &gt; {reminderThresholdDays}d)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-medium text-teal-700">
                          <CheckCircle2 className="h-3 w-3" />
                          {daysAgo === 0 ? 'Fresh (Today)' : `Fresh (${daysAgo}d ago)`}
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-semibold text-slate-900">{log.title}</h3>
                    <p className="text-xs text-slate-500">
                      {log.itemsLearned.length} items learned • {log.mcqs.length} MCQs
                      {prog?.bestMcqAccuracy ? ` • Best score: ${prog.bestMcqAccuracy}%` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() =>
                        setExpandedIds((prev) => ({ ...prev, [log.id]: !isExpanded }))
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      {isExpanded ? 'Hide Items' : 'View Items'}
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      onClick={() => onStartLogMcq(log)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-teal-800 cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Take Batch MCQ ({log.mcqs.length})
                    </button>
                    {isOverdue && (
                      <button
                        onClick={() => onMarkLogRevisedToday(log.id)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        Mark Revised ({formatIsoDateLocal()})
                      </button>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4">
                    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {log.itemsLearned.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 rounded-lg border border-slate-200/70 bg-white px-3 py-2 text-xs text-slate-700"
                        >
                          <span className="font-mono text-slate-400">{idx + 1}.</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
