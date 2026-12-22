import { SubjectId } from '../types';

export interface ChapterSlot {
  id: string;
  title: string;
  group?: string;
  topics: string[];
  resources: string[];
}

export interface SubjectPart {
  id: string;
  label: string;
  description?: string;
  banglaLabel?: string;
  chapters: ChapterSlot[];
}

export const SUBJECT_ORDER: SubjectId[] = ['english', 'bangla', 'math', 'gk', 'cse'];

const PHENOM_ENG = 'resource/iba based/Phenoms-IBA-JS-English.pdf';
const PHENOM_BAN = 'resource/iba based/Phenoms-IBA-JS-Bangla.pdf';
const BMA_GK = 'resource/army/bma_gk.pdf';
const MP3_INTL = 'resource/mp3international.pdf';
const PETRO_EMINENT = 'resource/731281667-পেট-রোবাংলা-Eminent-Publication.pdf';
const BUET_NONDEPT = 'resource/buet based/Buet-Non-Dept-Mcq.pdf';
const CLIFFS_TOEFL = 'resource/iba based/ENGLISH/cliffs toefl preparation guide.pdf';
const SC_502 = 'resource/iba based/ENGLISH/Sentence_Completion_Questions.pdf';
const WS_SET1 = 'resource/iba based/vocab/Word_Smart_1_Set01_Words_01_10.pdf';
const WS_BOOK = 'resource/iba based/ENGLISH/Word_Smart_1_COMPLETE_16_Parts_Master_Book.pdf';

