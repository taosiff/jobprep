import { ChapterProgress, UserStudyState } from '../types';

export const ADMIN_AUTH_KEY = 'jobprep_admin_sync_auth_v1';
export const SYNC_FILENAME = 'jobprep-admin-progress-sync.json';
export const SYNC_GIST_DESCRIPTION = 'Grade-9 Prep BD — Admin Cloud Progress Sync';
export const TOKEN_CREATE_URL =
  'https://github.com/settings/tokens/new?scopes=gist&description=JobPrep%20Admin%20Sync';

export const BANGLA_TUTOR_STORAGE_KEY = 'bangla-tutor-understood-v1';
export const CSE_ROADMAP_KEY = 'cse-roadmap-done-v1';
export const MATH_ROADMAP_KEY = 'math-dual-roadmap-done-v1';
export const CLOUD_RESTORED_EVENT = 'jobprep-cloud-restored';
export const LOCAL_ACTION_EVENT = 'jobprep-local-action';

export function notifyLocalAction(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(LOCAL_ACTION_EVENT));
  }
}

export function buildMagicSyncUrl(token: string): string {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}${window.location.pathname}#sync=${encodeURIComponent(token.trim())}`;
}

export function extractMagicSyncToken(hash: string): string | null {
  const m = /^#sync=([^&]+)/.exec(hash ?? '');
  if (!m) return null;
  try {
    const decoded = decodeURIComponent(m[1]).trim();
    return decoded || null;
  } catch {
    return null;
  }
}

export interface AdminAuthSession {
  token: string;
  username: string;
  name?: string;
  avatarUrl?: string;
  gistId: string;
  lastSyncedAt?: string;
}

export interface CloudSyncExtras {
  banglaUnderstood: Record<string, string[]>;
  cseRoadmapDone: number[];
  mathRoadmapDone: number[];
}

export interface CloudSyncPayload {
  schemaVersion: 1;
  updatedAt: string;
  studyState: UserStudyState;
  extras: CloudSyncExtras;
}

export interface GitHubUser {
  login: string;
  name?: string;
  avatar_url?: string;
}

export function loadAdminSession(): AdminAuthSession | null {
  try {
    const raw = localStorage.getItem(ADMIN_AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AdminAuthSession>;
    if (!parsed.token || !parsed.username || !parsed.gistId) return null;
    return parsed as AdminAuthSession;
  } catch {
    return null;
  }
}

export function saveAdminSession(session: AdminAuthSession): void {
  try {
    localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(session));
  } catch {
    // ignore storage errors
  }
}

export function clearAdminSession(): void {
  try {
    localStorage.removeItem(ADMIN_AUTH_KEY);
  } catch {
    // ignore storage errors
  }
}

export function readLocalExtras(): CloudSyncExtras {
  const safeParse = <T,>(key: string, fallback: T): T => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  };

  const banglaUnderstood = safeParse<Record<string, string[]>>(BANGLA_TUTOR_STORAGE_KEY, {});
  const cseRoadmapDone = safeParse<number[]>(CSE_ROADMAP_KEY, []);
  const mathRoadmapDone = safeParse<number[]>(MATH_ROADMAP_KEY, []);

  return {
    banglaUnderstood: banglaUnderstood && typeof banglaUnderstood === 'object' ? banglaUnderstood : {},
    cseRoadmapDone: Array.isArray(cseRoadmapDone) ? cseRoadmapDone : [],
    mathRoadmapDone: Array.isArray(mathRoadmapDone) ? mathRoadmapDone : [],
  };
}

export function writeLocalExtras(extras: CloudSyncExtras): void {
  try {
    localStorage.setItem(BANGLA_TUTOR_STORAGE_KEY, JSON.stringify(extras.banglaUnderstood ?? {}));
    localStorage.setItem(CSE_ROADMAP_KEY, JSON.stringify(extras.cseRoadmapDone ?? []));
    localStorage.setItem(MATH_ROADMAP_KEY, JSON.stringify(extras.mathRoadmapDone ?? []));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event(CLOUD_RESTORED_EVENT));
    }
  } catch {
    // ignore storage errors
  }
}

