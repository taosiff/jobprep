import { ExamTakerProfile, OrganizationBlueprint, SubjectId } from '../types';

export const SUBJECT_META: Record<
  SubjectId,
  { label: string; banglaLabel: string; short: string; accent: string; badgeClass: string }
> = {
  cse: {
    label: 'CSE (Technical)',
    banglaLabel: 'কম্পিউটার সায়েন্স ও টেকনিক্যাল',
    short: 'CSE',
    accent: 'teal',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
  },
  gk: {
    label: 'General Knowledge',
    banglaLabel: 'সাধারণ জ্ঞান',
    short: 'GK',
    accent: 'amber',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  english: {
    label: 'English',
    banglaLabel: 'ইংরেজি ভাষা ও সাহিত্য',
    short: 'English',
    accent: 'sky',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  bangla: {
    label: 'Bangla',
    banglaLabel: 'বাংলা ব্যাকরণ ও সাহিত্য',
    short: 'Bangla',
    accent: 'rose',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  math: {
    label: 'Math & Analytical',
    banglaLabel: 'গণিত ও মানসিক দক্ষতা',
    short: 'Math',
    accent: 'violet',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
  },
};

export const EXAM_TAKERS: Record<string, ExamTakerProfile> = {
  BUET: {
    id: 'BUET',
    name: 'BUET',
    fullName: 'Bangladesh University of Engineering and Technology',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
    languageMedium: 'English (Technical & Math), Bangla section in Bangla',
    typicalNegativeMark: 0,
    hallmarks: [
      'Short, high-precision written problems (4 to 5 marks per question) with strict space boxes',
      'Heavy focus on SQL queries, code output tracing, subnetting, OS scheduling & DSA complexity',
      'Fast calculation speed required: often 100 marks in 60–90 minutes',
      'Many BUET departmental written/MCQ tests have 0 negative marking (check admit card instructions)',
    ],
    cseFocus:
      'SQL Joins/Group By, C/C++ pointers & OOP outputs, IPv4 CIDR subnetting, Deadlock/Banker’s algorithm, Tree/Graph traversals, Digital Logic & Microprocessors.',
    nonDeptFocus:
      'Engineering-grade quantitative math, crisp Bangla/English rapid MCQs, recent BD infrastructure & power/energy GK.',
  },
  IBA: {
    id: 'IBA',
    name: 'IBA (DU)',
    fullName: 'Institute of Business Administration, University of Dhaka',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    languageMedium: 'Strictly English (except Bangla grammar/translation items)',
    typicalNegativeMark: 0.25,
    hallmarks: [
      'GRE/GMAT-inspired Analytical Puzzles, Critical Reasoning, and Data Sufficiency',
      'High-trap English Sentence Correction, Vocabulary in context, and Reading Comprehension',
      'Strict negative marking (-0.25 per wrong MCQ) and sectional/overall time pressure',
      'Written features Focus Writing, Business/Formal Report, and crisp Thematic Essays',
    ],
    cseFocus:
      'Conceptual IT architecture, DBMS logic, cybersecurity & fintech fundamentals, algorithmic reasoning.',
    nonDeptFocus:
      'Word problems (mixture, work-rate, probability, geometry), analytical seating/ordering puzzles, Barron’s/GRE vocabulary.',
  },
  BIBM: {
    id: 'BIBM',
    name: 'BIBM',
    fullName: 'Bangladesh Institute of Bank Management',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    languageMedium: 'Bilingual (Bangla & English side-by-side for Math/GK)',
    typicalNegativeMark: 0.25,
    hallmarks: [
      'Balanced, high-yield syllabus covering core Banking, Economic Survey, and Monetary Policy GK',
      '200-Mark descriptive written exam testing endurance: Focus Writing (Bangla + English), Comprehension, Math, Translation',
      'For Assistant Programmer / IT Officer: 75% core CSE in prelims/written technical segments',
    ],
    cseFocus:
      'OOP (Java/C++), RDBMS & SQL writing, Computer Networks & Cryptography, OS, SDLC/Agile, Web & Cloud security.',
    nonDeptFocus:
      'Bangla Vyākaraṇa (Shondhi, Shomash, Banān), Economic Indicators, Central Bank circulars, 5-step written Math.',
  },
  BPSC: {
    id: 'BPSC',
    name: 'BPSC',
    fullName: 'Bangladesh Public Service Commission (9th Grade Non-Cadre & BCS)',
    badgeColor: 'bg-amber-50 text-amber-800 border-amber-200',
    languageMedium: 'Bangla & English',
    typicalNegativeMark: 0.5,
    hallmarks: [
      'Strict -0.50 negative marking per wrong MCQ — accuracy beats blind guessing!',
      'Deep coverage of Bangla Literature eras, Liberation War (1947–1971), and Constitution of Bangladesh',
      '200-Mark Written split into General (120) + Departmental CSE (80) for Assistant Programmer / Maintenance Engineer',
    ],
    cseFocus:
      'Structured C/C++ coding, DBMS ER diagrams & SQL, OSI/TCP-IP layers, Operating Systems, Data Structures, Microprocessors.',
    nonDeptFocus:
      'Articles of BD Constitution, 1971 Sector Commanders, Classical & Modern Bangla Literature, English Literature & Grammar.',
  },
};

export const ORGANIZATION_BLUEPRINTS: OrganizationBlueprint[] = [
  {
    id: 'bangladesh-bank-it',
    name: 'Bangladesh Bank — Assistant Programmer / AD (ICT)',
    shortName: 'BB AP / AD(ICT)',
    grade: '9th Grade (National Pay Scale)',
    posts: ['Assistant Programmer', 'Assistant Maintenance Engineer', 'AD (ICT)'],
    primaryExamTakers: ['BIBM', 'BUET', 'IBA'],
    preliminaryPattern: {
      totalMarks: 100,
      durationMinutes: 60,
      negativeMarking: '-0.25 per wrong answer',
      breakdown: [
        { label: 'Core CSE / ICT Technical', marks: 75, subject: 'cse' },
        { label: 'Quantitative Math & Analytical', marks: 15, subject: 'math' },
        { label: 'General Knowledge & English', marks: 10, subject: 'gk' },
      ],
    },
    writtenPattern: {
      totalMarks: 200,
      durationMinutes: 120,
      breakdown: [
        { label: 'Core CSE Problem Solving (Code, SQL, Networks, DSA, OS)', marks: 140, focus: 'Raw C++/Java code, complex SQL, subnetting, algorithm dry-runs' },
        { label: 'Analytical Math & Aptitude', marks: 30, focus: 'Word problems & discrete logic' },
        { label: 'Focus Writing / Technical English Comprehension', marks: 30, focus: 'Digital banking, cybersecurity, AI in finance' },
      ],
    },
    winningStrategy: [
      'Master handwriting bug-free C/C++/Java and multi-join SQL queries on paper without IDE autocomplete.',
      'Target 60+ out of 75 in the CSE MCQ block so non-departmental variance never disqualifies you.',
      'Revise cryptography (RSA, AES, Digital Signatures, TLS) and banking cybersecurity frameworks.',
    ],
  },
  {
    id: 'bangladesh-bank-ad',
    name: 'Bangladesh Bank — Assistant Director (General)',
    shortName: 'BB AD (Gen)',
    grade: '9th Grade',
    posts: ['Assistant Director (General)', 'Combined Bank Senior Officer'],
    primaryExamTakers: ['BIBM', 'IBA'],
    preliminaryPattern: {
      totalMarks: 100,
      durationMinutes: 60,
      negativeMarking: '-0.25 per wrong answer',
      breakdown: [
        { label: 'Bangla Literature & Grammar', marks: 25, subject: 'bangla' },
        { label: 'English Language & Vocabulary', marks: 25, subject: 'english' },
        { label: 'Mathematics & Mental Ability', marks: 20, subject: 'math' },
        { label: 'General Knowledge (BD & International)', marks: 20, subject: 'gk' },
        { label: 'Computer & ICT', marks: 10, subject: 'cse' },
      ],
    },
    writtenPattern: {
      totalMarks: 200,
      durationMinutes: 120,
      breakdown: [
        { label: 'Focus Writing in English & Bangla (35 + 35)', marks: 70, focus: 'Data-backed essays on macroeconomics, inflation, climate finance, remittances' },
        { label: 'Written Mathematics (5–6 problems)', marks: 30, focus: 'Step-by-step arithmetic, algebra & geometry' },
        { label: 'Reading Comprehension + Argumentative Writing', marks: 60, focus: 'Critical synthesis in own words' },
        { label: 'Translation (Bangla ↔ English) & Short GK Notes', marks: 40, focus: 'Editorial-grade translation accuracy' },
      ],
    },
    winningStrategy: [
      'As a CSE graduate, your 10 ICT + 20 Math marks in Prelims should give you a near-30/30 head start.',
      'Keep a data bank of latest Bangladesh Economic Review stats (GDP, Remittance, Reserves, Inflation) for Focus Writing.',
    ],
  },
  {
    id: 'petrobangla-cse',
    name: 'Petrobangla & Gas Companies — Assistant Manager / Engineer (CSE/IT)',
    shortName: 'Petrobangla CSE',
    grade: '9th Grade',
    posts: ['Assistant Engineer (CSE/IT)', 'Assistant Manager (ICT) — Petrobangla, Titas, GTCL, BAPEX'],
    primaryExamTakers: ['BUET', 'IBA'],
    preliminaryPattern: {
      totalMarks: 100,
      durationMinutes: 60,
      negativeMarking: '-0.25 (IBA) or 0 (selected BUET formats)',
      breakdown: [
        { label: 'Core CSE Departmental', marks: 40, subject: 'cse' },
        { label: 'Bangla', marks: 15, subject: 'bangla' },
        { label: 'English', marks: 15, subject: 'english' },
        { label: 'General Knowledge (Energy Sector & BD)', marks: 15, subject: 'gk' },
        { label: 'Mathematics & Analytical', marks: 15, subject: 'math' },
      ],
    },
    writtenPattern: {
      totalMarks: 100,
      durationMinutes: 90,
      breakdown: [
        { label: 'Departmental CSE Short Written (12–15 Questions)', marks: 60, focus: 'BUET-style 4–5 mark boxes: SQL, ER diagram, Subnetting, DSA, OS, Logic Design' },
        { label: 'Non-Departmental (Bangla, English, GK, Math)', marks: 40, focus: 'Concise factual & mathematical questions' },
      ],
    },
    winningStrategy: [
      'Memorize Bangladesh gas fields, LNG terminals, BAPEX discoveries, and Petrobangla subsidiary names—2–3 GK questions always come from Energy sector.',
      'Practice solving 5-mark BUET CSE problems in under 3.5 minutes each.',
    ],
  },
  {
    id: 'nsi-ad',
    name: 'NSI — Assistant Director (Prime Minister’s Office)',
    shortName: 'NSI AD',
    grade: '9th Grade',
    posts: ['Assistant Director (NSI)'],
    primaryExamTakers: ['IBA', 'BPSC'],
    preliminaryPattern: {
      totalMarks: 100,
      durationMinutes: 60,
      negativeMarking: '-0.25 to -0.50 per wrong answer',
      breakdown: [
        { label: 'General Knowledge (BD, Geopolitics & Security)', marks: 30, subject: 'gk' },
        { label: 'Bangla Language & Literature', marks: 20, subject: 'bangla' },
        { label: 'English Language & Grammar', marks: 20, subject: 'english' },
        { label: 'Math & Analytical Intelligence', marks: 20, subject: 'math' },
        { label: 'ICT & Everyday Science', marks: 10, subject: 'cse' },
      ],
    },
    writtenPattern: {
      totalMarks: 200,
      durationMinutes: 180,
      breakdown: [
        { label: 'Bangladesh & Geopolitical Security Affairs', marks: 50, focus: 'Regional geopolitics, Bay of Bengal, Rohingya crisis, cyber defense' },
        { label: 'Bangla Essay, Letter & Translation', marks: 50, focus: 'Formal precision & patriotic historical accuracy' },
        { label: 'English Essay, Precis & Translation', marks: 50, focus: 'Clear diplomatic & analytical prose' },
        { label: 'Mathematical & Logical Reasoning', marks: 50, focus: 'IQ series, arithmetic & analytical deduction' },
      ],
    },
    winningStrategy: [
      'Track regional geopolitics (South Asia, Indo-Pacific, UN missions, border treaties, intelligence agencies of major nations).',
      'Never guess blindly in NSI MCQ screening—high negative marking rewards 75% clean precision.',
    ],
  },
  {
    id: 'power-sector-cse',
    name: 'Power Sector (PGCB, DESCO, DPDC, BPDB, NWPGCL) — AE (CSE)',
    shortName: 'Power Sector AE',
    grade: '9th Grade Equivalent (High Pay Autonomous Scale)',
    posts: ['Assistant Engineer (CSE / ICT)'],
    primaryExamTakers: ['BUET'],
    preliminaryPattern: {
      totalMarks: 100,
      durationMinutes: 90,
      negativeMarking: 'Combined MCQ + Written (BUET 60+40 or 70+30 format)',
      breakdown: [
        { label: 'Departmental CSE (MCQ + Short Written)', marks: 60, subject: 'cse' },
        { label: 'Analytical & Engineering Math', marks: 15, subject: 'math' },
        { label: 'English Proficiency', marks: 10, subject: 'english' },
        { label: 'General Knowledge & Power Grid Facts', marks: 10, subject: 'gk' },
        { label: 'Bangla', marks: 5, subject: 'bangla' },
      ],
    },
    writtenPattern: {
      totalMarks: 100,
      durationMinutes: 90,
      breakdown: [
        { label: 'BUET Departmental Box-Answer Script', marks: 60, focus: '12 questions × 5 marks: DSA, DBMS, Networking, OS, Computer Architecture' },
        { label: 'Non-Departmental MCQ Booklet', marks: 40, focus: 'Power generation capacity, Rooppur/Matarbari facts, English, Bangla, Math' },
      ],
    },
    winningStrategy: [
      'BUET repeats core patterns across PGCB, DESCO, NWPGCL, and Petrobangla: master past 10 years of BUET CSE job questions.',
      'Know Bangladesh power sector stats (installed capacity, grid substations, renewable targets).',
    ],
  },
  {
    id: 'bpsc-9th-it',
    name: 'BPSC 9th Grade Non-Cadre — Assistant Programmer / Maintenance Eng.',
    shortName: 'BPSC 9th IT',
    grade: '9th Grade (Govt Ministries & ICT Division)',
    posts: ['Assistant Programmer', 'Assistant Maintenance Engineer', 'Assistant Network Engineer'],
    primaryExamTakers: ['BPSC'],
    preliminaryPattern: {
      totalMarks: 100,
      durationMinutes: 60,
      negativeMarking: '-0.50 per wrong answer (Strict BPSC Rule)',
      breakdown: [
        { label: 'Core Computer Science & ICT', marks: 30, subject: 'cse' },
        { label: 'Bangla Language & Literature', marks: 20, subject: 'bangla' },
        { label: 'English Language & Literature', marks: 20, subject: 'english' },
        { label: 'General Knowledge (BD & International)', marks: 20, subject: 'gk' },
        { label: 'Mathematical Reasoning', marks: 10, subject: 'math' },
      ],
    },
    writtenPattern: {
      totalMarks: 200,
      durationMinutes: 240,
      breakdown: [
        { label: 'Part B: Technical CSE Written', marks: 80, focus: 'C/C++ programs, SQL & Normalization, OSI/IPv4, OS Deadlock/Paging, DSA' },
        { label: 'Part A: Bangla & English Composition', marks: 80, focus: 'Essay, Official Letter, Comprehension, Translation' },
        { label: 'Part A: Bangladesh & International Affairs', marks: 40, focus: 'Constitution, Liberation War, e-Governance, Smart/Digital BD policies' },
      ],
    },
    winningStrategy: [
      'With -0.50 negative marking in BPSC Prelims, two wrong guesses wipe out a full mark—only mark options where you have eliminated at least 2 distractors.',
      'In BPSC 200-mark written, the 120 non-departmental marks are just as decisive as the 80 CSE marks.',
    ],
  },
];
