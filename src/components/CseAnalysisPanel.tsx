import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Flag,
  Flame,
  ListChecks,
  Search,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  CSE_CHAPTER_STATS,
  CSE_CORPUS_SUMMARY,
  CSE_EXAMINER_PROFILES,
  CSE_PREDICTED_QUESTIONS,
  CSE_QUESTION_TYPES,
  CSE_REPEATED_FAMILIES,
  CSE_REVISION_ROADMAP,
  CSE_SYLLABUS_FLAGS,
  CSE_TREND_TAKEAWAYS,
  CSE_YEAR_TRENDS,
} from '../data/cseExamAnalysis';
import { StudyChapter } from '../types';

const ROADMAP_STORAGE_KEY = 'cse-roadmap-done-v1';

interface CseAnalysisPanelProps {
  chapters: StudyChapter[];
  onOpenChapterWritten: (chapter: StudyChapter) => void;
  onOpenChapterReader: (chapter: StudyChapter) => void;
}

type AnalysisTab = 'heatmap' | 'predicted' | 'roadmap' | 'examiners';

export const CseAnalysisPanel: React.FC<CseAnalysisPanelProps> = ({
  chapters,
  onOpenChapterWritten,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [tab, setTab] = useState<AnalysisTab>('heatmap');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | 'High' | 'Medium' | 'Low'>('ALL');
  const [predSearch, setPredSearch] = useState('');
  const [roadmapDone, setRoadmapDone] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(ROADMAP_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(ROADMAP_STORAGE_KEY, JSON.stringify(roadmapDone));
    } catch {
      // ignore storage errors
    }
  }, [roadmapDone]);

  useEffect(() => {
    const onCloud = () => {
      try {
        const raw = localStorage.getItem(ROADMAP_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) setRoadmapDone(parsed);
      } catch {
        // ignore storage errors
      }
    };
    window.addEventListener('jobprep-cloud-restored', onCloud);
    return () => window.removeEventListener('jobprep-cloud-restored', onCloud);
  }, []);

  const chapterMap = useMemo(() => {
    const m = new Map<string, StudyChapter>();
    for (const c of chapters) m.set(c.id, c);
    return m;
  }, [chapters]);

  const jumpToChapter = (chapterId: string) => {
    const ch = chapterMap.get(chapterId);
    if (ch) onOpenChapterWritten(ch);
  };

  const toggleRoadmapStep = (step: number) => {
    setRoadmapDone((prev) =>
      prev.includes(step) ? prev.filter((s) => s !== step) : [...prev, step]
    );
    window.dispatchEvent(new Event('jobprep-local-action'));
  };

  const filteredPredictions = useMemo(() => {
    const q = predSearch.trim().toLowerCase();
    return CSE_PREDICTED_QUESTIONS.filter((p) => {
      if (priorityFilter !== 'ALL' && p.priority !== priorityFilter) return false;
      if (
        q &&
        !p.question.toLowerCase().includes(q) &&
        !p.chapterLabel.toLowerCase().includes(q) &&
        !p.questionType.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [priorityFilter, predSearch]);

  const maxYearQs = Math.max(...CSE_YEAR_TRENDS.map((y) => y.totalQs));
  const roadmapPct = Math.round((roadmapDone.length / CSE_REVISION_ROADMAP.length) * 100);

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-sm">
      {/* Dark Eye-Catching Hero Strip */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-teal-950 p-5 sm:p-6 text-white space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-400/20 border border-teal-300/30 px-2.5 py-0.5 text-[11px] font-semibold text-teal-200">
              <Sparkles className="h-3 w-3" />
              BD 9th-Grade CSE Intelligence • 2019–2026
            </div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight">
              Exam Pattern Analysis, 33 Predicted Families &amp; 24-Step Roadmap
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl">
              Built strictly from {CSE_CORPUS_SUMMARY.corePapers} deduplicated BD government CSE papers ({CSE_CORPUS_SUMMARY.grade9Papers} Grade-9), plus historical (2011–18) and supplementary banks — every question includes a Beginner Intuition + Exam-Ready Answer.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer shrink-0"
          >
            {expanded ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                Collapse
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                Expand Analysis
              </>
            )}
          </button>
        </div>

        {/* Stat Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[
            { label: 'Core Exams', value: `${CSE_CORPUS_SUMMARY.corePapers}`, sub: '2019–2026' },
            { label: 'Grade-9 Papers', value: `${CSE_CORPUS_SUMMARY.grade9Papers}`, sub: 'Verified BD Govt' },
            { label: 'Total Solved Qs', value: CSE_CORPUS_SUMMARY.totalQuestions.toLocaleString(), sub: 'Core + Hist + Supp' },
            { label: 'Topic Chapters', value: '14', sub: 'Dual-layer answers' },
            { label: 'Predicted Rows', value: '33', sub: 'Evidence-ranked' },
            { label: 'Roadmap Done', value: `${roadmapDone.length}/24`, sub: `${roadmapPct}% complete` },
          ].map((st) => (
            <div
              key={st.label}
              className="rounded-xl border border-white/10 bg-white/8 backdrop-blur-xs px-3 py-2.5"
            >
              <div className="text-lg font-bold tracking-tight text-white font-mono">
                {st.value}
              </div>
              <div className="text-[11px] font-semibold text-teal-200">{st.label}</div>
              <div className="text-[10px] text-slate-400">{st.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {expanded && (
        <div className="p-5 sm:p-6 space-y-5">
          {/* Interactive Tab Switcher */}
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1.5">
            {(
              [
                { id: 'heatmap', label: 'Topic Frequency Heatmap', Icon: BarChart3 },
                { id: 'predicted', label: '33 Predicted Questions', Icon: Flame },
                { id: 'roadmap', label: `24-Step Roadmap (${roadmapDone.length}/24)`, Icon: ListChecks },
                { id: 'examiners', label: 'Examiners, Trends & Flags', Icon: Compass },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                  tab === id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          {/* TAB 1: TOPIC FREQUENCY HEATMAP */}
          {tab === 'heatmap' && (
            <div className="space-y-6">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    Frequency Across 102 Core Exams (Click any bar to practice)
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    Bar width = papers appearing (/102)
                  </span>
                </div>

                <div className="space-y-2">
                  {CSE_CHAPTER_STATS.slice()
                    .sort((a, b) => b.papers - a.papers)
                    .map((st) => {
                      const pct = Math.round((st.papers / 102) * 100);
                      const isBigFive = st.tierGroup === 'Core Big Five Pillars';
                      return (
                        <button
                          key={st.chapterId}
                          type="button"
                          onClick={() => jumpToChapter(st.chapterId)}
                          className="group w-full rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-teal-50/40 hover:border-teal-300 px-3.5 py-2.5 text-left transition cursor-pointer"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                            <div className="flex flex-wrap items-center gap-2 min-w-0">
                              <span className="text-xs font-semibold text-slate-900 group-hover:text-teal-800 truncate">
                                {st.title}
                              </span>
                              {st.syllabusFlag && (
                                <span className="rounded-md bg-amber-100 border border-amber-200 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                                  FLAG
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-[11px] shrink-0">
                              <span className="font-mono font-bold text-slate-800">
                                {st.papers}/102
                              </span>
                              <span className="text-slate-400">•</span>
                              <span className="text-slate-600 font-medium">
                                {st.totalQs} Qs ({st.coreQs} core)
                              </span>
                              <span className="hidden sm:inline rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[10px] text-slate-500">
                                {st.markRange}m
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-teal-600 group-hover:translate-x-0.5 transition" />
                            </div>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-slate-200/70 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                isBigFive
                                  ? 'bg-gradient-to-r from-indigo-600 via-teal-600 to-emerald-500'
                                  : st.syllabusFlag
                                  ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                                  : 'bg-gradient-to-r from-sky-500 to-teal-500'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                </div>
              </div>

              {/* Question Types Chip Grid */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-slate-900">
                  Question Type Distribution (1,320 Core Questions)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {CSE_QUESTION_TYPES.map((qt) => (
                    <div
                      key={qt.label}
                      className="rounded-xl border border-slate-200 bg-white p-3 space-y-1 shadow-2xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900 leading-tight">
                          {qt.label}
                        </span>
                        <span className="font-mono text-xs font-bold text-teal-700">
                          {qt.count}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {qt.papers}/102 papers — {qt.context}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top 10 Repeated Question Families */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-slate-900">
                  Top 10 Most Repeated Question Families
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {CSE_REPEATED_FAMILIES.map((rf) => (
                    <button
                      key={rf.rank}
                      type="button"
                      onClick={() => jumpToChapter(rf.chapterId)}
                      className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/30 p-3 text-left transition cursor-pointer"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-900 font-mono text-[11px] font-bold text-white">
                        {rf.rank}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <span className="text-xs font-bold text-slate-900">{rf.title}</span>
                          <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-semibold text-indigo-800">
                            {rf.frequency}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                          {rf.details}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: 33 PREDICTED QUESTIONS */}
          {tab === 'predicted' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['ALL', 'High', 'Medium', 'Low'] as const).map((pr) => (
                    <button
                      key={pr}
                      type="button"
                      onClick={() => setPriorityFilter(pr)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${
                        priorityFilter === pr
                          ? pr === 'High'
                            ? 'border-rose-600 bg-rose-600 text-white'
                            : pr === 'Medium'
                            ? 'border-amber-600 bg-amber-500 text-white'
                            : 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {pr === 'ALL' ? `All (${CSE_PREDICTED_QUESTIONS.length})` : pr}
                    </button>
                  ))}
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={predSearch}
                    onChange={(e) => setPredSearch(e.target.value)}
                    placeholder="Filter predicted topic..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs focus:border-teal-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-slate-900 text-white">
                      <th className="px-3 py-2.5 font-semibold">#</th>
                      <th className="px-3 py-2.5 font-semibold">Predicted Question Family</th>
                      <th className="px-3 py-2.5 font-semibold">Priority</th>
                      <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Frequency</th>
                      <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Marks</th>
                      <th className="px-3 py-2.5 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPredictions.map((p) => (
                      <tr key={p.id} className="hover:bg-teal-50/30 align-top">
                        <td className="px-3 py-2.5 font-mono text-slate-400">{p.id}</td>
                        <td className="px-3 py-2.5 space-y-1 max-w-md">
                          <div className="font-semibold text-slate-900 leading-snug">
                            {p.question}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {p.chapterLabel} • {p.questionType} • {p.years}
                          </div>
                          <div className="text-[11px] text-slate-600 italic">{p.reason}</div>
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap">
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              p.priority === 'High'
                                ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                : p.priority === 'Medium'
                                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                : 'bg-slate-100 text-slate-700 border border-slate-200'
                            }`}
                          >
                            {p.priority}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 font-mono text-[11px] text-slate-700 whitespace-nowrap">
                          {p.frequency}
                        </td>
                        <td className="px-3 py-2.5 text-[11px] text-slate-600 whitespace-nowrap">
                          {p.expectedMarks}
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => jumpToChapter(p.chapterId)}
                            className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-teal-800 cursor-pointer"
                          >
                            Open
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: 24-STEP REVISION ROADMAP */}
          {tab === 'roadmap' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal-200 bg-teal-50/50 px-4 py-3">
                <span className="text-xs font-semibold text-teal-900">
                  Your 24-Step Roadmap Progress (saved automatically in browser)
                </span>
                <span className="font-mono text-xs font-bold text-teal-800">
                  {roadmapDone.length} / 24 Completed ({roadmapPct}%)
                </span>
              </div>

              {([1, 2, 3] as const).map((tier) => {
                const tierMeta = {
                  1: {
                    title: 'Tier 1: Must-Do Topics (Study First — Steps 1–8)',
                    badge: 'Highest ROI',
                    cls: 'border-rose-200 bg-rose-50/50 text-rose-900',
                  },
                  2: {
                    title: 'Tier 2: Should-Do Topics (High Differentiators — Steps 9–17)',
                    badge: 'BUET / Bank / BCS',
                    cls: 'border-indigo-200 bg-indigo-50/50 text-indigo-900',
                  },
                  3: {
                    title: 'Tier 3: Quick-Revision & Track-Specific (Steps 18–24)',
                    badge: 'Tailor to Org',
                    cls: 'border-amber-200 bg-amber-50/50 text-amber-900',
                  },
                }[tier];

                const items = CSE_REVISION_ROADMAP.filter((s) => s.tier === tier);

                return (
                  <div key={tier} className="space-y-2">
                    <div
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2 ${tierMeta.cls}`}
                    >
                      <span className="text-xs font-bold">{tierMeta.title}</span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider opacity-80">
                        {tierMeta.badge}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {items.map((st) => {
                        const checked = roadmapDone.includes(st.step);
                        return (
                          <div
                            key={st.step}
                            className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border px-3.5 py-3 transition ${
                              checked
                                ? 'border-emerald-300 bg-emerald-50/60'
                                : 'border-slate-200 bg-white hover:border-teal-300'
                            }`}
                          >
                            <label className="flex items-start gap-3 cursor-pointer flex-1 min-w-0">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleRoadmapStep(st.step)}
                                className="mt-1 h-4 w-4 accent-emerald-600 cursor-pointer"
                              />
                              <div className="min-w-0 space-y-0.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono text-[11px] font-bold text-slate-400">
                                    #{String(st.step).padStart(2, '0')}
                                  </span>
                                  <span
                                    className={`text-xs font-semibold ${
                                      checked
                                        ? 'text-emerald-900 line-through opacity-80'
                                        : 'text-slate-900'
                                    }`}
                                  >
                                    {st.title}
                                  </span>
                                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                                    {st.frequency}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-500 leading-relaxed">
                                  {st.details}
                                </p>
                              </div>
                            </label>
                            <button
                              type="button"
                              onClick={() => jumpToChapter(st.chapterId)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-teal-800 hover:border-teal-400 hover:bg-teal-50 cursor-pointer shrink-0 self-end sm:self-center"
                            >
                              {checked ? <CheckCircle2 className="h-3 w-3 text-emerald-600" /> : null}
                              Study Chapter
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 4: EXAMINERS, TRENDS & FLAGS */}
          {tab === 'examiners' && (
            <div className="space-y-6">
              {/* Year-by-year bar chart */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-teal-700" />
                  <h3 className="text-sm font-bold text-slate-900">
                    Year-by-Year Volume (2019–2026: 1,320 Core Questions)
                  </h3>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 items-end rounded-xl border border-slate-200 bg-slate-50/70 p-4 pt-6">
                  {CSE_YEAR_TRENDS.map((yt) => {
                    const hPct = Math.max(12, Math.round((yt.totalQs / maxYearQs) * 100));
                    return (
                      <div key={yt.year} className="flex flex-col items-center gap-1.5" title={yt.topTopics}>
                        <span className="font-mono text-[11px] font-bold text-slate-800">
                          {yt.totalQs}
                        </span>
                        <div className="w-full h-24 flex items-end justify-center">
                          <div
                            className="w-8 sm:w-9 rounded-t-lg bg-gradient-to-t from-indigo-600 via-teal-600 to-emerald-400 shadow-2xs"
                            style={{ height: `${hPct}%` }}
                          />
                        </div>
                        <div className="text-center">
                          <div className="text-[11px] font-bold text-slate-900">{yt.year}</div>
                          <div className="text-[9px] text-slate-400">{yt.papers}p</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <ul className="space-y-1.5">
                  {CSE_TREND_TAKEAWAYS.map((t, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Examiner Profiles */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Examiner Authority Profiles</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {CSE_EXAMINER_PROFILES.map((ex) => (
                    <div
                      key={ex.authority}
                      className={`rounded-xl border p-4 space-y-2 ${ex.accentClass}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-bold text-slate-900">{ex.authority}</h4>
                        <span className="font-mono text-[11px] font-semibold text-slate-600">
                          {ex.papers}p • {ex.totalQs} Qs
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">{ex.style}</p>
                      <p className="text-[11px] text-slate-600">
                        <strong>Top:</strong> {ex.topTopics}
                      </p>
                      <p className="text-[11px] font-medium text-teal-900 bg-white/80 rounded-lg px-2.5 py-1.5 border border-slate-200/70">
                        {ex.strategyTip}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Syllabus Flags */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Flag className="h-4 w-4 text-amber-600" />
                  <h3 className="text-sm font-bold text-slate-900">Syllabus Flags (Check Before Spending Heavy Time)</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {CSE_SYLLABUS_FLAGS.map((fl) => (
                    <div
                      key={fl.id}
                      className={`rounded-xl border p-3.5 space-y-1 ${
                        fl.severity === 'warn'
                          ? 'border-amber-200 bg-amber-50/60'
                          : 'border-sky-200 bg-sky-50/50'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                          <AlertTriangle
                            className={`h-3.5 w-3.5 ${
                              fl.severity === 'warn' ? 'text-amber-600' : 'text-sky-600'
                            }`}
                          />
                          {fl.title}
                        </span>
                        <span className="rounded bg-white/90 border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                          {fl.scope}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">{fl.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