function unionStrings(a: string[] = [], b: string[] = []): string[] {
  return Array.from(new Set([...a, ...b]));
}

function unionNumbers(a: number[] = [], b: number[] = []): number[] {
  return Array.from(new Set([...a, ...b])).sort((x, y) => x - y);
}

function pickEarliest(a?: string, b?: string): string | undefined {
  if (!a) return b;
  if (!b) return a;
  return a <= b ? a : b;
}

function pickLatest(a?: string, b?: string): string | undefined {
  if (!a) return b;
  if (!b) return a;
  return a >= b ? a : b;
}

function mergeChapterProgress(
  local: ChapterProgress,
  remote: ChapterProgress
): ChapterProgress {
  const localLastScoreAt = local.lastMcqScore?.attemptedAt ?? '';
  const remoteLastScoreAt = remote.lastMcqScore?.attemptedAt ?? '';
  const lastMcqScore =
    remoteLastScoreAt > localLastScoreAt ? remote.lastMcqScore : local.lastMcqScore ?? remote.lastMcqScore;

  const localInProgAt = local.inProgressMcq?.updatedAt ?? '';
  const remoteInProgAt = remote.inProgressMcq?.updatedAt ?? '';
  const inProgressMcq =
    remoteInProgAt > localInProgAt ? remote.inProgressMcq : local.inProgressMcq ?? remote.inProgressMcq;

  const localOpened = local.lastOpenedAt ?? '';
  const remoteOpened = remote.lastOpenedAt ?? '';
  const lastAction =
    remoteOpened > localOpened ? remote.lastAction ?? local.lastAction : local.lastAction ?? remote.lastAction;

  const maxWritten =
    local.writtenScorePct !== undefined || remote.writtenScorePct !== undefined
      ? Math.max(local.writtenScorePct ?? 0, remote.writtenScorePct ?? 0)
      : undefined;

  return {
    ...local,
    ...remote,
    chapterId: local.chapterId || remote.chapterId,
    learnedAt: pickEarliest(local.learnedAt || undefined, remote.learnedAt || undefined) ?? '',
    lastPracticedAt:
      pickLatest(local.lastPracticedAt || undefined, remote.lastPracticedAt || undefined) ?? '',
    practiceCount: Math.max(local.practiceCount ?? 0, remote.practiceCount ?? 0),
    bestMcqAccuracy: Math.max(local.bestMcqAccuracy ?? 0, remote.bestMcqAccuracy ?? 0),
    firstOpenedAt: pickEarliest(local.firstOpenedAt, remote.firstOpenedAt),
    lastOpenedAt: pickLatest(local.lastOpenedAt, remote.lastOpenedAt),
    lastAction,
    revisionReadCount: Math.max(local.revisionReadCount ?? 0, remote.revisionReadCount ?? 0),
    inProgressMcq,
    lastMcqScore,
    writtenScorePct: maxWritten,
    personalNotes:
      (remote.personalNotes?.length ?? 0) > (local.personalNotes?.length ?? 0)
        ? remote.personalNotes
        : local.personalNotes ?? remote.personalNotes,
    snoozedUntil: pickLatest(local.snoozedUntil, remote.snoozedUntil),
  };
}

function unionById<T extends { id: string }>(local: T[] = [], remote: T[] = []): T[] {
  const map = new Map<string, T>();
  for (const item of remote) {
    if (item?.id) map.set(item.id, item);
  }
  for (const item of local) {
    if (item?.id) map.set(item.id, item);
  }
  return Array.from(map.values());
}

/**
 * Non-destructive smart merge between local browser progress and remote Gist progress.
 * Guarantees neither PC loses completed chapters, exam history, mistakes, bookmarks, or roadmaps.
 */
