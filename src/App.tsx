import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Award,
  Bell,
  BookOpen,
  BookOpenCheck,
  CalendarDays,
  Cloud,
  Compass,
  Download,
  FileCheck,
  Menu,
  Moon,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { AdminSyncModal, SyncStatus } from './components/AdminSyncModal';
import { BanglaTutorBookView } from './components/BanglaTutorBookView';
import { BlueprintsView } from './components/BlueprintsView';
import { ChapterReaderView } from './components/ChapterReaderView';
import { ChapterStudioView } from './components/ChapterStudioView';
import { DailyLogView } from './components/DailyLogView';
import { ActiveMcqPreset, McqExamView } from './components/McqExamView';
import { MistakesBankView } from './components/MistakesBankView';
import { ModelTestsView } from './components/ModelTestsView';
import { RevisionSheetView } from './components/RevisionSheetView';
import { RevisionView } from './components/RevisionView';
import { BrandLogoSvg } from './components/SubjectIllustrations';
import { HubId, SubjectsView } from './components/SubjectsView';
import { TrackerView, classifyProgress } from './components/TrackerView';
import { WrittenExamView } from './components/WrittenExamView';
import { getBuiltInChapters } from './data/chapterLoader';
import { getDailyLogs } from './data/dailyLogLoader';
import { SUBJECT_META } from './data/jobBlueprints';
import { SUBJECT_ORDER } from './data/syllabus';
import {
  DailyLearningLog,
  ExamAttemptRecord,
  InProgressMcqSession,
  SavedRevisionSet,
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
import { StudyTheme, THEME_OPTIONS, applyTheme, loadTheme } from './utils/theme';
import {
  AdminAuthSession,
  CloudSyncPayload,
  LOCAL_ACTION_EVENT,
  clearAdminSession,
  extractMagicSyncToken,
  findOrCreateSyncGist,
  loadAdminSession,
  mergeCloudPayloads,
  pullFromGist,
  pushToGist,
  readLocalExtras,
  saveAdminSession,
  verifyGitHubToken,
  writeLocalExtras,
} from './utils/cloudSync';

type NavTab =
  | 'subjects'
  | 'bangla-book'
  | 'tracker'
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

interface RouteState {
  tab: NavTab;
  subject: SubjectId | null;
  partId: string | null;
  hub: HubId | null;
  readerChapterId: string | null;
}

const VALID_SUBJECTS = new Set<string>(SUBJECT_ORDER);

function buildHash(r: RouteState): string {
  if (r.tab === 'subjects') {
    if (r.hub) return `#/hub/${r.hub}`;
    if (r.subject && r.partId) return `#/subject/${r.subject}/${encodeURIComponent(r.partId)}`;
    if (r.subject) return `#/subject/${r.subject}`;
    return '#/subjects';
  }
  if (r.tab === 'reader' && r.readerChapterId) {
    return `#/reader/${encodeURIComponent(r.readerChapterId)}`;
  }
  if (r.tab === 'bangla-book' && r.readerChapterId) {
    return `#/bangla-book/${encodeURIComponent(r.readerChapterId)}`;
  }
  return `#/${r.tab}`;
}

function parseHash(hash: string): Partial<RouteState> {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean || clean === 'subjects') {
    return { tab: 'subjects', subject: null, partId: null, hub: null };
  }
  const parts = clean.split('/').map((p) => decodeURIComponent(p));
  if (parts[0] === 'hub' && (parts[1] === 'petrobangla-prev' || parts[1] === 'buet-nondept-prev')) {
    return { tab: 'subjects', subject: null, partId: null, hub: parts[1] };
  }
  if (parts[0] === 'subject' && parts[1] && VALID_SUBJECTS.has(parts[1])) {
    return {
      tab: 'subjects',
      subject: parts[1] as SubjectId,
      partId: parts[2] ?? null,
      hub: null,
    };
  }
  if (parts[0] === 'reader' && parts[1]) {
    return { tab: 'reader', readerChapterId: parts[1] };
  }
  if (parts[0] === 'bangla-book') {
    return { tab: 'bangla-book', readerChapterId: parts[1] ?? null };
  }
  const simpleTabs: NavTab[] = [
    'bangla-book',
    'tracker',
    'revision',
    'revision-sheet',
    'mistakes',
    'daily-log',
    'model-tests',
    'mcq',
    'written',
    'blueprints',
    'studio',
  ];
  if (simpleTabs.includes(parts[0] as NavTab)) {
    return { tab: parts[0] as NavTab };
  }
  return { tab: 'subjects', subject: null, partId: null, hub: null };
}

