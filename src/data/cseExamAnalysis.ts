export interface CseChapterStat {
  chapterId: string;
  order: number;
  title: string;
  shortTitle: string;
  tierGroup:
    | 'Core Big Five Pillars'
    | 'High-Return Secondary Tier'
    | 'Emerging & Track-Specific'
    | 'Core Foundations & Web';
  papers: number; // out of 102
  grade9Papers: number; // out of 88
  coreQs: number;
  grade9Qs: number;
  historicalQs: number;
  supplementaryQs: number;
  totalQs: number;
  markedQs: number;
  printedMarksSum: number;
  markRange: string;
  syllabusFlag?: string;
}

export interface CseQuestionTypeStat {
  label: string;
  count: number;
  papers: number;
  context: string;
}

export interface CseRepeatedFamily {
  rank: number;
  title: string;
  frequency: string;
  details: string;
  chapterId: string;
}

export interface CseYearTrend {
  year: number;
  papers: number;
  totalQs: number;
  topTopics: string;
}

export interface CseExaminerProfile {
  authority: string;
  papers: number;
  totalQs: number;
  style: string;
  topTopics: string;
  strategyTip: string;
  accentClass: string;
}

export interface CseSyllabusFlag {
  id: string;
  title: string;
  badge: string;
  scope: string;
  description: string;
  severity: 'warn' | 'info';
}

export interface CsePredictedQuestion {
  id: number;
  question: string;
  chapterId: string;
  chapterLabel: string;
  questionType: string;
  years: string;
  frequency: string;
  expectedMarks: string;
  priority: 'High' | 'Medium' | 'Low';
  reason: string;
}

export interface CseRoadmapStep {
  step: number;
  tier: 1 | 2 | 3;
  title: string;
  frequency: string;
  details: string;
  chapterId: string;
}

export const CSE_CORPUS_SUMMARY = {
  corePapers: 102,
  grade9Papers: 88,
  coreQuestions: 1320,
  grade9Questions: 1188,
  historicalQuestions: 231,
  supplementaryQuestions: 301,
  totalQuestions: 1852,
  yearSpan: '2019–2026',
  markedQuestions: 215,
  printedMarksSum: 1379,
};

