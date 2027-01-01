import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  CloudOff,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Upload,
  X,
} from 'lucide-react';
import { UserStudyState } from '../types';
import { AdminAuthSession, TOKEN_CREATE_URL, buildMagicSyncUrl } from '../utils/cloudSync';

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

interface AdminSyncModalProps {
  open: boolean;
  onClose: () => void;
  session: AdminAuthSession | null;
  syncStatus: SyncStatus;
  syncError: string | null;
  studyState: UserStudyState;
  onLogin: (token: string) => Promise<void>;
  onSyncNow: () => Promise<void>;
  onLogout: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
}

export const AdminSyncModal: React.FC<AdminSyncModalProps> = ({
  open,
  onClose,
  session,
  syncStatus,
  syncError,
  studyState,
  onLogin,
  onSyncNow,
  onLogout,
  onExportBackup,
  onImportBackup,
}) => {
  const [tokenInput, setTokenInput] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!open) return null;

  const magicUrl = session ? buildMagicSyncUrl(session.token) : '';
  const qrUrl = magicUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=6&data=${encodeURIComponent(magicUrl)}`
    : '';

  const handleCopyMagicLink = async () => {
    if (!magicUrl) return;
    try {
      await navigator.clipboard.writeText(magicUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      setLocalError('Could not copy automatically — please copy the link manually.');
    }
  };

  const chaptersPracticed = Object.values(studyState.chapterProgress).filter(
    (p) => (p.practiceCount ?? 0) > 0
  ).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = tokenInput.trim();
    if (!trimmed) {
      setLocalError('Please paste your GitHub Personal Access Token.');
      return;
    }
    setLocalError(null);
    setSubmitting(true);
    try {
      await onLogin(trimmed);
      setTokenInput('');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const formattedLastSync = session?.lastSyncedAt
    ? new Date(session.lastSyncedAt).toLocaleString()
    : 'Not synced yet';

  const activeError = localError || syncError;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="rounded-lg bg-teal-500/20 border border-teal-400/30 p-2">
              <ShieldCheck className="h-4 w-4 text-teal-300" />
            </div>
            <div>
              <h2 className="text-sm font-bold leading-tight">Admin Login &amp; Cloud Sync</h2>
              <p className="text-[11px] text-slate-300">
                Private GitHub Gist sync across all your PCs
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {!session ? (
            <>
              <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 text-xs text-slate-700 space-y-2">
                <p className="font-semibold text-teal-900">
                  Sync all progress automatically between PCs (no lost work!)
                </p>
                <ol className="list-decimal pl-4 space-y-1 text-[11px] leading-relaxed">
                  <li>Click the button below to generate a GitHub token with <strong>gist</strong> permission checked.</li>
                  <li>Copy the token and paste it here on <strong>PC #1</strong> — it saves to a private Gist on your GitHub.</li>
                  <li>Paste the same token on <strong>PC #2</strong> — all progress merges automatically!</li>
                </ol>
                <a
                  href={TOKEN_CREATE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-teal-300 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100 transition"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  Generate GitHub Sync Token
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    GitHub Personal Access Token (gist scope)
                  </label>
                  <div className="relative">
                    <input
                      type={showToken ? 'text' : 'password'}
                      value={tokenInput}
                      onChange={(e) => setTokenInput(e.target.value)}
                      placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                      autoComplete="off"
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 pr-10 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowToken((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {activeError && (
                  <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{activeError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-60 cursor-pointer transition"
                >
                  {submitting ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Cloud className="h-3.5 w-3.5" />
                  )}
                  {submitting ? 'Verifying & Syncing...' : 'Admin Sign In & Sync'}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  {session.avatarUrl ? (
                    <img
                      src={session.avatarUrl}
                      alt={session.username}
                      className="h-10 w-10 rounded-full border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-teal-700 text-white flex items-center justify-center font-bold text-sm shrink-0">
                      {session.username.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">
                      {session.name || session.username}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      @{session.username} • Admin Account
                    </div>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold shrink-0 border ${
                    syncStatus === 'error'
                      ? 'border-rose-200 bg-rose-50 text-rose-700'
                      : syncStatus === 'syncing'
                      ? 'border-amber-200 bg-amber-50 text-amber-800'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  }`}
                >
                  {syncStatus === 'error' ? (
                    <CloudOff className="h-3 w-3" />
                  ) : syncStatus === 'syncing' ? (
                    <RefreshCw className="h-3 w-3 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-3 w-3" />
                  )}
                  {syncStatus === 'error'
                    ? 'Sync Error'
                    : syncStatus === 'syncing'
                    ? 'Syncing...'
                    : 'Synced'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                  <div className="text-base font-bold text-slate-900">{chaptersPracticed}</div>
                  <div className="text-[10px] text-slate-500">Chapters Done</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                  <div className="text-base font-bold text-slate-900">
                    {studyState.examHistory.length}
                  </div>
                  <div className="text-[10px] text-slate-500">Exams Logged</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                  <div className="text-base font-bold text-slate-900">
                    {studyState.mistakeQuestionIds.length}
                  </div>
                  <div className="text-[10px] text-slate-500">Mistakes Saved</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                  <div className="text-base font-bold text-slate-900">
                    {studyState.savedRevisionSets.length}
                  </div>
                  <div className="text-[10px] text-slate-500">Revision Sets</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                  <div className="text-base font-bold text-slate-900">
                    {studyState.finishedVisualCardIds.length}
                  </div>
                  <div className="text-[10px] text-slate-500">Visual Cards</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                  <div className="text-base font-bold text-slate-900">
                    {studyState.masteredFlashcardIds.length}
                  </div>
                  <div className="text-[10px] text-slate-500">Flashcards</div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
                <span>Last synced: {formattedLastSync}</span>
                <a
                  href={`https://gist.github.com/${session.username}/${session.gistId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-teal-700 hover:underline"
                >
                  Private Gist
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              {activeError && (
                <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{activeError}</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  onClick={onSyncNow}
                  disabled={syncStatus === 'syncing'}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-60 cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                  Sync &amp; Merge Now
                </button>
                <button
                  onClick={onLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>

              {/* 1-Tap Phone / Other PC Connect */}
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-950">
                  <Smartphone className="h-3.5 w-3.5 text-indigo-700" />
                  Connect Phone or Another PC (1-Tap — No Typing!)
                </div>
                <div className="flex items-center gap-3">
                  {qrUrl && (
                    <img
                      src={qrUrl}
                      alt="Scan to sign in on phone"
                      className="h-24 w-24 rounded-lg border border-indigo-200 bg-white p-1 shrink-0"
                    />
                  )}
                  <div className="space-y-2 text-[11px] text-slate-700 leading-relaxed min-w-0">
                    <p>
                      Scan this QR with your <strong>phone camera</strong> or send yourself the 1-tap link to instantly sync on another PC.
                    </p>
                    <button
                      type="button"
                      onClick={handleCopyMagicLink}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-800 cursor-pointer transition"
                    >
                      {copiedLink ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Copied 1-Tap Link!
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy 1-Tap Login Link
                        </>
                      )}
                    </button>
                    <p className="text-[10px] text-slate-500">
                      Private key link — keep it only for your own devices.
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Offline Backup Footer */}
          <div className="border-t border-slate-100 pt-3 flex items-center justify-between gap-2 text-xs">
            <span className="text-[11px] text-slate-400">Manual offline backup:</span>
            <div className="flex items-center gap-3">
              <button
                onClick={onExportBackup}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Export JSON
              </button>
              <label className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                Import JSON
                <input
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onImportBackup(f);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