export const SYLLABUS: Record<SubjectId, SubjectPart[]> = {
  english: [
    {
      id: 'cliffs-toefl',
      label: 'Cliffs TOEFL',
      description: 'Must-memorize grammar tables (p. 45 Non-Count Nouns, Subjunctive, Redundancy, Prepositions) & Official Practice Tests 1–6',
      chapters: [
        {
          id: 'english-cliffs-01-nouns-determiners-sva',
          group: 'Grammar Notes & Must-Memorize Tables',
          title: 'Non-Count Nouns (p. 45), Determiners & SVA',
          topics: ['Non-Count Nouns p.45', 'Count/Non-Count Determiners', 'Singular Words p.71', 'A/The Number Of'],
          resources: [CLIFFS_TOEFL],
        },
        {
          id: 'english-cliffs-02-gerund-infinitive-need',
          group: 'Grammar Notes & Must-Memorize Tables',
          title: 'Infinitive, Gerund, Prep+Gerund & Need (pp. 83–91)',
          topics: ['24 Infinitive Verbs', '21 Gerund Verbs', 'Prep + Gerund', 'Verb Need'],
          resources: [CLIFFS_TOEFL],
        },
        {
          id: 'english-cliffs-03-conditionals-modals-comparisons',
          group: 'Grammar Notes & Must-Memorize Tables',
          title: 'Conditionals, Would Rather, Comparisons & Connectors',
          topics: ['Unreal Conditionals', 'Would Rather', 'Multiple/Double Comparisons', 'No Sooner', 'Enough', 'So/Such'],
          resources: [CLIFFS_TOEFL],
        },
        {
          id: 'english-cliffs-04-subjunctive-causatives-problem-verbs',
          group: 'Grammar Notes & Must-Memorize Tables',
          title: 'Subjunctive (p. 183), Causatives & Problem Verbs',
          topics: ['17 Subjunctive Verbs', '11 Subjunctive Adj', 'Have/Get/Make/Let', 'Rise/Raise, Lie/Lay, Sit/Set'],
          resources: [CLIFFS_TOEFL],
        },
        {
          id: 'english-cliffs-05-style-parallel-dangling-redundancy',
          group: 'Grammar Notes & Must-Memorize Tables',
          title: 'Style — Redundancy, Dangling Modifiers, Parallelism & Inversion',
          topics: ['Redundancy Blacklist p.219', 'Dangling Modifiers', 'Parallelism', 'Inversion', 'Say/Tell'],
          resources: [CLIFFS_TOEFL],
        },
        {
          id: 'english-cliffs-06-problem-vocab-prepositions',
          group: 'Grammar Notes & Must-Memorize Tables',
          title: 'Problem Vocabulary, Prepositions & Mini-Test 6',
          topics: ['Noun/Verb/Adj + Prepositions', 'Confusing Words', 'Mini-Test 6'],
          resources: [CLIFFS_TOEFL],
        },
        {
          id: 'english-cliffs-pt-01',
          group: 'Official Practice Tests (Tests 1–6)',
          title: 'Practice Test 1 — Structure (Part A: Q1–15)',
          topics: ['Word Order', 'Subjunctive', 'Dangling Modifiers', 'Embedded Questions'],
          resources: [CLIFFS_TOEFL],
        },
        {
          id: 'english-cliffs-pt-02',
          group: 'Official Practice Tests (Tests 1–6)',
          title: 'Practice Test 2 — Structure (Part A: Q1–15)',
          topics: ['Non-Count Nouns', 'Parallelism', 'Equal Comparisons', 'Adverbs'],
          resources: [CLIFFS_TOEFL],
        },
        {
          id: 'english-cliffs-pt-03',
          group: 'Official Practice Tests (Tests 1–6)',
          title: 'Practice Test 3 — Structure (Part A: Q1–15)',
          topics: ['Past Conditionals', 'Inversion', 'Still/Yet/Already', 'Know How'],
          resources: [CLIFFS_TOEFL],
        },
        {
          id: 'english-cliffs-pt-04',
          group: 'Official Practice Tests (Tests 1–6)',
          title: 'Practice Test 4 — Structure (Part A: Q1–15)',
          topics: ['Would Rather', 'Multiple Comparisons', 'Hyphenated Adj', 'Subjunctive'],
          resources: [CLIFFS_TOEFL],
        },
        {
          id: 'english-cliffs-pt-05',
          group: 'Official Practice Tests (Tests 1–6)',
          title: 'Practice Test 5 — Structure (Part A: Q1–15)',
          topics: ['Not Only...But Also', 'Indirect Commands', 'Causatives', 'Inversion'],
          resources: [CLIFFS_TOEFL],
        },
        {
          id: 'english-cliffs-pt-06',
          group: 'Official Practice Tests (Tests 1–6)',
          title: 'Practice Test 6 — Structure (Part A: Q1–15)',
          topics: ['Double Comparatives', 'It Was Not Until', 'Parallelism', 'Conciseness'],
          resources: [CLIFFS_TOEFL],
        },
      ],
    },
    {
      id: 'phenoms-iba',
      label: "Phenom's IBA JS English",
      description: 'All 282 IBA Bank & Govt Job English questions cleanly merged into Grammar, Vocabulary & Usage, and Comprehension & Literature',
      chapters: [
        {
          id: 'english-phenoms-grammar-complete',
          title: 'Grammar — Complete (All 12 Topics Merged)',
          topics: ['Article', 'Noun', 'Pronoun', 'SVA', 'Verb', 'Adj/Adv', 'Preposition', 'Conjunction', 'Tense', 'Modals', 'Voice & Correction'],
          resources: [PHENOM_ENG],
        },
        {
          id: 'english-phenoms-vocabulary-complete',
          title: 'Vocabulary & Usage — Complete (All 9 Topics Merged)',
          topics: ['Synonyms & Antonyms', 'Fill in the Gap', 'Missing Word', 'Analogy', 'One-Word', 'Idioms', 'Spelling'],
          resources: [PHENOM_ENG],
        },
        {
          id: 'english-phenoms-comprehension-literature',
          title: 'Reading Comprehension & English Literature',
          topics: ['Passage Inference', 'Shakespeare', 'Marlowe', 'Dickens', 'Shaw', 'Tahmima Anam'],
          resources: [PHENOM_ENG],
        },
      ],
    },
    {
      id: 'bcs-prev-english',
      label: 'Prev BCS English Questions',
      description: '10th–45th BCS Previous English Grammar Question Bank with verified answers & grammar rules',
      chapters: [
        {
          id: 'english-bcs-prev-grammar',
          title: '10th–45th BCS English Grammar — Complete (201 MCQs)',
          topics: ['Parts of Speech', 'Voice', 'Narration', 'Preposition', 'Conditionals', 'Tense', 'Correction'],
          resources: [],
        },
      ],
    },
    {
      id: 'petrobangla-prev',
      label: 'Petrobangla Prev (Eminent)',
      description: '31 Petrobangla, BAPEX, Titas, GTCL, PGCL, BREB, DESCO & NESCO previous English MCQs (347 MCQs)',
      chapters: [
        {
          id: 'english-petrobangla-prev',
          title: 'Petrobangla Prev — English (347 MCQs)',
          topics: ['Vocabulary', 'Preposition', 'Grammar', 'Voice', 'Narration', 'Correction'],
          resources: [PETRO_EMINENT],
        },
      ],
    },
    {
      id: 'buet-nondept-prev',
      label: 'BUET Based Non-Dept Prev',
      description: '17 BUET-held engineering job exams previous English MCQs (73 MCQs)',
      chapters: [
        {
          id: 'english-buet-nondept-prev',
          title: 'BUET Non-Dept Prev — English (73 MCQs)',
          topics: ['Grammar', 'Synonyms & Antonyms', 'Preposition', 'Literature'],
          resources: [BUET_NONDEPT],
        },
      ],
    },
    {
      id: 'sentence-completion-502',
      label: '502 Sentence Completion Questions',
      description: 'LearningExpress 501 Sentence Completion Questions — 20 sets (25 MCQs/set) with vocabulary notes, definitions & flashcards',
      chapters: [
        { id: 'english-sc502-set-01', group: 'Sets 01–07 (Q1–175)', title: 'Set 01: Questions 1–25', topics: ['Sentence Completion', 'Vocabulary'], resources: [SC_502] },
        { id: 'english-sc502-set-02', group: 'Sets 01–07 (Q1–175)', title: 'Set 02: Questions 26–50', topics: ['Sentence Completion', 'Vocabulary'], resources: [SC_502] },
        { id: 'english-sc502-set-03', group: 'Sets 01–07 (Q1–175)', title: 'Set 03: Questions 51–75', topics: ['Sentence Completion', 'Vocabulary'], resources: [SC_502] },
        { id: 'english-sc502-set-04', group: 'Sets 01–07 (Q1–175)', title: 'Set 04: Questions 76–100', topics: ['Sentence Completion', 'Vocabulary'], resources: [SC_502] },
        { id: 'english-sc502-set-05', group: 'Sets 01–07 (Q1–175)', title: 'Set 05: Questions 101–125', topics: ['Sentence Completion', 'Vocabulary'], resources: [SC_502] },
        { id: 'english-sc502-set-06', group: 'Sets 01–07 (Q1–175)', title: 'Set 06: Questions 126–150', topics: ['Sentence Completion', 'Vocabulary'], resources: [SC_502] },
        { id: 'english-sc502-set-07', group: 'Sets 01–07 (Q1–175)', title: 'Set 07: Questions 151–175', topics: ['Sentence Completion', 'Vocabulary'], resources: [SC_502] },
        { id: 'english-sc502-set-08', group: 'Sets 08–14 (Q176–350)', title: 'Set 08: Questions 176–200', topics: ['Sentence Completion', 'Vocabulary'], resources: [SC_502] },
        { id: 'english-sc502-set-09', group: 'Sets 08–14 (Q176–350)', title: 'Set 09: Questions 201–225', topics: ['Sentence Completion', 'Vocabulary'], resources: [SC_502] },
        { id: 'english-sc502-set-10', group: 'Sets 08–14 (Q176–350)', title: 'Set 10: Questions 226–250', topics: ['Sentence Completion', 'Vocabulary'], resources: [SC_502] },
        { id: 'english-sc502-set-11', group: 'Sets 08–14 (Q176–350)', title: 'Set 11: Questions 251–275', topics: ['Sentence Completion', 'Vocabulary'], resources: [SC_502] },
        { id: 'english-sc502-set-12', group: 'Sets 08–14 (Q176–350)', title: 'Set 12: Questions 276–300', topics: ['Sentence Completion', 'Vocabulary'], resources: [SC_502] },
        { id: 'english-sc502-set-13', group: 'Sets 08–14 (Q176–350)', title: 'Set 13: Questions 301–325', topics: ['Sentence Completion', 'Vocabulary'], resources: [SC_502] },
        { id: 'english-sc502-set-14', group: 'Sets 08–14 (Q176–350)', title: 'Set 14: Questions 326–350', topics: ['Sentence Completion', 'Vocabulary'], resources: [SC_502] },
        { id: 'english-sc502-set-15', group: 'Sets 15–20 (Q351–501)', title: 'Set 15: Questions 351–375', topics: ['Sentence Completion', 'Vocabulary'], resources: [SC_502] },
        { id: 'english-sc502-set-16', group: 'Sets 15–20 (Q351–501)', title: 'Set 16: Questions 376–400', topics: ['Sentence Completion', 'Vocabulary'], resources: [SC_502] },
        { id: 'english-sc502-set-17', group: 'Sets 15–20 (Q351–501)', title: 'Set 17: Questions 401–425', topics: ['Sentence Completion', 'Vocabulary'], resources: [SC_502] },
        { id: 'english-sc502-set-18', group: 'Sets 15–20 (Q351–501)', title: 'Set 18: Questions 426–450', topics: ['Sentence Completion', 'Vocabulary'], resources: [SC_502] },
        { id: 'english-sc502-set-19', group: 'Sets 15–20 (Q351–501)', title: 'Set 19: Questions 451–475', topics: ['Sentence Completion', 'Vocabulary'], resources: [SC_502] },
        { id: 'english-sc502-set-20', group: 'Sets 15–20 (Q351–501)', title: 'Set 20: Questions 476–501', topics: ['Sentence Completion', 'Vocabulary'], resources: [SC_502] },
      ],
    },
    {
      id: 'wordsmart',
      label: 'Word Smart Vocabulary',
      description: 'Word Smart 1 Illustrated Master Series — Sets 01–13 (Words 01–130) with visual mnemonics, flashcards & 10-day revision',
      chapters: [
        {
          id: 'english-wordsmart-1-10',
          group: 'Sets 01–05 (Words 01–50)',
          title: 'Set 01: Words 01–10 (Abash → Absolute)',
          topics: ['Abash', 'Abate', 'Abdicate', 'Aberration', 'Abhor', 'Abject', 'Abnegate', 'Abortive', 'Abridge', 'Absolute'],
          resources: [WS_SET1, WS_BOOK],
        },
        {
          id: 'english-wordsmart-11-20',
          group: 'Sets 01–05 (Words 01–50)',
          title: 'Set 02: Words 11–20 (Absolve → Acrid)',
          topics: ['Absolve', 'Abstinent', 'Abstract', 'Abstruse', 'Abysmal', 'Accolade', 'Accost', 'Acerbic', 'Acquiesce', 'Acrid'],
          resources: ['resource/iba based/vocab/Word_Smart_1_Set02_Words_11_20.pdf', WS_BOOK],
        },
        {
          id: 'english-wordsmart-21-30',
          group: 'Sets 01–05 (Words 01–50)',
          title: 'Set 03: Words 21–30 (Acrimonious → Adulterate)',
          topics: ['Acrimonious', 'Acumen', 'Acute', 'Adamant', 'Address', 'Adherent', 'Admonish', 'Adroit', 'Adulation', 'Adulterate'],
          resources: ['resource/iba based/vocab/Word_Smart_1_Set03_Words_21_30.pdf', WS_BOOK],
        },
        {
          id: 'english-wordsmart-31-40',
          group: 'Sets 01–05 (Words 01–50)',
          title: 'Set 04: Words 31–40 (Adverse → Agnostic)',
          topics: ['Adverse', 'Aesthetic', 'Affable', 'Affectation', 'Affinity', 'Affluent', 'Agenda', 'Agrarian', 'Aggregate', 'Agnostic'],
          resources: ['resource/iba based/vocab/Word_Smart_1_Set04_Words_31_40.pdf', WS_BOOK],
        },
        {
          id: 'english-wordsmart-41-50',
          group: 'Sets 01–05 (Words 01–50)',
          title: 'Set 05: Words 41–50 (Alacrity → Ambiguous)',
          topics: ['Alacrity', 'Allegory', 'Alleviate', 'Allocate', 'Alloy', 'Allusion', 'Aloof', 'Altruism', 'Ambiance', 'Ambiguous'],
          resources: ['resource/iba based/vocab/Word_Smart_1_Set05_Words_41_50.pdf', WS_BOOK],
        },
        {
          id: 'english-wordsmart-51-60',
          group: 'Sets 06–10 (Words 51–100)',
          title: 'Set 06: Words 51–60 (Ambivalent → Anachronism)',
          topics: ['Ambivalent', 'Ameliorate', 'Amenable', 'Amenity', 'Amiable', 'Amnesty', 'Amoral', 'Amorous', 'Amorphous', 'Anachronism'],
          resources: ['resource/iba based/vocab/Word_Smart_1_Set06_Words_51_60.pdf', WS_BOOK],
        },
        {
          id: 'english-wordsmart-61-70',
          group: 'Sets 06–10 (Words 51–100)',
          title: 'Set 07: Words 61–70 (Analogy → Apathy)',
          topics: ['Analogy', 'Anarchy', 'Anecdote', 'Anguish', 'Animosity', 'Anomaly', 'Antecedent', 'Antipathy', 'Antithesis', 'Apathy'],
          resources: ['resource/iba based/vocab/Word_Smart_1_Set07_Words_61_70.pdf', WS_BOOK],
        },
        {
          id: 'english-wordsmart-71-80',
          group: 'Sets 06–10 (Words 51–100)',
          title: 'Set 08: Words 71–80 (Aphorism → Arbiter)',
          topics: ['Aphorism', 'Apocalypse', 'Apocryphal', 'Apotheosis', 'Appease', 'Appreciate', 'Apprehensive', 'Approbation', 'Appropriate', 'Arbiter'],
          resources: ['resource/iba based/vocab/Word_Smart_1_Set08_Words_71_80.pdf', WS_BOOK],
        },
        {
          id: 'english-wordsmart-81-90',
          group: 'Sets 06–10 (Words 51–100)',
          title: 'Set 09: Words 81–90 (Arbitrary → Ascendancy)',
          topics: ['Arbitrary', 'Arcane', 'Archaic', 'Archetype', 'Ardent', 'Arduous', 'Aristocratic', 'Artful', 'Artifice', 'Ascendancy'],
          resources: ['resource/iba based/vocab/Word_Smart_1_Set09_Words_81_90.pdf', WS_BOOK],
        },
        {
          id: 'english-wordsmart-91-100',
          group: 'Sets 06–10 (Words 51–100)',
          title: 'Set 10: Words 91–100 (Ascetic → Austere)',
          topics: ['Ascetic', 'Assiduous', 'Assimilate', 'Assuage', 'Astute', 'Attrition', 'Audacity', 'Augment', 'Auspicious', 'Austere'],
          resources: ['resource/iba based/vocab/Word_Smart_1_Set10_Words_91_100.pdf', WS_BOOK],
        },
        {
          id: 'english-wordsmart-101-110',
          group: 'Sets 11–13 (Words 101–130)',
          title: 'Set 11: Words 101–110 (Autocratic → Bastion)',
          topics: ['Autocratic', 'Autonomous', 'Avarice', 'Avow', 'Avuncular', 'Awry', 'Axiom', 'Banal', 'Bane', 'Bastion'],
          resources: ['resource/iba based/vocab/Word_Smart_1_Set11_Words_101_110.pdf', WS_BOOK],
        },
        {
          id: 'english-wordsmart-111-120',
          group: 'Sets 11–13 (Words 101–130)',
          title: 'Set 12: Words 111–120 (Beget → Benign)',
          topics: ['Beget', 'Belabor', 'Beleaguer', 'Belie', 'Belittle', 'Belligerent', 'Bemused', 'Benefactor', 'Benevolent', 'Benign'],
          resources: ['resource/iba based/vocab/Word_Smart_1_Set12_Words_111_120.pdf', WS_BOOK],
        },
        {
          id: 'english-wordsmart-121-130',
          group: 'Sets 11–13 (Words 101–130)',
          title: 'Set 13: Words 121–130 (Bequest → Brevity)',
          topics: ['Bequest', 'Bereaved', 'Beset', 'Blasphemy', 'Blatant', 'Blight', 'Blithe', 'Bourgeois', 'Bovine', 'Brevity'],
          resources: ['resource/iba based/vocab/Word_Smart_1_Set13_Words_121_130.pdf', WS_BOOK],
        },
      ],
    },
  ],
  bangla: [
    {
      id: 'phenoms-iba-bangla',
      label: "Phenom's IBA JS Bangla",
      banglaLabel: 'সূচিপত্র অনুযায়ী ২৯ অধ্যায়',
      description: 'বাংলা সাহিত্য (প্রাচীন, মধ্য, আধুনিক যুগ ও বিবিধ) এবং বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯) — ব্যাখ্যাসহ ৬৪৭টি MCQ',
      chapters: [
        { id: 'bangla-phenoms-01-prachin-jug', group: 'বাংলা সাহিত্য (অধ্যায় ০১–০৪)', title: 'প্রাচীন যুগ (৬৫০–১২০০)', topics: ['চর্যাপদ', 'আদি নিদর্শন', 'বৌদ্ধগান ও দোহা'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-02-moddho-jug', group: 'বাংলা সাহিত্য (অধ্যায় ০১–০৪)', title: 'মধ্যযুগ (১২০১–১৮০০)', topics: ['অন্ধকার যুগ', 'শ্রীকৃষ্ণকীর্তন', 'মঙ্গলকাব্য', 'বৈষ্ণব পদাবলি'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-03-adhunik-jug', group: 'বাংলা সাহিত্য (অধ্যায় ০১–০৪)', title: 'আধুনিক যুগ (১৮০১–বর্তমান)', topics: ['ফোর্ট উইলিয়াম কলেজ', 'মধুসূদন', 'বঙ্কিম', 'রবীন্দ্রনাথ', 'নজরুল', 'সমকালীন'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-04-bibidh-sahitya', group: 'বাংলা সাহিত্য (অধ্যায় ০১–০৪)', title: 'বিবিধ (বাংলা সাহিত্য)', topics: ['পত্রপত্রিকা', 'ছদ্মনাম', 'উপাধি', 'মুক্তিযুদ্ধভিত্তিক সাহিত্য'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-05-somarthok', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'সমার্থক শব্দ', topics: ['প্রতিশব্দ', 'উচ্চ-সম্ভাবনাময় সমার্থক শব্দ'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-06-biporitarthok', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'বিপরীতার্থক শব্দ', topics: ['বিপরীত শব্দ'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-07-paribhashik', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'পারিভাষিক শব্দ', topics: ['প্রশাসনিক ও দাপ্তরিক পরিভাষা'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-08-shobder-srenibibhag', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'শব্দের শ্রেণিবিভাগ', topics: ['তৎসম', 'তদ্ভব', 'দেশি', 'বিদেশি', 'যৌগিক', 'রূঢ়ি', 'যোগরূঢ়'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-09-banan-shuddhikoron', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'বানান ও বাক্য শুদ্ধিকরণ', topics: ['প্রমিত বাংলা বানান', 'বাক্য শুদ্ধি'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-10-bhasha-byakoron', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'ভাষা ও ব্যাকরণ', topics: ['সাধু ও চলিত রীতি', 'ব্যাকরণের আলোচ্য বিষয়'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-11-dhwoni-poriborton', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'ধ্বনি ও ধ্বনির পরিবর্তন', topics: ['স্বরধ্বনি', 'ব্যঞ্জনধ্বনি', 'যুক্তবর্ণ', 'ধ্বনি পরিবর্তন'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-12-notto-shotto', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'ণ-ত্ব ও ষ-ত্ব বিধান', topics: ['ণ-ত্ব বিধান', 'ষ-ত্ব বিধান'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-13-sondhi', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'সন্ধি', topics: ['স্বরসন্ধি', 'ব্যঞ্জনসন্ধি', 'বিসর্গ সন্ধি'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-14-lingo', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'নরবাচক ও নারীবাচক শব্দ', topics: ['লিঙ্গান্তর', 'নিত্য স্ত্রী/পুরুষবাচক'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-15-dwirukto', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'দ্বিরুক্ত শব্দ', topics: ['শব্দদ্বৈত', 'ধ্বন্যাত্মক দ্বিরুক্তি'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-16-songkhyabachok', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'সংখ্যাবাচক শব্দ', topics: ['ক্রমবাচক', 'তারিখবাচক', 'পরিমাণবাচক'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-17-bochon', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'বচন', topics: ['একবচন', 'বহুবচন'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-18-somas', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'সমাস', topics: ['দ্বন্দ্ব', 'কর্মধারয়', 'তৎপুরুষ', 'বহুব্রীহি', 'দ্বিগু', 'অব্যয়ীভাব'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-19-uposorgo', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'উপসর্গ', topics: ['খাঁটি বাংলা', 'তৎসম', 'বিদেশি উপসর্গ'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-20-prokriti-prottoy', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'প্রকৃতি ও প্রত্যয় (কৃৎ ও তদ্ধিত)', topics: ['কৃৎ প্রত্যয়', 'তদ্ধিত প্রত্যয়'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-21-pod-prokoron', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'পদ প্রকরণ', topics: ['বিশেষ্য', 'বিশেষণ', 'সর্বনাম', 'অব্যয়', 'ক্রিয়া'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-22-karok-bibhokti', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'কারক ও বিভক্তি', topics: ['কর্তৃ', 'কর্ম', 'করণ', 'অপাদান', 'অধিকরণ'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-23-onusorgo', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'অনুসর্গ', topics: ['অনুসর্গের ব্যবহার'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-24-bakko-prokoron', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'বাক্য প্রকরণ', topics: ['সরল', 'জটিল', 'যৌগিক', 'বাক্যের গুণ'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-25-joti-chinho', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'যতি চিহ্ন', topics: ['বিরাম চিহ্ন ও বিরতিকাল'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-26-bagdhara', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'বাগধারা', topics: ['বাগধারা ও বিশিষ্টার্থক প্রয়োগ'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-27-ek-kothay-prokash', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'এক কথায় প্রকাশ', topics: ['বাক্য সংকোচন'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-28-probad-bakko', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'ইংরেজী প্রবাদ বাক্য', topics: ['বঙ্গানুবাদ ও প্রবাদ-প্রবচন'], resources: [PHENOM_BAN] },
        { id: 'bangla-phenoms-29-bibidh-byakoron', group: 'বাংলা ব্যাকরণ (অধ্যায় ০৫–২৯)', title: 'বিবিধ (ব্যাকরণ)', topics: ['ব্যাকরণের বিবিধ প্রশ্ন'], resources: [PHENOM_BAN] },
      ],
    },
    {
      id: 'petrobangla-prev',
      label: 'Petrobangla Prev (Eminent)',
      banglaLabel: 'পেট্রোবাংলা বিগত প্রশ্ন (৩০৮ MCQ)',
      description: 'BAPEX, Titas, GTCL, PGCL, BREB, DESCO ও NESCO বিগত সালের বাংলা প্রশ্ন (৩০৮টি MCQ)',
      chapters: [
        {
          id: 'bangla-petrobangla-prev',
          title: 'Petrobangla Prev — Bangla (308 MCQs)',
          topics: ['বানান শুদ্ধি', 'সমার্থক ও বিপরীত', 'বাগধারা', 'সমাস ও সন্ধি', 'সাহিত্য'],
          resources: [PETRO_EMINENT],
        },
      ],
    },
    {
      id: 'buet-nondept-prev',
      label: 'BUET Based Non-Dept Prev',
      banglaLabel: 'বুয়েট নন-ডিপার্টমেন্ট বাংলা (৯১ MCQ)',
      description: 'BUET-held engineering job exams previous Bangla MCQs (91 MCQs)',
      chapters: [
        {
          id: 'bangla-buet-nondept-prev',
          title: 'BUET Non-Dept Prev — Bangla (91 MCQs)',
          topics: ['বানান', 'সমাস', 'সন্ধি', 'বাগধারা', 'সাহিত্য'],
          resources: [BUET_NONDEPT],
        },
      ],
    },
  ],
  math: [
    {
      id: 'petrobangla-prev',
      label: 'Petrobangla Prev (Eminent)',
      description: '29 Petrobangla, BAPEX, Titas, GTCL, PGCL, BREB, DESCO & NESCO previous Math & Analytical MCQs with solutions',
      chapters: [
        {
          id: 'math-petrobangla-prev',
          title: 'Petrobangla Prev — Math & Analytical (283 MCQs)',
          topics: ['Arithmetic', 'Percentage & Profit-Loss', 'Algebra', 'Geometry', 'Time & Work', 'Ratio'],
          resources: [PETRO_EMINENT],
        },
      ],
    },
    {
      id: 'buet-nondept-prev',
      label: 'BUET Based Non-Dept Prev',
      description: '18 BUET-held engineering job exams previous Math & Analytical MCQs (86 MCQs)',
      chapters: [
        {
          id: 'math-buet-nondept-prev',
          title: 'BUET Non-Dept Prev — Math & Analytical (86 MCQs)',
          topics: ['Algebra', 'Arithmetic', 'Percentage', 'Probability', 'Geometry'],
          resources: [BUET_NONDEPT],
        },
      ],
    },
  ],
  gk: [
    {
      id: 'mp3-international',
      label: 'MP3 International',
      banglaLabel: 'জর্জের MP3 আন্তর্জাতিক বিষয়াবলি',
      description: 'সূচিপত্র অনুযায়ী 17টি অধ্যায় — ব্যাখ্যাসহ 4472টি যাচাইকৃত MCQ (প্রতিটি অধ্যায়ে ৩০-MCQ সেটসহ)',
      chapters: [
        { id: 'gk-mp3-intl-01-current-affairs', group: 'সাম্প্রতিক, মহাদেশ, ভূগোল ও ইতিহাস', title: 'বিশ্বের সাম্প্রতিক ও চলমান ঘটনাপ্রবাহ', topics: ['MP3 International'], resources: [MP3_INTL] },
        { id: 'gk-mp3-intl-02-continents', group: 'সাম্প্রতিক, মহাদেশ, ভূগোল ও ইতিহাস', title: 'মহাদেশসমূহ — এশিয়া, ইউরোপ, আফ্রিকা, আমেরিকা ও ওশেনিয়া', topics: ['MP3 International'], resources: [MP3_INTL] },
        { id: 'gk-mp3-intl-03-geography-straits', group: 'সাম্প্রতিক, মহাদেশ, ভূগোল ও ইতিহাস', title: 'ভৌগোলিক উপনাম ও বৈচিত্র্য — পর্বত, প্রণালি, সাগর, হ্রদ, নদনদী', topics: ['MP3 International'], resources: [MP3_INTL] },
        { id: 'gk-mp3-intl-04-ancient-medieval', group: 'সাম্প্রতিক, মহাদেশ, ভূগোল ও ইতিহাস', title: 'প্রত্নতাত্ত্বিক যুগ, সভ্যতার উত্তরণ ও মধ্যযুগ', topics: ['MP3 International'], resources: [MP3_INTL] },
        { id: 'gk-mp3-intl-05-modern-world-wars', group: 'বিশ্বযুদ্ধ, জাতিসংঘ, স্নায়ুযুদ্ধ ও ভূ-রাজনীতি', title: 'আধুনিক পাশ্চাত্যের উত্থান, ফরাসি বিপ্লব, ১ম ও ২য় বিশ্বযুদ্ধ', topics: ['MP3 International'], resources: [MP3_INTL] },
        { id: 'gk-mp3-intl-06-un-bretton-woods', group: 'বিশ্বযুদ্ধ, জাতিসংঘ, স্নায়ুযুদ্ধ ও ভূ-রাজনীতি', title: 'জাতিসংঘ, ব্রেটন উডস (IMF/WB/WTO), নিরস্ত্রীকরণ ও মানবাধিকার', topics: ['MP3 International'], resources: [MP3_INTL] },
        { id: 'gk-mp3-intl-07-cold-war-decolonization', group: 'বিশ্বযুদ্ধ, জাতিসংঘ, স্নায়ুযুদ্ধ ও ভূ-রাজনীতি', title: 'স্নায়ুযুদ্ধ (NATO/NAM), উপনিবেশবাদের পতন ও বিচ্ছিন্নতাবাদ', topics: ['MP3 International'], resources: [MP3_INTL] },
        { id: 'gk-mp3-intl-08-unipolar-geopolitics', group: 'বিশ্বযুদ্ধ, জাতিসংঘ, স্নায়ুযুদ্ধ ও ভূ-রাজনীতি', title: 'একমেরুকেন্দ্রিক বিশ্ব, রাশিয়া-চীন, QUAD/AUKUS ও সামরিক-গোয়েন্দা', topics: ['MP3 International'], resources: [MP3_INTL] },
        { id: 'gk-mp3-intl-11-culture-literature', group: 'সংস্কৃতি, ধর্ম, রাষ্ট্র ও পরিবেশ', title: 'সংস্কৃতি, শিল্পকলা, স্থাপত্য, বিশ্ব ঐতিহ্য, সাহিত্য ও দর্শন', topics: ['MP3 International'], resources: [MP3_INTL] },
        { id: 'gk-mp3-intl-12-religion-media-sports', group: 'সংস্কৃতি, ধর্ম, রাষ্ট্র ও পরিবেশ', title: 'ধর্ম, গণমাধ্যম, সামাজিক বিচ্যুতি ও খেলাধুলা', topics: ['MP3 International'], resources: [MP3_INTL] },
        { id: 'gk-mp3-intl-13-state-govt-constitution', group: 'সংস্কৃতি, ধর্ম, রাষ্ট্র ও পরিবেশ', title: 'রাষ্ট্র, নাগরিকত্ব, সরকার ব্যবস্থা, আইন, সংবিধান ও সংসদ', topics: ['MP3 International'], resources: [MP3_INTL] },
        { id: 'gk-mp3-intl-14-environment-climate', group: 'সংস্কৃতি, ধর্ম, রাষ্ট্র ও পরিবেশ', title: 'আন্তর্জাতিক পরিবেশগত ইস্যু, জলবায়ু সম্মেলন ও পরিবেশ সংস্থা', topics: ['MP3 International'], resources: [MP3_INTL] },
        { id: 'gk-mp3-intl-15-international-orgs', group: 'সংগঠন, অর্থনীতি, পুরস্কার, মহাবিশ্ব ও বিসিএস', title: 'আন্তর্জাতিক সংগঠনসমূহ — OIC, EU, ASEAN, SAARC, G7/G20, BRICS ও NGO', topics: ['MP3 International'], resources: [MP3_INTL] },
        { id: 'gk-mp3-intl-16-economy-banking-trade', group: 'সংগঠন, অর্থনীতি, পুরস্কার, মহাবিশ্ব ও বিসিএস', title: 'অর্থনীতি, ব্যাংক, মুদ্রা, বাণিজ্যিক ব্লক, সম্পদ ও যোগাযোগ', topics: ['MP3 International'], resources: [MP3_INTL] },
        { id: 'gk-mp3-intl-17-days-awards', group: 'সংগঠন, অর্থনীতি, পুরস্কার, মহাবিশ্ব ও বিসিএস', title: 'দিবস, বর্ষ-দশক ও আন্তর্জাতিক পুরস্কার', topics: ['MP3 International'], resources: [MP3_INTL] },
        { id: 'gk-mp3-intl-18-universe-space', group: 'সংগঠন, অর্থনীতি, পুরস্কার, মহাবিশ্ব ও বিসিএস', title: 'মহাবিশ্ব, সৌরজগৎ, সূর্যগ্রহণ-চন্দ্রগ্রহণ ও মহাকাশ অভিযান', topics: ['MP3 International'], resources: [MP3_INTL] },
        { id: 'gk-mp3-intl-19-bcs-preliminary', group: 'সংগঠন, অর্থনীতি, পুরস্কার, মহাবিশ্ব ও বিসিএস', title: 'বিসিএস প্রিলিমিনারি প্রশ্নোত্তর — আন্তর্জাতিক বিষয়াবলি', topics: ['MP3 International'], resources: [MP3_INTL] },
      ],
    },
    {
      id: 'bma-gk',
      label: '95 BMA Special GK Note',
      banglaLabel: 'Set 01–78 (20 MCQs/Set)',
      description: 'Bangladesh Affairs, International Affairs & Current Affairs (2024–25) — 1559 verified MCQs in 78 clean sets (20 MCQs/set)',
      chapters: [
        { id: 'gk-bma-set-01', group: 'Sets 01–20', title: 'Set 01 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-02', group: 'Sets 01–20', title: 'Set 02 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-03', group: 'Sets 01–20', title: 'Set 03 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-04', group: 'Sets 01–20', title: 'Set 04 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-05', group: 'Sets 01–20', title: 'Set 05 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-06', group: 'Sets 01–20', title: 'Set 06 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-07', group: 'Sets 01–20', title: 'Set 07 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-08', group: 'Sets 01–20', title: 'Set 08 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-09', group: 'Sets 01–20', title: 'Set 09 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-10', group: 'Sets 01–20', title: 'Set 10 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-11', group: 'Sets 01–20', title: 'Set 11 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-12', group: 'Sets 01–20', title: 'Set 12 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-13', group: 'Sets 01–20', title: 'Set 13 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-14', group: 'Sets 01–20', title: 'Set 14 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-15', group: 'Sets 01–20', title: 'Set 15 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-16', group: 'Sets 01–20', title: 'Set 16 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-17', group: 'Sets 01–20', title: 'Set 17 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-18', group: 'Sets 01–20', title: 'Set 18 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-19', group: 'Sets 01–20', title: 'Set 19 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-20', group: 'Sets 01–20', title: 'Set 20 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-21', group: 'Sets 21–40', title: 'Set 21 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-22', group: 'Sets 21–40', title: 'Set 22 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-23', group: 'Sets 21–40', title: 'Set 23 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-24', group: 'Sets 21–40', title: 'Set 24 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-25', group: 'Sets 21–40', title: 'Set 25 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-26', group: 'Sets 21–40', title: 'Set 26 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-27', group: 'Sets 21–40', title: 'Set 27 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-28', group: 'Sets 21–40', title: 'Set 28 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-29', group: 'Sets 21–40', title: 'Set 29 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-30', group: 'Sets 21–40', title: 'Set 30 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-31', group: 'Sets 21–40', title: 'Set 31 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-32', group: 'Sets 21–40', title: 'Set 32 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-33', group: 'Sets 21–40', title: 'Set 33 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-34', group: 'Sets 21–40', title: 'Set 34 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-35', group: 'Sets 21–40', title: 'Set 35 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-36', group: 'Sets 21–40', title: 'Set 36 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-37', group: 'Sets 21–40', title: 'Set 37 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-38', group: 'Sets 21–40', title: 'Set 38 (20 MCQs)', topics: ['Bangladesh Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-39', group: 'Sets 21–40', title: 'Set 39 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-40', group: 'Sets 21–40', title: 'Set 40 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-41', group: 'Sets 41–60', title: 'Set 41 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-42', group: 'Sets 41–60', title: 'Set 42 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-43', group: 'Sets 41–60', title: 'Set 43 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-44', group: 'Sets 41–60', title: 'Set 44 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-45', group: 'Sets 41–60', title: 'Set 45 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-46', group: 'Sets 41–60', title: 'Set 46 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-47', group: 'Sets 41–60', title: 'Set 47 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-48', group: 'Sets 41–60', title: 'Set 48 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-49', group: 'Sets 41–60', title: 'Set 49 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-50', group: 'Sets 41–60', title: 'Set 50 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-51', group: 'Sets 41–60', title: 'Set 51 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-52', group: 'Sets 41–60', title: 'Set 52 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-53', group: 'Sets 41–60', title: 'Set 53 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-54', group: 'Sets 41–60', title: 'Set 54 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-55', group: 'Sets 41–60', title: 'Set 55 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-56', group: 'Sets 41–60', title: 'Set 56 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-57', group: 'Sets 41–60', title: 'Set 57 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-58', group: 'Sets 41–60', title: 'Set 58 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-59', group: 'Sets 41–60', title: 'Set 59 (20 MCQs)', topics: ['International Affairs'], resources: [BMA_GK] },
        { id: 'gk-bma-set-60', group: 'Sets 41–60', title: 'Set 60 (20 MCQs)', topics: ['Bangla Current Affairs (2024–25)'], resources: [BMA_GK] },
        { id: 'gk-bma-set-61', group: 'Sets 61–78', title: 'Set 61 (20 MCQs)', topics: ['Bangla Current Affairs (2024–25)'], resources: [BMA_GK] },
        { id: 'gk-bma-set-62', group: 'Sets 61–78', title: 'Set 62 (20 MCQs)', topics: ['Bangla Current Affairs (2024–25)'], resources: [BMA_GK] },
        { id: 'gk-bma-set-63', group: 'Sets 61–78', title: 'Set 63 (20 MCQs)', topics: ['Bangla Current Affairs (2024–25)'], resources: [BMA_GK] },
        { id: 'gk-bma-set-64', group: 'Sets 61–78', title: 'Set 64 (20 MCQs)', topics: ['Bangla Current Affairs (2024–25)'], resources: [BMA_GK] },
        { id: 'gk-bma-set-65', group: 'Sets 61–78', title: 'Set 65 (20 MCQs)', topics: ['Bangla Current Affairs (2024–25)'], resources: [BMA_GK] },
        { id: 'gk-bma-set-66', group: 'Sets 61–78', title: 'Set 66 (20 MCQs)', topics: ['Bangla Current Affairs (2024–25)'], resources: [BMA_GK] },
        { id: 'gk-bma-set-67', group: 'Sets 61–78', title: 'Set 67 (20 MCQs)', topics: ['Bangla Current Affairs (2024–25)'], resources: [BMA_GK] },
        { id: 'gk-bma-set-68', group: 'Sets 61–78', title: 'Set 68 (20 MCQs)', topics: ['Bangla Current Affairs (2024–25)'], resources: [BMA_GK] },
        { id: 'gk-bma-set-69', group: 'Sets 61–78', title: 'Set 69 (20 MCQs)', topics: ['Bangla Current Affairs (2024–25)'], resources: [BMA_GK] },
        { id: 'gk-bma-set-70', group: 'Sets 61–78', title: 'Set 70 (20 MCQs)', topics: ['Bangla Current Affairs (2024–25)'], resources: [BMA_GK] },
        { id: 'gk-bma-set-71', group: 'Sets 61–78', title: 'Set 71 (20 MCQs)', topics: ['Bangla Current Affairs (2024–25)'], resources: [BMA_GK] },
        { id: 'gk-bma-set-72', group: 'Sets 61–78', title: 'Set 72 (20 MCQs)', topics: ['Bangla Current Affairs (2024–25)'], resources: [BMA_GK] },
        { id: 'gk-bma-set-73', group: 'Sets 61–78', title: 'Set 73 (20 MCQs)', topics: ['Bangla Current Affairs (2024–25)'], resources: [BMA_GK] },
        { id: 'gk-bma-set-74', group: 'Sets 61–78', title: 'Set 74 (20 MCQs)', topics: ['Bangla Current Affairs (2024–25)'], resources: [BMA_GK] },
        { id: 'gk-bma-set-75', group: 'Sets 61–78', title: 'Set 75 (20 MCQs)', topics: ['Bangla Current Affairs (2024–25)'], resources: [BMA_GK] },
        { id: 'gk-bma-set-76', group: 'Sets 61–78', title: 'Set 76 (20 MCQs)', topics: ['Bangla Current Affairs (2024–25)'], resources: [BMA_GK] },
        { id: 'gk-bma-set-77', group: 'Sets 61–78', title: 'Set 77 (20 MCQs)', topics: ['Bangla Current Affairs (2024–25)'], resources: [BMA_GK] },
        { id: 'gk-bma-set-78', group: 'Sets 61–78', title: 'Set 78 (19 MCQs)', topics: ['Bangla Current Affairs (2024–25)'], resources: [BMA_GK] },
      ],
    },
    {
      id: 'petrobangla-prev',
      label: 'Petrobangla Prev (Eminent)',
      description: '34 Petrobangla & Power Sector previous Bangladesh Affairs, International Affairs & General Science MCQs (451 MCQs)',
      chapters: [
        {
          id: 'gk-petrobangla-prev',
          title: 'Petrobangla Prev — GK & General Science (451 MCQs)',
          topics: ['Bangladesh Affairs', 'International Affairs', 'Energy & Power Sector', 'General Science'],
          resources: [PETRO_EMINENT],
        },
      ],
    },
    {
      id: 'buet-nondept-prev',
      label: 'BUET Based Non-Dept Prev',
      description: '18 BUET-held engineering job exams previous GK & Science MCQs (264 MCQs)',
      chapters: [
        {
          id: 'gk-buet-nondept-prev',
          title: 'BUET Non-Dept Prev — GK & General Science (264 MCQs)',
          topics: ['Bangladesh Affairs', 'International Affairs', 'Energy & Power', 'General Science'],
          resources: [BUET_NONDEPT],
        },
      ],
    },
  ],
  cse: [
    {
      id: 'software-engineering',
      label: 'Software Engineering',
      description: '150 Exam-Grade MCQs (SDLC, Agile/Scrum, SRS, Cohesion/Coupling, UML, GoF Patterns, Testing, Cyclomatic Complexity, CMMI, COCOMO, PERT, Git & REST)',
      chapters: [
        {
          id: 'cse-se-part-a-sdlc-agile',
          title: 'Part A: SDLC, Models, Agile & Scrum (Q1–Q30)',
          topics: ['Pressman', 'Brooks Law', 'TELOS', 'Waterfall', 'V-Model', 'Spiral', 'Scrum', 'XP', 'Kanban', 'RUP'],
          resources: [],
        },
        {
          id: 'cse-se-part-b-requirements-srs',
          title: 'Part B: Requirements Engineering & SRS (Q31–Q50)',
          topics: ['IEEE 830', 'Functional vs NFR', 'Ethnography', 'JAD', 'RTM', 'MoSCoW'],
          resources: [],
        },
        {
          id: 'cse-se-part-c-design-uml-patterns',
          title: 'Part C: Design, Cohesion, Coupling, UML & GoF Patterns (Q51–Q85)',
          topics: ['Cohesion', 'Coupling', 'SOLID', 'MVC', 'DFD', 'UML 2.0', 'GoF Patterns', 'Microservices'],
          resources: [],
        },
        {
          id: 'cse-se-part-d-testing-sqa-cmmi',
          title: 'Part D: Testing, Cyclomatic Complexity, SQA & CMMI (Q86–Q120)',
          topics: ['V&V', 'Stubs & Drivers', 'BVA 4n+1', 'McCabe V(G)', 'Coverage', 'SQA/SQC', 'CMMI', 'ISO 25010'],
          resources: [],
        },
        {
          id: 'cse-se-part-e-metrics-cocomo-git',
          title: 'Part E: Metrics, COCOMO, FP, PERT, Git, Maintenance & APIs (Q121–Q150)',
          topics: ['Function Points', 'COCOMO', 'PERT/CPM', 'RMMM', 'Git', 'Maintenance', 'Availability', 'REST & CI/CD'],
          resources: [],
        },
      ],
    },
    {
      id: 'petrobangla-prev',
      label: 'Petrobangla Prev (Eminent)',
      description: '19 Petrobangla & Power Sector previous Computer & ICT MCQs (86 MCQs)',
      chapters: [
        {
          id: 'cse-petrobangla-prev',
          title: 'Petrobangla Prev — Computer & ICT (86 MCQs)',
          topics: ['Computer Fundamentals', 'Networking', 'OS & DBMS', 'Cybersecurity', 'ICT'],
          resources: [PETRO_EMINENT],
        },
      ],
    },
    {
      id: 'buet-nondept-prev',
      label: 'BUET Based Non-Dept Prev',
      description: 'BUET-held engineering job exams previous Computer & ICT MCQs (4 MCQs)',
      chapters: [
        {
          id: 'cse-buet-nondept-prev',
          title: 'BUET Non-Dept Prev — Computer & ICT (4 MCQs)',
          topics: ['Computer & ICT'],
          resources: [BUET_NONDEPT],
        },
      ],
    },
  ],
};

export const PREVIOUS_PAPER_RESOURCES: { label: string; path: string }[] = [
  { label: "George's MP3 International Affairs (PDF)", path: MP3_INTL },
  { label: 'BUET Based Non-Dept MCQ (Full PDF)', path: BUET_NONDEPT },
  { label: 'Petrobangla Eminent Publication (Full Job Solution PDF)', path: PETRO_EMINENT },
  { label: '95 BMA Special GK Note (Full PDF)', path: BMA_GK },
  { label: "Phenom's IBA JS Bangla (Full Book PDF)", path: PHENOM_BAN },
  { label: '501 Sentence Completion Questions (PDF)', path: SC_502 },
  { label: 'Cliffs TOEFL Preparation Guide (Full Book PDF)', path: CLIFFS_TOEFL },
  { label: "Phenom's IBA JS English (Full Book PDF)", path: PHENOM_ENG },
  { label: 'Word Smart 1 — Set 01 (Words 01–10)', path: WS_SET1 },
  { label: 'Word Smart 1 — Complete 16 Parts Master Book', path: WS_BOOK },
  { label: 'Petrobangla AM (CSE/IT) 2024 — BUET', path: 'resource/petrobangla/petrobangla2024.pdf' },
  { label: 'PGCB AE (CSE) 2024 — BUET', path: 'resource/buet based/powergrip_buet_2024.pdf' },
  { label: 'TGTDCL AE (CSE) 2024 — BUET', path: 'resource/buet based/TGTDCL_buet_2024.pdf' },
  { label: 'BTCL JAM 2024 — BUET', path: 'resource/buet based/btcl_2024_buet.pdf' },
  { label: 'Bank IT Exams 2020–2026 (BIBM)', path: 'resource/bankspecific/bank_it_exam_2020_2026.pdf' },
];

export function resourceUrl(path: string): string {
  return '/' + path.split('/').map(encodeURIComponent).join('/');
}

export function slotOrderIndex(subject: SubjectId, chapterId: string): number {
  let i = 0;
  for (const part of SYLLABUS[subject]) {
    for (const c of part.chapters) {
      if (c.id === chapterId) return i;
      i++;
    }
  }
  return 999;
}
