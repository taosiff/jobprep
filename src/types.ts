export type SubjectId = 'cse' | 'gk' | 'english' | 'bangla' | 'math';

export type ExamTakerId = 'BUET' | 'IBA' | 'BIBM' | 'BPSC' | 'GENERAL';

export type OrganizationId =
  | 'bangladesh-bank-it'
  | 'bangladesh-bank-ad'
  | 'petrobangla-cse'
  | 'nsi-ad'
  | 'power-sector-cse'
  | 'bpsc-9th-it';

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  mnemonic?: string;
  tag?: string;
}

export interface McqQuestion {
  id: string;
  question: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  mnemonic?: string;
  examTaker: ExamTakerId;
  targetOrgs?: OrganizationId[];
  difficulty: 'Standard' | 'High' | 'Analytical';
  yearTag?: string;
}

export interface WrittenRubricPoint {
  id: string;
  criterion: string;
  marks: number;
}

export interface WrittenQuestion {
  id: string;
  prompt: string;
  codeContext?: string;
  totalMarks: number;
  suggestedMinutes: number;
  examTaker: ExamTakerId;
  answerType: 'code-sql' | 'descriptive' | 'translation-essay';
  modelAnswer: string;
  rubric: WrittenRubricPoint[];
  keyTakeaway?: string;
  corpusTier?: 'core' | 'historical' | 'supplementary';
  questionCategory?: string;
  examSource?: string;
  year?: number;
  gradeTag?: string;
  conceptTag?: string;
}

export interface HardWordBreakdown {
  word: string;
  meaning: string;
  example?: string;
}

export interface TutorTable {
  title?: string;
  headers: string[];
  rows: string[][];
}

export interface TutorQA {
  question: string;
  shortAnswer: string;
  simpleExplain: string;
  trick?: string;
  table?: TutorTable;
}

export interface LessonSegment {
  id: string;
  heading?: string;
  original: string;
  simpleBangla: string;
  englishHint?: string;
  hardWords?: { word: string; meaning: string }[];
  wordBreakdowns?: HardWordBreakdown[];
  comparisonTable?: TutorTable;
  memoryTrick?: { formula: string; decode: string };
  oneLineExamAnswer?: string;
}

export interface LiteratureLesson {
  kind: 'grammar' | 'prose' | 'poem';
  title: string;
  author: string;
  bookPages: string;
  authorBioSimple: string;
  storyOverview: string;
  centralTheme: string;
  segments: LessonSegment[];
  glossary: { word: string; meaning: string }[];
  examTakeaways: string[];
  quickQAs?: TutorQA[];
}

export interface VisualStudyCard {
  id: string;
  term: string;
  prepositionHighlight?: string;
  category?: string;
  simpleMeaning: string;
  banglaMeaning: string;
  simpleExplanation: string;
  example: string;
  memoryPicture: string;
  visualSceneIcon?: string;
}

export interface StudyChapter {
  id: string;
  subject: SubjectId;
  partId?: string;
  title: string;
  subtitle: string;
  examTakers: ExamTakerId[];
  targetOrgs?: OrganizationId[];
  createdAt?: string; // ISO date
  sourceNote?: string; // e.g., "Uploaded textbook image / Chat CI drop-in"
  sourceImageUrl?: string; // Data URL or public asset path in /uploads/
  heroImageUrl?: string; // Public asset path in /visuals/
  notesMarkdown?: string;
  summaryPoints: string[];
  quickFormulasOrRules?: string[];
  flashcards: FlashcardItem[];
  visualCards?: VisualStudyCard[];
  mcqs: McqQuestion[];
  written: WrittenQuestion[];
  literatureLesson?: LiteratureLesson;
}

export interface InProgressMcqSession {
  title: string;
  mode: 'mcq' | 'revision-10d' | 'mistake-drill';
  chapterIds: string[];
  onlyQuestionIds?: string[];
  progressKey?: string;
  answers: Record<string, number>;
  answeredCount: number;
  totalCount: number;
  elapsedSec: number;
  updatedAt: string;
}