export const App: React.FC = () => {
  const initialParsed = useMemo(() => parseHash(window.location.hash), []);

  const [studyState, setStudyState] = useState<UserStudyState>(() => loadStudyState());
  const [studyTheme, setStudyTheme] = useState<StudyTheme>(() => loadTheme());
  const [activeTab, setActiveTab] = useState<NavTab>(initialParsed.tab ?? 'subjects');

  useEffect(() => {
    applyTheme(studyTheme);
  }, [studyTheme]);

  const cycleTheme = useCallback(() => {
    setStudyTheme((prev) => (prev === 'paper' ? 'sepia' : prev === 'sepia' ? 'night' : 'paper'));
  }, []);
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | null>(
    initialParsed.subject ?? null
  );
  const [selectedPartId, setSelectedPartId] = useState<string | null>(
    initialParsed.partId ?? null
  );
  const [activeHub, setActiveHub] = useState<HubId | null>(initialParsed.hub ?? null);
  const [activeReaderChapterId, setActiveReaderChapterId] = useState<string | null>(
    initialParsed.readerChapterId ?? null
  );
  const [revisionSheetData, setRevisionSheetData] = useState<{
    title: string;
    subtitle: string;
    chapters: StudyChapter[];
  } | null>(null);
  const [mcqPreset, setMcqPreset] = useState<ActiveMcqPreset | null>(null);
  const [writtenChapterFilter, setWrittenChapterFilter] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Admin Login & Cross-PC GitHub Gist Cloud Sync state
  const [adminSession, setAdminSession] = useState<AdminAuthSession | null>(() =>
    loadAdminSession()
  );
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [syncError, setSyncError] = useState<string | null>(null);

  const navDepthRef = useRef(0);
  const isApplyingHashRef = useRef(false);
  const studyStateRef = useRef(studyState);
  const adminSessionRef = useRef(adminSession);
  const skipNextAutoPushRef = useRef(false);
  const lastPullAtRef = useRef(0);
  const syncTimerRef = useRef<number | null>(null);
  const dirtyForCloudRef = useRef(false);

  studyStateRef.current = studyState;
  adminSessionRef.current = adminSession;

  useEffect(() => {
    saveStudyState(studyState);
  }, [studyState]);

  const buildLocalPayload = useCallback((): CloudSyncPayload => ({
    schemaVersion: 1,
    updatedAt: new Date().toISOString(),
    studyState: studyStateRef.current,
    extras: readLocalExtras(),
  }), []);

  const performCloudSync = useCallback(
    async (session: AdminAuthSession, silent = false) => {
      if (!silent) setSyncStatus('syncing');
      else setSyncStatus('syncing');
      setSyncError(null);
      try {
        const remote = await pullFromGist(session.token, session.gistId);
        const local = buildLocalPayload();
        const merged = remote ? mergeCloudPayloads(local, remote) : local;

        // Apply merged state without triggering a duplicate auto-push
        skipNextAutoPushRef.current = true;
        setStudyState(merged.studyState);
        saveStudyState(merged.studyState);
        writeLocalExtras(merged.extras);

        await pushToGist(session.token, session.gistId, merged);

        const updatedSession: AdminAuthSession = {
          ...session,
          lastSyncedAt: new Date().toISOString(),
        };
        setAdminSession(updatedSession);
        saveAdminSession(updatedSession);
        lastPullAtRef.current = Date.now();
        setSyncStatus('synced');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Cloud sync failed.';
        setSyncError(msg);
        setSyncStatus('error');
        if (!silent) throw err;
      }
    },
    [buildLocalPayload]
  );

  const handleAdminLogin = useCallback(
    async (rawToken: string) => {
      const token = rawToken.trim();
      setSyncStatus('syncing');
      setSyncError(null);
      try {
        const user = await verifyGitHubToken(token);
        const local = buildLocalPayload();
        const { gistId, remotePayload } = await findOrCreateSyncGist(token, local);
        const merged = remotePayload ? mergeCloudPayloads(local, remotePayload) : local;

        skipNextAutoPushRef.current = true;
        setStudyState(merged.studyState);
        saveStudyState(merged.studyState);
        writeLocalExtras(merged.extras);

        await pushToGist(token, gistId, merged);

        const nextSession: AdminAuthSession = {
          token,
          username: user.login,
          name: user.name,
          avatarUrl: user.avatar_url,
          gistId,
          lastSyncedAt: new Date().toISOString(),
        };
        setAdminSession(nextSession);
        saveAdminSession(nextSession);
        lastPullAtRef.current = Date.now();
        setSyncStatus('synced');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Admin login failed.';
        setSyncError(msg);
        setSyncStatus('error');
        throw err;
      }
    },
    [buildLocalPayload]
  );

  const handleSyncNow = useCallback(async () => {
    const sess = adminSessionRef.current;
    if (!sess) return;
    await performCloudSync(sess, false);
  }, [performCloudSync]);

  const handleAdminLogout = useCallback(() => {
    clearAdminSession();
    setAdminSession(null);
    setSyncStatus('idle');
    setSyncError(null);
  }, []);

  // Auto-sign in via 1-tap Magic Sync Link (#sync=<token>) OR auto-pull when already signed in
  useEffect(() => {
    const magicToken = extractMagicSyncToken(window.location.hash);
    if (magicToken) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      void handleAdminLogin(magicToken).catch(() => {
        setSyncModalOpen(true);
      });
      return;
    }
    const sess = adminSessionRef.current;
    if (!sess) return;
    void performCloudSync(sess, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scheduleCloudPush = useCallback(() => {
    const sess = adminSessionRef.current;
    if (!sess) return;
    dirtyForCloudRef.current = true;
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(async () => {
      const currentSess = adminSessionRef.current;
      if (!currentSess) return;
      setSyncStatus('syncing');
      try {
        await pushToGist(currentSess.token, currentSess.gistId, buildLocalPayload());
        dirtyForCloudRef.current = false;
        const updated: AdminAuthSession = {
          ...currentSess,
          lastSyncedAt: new Date().toISOString(),
        };
        setAdminSession(updated);
        saveAdminSession(updated);
        setSyncStatus('synced');
        setSyncError(null);
      } catch (err) {
        setSyncError(err instanceof Error ? err.message : 'Auto-sync failed.');
        setSyncStatus('error');
      }
    }, 2000);
  }, [buildLocalPayload]);

  // Listen for reading/roadmap actions outside studyState (Bangla reader, CSE/Math roadmaps)
  useEffect(() => {
    const onLocalAction = () => scheduleCloudPush();
    window.addEventListener(LOCAL_ACTION_EVENT, onLocalAction);
    return () => window.removeEventListener(LOCAL_ACTION_EVENT, onLocalAction);
  }, [scheduleCloudPush]);

  // Flush unsaved progress immediately when closing or switching away on phone/PC
  useEffect(() => {
    const onPageHide = () => {
      const currentSess = adminSessionRef.current;
      if (!currentSess || !dirtyForCloudRef.current) return;
      dirtyForCloudRef.current = false;
      void pushToGist(currentSess.token, currentSess.gistId, buildLocalPayload(), true).catch(() => {});
    };
    window.addEventListener('pagehide', onPageHide);
    return () => window.removeEventListener('pagehide', onPageHide);
  }, [buildLocalPayload]);

  // Auto-pull when returning to this browser tab (>60s since last sync)
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState !== 'visible') return;
      const sess = adminSessionRef.current;
      if (!sess) return;
      if (dirtyForCloudRef.current) return;
      if (Date.now() - lastPullAtRef.current < 60_000) return;
      void performCloudSync(sess, true);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [performCloudSync]);

  // Debounced auto-push whenever progress changes locally
  useEffect(() => {
    if (!adminSessionRef.current) return;
    if (skipNextAutoPushRef.current) {
      skipNextAutoPushRef.current = false;
      return;
    }
    scheduleCloudPush();
    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
  }, [studyState, scheduleCloudPush]);

  // Helper to navigate and push real browser history entry so Back/Forward work natively
  const navigateTo = useCallback(
    (next: {
      tab: NavTab;
      subject?: SubjectId | null;
      partId?: string | null;
      hub?: HubId | null;
      readerChapterId?: string | null;
    }) => {
      const nextTab = next.tab;
      const nextSubj = next.subject !== undefined ? next.subject : selectedSubject;
      const nextPart = next.partId !== undefined ? next.partId : selectedPartId;
      const nextHub = next.hub !== undefined ? next.hub : activeHub;
      const nextReader =
        next.readerChapterId !== undefined ? next.readerChapterId : activeReaderChapterId;

      setActiveTab(nextTab);
      setSelectedSubject(nextSubj);
      setSelectedPartId(nextPart);
      setActiveHub(nextHub);
      setActiveReaderChapterId(nextReader);
      setMobileMenuOpen(false);

      const targetHash = buildHash({
        tab: nextTab,
        subject: nextSubj,
        partId: nextPart,
        hub: nextHub,
        readerChapterId: nextReader,
      });

      if (window.location.hash !== targetHash) {
        isApplyingHashRef.current = true;
        window.location.hash = targetHash;
        navDepthRef.current += 1;
        window.setTimeout(() => {
          isApplyingHashRef.current = false;
        }, 0);
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [selectedSubject, selectedPartId, activeHub, activeReaderChapterId]
  );

  // Sync browser Back / Forward buttons via hashchange
  useEffect(() => {
    if (!window.location.hash) {
      window.history.replaceState(null, '', '#/subjects');
    }

    const onHashChange = () => {
      if (isApplyingHashRef.current) return;
      const parsed = parseHash(window.location.hash);
      const nextTab = parsed.tab ?? 'subjects';

      // If user navigated back/forward to revision-sheet without in-memory data, fall back safely
      if (nextTab === 'revision-sheet' && !revisionSheetData) {
        setActiveTab('subjects');
        return;
      }

      setActiveTab(nextTab);
      if (parsed.subject !== undefined) setSelectedSubject(parsed.subject);
      if (parsed.partId !== undefined) setSelectedPartId(parsed.partId);
      if (parsed.hub !== undefined) setActiveHub(parsed.hub);
      if (parsed.readerChapterId !== undefined) {
        setActiveReaderChapterId(parsed.readerChapterId);
      }
      setMobileMenuOpen(false);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [revisionSheetData]);

  const navigateBack = useCallback(() => {
    if (navDepthRef.current > 0) {
      navDepthRef.current = Math.max(0, navDepthRef.current - 1);
      window.history.back();
    } else {
      navigateTo({ tab: 'subjects' });
    }
  }, [navigateTo]);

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

  const inProgressCount = useMemo(() => {
    let count = 0;
    for (const prog of Object.values(studyState.chapterProgress)) {
      if (classifyProgress(prog) === 'in_progress') count++;
    }
    return count;
  }, [studyState.chapterProgress]);

  const learnedChapterIds = useMemo(
    () =>
      allChapters
        .filter((c) => (studyState.chapterProgress[c.id]?.practiceCount ?? 0) > 0)
        .map((c) => c.id),
    [allChapters, studyState.chapterProgress]
  );

  const activeReaderChapter = useMemo(
    () =>
      allChapters.find((c) => c.id === activeReaderChapterId) ?? allChapters[0] ?? null,
    [allChapters, activeReaderChapterId]
  );

  // Track when user opens a chapter/set (Study, Revision Sheet, or MCQ start)
  const handleMarkOpened = useCallback(
    (
      ids: string[],
      action: 'study' | 'revision-sheet' | 'mcq-started' | 'written'
    ) => {
      if (ids.length === 0) return;
      const nowIso = new Date().toISOString();
      setStudyState((prev) => {
        const updated = { ...prev.chapterProgress };
        for (const id of ids.slice(0, 15)) {
          const existing = updated[id];
          updated[id] = {
            chapterId: id,
            learnedAt: existing?.learnedAt ?? '',
            lastPracticedAt: existing?.lastPracticedAt ?? '',
            practiceCount: existing?.practiceCount ?? 0,
            bestMcqAccuracy: existing?.bestMcqAccuracy ?? 0,
            lastMcqScore: existing?.lastMcqScore,
            writtenScorePct: existing?.writtenScorePct,
            inProgressMcq: existing?.inProgressMcq,
            firstOpenedAt: existing?.firstOpenedAt ?? nowIso,
            lastOpenedAt: nowIso,
            lastAction: action,
            revisionReadCount:
              action === 'revision-sheet'
                ? (existing?.revisionReadCount ?? 0) + 1
                : existing?.revisionReadCount,
          };
        }
        return { ...prev, chapterProgress: updated };
      });
    },
    []
  );

  const handleSaveInProgressMcq = useCallback((session: InProgressMcqSession) => {
    const key = session.progressKey ?? session.chapterIds[0];
    if (!key) return;
    const nowIso = new Date().toISOString();
    setStudyState((prev) => {
      const existing = prev.chapterProgress[key];
      return {
        ...prev,
        chapterProgress: {
          ...prev.chapterProgress,
          [key]: {
            chapterId: key,
            learnedAt: existing?.learnedAt ?? '',
            lastPracticedAt: existing?.lastPracticedAt ?? '',
            practiceCount: existing?.practiceCount ?? 0,
            bestMcqAccuracy: existing?.bestMcqAccuracy ?? 0,
            lastMcqScore: existing?.lastMcqScore,
            writtenScorePct: existing?.writtenScorePct,
            firstOpenedAt: existing?.firstOpenedAt ?? nowIso,
            lastOpenedAt: nowIso,
            lastAction: 'mcq-started',
            revisionReadCount: existing?.revisionReadCount,
            inProgressMcq: session,
          },
        },
      };
    });
  }, []);

  const handleDiscardInProgress = useCallback((progressKey: string) => {
    setStudyState((prev) => {
      const existing = prev.chapterProgress[progressKey];
      if (!existing) return prev;
      return {
        ...prev,
        chapterProgress: {
          ...prev.chapterProgress,
          [progressKey]: {
            ...existing,
            inProgressMcq: undefined,
          },
        },
      };
    });
  }, []);

  const handleResumeInProgress = useCallback(
    (session: InProgressMcqSession) => {
      setMcqPreset({
        mode: session.mode,
        title: session.title,
        chapterIds: session.chapterIds,
        onlyQuestionIds: session.onlyQuestionIds,
        progressKey: session.progressKey,
        initialAnswers: session.answers,
        initialElapsedSec: session.elapsedSec,
      });
      navigateTo({ tab: 'mcq' });
    },
    [navigateTo]
  );

  const handleMarkLearnedDate = (id: string, isoDate: string) => {
    const nowIso = new Date().toISOString();
    setStudyState((prev) => {
      const existing = prev.chapterProgress[id];
      return {
        ...prev,
        chapterProgress: {
          ...prev.chapterProgress,
          [id]: {
            chapterId: id,
            learnedAt: existing?.learnedAt || isoDate,
            lastPracticedAt: isoDate,
            practiceCount: existing ? existing.practiceCount + 1 : 1,
            bestMcqAccuracy: existing?.bestMcqAccuracy ?? 0,
            lastMcqScore: existing?.lastMcqScore,
            writtenScorePct: existing?.writtenScorePct,
            firstOpenedAt: existing?.firstOpenedAt ?? nowIso,
            lastOpenedAt: nowIso,
            lastAction: 'study',
            revisionReadCount: existing?.revisionReadCount,
            inProgressMcq: existing?.inProgressMcq,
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

  const handleToggleSavedRevision = (questionId: string) => {
    setStudyState((prev) => {
      const exists = prev.savedRevisionQuestionIds.includes(questionId);
      return {
        ...prev,
        savedRevisionQuestionIds: exists
          ? prev.savedRevisionQuestionIds.filter((id) => id !== questionId)
          : [...prev.savedRevisionQuestionIds, questionId],
      };
    });
  };

  const handleRemoveSavedRevision = (questionId: string) => {
    setStudyState((prev) => ({
      ...prev,
      savedRevisionQuestionIds: prev.savedRevisionQuestionIds.filter((id) => id !== questionId),
    }));
  };

  const handleClearAllSavedRevision = () => {
    setStudyState((prev) => ({
      ...prev,
      savedRevisionQuestionIds: [],
    }));
  };

  const handleToggleSavedRevisionSet = (item: Omit<SavedRevisionSet, 'addedAt'>) => {
    setStudyState((prev) => {
      const exists = prev.savedRevisionSets.some((s) => s.id === item.id);
      return {
        ...prev,
        savedRevisionSets: exists
          ? prev.savedRevisionSets.filter((s) => s.id !== item.id)
          : [...prev.savedRevisionSets, { ...item, addedAt: new Date().toISOString() }],
      };
    });
  };

  const handleRemoveSavedRevisionSet = (setId: string) => {
    setStudyState((prev) => ({
      ...prev,
      savedRevisionSets: prev.savedRevisionSets.filter((s) => s.id !== setId),
    }));
  };

  const handleClearAllSavedRevisionSets = () => {
    setStudyState((prev) => ({
      ...prev,
      savedRevisionSets: [],
    }));
  };

  const handleToggleVisualCardFinished = (cardId: string) => {
    setStudyState((prev) => {
      const exists = prev.finishedVisualCardIds.includes(cardId);
      return {
        ...prev,
        finishedVisualCardIds: exists
          ? prev.finishedVisualCardIds.filter((id) => id !== cardId)
          : [...prev.finishedVisualCardIds, cardId],
      };
    });
  };

  const handleSetVisualCardsFinished = (cardIds: string[], finished: boolean) => {
    setStudyState((prev) => {
      const idSet = new Set(prev.finishedVisualCardIds);
      for (const id of cardIds) {
        if (finished) idSet.add(id);
        else idSet.delete(id);
      }
      return {
        ...prev,
        finishedVisualCardIds: Array.from(idSet),
      };
    });
  };

  const handleCompleteMcqExam = (
    record: ExamAttemptRecord,
    correctIds: string[],
    wrongIds: string[]
  ) => {
    const today = formatIsoDateLocal();
    const nowIso = new Date().toISOString();
    setStudyState((prev) => {
      const updatedProgress = { ...prev.chapterProgress };
      for (const chId of record.chapterIds) {
        const existing = updatedProgress[chId];
        updatedProgress[chId] = {
          chapterId: chId,
          learnedAt: existing?.learnedAt || today,
          lastPracticedAt: today,
          practiceCount: (existing?.practiceCount ?? 0) + 1,
          bestMcqAccuracy: Math.max(existing?.bestMcqAccuracy ?? 0, record.accuracyPct),
          firstOpenedAt: existing?.firstOpenedAt ?? nowIso,
          lastOpenedAt: nowIso,
          lastAction: 'mcq-completed',
          revisionReadCount: existing?.revisionReadCount,
          inProgressMcq: undefined, // Clear in-progress once submitted!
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
    const nowIso = new Date().toISOString();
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
            learnedAt: existing?.learnedAt || today,
            lastPracticedAt: today,
            practiceCount: (existing?.practiceCount ?? 0) + 1,
            bestMcqAccuracy: existing?.bestMcqAccuracy ?? 0,
            lastMcqScore: existing?.lastMcqScore,
            writtenScorePct: Math.max(existing?.writtenScorePct ?? 0, pct),
            firstOpenedAt: existing?.firstOpenedAt ?? nowIso,
            lastOpenedAt: nowIso,
            lastAction: 'written',
            revisionReadCount: existing?.revisionReadCount,
            inProgressMcq: existing?.inProgressMcq,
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
    navigateTo({ tab: 'mcq' });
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
          onClick={() =>
            navigateTo({ tab: 'subjects', subject: null, partId: null, hub: null })
          }
          className="flex items-center gap-2.5 px-1.5 text-left cursor-pointer group"
        >
          <BrandLogoSvg className="h-9 w-9 shadow-xs transition group-hover:scale-105" />
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-slate-900 leading-tight">
              Grade-9 Prep BD
            </p>
            <p className="text-[10.5px] text-slate-400 truncate">BB • Petrobangla • NSI • BUET</p>
          </div>
        </button>

        {/* Primary Workspace Links */}
        <nav className="space-y-1">
          <button
            onClick={() =>
              navigateTo({ tab: 'subjects', subject: null, partId: null, hub: null })
            }
            className={navItemClass(
              activeTab === 'subjects' && selectedSubject === null && activeHub === null
            )}
          >
            <span className="inline-flex items-center gap-2.5">
              <BookOpen className="h-4 w-4" />
              Subjects
            </span>
          </button>

          <button
            onClick={() => navigateTo({ tab: 'bangla-book', readerChapterId: null })}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium transition cursor-pointer ${
              activeTab === 'bangla-book'
                ? 'bg-emerald-50 text-emerald-900 font-semibold border border-emerald-200/80'
                : 'text-slate-700 hover:bg-emerald-50/60 hover:text-emerald-900'
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              <BookOpenCheck className="h-4 w-4 text-emerald-600" />
              Bangla Easy Book
            </span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
              {allChapters.filter((c) => c.partId === 'bangla-class9-book' && c.literatureLesson).length}
            </span>
          </button>

          <button
            onClick={() => navigateTo({ tab: 'tracker' })}
            className={navItemClass(activeTab === 'tracker')}
          >
            <span className="inline-flex items-center gap-2.5">
              <Activity className="h-4 w-4" />
              Progress Tracker
            </span>
            {inProgressCount > 0 && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                {inProgressCount}
              </span>
            )}
          </button>

          <button
            onClick={() => navigateTo({ tab: 'revision' })}
            className={navItemClass(activeTab === 'revision')}
          >
            <span className="inline-flex items-center gap-2.5">
              <Bell className="h-4 w-4" />
              Revision Queue
            </span>
            {overdueTotalCount +
              studyState.savedRevisionQuestionIds.length +
              studyState.savedRevisionSets.length >
              0 && (
              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-800">
                {overdueTotalCount +
                  studyState.savedRevisionQuestionIds.length +
                  studyState.savedRevisionSets.length}
              </span>
            )}
          </button>

          <button
            onClick={() => navigateTo({ tab: 'mistakes' })}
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

          <button
            onClick={() => navigateTo({ tab: 'model-tests' })}
            className={navItemClass(activeTab === 'model-tests')}
          >
            <span className="inline-flex items-center gap-2.5">
              <Award className="h-4 w-4" />
              Model Tests &amp; PDFs
            </span>
          </button>

          <button
            onClick={() => navigateTo({ tab: 'daily-log' })}
            className={navItemClass(activeTab === 'daily-log')}
          >
            <span className="inline-flex items-center gap-2.5">
              <CalendarDays className="h-4 w-4" />
              Daily Study Log
            </span>
            <span className="text-[11px] text-slate-400">{dailyLogs.length}</span>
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
                onClick={() =>
                  navigateTo({ tab: 'subjects', subject: subj, partId: null, hub: null })
                }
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
              navigateTo({ tab: 'mcq' });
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
              navigateTo({ tab: 'written' });
            }}
            className={navItemClass(activeTab === 'written')}
          >
            <span className="inline-flex items-center gap-2.5">
              <FileCheck className="h-4 w-4" />
              Written Lab
            </span>
          </button>
          <button
            onClick={() => navigateTo({ tab: 'blueprints' })}
            className={navItemClass(activeTab === 'blueprints')}
          >
            <span className="inline-flex items-center gap-2.5">
              <Compass className="h-4 w-4" />
              Job Guide
            </span>
          </button>
          <button
            onClick={() => navigateTo({ tab: 'studio' })}
            className={navItemClass(activeTab === 'studio')}
          >
            <span className="inline-flex items-center gap-2.5">
              <PlusCircle className="h-4 w-4" />
              Add Learning
            </span>
          </button>
        </div>
      </div>

      {/* Study Theme Switcher + Admin Login / Cloud Sync */}
      <div className="border-t border-slate-200/80 pt-3 space-y-2.5">
        <div
          className="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1"
          role="group"
          aria-label="Study theme"
        >
          {THEME_OPTIONS.map((opt) => {
            const isSelected = studyTheme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStudyTheme(opt.id)}
                title={opt.description}
                className={`inline-flex items-center justify-center gap-1 rounded-lg px-1.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-2xs ring-1 ring-slate-200'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {opt.id === 'paper' && <Sun className="h-3 w-3 text-amber-500 shrink-0" />}
                {opt.id === 'sepia' && <BookOpen className="h-3 w-3 text-amber-700 shrink-0" />}
                {opt.id === 'night' && <Moon className="h-3 w-3 text-indigo-400 shrink-0" />}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setSyncModalOpen(true)}
          className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
            adminSession
              ? syncStatus === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100'
                : 'border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
              : 'border-teal-200 bg-teal-50/80 text-teal-900 hover:bg-teal-100'
          }`}
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            {adminSession ? (
              syncStatus === 'syncing' ? (
                <RefreshCw className="h-3.5 w-3.5 shrink-0 animate-spin text-teal-700" />
              ) : (
                <Cloud className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
              )
            ) : (
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-teal-700" />
            )}
            <span className="truncate text-[11px] font-semibold">
              {adminSession ? `@${adminSession.username}` : 'Admin Login'}
            </span>
          </span>
          <span className="text-[10px] font-semibold shrink-0 opacity-80">
            {adminSession
              ? syncStatus === 'syncing'
                ? 'Syncing'
                : syncStatus === 'error'
                ? 'Error'
                : 'Synced'
              : 'Sync PCs'}
          </span>
        </button>

        {/* Footer Backup */}
        <div className="flex items-center justify-between gap-2 px-1">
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
          <button
            onClick={() =>
              navigateTo({ tab: 'subjects', subject: null, partId: null, hub: null })
            }
            className="text-sm font-semibold text-slate-900"
          >
            Grade-9 Prep BD
          </button>
          <button
            onClick={() => navigateTo({ tab: 'bangla-book', readerChapterId: null })}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium transition cursor-pointer ${
              activeTab === 'bangla-book'
                ? 'bg-emerald-50 text-emerald-900 font-semibold border border-emerald-200/80'
                : 'text-slate-700 hover:bg-emerald-50/60 hover:text-emerald-900'
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              <BookOpenCheck className="h-4 w-4 text-emerald-600" />
              Bangla Easy Book
            </span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
              {allChapters.filter((c) => c.partId === 'bangla-class9-book' && c.literatureLesson).length}
            </span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={cycleTheme}
              title={`Theme: ${studyTheme} (tap to switch)`}
              className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-slate-50 p-1.5 text-slate-700 cursor-pointer"
              aria-label="Switch study theme"
            >
              {studyTheme === 'paper' && <Sun className="h-3.5 w-3.5 text-amber-500" />}
              {studyTheme === 'sepia' && <BookOpen className="h-3.5 w-3.5 text-amber-700" />}
              {studyTheme === 'night' && <Moon className="h-3.5 w-3.5 text-indigo-400" />}
            </button>

            <button
              onClick={() => setSyncModalOpen(true)}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold shrink-0 cursor-pointer ${
                adminSession
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
              title="Admin Login & Cloud Sync"
            >
              <Cloud className="h-3 w-3" />
              {adminSession ? 'Synced' : 'Admin'}
            </button>
          </div>

          <button
            onClick={() => navigateTo({ tab: 'tracker' })}
            className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-2.5 py-1 text-xs font-semibold text-teal-800 shrink-0"
          >
            <Activity className="h-3 w-3" />
            {inProgressCount > 0 ? `${inProgressCount} active` : 'Tracker'}
          </button>
        </header>

        <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8">
          {activeTab === 'subjects' && (
            <SubjectsView
              selectedSubject={selectedSubject}
              selectedPartId={selectedPartId}
              activeHub={activeHub}
              onSelectSubject={(subj) =>
                navigateTo({ tab: 'subjects', subject: subj, partId: null, hub: null })
              }
              onSelectPartId={(partId) =>
                navigateTo({ tab: 'subjects', subject: selectedSubject, partId, hub: null })
              }
              onSelectHub={(hub) =>
                navigateTo({ tab: 'subjects', subject: null, partId: null, hub })
              }
              statuses={revisionStatuses}
              progressMap={studyState.chapterProgress}
              overdueTotalCount={overdueTotalCount}
              reminderThresholdDays={studyState.reminderThresholdDays}
              onOpenRevisionQueue={() => navigateTo({ tab: 'revision' })}
              onOpenTracker={() => navigateTo({ tab: 'tracker' })}
              onResumeInProgress={handleResumeInProgress}
              onOpenChapterReader={(ch) => {
                handleMarkOpened([ch.id], 'study');
                navigateTo({ tab: 'reader', readerChapterId: ch.id });
              }}
              onOpenRevisionSheet={(title, subtitle, chapters) => {
                handleMarkOpened(
                  chapters.map((c) => c.id),
                  'revision-sheet'
                );
                setRevisionSheetData({ title, subtitle, chapters });
                navigateTo({ tab: 'revision-sheet' });
              }}
              onStartAllSubjectMcq={(subject, chapters) => {
                handleMarkOpened(
                  chapters.slice(0, 1).map((c) => c.id),
                  'mcq-started'
                );
                setMcqPreset({
                  mode: 'mcq',
                  title: `All ${SUBJECT_META[subject].label} Chapters Together (${chapters.length} Chapters)`,
                  chapterIds: chapters.map((c) => c.id),
                });
                navigateTo({ tab: 'mcq' });
              }}
              onStartChapterMcq={(ch) => {
                const existingInProg = studyState.chapterProgress[ch.id]?.inProgressMcq;
                if (existingInProg && existingInProg.answeredCount > 0) {
                  handleResumeInProgress(existingInProg);
                  return;
                }
                handleMarkOpened([ch.id], 'mcq-started');
                setMcqPreset({
                  mode: 'mcq',
                  title: ch.title,
                  chapterIds: [ch.id],
                });
                navigateTo({ tab: 'mcq' });
              }}
              onStartCustomMcqSet={(title, chapterIds, onlyQuestionIds, progressKey) => {
                if (progressKey) {
                  const existingInProg = studyState.chapterProgress[progressKey]?.inProgressMcq;
                  if (existingInProg && existingInProg.answeredCount > 0) {
                    handleResumeInProgress(existingInProg);
                    return;
                  }
                  handleMarkOpened([progressKey], 'mcq-started');
                }
                setMcqPreset({
                  mode: 'mcq',
                  title,
                  chapterIds,
                  onlyQuestionIds,
                  progressKey,
                });
                navigateTo({ tab: 'mcq' });
              }}
              onStartChapterWritten={(ch) => {
                handleMarkOpened([ch.id], 'written');
                setWrittenChapterFilter(ch.id);
                navigateTo({ tab: 'written' });
              }}
              onMarkLearnedDate={handleMarkLearnedDate}
              onOpenStudio={() => navigateTo({ tab: 'studio' })}
              savedRevisionSets={studyState.savedRevisionSets}
              onToggleSavedRevisionSet={handleToggleSavedRevisionSet}
              finishedVisualCardIds={studyState.finishedVisualCardIds}
            />
          )}

          {activeTab === 'bangla-book' && (
            <BanglaTutorBookView
              allChapters={allChapters}
              activeChapterId={activeReaderChapterId}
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
              onSelectChapterId={(chId) => {
                if (chId) handleMarkOpened([chId], 'study');
                navigateTo({ tab: 'bangla-book', readerChapterId: chId });
              }}
              onStartMcq={(ch) => {
                handleMarkOpened([ch.id], 'mcq-started');
                setMcqPreset({
                  mode: 'mcq',
                  title: ch.title,
                  chapterIds: [ch.id],
                });
                navigateTo({ tab: 'mcq' });
              }}
              onMarkStudiedToday={(chId) =>
                handleMarkLearnedDate(chId, formatIsoDateLocal())
              }
            />
          )}

          {activeTab === 'tracker' && (
            <TrackerView
              allChapters={allChapters}
              progressMap={studyState.chapterProgress}
              onResumeInProgress={handleResumeInProgress}
              onDiscardInProgress={handleDiscardInProgress}
              onOpenChapterReader={(ch) => {
                handleMarkOpened([ch.id], 'study');
                navigateTo({ tab: 'reader', readerChapterId: ch.id });
              }}
              onOpenRevisionSheet={(title, subtitle, chapters) => {
                handleMarkOpened(
                  chapters.map((c) => c.id),
                  'revision-sheet'
                );
                setRevisionSheetData({ title, subtitle, chapters });
                navigateTo({ tab: 'revision-sheet' });
              }}
              onStartChapterMcq={(ch) => {
                handleMarkOpened([ch.id], 'mcq-started');
                setMcqPreset({
                  mode: 'mcq',
                  title: ch.title,
                  chapterIds: [ch.id],
                });
                navigateTo({ tab: 'mcq' });
              }}
              onStartCustomMcqSet={(title, chapterIds, onlyQuestionIds, progressKey) => {
                if (progressKey) handleMarkOpened([progressKey], 'mcq-started');
                setMcqPreset({
                  mode: 'mcq',
                  title,
                  chapterIds,
                  onlyQuestionIds,
                  progressKey,
                });
                navigateTo({ tab: 'mcq' });
              }}
            />
          )}

          {activeTab === 'revision' && (
            <RevisionView
              allChapters={allChapters}
              statuses={revisionStatuses}
              dailyLogs={dailyLogs}
              progressMap={studyState.chapterProgress}
              mistakeCount={studyState.mistakeQuestionIds.length}
              savedRevisionQuestionIds={studyState.savedRevisionQuestionIds}
              savedRevisionSets={studyState.savedRevisionSets}
              reminderThresholdDays={studyState.reminderThresholdDays}
              onStartChapterMcq={(ch) => {
                handleMarkOpened([ch.id], 'mcq-started');
                setMcqPreset({
                  mode: 'revision-10d',
                  title: `Revision: ${ch.title}`,
                  chapterIds: [ch.id],
                });
                navigateTo({ tab: 'mcq' });
              }}
              onStartLogMcq={handleStartLogMcq}
              onStartAllOverdueMcq={() => {
                const ids = overdueChapters.map((o) => o.chapter.id);
                setMcqPreset({
                  mode: 'revision-10d',
                  title: `Overdue Chapters Revision (${ids.length})`,
                  chapterIds: ids,
                });
                navigateTo({ tab: 'mcq' });
              }}
              onStartMistakeDrill={() => {
                setMcqPreset({
                  mode: 'mistake-drill',
                  title: `Mistake Vault Drill (${studyState.mistakeQuestionIds.length})`,
                  chapterIds: [],
                  onlyQuestionIds: studyState.mistakeQuestionIds,
                });
                navigateTo({ tab: 'mcq' });
              }}
              onStartSavedRevisionMcq={(questionIds) => {
                setMcqPreset({
                  mode: 'revision-10d',
                  title: `Saved Revision Queue (${questionIds.length})`,
                  chapterIds: [],
                  onlyQuestionIds: questionIds,
                });
                navigateTo({ tab: 'mcq' });
              }}
              onReadSavedRevisionSheet={(questionIds) => {
                const wanted = new Set(questionIds);
                const virtualChapters = allChapters
                  .map((ch) => ({
                    ...ch,
                    mcqs: ch.mcqs.filter((q) => wanted.has(q.id)),
                  }))
                  .filter((ch) => ch.mcqs.length > 0);
                setRevisionSheetData({
                  title: `My Saved Revision Queue (${questionIds.length} MCQs)`,
                  subtitle: 'Manually bookmarked MCQs — stays pinned until you clear them',
                  chapters: virtualChapters,
                });
                navigateTo({ tab: 'revision-sheet' });
              }}
              onRemoveSavedRevision={handleRemoveSavedRevision}
              onClearAllSavedRevision={handleClearAllSavedRevision}
              onStartSavedSetMcq={(set, questionIds) => {
                handleMarkOpened([set.id], 'mcq-started');
                setMcqPreset({
                  mode: 'revision-10d',
                  title: set.title,
                  chapterIds: [set.chapterId],
                  onlyQuestionIds: set.onlyQuestionIds ?? questionIds,
                  progressKey: set.id,
                });
                navigateTo({ tab: 'mcq' });
              }}
              onReadSavedSetSheet={(title, subtitle, chapters) => {
                setRevisionSheetData({ title, subtitle, chapters });
                navigateTo({ tab: 'revision-sheet' });
              }}
              onStartAllSavedSetsMcq={(title, questionIds) => {
                setMcqPreset({
                  mode: 'revision-10d',
                  title,
                  chapterIds: [],
                  onlyQuestionIds: questionIds,
                });
                navigateTo({ tab: 'mcq' });
              }}
              onRemoveSavedRevisionSet={handleRemoveSavedRevisionSet}
              onClearAllSavedRevisionSets={handleClearAllSavedRevisionSets}
            />
          )}

          {activeTab === 'revision-sheet' && revisionSheetData && (
            <RevisionSheetView
              title={revisionSheetData.title}
              subtitle={revisionSheetData.subtitle}
              chapters={revisionSheetData.chapters}
              savedRevisionQuestionIds={studyState.savedRevisionQuestionIds}
              onToggleSavedRevision={handleToggleSavedRevision}
              onMarkRevisedToday={() => {
                const today = formatIsoDateLocal();
                for (const c of revisionSheetData.chapters) {
                  handleMarkLearnedDate(c.id, today);
                }
              }}
              onStartMcq={() => {
                setMcqPreset({
                  mode: 'mcq',
                  title: revisionSheetData.title.replace(' (No MCQ)', ' — MCQ Exam'),
                  chapterIds: revisionSheetData.chapters.map((c) => c.id),
                });
                navigateTo({ tab: 'mcq' });
              }}
              onBack={navigateBack}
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
                navigateTo({ tab: 'mcq' });
              }}
              onStartModelTestWritten={(chId) => {
                setWrittenChapterFilter(chId);
                navigateTo({ tab: 'written' });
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
                navigateTo({ tab: 'mcq' });
              }}
              onRemoveMistake={handleRemoveMistake}
              onClearAllMistakes={handleClearAllMistakes}
              savedRevisionQuestionIds={studyState.savedRevisionQuestionIds}
              onToggleSavedRevision={handleToggleSavedRevision}
            />
          )}

          {activeTab === 'mcq' && (
            <McqExamView
              allChapters={allChapters}
              preset={mcqPreset}
              onClearPreset={() => setMcqPreset(null)}
              onCompleteExam={handleCompleteMcqExam}
              onRecordWrongAnswer={handleRecordWrongAnswer}
              onSaveInProgress={handleSaveInProgressMcq}
              savedRevisionQuestionIds={studyState.savedRevisionQuestionIds}
              onToggleSavedRevision={handleToggleSavedRevision}
              savedRevisionSets={studyState.savedRevisionSets}
              onToggleSavedRevisionSet={handleToggleSavedRevisionSet}
              onBackToDashboard={navigateBack}
            />
          )}

          {activeTab === 'written' && (
            <WrittenExamView
              allChapters={allChapters}
              filterChapterId={writtenChapterFilter}
              savedSubmissions={studyState.writtenSubmissions}
              onClearChapterFilter={() => setWrittenChapterFilter(null)}
              onSaveWrittenEvaluation={handleSaveWrittenEvaluation}
              onBackToDashboard={navigateBack}
            />
          )}

          {activeTab === 'reader' && activeReaderChapter && (
            <ChapterReaderView
              chapter={activeReaderChapter}
              masteredFlashcardIds={studyState.masteredFlashcardIds}
              finishedVisualCardIds={studyState.finishedVisualCardIds}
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
              onToggleVisualCardFinished={handleToggleVisualCardFinished}
              onSetVisualCardsFinished={handleSetVisualCardsFinished}
              onStartMcq={(ch) => {
                handleMarkOpened([ch.id], 'mcq-started');
                setMcqPreset({
                  mode: 'mcq',
                  title: ch.title,
                  chapterIds: [ch.id],
                });
                navigateTo({ tab: 'mcq' });
              }}
              onStartWritten={(ch) => {
                handleMarkOpened([ch.id], 'written');
                setWrittenChapterFilter(ch.id);
                navigateTo({ tab: 'written' });
              }}
              onMarkStudiedToday={(chId) =>
                handleMarkLearnedDate(chId, formatIsoDateLocal())
              }
              onBack={navigateBack}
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
                navigateTo({ tab: 'mcq' });
              }}
            />
          )}
        </main>
      </div>

      <AdminSyncModal
        open={syncModalOpen}
        onClose={() => setSyncModalOpen(false)}
        session={adminSession}
        syncStatus={syncStatus}
        syncError={syncError}
        studyState={studyState}
        onLogin={handleAdminLogin}
        onSyncNow={handleSyncNow}
        onLogout={handleAdminLogout}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
      />
    </div>
  );
};

export default App;
