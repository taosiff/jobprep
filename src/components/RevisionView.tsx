import React, { useState } from 'react';
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
} from 'lucide-react';
import { SUBJECT_META } from '../data/jobBlueprints';
import { ChapterProgress, DailyLearningLog, StudyChapter } from '../types';
import { ChapterRevisionStatus, computeDaysElapsed } from '../utils/revisionEngine';

interface RevisionViewProps {
  statuses: ChapterRevisionStatus[];
  dailyLogs: DailyLearningLog[];
  progressMap: Record<string, ChapterProgress>;
  mistakeCount: number;
  reminderThresholdDays: number;
  onStartChapterMcq: (chapter: StudyChapter) => void;
  onStartLogMcq: (log: DailyLearningLog) => void;
  onStartAllOverdueMcq: () => void;
  onStartMistakeDrill: () => void;
}

export const RevisionView: React.FC<RevisionViewProps> = ({
  statuses,
  dailyLogs,
  progressMap,
  mistakeCount,
  reminderThresholdDays,
  onStartChapterMcq,
  onStartLogMcq,
  onStartAllOverdueMcq,
  onStartMistakeDrill,
}) => {
  const [notifPerm, setNotifPerm] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  const overdueChapters = statuses.filter((s) => s.status === 'OVERDUE');
  const dueSoonChapters = statuses.filter((s) => s.status === 'DUE_SOON');
  const overdueLogs = dailyLogs.filter((l) => {
    const last = progressMap[l.id]?.lastPracticedAt ?? l.date;
    return computeDaysElapsed(last) > reminderThresholdDays;
  });

  const totalOverdue = overdueChapters.length + overdueLogs.length;

  const enableAlerts = async () => {
    if (typeof Notification === 'undefined') return;
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
    if (perm === 'granted' && totalOverdue > 0) {
      new Notification('Grade-9 Prep: Revision Due (>10 Days)', {
        body: `${totalOverdue} chapter/daily batch(es) need practice today.`,
      });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            10-Day Revision Queue
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Any chapter or daily study batch older than {reminderThresholdDays} days appears here automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {notifPerm !== 'granted' && notifPerm !== 'unsupported' && (
            <button
              onClick={enableAlerts}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Bell className="h-3.5 w-3.5 text-slate-500" />
              Enable Browser Reminders
            </button>
          )}
          {mistakeCount > 0 && (
            <button
              onClick={onStartMistakeDrill}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Re-Drill Mistakes ({mistakeCount})
            </button>
          )}
          {overdueChapters.length > 0 && (
            <button
              onClick={onStartAllOverdueMcq}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              Revise All Overdue Chapters
            </button>
          )}
        </div>
      </div>

      {/* Overdue Section */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          Overdue (&gt;{reminderThresholdDays} Days Without Practice) — {totalOverdue}
        </h2>

        {totalOverdue === 0 ? (
          <div className="flex items-center gap-3 rounded-2xl border border-teal-200 bg-teal-50/50 p-5 text-sm text-teal-900">
            <CheckCircle2 className="h-5 w-5 text-teal-600 shrink-0" />
            <span>You are completely caught up! Nothing is past {reminderThresholdDays} days.</span>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-amber-200 bg-white divide-y divide-slate-100">
            {overdueLogs.map((log) => {
              const last = progressMap[log.id]?.lastPracticedAt ?? log.date;
              const days = computeDaysElapsed(last);
              return (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-800">
                        Daily Batch
                      </span>
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-medium ${SUBJECT_META[log.subject].badgeClass}`}
                      >
                        {SUBJECT_META[log.subject].short}
                      </span>
                      <span className="text-xs font-semibold text-amber-700">{days} days ago</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">{log.title}</p>
                  </div>
                  <button
                    onClick={() => onStartLogMcq(log)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-teal-800 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Take Revision MCQ ({log.mcqs.length})
                  </button>
                </div>
              );
            })}

            {overdueChapters.map((item) => (
              <div
                key={item.chapter.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded border px-2 py-0.5 text-[10px] font-medium ${SUBJECT_META[item.chapter.subject].badgeClass}`}
                    >
                      {SUBJECT_META[item.chapter.subject].short}
                    </span>
                    <span className="text-xs font-semibold text-amber-700">
                      {item.daysSincePractice} days since last practice
                    </span>
                    <span className="text-xs text-slate-400">
                      • Est. retention {item.retentionEstimatePct}%
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{item.chapter.title}</p>
                </div>
                <button
                  onClick={() => onStartChapterMcq(item.chapter)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-teal-800 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  Revise MCQ ({item.chapter.mcqs.length})
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Due Soon */}
      {dueSoonChapters.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <Clock className="h-4 w-4 text-slate-400" />
            Approaching Day 10 ({dueSoonChapters.length})
          </h2>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
            {dueSoonChapters.map((item) => (
              <div
                key={item.chapter.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
              >
                <div>
                  <p className="text-sm font-medium text-slate-800">{item.chapter.title}</p>
                  <p className="text-xs text-slate-500">
                    Day {item.daysSincePractice} of {reminderThresholdDays} • Alert on{' '}
                    {item.nextReminderDate}
                  </p>
                </div>
                <button
                  onClick={() => onStartChapterMcq(item.chapter)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Quick Practice
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