export function mergeCloudPayloads(
  local: CloudSyncPayload,
  remote: CloudSyncPayload
): CloudSyncPayload {
  const l = local.studyState;
  const r = remote.studyState;

  const chapterProgress: Record<string, ChapterProgress> = {};
  const allChIds = new Set([
    ...Object.keys(l.chapterProgress ?? {}),
    ...Object.keys(r.chapterProgress ?? {}),
  ]);
  for (const id of allChIds) {
    const lp = l.chapterProgress?.[id];
    const rp = r.chapterProgress?.[id];
    if (lp && rp) chapterProgress[id] = mergeChapterProgress(lp, rp);
    else if (lp) chapterProgress[id] = lp;
    else if (rp) chapterProgress[id] = rp;
  }

  const examHistory = unionById(l.examHistory, r.examHistory).sort((a, b) =>
    (b.timestamp ?? '').localeCompare(a.timestamp ?? '')
  );

  const writtenSubmissions = { ...(r.writtenSubmissions ?? {}) };
  for (const [k, lw] of Object.entries(l.writtenSubmissions ?? {})) {
    const rw = writtenSubmissions[k];
    if (!rw || (lw.submittedAt ?? '') >= (rw.submittedAt ?? '')) {
      writtenSubmissions[k] = lw;
    }
  }

  const savedRevisionSets = unionById(l.savedRevisionSets, r.savedRevisionSets).sort((a, b) =>
    (b.addedAt ?? '').localeCompare(a.addedAt ?? '')
  );

  const customChapters = unionById(l.customChapters, r.customChapters);

  const banglaUnderstood: Record<string, string[]> = {};
  const allBanglaKeys = new Set([
    ...Object.keys(local.extras?.banglaUnderstood ?? {}),
    ...Object.keys(remote.extras?.banglaUnderstood ?? {}),
  ]);
  for (const k of allBanglaKeys) {
    banglaUnderstood[k] = unionStrings(
      local.extras?.banglaUnderstood?.[k],
      remote.extras?.banglaUnderstood?.[k]
    );
  }

  const localIsNewer = (local.updatedAt ?? '') >= (remote.updatedAt ?? '');

  return {
    schemaVersion: 1,
    updatedAt: new Date().toISOString(),
    studyState: {
      chapterProgress,
      examHistory,
      mistakeQuestionIds: unionStrings(l.mistakeQuestionIds, r.mistakeQuestionIds),
      savedRevisionQuestionIds: unionStrings(l.savedRevisionQuestionIds, r.savedRevisionQuestionIds),
      savedRevisionSets,
      finishedVisualCardIds: unionStrings(l.finishedVisualCardIds, r.finishedVisualCardIds),
      masteredFlashcardIds: unionStrings(l.masteredFlashcardIds, r.masteredFlashcardIds),
      writtenSubmissions,
      customChapters,
      reminderThresholdDays: localIsNewer
        ? l.reminderThresholdDays ?? r.reminderThresholdDays ?? 10
        : r.reminderThresholdDays ?? l.reminderThresholdDays ?? 10,
      targetOrgFilter: localIsNewer
        ? l.targetOrgFilter ?? r.targetOrgFilter ?? 'ALL'
        : r.targetOrgFilter ?? l.targetOrgFilter ?? 'ALL',
    },
    extras: {
      banglaUnderstood,
      cseRoadmapDone: unionNumbers(local.extras?.cseRoadmapDone, remote.extras?.cseRoadmapDone),
      mathRoadmapDone: unionNumbers(local.extras?.mathRoadmapDone, remote.extras?.mathRoadmapDone),
    },
  };
}

function ghHeaders(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token.trim()}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  };
}

