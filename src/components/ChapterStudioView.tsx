import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  ImagePlus,
  Plus,
  Trash2,
} from 'lucide-react';
import { SUBJECT_META } from '../data/jobBlueprints';
import { ExamTakerId, StudyChapter, SubjectId } from '../types';
import { formatIsoDateLocal } from '../utils/revisionEngine';

interface ChapterStudioViewProps {
  customChapters: StudyChapter[];
  onSaveCustomChapter: (chapter: StudyChapter) => void;
  onDeleteCustomChapter: (chapterId: string) => void;
  onLaunchChapterMcq: (chapter: StudyChapter) => void;
}

export const ChapterStudioView: React.FC<ChapterStudioViewProps> = ({
  customChapters,
  onSaveCustomChapter,
  onDeleteCustomChapter,
  onLaunchChapterMcq,
}) => {
  const [tab, setTab] = useState<'workflow' | 'builder' | 'json'>('workflow');
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const [subject, setSubject] = useState<SubjectId>('english');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [examTaker, setExamTaker] = useState<ExamTakerId>('IBA');
  const [summaryRaw, setSummaryRaw] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>(undefined);

  const [qText, setQText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctIdx, setCorrectIdx] = useState<0 | 1 | 2 | 3>(0);
  const [explanation, setExplanation] = useState('');

  const [jsonInput, setJsonInput] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const chatPromptTemplate = `Today I learned this batch for my BD 9th-Grade Job Prep (Subject: [Bangla/English/Math/GK/CSE]):
[Paste 10 vocab words, notes, or attach book photo]

Please:
1. Add a new Daily Study Log JSON in src/data/dailyLogs/ (or chapter in src/data/chapters/).
2. Generate MCQs, Flashcards, and Written questions (if applicable) with explanations.
3. Run npm run validate:content && npm test so it tracks my >10-day revision reminder!`;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCreateQuickChapter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !qText.trim()) return;

    const slug = `${subject}-${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`;

    const summaryPoints = summaryRaw
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const newChapter: StudyChapter = {
      id: slug,
      subject,
      title: title.trim(),
      subtitle: subtitle.trim() || 'Custom Study Chapter',
      examTakers: [examTaker],
      targetOrgs: ['bangladesh-bank-it', 'bangladesh-bank-ad', 'petrobangla-cse', 'nsi-ad', 'bpsc-9th-it'],
      createdAt: formatIsoDateLocal(),
      sourceNote: 'Added via Chapter Studio',
      sourceImageUrl: imageDataUrl,
      summaryPoints: summaryPoints.length > 0 ? summaryPoints : [title.trim()],
      flashcards: [
        {
          id: `fc-${slug}-1`,
          front: qText.trim(),
          back: `${[optA, optB, optC, optD][correctIdx]} — ${explanation.trim()}`,
          tag: examTaker,
        },
      ],
      mcqs: [
        {
          id: `mcq-${slug}-1`,
          question: qText.trim(),
          options: [optA.trim(), optB.trim(), optC.trim(), optD.trim()],
          correctIndex: correctIdx,
          explanation: explanation.trim() || 'Verified from study notes.',
          examTaker,
          difficulty: 'Standard',
        },
      ],
      written: [],
    };

    onSaveCustomChapter(newChapter);
    setStatusMsg(`Saved "${newChapter.title}" and started its 10-day revision timer.`);
    setTitle('');
    setSubtitle('');
    setSummaryRaw('');
    setQText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setExplanation('');
    setImageDataUrl(undefined);
  };

  const handleImportJsonChapter = () => {
    setJsonError(null);
    try {
      const parsed = JSON.parse(jsonInput) as StudyChapter;
      if (!parsed.id || !parsed.title || !parsed.subject || !Array.isArray(parsed.mcqs)) {
        throw new Error('JSON must include id, subject, title, and mcqs array.');
      }
      onSaveCustomChapter(parsed);
      setJsonInput('');
      setStatusMsg(`Added "${parsed.title}" (${parsed.mcqs.length} MCQs).`);
    } catch (err) {
      setJsonError(err instanceof Error ? err.message : 'Invalid JSON');
    }
  };

  const downloadGitOpsFile = (ch: StudyChapter) => {
    const blob = new Blob([JSON.stringify(ch, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ch.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Add Learning &amp; CI/CD Drop-In
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Send what you learned in chat (text or image) for automated backend integration, or add a custom chapter here.
        </p>
      </div>

      <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
        <button
          onClick={() => setTab('workflow')}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
            tab === 'workflow' ? 'bg-slate-900 text-white' : 'text-slate-600'
          }`}
        >
          Chat → Backend Workflow
        </button>
        <button
          onClick={() => setTab('builder')}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
            tab === 'builder' ? 'bg-slate-900 text-white' : 'text-slate-600'
          }`}
        >
          Manual Builder
        </button>
        <button
          onClick={() => setTab('json')}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
            tab === 'json' ? 'bg-slate-900 text-white' : 'text-slate-600'
          }`}
        >
          Paste JSON
        </button>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs font-medium text-teal-900">
          <CheckCircle2 className="h-4 w-4 text-teal-600" />
          <span>{statusMsg}</span>
        </div>
      )}

      {tab === 'workflow' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Regular Upload Template (For Any Subject)
            </h2>
            <button
              onClick={() => {
                navigator.clipboard.writeText(chatPromptTemplate);
                setCopiedPrompt(true);
                setTimeout(() => setCopiedPrompt(false), 2000);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
              {copiedPrompt ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-700">
            {chatPromptTemplate}
          </pre>
        </div>
      )}

      {tab === 'builder' && (
        <form
          onSubmit={handleCreateQuickChapter}
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value as SubjectId)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
            >
              {(Object.keys(SUBJECT_META) as SubjectId[]).map((s) => (
                <option key={s} value={s}>
                  {SUBJECT_META[s].label}
                </option>
              ))}
            </select>
            <select
              value={examTaker}
              onChange={(e) => setExamTaker(e.target.value as ExamTakerId)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
            >
              <option value="BUET">BUET</option>
              <option value="IBA">IBA</option>
              <option value="BIBM">BIBM</option>
              <option value="BPSC">BPSC</option>
            </select>
            <label className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 px-3 py-2 text-xs text-slate-600 cursor-pointer hover:border-teal-400">
              <ImagePlus className="h-3.5 w-3.5 text-teal-700" />
              <span>{imageDataUrl ? 'Image Attached' : 'Attach Photo'}</span>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>

          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Chapter / Batch Title *"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
          />
          <textarea
            rows={2}
            value={summaryRaw}
            onChange={(e) => setSummaryRaw(e.target.value)}
            placeholder="Key notes or words learned (one per line)"
            className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-900"
          />

          <div className="space-y-2.5 border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-slate-700">Starter MCQ *</p>
            <input
              required
              value={qText}
              onChange={(e) => setQText(e.target.value)}
              placeholder="Question..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
            />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input required value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
              <input required value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
              <input required value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
              <input required value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <select
                value={correctIdx}
                onChange={(e) => setCorrectIdx(Number(e.target.value) as 0 | 1 | 2 | 3)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              >
                <option value={0}>Correct: A</option>
                <option value={1}>Correct: B</option>
                <option value={2}>Correct: C</option>
                <option value={3}>Correct: D</option>
              </select>
              <input
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Short explanation..."
                className="sm:col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Save Chapter
          </button>
        </form>
      )}

      {tab === 'json' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
          <textarea
            rows={8}
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder='{"id": "...", "subject": "english", "title": "...", "mcqs": [...]}'
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900"
          />
          {jsonError && <p className="text-xs text-rose-600 font-medium">{jsonError}</p>}
          <button
            onClick={handleImportJsonChapter}
            className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
          >
            Import Chapter JSON
          </button>
        </div>
      )}

      {customChapters.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
          {customChapters.map((ch) => (
            <div key={ch.id} className="flex items-center justify-between gap-2 px-5 py-3 text-xs">
              <span className="font-medium text-slate-900">{ch.title}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onLaunchChapterMcq(ch)}
                  className="text-teal-700 font-semibold cursor-pointer"
                >
                  Quiz
                </button>
                <button
                  onClick={() => downloadGitOpsFile(ch)}
                  className="inline-flex items-center gap-1 text-slate-600 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  .json
                </button>
                <button
                  onClick={() => onDeleteCustomChapter(ch.id)}
                  className="text-rose-500 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
