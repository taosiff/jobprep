import React from 'react';
import { Clock, ExternalLink, FileText, Play } from 'lucide-react';
import { EXAM_TAKERS } from '../data/jobBlueprints';
import { MODEL_TEST_PAPERS, ModelTestBlueprint } from '../data/modelTests';
import { PREVIOUS_PAPER_RESOURCES, resourceUrl } from '../data/syllabus';
import { StudyChapter } from '../types';

interface ModelTestsViewProps {
  allChapters: StudyChapter[];
  learnedChapterIds: string[];
  onStartModelTestMcq: (
    title: string,
    chapterIds: string[],
    negativeMark: number
  ) => void;
  onStartModelTestWritten: (chapterId: string | null) => void;
}

export const ModelTestsView: React.FC<ModelTestsViewProps> = ({
  allChapters,
  learnedChapterIds,
  onStartModelTestMcq,
  onStartModelTestWritten,
}) => {
  const countPaperQuestions = (mt: ModelTestBlueprint) => {
    const matched = allChapters.filter((c) => mt.chapterIds.includes(c.id));
    const mcqCount = matched.reduce((sum, c) => sum + c.mcqs.length, 0);
    const writtenCount = matched.reduce((sum, c) => sum + c.written.length, 0);
    return { mcqCount, writtenCount };
  };

  const learnedChapters = allChapters.filter((c) => learnedChapterIds.includes(c.id));
  const learnedMcqCount = learnedChapters.reduce((sum, c) => sum + c.mcqs.length, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Model Tests &amp; Past Papers
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Take full previous-question model exams after completing chapters, or open your local PDF papers.
          </p>
        </div>

        <button
          disabled={learnedMcqCount === 0}
          onClick={() =>
            onStartModelTestMcq(
              `Cumulative Learned-Chapters Model Test (${learnedChapters.length} Chapters)`,
              learnedChapterIds,
              0.25
            )
          }
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-40 cursor-pointer"
        >
          <Play className="h-3.5 w-3.5" />
          Test Learned Chapters Only ({learnedMcqCount} MCQs)
        </button>
      </div>

      {/* Model Test Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {MODEL_TEST_PAPERS.map((mt) => {
          const { mcqCount, writtenCount } = countPaperQuestions(mt);
          const takerStyle =
            EXAM_TAKERS[mt.examTaker]?.badgeColor ??
            'bg-slate-100 text-slate-700 border-slate-200';

          return (
            <div
              key={mt.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${takerStyle}`}>
                    {mt.examTaker} • Neg -{mt.negativeMark.toFixed(2)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    {mt.durationMinutes}m
                  </span>
                </div>

                <h3 className="mt-3 text-base font-semibold text-slate-900">{mt.title}</h3>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">{mt.subtitle}</p>
                <p className="mt-3 text-xs text-slate-600">
                  <strong>{mcqCount}</strong> MCQs • <strong>{writtenCount}</strong> Written
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3.5">
                <button
                  onClick={() => onStartModelTestMcq(mt.title, mt.chapterIds, mt.negativeMark)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  Start Model Test
                </button>
                <button
                  onClick={() => onStartModelTestWritten(null)}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Written Lab
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Past Paper PDF Archive */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-800">
          Local Previous Question PDFs (`resource/`)
        </h2>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
          {PREVIOUS_PAPER_RESOURCES.map((item) => (
            <a
              key={item.path}
              href={resourceUrl(item.path)}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-3 px-5 py-3 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-teal-700"
            >
              <span className="inline-flex items-center gap-2.5 truncate">
                <FileText className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                {item.label}
              </span>
              <ExternalLink className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};
