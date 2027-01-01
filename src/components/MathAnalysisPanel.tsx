import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  Scale,
  Sparkles,
  Zap,
} from 'lucide-react';
import { StudyChapter } from '../types';

const ROADMAP_KEY = 'math-dual-roadmap-done-v1';

interface MathTopicWeight {
  num: string;
  label: string;
  bcsCount: number;
  bcsPct: number;
  ibaCount: number;
  ibaPct: number;
  priority: 'Both high-yield' | 'IBA heavier' | 'BCS heavier';
  bcsChapterId: string;
  ibaChapterId: string;
}

const WEIGHTAGE_ROWS: MathTopicWeight[] = [
  {
    num: '01',
    label: 'Number Properties, Primes, Remainder & LCM-HCF',
    bcsCount: 90,
    bcsPct: 16.0,
    ibaCount: 24,
    ibaPct: 15.6,
    priority: 'Both high-yield',
    bcsChapterId: 'math-bcs-topic-01-numbers',
    ibaChapterId: 'math-iba-topic-01-numbers',
  },
  {
    num: '02',
    label: 'Percentage, Profit-Loss & Interest',
    bcsCount: 59,
    bcsPct: 10.5,
    ibaCount: 19,
    ibaPct: 12.3,
    priority: 'Both high-yield',
    bcsChapterId: 'math-bcs-topic-02-percent-profit',
    ibaChapterId: 'math-iba-topic-02-percent-profit',
  },
  {
    num: '03',
    label: 'Ratio, Mixture, Average, Age & Unitary',
    bcsCount: 37,
    bcsPct: 6.6,
    ibaCount: 29,
    ibaPct: 18.8,
    priority: 'IBA heavier',
    bcsChapterId: 'math-bcs-topic-03-ratio-avg-age',
    ibaChapterId: 'math-iba-topic-03-ratio-avg-age',
  },
  {
    num: '04',
    label: 'Time & Work, Pipe, Distance, Train & Boat',
    bcsCount: 30,
    bcsPct: 5.3,
    ibaCount: 22,
    ibaPct: 14.3,
    priority: 'IBA heavier',
    bcsChapterId: 'math-bcs-topic-04-time-work-dist',
    ibaChapterId: 'math-iba-topic-04-time-work-dist',
  },
  {
    num: '05',
    label: 'Algebraic Expressions, Equations & Inequalities',
    bcsCount: 101,
    bcsPct: 18.0,
    ibaCount: 24,
    ibaPct: 15.6,
    priority: 'Both high-yield',
    bcsChapterId: 'math-bcs-topic-05-algebra-ineq',
    ibaChapterId: 'math-iba-topic-05-algebra-ineq',
  },
  {
    num: '06',
    label: 'Exponents, Roots, Logarithms & Series',
    bcsCount: 77,
    bcsPct: 13.7,
    ibaCount: 8,
    ibaPct: 5.2,
    priority: 'BCS heavier',
    bcsChapterId: 'math-bcs-topic-06-exp-log-series',
    ibaChapterId: 'math-iba-topic-06-exp-log-series',
  },
  {
    num: '07',
    label: 'Sets, Venn Diagram, Grid & Functions',
    bcsCount: 23,
    bcsPct: 4.1,
    ibaCount: 4,
    ibaPct: 2.6,
    priority: 'Both high-yield',
    bcsChapterId: 'math-bcs-topic-07-sets-func',
    ibaChapterId: 'math-iba-topic-07-sets-func',
  },
  {
    num: '08',
    label: 'Permutation, Combination, Probability & Stats',
    bcsCount: 28,
    bcsPct: 5.0,
    ibaCount: 10,
    ibaPct: 6.5,
    priority: 'Both high-yield',
    bcsChapterId: 'math-bcs-topic-08-pnc-prob-stat',
    ibaChapterId: 'math-iba-topic-08-pnc-prob-stat',
  },
  {
    num: '09',
    label: 'Geometry, Mensuration & Solid Geometry',
    bcsCount: 96,
    bcsPct: 17.1,
    ibaCount: 10,
    ibaPct: 6.5,
    priority: 'BCS heavier',
    bcsChapterId: 'math-bcs-topic-09-geometry',
    ibaChapterId: 'math-iba-topic-09-geometry',
  },
  {
    num: '10',
    label: 'Coordinate Geometry, Trigonometry & Mental Math',
    bcsCount: 20,
    bcsPct: 3.6,
    ibaCount: 4,
    ibaPct: 2.6,
    priority: 'Both high-yield',
    bcsChapterId: 'math-bcs-topic-10-coord-trig',
    ibaChapterId: 'math-iba-topic-10-coord-trig',
  },
];

