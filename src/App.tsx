import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  Compass,
  Download,
  FileCheck,
  Menu,
  PlusCircle,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { BlueprintsView } from './components/BlueprintsView';
import { ChapterReaderView } from './components/ChapterReaderView';
import { ChapterStudioView } from './components/ChapterStudioView';
import { DailyLogView } from './components/DailyLogView';
import { ActiveMcqPreset, McqExamView } from './components/McqExamView';
import { MistakesBankView } from './components/MistakesBankView';
import { ModelTestsView } from './components/ModelTestsView';
import { RevisionSheetView } from './components/RevisionSheetView';
import { RevisionView } from './components/RevisionView';
import { SubjectsView } from './components/SubjectsView';
import { WrittenExamView } from './components/WrittenExamView';
import { getBuiltInChapters } from './data/chapterLoader';
import { getDailyLogs } from './data/dailyLogLoader';
import { SUBJECT_META } from './data/jobBlueprints';
import { SUBJECT_ORDER } from './data/syllabus';
import {
  DailyLearningLog,
  ExamAttemptRecord,
  StudyChapter,
  SubjectId,
  UserStudyState,
  WrittenSubmissionRecord,
} from './types';
import {
  computeDaysElapsed,
  evaluateChapterRevision,
  formatIsoDateLocal,
} from './utils/revisionEngine';
import { loadStudyState, saveStudyState } from './utils/storage';

type NavTab =
  | 'subjects'
  | 'revision'
  | 'revision-sheet'
  | 'mistakes'
  | 'daily-log'
  | 'model-tests'
  | 'mcq'
  | 'written'
  | 'reader'
  | 'blueprints'
  | 'studio';