async function readGistPayloadFromFile(
  fileObj?: { content?: string; truncated?: boolean; raw_url?: string }
): Promise<CloudSyncPayload | null> {
  if (!fileObj) return null;
  let text = fileObj.content ?? '';
  if (fileObj.truncated && fileObj.raw_url) {
    const res = await fetch(fileObj.raw_url);
    if (!res.ok) throw new Error('Failed to download full sync file from GitHub Gist.');
    text = await res.text();
  }
  if (!text.trim()) return null;
  const parsed = JSON.parse(text) as CloudSyncPayload;
  if (!parsed || typeof parsed !== 'object' || !parsed.studyState) return null;
  return parsed;
}

export async function verifyGitHubToken(token: string): Promise<GitHubUser> {
  const res = await fetch('https://api.github.com/user', {
    headers: ghHeaders(token),
  });
  if (res.status === 401) {
    throw new Error('Invalid or expired GitHub token. Please generate a new token with "gist" scope.');
  }
  if (!res.ok) {
    throw new Error(`GitHub authentication failed (${res.status}).`);
  }
  const scopes = res.headers.get('x-oauth-scopes');
  if (scopes !== null && !scopes.split(',').map((s) => s.trim()).includes('gist')) {
    throw new Error('Token is missing the "gist" permission. Please create a token with "gist" checked.');
  }
  return (await res.json()) as GitHubUser;
}

export async function findOrCreateSyncGist(
  token: string,
  initialPayload: CloudSyncPayload
): Promise<{ gistId: string; remotePayload: CloudSyncPayload | null }> {
  const listRes = await fetch('https://api.github.com/gists?per_page=100', {
    headers: ghHeaders(token),
  });
  if (!listRes.ok) {
    throw new Error(`Could not list GitHub Gists (${listRes.status}). Make sure the token has "gist" scope.`);
  }
  const gists = (await listRes.json()) as Array<{
    id: string;
    files?: Record<string, { filename?: string }>;
  }>;

  const match = gists.find((g) => g.files && SYNC_FILENAME in g.files);
  if (match) {
    const remotePayload = await pullFromGist(token, match.id);
    return { gistId: match.id, remotePayload };
  }

  const createRes = await fetch('https://api.github.com/gists', {
    method: 'POST',
    headers: ghHeaders(token),
    body: JSON.stringify({
      description: SYNC_GIST_DESCRIPTION,
      public: false,
      files: {
        [SYNC_FILENAME]: {
          content: JSON.stringify(initialPayload),
        },
      },
    }),
  });
  if (!createRes.ok) {
    throw new Error(`Could not create private sync Gist (${createRes.status}).`);
  }
  const created = (await createRes.json()) as { id: string };
  return { gistId: created.id, remotePayload: null };
}

export async function pullFromGist(
  token: string,
  gistId: string
): Promise<CloudSyncPayload | null> {
  const res = await fetch(`https://api.github.com/gists/${gistId}`, {
    headers: ghHeaders(token),
    cache: 'no-store',
  });
  if (res.status === 401) {
    throw new Error('GitHub token expired or revoked. Please sign in again.');
  }
  if (!res.ok) {
    throw new Error(`Could not load sync Gist (${res.status}).`);
  }
  const data = (await res.json()) as {
    files?: Record<string, { content?: string; truncated?: boolean; raw_url?: string }>;
  };
  return readGistPayloadFromFile(data.files?.[SYNC_FILENAME]);
}

export async function pushToGist(
  token: string,
  gistId: string,
  payload: CloudSyncPayload,
  keepalive = false
): Promise<void> {
  const res = await fetch(`https://api.github.com/gists/${gistId}`, {
    method: 'PATCH',
    headers: ghHeaders(token),
    keepalive,
    body: JSON.stringify({
      files: {
        [SYNC_FILENAME]: {
          content: JSON.stringify(payload),
        },
      },
    }),
  });
  if (res.status === 401) {
    throw new Error('GitHub token expired or revoked. Please sign in again.');
  }
  if (!res.ok) {
    throw new Error(`Could not save progress to GitHub Gist (${res.status}).`);
  }
}