export const CSE_CHAPTER_STATS: CseChapterStat[] = [
  {
    chapterId: 'cse-bank-01-networks',
    order: 1,
    title: 'Computer Networks & Data Communication',
    shortTitle: 'Networks & Data Comm',
    tierGroup: 'Core Big Five Pillars',
    papers: 90,
    grade9Papers: 77,
    coreQs: 221,
    grade9Qs: 192,
    historicalQs: 27,
    supplementaryQs: 42,
    totalQs: 290,
    markedQs: 27,
    printedMarksSum: 163,
    markRange: '3–15',
  },
  {
    chapterId: 'cse-bank-02-programming-oop',
    order: 2,
    title: 'Programming Fundamentals & OOP',
    shortTitle: 'Programming & OOP',
    tierGroup: 'Core Big Five Pillars',
    papers: 76,
    grade9Papers: 68,
    coreQs: 155,
    grade9Qs: 140,
    historicalQs: 34,
    supplementaryQs: 61,
    totalQs: 250,
    markedQs: 22,
    printedMarksSum: 128,
    markRange: '2–10',
  },
  {
    chapterId: 'cse-bank-03-dsa',
    order: 3,
    title: 'Data Structures & Algorithms',
    shortTitle: 'DSA',
    tierGroup: 'Core Big Five Pillars',
    papers: 60,
    grade9Papers: 52,
    coreQs: 148,
    grade9Qs: 134,
    historicalQs: 25,
    supplementaryQs: 38,
    totalQs: 211,
    markedQs: 33,
    printedMarksSum: 163,
    markRange: '3–10',
  },
  {
    chapterId: 'cse-bank-04-dbms-sql',
    order: 4,
    title: 'Database Management Systems & SQL',
    shortTitle: 'DBMS & SQL',
    tierGroup: 'Core Big Five Pillars',
    papers: 78,
    grade9Papers: 72,
    coreQs: 138,
    grade9Qs: 131,
    historicalQs: 18,
    supplementaryQs: 42,
    totalQs: 198,
    markedQs: 17,
    printedMarksSum: 113,
    markRange: '4–15',
  },
  {
    chapterId: 'cse-bank-05-os-linux',
    order: 5,
    title: 'Operating Systems & Linux',
    shortTitle: 'OS & Linux',
    tierGroup: 'Core Big Five Pillars',
    papers: 59,
    grade9Papers: 52,
    coreQs: 99,
    grade9Qs: 90,
    historicalQs: 15,
    supplementaryQs: 25,
    totalQs: 139,
    markedQs: 22,
    printedMarksSum: 142,
    markRange: '2–15',
  },
  {
    chapterId: 'cse-bank-06-dld-numbers',
    order: 6,
    title: 'Digital Logic Design & Number Systems',
    shortTitle: 'DLD & Numbers',
    tierGroup: 'High-Return Secondary Tier',
    papers: 50,
    grade9Papers: 43,
    coreQs: 89,
    grade9Qs: 75,
    historicalQs: 12,
    supplementaryQs: 11,
    totalQs: 112,
    markedQs: 24,
    printedMarksSum: 124,
    markRange: '4–10',
  },
  {
    chapterId: 'cse-bank-07-cybersecurity',
    order: 7,
    title: 'Cyber Security & Cryptography',
    shortTitle: 'Cyber Security',
    tierGroup: 'High-Return Secondary Tier',
    papers: 50,
    grade9Papers: 48,
    coreQs: 86,
    grade9Qs: 82,
    historicalQs: 6,
    supplementaryQs: 17,
    totalQs: 109,
    markedQs: 12,
    printedMarksSum: 91,
    markRange: '2–15',
  },
  {
    chapterId: 'cse-bank-08-architecture',
    order: 8,
    title: 'Computer Architecture & Microprocessor',
    shortTitle: 'Architecture & 8086',
    tierGroup: 'High-Return Secondary Tier',
    papers: 48,
    grade9Papers: 42,
    coreQs: 79,
    grade9Qs: 69,
    historicalQs: 19,
    supplementaryQs: 16,
    totalQs: 114,
    markedQs: 18,
    printedMarksSum: 109,
    markRange: '2–15',
  },
  {
    chapterId: 'cse-bank-09-software-eng',
    order: 9,
    title: 'Software Engineering, UML & SQA',
    shortTitle: 'Software Eng & SQA',
    tierGroup: 'High-Return Secondary Tier',
    papers: 46,
    grade9Papers: 42,
    coreQs: 64,
    grade9Qs: 60,
    historicalQs: 5,
    supplementaryQs: 17,
    totalQs: 86,
    markedQs: 11,
    printedMarksSum: 74,
    markRange: '4–10',
  },
  {
    chapterId: 'cse-bank-10-ai-ml-emerging',
    order: 10,
    title: 'AI, Machine Learning & Emerging Tech',
    shortTitle: 'AI / ML & Cloud',
    tierGroup: 'Emerging & Track-Specific',
    papers: 29,
    grade9Papers: 29,
    coreQs: 60,
    grade9Qs: 60,
    historicalQs: 3,
    supplementaryQs: 13,
    totalQs: 76,
    markedQs: 18,
    printedMarksSum: 127,
    markRange: '5–10',
    syllabusFlag: 'Emerging Beyond Legacy Circulars',
  },
  {
    chapterId: 'cse-bank-11-electronics-telecom',
    order: 11,
    title: 'Electronics, Circuits & Telecom',
    shortTitle: 'Electronics & Telecom',
    tierGroup: 'Emerging & Track-Specific',
    papers: 34,
    grade9Papers: 30,
    coreQs: 97,
    grade9Qs: 76,
    historicalQs: 12,
    supplementaryQs: 4,
    totalQs: 113,
    markedQs: 6,
    printedMarksSum: 42,
    markRange: '1–10',
    syllabusFlag: 'Org-Specific EEE/Telecom Crossover',
  },
  {
    chapterId: 'cse-bank-12-discrete-automata',
    order: 12,
    title: 'Discrete Math, Automata & Compiler',
    shortTitle: 'Discrete & Automata',
    tierGroup: 'Emerging & Track-Specific',
    papers: 19,
    grade9Papers: 18,
    coreQs: 32,
    grade9Qs: 31,
    historicalQs: 3,
    supplementaryQs: 3,
    totalQs: 38,
    markedQs: 10,
    printedMarksSum: 53,
    markRange: '3–10',
    syllabusFlag: 'Primarily BUET & BCS CS-971',
  },
  {
    chapterId: 'cse-bank-13-fundamentals',
    order: 13,
    title: 'Computer Fundamentals & Hardware',
    shortTitle: 'Fundamentals & HW',
    tierGroup: 'Core Foundations & Web',
    papers: 21,
    grade9Papers: 18,
    coreQs: 29,
    grade9Qs: 25,
    historicalQs: 38,
    supplementaryQs: 7,
    totalQs: 74,
    markedQs: 3,
    printedMarksSum: 35,
    markRange: '10–15',
  },
  {
    chapterId: 'cse-bank-14-web-tech',
    order: 14,
    title: 'Web Technologies',
    shortTitle: 'Web Technologies',
    tierGroup: 'Core Foundations & Web',
    papers: 17,
    grade9Papers: 17,
    coreQs: 23,
    grade9Qs: 23,
    historicalQs: 14,
    supplementaryQs: 5,
    totalQs: 42,
    markedQs: 2,
    printedMarksSum: 20,
    markRange: '10',
  },
];

export const CSE_QUESTION_TYPES: CseQuestionTypeStat[] = [
  { label: 'Short Conceptual / Theory', count: 435, papers: 87, context: 'Definitions, protocols, mechanisms, short notes' },
  { label: 'Problem Solving / Math', count: 209, papers: 68, context: 'Subnetting/CIDR, K-Map, base conversion, scheduling, cache' },
  { label: 'Comparison / Difference', count: 179, papers: 64, context: 'TCP vs UDP, Process vs Thread, RISC vs CISC, AES vs RSA' },
  { label: 'MCQ', count: 171, papers: 17, context: 'Prelim & blended tests (BB AD 2025, DoICT, BPSC)' },
  { label: 'Coding / Output Trace', count: 131, papers: 70, context: 'Pen-and-paper C/C++/Java/Python code & dry-run trace' },
  { label: 'Diagram / Design', count: 99, papers: 58, context: 'ER/EER diagrams, BST/Heap, logic circuits, 8086, UML' },
  { label: 'SQL / DB Design', count: 75, papers: 57, context: 'Multi-table JOINs, GROUP BY/HAVING, Nth highest salary' },
  { label: 'Linux / Command', count: 21, papers: 16, context: 'chmod, grep, wc, ls, hidden files, user/group admin' },
];