export const App: React.FC = () => {
  const [studyState, setStudyState] = useState<UserStudyState>(() => loadStudyState());
  const [activeTab, setActiveTab] = useState<NavTab>('subjects');
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | null>(null);
  const [activeReaderChapterId, setActiveReaderChapterId] = useState<string | null>(null);
  const [revisionSheetData, setRevisionSheetData] = useState<{
    title: string;
    subtitle: string;
    chapters: StudyChapter[];
  } | null>(null);
  const [mcqPreset, setMcqPreset] = useState<ActiveMcqPreset | null>(null);
  const [writtenChapterFilter, setWrittenChapterFilter] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    saveStudyState(studyState);
  }, [studyState]);

  const builtInChapters = useMemo(() => getBuiltInChapters(), []);
  const dailyLogs = useMemo(() => getDailyLogs(), []);

  const allChapters = useMemo(() => {
    const map = new Map<string, StudyChapter>();
    for (const ch of builtInChapters) map.set(ch.id, ch);
    for (const custom of studyState.customChapters) map.set(custom.id, custom);
    return Array.from(map.values());
  }, [builtInChapters, studyState.customChapters]);

  const revisionStatuses = useMemo(
    () =>
      allChapters.map((ch) =>
        evaluateChapterRevision(
          ch,
          studyState.chapterProgress[ch.id],
          studyState.reminderThresholdDays
        )
      ),
    [allChapters, studyState.chapterProgress, studyState.reminderThresholdDays]
  );

  const overdueChapters = useMemo(
    () => revisionStatuses.filter((s) => s.status === 'OVERDUE'),
    [revisionStatuses]
  );

  const overdueLogsCount = useMemo(
    () =>
      dailyLogs.filter((l) => {
        const last = studyState.chapterProgress[l.id]?.lastPracticedAt ?? l.date;
        return computeDaysElapsed(last) > studyState.reminderThresholdDays;
      }).length,
    [dailyLogs, studyState.chapterProgress, studyState.reminderThresholdDays]
  );

  const overdueTotalCount = overdueChapters.length + overdueLogsCount;

  const learnedChapterIds = useMemo(
    () =>
      allChapters
        .filter((c) => Boolean(studyState.chapterProgress[c.id]))
        .map((c) => c.id),
    [allChapters, studyState.chapterProgress]
  );

  const activeReaderChapter = useMemo(
    () =>
      allChapters.find((c) => c.id === activeReaderChapterId) ?? allChapters[0] ?? null,
    [allChapters, activeReaderChapterId]
  );

  const handleMarkLearnedDate = (id: string, isoDate: string) => {
    setStudyState((prev) => {
      const existing = prev.chapterProgress[id];
      return {
        ...prev,
        chapterProgress: {
          ...prev.chapterProgress,
          [id]: {
            chapterId: id,
            learnedAt: existing?.learnedAt ?? isoDate,
            lastPracticedAt: isoDate,
            practiceCount: existing ? existing.practiceCount + 1 : 1,
            bestMcqAccuracy: existing?.bestMcqAccuracy ?? 0,
            lastMcqScore: existing?.lastMcqScore,
            writtenScorePct: existing?.writtenScorePct,
          },
        },
      };
    });
  };

  const handleRecordWrongAnswer = (questionId: string) => {
    setStudyState((prev) => {
      if (prev.mistakeQuestionIds.includes(questionId)) return prev;
      return {
        ...prev,
        mistakeQuestionIds: [...prev.mistakeQuestionIds, questionId],
      };
    });
  };

  const handleRemoveMistake = (questionId: string) => {
    setStudyState((prev) => ({
      ...prev,
      mistakeQuestionIds: prev.mistakeQuestionIds.filter((id) => id !== questionId),
    }));
  };

  const handleClearAllMistakes = () => {
    setStudyState((prev) => ({
      ...prev,
      mistakeQuestionIds: [],
    }));
  };

  const handleCompleteMcqExam = (
    record: ExamAttemptRecord,
    correctIds: string[],
    wrongIds: string[]
  ) => {
    const today = formatIsoDateLocal();
    setStudyState((prev) => {
      const updatedProgress = { ...prev.chapterProgress };
      for (const chId of record.chapterIds) {
        const existing = updatedProgress[chId];
        updatedProgress[chId] = {
          chapterId: chId,
          learnedAt: existing?.learnedAt ?? today,
          lastPracticedAt: today,
          practiceCount: (existing?.practiceCount ?? 0) + 1,
          bestMcqAccuracy: Math.max(existing?.bestMcqAccuracy ?? 0, record.accuracyPct),
          lastMcqScore: {
            obtained: record.obtainedMarks,
            total: record.totalMarks,
            negativePenalty: record.negativeMarkPerWrong,
            attemptedAt: record.timestamp,
          },
          writtenScorePct: existing?.writtenScorePct,
        };
      }

      const mistakeSet = new Set(prev.mistakeQuestionIds);
      for (const cId of correctIds) mistakeSet.delete(cId);
      for (const wId of wrongIds) mistakeSet.add(wId);

      return {
        ...prev,
        chapterProgress: updatedProgress,
        examHistory: [record, ...prev.examHistory].slice(0, 50),
        mistakeQuestionIds: Array.from(mistakeSet),
      };
    });
  };

  const handleSaveWrittenEvaluation = (submission: WrittenSubmissionRecord) => {
    const today = formatIsoDateLocal();
    const pct =
      submission.totalMarks > 0
        ? Math.round((submission.awardedMarks / submission.totalMarks) * 100)
        : 0;

    setStudyState((prev) => {
      const existing = prev.chapterProgress[submission.chapterId];
      return {
        ...prev,
        writtenSubmissions: {
          ...prev.writtenSubmissions,
          [submission.questionId]: submission,
        },
        chapterProgress: {
          ...prev.chapterProgress,
          [submission.chapterId]: {
            chapterId: submission.chapterId,
            learnedAt: existing?.learnedAt ?? today,
            lastPracticedAt: today,
            practiceCount: (existing?.practiceCount ?? 0) + 1,
            bestMcqAccuracy: existing?.bestMcqAccuracy ?? 0,
            lastMcqScore: existing?.lastMcqScore,
            writtenScorePct: Math.max(existing?.writtenScorePct ?? 0, pct),
          },
        },
      };
    });
  };

  const handleStartLogMcq = (log: DailyLearningLog) => {
    setMcqPreset({
      mode: 'mcq',
      title: `Daily Batch: ${log.title}`,
      chapterIds: [log.id],
      customQuestions: log.mcqs.map((q) => ({
        question: q,
        chapterId: log.id,
        chapterTitle: log.title,
        subject: log.subject,
      })),
    });
    setActiveTab('mcq');
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(studyState, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `grade9-prep-backup-${formatIsoDateLocal()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as UserStudyState;
        if (parsed && parsed.chapterProgress) setStudyState(parsed);
      } catch {
        // ignore
      }
    };
    reader.readAsText(file);
  };

  const navItemClass = (isActive: boolean) =>
    `flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium transition cursor-pointer ${
      isActive
        ? 'bg-teal-50 text-teal-900 font-semibold'
        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
    }`;

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        {/* Brand */}
        <button
          onClick={() => {
            setSelectedSubject(null);
            setActiveTab('subjects');
            setMobileMenuOpen(false);
          }}
          className="flex items-center gap-2.5 px-2 text-left cursor-pointer"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-xs font-bold text-white">
            G9
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 leading-tight">Grade-9 Prep BD</p>
            <p className="text-[11px] text-slate-400">BB • Petrobangla • NSI • BUET</p>
          </div>
        </button>

        {/* Primary Workspace Links */}
        <nav className="space-y-1">
          <button
            onClick={() => {
              setSelectedSubject(null);
              setActiveTab('subjects');
              setMobileMenuOpen(false);
            }}
            className={navItemClass(activeTab === 'subjects' && selectedSubject === null)}
          >
            <span className="inline-flex items-center gap-2.5">
              <BookOpen className="h-4 w-4" />
              Subjects
            </span>
          </button>

          <button
            onClick={() => {
              setActiveTab('revision');
              setMobileMenuOpen(false);
            }}
            className={navItemClass(activeTab === 'revision')}
          >
            <span className="inline-flex items-center gap-2.5">
              <Bell className="h-4 w-4" />
              Revision (&gt;10d)
            </span>
            {overdueTotalCount > 0 && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                {overdueTotalCount}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setActiveTab('daily-log');
              setMobileMenuOpen(false);
            }}
            className={navItemClass(activeTab === 'daily-log')}
          >
            <span className="inline-flex items-center gap-2.5">
              <CalendarDays className="h-4 w-4" />
              Daily Study Log
            </span>
            <span className="text-[11px] text-slate-400">{dailyLogs.length}</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('model-tests');
              setMobileMenuOpen(false);
            }}
            className={navItemClass(activeTab === 'model-tests')}
          >
            <span className="inline-flex items-center gap-2.5">
              <Award className="h-4 w-4" />
              Model Tests &amp; PDFs
            </span>
          </button>
          <button
            onClick={() => {
              setActiveTab('mistakes');
              setMobileMenuOpen(false);
            }}
            className={navItemClass(activeTab === 'mistakes')}
          >
            <span className="inline-flex items-center gap-2.5">
              <AlertTriangle className="h-4 w-4" />
              Wrong Answers
            </span>
            {studyState.mistakeQuestionIds.length > 0 && (
              <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-800">
                {studyState.mistakeQuestionIds.length}
              </span>
            )}
          </button>
        </nav>

        {/* Subject Quick Jump */}
        <div className="space-y-1">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Subjects
          </p>
          {SUBJECT_ORDER.map((subj) => {
            const isSubjActive = activeTab === 'subjects' && selectedSubject === subj;
            return (
              <button
                key={subj}
                onClick={() => {
                  setSelectedSubject(subj);
                  setActiveTab('subjects');
                  setMobileMenuOpen(false);
                }}
                className={navItemClass(isSubjActive)}
              >
                <span>{SUBJECT_META[subj].label}</span>
                <span className="text-[11px] text-slate-400">
                  {allChapters.filter((c) => c.subject === subj).length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Practice Tools */}
        <div className="space-y-1">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Tools
          </p>
          <button
            onClick={() => {
              setMcqPreset(null);
              setActiveTab('mcq');
              setMobileMenuOpen(false);
            }}
            className={navItemClass(activeTab === 'mcq')}
          >
            <span className="inline-flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4" />
              Custom MCQ
            </span>
          </button>
          <button
            onClick={() => {
              setWrittenChapterFilter(null);
              setActiveTab('written');
              setMobileMenuOpen(false);
            }}
            className={navItemClass(activeTab === 'written')}
          >
            <span className="inline-flex items-center gap-2.5">
              <FileCheck className="h-4 w-4" />
              Written Lab
            </span>
          </button>
          <button
            onClick={() => {
              setActiveTab('blueprints');
              setMobileMenuOpen(false);
            }}
            className={navItemClass(activeTab === 'blueprints')}
          >
            <span className="inline-flex items-center gap-2.5">
              <Compass className="h-4 w-4" />
              Job Guide
            </span>
          </button>
          <button
            onClick={() => {
              setActiveTab('studio');
              setMobileMenuOpen(false);
            }}
            className={navItemClass(activeTab === 'studio')}
          >
            <span className="inline-flex items-center gap-2.5">
              <PlusCircle className="h-4 w-4" />
              Add Learning
            </span>
          </button>
        </div>
      </div>

      {/* Footer Backup */}
      <div className="border-t border-slate-200/80 pt-3 flex items-center justify-between gap-2 px-1">
        <button
          onClick={handleExportBackup}
          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          Backup
        </button>
        <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 hover:text-slate-900 cursor-pointer">
          <Upload className="h-3.5 w-3.5" />
          Restore
          <input
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleImportBackup(f);
              e.target.value = '';
            }}
          />
        </label>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 border-r border-slate-200/90 bg-white sticky top-0 h-screen overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 bg-white h-full shadow-xl overflow-y-auto">{sidebarContent}</div>
          <div
            className="flex-1 bg-slate-900/30"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Main Content Canvas */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Header */}
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden sticky top-0 z-30">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-700"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <span className="text-sm font-semibold text-slate-900">Grade-9 Prep BD</span>
          <button
            onClick={() => setActiveTab('revision')}
            className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800"
          >
            <Bell className="h-3 w-3" />
            {overdueTotalCount}
          </button>
        </header>

        <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8">
          {activeTab === 'subjects' && (
            <SubjectsView
              selectedSubject={selectedSubject}
              onSelectSubject={setSelectedSubject}
              statuses={revisionStatuses}
              progressMap={studyState.chapterProgress}
              overdueTotalCount={overdueTotalCount}
              reminderThresholdDays={studyState.reminderThresholdDays}
              onOpenRevisionQueue={() => setActiveTab('revision')}
              onOpenChapterReader={(ch) => {
                setActiveReaderChapterId(ch.id);
                setActiveTab('reader');
              }}
              onOpenRevisionSheet={(title, subtitle, chapters) => {
                setRevisionSheetData({ title, subtitle, chapters });
                setActiveTab('revision-sheet');
              }}
              onStartAllSubjectMcq={(subject, chapters) => {
                setMcqPreset({
                  mode: 'mcq',
                  title: `All ${SUBJECT_META[subject].label} Chapters Together (${chapters.length} Chapters)`,
                  chapterIds: chapters.map((c) => c.id),
                });
                setActiveTab('mcq');
              }}
              onStartChapterMcq={(ch) => {
                setMcqPreset({
                  mode: 'mcq',
                  title: ch.title,
                  chapterIds: [ch.id],
                });
                setActiveTab('mcq');
              }}
              onStartCustomMcqSet={(title, chapterIds, onlyQuestionIds, progressKey) => {
                setMcqPreset({
                  mode: 'mcq',
                  title,
                  chapterIds,
                  onlyQuestionIds,
                  progressKey,
                });
                setActiveTab('mcq');
              }}
              onStartChapterWritten={(ch) => {
                setWrittenChapterFilter(ch.id);
                setActiveTab('written');
              }}
              onMarkLearnedDate={handleMarkLearnedDate}
              onOpenStudio={() => setActiveTab('studio')}
            />
          )}

          {activeTab === 'revision' && (
            <RevisionView
              statuses={revisionStatuses}
              dailyLogs={dailyLogs}
              progressMap={studyState.chapterProgress}
              mistakeCount={studyState.mistakeQuestionIds.length}
              reminderThresholdDays={studyState.reminderThresholdDays}
              onStartChapterMcq={(ch) => {
                setMcqPreset({
                  mode: 'revision-10d',
                  title: `Revision: ${ch.title}`,
                  chapterIds: [ch.id],
                });
                setActiveTab('mcq');
              }}
              onStartLogMcq={handleStartLogMcq}
              onStartAllOverdueMcq={() => {
                const ids = overdueChapters.map((o) => o.chapter.id);
                setMcqPreset({
                  mode: 'revision-10d',
                  title: `Overdue Chapters Revision (${ids.length})`,
                  chapterIds: ids,
                });
                setActiveTab('mcq');
              }}
              onStartMistakeDrill={() => {
                setMcqPreset({
                  mode: 'mistake-drill',
                  title: `Mistake Vault Drill (${studyState.mistakeQuestionIds.length})`,
                  chapterIds: [],
                  onlyQuestionIds: studyState.mistakeQuestionIds,
                });
                setActiveTab('mcq');
              }}
            />
          )}

          {activeTab === 'revision-sheet' && revisionSheetData && (
            <RevisionSheetView
              title={revisionSheetData.title}
              subtitle={revisionSheetData.subtitle}
              chapters={revisionSheetData.chapters}
              onStartMcq={() => {
                setMcqPreset({
                  mode: 'mcq',
                  title: revisionSheetData.title.replace(' (No MCQ)', ' — MCQ Exam'),
                  chapterIds: revisionSheetData.chapters.map((c) => c.id),
                });
                setActiveTab('mcq');
              }}
              onBack={() => setActiveTab('subjects')}
            />
          )}

          {activeTab === 'daily-log' && (
            <DailyLogView
              logs={dailyLogs}
              progressMap={studyState.chapterProgress}
              reminderThresholdDays={studyState.reminderThresholdDays}
              onStartLogMcq={handleStartLogMcq}
              onMarkLogRevisedToday={(logId) =>
                handleMarkLearnedDate(logId, formatIsoDateLocal())
              }
            />
          )}

          {activeTab === 'model-tests' && (
            <ModelTestsView
              allChapters={allChapters}
              learnedChapterIds={learnedChapterIds}
              onStartModelTestMcq={(title, chapterIds, negativeMark) => {
                setMcqPreset({
                  mode: 'mcq',
                  title,
                  chapterIds,
                  initialNegativeMark: negativeMark,
                });
                setActiveTab('mcq');
              }}
              onStartModelTestWritten={(chId) => {
                setWrittenChapterFilter(chId);
                setActiveTab('written');
              }}
            />
          )}

          {activeTab === 'mistakes' && (
            <MistakesBankView
              allChapters={allChapters}
              mistakeQuestionIds={studyState.mistakeQuestionIds}
              onStartMistakeDrill={(questionIds, title) => {
                setMcqPreset({
                  mode: 'mistake-drill',
                  title,
                  chapterIds: [],
                  onlyQuestionIds: questionIds,
                });
                setActiveTab('mcq');
              }}
              onRemoveMistake={handleRemoveMistake}
              onClearAllMistakes={handleClearAllMistakes}
            />
          )}

          {activeTab === 'mcq' && (
            <McqExamView
              allChapters={allChapters}
              preset={mcqPreset}
              onClearPreset={() => setMcqPreset(null)}
              onCompleteExam={handleCompleteMcqExam}
              onRecordWrongAnswer={handleRecordWrongAnswer}
              onBackToDashboard={() => setActiveTab('subjects')}
            />
          )}

          {activeTab === 'written' && (
            <WrittenExamView
              allChapters={allChapters}
              filterChapterId={writtenChapterFilter}
              savedSubmissions={studyState.writtenSubmissions}
              onClearChapterFilter={() => setWrittenChapterFilter(null)}
              onSaveWrittenEvaluation={handleSaveWrittenEvaluation}
              onBackToDashboard={() => setActiveTab('subjects')}
            />
          )}

          {activeTab === 'reader' && activeReaderChapter && (
            <ChapterReaderView
              chapter={activeReaderChapter}
              masteredFlashcardIds={studyState.masteredFlashcardIds}
              onToggleFlashcardMastered={(cardId) =>
                setStudyState((prev) => {
                  const exists = prev.masteredFlashcardIds.includes(cardId);
                  return {
                    ...prev,
                    masteredFlashcardIds: exists
                      ? prev.masteredFlashcardIds.filter((id) => id !== cardId)
                      : [...prev.masteredFlashcardIds, cardId],
                  };
                })
              }
              onStartMcq={(ch) => {
                setMcqPreset({
                  mode: 'mcq',
                  title: ch.title,
                  chapterIds: [ch.id],
                });
                setActiveTab('mcq');
              }}
              onStartWritten={(ch) => {
                setWrittenChapterFilter(ch.id);
                setActiveTab('written');
              }}
              onMarkStudiedToday={(chId) =>
                handleMarkLearnedDate(chId, formatIsoDateLocal())
              }
              onBack={() => {
                setSelectedSubject(activeReaderChapter.subject);
                setActiveTab('subjects');
              }}
            />
          )}

          {activeTab === 'blueprints' && <BlueprintsView />}

          {activeTab === 'studio' && (
            <ChapterStudioView
              customChapters={studyState.customChapters}
              onSaveCustomChapter={(chapter) => {
                const today = formatIsoDateLocal();
                setStudyState((prev) => ({
                  ...prev,
                  customChapters: [
                    chapter,
                    ...prev.customChapters.filter((c) => c.id !== chapter.id),
                  ],
                  chapterProgress: {
                    ...prev.chapterProgress,
                    [chapter.id]: {
                      chapterId: chapter.id,
                      learnedAt: today,
                      lastPracticedAt: today,
                      practiceCount: 1,
                      bestMcqAccuracy: 0,
                    },
                  },
                }));
              }}
              onDeleteCustomChapter={(id) =>
                setStudyState((prev) => ({
                  ...prev,
                  customChapters: prev.customChapters.filter((c) => c.id !== id),
                }))
              }
              onLaunchChapterMcq={(ch) => {
                setMcqPreset({
                  mode: 'mcq',
                  title: ch.title,
                  chapterIds: [ch.id],
                });
                setActiveTab('mcq');
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
