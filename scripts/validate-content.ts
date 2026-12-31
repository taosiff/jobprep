import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const chaptersDir = path.resolve(__dirname, '../src/data/chapters');
const dailyLogsDir = path.resolve(__dirname, '../src/data/dailyLogs');

const VALID_SUBJECTS = new Set(['cse', 'gk', 'english', 'bangla', 'math']);
const VALID_TAKERS = new Set(['BUET', 'IBA', 'BIBM', 'BPSC', 'GENERAL']);

function fail(msg: string): never {
  console.error(`❌ [CI Content Validation Failed] ${msg}`);
  process.exit(1);
}

const files = fs.readdirSync(chaptersDir).filter((f) => f.endsWith('.json'));
if (files.length === 0) {
  fail('No chapter JSON files found in src/data/chapters/');
}

const seenChapterIds = new Set<string>();
const seenQuestionIds = new Set<string>();
let totalMcqs = 0;
let totalWritten = 0;
let totalFlashcards = 0;

for (const file of files) {
  const fullPath = path.join(chaptersDir, file);
  const raw = fs.readFileSync(fullPath, 'utf-8');
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    fail(`${file}: Invalid JSON syntax (${String(e)})`);
  }

  if (typeof data.id !== 'string' || !data.id.trim()) {
    fail(`${file}: Missing string "id"`);
  }
  if (seenChapterIds.has(data.id)) {
    fail(`${file}: Duplicate chapter id "${data.id}"`);
  }
  seenChapterIds.add(data.id);

  if (typeof data.subject !== 'string' || !VALID_SUBJECTS.has(data.subject)) {
    fail(`${file}: Invalid "subject" (${String(data.subject)})`);
  }
  if (typeof data.title !== 'string' || !data.title.trim()) {
    fail(`${file}: Missing "title"`);
  }
  const hasMcqs = Array.isArray(data.mcqs) && data.mcqs.length > 0;
  const hasWritten = Array.isArray(data.written) && data.written.length > 0;
  const hasGuide = typeof data.notesMarkdown === 'string' && data.notesMarkdown.trim().length > 100;
  if (!hasMcqs && !hasWritten && !hasGuide) {
    fail(`${file}: Each chapter must contain at least 1 MCQ, 1 Written question, or study guide notes`);
  }

  if (Array.isArray(data.mcqs)) {
    for (const q of data.mcqs as Array<Record<string, unknown>>) {
      if (typeof q.id !== 'string' || !q.id) fail(`${file}: MCQ missing id`);
      if (seenQuestionIds.has(q.id)) fail(`${file}: Duplicate MCQ id "${q.id}"`);
      seenQuestionIds.add(q.id);

      if (!Array.isArray(q.options) || q.options.length !== 4) {
        fail(`${file} (${q.id}): MCQ must have exactly 4 options`);
      }
      if (typeof q.correctIndex !== 'number' || q.correctIndex < 0 || q.correctIndex > 3) {
        fail(`${file} (${q.id}): correctIndex must be 0, 1, 2, or 3`);
      }
      if (typeof q.explanation !== 'string' || !q.explanation.trim()) {
        fail(`${file} (${q.id}): MCQ missing explanation`);
      }
      if (typeof q.examTaker !== 'string' || !VALID_TAKERS.has(q.examTaker)) {
        fail(`${file} (${q.id}): Invalid examTaker "${String(q.examTaker)}"`);
      }
      totalMcqs++;
    }
  }

  if (Array.isArray(data.written)) {
    for (const w of data.written as Array<Record<string, unknown>>) {
      if (typeof w.id !== 'string' || !w.id) fail(`${file}: Written question missing id`);
      if (typeof w.modelAnswer !== 'string' || !w.modelAnswer.trim()) {
        fail(`${file} (${w.id}): Written question missing modelAnswer`);
      }
      if (!Array.isArray(w.rubric) || w.rubric.length === 0) {
        fail(`${file} (${w.id}): Written question must have a marking rubric`);
      }
      totalWritten++;
    }
  }

  if (Array.isArray(data.flashcards)) {
    totalFlashcards += data.flashcards.length;
  }
}

let dailyLogCount = 0;
if (fs.existsSync(dailyLogsDir)) {
  const logFiles = fs.readdirSync(dailyLogsDir).filter((f) => f.endsWith('.json'));
  for (const file of logFiles) {
    const raw = fs.readFileSync(path.join(dailyLogsDir, file), 'utf-8');
    let log: Record<string, unknown>;
    try {
      log = JSON.parse(raw);
    } catch (e) {
      fail(`dailyLogs/${file}: Invalid JSON syntax (${String(e)})`);
    }
    if (typeof log.id !== 'string' || !log.id.trim()) fail(`dailyLogs/${file}: Missing id`);
    if (typeof log.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(log.date)) {
      fail(`dailyLogs/${file}: date must be YYYY-MM-DD`);
    }
    if (typeof log.subject !== 'string' || !VALID_SUBJECTS.has(log.subject)) {
      fail(`dailyLogs/${file}: Invalid subject`);
    }
    if (!Array.isArray(log.itemsLearned) || log.itemsLearned.length === 0) {
      fail(`dailyLogs/${file}: Must have non-empty itemsLearned array`);
    }
    if (!Array.isArray(log.mcqs) || log.mcqs.length === 0) {
      fail(`dailyLogs/${file}: Must have at least 1 MCQ`);
    }
    for (const q of log.mcqs as Array<Record<string, unknown>>) {
      if (typeof q.id !== 'string' || !q.id) fail(`dailyLogs/${file}: MCQ missing id`);
      if (seenQuestionIds.has(q.id)) fail(`dailyLogs/${file}: Duplicate MCQ id "${q.id}"`);
      seenQuestionIds.add(q.id);
      if (!Array.isArray(q.options) || q.options.length !== 4) {
        fail(`dailyLogs/${file} (${q.id}): MCQ must have 4 options`);
      }
      totalMcqs++;
    }
    dailyLogCount++;
  }
}

console.log(
  `✅ [CI Content Validation Passed] ${files.length} chapters | ${dailyLogCount} daily logs | ${totalMcqs} MCQs | ${totalWritten} Written | ${totalFlashcards} Flashcards verified.`
);