export const CSE_REPEATED_FAMILIES: CseRepeatedFamily[] = [
  {
    rank: 1,
    title: 'SQL Aggregation, JOIN & Subqueries',
    frequency: '57/102 papers',
    details: '2nd/Nth highest salary, employees above dept avg, self-joins, GROUP BY/HAVING',
    chapterId: 'cse-bank-04-dbms-sql',
  },
  {
    rank: 2,
    title: 'IPv4 CIDR / VLSM Subnetting',
    frequency: '46/102 papers',
    details: 'Subnet mask, Network ID, Broadcast, usable host range, multi-dept VLSM splits',
    chapterId: 'cse-bank-01-networks',
  },
  {
    rank: 3,
    title: 'Hand-Written Coding & Output Tracing',
    frequency: '54 coding • 29 trace',
    details: 'if-else fall-through traps, pointers, recursive Fibonacci, tax slabs, subarray/equilibrium',
    chapterId: 'cse-bank-02-programming-oop',
  },
  {
    rank: 4,
    title: 'OSI 7-Layer vs TCP/IP & Protocol Mapping',
    frequency: '38/102 papers',
    details: 'Mapping CSMA, OSPF, TCP, RIP, UDP, HTTP, DNS, ARP, Hub/Switch/Router to layers',
    chapterId: 'cse-bank-01-networks',
  },
  {
    rank: 5,
    title: 'TCP vs UDP & 3-Way Handshake',
    frequency: '52/102 protocol papers',
    details: 'Reliability, flow/congestion control, SYN/SYN-ACK/ACK, real-time use cases',
    chapterId: 'cse-bank-01-networks',
  },
  {
    rank: 6,
    title: 'BST Insert/Delete/Traversals & Max/Min Heap',
    frequency: '28/102 papers',
    details: 'BST build, inorder/preorder/postorder, deletion cases, heapify & extract-root',
    chapterId: 'cse-bank-03-dsa',
  },
  {
    rank: 7,
    title: "Deadlock Conditions & Banker's Algorithm",
    frequency: '18/102 papers',
    details: '4 Coffman conditions, Need matrix calculation, safe sequence detection',
    chapterId: 'cse-bank-05-os-linux',
  },
  {
    rank: 8,
    title: 'Cyber Attacks & Cryptography',
    frequency: '31 attacks • 17 crypto',
    details: 'SQLi, XSS/CSP, DDoS, MitM, Firewall vs IDS/IPS, AES vs RSA, Digital Signature, TLS',
    chapterId: 'cse-bank-07-cybersecurity',
  },
  {
    rank: 9,
    title: "K-Map, Universal Gates & 2's Complement",
    frequency: '37 DLD • 20 numbers',
    details: 'NAND/NOR realizations, SOP/POS K-Map, base conversions, signed arithmetic',
    chapterId: 'cse-bank-06-dld-numbers',
  },
  {
    rank: 10,
    title: 'Linux File & Directory Commands',
    frequency: '20/102 papers',
    details: 'wc -l, grep, find, ls -la, chmod/chown, top, df, free, user permissions',
    chapterId: 'cse-bank-05-os-linux',
  },
];

export const CSE_YEAR_TRENDS: CseYearTrend[] = [
  { year: 2019, papers: 8, totalQs: 100, topTopics: 'Electronics (21), Networks (14), Prog (10), DSA (10)' },
  { year: 2020, papers: 10, totalQs: 92, topTopics: 'DSA (18), Networks (16), DBMS (12), DLD (10)' },
  { year: 2021, papers: 15, totalQs: 167, topTopics: 'Networks (33), Electronics (25), Prog (19), OS (18), DBMS (18)' },
  { year: 2022, papers: 13, totalQs: 146, topTopics: 'Networks (36), Prog (24), DBMS (22), DSA (17)' },
  { year: 2023, papers: 13, totalQs: 186, topTopics: 'Networks (39), DSA (25), Prog (20), Cyber (19), DBMS (16)' },
  { year: 2024, papers: 18, totalQs: 298, topTopics: 'DBMS (37), Networks (36), DSA (34), Prog (33), DLD (29)' },
  { year: 2025, papers: 17, totalQs: 240, topTopics: 'Prog (35), Networks (30), OS (26), DSA (24), Electronics (23)' },
  { year: 2026, papers: 8, totalQs: 91, topTopics: 'Networks (17), OS (10), Cyber (10), AI/ML (8), DBMS (7)' },
];

export const CSE_TREND_TAKEAWAYS: string[] = [
  '2023–2026 shifted strongly from textbook definitions to applied problem-solving: multi-join SQL on real schemas, C/C++ pointer/control-flow traps, VLSM tables, XSS/CSP, and DRP.',
  'Cyber Security surged from 3–10 Qs/yr (2020–22) to 14–19 Qs/yr (2023–25); SE/SQA jumped from 1–4 to 13–18 Qs/yr; AI/ML/Cloud jumped from 1–2 to 13–22 Qs/yr.',
  '2025 BUET-administered exams (BUET AP, AHE ICT Cell, IFIC MTO) introduced hands-on practical HTML/CSS/SQL/Linux tasks alongside written questions.',
];

export const CSE_EXAMINER_PROFILES: CseExaminerProfile[] = [
  {
    authority: 'BUET',
    papers: 25,
    totalQs: 280,
    style: 'Compressed 60-minute clock; crisp, high-precision applied problems & tracing.',
    topTopics: 'Networks (49), DSA (34), OS & Linux (34), Prog/Trace (33), DBMS/SQL (32), SE/SQA (19)',
    strategyTip: 'Drill fast CIDR math, C output tracing, multi-join SQL, and Linux commands without fluff.',
    accentClass: 'border-teal-200 bg-teal-50/40',
  },
  {
    authority: 'BIBM / BSCS / CTI (Bank)',
    papers: 37,
    totalQs: 481,
    style: '200-mark post-specialized written exams tailored to AP, AME/AHE, ADA, or ANE roles.',
    topTopics: 'Networks (96), DBMS & SQL (62), Prog/OOP (53), DSA (48), Cyber Security (46), OS (38)',
    strategyTip: 'Match prep to post: AP→DSA/SQL/SDLC, ADA→Norm/ACID/Index, ANE→Subnet/VLAN/Firewall, AME→HW/8086/OS.',
    accentClass: 'border-indigo-200 bg-indigo-50/40',
  },
  {
    authority: 'BPSC / BCS (CS-971)',
    papers: 8,
    totalQs: 228,
    style: 'Formal academic university-style written papers with structured 4–10 mark sub-parts.',
    topTopics: 'DSA (31), DLD (28), Arch & 8086 (27), Prog/OOP (24), AI/ML/Cloud (20), Networks (18)',
    strategyTip: 'Include neat labeled diagrams, formal definitions, comparisons, and step-by-step derivations.',
    accentClass: 'border-amber-200 bg-amber-50/40',
  },
  {
    authority: 'DU (BB AD / AP)',
    papers: 2,
    totalQs: 44,
    style: 'Blended rapid-fire technical MCQ + analytical written items.',
    topTopics: "C++ tracing, DSA Big-O, SQL/ACID, 2's complement, Cyber Security, basic Electronics",
    strategyTip: 'Master latency math, mail/DNS flows, C++ pointers, and fast binary arithmetic.',
    accentClass: 'border-violet-200 bg-violet-50/40',
  },
  {
    authority: 'MIST / DUET / KUET',
    papers: 8,
    totalQs: 78,
    style: 'Balanced CSE fundamentals; DUET leans Web (HTML/CSS/MVC), KUET likes 5-mark clear theory.',
    topTopics: 'VLSM, TCP/IP, HTML/CSS/MVC, OOP, basic DSA, DBMS & OS fundamentals',
    strategyTip: 'Write concise, well-organized answers with one diagram and one concrete example per question.',
    accentClass: 'border-slate-200 bg-slate-50/70',
  },
];

