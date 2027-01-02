import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Feather,
  Play,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import {
  ENG_LIT_CORPUS_SUMMARY,
  ENG_LIT_NEXT_PREDICTIONS,
  ENG_LIT_PERIOD_WEIGHTAGE,
  ENG_LIT_TIMELINE_EPITHETS,
  ENG_LIT_TOP_AUTHORS,
} from '../data/engLitAnalysisData';

const PRED_KEY = 'eng-lit-pred-done-v1';

type TabId = 'predictions' | 'periods' | 'authors' | 'timeline';

interface EngLitAnalysisPanelProps {
  onStartPredictedMcqs?: () => void;
}

export const EngLitAnalysisPanel: React.FC<EngLitAnalysisPanelProps> = ({
  onStartPredictedMcqs,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [tab, setTab] = useState<TabId>('authors');
  const [donePreds, setDonePreds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(PRED_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(PRED_KEY, JSON.stringify(donePreds));
    } catch {
      // ignore storage errors
    }
  }, [donePreds]);

  useEffect(() => {
    const onCloud = () => {
      try {
        const raw = localStorage.getItem(PRED_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) setDonePreds(parsed);
      } catch {
        // ignore storage errors
      }
    };
    window.addEventListener('jobprep-cloud-restored', onCloud);
    return () => window.removeEventListener('jobprep-cloud-restored', onCloud);
  }, []);

  const togglePred = (id: string) => {
    setDonePreds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    window.dispatchEvent(new Event('jobprep-local-action'));
  };

  const maxPeriodPct = Math.max(1, ...ENG_LIT_PERIOD_WEIGHTAGE.map((p) => p.pct));
  const maxAuthorCnt = Math.max(1, ...ENG_LIT_TOP_AUTHORS.map((a) => a.count));
  const predPct = Math.round((donePreds.length / ENG_LIT_NEXT_PREDICTIONS.length) * 100);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-teal-950 p-5 sm:p-6 text-white space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/30 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
              <Sparkles className="h-3 w-3" />
              English Literature Intelligence • 10th–50th BCS &amp; Model Tests
            </div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight">
              Period Weightage, Most-Asked Authors &amp; Next-BCS Predictions
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl">
              Computed directly from {ENG_LIT_CORPUS_SUMMARY.totalExams} exam chapters ({ENG_LIT_CORPUS_SUMMARY.totalMcqs} verified MCQs) from <em>A Gateway to English Literature</em> — plus 30 predicted MCQs.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {onStartPredictedMcqs && (
              <button
                type="button"
                onClick={onStartPredictedMcqs}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                Practice 30 Predicted Lit MCQs
              </button>
            )}
            <button
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-white/20 cursor-pointer"
            >
              {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              {expanded ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl bg-white/10 border border-white/10 px-3.5 py-2.5">
            <div className="text-lg font-bold">{ENG_LIT_CORPUS_SUMMARY.totalExams}</div>
            <div className="text-[11px] text-slate-300">Exams &amp; Model Tests</div>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/10 px-3.5 py-2.5">
            <div className="text-lg font-bold">{ENG_LIT_CORPUS_SUMMARY.totalMcqs}</div>
            <div className="text-[11px] text-slate-300">Verified Lit MCQs</div>
          </div>
          <div className="rounded-xl bg-amber-400/15 border border-amber-300/30 px-3.5 py-2.5">
            <div className="text-sm font-bold text-amber-200 truncate">
              {ENG_LIT_CORPUS_SUMMARY.topAuthor}
            </div>
            <div className="text-[11px] text-amber-100/90">
              #1 Asked ({ENG_LIT_CORPUS_SUMMARY.topAuthorCount} Qs)
            </div>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/10 px-3.5 py-2.5">
            <div className="text-lg font-bold">{predPct}%</div>
            <div className="text-[11px] text-slate-300">Prediction Checklist</div>
          </div>
        </div>
      </div>

      {expanded && (
        <>
          <div className="flex flex-wrap gap-1.5 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
            {(
              [
                { id: 'authors', label: 'Top Most-Asked Authors', icon: Users },
                { id: 'periods', label: 'Period Weightage', icon: BarChart3 },
                { id: 'predictions', label: `Next-BCS Predictions (${ENG_LIT_NEXT_PREDICTIONS.length})`, icon: Target },
                { id: 'timeline', label: 'Periods & Epithets Cheat-Sheet', icon: Feather },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="p-5 sm:p-6">
            {tab === 'authors' && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {ENG_LIT_TOP_AUTHORS.map((a, idx) => (
                  <div
                    key={a.name}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 truncate">
                        <span className="font-mono text-amber-700 mr-1.5">#{idx + 1}</span>
                        {a.name}
                      </span>
                      <span className="rounded-md bg-amber-100 border border-amber-200 px-2 py-0.5 text-[11px] font-bold text-amber-900 shrink-0">
                        {a.count} Qs
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-amber-600"
                        style={{ width: `${Math.min(100, (a.count / maxAuthorCnt) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'periods' && (
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-3 font-semibold text-slate-700">Literary Period / Category</th>
                      <th className="px-4 py-3 font-semibold text-slate-700">Core Writers / Focus</th>
                      <th className="px-4 py-3 font-semibold text-amber-800 whitespace-nowrap">MCQs</th>
                      <th className="px-4 py-3 font-semibold text-amber-800 whitespace-nowrap">Share (%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {ENG_LIT_PERIOD_WEIGHTAGE.map((row) => (
                      <tr key={row.key} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-semibold text-slate-900">{row.label}</td>
                        <td className="px-4 py-3 text-slate-600">{row.authors}</td>
                        <td className="px-4 py-3 font-bold tabular-nums text-slate-900">{row.count}</td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <span className="font-semibold tabular-nums text-slate-800 w-11">
                              {row.pct.toFixed(1)}%
                            </span>
                            <div className="h-2 w-28 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-amber-600"
                                style={{ width: `${Math.min(100, (row.pct / maxPeriodPct) * 100)}%` }}
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'predictions' && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {ENG_LIT_NEXT_PREDICTIONS.map((pred) => {
                  const checked = donePreds.includes(pred.id);
                  return (
                    <button
                      key={pred.id}
                      type="button"
                      onClick={() => togglePred(pred.id)}
                      className={`text-left rounded-xl border p-4 transition cursor-pointer flex items-start gap-3 ${
                        checked
                          ? 'border-amber-200 bg-amber-50/60'
                          : 'border-slate-200 bg-white hover:border-amber-300'
                      }`}
                    >
                      <CheckCircle2
                        className={`mt-0.5 h-5 w-5 shrink-0 ${
                          checked ? 'text-amber-600' : 'text-slate-300'
                        }`}
                      />
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                              pred.priority === 'High'
                                ? 'border-rose-200 bg-rose-50 text-rose-700'
                                : 'border-amber-200 bg-amber-50 text-amber-800'
                            }`}
                          >
                            {pred.priority}
                          </span>
                          <span className="text-[10px] font-medium text-slate-500">
                            {pred.period}
                          </span>
                        </div>
                        <div className={`text-xs font-bold ${checked ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                          {pred.topic}
                        </div>
                        <p className="text-[11px] text-slate-600 leading-relaxed">{pred.angle}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {tab === 'timeline' && (
              <div className="space-y-2.5">
                {ENG_LIT_TIMELINE_EPITHETS.map((row) => (
                  <div
                    key={row.period}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-1.5"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                      <BookOpen className="h-3.5 w-3.5" />
                      {row.period}
                    </div>
                    <p className="text-xs text-slate-800">
                      <strong>Major Writers:</strong> {row.giants}
                    </p>
                    <p className="text-xs text-slate-600">
                      <strong>Key Epithets:</strong> {row.epithets}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
};