const DIFF_ROWS = [
  {
    dimension: 'Language',
    bcs: 'Mostly Bangla — clear, direct textbook phrasing.',
    iba: 'Mix of dense 2–4 line English word problems & Bangla (BCIC/govt exams).',
  },
  {
    dimension: 'Difficulty Style',
    bcs: 'Direct formula, standard Class 8–10 algebra & geometry.',
    iba: 'Conceptual + trap-heavy: sign/zero/negative traps, "must be true", multi-step word problems.',
  },
  {
    dimension: 'Options & Traps',
    bcs: '4 options (ক–ঘ); rarely "None of these".',
    iba: '5 options (A–E); frequent "None of these" / "কোনটিই নয়" — always verify exact values!',
  },
  {
    dimension: 'Heavy Topics',
    bcs: 'Algebra (18.0%), Geometry (17.1%), Numbers (16.0%), Exponents/Logs/Series (13.7%).',
    iba: 'Ratio/Mixture/Avg (18.8%), Numbers (15.6%), Algebra (15.6%), Time/Work/Dist (14.3%).',
  },
  {
    dimension: 'Time Pressure',
    bcs: '~1 min/question (manageable with standard shortcuts).',
    iba: '45–60 sec/question with negative marking — smart elimination & plug-in mandatory.',
  },
  {
    dimension: 'Calculator',
    bcs: 'Not allowed.',
    iba: 'Not allowed — fractions (1/8 = 12.5%, 1/6 = 16.67%) and factoring save huge time.',
  },
];

const ROADMAP_WEEKS = [
  {
    week: 1,
    topic: 'Numbers & Exponents',
    bcsStep: 'BCS Topic 01 (90 Qs) + Topic 06 (77 Qs)',
    ibaStep: 'IBA Topic 01 (24 Qs — odd/even, +/-, remainders) + Topic 06 (8 Qs)',
    bcsId: 'math-bcs-topic-01-numbers',
    ibaId: 'math-iba-topic-01-numbers',
  },
  {
    week: 2,
    topic: 'Percentage, Profit-Loss & Interest',
    bcsStep: 'BCS Topic 02 (59 Qs) — memorize x ± y + xy/100',
    ibaStep: 'IBA Topic 02 (19 Qs) — watch markup vs discount vs cost base',
    bcsId: 'math-bcs-topic-02-percent-profit',
    ibaId: 'math-iba-topic-02-percent-profit',
  },
  {
    week: 3,
    topic: 'Ratio, Mixture, Average & Age',
    bcsStep: 'BCS Topic 03 (37 Qs) — alligation cross method',
    ibaStep: 'IBA Topic 03 (29 Qs — #1 IBA topic!) — weighted avg & unit ratio',
    bcsId: 'math-bcs-topic-03-ratio-avg-age',
    ibaId: 'math-iba-topic-03-ratio-avg-age',
  },
  {
    week: 4,
    topic: 'Time & Work, Pipe, Distance & Train',
    bcsStep: 'BCS Topic 04 (30 Qs) — LCM work method',
    ibaStep: 'IBA Topic 04 (22 Qs) — relative speed, breaks & circular tracks',
    bcsId: 'math-bcs-topic-04-time-work-dist',
    ibaId: 'math-iba-topic-04-time-work-dist',
  },
  {
    week: 5,
    topic: 'Algebra, Equations & Inequalities',
    bcsStep: 'BCS Topic 05 (101 Qs) — identities & absolute value',
    ibaStep: 'IBA Topic 05 (24 Qs) — quadratic min/max & negative inequalities',
    bcsId: 'math-bcs-topic-05-algebra-ineq',
    ibaId: 'math-iba-topic-05-algebra-ineq',
  },
  {
    week: 6,
    topic: 'Sets, Venn Diagrams & Functions',
    bcsStep: 'BCS Topic 07 (23 Qs) — 2-set & 3-set formulas',
    ibaStep: 'IBA Topic 07 (4 Qs) — 2×2 grid method & overlapping sets',
    bcsId: 'math-bcs-topic-07-sets-func',
    ibaId: 'math-iba-topic-07-sets-func',
  },
  {
    week: 7,
    topic: 'P&C, Probability & Statistics',
    bcsStep: 'BCS Topic 08 (28 Qs) — nPr vs nCr, 1 − P(none)',
    ibaStep: 'IBA Topic 08 (10 Qs) — "at least 1", restrictions, median/SD logic',
    bcsId: 'math-bcs-topic-08-pnc-prob-stat',
    ibaId: 'math-iba-topic-08-pnc-prob-stat',
  },
  {
    week: 8,
    topic: 'Geometry, Coordinate & Mixed Mocks',
    bcsStep: 'BCS Topic 09 (96 Qs) + Topic 10 (20 Qs)',
    ibaStep: 'IBA Topic 09 (10 Qs) + Topic 10 (4 Qs) + full Exam-Wise papers',
    bcsId: 'math-bcs-topic-09-geometry',
    ibaId: 'math-iba-topic-09-geometry',
  },
];