export const CSE_SYLLABUS_FLAGS: CseSyllabusFlag[] = [
  {
    id: 'flag-1',
    title: 'Electronics, Circuits & Telecom Crossover',
    badge: 'FLAG 1 • Org-Specific',
    scope: '34/102 papers • 97 Qs',
    description: 'Thevenin, Op-Amp, Zener/Rectifier, Transformer, AM/FM/PCM, LTE/5G, optical fiber, IIG/IGW. Heavy in Power/Gas, Telecom (BTCL/BTRC/BSCPLC), BOF & DU BB-AD; rare in pure BPSC AP/BIBM software tracks.',
    severity: 'warn',
  },
  {
    id: 'flag-2',
    title: '8086 Microprocessor & Microcontroller',
    badge: 'FLAG 2 • Hardware Track',
    scope: '20/102 papers • 32 Qs',
    description: 'Heavy in BCS, Bank AME/AHE, and Power AE (BGDCL). Lower priority if targeting pure software Assistant Programmer roles.',
    severity: 'warn',
  },
  {
    id: 'flag-3',
    title: 'Compiler Design & Formal Automata',
    badge: 'FLAG 3 • BUET / BCS',
    scope: '13/102 papers • 16 Qs',
    description: 'Appears mainly in BUET (BPDB, TGTDCL) and BCS CS-971 papers; usually outside general Bank/ICT circulars.',
    severity: 'info',
  },
  {
    id: 'flag-4',
    title: 'AI/ML, Cloud, Edge, Blockchain & IR 4.0',
    badge: 'FLAG 4 • Emerging Tech',
    scope: '27/102 papers • 45 Qs',
    description: 'Often missing from older official circulars yet tested aggressively across 2023–2026 Bank, BCS, Petrobangla & BSCPLC exams.',
    severity: 'info',
  },
  {
    id: 'flag-5',
    title: 'Excluded Non-BD / Non-Job Papers',
    badge: 'FLAG 5 • Clean Corpus',
    scope: '4 GATE + 1 MSc excluded',
    description: '4 Indian GATE CS entries and 1 BUET MSc Admission test were excluded from Bangladesh government job frequency statistics.',
    severity: 'info',
  },
];

