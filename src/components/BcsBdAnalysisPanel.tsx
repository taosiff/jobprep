import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Play,
  Search,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  BCS_BD_CORPUS_SUMMARY,
  BCS_BD_NEXT_PREDICTIONS,
  BCS_BD_OUTDATED_WATCHLIST,
  BCS_BD_TOPIC_WEIGHTAGE,
  BCS_BD_YEAR_CONTEXT,
} from '../data/bcsBdAnalysisData';

const PRED_KEY = 'bcs-bd-pred-done-v1';

type TabId = 'weightage' | 'outdated' | 'context' | 'predictions';

interface BcsBdAnalysisPanelProps {
  onStartUpdatedMcqs?: () => void;
}

export const BcsBdAnalysisPanel: React.FC<BcsBdAnalysisPanelProps> = ({
  onStartUpdatedMcqs,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [tab, setTab] = useState<TabId>('predictions');
  const [outdatedSearch, setOutdatedSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | 'High' | 'Medium'>('ALL');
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

  const filteredOutdated = useMemo(() => {
    const q = outdatedSearch.trim().toLowerCase();
    if (!q) return BCS_BD_OUTDATED_WATCHLIST;
    return BCS_BD_OUTDATED_WATCHLIST.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.oldAnswer.toLowerCase().includes(q) ||
        item.currentUpdate.toLowerCase().includes(q) ||
        item.examLabel.toLowerCase().includes(q) ||
        item.topicBangla.toLowerCase().includes(q)
    );
  }, [outdatedSearch]);

  const filteredPredictions = useMemo(() => {
    if (priorityFilter === 'ALL') return BCS_BD_NEXT_PREDICTIONS;
    return BCS_BD_NEXT_PREDICTIONS.filter((p) => p.priority === priorityFilter);
  }, [priorityFilter]);

  const maxPct = Math.max(1, ...BCS_BD_TOPIC_WEIGHTAGE.map((t) => t.pct));
  const predPct = Math.round((donePreds.length / BCS_BD_NEXT_PREDICTIONS.length) * 100);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
      {/* Hero */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 p-5 sm:p-6 text-white space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 border border-emerald-300/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
              <Sparkles className="h-3 w-3" />
              BCS Bangladesh Affairs Intelligence • {BCS_BD_CORPUS_SUMMARY.examRange}
            </div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight">
              সালভিত্তিক বিশ্লেষণ, পুরোনো→আপডেট তালিকা ও পরবর্তী বিসিএস সাজেশন
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl">
              {BCS_BD_CORPUS_SUMMARY.totalExams}টি বিসিএস পরীক্ষার {BCS_BD_CORPUS_SUMMARY.totalMcqs}টি বাংলাদেশ বিষয়াবলির প্রশ্ন বিশ্লেষণ করে সময়সাপেক্ষ/পুরোনো তথ্য চিহ্নিত করা হয়েছে এবং ২০২৫–২৬ সালের রাজনৈতিক, সাংবিধানিক ও অর্থনৈতিক প্রেক্ষাপট অনুযায়ী পরবর্তী বিসিএসের সাজেশন তৈরি করা হয়েছে।
            </p>
          </div>
          <button
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-white/20 cursor-pointer"
          >
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            {expanded ? 'Hide' : 'Show'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl bg-white/10 border border-white/10 px-3.5 py-2.5">
            <div className="text-lg font-bold">{BCS_BD_CORPUS_SUMMARY.totalExams}</div>
            <div className="text-[11px] text-slate-300">BCS Exams (Sal-Wise)</div>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/10 px-3.5 py-2.5">
            <div className="text-lg font-bold">{BCS_BD_CORPUS_SUMMARY.totalMcqs}</div>
            <div className="text-[11px] text-slate-300">Verified Bangla MCQs</div>
          </div>
          <div className="rounded-xl bg-amber-400/15 border border-amber-300/30 px-3.5 py-2.5">
            <div className="text-lg font-bold text-amber-200">{BCS_BD_CORPUS_SUMMARY.totalOutdated}</div>
            <div className="text-[11px] text-amber-100/90">Outdated → Updated Qs</div>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/10 px-3.5 py-2.5">
            <div className="text-lg font-bold">{predPct}%</div>
            <div className="text-[11px] text-slate-300">Next-BCS Checklist Done</div>
          </div>
        </div>
      </div>

      {expanded && (
        <>
          {/* Tabs */}
          <div className="flex flex-wrap gap-1.5 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
            {(
              [
                { id: 'predictions', label: `Next-BCS Predictions (${BCS_BD_NEXT_PREDICTIONS.length})`, icon: Target },
                { id: 'outdated', label: `Outdated → 2025–26 Updates (${BCS_BD_OUTDATED_WATCHLIST.length})`, icon: AlertTriangle },
                { id: 'weightage', label: 'Topic Weightage', icon: BarChart3 },
                { id: 'context', label: 'Year-by-Year Context', icon: Calendar },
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

          <div className="p-5 sm:p-6 space-y-4">
            {tab === 'predictions' && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {(['ALL', 'High', 'Medium'] as const).map((p) => (
                      <button
                        key={p}
                        onClick={() => setPriorityFilter(p)}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                          priorityFilter === p
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {p === 'ALL' ? 'All Priority' : `${p} Priority`}
                      </button>
                    ))}
                  </div>
                  <div className="text-xs text-slate-500">
                    {donePreds.length} / {BCS_BD_NEXT_PREDICTIONS.length} topics covered
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {filteredPredictions.map((pred) => {
                    const checked = donePreds.includes(pred.id);
                    return (
                      <button
                        key={pred.id}
                        type="button"
                        onClick={() => togglePred(pred.id)}
                        className={`text-left rounded-xl border p-4 transition cursor-pointer flex items-start gap-3 ${
                          checked
                            ? 'border-emerald-200 bg-emerald-50/60'
                            : 'border-slate-200 bg-white hover:border-teal-300'
                        }`}
                      >
                        <CheckCircle2
                          className={`mt-0.5 h-5 w-5 shrink-0 ${
                            checked ? 'text-emerald-600' : 'text-slate-300'
                          }`}
                        />
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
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
                              {pred.category}
                            </span>
                          </div>
                          <div className={`text-xs font-bold leading-snug ${checked ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                            {pred.topic}
                          </div>
                          <p className="text-[11px] text-teal-800 font-medium leading-relaxed">
                            <TrendingUp className="inline h-3 w-3 mr-1" />
                            {pred.why}
                          </p>
                          <p className="text-[11px] text-slate-600 leading-relaxed">
                            <strong>সম্ভাব্য প্রশ্ন:</strong> {pred.angle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {tab === 'outdated' && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-slate-600">
                    পুরোনো বিসিএসের যে প্রশ্নগুলো সময়সাপেক্ষ বা পরিবর্তিত তথ্যের ওপর নির্ভরশীল — নিচে <strong>পুরোনো উত্তর বনাম ২০২৫–২৬ আপডেট</strong> দেখানো হলো।
                  </p>
                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    {onStartUpdatedMcqs && (
                      <button
                        type="button"
                        onClick={onStartUpdatedMcqs}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer shrink-0"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Practice All {BCS_BD_OUTDATED_WATCHLIST.length} Updated MCQs
                      </button>
                    )}
                    <div className="relative flex-1 sm:w-56">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={outdatedSearch}
                        onChange={(e) => setOutdatedSearch(e.target.value)}
                        placeholder="Search outdated topic or BCS..."
                        className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs focus:border-teal-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {filteredOutdated.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">কোনো মিল পাওয়া যায়নি।</p>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-slate-200 max-h-[520px] overflow-y-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                      <thead className="bg-slate-50 sticky top-0 z-10">
                        <tr>
                          <th className="px-3.5 py-2.5 font-semibold text-slate-700 whitespace-nowrap">BCS</th>
                          <th className="px-3.5 py-2.5 font-semibold text-slate-700">প্রশ্ন</th>
                          <th className="px-3.5 py-2.5 font-semibold text-rose-700">পুরোনো উত্তর</th>
                          <th className="px-3.5 py-2.5 font-semibold text-emerald-800">বর্তমান আপডেট (২০২৫–২৬)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {filteredOutdated.map((row) => (
                          <tr key={row.id} className="hover:bg-slate-50/70 align-top">
                            <td className="px-3.5 py-2.5 whitespace-nowrap">
                              <span className="inline-flex rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                                {row.examBangla}
                              </span>
                            </td>
                            <td className="px-3.5 py-2.5 text-slate-900 leading-relaxed min-w-[220px]">
                              {row.question}
                            </td>
                            <td className="px-3.5 py-2.5 text-rose-800 bg-rose-50/40 whitespace-nowrap">
                              {row.oldAnswer}
                            </td>
                            <td className="px-3.5 py-2.5 text-emerald-900 bg-emerald-50/40 leading-relaxed min-w-[220px]">
                              {row.currentUpdate}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}

            {tab === 'weightage' && (
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-3 font-semibold text-slate-700">অধ্যায় / টপিক</th>
                      <th className="px-4 py-3 font-semibold text-slate-700">English Topic</th>
                      <th className="px-4 py-3 font-semibold text-emerald-800 whitespace-nowrap">প্রশ্ন সংখ্যা</th>
                      <th className="px-4 py-3 font-semibold text-emerald-800 whitespace-nowrap">শতকরা (%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {BCS_BD_TOPIC_WEIGHTAGE.map((row) => (
                      <tr key={row.key} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-semibold text-slate-900">{row.labelBn}</td>
                        <td className="px-4 py-3 text-slate-500">{row.labelEn}</td>
                        <td className="px-4 py-3 font-bold tabular-nums text-slate-900">{row.count}</td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <span className="font-semibold tabular-nums text-slate-800 w-11">
                              {row.pct.toFixed(1)}%
                            </span>
                            <div className="h-2 w-32 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-emerald-600"
                                style={{ width: `${Math.min(100, (row.pct / maxPct) * 100)}%` }}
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

            {tab === 'context' && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {BCS_BD_YEAR_CONTEXT.map((item) => (
                  <div
                    key={item.era}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2"
                  >
                    <div className="text-xs font-bold text-emerald-900">{item.era}</div>
                    <div className="text-sm font-semibold text-slate-900">{item.focus}</div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      <strong>মূল ধরন ও উদাহরণ:</strong> {item.examples}
                    </p>
                    <p className="rounded-lg border border-teal-200 bg-white px-3 py-2 text-[11px] text-teal-900 leading-relaxed">
                      <strong>ট্রেন্ড:</strong> {item.trend}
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