type TabId = 'weightage' | 'differences' | 'roadmap' | 'formulas';

interface MathAnalysisPanelProps {
  guideChapter?: StudyChapter;
  allChapters?: StudyChapter[];
  onStartChapterMcq?: (chapter: StudyChapter) => void;
  onOpenChapterReader?: (chapter: StudyChapter) => void;
}

export const MathAnalysisPanel: React.FC<MathAnalysisPanelProps> = ({
  guideChapter,
  allChapters = [],
  onStartChapterMcq,
}) => {
  const [tab, setTab] = useState<TabId>('weightage');
  const [doneWeeks, setDoneWeeks] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(ROADMAP_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(ROADMAP_KEY, JSON.stringify(doneWeeks));
    } catch {
      // ignore storage errors
    }
  }, [doneWeeks]);

  useEffect(() => {
    const onCloud = () => {
      try {
        const raw = localStorage.getItem(ROADMAP_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) setDoneWeeks(parsed);
      } catch {
        // ignore storage errors
      }
    };
    window.addEventListener('jobprep-cloud-restored', onCloud);
    return () => window.removeEventListener('jobprep-cloud-restored', onCloud);
  }, []);

  const chapterMap = useMemo(() => {
    const map = new Map<string, StudyChapter>();
    for (const c of allChapters) map.set(c.id, c);
    return map;
  }, [allChapters]);

  const toggleWeek = (week: number) => {
    setDoneWeeks((prev) =>
      prev.includes(week) ? prev.filter((w) => w !== week) : [...prev, week]
    );
    window.dispatchEvent(new Event('jobprep-local-action'));
  };

  const openTopic = (chapterId: string) => {
    const ch = chapterMap.get(chapterId);
    if (ch && onStartChapterMcq) onStartChapterMcq(ch);
  };

  const flashcards = guideChapter?.flashcards ?? [];
  const quickRules = guideChapter?.quickFormulasOrRules ?? [];
  const roadmapPct = Math.round((doneWeeks.length / ROADMAP_WEEKS.length) * 100);
  const maxPct = 20;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
      {/* Hero */}
      <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 p-5 sm:p-6 text-white space-y-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-400/20 border border-teal-300/30 px-2.5 py-0.5 text-[11px] font-semibold text-teal-200">
            <Sparkles className="h-3 w-3" />
            Pure Data Analysis &amp; Strategy Guide — No MCQs Here
          </div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight">
            BCS (10th–50th) vs. IBA Recent Math — Complete Analysis
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl">
            Real topic weightage computed directly from 561 BCS Preliminary Math questions (41 exams) and 154 IBA Recent Math questions (8 exams: IBA MBA 68/67, NSI AD 2025, Petrobangla 2024, BIDA AD 2026, BCIC 2025).
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl bg-white/10 border border-white/10 px-3.5 py-2.5">
            <div className="text-lg font-bold">561</div>
            <div className="text-[11px] text-slate-300">BCS Math Qs (41 Exams)</div>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/10 px-3.5 py-2.5">
            <div className="text-lg font-bold">154</div>
            <div className="text-[11px] text-slate-300">IBA Recent Qs (8 Exams)</div>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/10 px-3.5 py-2.5">
            <div className="text-lg font-bold">10</div>
            <div className="text-[11px] text-slate-300">Shared Core Topics</div>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/10 px-3.5 py-2.5">
            <div className="text-lg font-bold">{roadmapPct}%</div>
            <div className="text-[11px] text-slate-300">8-Week Roadmap Done</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
        {(
          [
            { id: 'weightage', label: 'Weightage Analysis (561 vs 154)', icon: BarChart3 },
            { id: 'differences', label: 'BCS vs. IBA Differences', icon: Scale },
            { id: 'roadmap', label: '8-Week Dual Roadmap', icon: Calendar },
            { id: 'formulas', label: `Formula Shortcuts (${flashcards.length})`, icon: Zap },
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

      {/* Tab Content */}
      <div className="p-5 sm:p-6 space-y-5">
        {tab === 'weightage' && (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-rose-700">
                  IBA Heavier (+2.8× Share)
                </div>
                <p className="mt-1 text-xs text-slate-700 leading-relaxed">
                  <strong>Ratio/Mixture/Avg (18.8%)</strong> + <strong>Time/Work/Distance (14.3%)</strong> make up <strong>33.1%</strong> of IBA vs only <strong>11.9%</strong> of BCS.
                </p>
              </div>
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
                  BCS Heavier (+2.6× Share)
                </div>
                <p className="mt-1 text-xs text-slate-700 leading-relaxed">
                  <strong>Geometry (17.1%)</strong> + <strong>Exponents/Logs/Series (13.7%)</strong> make up <strong>30.8%</strong> of BCS vs only <strong>11.7%</strong> of IBA.
                </p>
              </div>
              <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-teal-800">
                  Shared Goldmine
                </div>
                <p className="mt-1 text-xs text-slate-700 leading-relaxed">
                  <strong>Numbers</strong>, <strong>Percentage/Profit-Loss</strong>, and <strong>Algebra</strong> together drive <strong>44.5% of BCS</strong> &amp; <strong>43.5% of IBA</strong>!
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-slate-700">Topic</th>
                    <th className="px-4 py-3 font-semibold text-indigo-800 whitespace-nowrap">
                      BCS Math (561 Qs)
                    </th>
                    <th className="px-4 py-3 font-semibold text-rose-800 whitespace-nowrap">
                      IBA Recent (154 Qs)
                    </th>
                    <th className="px-4 py-3 font-semibold text-slate-700 whitespace-nowrap">
                      Priority
                    </th>
                    {onStartChapterMcq && allChapters.length > 0 && (
                      <th className="px-4 py-3 font-semibold text-slate-700 whitespace-nowrap">
                        Practice
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {WEIGHTAGE_ROWS.map((row) => {
                    const badgeCls =
                      row.priority === 'IBA heavier'
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : row.priority === 'BCS heavier'
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        : 'bg-teal-50 text-teal-800 border-teal-200';
                    const bcsWidth = Math.min(100, (row.bcsPct / maxPct) * 100);
                    const ibaWidth = Math.min(100, (row.ibaPct / maxPct) * 100);
                    return (
                      <tr key={row.num} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-medium text-slate-900">
                          <span className="font-mono text-slate-400 mr-2">{row.num}.</span>
                          {row.label}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="font-semibold text-slate-900 tabular-nums">
                            {row.bcsCount} <span className="text-slate-500 font-normal">({row.bcsPct.toFixed(1)}%)</span>
                          </div>
                          <div className="mt-1 h-1.5 w-28 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-indigo-500"
                              style={{ width: `${bcsWidth}%` }}
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="font-semibold text-slate-900 tabular-nums">
                            {row.ibaCount} <span className="text-slate-500 font-normal">({row.ibaPct.toFixed(1)}%)</span>
                          </div>
                          <div className="mt-1 h-1.5 w-28 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-rose-500"
                              style={{ width: `${ibaWidth}%` }}
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-semibold ${badgeCls}`}>
                            {row.priority}
                          </span>
                        </td>
                        {onStartChapterMcq && allChapters.length > 0 && (
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              {chapterMap.has(row.bcsChapterId) && (
                                <button
                                  onClick={() => openTopic(row.bcsChapterId)}
                                  className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1 text-[10px] font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                                >
                                  BCS
                                </button>
                              )}
                              {chapterMap.has(row.ibaChapterId) && (
                                <button
                                  onClick={() => openTopic(row.ibaChapterId)}
                                  className="rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[10px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                                >
                                  IBA
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'differences' && (
          <div className="space-y-4">
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-slate-700 whitespace-nowrap">Dimension</th>
                    <th className="px-4 py-3 font-semibold text-indigo-800">BCS Preliminary Math (BPSC)</th>
                    <th className="px-4 py-3 font-semibold text-rose-800">IBA / NSI / Petrobangla / BIDA / BCIC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {DIFF_ROWS.map((row) => (
                    <tr key={row.dimension} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">{row.dimension}</td>
                      <td className="px-4 py-3 text-slate-700 leading-relaxed">{row.bcs}</td>
                      <td className="px-4 py-3 text-slate-700 leading-relaxed">{row.iba}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 text-xs text-slate-800 leading-relaxed">
              <div className="flex items-center gap-1.5 font-semibold text-teal-900 mb-1">
                <Compass className="h-4 w-4" />
                Golden Rule for Preparing Both Together
              </div>
              Never study BCS and IBA separately from scratch. Build the <strong>concept once</strong> using simple formulas, drill <strong>BCS Topic-Wise</strong> first to lock formula speed, then immediately jump to <strong>IBA Topic-Wise</strong> on the exact same topic to build immunity to traps, word problems, and <em>&ldquo;None of these&rdquo;</em> options.
            </div>
          </div>
        )}

        {tab === 'roadmap' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-slate-600">
                Check off each week as you complete both steps ({doneWeeks.length}/{ROADMAP_WEEKS.length} done).
              </div>
              <div className="h-2 w-40 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-teal-600 transition-all"
                  style={{ width: `${roadmapPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-2.5">
              {ROADMAP_WEEKS.map((w) => {
                const isDone = doneWeeks.includes(w.week);
                return (
                  <div
                    key={w.week}
                    className={`rounded-xl border p-4 transition ${
                      isDone ? 'border-teal-200 bg-teal-50/50' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <button
                        onClick={() => toggleWeek(w.week)}
                        className="flex items-start gap-3 text-left cursor-pointer"
                      >
                        <CheckCircle2
                          className={`mt-0.5 h-5 w-5 shrink-0 ${
                            isDone ? 'text-teal-600' : 'text-slate-300'
                          }`}
                        />
                        <div>
                          <div className="text-xs font-semibold text-teal-700">Week {w.week}</div>
                          <div className={`text-sm font-semibold ${isDone ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                            {w.topic}
                          </div>
                          <div className="mt-1.5 space-y-1 text-xs text-slate-600">
                            <div><span className="font-semibold text-indigo-700">Step 1:</span> {w.bcsStep}</div>
                            <div><span className="font-semibold text-rose-700">Step 2:</span> {w.ibaStep}</div>
                          </div>
                        </div>
                      </button>

                      {onStartChapterMcq && allChapters.length > 0 && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          {chapterMap.has(w.bcsId) && (
                            <button
                              onClick={() => openTopic(w.bcsId)}
                              className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                            >
                              BCS <ArrowRight className="h-3 w-3" />
                            </button>
                          )}
                          {chapterMap.has(w.ibaId) && (
                            <button
                              onClick={() => openTopic(w.ibaId)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                            >
                              IBA <ArrowRight className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                <BookOpen className="h-3.5 w-3.5 text-teal-700" />
                Daily 60-Minute Dual Math Routine
              </div>
              <ol className="list-decimal pl-5 space-y-1 text-xs text-slate-700">
                <li><strong>15 min:</strong> Review 3–5 formulas/shortcuts from this week&apos;s topic.</li>
                <li><strong>20 min:</strong> Solve 10–15 BCS Topic-Wise MCQs (speed &amp; formula lock).</li>
                <li><strong>20 min:</strong> Solve 6–8 IBA Topic-Wise MCQs (test <code>-2, -½, 0, ½, 1, 2</code> &amp; check <em>&ldquo;None of these&rdquo;</em>!).</li>
                <li><strong>5 min:</strong> Save tricky questions with <strong>Add to Revision</strong>.</li>
              </ol>
            </div>
          </div>
        )}

        {tab === 'formulas' && (
          <div className="space-y-4">
            {quickRules.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Core Rules to Remember
                </h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {quickRules.map((rule, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-800"
                    >
                      {rule}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {flashcards.map((fc) => (
                <div
                  key={fc.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 space-y-2 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    {fc.tag && (
                      <span className="inline-flex rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
                        {fc.tag}
                      </span>
                    )}
                    <h4 className="text-xs font-semibold text-slate-900 leading-snug">{fc.front}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{fc.back}</p>
                  </div>
                  {fc.mnemonic && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-900">
                      {fc.mnemonic}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