export const CSE_PREDICTED_QUESTIONS: CsePredictedQuestion[] = [
  { id: 1, question: 'Write SQL queries (JOIN, GROUP BY, HAVING, Subqueries, Nth highest / dept avg salary, DDL/DML)', chapterId: 'cse-bank-04-dbms-sql', chapterLabel: 'DBMS & SQL', questionType: 'SQL / DB Design', years: '2019–2026 (8 yrs)', frequency: '57/102 (9th: 53/88)', expectedMarks: '4–15', priority: 'High', reason: 'Core DB skill tested across almost every BUET, BIBM/Bank, and BPSC exam every year.' },
  { id: 2, question: 'Write C/C++/Java/Python program (array/string ops, prime, palindrome, Fibonacci, tax slab, equilibrium/subarray)', chapterId: 'cse-bank-02-programming-oop', chapterLabel: 'Programming & OOP', questionType: 'Coding / Output Trace', years: '2019–2026 (8 yrs)', frequency: '54/102 (9th: 50/88)', expectedMarks: '2–10', priority: 'High', reason: 'Hand-written coding is a staple across BUET, Bank, DUET, MIST, and BCS every year.' },
  { id: 3, question: 'Explain Transport & App Protocols: TCP vs UDP, 3-Way Handshake, DNS, DHCP, NAT, HTTP/HTTPS, OSPF/BGP/RIP', chapterId: 'cse-bank-01-networks', chapterLabel: 'Networks', questionType: 'Comparison / Theory', years: '2019–2026 (8 yrs)', frequency: '52/102 (9th: 46/88)', expectedMarks: '3–15', priority: 'High', reason: 'Highest-frequency networking theory cluster; recurs every single year.' },
  { id: 4, question: 'Calculate IPv4/IPv6 Subnetting, CIDR/VLSM (Subnet Mask, Network ID, Broadcast, Usable Hosts, Allocation)', chapterId: 'cse-bank-01-networks', chapterLabel: 'Networks', questionType: 'Problem Solving / Math', years: '2019–2026 (8 yrs)', frequency: '46/102 (9th: 43/88)', expectedMarks: '4–15', priority: 'High', reason: 'Single most repeated numerical networking problem across all recruiting bodies.' },
  { id: 5, question: 'Explain/compare OSI 7-Layer & TCP/IP models; map protocols & devices (Hub, Switch, Router, Gateway)', chapterId: 'cse-bank-01-networks', chapterLabel: 'Networks', questionType: 'Theory / Comparison', years: '2019–2026 (8 yrs)', frequency: '38/102 (9th: 32/88)', expectedMarks: '3–15', priority: 'High', reason: 'Foundational architecture question appearing continuously across 2019–2026.' },
  { id: 6, question: 'Simplify Boolean expressions (K-Map / algebra) & design circuits using NAND/NOR, Adder, MUX, Flip-Flops', chapterId: 'cse-bank-06-dld-numbers', chapterLabel: 'DLD & Numbers', questionType: 'Problem / Diagram', years: '2019–2026 (8 yrs)', frequency: '37/102 (9th: 30/88)', expectedMarks: '4–7', priority: 'High', reason: 'Heavily favored by BPSC/BCS, BUET power/gas, KUET, and MIST papers.' },
  { id: 7, question: 'Analyze Sorting, Searching, Hashing (Chaining / Linear Probing) & Time/Space Complexity (Big-O / Recurrence)', chapterId: 'cse-bank-03-dsa', chapterLabel: 'DSA', questionType: 'Problem / Theory', years: '2019–2026 (8 yrs)', frequency: '35/102 (9th: 31/88)', expectedMarks: '3–10', priority: 'High', reason: 'Consistent across Bank, BUET, and BCS; hash insertion and Big-O recur frequently.' },
  { id: 8, question: 'Solve EEE / Electronics & Telecom Crossover (Thevenin, Op-Amp, Diode, Transformer, Modulation, LTE/5G, IIG/IGW) [FLAG]', chapterId: 'cse-bank-11-electronics-telecom', chapterLabel: 'Electronics & Telecom', questionType: 'Problem / Theory', years: '2019–2026 (8 yrs)', frequency: '34/102 (9th: 30/88)', expectedMarks: '1–10', priority: 'Medium', reason: 'High count driven specifically by Power/Gas, Telecom, BOF & DU BB-AD; org-specific.' },
  { id: 9, question: 'Identify & mitigate Cyber Attacks (SQLi, XSS, DDoS, MitM, Phishing, Malware) & Defenses (Firewall, IDS/IPS, VPN, 2FA, DRP)', chapterId: 'cse-bank-07-cybersecurity', chapterLabel: 'Cyber Security', questionType: 'Short Theory', years: '2019–2026 (8 yrs)', frequency: '31/102 (9th: 29/88)', expectedMarks: '2–8', priority: 'High', reason: 'Sharp upward trend in 2023–2026 across Bank and BUET enterprise security exams.' },
  { id: 10, question: 'Trace output / debug C, C++, or Java snippet (loops, pointers, recursion, static/scope, if-else traps)', chapterId: 'cse-bank-02-programming-oop', chapterLabel: 'Programming & OOP', questionType: 'Coding / Output Trace', years: '2019–2025 (7 yrs)', frequency: '29/102 (9th: 27/88)', expectedMarks: '5', priority: 'High', reason: 'Signature BUET and DU style testing precision in pointer arithmetic and control flow.' },
  { id: 11, question: 'Perform BST / Binary Tree operations (Insert, Delete, Traversals, Array Rep.) & Max/Min Heap / Priority Queue', chapterId: 'cse-bank-03-dsa', chapterLabel: 'DSA', questionType: 'Problem / Diagram', years: '2019–2026 (8 yrs)', frequency: '28/102 (9th: 27/88)', expectedMarks: '3–5', priority: 'High', reason: 'Repeated directly in BUET (PGCB, BGDCL, BPDB), Bank, and BCS written papers.' },
  { id: 12, question: 'Explain AI/ML (Supervised/Unsupervised, Overfitting) & Emerging Tech (Cloud, Edge, Big Data, Blockchain, IR 4.0) [FLAG]', chapterId: 'cse-bank-10-ai-ml-emerging', chapterLabel: 'AI / ML & Cloud', questionType: 'Theory / Comparison', years: '2019–2026 (8 yrs)', frequency: '27/102 (9th: 27/88)', expectedMarks: '5–10', priority: 'Medium', reason: 'Strong 2023–2026 surge (BCS 45–47th, Bank, BSCPLC, Petrobangla).' },
  { id: 13, question: 'Solve Data Link & Transmission problems: CRC/Parity, CSMA/CD, Switching, VLAN, Optical Fiber, RTT/Delay', chapterId: 'cse-bank-01-networks', chapterLabel: 'Networks', questionType: 'Problem / Comparison', years: '2019–2026 (8 yrs)', frequency: '26/102 (9th: 25/88)', expectedMarks: '4–7', priority: 'High', reason: 'Appears regularly in Telecom (BTCL, BSCPLC), Bank Network roles & BUET.' },
  { id: 14, question: 'Explain Computer Architecture: Cache Memory (Mapping, Hit Ratio/AMAT), Pipelining, RISC vs CISC, DMA & Interrupts', chapterId: 'cse-bank-08-architecture', chapterLabel: 'Architecture & 8086', questionType: 'Problem / Comparison', years: '2019–2026 (8 yrs)', frequency: '23/102 (9th: 22/88)', expectedMarks: '2–6', priority: 'Medium', reason: 'Core staple in BCS (45–47th), BSCS AME/AE (2026), and BUET papers.' },
  { id: 15, question: 'Explain OOP Pillars, Overloading vs Overriding, Constructor, Abstract Class vs Interface', chapterId: 'cse-bank-02-programming-oop', chapterLabel: 'Programming & OOP', questionType: 'Theory / Comparison', years: '2019–2026 (8 yrs)', frequency: '23/102 (9th: 21/88)', expectedMarks: '5–10', priority: 'Medium', reason: 'Classic written theory & comparison block appearing steadily across all 8 years.' },
  { id: 16, question: 'Apply Linear DS: Stack vs Queue, Array vs Linked List, Infix-to-Postfix/Prefix conversion & evaluation', chapterId: 'cse-bank-03-dsa', chapterLabel: 'DSA', questionType: 'Problem / Comparison', years: '2019–2026 (8 yrs)', frequency: '22/102 (9th: 19/88)', expectedMarks: '3–5', priority: 'Medium', reason: 'Recurring foundational DSA questions across BPSC, Bank, WZPDCL, and BUET.' },
  { id: 17, question: 'Solve Graph Algorithms: BFS, DFS, Dijkstra Shortest Path, Kruskal/Prim MST, Topological Sort', chapterId: 'cse-bank-03-dsa', chapterLabel: 'DSA', questionType: 'Problem / Diagram', years: '2019, 2021–2025', frequency: '22/102 (9th: 21/88)', expectedMarks: '4–8', priority: 'Medium', reason: 'High-mark written trace problems in BUET, Bank, and BCS exams.' },
  { id: 18, question: 'Explain 8086 Microprocessor Architecture (BIU/EU, Registers, Flags, Addressing Modes) & vs Microcontroller [FLAG]', chapterId: 'cse-bank-08-architecture', chapterLabel: 'Architecture & 8086', questionType: 'Diagram / Theory', years: '2019–2026 (8 yrs)', frequency: '20/102 (9th: 15/88)', expectedMarks: '4–10', priority: 'Medium', reason: 'Tested in BCS, Power/Gas (BGDCL), and Bank AME/AHE hardware tracks.' },
  { id: 19, question: 'Write Linux / UNIX Commands (ls, chmod, chown, grep, wc, mkdir) & Kernel/Shell/Booting/Virtualization', chapterId: 'cse-bank-05-os-linux', chapterLabel: 'OS & Linux', questionType: 'Linux / Theory', years: '2019–2026 (8 yrs)', frequency: '20/102 (9th: 18/88)', expectedMarks: '2–10', priority: 'Medium', reason: 'Growing practical emphasis in 2023–2026 BUET and Bank SysAdmin exams.' },
  { id: 20, question: "Convert Number Systems (Binary, Octal, Hex, Dec), 1's/2's Complement, BCD/Gray Code & Binary Arithmetic", chapterId: 'cse-bank-06-dld-numbers', chapterLabel: 'DLD & Numbers', questionType: 'Problem Solving / Math', years: '2019–2025 (7 yrs)', frequency: '20/102 (9th: 17/88)', expectedMarks: '4–7', priority: 'Medium', reason: 'Fast, repeatable calculation questions in Bank MCQ/Written, NWPGCL, and BPSC.' },
  { id: 21, question: 'Compare Software Testing & SQA methods (Black vs White-Box, Unit/Integration/Alpha/Beta, Test Cases, V&V)', chapterId: 'cse-bank-09-software-eng', chapterLabel: 'Software Eng & SQA', questionType: 'Comparison / Theory', years: '2019–21, 2023–26', frequency: '18/102 (9th: 17/88)', expectedMarks: '5–10', priority: 'Medium', reason: 'Consistently tested in Bank IT/SQA and BPSC papers.' },
  { id: 22, question: "Explain Deadlock (4 Conditions, Banker's Algorithm) & Synchronization (Semaphore, Mutex, Race Condition)", chapterId: 'cse-bank-05-os-linux', chapterLabel: 'OS & Linux', questionType: 'Problem / Theory', years: '2019, 2021, 2023–26', frequency: '18/102 (9th: 15/88)', expectedMarks: '2–15', priority: 'Medium', reason: "Classic OS exam question; Coffman conditions & Banker's safe sequence recur often." },
  { id: 23, question: 'Build/explain Web Tech: HTML Tables/Forms, CSS, JS Validation, PHP, MVC, GET vs POST, REST API', chapterId: 'cse-bank-14-web-tech', chapterLabel: 'Web Technologies', questionType: 'Coding / Theory', years: '2019–2026 (8 yrs)', frequency: '17/102 (9th: 17/88)', expectedMarks: '10', priority: 'Medium', reason: 'Steady in DUET AP, BUET practicals (2025), and Bank/Power web-dev roles.' },
  { id: 24, question: 'Explain Cryptography: Symmetric vs Asymmetric (AES/DES vs RSA), Digital Signature, PKI, SSL/TLS & Hashing', chapterId: 'cse-bank-07-cybersecurity', chapterLabel: 'Cyber Security', questionType: 'Comparison / Theory', years: '2019–2026 (8 yrs)', frequency: '17/102 (9th: 17/88)', expectedMarks: '5–10', priority: 'Medium', reason: 'Core security theory across Bank (BIBM/BSCS/DU), BUET, and BCS.' },
  { id: 25, question: 'Explain SDLC Models (Waterfall vs Agile/Scrum, Incremental), SRS, Design Patterns & Maintenance', chapterId: 'cse-bank-09-software-eng', chapterLabel: 'Software Eng & SQA', questionType: 'Theory / Comparison', years: '2021–2026 (6 yrs)', frequency: '17/102 (9th: 15/88)', expectedMarks: '4–10', priority: 'Medium', reason: 'Frequent short-note and scenario-selection questions across recent exams.' },
  { id: 26, question: 'Explain DBMS Transactions, ACID, Concurrency Control (2PL), B/B+ Tree Indexing & Data Warehouse/NoSQL', chapterId: 'cse-bank-04-dbms-sql', chapterLabel: 'DBMS & SQL', questionType: 'Theory / Comparison', years: '2020–2026 (7 yrs)', frequency: '16/102 (9th: 16/88)', expectedMarks: '10–15', priority: 'Medium', reason: 'High-mark descriptive questions in Bank DBA/IT and BCS exams.' },
  { id: 27, question: 'Design ER / EER Diagram from business scenario (Bank, Hospital, HR, Library) & map to Relational Schema', chapterId: 'cse-bank-04-dbms-sql', chapterLabel: 'DBMS & SQL', questionType: 'Diagram / DB Design', years: '2020–24, 2026', frequency: '15/102 (9th: 15/88)', expectedMarks: 'Not printed', priority: 'Low', reason: 'Standard Bank (BIBM/BSCS) and BCS long-answer database modeling question.' },
  { id: 28, question: 'Solve Process & CPU Scheduling (FCFS, SJF, RR, Priority Gantt Chart) and Process vs Thread', chapterId: 'cse-bank-05-os-linux', chapterLabel: 'OS & Linux', questionType: 'Problem / Comparison', years: '2020–22, 2024–26', frequency: '14/102 (9th: 13/88)', expectedMarks: '2–9', priority: 'Low', reason: 'Core OS calculation and comparison question across BCS, Bank, and BUET.' },
  { id: 29, question: 'Normalize relational table (1NF, 2NF, 3NF, BCNF), Functional Dependencies, Keys & Anomalies', chapterId: 'cse-bank-04-dbms-sql', chapterLabel: 'DBMS & SQL', questionType: 'Problem / DB Design', years: '2019–2025 (7 yrs)', frequency: '14/102 (9th: 14/88)', expectedMarks: '5–8', priority: 'Low', reason: 'Classic DBMS written problem recurring across Bank DBA/SO, BUET & BCS.' },
  { id: 30, question: 'Apply Algorithm Paradigms: Dynamic Programming, Greedy, Divide & Conquer, Backtracking', chapterId: 'cse-bank-03-dsa', chapterLabel: 'DSA', questionType: 'Problem / Theory', years: '2020–2026 (7 yrs)', frequency: '13/102 (9th: 12/88)', expectedMarks: '4–9', priority: 'Low', reason: 'Differentiator questions in BUET (BPDB, TGTDCL, PGCB) and BCS CS-971.' },
  { id: 31, question: 'Solve Discrete Math, Automata & Compiler (Tautology, Combinatorics, Regex/DFA, Lexical Tokens) [FLAG]', chapterId: 'cse-bank-12-discrete-automata', chapterLabel: 'Discrete & Automata', questionType: 'Problem / Theory', years: '2019, 2021–2026', frequency: '13/102 (9th: 13/88)', expectedMarks: '4–10', priority: 'Low', reason: 'Appears in BUET and BCS CS-971; often omitted from Bank/general circulars.' },
  { id: 32, question: 'Solve Memory Management: Virtual Memory, Paging, Segmentation, LRU/FIFO/Optimal & Thrashing', chapterId: 'cse-bank-05-os-linux', chapterLabel: 'OS & Linux', questionType: 'Problem / Theory', years: '2019, 2021–2025', frequency: '12/102 (9th: 11/88)', expectedMarks: '2–10', priority: 'Low', reason: 'Regular OS written topic in BCS, Bank, and BUET papers.' },
  { id: 33, question: 'Draw UML System Modeling Diagrams (Use Case, Sequence, Class, Activity Diagram, DFD)', chapterId: 'cse-bank-09-software-eng', chapterLabel: 'Software Eng & SQA', questionType: 'Diagram / Design', years: '2019, 2023, 2024', frequency: '7/102 (9th: 6/88)', expectedMarks: '4', priority: 'Low', reason: 'Occasional targeted SE design question; lower standalone frequency.' },
];