export interface ChapterProgress {
  chapterId: string;
  learnedAt: string; // ISO date when user studied this chapter (empty string if only opened)
  lastPracticedAt: string; // ISO date when user last completed an exam/revision on this chapter
  practiceCount: number;
  bestMcqAccuracy: number; // 0-100
  firstOpenedAt?: string; // ISO timestamp
  lastOpenedAt?: string; // ISO timestamp
  lastAction?: 'study' | 'revision-sheet' | 'mcq-started' | 'mcq-completed' | 'written';
  revisionReadCount?: number;
  inProgressMcq?: InProgressMcqSession;
  lastMcqScore?: {
    obtained: number;
    total: number;
    negativePenalty: number;
    attemptedAt: string;
  };
  writtenScorePct?: number; // 0-100
  snoozedUntil?: string;
  personalNotes?: string;
}

export interface ExamAttemptRecord {
  id: string;
  timestamp: string;
  mode: 'mcq' | 'written' | 'revision-10d' | 'mistake-drill';
  title: string;
  chapterIds: string[];
  examTakerFilter: ExamTakerId | 'ALL';
  negativeMarkPerWrong: number;
  obtainedMarks: number;
  totalMarks: number;
  accuracyPct: number;
  durationSeconds: number;
  wrongQuestionIds: string[];
}

export interface WrittenSubmissionRecord {
  questionId: string;
  chapterId: string;
  submittedAt: string;
  userResponse: string;
  awardedMarks: number;
  totalMarks: number;
  checkedRubricIds: string[];
}

export interface DailyLearningLog {
  id: string;
  date: string; // ISO YYYY-MM-DD when user learned this batch
  subject: SubjectId;
  chapterId?: string;
  title: string; // e.g., "10 High-Frequency Barron's Vocab (Set 1)"
  itemsLearned: string[]; // Exact words, rules, formulas, or facts learned that day
  flashcards: FlashcardItem[];
  mcqs: McqQuestion[];
  written?: WrittenQuestion[];
}

export interface SavedRevisionSet {
  id: string; // chapter.id (for full chapter) OR `${chapter.id}::set-01` (for 30-MCQ slice)
  title: string;
  subject: SubjectId;
  chapterId: string;
  onlyQuestionIds?: string[]; // undefined = all MCQs in chapterId; array = exact 30-MCQ slice
  addedAt: string; // ISO timestamp
}

export interface UserStudyState {
  chapterProgress: Record<string, ChapterProgress>;
  examHistory: ExamAttemptRecord[];
  mistakeQuestionIds: string[];
  savedRevisionQuestionIds: string[];
  savedRevisionSets: SavedRevisionSet[];
  finishedVisualCardIds: string[];
  masteredFlashcardIds: string[];
  writtenSubmissions: Record<string, WrittenSubmissionRecord>;
  customChapters: StudyChapter[];
  reminderThresholdDays: number; // Default 10 days per user requirement
  targetOrgFilter: OrganizationId | 'ALL';
}

export interface OrganizationBlueprint {
  id: OrganizationId;
  name: string;
  shortName: string;
  grade: string;
  posts: string[];
  primaryExamTakers: ExamTakerId[];
  preliminaryPattern: {
    totalMarks: number;
    durationMinutes: number;
    negativeMarking: string;
    breakdown: { label: string; marks: number; subject: SubjectId }[];
  };
  writtenPattern: {
    totalMarks: number;
    durationMinutes: number;
    breakdown: { label: string; marks: number; focus: string }[];
  };
  winningStrategy: string[];
}

export interface ExamTakerProfile {
  id: ExamTakerId;
  name: string;
  fullName: string;
  badgeColor: string;
  languageMedium: string;
  typicalNegativeMark: number;
  hallmarks: string[];
  cseFocus: string;
  nonDeptFocus: string;
}