export const CSE_REVISION_ROADMAP: CseRoadmapStep[] = [
  { step: 1, tier: 1, title: 'Programming Fundamentals, Output Tracing & Pen-and-Paper Coding', frequency: '54 coding • 29 trace', details: 'C/C++ pointers, arrays, strings, loops, if-else traps, recursion, static/scope, prime/palindrome/Fibonacci/subarray/tax slab.', chapterId: 'cse-bank-02-programming-oop' },
  { step: 2, tier: 1, title: 'SQL Queries & Relational Query Writing', frequency: '57/102 papers', details: 'INNER/LEFT/SELF JOIN, GROUP BY, HAVING, correlated subqueries, 2nd/Nth highest salary, dept avg, DDL/DML.', chapterId: 'cse-bank-04-dbms-sql' },
  { step: 3, tier: 1, title: 'Computer Networks Pt 1 — OSI/TCP-IP & Core Protocols', frequency: '38 models • 52 protocols', details: 'Exact layer/protocol/device mapping, TCP vs UDP, 3-way handshake, DNS, DHCP, NAT, ARP, ICMP, HTTP/HTTPS, OSPF/RIP/BGP.', chapterId: 'cse-bank-01-networks' },
  { step: 4, tier: 1, title: 'Computer Networks Pt 2 — IPv4/IPv6 Subnetting, CIDR & VLSM', frequency: '46/102 papers', details: 'Fast paper calculation of mask, network ID, broadcast, usable hosts, IP ranges, and multi-dept VLSM splits.', chapterId: 'cse-bank-01-networks' },
  { step: 5, tier: 1, title: 'DSA Pt 1 — Linear DS, BST/Trees & Heaps', frequency: '28 trees • 22 linear', details: 'Stack/Queue/LL comparisons, Infix-Postfix-Prefix, BST insert/delete/traversals, array rep, Max/Min Heap.', chapterId: 'cse-bank-03-dsa' },
  { step: 6, tier: 1, title: 'Algorithms — Sorting, Searching, Hashing & Big-O', frequency: '35/102 papers', details: 'Quick/Merge/Heap/Insertion/Selection/Bubble complexities, Binary Search, chaining/probing, recurrences.', chapterId: 'cse-bank-03-dsa' },
  { step: 7, tier: 1, title: 'Cyber Security — Attacks & Enterprise Defenses', frequency: '31/102 papers', details: 'SQLi, XSS & CSP, DDoS, MitM, Phishing, Ransomware, Firewall vs IDS/IPS, VPN, DMZ, 2FA, CIA triad, DRP.', chapterId: 'cse-bank-07-cybersecurity' },
  { step: 8, tier: 1, title: 'Digital Logic Design — Boolean Algebra, K-Map & Universal Gates', frequency: '37/102 papers', details: "3/4-var K-Map SOP/POS, NAND/NOR realizations, De Morgan's, Adders, MUX/Decoder, SR/JK/D Flip-Flops.", chapterId: 'cse-bank-06-dld-numbers' },
  { step: 9, tier: 2, title: 'OOP Concepts & Design Comparison', frequency: '23/102 papers', details: '4 pillars with examples, overloading vs overriding, constructors, abstract class vs interface, structured vs OOP.', chapterId: 'cse-bank-02-programming-oop' },
  { step: 10, tier: 2, title: 'Database Design — ER Diagrams, Normalization & ACID', frequency: '15 ER • 14 Norm • 16 ACID', details: 'Business scenario → ER/EER, 1NF→2NF→3NF→BCNF, ACID, 2PL, B/B+ Tree indexing, Data Warehouse vs Mining.', chapterId: 'cse-bank-04-dbms-sql' },
  { step: 11, tier: 2, title: 'OS Core — Deadlock, CPU Scheduling & Memory', frequency: '18 DL • 14 Sched • 12 Mem', details: "4 Coffman conditions + Banker's safety, FCFS/SJF/SRTF/RR Gantt, Process vs Thread, Paging, LRU/FIFO, Thrashing.", chapterId: 'cse-bank-05-os-linux' },
  { step: 12, tier: 2, title: 'Linux / UNIX Commands & SysAdmin', frequency: '20/102 papers', details: 'ls -la, chmod, chown, grep, wc -l, find, top, df, free, ps, permissions, kernel vs shell, virtualization/Docker.', chapterId: 'cse-bank-05-os-linux' },
  { step: 13, tier: 2, title: 'Graph Algorithms & Design Paradigms', frequency: '22 graphs • 13 paradigms', details: 'BFS, DFS, Dijkstra, Kruskal/Prim MST, Topo sort; Greedy vs Dynamic Programming (0/1 Knapsack, LCS, Max Subarray).', chapterId: 'cse-bank-03-dsa' },
  { step: 14, tier: 2, title: 'Computer Architecture — Cache, Pipelining & RISC vs CISC', frequency: '23/102 papers', details: 'Cache mapping, Hit Ratio / AMAT numericals, pipeline hazards, RISC vs CISC, DMA, interrupts.', chapterId: 'cse-bank-08-architecture' },
  { step: 15, tier: 2, title: 'Cryptography Fundamentals', frequency: '17/102 papers', details: 'Symmetric (AES/DES) vs Asymmetric (RSA), public/private key flow, Digital Signatures, PKI, SSL/TLS, SHA/MD5.', chapterId: 'cse-bank-07-cybersecurity' },
  { step: 16, tier: 2, title: 'Software Engineering — SDLC, Testing/SQA & Patterns', frequency: '18 test • 17 SDLC', details: 'Waterfall vs Agile/Scrum vs Incremental, SRS, Black vs White-Box, Unit/Integration/Alpha/Beta, V&V, GoF patterns.', chapterId: 'cse-bank-09-software-eng' },
  { step: 17, tier: 2, title: 'Data Link Layer, Switching & Transmission Math', frequency: '26/102 papers', details: 'CRC division, parity/Hamming, CSMA/CD vs CA, Circuit vs Packet switching, VLAN, fiber vs satellite, RTT/delay.', chapterId: 'cse-bank-01-networks' },
  { step: 18, tier: 3, title: "Number Systems & 1's/2's Complement Arithmetic", frequency: '20/102 papers', details: "Fast base conversions, signed 2's complement range, BCD, Gray code, IEEE 754.", chapterId: 'cse-bank-06-dld-numbers' },
  { step: 19, tier: 3, title: 'AI, ML, Cloud, Big Data, Blockchain & IR 4.0', frequency: '27/102 papers', details: 'Supervised/Unsupervised/RL, Overfitting, IaaS/PaaS/SaaS, Edge vs Cloud, Blockchain, Big Data 5Vs, IR 4.0.', chapterId: 'cse-bank-10-ai-ml-emerging' },
  { step: 20, tier: 3, title: 'Web Technologies', frequency: '17/102 papers', details: 'HTML tables/forms, CSS box model, JS validation (11-digit BD phone), GET vs POST, cookies vs sessions, REST, MVC.', chapterId: 'cse-bank-14-web-tech' },
  { step: 21, tier: 3, title: 'UML Diagrams', frequency: '7/102 papers', details: 'Use Case, Sequence (web login), Class, Activity, DFD.', chapterId: 'cse-bank-09-software-eng' },
  { step: 22, tier: 3, title: '8086 Microprocessor & Microcontroller [Track Flag]', frequency: '20/102 papers', details: 'BIU/EU block diagram, 20-bit physical address, flags/segments, addressing modes, MPU vs MCU.', chapterId: 'cse-bank-08-architecture' },
  { step: 23, tier: 3, title: 'Discrete Math, Automata & Compiler [Track Flag]', frequency: '13/102 papers', details: 'Tautology/contrapositive, combinatorics/sets, Regex/DFA, C lexical token counting.', chapterId: 'cse-bank-12-discrete-automata' },
  { step: 24, tier: 3, title: 'EEE / Electronics & Telecom Crossover [Org Flag]', frequency: '34/102 papers', details: 'Power/Gas, Telecom, BOF, DU BB-AD only: KVL/KCL, Thevenin, Op-Amp, Zener, AM/FM/PCM, LTE/5G, IIG/IGW.', chapterId: 'cse-bank-11-electronics-telecom' },
];
