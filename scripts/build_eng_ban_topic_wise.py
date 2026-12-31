#!/usr/bin/env python3
"""
Assemble Topic-by-Topic English (18 chapters in english-grammar) and
Bangla (18 chapters in bangla-topic-wise) from:
  - English: Phenom's IBA JS English (282), Prev BCS English (201),
             Petrobangla Prev (347), BUET Non-Dept Prev (73)
  - Bangla:  Phenom's IBA JS Bangla (647, exact filename mapping),
             Petrobangla Prev (308), BUET Non-Dept Prev (91)

Keeps existing english-grammar-article.json (all 60 MCQs, notes, flashcards)
intact and appends any newly-classified Article MCQs from Petrobangla & BUET
(deduplicated against existing questions).

Emits ready-to-paste syllabus blocks to scratch for exact MCQ counts.
"""
from __future__ import annotations

import json
import os
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHAPTERS_DIR = ROOT / "src" / "data" / "chapters"
CLASSIFY_DIR = Path(
    r"C:\Users\Momet\.gemini\antigravity\brain\827ad9a6-c9a8-48c3-becc-bca81b8ad48c\scratch\topic_classify"
)
SCRATCH_OUT = Path(
    r"C:\Users\Momet\.gemini\antigravity\brain\827ad9a6-c9a8-48c3-becc-bca81b8ad48c\scratch"
)

TODAY = "2027-01-01"


# ---------------------------------------------------------------------------
# Topic definitions (18 English + 18 Bangla)
# ---------------------------------------------------------------------------

ENG_TOPICS: list[dict] = [
    {
        "key": "01-article",
        "file": "english-grammar-article.json",
        "slug": "article",
        "group": "Parts of Speech & Determiners",
        "title": "01. Article (BCS + Phenom's IBA + Petrobangla + BUET + Hard Exceptions)",
        "short": "Article",
        "topics": ["A/An Sound Exceptions", "The vs Zero Article", "Primary vs Secondary Purpose", "Geography & Countries", "Hard Idioms & Traps"],
    },
    {
        "key": "02-noun-determiners",
        "file": "english-grammar-02-noun-determiners.json",
        "slug": "noun",
        "group": "Parts of Speech & Determiners",
        "title": "02. Noun, Number, Gender & Determiners",
        "short": "Noun & Determiners",
        "topics": ["Count/Non-Count Nouns", "Singular & Plural", "Gender", "Determiners (few/little/many/much)", "Collective & Abstract Nouns"],
        "rules_md": """## Quick Exam Cheat-Sheet: Noun, Number, Gender & Determiners

| Area | High-Yield Rule | Classic Exam Examples / Traps |
|---|---|---|
| **Uncountable Nouns** | Never add `-s/-es`, never use `a/an` directly | `information, furniture, luggage, baggage, advice, news, scenery, poetry, machinery, bread, hair, work` *(use `a piece of advice`)* |
| **Determiners** | Countable plural: `many, few, a few, the few, fewer, several` • Uncountable: `much, little, a little, the little, less` | `few/little` = almost none (negative) • `a few/a little` = some (positive) • `the few/the little` = all the specific ones |
| **Always Plural** | Pair/tool nouns take plural verbs unless preceded by `a pair of` | `scissors, trousers, spectacles, physics` *(singular!)*, `mathematics` *(singular!)*, `cattle, police, people, poultry` *(plural!)* |
| **Foreign Plurals** | Memorize irregular Greek/Latin singular → plural pairs | `datum → data`, `criterion → criteria`, `phenomenon → phenomena`, `crisis → crises`, `analysis → analyses`, `syllabus → syllabi`, `alumnus → alumni`, `appendix → appendices` |
| **Compound Plurals** | Pluralize the main head noun | `mothers-in-law`, `commanders-in-chief`, `passers-by`, `men-servants` *(both parts for man/woman compound)* |
| **Gender Exceptions** | Classic masculine → feminine pairs | `gander → goose`, `stallion → mare`, `ram → ewe`, `buck → doe`, `drone → bee`, `fox → vixen`, `duke → duchess`, `executor → executrix` |""",
        "summary": [
            "Uncountable nouns (advice, furniture, information, luggage, scenery, poetry, news) never take plural -s or a/an directly.",
            "Pair 'few/many/fewer' with countable plural nouns and 'little/much/less' with uncountable nouns.",
            "Watch Greek/Latin plurals: criterion→criteria, datum→data, phenomenon→phenomena, crisis→crises, radius→radii.",
            "Subjects ending in -s (physics, economics, news, politics) are singular; cattle, police, clergy, poultry are always plural.",
        ],
        "formulas": [
            "few/little = almost zero (−) • a few/a little = some (+) • the few/the little = all available.",
            "a piece of + uncountable noun (advice/information/furniture/luggage).",
            "Noun + preposition + noun → pluralize the FIRST noun (mothers-in-law, passers-by).",
            "Singular -is → plural -es (crisis→crises, axis→axes, thesis→theses).",
        ],
        "cards": [
            ("List 6 classic uncountable nouns that trap BD exam takers?", "Advice, information, furniture, luggage, baggage, scenery (also poetry, machinery, bread, news).", "Never say 'advices' or 'informations'!", "Uncountable"),
            ("Difference between 'few', 'a few', and 'the few'?", "'few' = hardly any (negative); 'a few' = some (positive); 'the few' = all the small number that exist.", "No 'a' = sad/negative • With 'a' = happy/some!", "Determiners"),
            ("Plural of criterion, phenomenon, datum, crisis?", "criteria, phenomena, data, crises.", "-on → -a • -um → -a • -is → -es!", "Foreign Plurals"),
            ("Are 'cattle', 'police', 'poultry' singular or plural?", "Always PLURAL — take plural verbs ('The cattle are grazing').", "CPPP = Cattle, Police, People, Poultry → PLURAL!", "Number"),
            ("Plural of 'mother-in-law' and 'passer-by'?", "mothers-in-law, passers-by (pluralize the core noun).", "Head noun gets the -s!", "Compound"),
            ("Feminine of gander, stallion, fox, drone?", "goose, mare, vixen, bee.", "Gander→Goose, Fox→Vixen, Drone→Bee!", "Gender"),
        ],
    },
    {
        "key": "03-pronoun",
        "file": "english-grammar-03-pronoun.json",
        "slug": "pronoun",
        "group": "Parts of Speech & Determiners",
        "title": "03. Pronoun, Relative Pronoun & Antecedent",
        "short": "Pronoun",
        "topics": ["Subject vs Object Case", "Who vs Whom", "Relative Pronouns", "Order 231 vs 123", "Indefinite & Reflexive"],
        "rules_md": """## Quick Exam Cheat-Sheet: Pronoun & Relative Pronoun

| Area | Rule | Example / Trap |
|---|---|---|
| **Pronoun Order** | Good/normal action: **2-3-1** (`You, he, and I`) • Fault/confession/guilt: **1-2-3** (`I, you, and he`) | `You, he, and I are friends.` vs `I, you, and he are to blame.` |
| **After `be` / `than` / `as`** | Formal grammar uses **subject pronoun** after `It is/was`, `than`, `as` | `It is I who called.` • `He is taller than I (am).` |
| **After Prepositions & `let` / `between`** | Always use **object pronoun** (`me, him, her, us, them`) | `between you and me` • `Let him and me go.` |
| **`who` vs `whom`** | Substitute `he/him`: `he` fits → **`who`**, `him` fits → **`whom`** | `The man who called...` • `The man whom I met...` |
| **`its` vs `it's` • `whose` vs `who's`** | Possessive pronouns NEVER take apostrophes! | `The dog wagged its tail.` • `It's (= It is) raining.` |
| **Reflexive Pronouns** | Required after `avail, exert, pride, enjoy (no obj), absent, adapt, introduce` | `He availed himself of the opportunity.` *(never omit `himself`)* |
| **One's / Each / Either** | `One` takes **`one's`** (NOT `his/her`); `each/every/either/neither` take singular `his/her` | `One should do one's duty.` |""",
        "summary": [
            "Use 2-3-1 pronoun order for positive/neutral actions and 1-2-3 for admitting faults or guilt.",
            "Always use object case after prepositions, 'between', and 'let' (between you and me, NOT I).",
            "Test who/whom by replacing with he/she (who) vs him/her (whom).",
            "'One' as subject always pairs with 'one's' (One must do one's duty).",
        ],
        "formulas": [
            "2-3-1 = normal/good • 1-2-3 = bad/guilt/plural.",
            "between / let / prep + object case (me, him, her, us, them).",
            "he/she → who • him/her → whom • his/her → whose.",
            "avail / absent / pride / enjoy (without obj) + reflexive pronoun.",
        ],
        "cards": [
            ("Correct pronoun order for 'good news' vs 'taking blame'?", "Good/normal = 2-3-1 (You, he, and I). Blame/confession/plural = 1-2-3 (I, you, and he).", "Be polite (2-3-1), take blame first (1-2-3)!", "Order"),
            ("Is it 'between you and I' or 'between you and me'?", "'between you and me' — prepositions always govern object case.", "Prep + Object!", "Case"),
            ("Fast trick to choose 'who' vs 'whom'?", "Replace with he/him: if 'he' works → WHO; if 'him' works → WHOM.", "hiM = whoM!", "Relative"),
            ("Possessive of indefinite pronoun 'one'?", "'one's' (e.g., One should keep one's promise), NOT 'his/her'.", "One → one's!", "Agreement"),
            ("Difference between 'its' and 'it's'?", "'its' = possessive (no apostrophe). 'it's' = contraction of 'it is' or 'it has'.", "Pronoun possessive = NO apostrophe!", "Trap"),
            ("Which verbs require a reflexive pronoun when no object follows?", "avail, pride, absent, exert, enjoy, resign (e.g., availed himself of the chance).", "avail oneself of!", "Reflexive"),
        ],
    },
    {
        "key": "04-adj-adv-comparison",
        "file": "english-grammar-04-adj-adv-comparison.json",
        "slug": "adj-adv",
        "group": "Parts of Speech & Determiners",
        "title": "04. Adjective, Adverb & Comparison",
        "short": "Adj, Adv & Comparison",
        "topics": ["Linking Verbs + Adj", "Hard/Hardly & Late/Lately", "Double & Latin Comparatives", "Enough / So / Such", "Comparison Traps"],
        "rules_md": """## Quick Exam Cheat-Sheet: Adjective, Adverb & Comparison

| Pattern | Rule | Example / Trap |
|---|---|---|
| **Linking Verbs** | `be, seem, appear, look, feel, smell, taste, sound, become, remain, stay` + **Adjective** (NOT adverb!) | `She feels bad.` *(not badly)* • `The rose smells sweet.` *(not sweetly)* |
| **Latin Comparatives** | `senior, junior, superior, inferior, prior, prefer, preferable` take **`to`** (NOT `than`!) and NO `more` | `He is senior to me.` *(never `more senior than me`)* |
| **Double Comparative** | `The + comparative..., the + comparative...` | `The sooner, the better.` • `The more you read, the more you learn.` |
| **`of the two`** | Use **`the + comparative`** (NOT superlative!) | `He is the better of the two players.` |
| **Tricky Adverb Pairs** | `hard` (diligently) vs `hardly` (scarcely/barely) • `late` (not on time) vs `lately` (recently) • `near` vs `nearly` (almost) | `Hardly had he arrived when...` *(negative — no extra `not`!)* |
| **`enough` Order** | `adjective/adverb + ENOUGH` • `ENOUGH + noun` | `strong enough` vs `enough money` |
| **Comparison Balance** | Compare apples to apples — use **`that of` / `those of`** | `The climate of Dhaka is hotter than that of Sylhet.` |""",
        "summary": [
            "Linking verbs (look, feel, smell, taste, sound, seem, become) take adjectives, not -ly adverbs.",
            "Latin adjectives (senior, junior, superior, inferior, prior, prefer) take 'to' instead of 'than' and never 'more'.",
            "'hardly', 'scarcely', 'barely', 'seldom', 'rarely' are negative adverbs — never pair them with 'not'.",
            "Place 'enough' AFTER adjectives/adverbs (tall enough) and BEFORE nouns (enough time).",
        ],
        "formulas": [
            "Linking Verb + ADJ (tastes good, feels bad, smells sweet).",
            "Latin Adj (senior/junior/superior/inferior/prior/prefer) + TO (no 'more', no 'than').",
            "of the two → THE + comparative (-er / more).",
            "ADJ + enough • enough + NOUN.",
        ],
        "cards": [
            ("Why is 'The soup tastes delicious' right instead of 'deliciously'?", "'taste' is a linking verb here describing the subject 'soup', so it takes an adjective.", "Linking verb = adjective!", "Linking"),
            ("Preposition after senior, junior, superior, inferior, prior, prefer?", "'to' (NEVER 'than', and NEVER 'more senior').", "Latin -ior → TO!", "Comparison"),
            ("Difference between 'hard' vs 'hardly' and 'late' vs 'lately'?", "hard = with effort; hardly = almost not. late = after expected time; lately = recently.", "-ly changes the meaning!", "Adverb Trap"),
            ("Where does 'enough' go with adjectives vs nouns?", "After adjectives/adverbs ('smart enough'), before nouns ('enough time').", "Adj-Enough-Noun!", "Order"),
            ("Fix: 'The population of Bangladesh is larger than Nepal.'", "'...larger than THAT OF Nepal.' Compare population with population.", "Singular → that of • Plural → those of!", "Logical Comp"),
            ("What goes in '___ you study, ___ you score'?", "'The more you study, the higher you score.' (The + comparative on both sides.)", "Double comp = THE on both!", "Double Comp"),
        ],
    },
    {
        "key": "05-sva",
        "file": "english-grammar-05-sva.json",
        "slug": "sva",
        "group": "Verbs, Agreement & Sentence Structure",
        "title": "05. Subject-Verb Agreement (SVA)",
        "short": "Subject-Verb Agreement",
        "topics": ["A vs The Number Of", "Either/Or & Neither/Nor", "Along With / As Well As", "Singular Indefinite Pronouns", "One Of The + Plural"],
        "rules_md": """## Quick Exam Cheat-Sheet: Subject-Verb Agreement

| Structure | Verb Form | Example |
|---|---|---|
| **`with / together with / along with / as well as / accompanied by / in addition to`** | Matches **1st subject** | `The captain, along with his crew, IS ready.` |
| **`either...or / neither...nor / not only...but also`** | Matches **nearest subject** | `Neither the teacher nor the students ARE here.` |
| **`a number of` + plural noun** | **Plural** verb | `A number of students ARE absent.` |
| **`the number of` + plural noun** | **Singular** verb | `The number of students IS increasing.` |
| **`each / every / everyone / anybody / nobody / neither / either`** | **Singular** verb | `Each of the boys HAS a pen.` |
| **`one of the` + plural noun + `who/that`** | Main verb **singular**; clause verb **plural** (usually) | `One of the books IS lost.` • `He is one of those men who WORK hard.` |
| **Time / Money / Distance as single unit** | **Singular** verb | `Ten miles IS a long distance.` • `Fifty dollars IS enough.` |
| **Fractions / `all / some / most / none + of`** | Matches the **noun after `of`** | `Half of the work IS done.` • `Half of the apples ARE rotten.` |""",
        "summary": [
            "Ignore prepositional & 'along with / as well as' phrases — match the verb to the TRUE first subject.",
            "'Either...or' and 'Neither...nor' match the verb to the CLOSER subject.",
            "'A number of' = PLURAL verb; 'The number of' = SINGULAR verb.",
            "Singular indefinite pronouns (each, every, everyone, neither, either, nobody) always take singular verbs.",
        ],
        "formulas": [
            "S1 + along with / as well as / together with + S2 → match S1.",
            "either/neither...or/nor + S2 → match S2 (nearest!).",
            "A number of + Pl = Pl verb • The number of + Pl = Sg verb.",
            "Time/Money/Distance/Weight as a unit → Singular verb.",
        ],
        "cards": [
            ("'A number of' vs 'The number of' — which takes singular?", "'THE number of' takes singular ('is'); 'A number of' takes plural ('are').", "A = many (are) • THE = one count (is)!", "SVA Classic"),
            ("Rule for 'along with', 'as well as', 'together with', 'accompanied by'?", "Verb agrees strictly with the FIRST subject (ignore the added phrase).", "First subject wins!", "Additive"),
            ("Rule for 'neither...nor' / 'either...or' / 'not only...but also'?", "Verb agrees with the subject NEAREST to the verb.", "Proximity rule!", "Correlative"),
            ("Verb for 'Fifty dollars ___ too much' or 'Five miles ___ far'?", "Singular ('is') — treated as one single amount/distance.", "Unit amount = IS!", "Amounts"),
            ("Verb for 'Each of the players ___ ready'?", "Singular ('is') — 'each' is always singular.", "Each/Every = singular!", "Indefinite"),
            ("Subtle trap: 'He is one of the boys who ___ hard.'", "Plural ('work') — relative clause describes 'the boys', not 'one'.", "'one of the + Pl + who' → Plural verb!", "Relative SVA"),
        ],
    },
    {
        "key": "06-verb-tense",
        "file": "english-grammar-06-verb-tense.json",
        "slug": "verb-tense",
        "group": "Verbs, Agreement & Sentence Structure",
        "title": "06. Right Form of Verb, Tense & Problem Verbs",
        "short": "Verb & Tense",
        "topics": ["Since & For", "Past Perfect (Before/After)", "No Sooner / Scarcely", "It Is High Time / Wish", "Lie/Lay & Rise/Raise"],
        "rules_md": """## Quick Exam Cheat-Sheet: Right Form of Verb, Tense & Problem Verbs

| Marker / Structure | Required Tense | Example |
|---|---|---|
| **`since` (point) / `for` (duration)** | Present Perfect Continuous (`have/has been + V-ing`) | `It has been raining since morning / for two hours.` |
| **Clause + `since` + Past** | Present Perfect `since` Simple Past | `Five years have passed since I met him.` |
| **Past + `since` + Past** | Past Perfect `since` Simple Past | `It was ten years since I had seen him.` |
| **`before` / `after` (2 past actions)** | `had + V3` **before** `V2` • `V2` **after** `had + V3` | `The train had left before we arrived.` |
| **`No sooner had...than` / `Hardly had...when`** | Inversion with `had + S + V3` | `No sooner had I reached than the bell rang.` |
| **`It is time / It is high time + S`** | **Simple Past (`V2`)** | `It is high time we changed our habits.` |
| **Simple Present / Future sequence** | No `will` inside `when/if/before/after/until/as soon as` clause | `Wait until he comes.` *(NOT `will come`)* |
| **Problem Verbs** | `lie–lay–lain` (recline, no obj) vs `lay–laid–laid` (put, +obj) • `rise–rose–risen` (no obj) vs `raise–raised–raised` (+obj) • `hang–hanged–hanged` (execute) vs `hang–hung–hung` (object) | `The hen laid an egg.` • `The prisoner was hanged.` |""",
        "summary": [
            "Before = had+V3 BEFORE V2; After = V2 AFTER had+V3.",
            "After 'It is high time + Subject' and present 'wish', always use Simple Past (V2 / 'were').",
            "Pair 'No sooner...than', 'Hardly/Scarcely...when/before' with inverted Past Perfect (had + S + V3).",
            "Master problem verbs: lie/lay/lain vs lay/laid/laid, rise/rose/risen vs raise/raised/raised, hanged vs hung.",
        ],
        "formulas": [
            "had+V3 + before + V2 • V2 + after + had+V3.",
            "It is high time + S + V2 (or 'to + V1' with no subject).",
            "No sooner had + S + V3 + than + S + V2.",
            "No object: lie, rise, sit • Needs object: lay, raise, set.",
        ],
        "cards": [
            ("Exact connectors for 'No sooner had', 'Hardly had', 'Scarcely had'?", "No sooner...THAN • Hardly/Scarcely...WHEN (or before). Never use 'then'!", "Sooner → THAN • Hardly/Scarcely → WHEN!", "Correlative"),
            ("Tense after 'It is high time we ___' vs 'It is high time to ___'?", "With Subject: Simple Past ('changed'). Without Subject: infinitive ('to change').", "High time + S + V2!", "Subjunctive"),
            ("'lie' (recline) vs 'lay' (place an object) — V1/V2/V3?", "lie (recline) → lay → lain (intransitive). lay (put) → laid → laid (transitive). lie (untruth) → lied → lied.", "lAy needs An object!", "Problem Verbs"),
            ("'hanged' vs 'hung'?", "hanged = executed a person by hanging. hung = suspended an object (picture, coat).", "People are hanged; pictures are hung!", "Problem Verbs"),
            ("Past + 'since' vs Present Perfect + 'since'?", "It IS / HAS BEEN 5 years since I SAW him (V2). It WAS 5 years since I HAD SEEN him (had+V3).", "Present since Past • Past since Past Perfect!", "Since"),
            ("Can you use 'will' after 'when / until / as soon as' in future time clauses?", "NO — use Simple Present ('I will call you when he arrives').", "Future main + Present time clause!", "Sequence"),
        ],
    },
    {
        "key": "07-nonfinite-subjunctive",
        "file": "english-grammar-07-nonfinite-subjunctive.json",
        "slug": "nonfinite",
        "group": "Verbs, Agreement & Sentence Structure",
        "title": "07. Gerund, Participle, Infinitive, Causative & Subjunctive",
        "short": "Non-Finite & Subjunctive",
        "topics": ["Gerund vs Participle", "Prep + V-ing Exceptions", "Causative (make/have/get/let)", "Subjunctive (suggest/demand)", "Verbs + Gerund/Infinitive"],
        "rules_md": """## Quick Exam Cheat-Sheet: Non-Finite Verbs, Causatives & Subjunctive

| Topic | Core Rule | High-Yield Examples |
|---|---|---|
| **Gerund vs Participle** | Gerund (`V-ing`) acts as a **Noun** • Participle acts as an **Adjective** | `Swimming is healthy` (Gerund) vs `a swimming boy` (Participle) |
| **`to + V-ing` Exceptions** | These end in `to` as a **preposition** → MUST take **`V-ing`**! | `look forward to, with a view to, be used to, get used to, accustomed to, addicted to, object to, confess to, dedicated to, prefer X to Y` |
| **Gerund-only Verbs** | Followed by `V-ing` (NOT `to + V1`) | `enjoy, mind, avoid, finish, admit, deny, consider, suggest, keep, postpone, practice, risk, miss, stop, can't help, worth` |
| **Causatives** | `make/let/have + person + V1` • `get + person + to V1` • `have/get + thing + V3` | `He made me laugh.` • `I got him to fix it.` • `I had my car repaired.` |
| **Mandative Subjunctive** | `insist, demand, suggest, recommend, urge, require, order, essential, vital, necessary + that + S + V1` (base form!) | `The doctor suggested that he TAKE rest.` *(NOT `takes` or `took`!)* |
| **Possessive + Gerund** | Use possessive (`my, his, John's`) before a gerund | `I appreciate YOUR helping me.` *(NOT `you`)* |""",
        "summary": [
            "Always follow 'look forward to', 'with a view to', 'used to (be/get)', 'object to', 'addicted to' with V-ing.",
            "Causatives: make/let/have + person + V1; get + person + to V1; have/get + thing + V3.",
            "Mandative subjunctive (suggest/demand/insist/important + that) always uses the bare base verb V1 (even for he/she/past!).",
            "Gerund = verbal noun; Participle = verbal adjective.",
        ],
        "formulas": [
            "look forward to / with a view to / be used to + V-ing.",
            "make/have/let + person + V1 • get + person + TO V1 • have/get + thing + V3.",
            "suggest/demand/insist/vital + that + S + (NOT) + V1 (bare!).",
            "Possessive (my/his/Tom's) + V-ing (Gerund).",
        ],
        "cards": [
            ("List 6 'to' phrases that take V-ing instead of V1?", "look forward to, with a view to, be/get used to, accustomed to, addicted to, object to.", "Preposition 'to' → V-ing!", "To + V-ing"),
            ("Causative formula for 'make', 'let', 'have', and 'get'?", "make/let/have + person + V1 | get + person + TO V1 | have/get + thing + V3.", "Only GET takes 'to + V1' for people!", "Causative"),
            ("Fix: 'The teacher insisted that Rahim attends the class.'", "'...insisted that Rahim ATTEND the class.' (Subjunctive uses bare base verb V1!)", "Demand/Suggest + that + S + base V1!", "Subjunctive"),
            ("How to form a NEGATIVE subjunctive?", "Put 'not' directly before bare V1: 'She urged that he NOT leave early.' (No 'doesn't/didn't'!)", "that + S + NOT + V1!", "Subjunctive"),
            ("Difference between 'Swimming is fun' and 'a sleeping child'?", "'Swimming' = Gerund (noun). 'sleeping' = Participle (adjective).", "Replace with 'it' → Gerund!", "Gerund"),
            ("Why 'I don't mind YOUR opening the window'?", "A noun/pronoun modifying a gerund takes the possessive case in formal grammar.", "Possessive + Gerund!", "Gerund"),
        ],
    },
    {
        "key": "08-modals-cond-conj",
        "file": "english-grammar-08-modals-cond-conj.json",
        "slug": "modals-cond",
        "group": "Verbs, Agreement & Sentence Structure",
        "title": "08. Modals, Conditionals & Conjunctions",
        "short": "Modals, Conditionals & Conj.",
        "topics": ["0/1/2/3/Mixed Conditionals", "Had + S + V3 Inversion", "Would Rather / Had Better", "Modals + Have + V3", "Lest / Unless / Although"],
        "rules_md": """## Quick Exam Cheat-Sheet: Modals, Conditionals & Conjunctions

| Conditional Type | `If` Clause | Main Clause |
|---|---|---|
| **Zero (Universal Truth)** | Simple Present | Simple Present |
| **1st (Real Possible)** | Simple Present | `will / can / may + V1` |
| **2nd (Unreal Present)** | Simple Past (`were` for all!) | `would / could / might + V1` |
| **3rd (Unreal Past)** | Past Perfect (`had + V3`) | `would / could / might + have + V3` |
| **Inverted 3rd** | `Had + S + V3` *(drop `if`!)* | `would / could / might + have + V3` |

| Modal / Conjunction | Exact Rule | Trap |
|---|---|---|
| **`lest`** | Always followed by **`should / might + V1`** | **NO `not`!** (`Walk fast lest you should miss the bus.`) |
| **`had better` / `would rather`** | `had better + V1` • `would rather + V1 ... than V1` • `would rather + S + V2` | Never write `had better to go`! |
| **`unless`** | Means `if...not` → NO extra `not` in the `unless` clause | `Unless you work hard, you will fail.` |
| **`both...and` / `not only...but also`** | Strict parallel pairs; `neither...nor`, `either...or` | Never mix `both...as well as`! |
| **`although / though`** | **NEVER** use `but` in the same sentence! *(use comma or `yet`)* | `Though he is poor, he is honest.` |""",
        "summary": [
            "Master all 3 conditionals: Present→will+V1, Past(were)→would+V1, Had+V3→would have+V3.",
            "Inverted 3rd conditional drops 'if': 'Had I known..., I would have helped.'",
            "'lest' always takes 'should + V1' with NO negative 'not'; 'unless' already means 'if not'.",
            "Never pair 'although/though' with 'but', and always follow 'had better' with bare V1.",
        ],
        "formulas": [
            "If + V1 → will+V1 | If + V2/were → would+V1 | If + had+V3 → would have+V3.",
            "Had + S + V3 = If + S + had + V3.",
            "lest + S + should + V1 (NO 'not'!).",
            "Though/Although + clause , clause (NO 'but'!).",
        ],
        "cards": [
            ("3rd conditional & its inverted form?", "If + S + had + V3 → S + would/could/might + have + V3. Inverted: 'Had I known, I would have gone.'", "Drop 'if', pull 'Had' forward!", "Conditional"),
            ("In unreal 2nd conditional, 'If I was' or 'If I were'?", "Always 'If I WERE' (for I/he/she/it/they in formal exams).", "Unreal = always WERE!", "Conditional"),
            ("Exact verb structure after 'lest'?", "'lest + subject + should/might + V1' (NO 'not' because lest is already negative).", "lest = should (no not!)", "Conjunction"),
            ("Difference between 'would rather + V1' vs 'would rather + Subject'?", "No new subject: bare V1 ('would rather stay'). New subject: Simple Past ('would rather you stayed').", "Different subject → shift to V2!", "Modals"),
            ("What follows 'had better'?", "Always bare base verb V1 (NEVER 'to + V1', NEVER past meaning — it gives present/future advice!).", "had better + V1!", "Modals"),
            ("Why is 'Although he studied hard, but he failed' wrong?", "Never pair 'although/though' with 'but' — remove 'but' (use a comma).", "Though + NO but!", "Conjunction"),
        ],
    },
    {
        "key": "09-voice-narration",
        "file": "english-grammar-09-voice-narration.json",
        "slug": "voice-narration",
        "group": "Verbs, Agreement & Sentence Structure",
        "title": "09. Active/Passive Voice & Narration (Speech)",
        "short": "Voice & Narration",
        "topics": ["Passive Prep Exceptions", "Imperative & Interrogative Passive", "Quasi-Passive & Factitive", "Direct to Indirect Tense Shift", "Time/Place Changes"],
        "rules_md": """## Quick Exam Cheat-Sheet: Voice & Narration

| Voice Pattern | Active | Passive Rule |
|---|---|---|
| **Non-`by` Prepositions** | `know, annoy, surprise, satisfy, fill, cover, marry` | `known TO`, `annoyed WITH (person) / AT (thing)`, `surprised AT`, `satisfied WITH`, `filled WITH`, `married TO`, `seized WITH` |
| **Imperative** | `Do it.` / `Don't touch it.` | `Let it be done.` / `Let it not be touched.` |
| **Modal / Infinitive** | `He must do it.` / `He is to do it.` | `It must be done by him.` / `It is to be done by him.` |
| **`Who` / `Whom` Question** | `Who wrote it?` / `Whom did you call?` | `By whom was it written?` / `Who was called by you?` |
| **Quasi-Passive** | `Honey tastes sweet.` / `The book is printing.` | `Honey is sweet when it is tasted.` / `The book is being printed.` |

| Narration Shift (Past Reporting Verb) | Direct | Indirect |
|---|---|---|
| **Tenses** | `V1` → `V2` • `am/is/are` → `was/were` • `V2` → `had+V3` • `will/can/may` → `would/could/might` | *(NO tense shift for universal truths!)* |
| **Time/Place** | `today→that day`, `tomorrow→the next day`, `yesterday→the previous day`, `now→then`, `here→there`, `ago→before` | Interrogative uses **`if/whether`** (no `that`!) + **statement order (`S + V`)** |""",
        "summary": [
            "Memorize non-'by' passive prepositions: known TO, annoyed WITH/AT, surprised AT, filled WITH, satisfied WITH, married TO.",
            "'Who...' active questions become 'By whom + aux + S + V3?' in passive.",
            "In indirect questions, drop 'that', use 'if/whether' (for yes/no), and ALWAYS switch to statement order (S + V).",
            "Do NOT shift tense for universal truths or scientific facts in indirect speech.",
        ],
        "formulas": [
            "Passive core = appropriate BE + V3.",
            "Who → By whom • Whom → Who.",
            "Imperative passive = Let + Object + be + V3.",
            "Indirect Question = asked + (if/whether/wh-) + Subject + Verb (NO aux-inversion!).",
        ],
        "cards": [
            ("Passive preposition for: know, surprise, satisfy, fill, marry?", "known TO • surprised AT • satisfied WITH • filled WITH • married TO.", "Not every passive uses 'by'!", "Passive Prep"),
            ("Passive of 'Who taught you English?'?", "'By whom were you taught English?' (or 'By whom was English taught to you?').", "Who → By whom!", "Voice"),
            ("Passive of 'Honey tastes sweet' (quasi-passive)?", "'Honey is sweet when it is tasted.'", "Subject + be + adj + when + it is + V3!", "Quasi-Passive"),
            ("Change 'He said to me, \"Are you ready?\"' to indirect speech.", "'He asked me if/whether I was ready.' (No 'that', statement order S+V!)", "Yes/No Q → if/whether + S + V!", "Narration"),
            ("When does the tense NOT change even if the reporting verb is past?", "Universal truths, habitual facts, historical facts (e.g., 'He said that the earth is round').", "Truth stays Present!", "Narration"),
            ("Indirect form of 'yesterday', 'tomorrow', 'ago', 'now'?", "the previous day, the next/following day, before, then.", "Time words step backward!", "Narration"),
        ],
    },
    {
        "key": "10-clause-phrase-syntax",
        "file": "english-grammar-10-clause-phrase-syntax.json",
        "slug": "clause-syntax",
        "group": "Verbs, Agreement & Sentence Structure",
        "title": "10. Clauses, Phrases, Transformation, Inversion & Parts of Speech",
        "short": "Clauses, Phrases & Syntax",
        "topics": ["Noun/Adj/Adv Clauses", "Simple/Complex/Compound", "Negative Inversion", "Embedded & Tag Questions", "Parts of Speech ID"],
        "rules_md": """## Quick Exam Cheat-Sheet: Clauses, Phrases, Inversion, Tags & Parts of Speech

| Concept | Quick Test / Rule | Example |
|---|---|---|
| **Noun Clause** | Replace the entire clause with **`it`** / **`something`** | `I know that he is honest.` (`I know IT.`) |
| **Adjective Clause** | Describes a **noun** right before it (`who, which, that, where`) | `The book that I bought is lost.` |
| **Adverbial Clause** | Answers *when, where, why, how, condition, contrast* | `He came when I called.` |
| **Negative Inversion** | Starting with `Hardly, Scarcely, Seldom, Rarely, Never, Little, Not only, Only after` → **`Aux + S + V`** | `Seldom HAVE I seen such courage.` |
| **Embedded Question** | Question inside a statement → **`S + V` order** (NO inversion!) | `Can you tell me where he lives?` *(NOT `where does he live?`)* |
| **Tag Questions** | Positive → negative tag; Negative (`hardly, seldom, never, few, little`) → positive tag | `I am late, aren't I?` • `He seldom comes, does he?` • `Let's go, shall we?` |
| **Parts of Speech by Position** | Function in sentence decides part of speech, NOT spelling! | `He runs fast` (adverb) vs `a fast train` (adj) vs `keep a fast` (noun) |""",
        "summary": [
            "Clause identification test: replace with 'it' → Noun Clause; modifies preceding noun → Adj Clause; shows time/reason/condition → Adv Clause.",
            "Negative adverbs at the start of a sentence ALWAYS trigger auxiliary-subject inversion ('Never have I...').",
            "Embedded questions use statement order ('Do you know what time it is?', NOT 'is it').",
            "Tag question traps: 'I am → aren't I?', 'Let's → shall we?', 'Everybody/Nobody → they', negative adverbs → positive tag.",
        ],
        "formulas": [
            "Replace with 'it' = Noun Clause • Modifies noun = Adj Clause.",
            "Neg Adverb at start → Aux + S + V (Inversion).",
            "Embedded Q → wh- + Subject + Verb.",
            "I am → aren't I? • Let's → shall we? • Imperative → will you?",
        ],
        "cards": [
            ("Fastest test to identify a Noun Clause?", "Replace the whole clause with 'it' or 'something' — if grammatical, it's a Noun Clause!", "Sub 'it' → Noun!", "Clauses"),
            ("Difference between a Clause and a Phrase?", "A Clause has its own Subject + Finite Verb; a Phrase does NOT.", "Clause = S + finite V!", "Syntax"),
            ("Fix: 'Never I have seen such a mess.'", "'Never HAVE I seen such a mess.' (Negative adverb at start forces inversion!)", "Neg Front → Aux before S!", "Inversion"),
            ("Fix: 'Do you know where does he live?'", "'Do you know where he lives?' (Embedded question uses normal S+V order!)", "Inside a Q → normal S+V!", "Embedded Q"),
            ("Tag questions for: 'I am', 'Let's go', 'Nobody called', 'He hardly works'?", "aren't I? • shall we? • did they? • does he?", "4 classic BCS/IBA tag traps!", "Tag Q"),
            ("How to identify Part of Speech of a word like 'fast' or 'well'?", "Check what it modifies: noun → Adj; verb/adj/adv → Adv; subject/object → Noun.", "Function > Spelling!", "Parts of Speech"),
        ],
    },
    {
        "key": "11-preposition",
        "file": "english-grammar-11-preposition.json",
        "slug": "preposition",
        "group": "Prepositions, Correction & Usage",
        "title": "11. Prepositions & Appropriate Prepositions",
        "short": "Prepositions",
        "topics": ["Die of/from/for/by", "In/On/At Time & Place", "Abide/Comply/Adhere", "Consist of/in & Deal in/with", "No-Preposition Verbs"],
        "rules_md": """## Quick Exam Cheat-Sheet: Prepositions & Appropriate Prepositions

| Group | Exact Prepositions | Memory Hook |
|---|---|---|
| **`die`** | **`of`** (disease), **`from`** (over-eating/injury/cause), **`for`** (country/cause), **`by`** (violence/accident) | Disease = **of** • Cause = **from** • Sacrifice = **for** |
| **`agree / angry / annoyed`** | **`with`** (person), **`to`** (proposal/plan), **`at`** (thing/behavior), **`on`** (topic) | **With** person • **To** proposal • **On** point |
| **`abide / comply / adhere`** | `abide **by**`, `comply **with**`, `adhere **to**`, `conform **to**` | A-by, C-with, Ad-to! |
| **`consist / deal`** | `consist **of**` (made of) • `consist **in**` (lies in) • `deal **in**` (trade) • `deal **with**` (handle) | Made **of** • Lies **in** • Trade **in** • Handle **with** |
| **Time & Place** | **`at`** (exact clock/small spot) • **`on`** (day/date/surface) • **`in`** (month/year/enclosed) • **`by`** (deadline) | `at 5 pm`, `on Monday`, `in May`, `by Friday` |
| **NO Preposition Verbs!** | `discuss, describe, resemble, enter (room), marry, reach, order, resign (post), emphasize, comprise` | `discussed the plan` *(NOT `about`!)* • `resembles his father` *(NOT `to`!)* |""",
        "summary": [
            "Master 'die': of (disease), from (external cause/overwork), for (country), by (accident/poison/violence).",
            "Memorize fixed pairs: abide by, comply with, adhere to, refrain from, abstain from, proficient in, fond of, proud of, blind to/of.",
            "Distinguish 'consist of' (composed of) vs 'consist in' (lies in), 'deal in' (business) vs 'deal with' (tackle).",
            "Never add extra prepositions after transitive verbs like discuss, resemble, enter, emphasize, comprise, order, marry.",
        ],
        "formulas": [
            "agree/angry WITH person • TO proposal • ON matter.",
            "abide BY • comply WITH • adhere TO • refrain/abstain FROM.",
            "consist OF (parts) vs IN (essence) • deal IN (goods) vs WITH (problem).",
            "ZERO prep: discuss, describe, resemble, enter, emphasize, order, reach.",
        ],
        "cards": [
            ("Four uses of 'die + preposition'?", "die OF (disease) • die FROM (cause/injury/overeating) • die FOR (country/noble cause) • die BY (accident/violence/poison).", "OF disease, FROM cause, FOR country, BY violence!", "Die"),
            ("'blind ___ one eye' vs 'blind ___ his son's faults'?", "blind OF one eye (physical) • blind TO faults (ignorant/ignoring).", "OF eye • TO fault!", "Fixed Prep"),
            ("'consist OF' vs 'consist IN'?", "'consist OF' = composed of parts. 'consist IN' = lies in/essence (e.g., Happiness consists in contentment).", "Parts = OF • Essence = IN!", "Pairs"),
            ("'abide ___', 'comply ___', 'adhere ___', 'abstain ___'?", "abide BY, comply WITH, adhere TO, abstain FROM.", "4 ultra-common BD job exam pairs!", "Fixed Prep"),
            ("Fix: 'We discussed about the matter and he resembles to his father.'", "'We discussed the matter and he resembles his father.' (NO 'about', NO 'to'!)", "discuss/resemble/emphasize/order = NO prep!", "Zero Prep"),
            ("'between' vs 'among' and 'since' vs 'for'?", "between (2 or distinct items) vs among (3+ group) • since (point in time) vs for (duration).", "Point = since • Length = for!", "Core Prep"),
        ],
    },
    {
        "key": "12-correction-parallel",
        "file": "english-grammar-12-correction-parallel.json",
        "slug": "correction-parallel",
        "group": "Prepositions, Correction & Usage",
        "title": "12. Sentence Correction, Parallelism, Modifiers & Redundancy",
        "short": "Correction & Parallelism",
        "topics": ["Parallel Structure", "Dangling Modifiers", "Redundancy Blacklist", "Pinpoint Error Detection", "Word Order & Clarity"],
        "rules_md": """## Quick Exam Cheat-Sheet: Sentence Correction, Parallelism & Style

| Error Type | What to Spot | Fixed Example |
|---|---|---|
| **Parallelism** | Items joined by `and, or, but, both...and, either...or, not only...but also` must share **identical grammatical form** | `She likes reading, swimming, and hiking.` *(all `-ing`!)* |
| **Dangling Modifier** | Opening participle phrase MUST modify the **very first noun after the comma** | `Walking home, I saw a deer.` *(NOT `Walking home, a deer ran...`)* |
| **Redundancy Blacklist** | Remove duplicate words carrying the same meaning! | `return` *(not back)*, `repeat` *(not again)*, `revert` *(not back)*, `advance` *(not forward)*, `sufficient` *(not enough)*, `consensus` *(not of opinion)*, `twin` *(not two)*, `reason is that` *(not because)* |
| **`the reason...is because`** | Always replace `because` with **`that`**! | `The reason he failed is that he didn't study.` |
| **Pronoun Shift / Ambiguity** | Keep pronoun person & number consistent across the sentence | `If ONE studies hard, ONE succeeds.` *(not `you`!)* |
| **Double Negatives** | Never pair `hardly/scarcely/seldom/barely` with `not/no/nothing` | `I could hardly see anything.` *(not `nothing`!)* |""",
        "summary": [
            "Check Parallelism first on every list and correlative pair (and, or, both...and, not only...but also).",
            "After an opening participle phrase ('Having finished...'), the subject RIGHT after the comma must be the doer!",
            "Cut redundant pairs: return back, repeat again, advance forward, consensus of opinion, revert back, reason is because.",
            "In pinpoint error detection, always scan: SVA → Verb tense → Pronoun → Parallelism → Preposition → Redundancy.",
        ],
        "formulas": [
            "Correlative A ... B → A and B must have identical part of speech/structure.",
            "Modifier , Subject → Subject MUST perform the modifier action.",
            "The reason is THAT (never 'because').",
            "Redundancy cuts: return(back), repeat(again), revert(back), consensus(of opinion).",
        ],
        "cards": [
            ("Fix: 'Walking along the road, a car hit Rahim.'", "'Walking along the road, Rahim was hit by a car.' (Otherwise the car is walking!)", "Who did it? Put them right after the comma!", "Dangling"),
            ("Fix: 'He is not only smart but also works hard.'", "'He not only is smart but also works hard.' (Or 'He is not only smart but also hardworking.')", "Keep grammar shape identical!", "Parallelism"),
            ("6 classic redundant phrases to eliminate in IBA/TOEFL?", "return back, repeat again, revert back, advance forward, reason is because, consensus of opinion.", "Say it once!", "Redundancy"),
            ("What follows 'The reason why...'?", "'...is THAT...' (NEVER '...is because...'!).", "reason is THAT!", "Correction"),
            ("In pinpoint error detection, top 5 things to check first?", "1) Subject-Verb Agreement, 2) Tense & sequence, 3) Pronoun ref/case, 4) Parallelism, 5) Preposition/Modifier.", "SVA → Tense → Pro → Par → Prep!", "Strategy"),
            ("Fix: 'Because he was ill, so he could not attend.'", "Remove 'so': 'Because he was ill, he could not attend.' (Never use 'because + so' together!)", "1 connector for 2 clauses!", "Correction"),
        ],
    },
    {
        "key": "13-spelling-confusing",
        "file": "english-grammar-13-spelling-confusing.json",
        "slug": "spelling",
        "group": "Prepositions, Correction & Usage",
        "title": "13. Spelling & Confusing Words",
        "short": "Spelling & Confusing",
        "topics": ["Double-Letter Traps", "ie / ei Rule", "Confusing Homophones", "Noun vs Verb Pairs", "High-Frequency BCS Words"],
        "rules_md": """## Quick Exam Cheat-Sheet: Spelling & Confusing Words

| Category | Must-Memorize Correct Spellings / Pairs |
|---|---|
| **Double-Letter Traps** | `accommodate` (2c, 2m), `committee` (2m, 2t, 2e), `embarrass` (2r, 2s), `millennium` (2l, 2n), `occasion` (2c, 1s), `occurrence` (2c, 2r), `possession` (4s), `recommend` (1c, 2m), `parallel` (2l middle, 1l end), `broccoli`, `bureaucracy` |
| **Famous BCS Favorites** | `lieutenant`, `maintenance`, `questionnaire`, `entrepreneur`, `miscellaneous`, `sovereignty`, `conscientious`, `bouquet`, `diarrhoea / diarrhea`, `encyclopedia`, `tsunami`, `personnel`, `privilege`, `separate` |
| **Classic `i` before `e`** | `believe, achieve, friend, niece` • **except after `c`**: `receive, deceive, perceive, ceiling` • **Exceptions**: `weird, seize, leisure, foreign, height, neither` |
| **Confusing Pairs** | `affect` (verb) vs `effect` (noun/bring about) • `advice` (n) vs `advise` (v) • `practice` (n) vs `practise` (v) • `principle` (rule) vs `principal` (head/main) • `compliment` (praise) vs `complement` (complete) • `stationary` (still) vs `stationery` (pen/paper) • `allusion` (hint) vs `illusion` (mirage) • `emigrate` (exit) vs `immigrate` (enter) |""",
        "summary": [
            "Break killer spellings into chunks: lie-u-ten-ant, ac-com-mo-date, com-mit-tee, main-te-nance, sep-a-rate.",
            "Remember '-ce' = Noun (advice, practice, licence) and '-se' = Verb (advise, practise, license) in British/BD exams.",
            "StationEry = pEn/papEr; stationAry = stAnding still; princiPal = your PAL (headmaster); princiPle = ruLe.",
            "Affect is usually a Verb (influence); Effect is usually a Noun (result).",
        ],
        "formulas": [
            "accommodate (cc+mm) • embarrass (rr+ss) • recommend (c+mm) • occasion (cc+s).",
            "StationEry = pEn • PrinciPle = ruLe • CompleMent = coMplete.",
            "Advice (N) / Advise (V) • Practice (N) / Practise (V).",
            "Emigrate = Exit country • Immigrate = In to country.",
        ],
        "cards": [
            ("Spell these 5 ultra-common BD exam words?", "lieutenant, accommodate, committee, maintenance, separate (remember 'a rat' inside separate!).", "Lie-u-ten-ant • cc+mm • mm+tt+ee • sep-A-rat-e!", "Spelling"),
            ("Mnemonic for 'stationery' vs 'stationary'?", "stationERy = papER / pEn. stationAry = stAnding still.", "E for papER, A for At rest!", "Confusing"),
            ("'principal' vs 'principle'?", "principal = head/chief/pal/loan sum. principle = moral rule/law.", "PrinciPAL is your headmaster • PrinciPLE is a ruLE!", "Confusing"),
            ("'affect' vs 'effect'?", "affect = verb (to influence). effect = noun (result/impact) — rarely verb meaning 'bring about'.", "A = Action (verb) • E = End result (noun)!", "Confusing"),
            ("'compliment' vs 'complement'?", "compliment = praise. complement = completes/matches well.", "complEment = complEtes!", "Confusing"),
            ("'advice' vs 'advise'?", "advice = noun ('some advice'). advise = verb ('I advise you').", "C = noun (iCe) • S = verb!", "N/V Pair"),
        ],
    },
    {
        "key": "14-syn-ant",
        "file": "english-grammar-14-syn-ant.json",
        "slug": "syn-ant",
        "group": "Vocabulary, Idioms & Comprehension",
        "title": "14. Synonyms & Antonyms",
        "short": "Synonyms & Antonyms",
        "topics": ["Root & Prefix Clues", "Tone Elimination (+/−)", "High-Yield Exam Vocab", "Nuance & Intensity"],
        "rules_md": """## Quick Exam Cheat-Sheet: Solving Synonyms & Antonyms Fast

| Root / Prefix | Meaning | Common Exam Examples |
|---|---|---|
| **`ben / bon`** | good | `benevolent, benign, benefactor, bonanza` |
| **`mal / mis`** | bad / evil | `malevolent, malicious, malign, misanthrope` |
| **`eu / cac`** | good / bad sound | `eulogy, euphemism, euphony` vs `cacophony` |
| **`amb / equiv`** | both / unclear | `ambiguous, ambivalent, equivocal` |
| **`brev / luc / vor`** | short / light / eat | `brevity, lucid, elucidate, voracious` |
| **`pan / omni / poly`** | all / many | `panacea, omniscient, omnipresent, polyglot` |
| **`a- / in- / un- / dis-`** | negation / opposite | `apathy (no feeling), atypical, innocuous (harmless), disparate` |

> **Exam Elimination Trick:** First label the target word **`+` (positive), `−` (negative), or `0` (neutral)**. For **Synonyms**, cross out opposite-polarity options; for **Antonyms**, look for the lone option with the **opposite sign**! Also match **part of speech** (adj → adj, verb → verb).""",
        "summary": [
            "Always read the instruction carefully: SYNONYM (same) vs ANTONYM (opposite) — don't lose easy marks by flipping!",
            "Tag polarity (+ / − / 0) and part of speech to instantly eliminate 2–3 distractors.",
            "Use Latin/Greek roots (ben-, mal-, eu-, omni-, pan-, luc-, brev-, ambi-) to crack unfamiliar words.",
            "Cross-link every tough word here directly with your Word Smart 1 sets (Sets 01–87)!",
        ],
        "formulas": [
            "Step 1: Confirm SYN vs ANT • Step 2: Check Part of Speech • Step 3: Check +/− Tone.",
            "ben/eu = good (+) • mal/cac/mis = bad (−).",
            "ambi/equiv = unclear • lucid/candid = clear/honest.",
            "a-/an- = without (apathy = without feeling, amorphous = shapeless).",
        ],
        "cards": [
            ("Meaning of roots: ben-, mal-, eu-, cac-?", "ben- = good; mal- = bad; eu- = good/pleasant; cac- = harsh/bad.", "Ben (+) vs Mal (−) • Eu (+) vs Cac (−)!", "Roots"),
            ("3-step elimination strategy for tough Synonym/Antonym MCQs?", "1) Verify SYN vs ANT, 2) Match Part of Speech, 3) Match/flip +/− polarity.", "POS + Polarity kills distractors!", "Strategy"),
            ("Meaning of 'ambiguous', 'equivocal', and 'lucid'?", "ambiguous/equivocal = unclear, having double meaning. lucid = clear, easy to understand.", "Exact opposite pair!", "Vocab"),
            ("Difference between 'apathy', 'empathy', and 'antipathy'?", "apathy = no feeling/indifference; empathy = shared feeling; antipathy = strong dislike.", "a- (none), em- (in), anti- (against)!", "Prefixes"),
            ("Meaning of 'ubiquitous', 'ephemeral', and 'pragmatic'?", "ubiquitous = everywhere; ephemeral = short-lived; pragmatic = practical/realistic.", "3 top IBA/BCS words!", "High-Yield"),
        ],
    },
    {
        "key": "15-idioms-phrasal",
        "file": "english-grammar-15-idioms-phrasal.json",
        "slug": "idioms-phrasal",
        "group": "Vocabulary, Idioms & Comprehension",
        "title": "15. Idioms, Phrases, Proverbs & Group Verbs",
        "short": "Idioms & Group Verbs",
        "topics": ["Classic Idioms", "Core Group Verbs (put/call/give/look/take)", "Proverbs", "Figurative vs Literal Traps"],
        "rules_md": """## Quick Exam Cheat-Sheet: Group Verbs (Phrasal Verbs) & Idiom Strategy

| Base Verb | Must-Memorize Phrasal Meanings |
|---|---|
| **`call`** | `call off` (cancel), `call on` (visit person), `call at` (visit place), `call in` (summon), `call for` (demand/require), `call up` (remember/phone) |
| **`put`** | `put off` (postpone), `put out` (extinguish), `put up with` (tolerate), `put down` (suppress/write), `put on` (wear), `put aside` (save) |
| **`give`** | `give up` (quit), `give in` (surrender), `give away` (distribute/reveal), `give off` (emit smell/gas), `give out` (run out/exhaust) |
| **`look`** | `look after` (care for), `look into` (investigate), `look down upon` (despise), `look up` (search word), `look up to` (respect), `look forward to` (+V-ing!) |
| **`take`** | `take after` (resemble), `take off` (leave ground/remove), `take over` (assume control), `take aback` (surprise), `take down` (write) |
| **`bring`** | `bring about` (cause), `bring up` (raise child/topic), `bring out` (publish), `bring down` (reduce) |

> Pair this drill directly with your **Visual Idioms & Phrases Deck** (`Sets 01–06`) for origin stories and hard IBA MCQs!""",
        "summary": [
            "Master the 6 powerhouse phrasal verb families: call, put, give, look, take, bring — they appear in almost every exam.",
            "Distinguish 'call off' (cancel) vs 'put off' (postpone) vs 'put out' (extinguish) vs 'put up with' (tolerate).",
            "For idioms, avoid the literal-meaning distractor — look for the figurative meaning.",
            "Review Visual Idioms Sets 01–06 alongside this combined previous-exam question bank.",
        ],
        "formulas": [
            "call off = CANCEL • put off = POSTPONE • put out = EXTINGUISH.",
            "put up with = TOLERATE • look down upon = DESPISE • look into = INVESTIGATE.",
            "give in = SURRENDER • give up = QUIT • give off = EMIT.",
            "take after = RESEMBLE • bring up = RAISE • bring about = CAUSE.",
        ],
        "cards": [
            ("Distinguish: call off, put off, put out, put up with?", "call off = cancel • put off = postpone • put out = extinguish • put up with = tolerate.", "4 top phrasal verb traps!", "Phrasal"),
            ("Distinguish: call on, call at, call for, call in?", "call on = visit person • call at = visit place • call for = demand • call in = summon.", "On person, At place!", "Phrasal"),
            ("Distinguish: give up, give in, give away, give off?", "give up = quit • give in = yield/surrender • give away = distribute/reveal • give off = emit.", "Give in = surrender!", "Phrasal"),
            ("Distinguish: look after, look into, look up to, look down upon?", "care for • investigate • respect • despise.", "Up to = admire • Down upon = scorn!", "Phrasal"),
            ("What does 'take after' mean? Does it take a preposition?", "'take after' = resemble an older relative (She takes after her mother). Note: 'resemble' itself takes NO preposition!", "take after = resemble!", "Trap"),
        ],
    },
    {
        "key": "16-oneword-analogy-trans",
        "file": "english-grammar-16-oneword-analogy-trans.json",
        "slug": "oneword-analogy",
        "group": "Vocabulary, Idioms & Comprehension",
        "title": "16. One-Word Substitution, Analogy & Translation",
        "short": "One-Word, Analogy & Trans.",
        "topics": ["One-Word Suffixes (-phobia/-cide/-logy)", "Analogy Bridge Sentences", "Idiomatic Translation", "Active Voice & Tense Fidelity"],
        "rules_md": """## Quick Exam Cheat-Sheet: One-Word Substitution, Analogy & Translation

| One-Word Root | Meaning | Key Examples |
|---|---|---|
| **`-cide`** | killing | `homicide` (human), `patricide` (father), `matricide` (mother), `fratricide` (brother), `regicide` (king), `infanticide` |
| **`-phobia / -phile`** | fear / love | `claustrophobia` (enclosed), `xenophobia` (foreigners), `bibliophile` (books), `philanthropist` (mankind) |
| **`-cracy / -archy`** | rule | `democracy, autocracy, bureaucracy, oligarchy (few), plutocracy (wealthy), anarchy (no rule), theocracy (religion)` |
| **`-ist / -logist`** | person / specialist | `misanthrope` (hates people), `misogynist` (hates women), `polyglot` (many languages), `omniscient` (all-knowing) |

| Analogy Strategy | Build a **tight, exact bridge sentence** between `A : B`, keep the **exact order** & **part of speech** (`Worker : Tool`, `Cause : Effect`, `Degree`, `Part : Whole`, `Lack of`). |
|---|---|
| **Translation Strategy** | Match **tense** (করেছি = Present Perfect; করছিলাম = Past Cont.), **voice**, and **idiomatic English** — reject word-for-word literal translations! |""",
        "summary": [
            "Master Greek/Latin roots for One-Word Substitution: -cide (kill), -phobia (fear), -cracy/-archy (rule), -phil (love), mis- (hate).",
            "For Analogies, always build a short, specific bridge sentence connecting Word A to Word B in exact order.",
            "For Bangla↔English Translation, preserve exact tense, subject, and natural English idioms — avoid literal word-for-word traps.",
        ],
        "formulas": [
            "-cide = kill • -phobia = fear • -phile = love • -cracy = rule • mis- = hate.",
            "Analogy: Exact sentence bridge + Same order + Same part of speech.",
            "Translation: Match Tense → Subject → Idiomatic phrasing.",
        ],
        "cards": [
            ("Distinguish: misanthrope, philanthropist, misogynist, polyglot?", "misanthrope = hates humans; philanthropist = loves/helps humans; misogynist = hates women; polyglot = speaks many languages.", "mis- = hate • phil- = love • anthrop = human • gyn = woman!", "One-Word"),
            ("Distinguish: oligarchy, plutocracy, theocracy, anarchy?", "rule by a few • rule by wealthy • rule by religion/priests • absence of government.", "pluto = wealth • theo = god • an- = none!", "Government"),
            ("Difference between 'optimist', 'pessimist', 'agnostic', 'atheist'?", "optimist (bright side), pessimist (dark side), agnostic (unsure if God exists), atheist (denies God).", "a-theist = no God • a-gnostic = not knowing!", "Belief"),
            ("Golden rule for solving Analogy questions?", "Make one exact, narrow sentence linking Pair 1 (e.g., 'A scalpel is a tool used by a surgeon'), then test Pair 2 in the SAME order.", "Bridge + Order + POS!", "Analogy"),
            ("Top trap in Bangla-to-English translation?", "Word-for-word literal translation or wrong tense (e.g., 'দুই ঘণ্টা ধরে বৃষ্টি হচ্ছে' → 'It has been raining for two hours', NOT 'is raining').", "Check Tense & Idiom!", "Translation"),
        ],
    },
    {
        "key": "17-fill-completion",
        "file": "english-grammar-17-fill-completion.json",
        "slug": "fill-completion",
        "group": "Vocabulary, Idioms & Comprehension",
        "title": "17. Fill in the Blanks & Sentence Completion",
        "short": "Fill & Completion",
        "topics": ["Contrast Signals (but/although/yet)", "Support Signals (and/because/therefore)", "Double-Blank Logic", "Contextual Vocabulary"],
        "rules_md": """## Quick Exam Cheat-Sheet: Vocabulary Fill in the Blanks & Sentence Completion

| Signal Type | Trigger Words | Logic Rule |
|---|---|---|
| **Contrast / Reversal** | `although, though, despite, in spite of, however, yet, but, whereas, nevertheless, paradoxically, instead of` | Blank polarity **FLIPS** the clue (`+` ↔ `−`) |
| **Support / Cause-Effect** | `because, since, therefore, thus, consequently, moreover, furthermore, similarly, as a result, : (colon), ; (semicolon)` | Blank polarity **MATCHES** the clue (`+` → `+`, `−` → `−`) |
| **Negation Triggers** | `not, never, rarely, seldom, hardly, without, far from, fail to` | Reverses the meaning of the blank! |

> **4-Step IBA Method:** (1) Cover options and spot the signal word. (2) Predict your own simple word + tone (`+`/`−`). (3) On double blanks, solve the **easier blank first** to eliminate 2–3 choices. (4) Re-read the full sentence to confirm tone & collocation! *(Also drill **502 Sentence Completion Questions**!)*""",
        "summary": [
            "Spot contrast markers (although, despite, however, yet, whereas) vs support markers (because, therefore, colon, semicolon).",
            "Predict your own simple word BEFORE peeking at the options to avoid trap words.",
            "On double-blank items, always solve the easier/more concrete blank first to eliminate fast.",
            "Watch for hidden negations like 'far from', 'hardly', 'fail to', 'seldom', 'unlikely'.",
        ],
        "formulas": [
            "Contrast (although/yet/despite/but) → FLIP polarity (+ ↔ −).",
            "Cause/Colon/And/Therefore → KEEP polarity (+ → + / − → −).",
            "Double blank → kill choices using the easier blank first!",
        ],
        "cards": [
            ("Contrast words that flip blank polarity?", "although, though, despite, however, yet, but, whereas, nevertheless, paradoxically, instead of.", "Flip + to − or − to +!", "Signals"),
            ("Support/continuation markers that keep polarity the same?", "because, since, therefore, thus, consequently, moreover, similarly, colon (:), semicolon (;).", "Same direction!", "Signals"),
            ("Best tactic for double-blank Sentence Completion?", "Ignore the harder blank at first — pick the clearer blank, eliminate wrong options immediately, then verify the pair.", "Easy blank first!", "IBA Tactic"),
            ("Why predict your own word before reading options?", "Options contain plausible-sounding traps; your own simple prediction anchors the exact logic.", "Predict → Match → Verify!", "Strategy"),
        ],
    },
    {
        "key": "18-comp-lit",
        "file": "english-grammar-18-comp-lit.json",
        "slug": "comp-lit",
        "group": "Vocabulary, Idioms & Comprehension",
        "title": "18. Reading Comprehension & English Literature",
        "short": "Comprehension & Lit",
        "topics": ["Main Idea & Inference", "Author Tone", "Literary Terms & Devices", "Authors, Periods & Works"],
        "rules_md": """## Quick Exam Cheat-Sheet: Reading Comprehension & English Literature

| Area | High-Yield Tip / Term |
|---|---|
| **Main Idea & Tone** | Focus on first/last sentence of each paragraph; eliminate **too narrow**, **too extreme** (`always, never, completely`), and **out-of-scope** choices. |
| **Inference** | Must be **100% supported** by the text — never assume outside facts! |
| **Key Figures of Speech** | `Simile` (`like/as`), `Metaphor` (direct comparison), `Personification` (human traits to objects), `Alliteration` (repeated start consonant), `Oxymoron` (`bitter sweet`), `Hyperbole` (exaggeration), `Irony` (opposite of literal meaning), `Elegy` (lament for dead), `Sonnet` (14 lines), `Epic` (long heroic poem) |
| **Famous Periods** | Elizabethan (Shakespeare, Marlowe, Spenser) • Metaphysical (John Donne) • Romantic (Wordsworth, Coleridge, Keats, Shelley, Byron) • Victorian (Tennyson, Browning, Dickens) • Modern (T.S. Eliot, Yeats, Woolf, Shaw, Orwell) |""",
        "summary": [
            "For RC main idea/tone, anchor to topic sentences and reject extreme words ('always', 'never', 'only').",
            "An inference must be strictly backed by the passage — skip outside knowledge.",
            "Master essential literary terms: simile, metaphor, personification, oxymoron, irony, elegy, sonnet (14 lines), epic, satire.",
            "Know headline authors across Elizabethan, Romantic, Victorian, and Modern English literature.",
        ],
        "formulas": [
            "Simile = LIKE/AS • Metaphor = direct 'is' • Oxymoron = 2 opposite words together.",
            "Sonnet = 14 lines • Elegy = mourning poem • Soliloquy = speaking thoughts alone.",
            "RC Trap Killer: reject 'too narrow', 'too broad', and 'extreme' words.",
        ],
        "cards": [
            ("Difference between Simile, Metaphor, and Personification?", "Simile compares using 'like/as'; Metaphor compares directly ('Time is a thief'); Personification gives human qualities to non-humans.", "Like/As = Simile!", "Devices"),
            ("What is an Oxymoron? Give 2 examples.", "Two contradictory words placed side by side: 'bitter sweet', 'open secret', 'deafening silence', 'living dead'.", "Oxy = sharp + moron = dull (contradiction)!", "Devices"),
            ("Define Sonnet, Elegy, Ode, and Epic.", "Sonnet = 14-line lyric poem; Elegy = mourning poem for the dead; Ode = formal praise poem; Epic = long heroic narrative.", "Sonnet = 14 • Elegy = funeral!", "Forms"),
            ("Who are the major English Romantic poets?", "Wordsworth, Coleridge, John Keats, P.B. Shelley, Lord Byron (and William Blake).", "WC-KSB!", "Literature"),
            ("Fastest way to eliminate wrong RC options?", "Cut answers that use extreme words (always, never, solely), bring outside info, or contradict the passage tone.", "Stay inside the text!", "RC Strategy"),
        ],
    },
]


BAN_TOPICS: list[dict] = [
    {
        "key": "01-bhasha-byakoron",
        "file": "bangla-topic-01-bhasha-byakoron.json",
        "slug": "bhasha",
        "group": "ভাষা, ধ্বনি, বানান ও ব্যাকরণ",
        "title": "০১. ভাষা, ব্যাকরণ, সাধু-চলিত রীতি ও অভিধান",
        "short": "ভাষা ও ব্যাকরণ",
        "topics": ["বাংলা ভাষা ও লিপি", "সাধু ও চলিত রীতি", "ব্যাকরণের আলোচ্য বিষয়", "উপভাষা ও অভিধান"],
        "rules_md": """## সংক্ষিপ্ত নোট: ভাষা, ব্যাকরণ ও সাধু-চলিত রীতি

| বিষয় | মনে রাখার মূল তথ্য |
|---|---|
| **ব্যাকরণের ৪টি মূল আলোচ্য বিষয়** | **ধ্বনিতত্ত্ব** (ধ্বনি, বর্ণ, উচ্চারণ, সন্ধি, ণ-ত্ব/ষ-ত্ব) • **রূপতত্ত্ব/শব্দতত্ত্ব** (উপসর্গ, প্রত্যয়, সমাস, লিঙ্গ, বচন, কারক, পদ, ধাতু) • **বাক্যতত্ত্ব/পদক্রম** (বাক্য, বাচ্য, উক্তি, যতিচিহ্ন) • **অর্থতত্ত্ব** (সমার্থক, বিপরীত, বাগধারা, শব্দার্থ) |
| **সাধু রীতি** | গুরুগম্ভীর, তৎসমবহুল, সুনির্ধারিত ব্যাকরণের অনুসারী, ক্রিয়া ও সর্বনামের **পূর্ণরূপ** (`করিয়াছি, তাহারা`), বক্তৃতা ও নাটকের অনুপযোগী |
| **চলিত রীতি** | সহজ-স্বাভাবিক, তদ্ভববহুল, ক্রিয়া-সর্বনাম-অনুসর্গের **সংক্ষিপ্ত/হ্রস্বতর রূপ** (`করেছি, ওরা`), পরিবর্তনশীল (প্রমথ চৌধুরী — সবুজপত্র, ১৯১৪) |
| **গুরুচণ্ডালী দোষ** | একই বাক্যে সাধু ও চলিত রীতির মিশ্রণ (`তাহার হাতে বইটা দাও`) |
| **প্রথম বাংলা ব্যাকরণ** | পর্তুগিজ: মনোএল দা আস্‌সুম্পসাঁউ (১৭৪৩) • ইংরেজি: ন্যাথানিয়েল ব্রাসি হ্যালহেড (১৭৭৮) • বাংলায় (বাঙালি): রাজা রামমোহন রায় (*গৌড়ীয় ব্যাকরণ*, ১৮৩৩) |""",
        "summary": [
            "ব্যাকরণের ৪টি মূল আলোচ্য বিষয় মনে রাখো: ধ্বনিতত্ত্ব (সন্ধি, ণ-ত্ব/ষ-ত্ব), রূপতত্ত্ব (সমাস, প্রত্যয়, উপসর্গ, কারক), বাক্যতত্ত্ব (বাচ্য, উক্তি, যতিচিহ্ন), অর্থতত্ত্ব (বাগধারা, সমার্থক)।",
            "সাধু রীতি = গুরুগম্ভীর, তৎসমবহুল, সুনির্ধারিত ব্যাকরণ, পূর্ণরূপ; চলিত রীতি = হ্রস্বতর রূপ, তদ্ভববহুল, কথ্য ভাষার কাছাকাছি।",
            "প্রথম বাংলা ব্যাকরণ লেখেন মনোএল দা আস্‌সুম্পসাঁউ; প্রথম বাঙালি হিসেবে বাংলা ব্যাকরণ লেখেন রাজা রামমোহন রায় (গৌড়ীয় ব্যাকরণ)।",
        ],
        "formulas": [
            "সন্ধি ও ণ-ত্ব/ষ-ত্ব = ধ্বনিতত্ত্ব (ব্যতিক্রম প্রশ্ন!)।",
            "সমাস, প্রত্যয়, উপসর্গ, কারক, লিঙ্গ, বচন = রূপতত্ত্ব (শব্দতত্ত্ব)।",
            "সাধু = গু-বা-তৎ (গুরুগম্ভীর, বাগাড়ম্বরপূর্ণ, তৎসমবহুল)।",
            "চলিত = হ্রস্বতর রূপ • মিশ্রণ = গুরুচণ্ডালী দোষ।",
        ],
        "cards": [
            ("সন্ধি, ণ-ত্ব ও ষ-ত্ব বিধান ব্যাকরণের কোন অংশে আলোচিত হয়?", "ধ্বনিতত্ত্বে (বাক্যতত্ত্ব বা রূপতত্ত্বে নয় — পরীক্ষায় খুব আসে!)।", "সন্ধি = ধ্বনির মিলন = ধ্বনিতত্ত্ব!", "আলোচ্য বিষয়"),
            ("সাধু ও চলিত রীতির মূল ৩টি পার্থক্য?", "সাধু: পূর্ণরূপ, তৎসমবহুল, গুরুগম্ভীর ও সুনির্ধারিত। চলিত: হ্রস্বতর রূপ, তদ্ভববহুল, পরিবর্তনশীল ও কথ্যনিষ্ঠ।", "সাধু = পূর্ণ • চলিত = সংক্ষিপ্ত!", "ভাষারীতি"),
            ("গুরুচণ্ডালী দোষ কী?", "একই বাক্যে সাধু ও চলিত ভাষারীতির অসঙ্গত মিশ্রণ (যেমন: 'শবদাহ' → 'শবপোড়া' বা 'তাহারা আসছে')।", "সাধু + চলিত = গুরুচণ্ডালী!", "দোষ"),
            ("বাংলা ব্যাকরণের ৩ জন প্রথম রচয়িতা কে?", "পর্তুগিজ: মনোএল (১৭৪৩) • ইংরেজি: হ্যালহেড (১৭৭৮) • বাঙালি/বাংলায়: রাজা রামমোহন রায় (১৮৩৩, গৌড়ীয় ব্যাকরণ)।", "ম → হ → রা!", "ইতিহাস"),
            ("চলিত গদ্যরীতির প্রবর্তক ও তাঁর পত্রিকা?", "প্রমথ চৌধুরী; পত্রিকা 'সবুজপত্র' (১৯১৪)।", "সবুজপত্র (১৯১৪) = চলিত রীতি!", "ইতিহাস"),
        ],
    },
    {
        "key": "02-dhwoni-borno",
        "file": "bangla-topic-02-dhwoni-borno.json",
        "slug": "dhwoni",
        "group": "ভাষা, ধ্বনি, বানান ও ব্যাকরণ",
        "title": "০২. ধ্বনি, বর্ণ, উচ্চারণ, যুক্তবর্ণ ও ধ্বনি পরিবর্তন",
        "short": "ধ্বনি ও বর্ণ",
        "topics": ["স্বর ও ব্যঞ্জনবর্ণ", "অল্পপ্রাণ/মহাপ্রাণ ও ঘোষ/অঘোষ", "যুক্তবর্ণ বিশ্লেষণ", "ধ্বনি পরিবর্তন"],
        "rules_md": """## সংক্ষিপ্ত নোট: ধ্বনি, বর্ণ, যুক্তবর্ণ ও ধ্বনি পরিবর্তন

| বিষয় | মনে রাখার নিয়ম |
|---|---|
| **বর্ণমালা সংখ্যা** | মোট বর্ণ **৫০টি** (স্বরবর্ণ ১১টি, ব্যঞ্জনবর্ণ ৩৯টি) • **মাত্রাহীন ১০টি** (স্বর ৪: এ,ঐ,ও,ঔ + ব্যঞ্জন ৬: ঙ,ঞ,ৎ,ং,ঃ,ঁ) • **অর্ধমাত্রা ৮টি** (স্বর ১: ঋ + ব্যঞ্জন ৭: খ,গ,ণ,থ,ধ,প,শ) • **পূর্ণমাত্রা ৩২টি** |
| **উচ্চারণ ও বর্গ (২৫টি স্পর্শবর্ণ)** | **ক-বর্গ** (কণ্ঠ্য), **চ-বর্গ** (তালব্য), **ট-বর্গ** (মূর্ধন্য), **ত-বর্গ** (দন্ত্য), **প-বর্গ** (ওষ্ঠ্য) |
| **প্রাণ ও ঘোষ** | প্রতি বর্গের **১ম ও ৩য়** = অল্পপ্রাণ • **২য় ও ৪র্থ** = মহাপ্রাণ • **১ম ও ২য়** = অঘোষ • **৩য়, ৪র্থ ও ৫ম** = ঘোষ (৫ম = নাসিক্য) |
| **প্রধান যুক্তবর্ণ** | `ক্ষ = ক্+ষ` • `জ্ঞ = জ্+ঞ` • `ষ্ণ = ষ্+ণ` • `ঞ্জ = ঞ্+জ` • `হ্ম = হ্+ম` • `হ্ণ = হ্+ণ` • `হ্ন = হ্+ন` • `শ্র = শ্+র` |
| **ধ্বনি পরিবর্তন** | **স্বরাগম** (আদি: স্কুল→ইস্কুল; মধ্য: রত্ন→রতন) • **অপিনিহিতি** (আজি→আইজ) • **অভিশ্রুতি** (আইজ→আজ, করিয়া→কইর্যা→করে) • **বিষমীভবন** (শরীর→শরীল) • **বর্ণদ্বিত্ব** (পাকা→পাক্কা) • **ধ্বনি বিপর্যয়** (বাক্স→বাস্ক, রিকশা→রিশকা) |""",
        "summary": [
            "বাংলা বর্ণমালায় ৫০টি বর্ণ: পূর্ণমাত্রা ৩২, অর্ধমাত্রা ৮ (ঋ,খ,গ,ণ,থ,ধ,প,শ), মাত্রাহীন ১০।",
            "বর্গের ১,৩ অল্পপ্রাণ; ২,৪ মহাপ্রাণ; ১,২ অঘোষ; ৩,৪,৫ ঘোষ; ৫ম নাসিক্য।",
            "ক্ষ = ক্+ষ, জ্ঞ = জ্+ঞ, হ্ম = হ্+ম, ষ্ণ = ষ্+ণ — যুক্তবর্ণ প্রায়ই পরীক্ষায় আসে।",
            "আজি→আইজ (অপিনিহিতি) → আজ (অভিশ্রুতি); শরীর→শরীল (বিষমীভবন); বাক্স→বাস্ক (ধ্বনি বিপর্যয়)।",
        ],
        "formulas": [
            "মাত্রা সংখ্যা: ৫০ = ৩২ (পূর্ণ) + ৮ (অর্ধ) + ১০ (হীন)।",
            "বর্গ সূত্র: ক-চ-ট-ত-প → কণ্ঠ-তালু-মূর্ধা-দন্ত-ওষ্ঠ।",
            "১,৩ অল্প • ২,৪ মহা | ১,২ অঘোষ • ৩,৪,৫ ঘোষ।",
            "ক্ষ=ক্+ষ • জ্ঞ=জ্+ঞ • হ্ম=হ্+ম • হ্ণ=হ্+ণ • হ্ন=হ্+ন।",
        ],
        "cards": [
            ("বাংলা বর্ণমালায় পূর্ণমাত্রা, অর্ধমাত্রা ও মাত্রাহীন বর্ণ কয়টি?", "পূর্ণমাত্রা ৩২টি, অর্ধমাত্রা ৮টি, মাত্রাহীন ১০টি (মোট ৫০টি)।", "৩২ + ৮ + ১০ = ৫০!", "বর্ণমালা"),
            ("অল্পপ্রাণ/মহাপ্রাণ ও অঘোষ/ঘোষ চেনার সূত্র?", "১ ও ৩ = অল্পপ্রাণ; ২ ও ৪ = মহাপ্রাণ। ১ ও ২ = অঘোষ; ৩, ৪, ৫ = ঘোষ।", "১৩ অল্প, ২৪ মহা | ১২ অঘোষ, ৩৪৫ ঘোষ!", "ধ্বনি"),
            ("'ক্ষ', 'জ্ঞ', 'হ্ম', 'হ্ণ' কোন কোন বর্ণ মিলে গঠিত?", "ক্ষ = ক্+ষ • জ্ঞ = জ্+ঞ • হ্ম = হ্+ম • হ্ণ = হ্+ণ।", "ক+ষ = ক্ষ, জ+ঞ = জ্ঞ!", "যুক্তবর্ণ"),
            ("'স্কুল → ইস্কুল' এবং 'রত্ন → রতন' কোন ধ্বনি পরিবর্তন?", "স্কুল → ইস্কুল = আদি স্বরাগম। রত্ন → রতন = মধ্য স্বরাগম (বিপ্রকর্ষ/স্বরভক্তি)।", "আগে এলে আদি, মাঝে এলে মধ্য!", "ধ্বনি পরিবর্তন"),
            ("'শরীর → শরীল' এবং 'বাক্স → বাস্ক' কী ধরনের পরিবর্তন?", "শরীর → শরীল = বিষমীভবন (সমবর্ণের একটি বদল)। বাক্স → বাস্ক = ধ্বনি বিপর্যয় (স্থানবদল)।", "বদল = বিষমী • স্থানবদল = বিপর্যয়!", "ধ্বনি পরিবর্তন"),
        ],
    },
    {
        "key": "03-notto-shotto",
        "file": "bangla-topic-03-notto-shotto.json",
        "slug": "notto-shotto",
        "group": "ভাষা, ধ্বনি, বানান ও ব্যাকরণ",
        "title": "০৩. ণ-ত্ব ও ষ-ত্ব বিধান",
        "short": "ণ-ত্ব ও ষ-ত্ব",
        "topics": ["ণ-ত্ব বিধানের নিয়ম", "ষ-ত্ব বিধানের নিয়ম", "স্বভাবতই ণ/ষ", "বিদেশি ও সমাসবদ্ধ ব্যতিক্রম"],
        "rules_md": """## সংক্ষিপ্ত নোট: ণ-ত্ব ও ষ-ত্ব বিধান

| বিধান | মূল নিয়ম | গুরুত্বপূর্ণ ব্যতিক্রম (খুব আসে!) |
|---|---|---|
| **ণ-ত্ব (মূর্ধন্য ণ)** | কেবল **তৎসম শব্দে** প্রযোজ্য। `ঋ, র, ষ` (এবং রেফ/র-ফলা)-এর পরে `ণ` হয় (মাঝে স্বর, ক-বর্গ, প-বর্গ, য, ব, হ, ং থাকলেও!) যেমন: `ঋণ, বর্ণ, কারণ, কৃপণ, গ্রহণ, ব্রাহ্মণ` | **বিদেশি, তদ্ভব, দেশি** ও **সমাসবদ্ধ** শব্দে `ণ` হয় না (`কোরআন, গবর্নর, হর্ন, ইরান, দুর্নাম, সর্বনাম, ত্রিনয়ন`) |
| **ট-বর্গের আগে ণ** | `ণ্ট, ণ্ঠ, ণ্ড, ণ্ঢ` (`ঘণ্টা, কণ্ঠ, কাণ্ড`) | `ত-বর্গের` আগে `ন` হয় (`অন্ত, গন্ধ`) |
| **স্বভাবতই ণ** | `চাণক্য মাণিক্য গণ, বাণিজ্য লবণ মণ, বেণু বীণা কঙ্কণ কণিকা...` (লবণ, গণ, মণ, কোণ, পুণ্য, গণনা, বাণী, ফণী, বিপণি) | কোনো নিয়ম ছাড়াই মূর্ধন্য `ণ` |
| **ষ-ত্ব (মূর্ধন্য ষ)** | কেবল **তৎসম শব্দে**। `অ, আ` ছাড়া অন্য স্বর (`ই, ঈ, উ, ঊ, ঋ, এ, ঐ, ও, ঔ`) ও `ক/র`-এর পরে `ষ` হয় (`আবিষ্কার, পরিষ্কার, বিষম, সুষমা, বর্ষা`) | **`সাৎ` প্রত্যয়** (`ধূলিসাৎ, ভূমিসাৎ`), **বিদেশি শব্দ** (`স্টেশন, পোস্ট, মাস্টার, পোশাক, জিনিস`) ও `বিসর্গযুক্ত` কতিপয় শব্দে `ষ` হয় না |
| **স্বভাবতই ষ** | `আষাঢ়, উষা, ঔষধ, কলুষ, কোষ, তোষণ, পাষাণ, ভাষা, ভাষ্য, মানুষ, মহিষ, ষড়যন্ত্র, সরিষা` | কোনো নিয়ম ছাড়াই মূর্ধন্য `ষ` |""",
        "summary": [
            "ণ-ত্ব ও ষ-ত্ব বিধান কেবল তৎসম (সংস্কৃত) শব্দে প্রযোজ্য — বিদেশি, দেশি, তদ্ভব ও সমাসবদ্ধ শব্দে প্রযোজ্য নয়।",
            "ঋ, র, ষ-এর পর ণ (কারণ, বর্ণ, কৃপণ); অ/আ ভিন্ন স্বরের পর ষ (আবিষ্কার, পরিষ্কার, সুষমা)।",
            "ট-বর্গের আগে ণ (ঘণ্টা, কাণ্ড) ও ষ (কষ্ট, নষ্ট); ‘সাৎ’ প্রত্যয়ে কখনোই ষ হয় না (ধূলিসাৎ, ভূমিসাৎ)।",
        ],
        "formulas": [
            "ণ-ত্ব ও ষ-ত্ব = শুধুমাত্র তৎসম শব্দ!",
            "বিদেশি + সমাসবদ্ধ শব্দে (দুর্নাম, কোরআন, স্টেশন, মাস্টার) ণ/ষ হয় না!",
            "ঋ/র/ষ → ণ • (অ,আ বাদে স্বর) → ষ • সাৎ প্রত্যয় → সর্বদা স!",
        ],
        "cards": [
            ("ণ-ত্ব ও ষ-ত্ব বিধান কোন শ্রেণির শব্দে প্রযোজ্য?", "শুধুমাত্র তৎসম (সংস্কৃত) শব্দে; তদ্ভব, দেশি, বিদেশি বা সমাসবদ্ধ শব্দে নয়।", "তৎসম ছাড়া ণ/ষ নয়!", "মূল নিয়ম"),
            ("কেন 'দুর্নাম', 'ত্রিনয়ন', 'সর্বনাম' ও 'হর্ন' শব্দে 'ণ' হয়নি?", "প্রথম ৩টি সমাসবদ্ধ শব্দ, আর 'হর্ন' বিদেশি (ইংরেজি) শব্দ!", "সমাস + বিদেশি → ন!", "ব্যতিক্রম"),
            ("কেন 'ধূলিসাৎ', 'ভূমিসাৎ', 'পোশাক', 'মাস্টার' শব্দে 'ষ' হয় না?", "'সাৎ' প্রত্যয়ান্ত শব্দে ষ হয় না; 'পোশাক' ও 'মাস্টার' বিদেশি শব্দ!", "সাৎ → সর্বদা স!", "ব্যতিক্রম"),
            ("স্বভাবতই 'ণ' হয় এমন ৬টি শব্দ?", "লবণ, গণ, মণ, কোণ, বাণী, চাণক্য (আরও: বাণিজ্য, পুণ্য, বীণা, ফণী, বিপণি)।", "চাণক্য মাণিক্য গণ, বাণিজ্য লবণ মণ!", "স্বভাবতই ণ"),
            ("স্বভাবতই 'ষ' হয় এমন ৬টি শব্দ?", "আষাঢ়, উষা, ঔষধ, ভাষা, মানুষ, সরিষা (আরও: কলুষ, পাষাণ, মহিষ, ষড়যন্ত্র)।", "আষাঢ়ে উষার ঔষধ ও সরিষা!", "স্বভাবতই ষ"),
        ],
    },
    {
        "key": "04-banan-shuddhi",
        "file": "bangla-topic-04-banan-shuddhi.json",
        "slug": "banan",
        "group": "ভাষা, ধ্বনি, বানান ও ব্যাকরণ",
        "title": "০৪. বানান শুদ্ধি ও বাক্য শুদ্ধিকরণ",
        "short": "বানান ও বাক্য শুদ্ধি",
        "topics": ["বাংলা একাডেমি বানান নিয়ম", "অ-তৎসম ও বিদেশি বানান", "রেফ ও দ্বিত্ব বর্জন", "প্রয়োগ-অপপ্রয়োগ"],
        "rules_md": """## সংক্ষিপ্ত নোট: বানান শুদ্ধি ও বাক্য শুদ্ধিকরণ (প্রয়োগ-অপপ্রয়োগ)

| নিয়ম | শুদ্ধ বানান (বারবার আসে!) | অশুদ্ধ (বর্জন!) |
|---|---|---|
| **বিদেশি ও অ-তৎসম শব্দে সর্বদা ই-কার (`ি`) ও `স`** | `ইংরেজি, জানুয়ারি, আরবি, ফারসি, স্টেশন, মাস্টার, পোশাক, লাইব্রেরি, গ্রিস, চিন` | `ইংরেজী, পোশাক→পোষাক, ষ্টেশন` |
| **রেফের পরে ব্যঞ্জনের দ্বিত্ব হবে না** | `কার্য, সূর্য, অর্চনা, অর্জন, ধর্ম, কর্তা, গর্ব` | `কার্য্য, সূর্য্য, অর্চ্চনা` |
| **`-অঞ্জলি`, `-আবলি`, `-জীবী`, `-বালি`** | `শ্রদ্ধাঞ্জলি, গীতাঞ্জলি, রচনাবলি, আইনজীবী, বুদ্ধিজীবী, মরুভূমি` | `শ্রদ্ধাঞ্জলী, আইনজীবি` |
| **শীর্ষ পরীক্ষায় আসা বানান** | **`মুমূর্ষু, বিভীষিকা, সমীচীন, পিপীলিকা, সান্ত্বনা, মরীচিকা, শুশ্রূষা, আকাঙ্ক্ষা, দুরবস্থা, নিশীথিনী, শিরশ্ছেদ, উচ্ছ্বাস, স্বায়ত্তশাসন, অদ্যাবধি, অন্তঃসত্ত্বা, মুহূর্ত`** | `মুমুর্ষু, দুরাবস্থা, আকাংখা, শান্ত্বনা` |
| **বাক্য শুদ্ধির ৩ বড় ফাঁদ** | `অশ্রু` (অশ্রুজল নয়), `সকল ছাত্র / ছাত্রবৃন্দ` (সকল ছাত্রবৃন্দ নয়), `দৈন্য / দীনতা` (দৈন্যতা নয়), `উৎকর্ষ / উৎকৃষ্টতা` (উৎকর্ষতা নয়) | **বাহুল্য দোষ** ও **ভুল প্রত্যয়**! |""",
        "summary": [
            "অ-তৎসম, বিদেশি, ভাষা ও জাতিবাচক শব্দে সর্বদা ই-কার (ি) হয় (ইংরেজি, বাঙালি, সরকারি, জানুয়ারি, ফারসি)।",
            "রেফের পরে ব্যঞ্জনবর্ণ কখনো দ্বিত্ব হয় না (কার্য, সূর্য, অর্জন, ধর্ম)।",
            "সবচেয়ে বেশি আসা বানান: মুমূর্ষু, বিভীষিকা, পিপীলিকা, সান্ত্বনা, শুশ্রূষা, আকাঙ্ক্ষা, দুরবস্থা, সমীচীন, শিরশ্ছেদ, মুহূর্ত।",
            "বাক্য শুদ্ধিতে বাহুল্য দোষ কাটুন: অশ্রুজল→অশ্রু, সকল ছাত্রগণ→সকল ছাত্র, দৈন্যতা→দৈন্য/দীনতা, কেবলমাত্র→কেবল/মাত্র।",
        ],
        "formulas": [
            "বিদেশি/ভাষা/জাতি = সর্বদা ই-কার (ি) ও স!",
            "রেফ-এর পর দ্বিত্ব বর্জন (কার্য, সূর্য, ধর্ম)।",
            "উ-ঊ-উ = মুমূর্ষু • ই-ঈ-ই = বিভীষিকা / পিপীলিকা / মরীচিকা!",
            "দৈন্যতা ❌ → দৈন্য/দীনতা ✅ • দুরাবস্থা ❌ → দুরবস্থা ✅।",
        ],
        "cards": [
            ("'মুমূর্ষু', 'বিভীষিকা', 'পিপীলিকা', 'মরীচিকা' — কার চিহ্নের সূত্র?", "মুমূর্ষু = ু ূ ু • বিভীষিকা = ি ী ি • পিপীলিকা = ি ী ি • মরীচিকা = ী ি।", "মাঝেরটা বড় (ূ বা ী), দুই পাশ ছোট!", "বানান সূত্র"),
            ("কেন 'দুরাবস্থা', 'উৎকর্ষতা', 'সাক্ষী দেওয়া' ও 'অশ্রুজল' ভুল?", "শুদ্ধ: দুরবস্থা (দুঃ+অবস্থা), উৎকর্ষ/উৎকৃষ্টতা, সাক্ষ্য দেওয়া, অশ্রু (জল বাহুল্য)।", "দুঃ + অবস্থা = দুরবস্থা!", "বাক্য শুদ্ধি"),
            ("সবচেয়ে বেশি আসা ৫টি কঠিন শুদ্ধ বানান?", "সান্ত্বনা, শুশ্রূষা, আকাঙ্ক্ষা, সমীচীন, অন্তঃসত্ত্বা (আরও: শিরশ্ছেদ, মুহূর্ত, স্বায়ত্তশাসন)।", "সান্ত্বনায় ব-ফলা, আকাঙ্ক্ষায় ক্ষ!", "বানান"),
            ("'অঞ্জলি' ও 'আবলি' যুক্ত শব্দে ই-কার না ঈ-কার?", "সর্বদা ই-কার (ি): শ্রদ্ধাঞ্জলি, গীতাঞ্জলি, রচনাবলি, প্রশ্নাবলি। কিন্তু '-জীবী' শব্দে ঈ-কার (আইনজীবী, বুদ্ধিজীবী)!", "অঞ্জলি/আবলি = ি • জীবী = ী!", "নিয়ম"),
            ("'দৈন্যতা', 'সৌজন্যতা', 'দারিদ্র্যতা' ভুল কেন?", "শুদ্ধ রূপ: দৈন্য বা দীনতা; সৌজন্য বা সুজনতা; দারিদ্র্য বা দরিদ্রতা (য-ফলা + তা একসাথে বসে না!)।", "য-ফলা ও 'তা' একসাথে নয়!", "প্রত্যয় দোষ"),
        ],
    },
    {
        "key": "05-sondhi",
        "file": "bangla-topic-05-sondhi.json",
        "slug": "sondhi",
        "group": "ভাষা, ধ্বনি, বানান ও ব্যাকরণ",
        "title": "০৫. সন্ধি (স্বর, ব্যঞ্জন ও বিসর্গ)",
        "short": "সন্ধি",
        "topics": ["স্বরসন্ধি", "ব্যঞ্জনসন্ধি", "বিসর্গ সন্ধি", "নিপাতনে সিদ্ধ সন্ধি"],
        "rules_md": """## সংক্ষিপ্ত নোট: সন্ধি (স্বর, ব্যঞ্জন ও বিসর্গ)

| প্রকার | সূত্র | বারবার আসা উদাহরণ |
|---|---|---|
| **স্বরসন্ধি** | `অ/আ + ই/ঈ = এ` • `অ/আ + উ/ঊ = ও` • `ই/ঈ + ভিন্ন স্বর = য-ফলা` • `উ/ঊ + ভিন্ন স্বর = ব-ফলা` • `এ+অ=অয়, ঐ+অ=আয়, ও+অ=অব, ঔ+অ=আব` | `শুভেচ্ছা` (শুভ+ইচ্ছা), `সূর্যোদয়` (সূর্য+উদয়), `ইত্যাদি` (ইতি+আদি), `স্বাগত` (সু+আগত), `গবেষণা` (গো+এষণা), `নাবিক` (নৌ+ইক), `নায়ক` (নৈ+অক) |
| **ব্যঞ্জনসন্ধি** | ১ম বর্ণ → ৩য় বর্ণ (`ক্→গ্, চ্→জ্, ট্→ড্, ত্→দ্`) • `ৎ/দ্ + ল = ল্ল` • `ত্/দ্ + চ = চ্চ` • `ম্ + ক-ম = অনুস্বার/ঙ` | `দিগন্ত` (দিক্+অন্ত), `উচ্চারণ` (উৎ+চারণ), `উল্লাস` (উৎ+লাস), `সজ্জন` (সৎ+জন), `সঞ্চয়` (সম্+চয়), `সংবাদ` (সম্+বাদ), `পদ্ধতি` (পদ্+হতি) |
| **বিসর্গ সন্ধি** | `র/রেফ বা শ/ষ/স` হলে বিসর্গ (`ঃ`) আসে | `দুরবস্থা` (দুঃ+অবস্থা), `নিশ্চয়` (নিঃ+চয়), `মনোযোগ` (মনঃ+যোগ), `তপোবন` (তপঃ+বন), `নমস্কার` (নমঃ+কার), `পুরস্কার` (পুরঃ+কার) |
| **নিপাতনে সিদ্ধ (খুব আসে!)** | কোনো নিয়ম মানে না — সরাসরি মুখস্থ! | `কুলটা (কুল+অটা), গোষ্পদ (গো+পদ), পরস্পর (পর+পর), একাদশ (এক+দশ), তস্কর (তৎ+কর), আশ্চর্য (আ+চর্য), বনস্পতি (বন+পতি), ষোড়শ (ষট্+দশ)` |""",
        "summary": [
            "ই/ঈ→য-ফলা (ইত্যাদি = ইতি+আদি); উ/ঊ→ব-ফলা (স্বাগত = সু+আগত); এ/ঐ/ও/ঔ→অয়/আয়/অব/আব (নাবিক = নৌ+ইক, নায়ক = নৈ+অক, গবেষণা = গো+এষণা)।",
            "ব্যঞ্জনসন্ধিতে বিচ্ছেদের পর হলন্ত (্) অবশ্যই খেয়াল করবে: দিগন্ত = দিক্+অন্ত, উচ্চারণ = উৎ+চারণ, সংবাদ = সম্+বাদ।",
            "বিসর্গ সন্ধি: মনঃ+যোগ = মনোযোগ, নমঃ+কার = নমস্কার, পুরঃ+কার = পুরস্কার, নিঃ+রব = নীরব।",
            "নিপাতনে সিদ্ধ সন্ধি (গোষ্পদ, কুলটা, পরস্পর, একাদশ, ষোড়শ, বনস্পতি, আশ্চর্য, তস্কর) আলাদা করে মুখস্থ রাখো।",
        ],
        "formulas": [
            "ই/ঈ + ভিন্ন = য-ফলা • উ/ঊ + ভিন্ন = ব-ফলা।",
            "নয়ন=নে+অন • নায়ক=নৈ+অক • পবন=পো+অন • পাবক=পৌ+অক!",
            "রেফ/শ/ষ/স + ও-কার প্রায়ই বিসর্গ সন্ধি (মনঃ+যোগ, তপঃ+বন, নিঃ+চয়)।",
            "নিপাতনে সিদ্ধ: গোষ্পদ, কুলটা, পরস্পর, একাদশ, ষোড়শ, বনস্পতি!",
        ],
        "cards": [
            ("বিচ্ছেদ করো: গবেষণা, নাবিক, নায়ক, পবন, পাবক?", "গো+এষণা, নৌ+ইক, নৈ+অক, পো+অন, পৌ+অক।", "অ-কার = এ/ও (নে/পো) • আ-কার = ঐ/ঔ (নৈ/পৌ)!", "স্বরসন্ধি"),
            ("বিচ্ছেদ করো: ইত্যাদি, স্বাগত, পশ্বাধম, অন্বেষণ?", "ইতি+আদি, সু+আগত, পশু+অধম, অনু+এষণ।", "য-ফলা → ই/ঈ • ব-ফলা → উ/ঊ!", "স্বরসন্ধি"),
            ("বিচ্ছেদ করো: দিগন্ত, সজ্জন, উচ্ছ্বাস, পদ্ধতি, সংযম?", "দিক্+অন্ত, সৎ+জন, উৎ+শ্বাস, পদ্+হতি, সম্+যম।", "হলন্ত চিহ্ন খেয়াল রাখো!", "ব্যঞ্জনসন্ধি"),
            ("বিচ্ছেদ করো: মনোযোগ, নীরব, পুরস্কার, তিরস্কার, আবিষ্কার?", "মনঃ+যোগ, নিঃ+রব, পুরঃ+কার, তিরঃ+কার, আবিঃ+কার।", "ই-কার+ক/প = ষ (আবিষ্কার); অ-কার+ক = স (পুরস্কার)!", "বিসর্গ"),
            ("৫টি নিপাতনে সিদ্ধ সন্ধি?", "কুলটা (কুল+অটা), গোষ্পদ (গো+পদ), পরস্পর (পর+পর), আশ্চর্য (আ+চর্য), বনস্পতি (বন+পতি)।", "পরস্পর, একাদশ, ষোড়শ, তস্করও!", "নিপাতনে সিদ্ধ"),
        ],
    },
    {
        "key": "06-somas",
        "file": "bangla-topic-06-somas.json",
        "slug": "somas",
        "group": "শব্দ গঠন, পদ ও বাক্যতত্ত্ব",
        "title": "০৬. সমাস",
        "short": "সমাস",
        "topics": ["দ্বন্দ্ব ও দ্বিগু", "কর্মধারয় (উপমান/উপমিত/রূপক)", "তৎপুরুষ ও নঞ", "বহুব্রীহি ও অব্যয়ীভাব"],
        "rules_md": """## সংক্ষিপ্ত নোট: সমাস চেনার সুপার শর্টকাট

| সমাস | কোন পদের অর্থ প্রধান? | চেনার সূত্র ও উদাহরণ |
|---|---|---|
| **দ্বন্দ্ব** | **উভয় পদ** | মাঝে `ও/এবং/আর` (`মা-বাবা`, `দম্পতি`, `অহিনকুল`, `সাহেব-বিবি-গোলাম`) |
| **দ্বিগু** | **পরপদ** | শুরুতে **সংখ্যা** + শেষে সমাহার (বিশেষ্য!) (`চৌরাস্তা, ত্রিফলা, শতাব্দী, পঞ্চনদ`) |
| **কর্মধারয়** | **পরপদ** | `যে/যিনি/মতো` • **উপমান** (সত্যি/সম্ভব গুণ: `তুষারশুভ্র, কাজলকালো`) • **উপমিত** (অসম্ভব তুলনা, বিশেষ্য+বিশেষ্য: `মুখচন্দ্র, পুরুষসিংহ`) • **রূপক** (`রূপ` = অদৃশ্য+দৃশ্য: `মনমাঝি, বিষাদসিন্ধু`) |
| **তৎপুরুষ** | **পরপদ** | **বিভক্তি লোপ** (`রথদেখা` = ২য়া, `ঢেঁকিছাঁটা` = ৩য়া, `বিলাতফেরত` = ৫মী, `রাজপুত্র` = ৬ষ্ঠী, `গাছপাকা` = ৭মী, `কুম্ভকার` = উপপদ, `অবিশ্বাস` = নঞ) |
| **বহুব্রীহি** | **তৃতীয়/নতুন অর্থ** | `যার/যাতে` (`দশানন, হাতেখড়ি, বীণাপাণি, অজ্ঞান, নীলকণ্ঠ, সেতার, চৌচালা`) — সংখ্যা থাকলেও নতুন অর্থ বুঝালে **সংখ্যাবাচক বহুব্রীহি**! |
| **অব্যয়ীভাব** | **পূর্বপদ** (অব্যয়) | শুরুতে অব্যয়/উপসর্গ (`উপকূল, দুর্ভিক্ষ, প্রতিহিংসা, আমরণ, যথারীতি, হররোজ`) |""",
        "summary": [
            "প্রধান অর্থের সহজ সূত্র: দ্বন্দ্ব = উভয় পদ; অব্যয়ীভাব = পূর্বপদ; কর্মধারয়/তৎপুরুষ/দ্বিগু = পরপদ; বহুব্রীহি = নতুন (৩য়) পদ!",
            "উপমান (সম্ভব তুলনা: কাজলকালো), উপমিত (দুই বিশেষ্য, অসম্ভব: মুখচন্দ্র), রূপক (মন রূপ মাঝি: মনমাঝি)।",
            "সংখ্যা + সমাহার (নতুন অর্থ না বোঝালে) = দ্বিগু (চৌরাস্তা); সংখ্যা + নতুন বস্তু/ব্যক্তি = সংখ্যাবাচক বহুব্রীহি (চৌচালা, দশানন, সেতার)।",
        ],
        "formulas": [
            "অর্থ প্রধান: দ্বন্দ্ব=উভয় • অব্যয়ীভাব=পূর্ব • কর/তৎ/দ্বি=পর • বহুব্রীহি=নতুন!",
            "উপমান = বিশেষ্য+বিশেষণ (সম্ভব) • উপমিত = বিশেষ্য+বিশেষ্য (অসম্ভব) • রূপক = ‘রূপ’!",
            "সমাহার = দ্বিগু • তৃতীয় অর্থ = বহুব্রীহি (সেতার, দশানন, চৌচালা)!",
            "উপপদ তৎপুরুষ = কৃদন্ত পদ শেষে (কুম্ভকার, পঙ্কজ, জলচর, সত্যবাদী)।",
        ],
        "cards": [
            ("৬টি সমাসে কোন পদের অর্থ প্রধান?", "দ্বন্দ্ব: উভয় • অব্যয়ীভাব: পূর্বপদ • কর্মধারয়, তৎপুরুষ, দ্বিগু: পরপদ • বহুব্রীহি: নতুন ৩য় পদ।", "দ্বন্দ্ব-উভয় • অব্যয়ী-পূর্ব • বহুব্রীহি-নতুন • বাকি ৩-পর!", "প্রধান পদ"),
            ("উপমান, উপমিত ও রূপক কর্মধারয় চেনার শর্টকাট?", "উপমান = সম্ভব তুলনা (বিশেষ্য+বিশেষণ: তুষারশুভ্র)। উপমিত = অসম্ভব তুলনা (দুটি বিশেষ্য: মুখচন্দ্র)। রূপক = 'রূপ' + অদৃশ্য বিষয় (মনমাঝি)।", "সম্ভব=উপমান • অসম্ভব=উপমিত • রূপ=রূপক!", "কর্মধারয়"),
            ("'চৌরাস্তা' দ্বিগু কিন্তু 'চৌচালা' ও 'সেতার' বহুব্রীহি কেন?", "চৌরাস্তা = চার রাস্তার সমাহার (নিজস্ব অর্থ)। চৌচালা = চার চাল আছে যে ঘরের, সেতার = তিন তার আছে যে যন্ত্রের (নতুন অর্থ!)।", "নতুন বস্তু বোঝালেই বহুব্রীহি!", "পার্থক্য"),
            ("উপপদ তৎপুরুষ সমাস চেনার উপায় ও উদাহরণ?", "যে পদের সাথে কৃদন্ত পদের সমাস হয়: কুম্ভকার (কুম্ভ করে যে), পঙ্কজ, জলচর, সত্যবাদী, মাছি-মারা।", "শেষে ক্রিয়াবাচক/-কার/-চর/-জ/-বাদী!", "তৎপুরুষ"),
            ("৪টি প্রাদি ও নিত্য সমাস?", "নিত্য: অন্যগ্রাম (গ্রামান্তর), কেবল দর্শন (দর্শনমাত্র), অন্যকাল (কালান্তর), আমরা। প্রাদি: প্রভাত, প্রগতি, অনুতাপ।", "ব্যাসবাক্যের প্রয়োজন নেই = নিত্য!", "অপ্রধান"),
        ],
    },
    {
        "key": "07-uposorgo-prottoy",
        "file": "bangla-topic-07-uposorgo-prottoy.json",
        "slug": "uposorgo-prottoy",
        "group": "শব্দ গঠন, পদ ও বাক্যতত্ত্ব",
        "title": "০৭. উপসর্গ, ধাতু, প্রকৃতি ও প্রত্যয়",
        "short": "উপসর্গ ও প্রত্যয়",
        "topics": ["খাঁটি বাংলা (২১টি)", "তৎসম (২০টি)", "বিদেশি উপসর্গ", "কৃৎ ও তদ্ধিত প্রত্যয়"],
        "rules_md": """## সংক্ষিপ্ত নোট: উপসর্গ, ধাতু, প্রকৃতি ও প্রত্যয়

| প্রকার | সংখ্যা | তালিকা / সূত্র |
|---|---|---|
| **খাঁটি বাংলা উপসর্গ** | **২১টি** | `অ, অঘা, অজ, অনা, আ, আড়, আন, আব, ইতি, উন, কদ, কু, নি, পাতি, বি, ভর, রাম, স, সা, সু, হা` |
| **তৎসম (সংস্কৃত) উপসর্গ** | **২০টি** | `প্র, পরা, অপ, সম, নি, অব, অনু, নির, দুর, বি, অধি, সু, উৎ, পরি, প্রতি, অতি, অপি, অভি, উপ, আ` |
| **সাধারণ ৪টি (`আ, সু, বি, নি`)** | **৪টি** | বাংলা ও তৎসম উভয়েই আছে! **`আ-সু-বি-নি`** সূত্র! |
| **বিদেশি উপসর্গ** | বহু | **ফারসি**: `কার, দর, না, নিম, ফি, বদ, বে, বর, ব, কম` • **আরবি**: `আম, খাস, লা, গর, বাজে, খয়ের` • **ইংরেজি**: `ফুল, হাফ, হেড, সাব` • **হিন্দি/উর্দু**: `হর` |
| **প্রকৃতি ও প্রত্যয়** | ২ প্রকার | **কৃৎ প্রত্যয়** = ক্রিয়া প্রকৃতি (`√ধাতু`) + প্রত্যয় (যেমন: `√পঠ্ + অক = পাঠক`, `√চল্ + অন্ত = চলন্ত`) • **তদ্ধিত প্রত্যয়** = নাম প্রকৃতি + প্রত্যয় (যেমন: `ঢাকা + আই = ঢাকাই`, `মানব = মনু + ষ্ণ`) |

> **উপসর্গের গোল্ডেন রুল:** *"উপসর্গের অর্থবাচকতা নেই, কিন্তু অর্থদ্যোতকতা আছে!"*""",
        "summary": [
            "খাঁটি বাংলা উপসর্গ ২১টি, তৎসম উপসর্গ ২০টি; উভয় ক্ষেত্রে সাধারণ ৪টি হলো: আ, সু, বি, নি (আ-সু-বি-নি)।",
            "উপসর্গের নিজস্ব অর্থবাচকতা নেই, কিন্তু শব্দের আগে বসে অর্থদ্যোতকতা (নতুন অর্থ) সৃষ্টি করে।",
            "আরবি: আম, খাস, লা, গর; ফারসি: কার, দর, না, নিম, ফি, বদ, বে; হিন্দি: হর; ইংরেজি: হেড, সাব, ফুল, হাফ।",
            "ধাতুর (ক্রিয়ামূলের) সাথে যুক্ত হলে কৃৎ প্রত্যয় (√পঠ্+অক); বিশেষ্য/নাম শব্দের সাথে যুক্ত হলে তদ্ধিত প্রত্যয় (ঢাকা+আই)।",
        ],
        "formulas": [
            "বাংলা = ২১ • তৎসম = ২০ • সাধারণ ৪টি = আ, সু, বি, নি!",
            "উপসর্গের অর্থবাচকতা নেই, অর্থদ্যোতকতা আছে।",
            "√ক্রিয়া + প্রত্যয় = কৃৎ (কৃদন্ত) • নাম + প্রত্যয় = তদ্ধিত (তদ্ধিতান্ত)।",
        ],
        "cards": [
            ("বাংলা ও তৎসম উপসর্গ কয়টি এবং সাধারণ ৪টি কী?", "বাংলা ২১টি, তৎসম ২০টি; সাধারণ ৪টি: আ, সু, বি, নি।", "আ-সু-বি-নি = উভয়েই!", "উপসর্গ"),
            ("উপসর্গ সম্পর্কে বিখ্যাত ব্যাকরণিক উক্তি?", "উপসর্গের অর্থবাচকতা নেই, কিন্তু অর্থদ্যোতকতা আছে।", "নিজস্ব অর্থ নেই, নতুন অর্থ তৈরি করে!", "মূল তথ্য"),
            ("আরবি, ফারসি ও হিন্দি উপসর্গ আলাদা করো: আম, খাস, লা, গর, ফি, বদ, বে, নিম, হর।", "আরবি: আম, খাস, লা, গর। ফারসি: ফি, বদ, বে, নিম (কার, দর, না)। হিন্দি/উর্দু: হর।", "আম-খাস-লা-গর = আরবি!", "বিদেশি উপসর্গ"),
            ("কৃৎ ও তদ্ধিত প্রত্যয়ের মূল পার্থক্য?", "ক্রিয়ামূল (√ধাতু) + প্রত্যয় = কৃৎ প্রত্যয় (√পঠ্+অক=পাঠক)। নামশব্দ + প্রত্যয় = তদ্ধিত প্রত্যয় (মানব=মনু+ষ্ণ)।", "ক্রিয়া = কৃৎ • নাম = তদ্ধিত!", "প্রত্যয়"),
            ("খাঁটি বাংলা ও তৎসম শব্দের 'আ-সু-বি-নি' চেনার উপায়?", "পরের শব্দটি তৎসম হলে উপসর্গও তৎসম (সুগম, অনাথ→নয়, বিনয়), আর খাঁটি বাংলা হলে বাংলা (সুনজর, আগাছা, নিখোঁজ)।", "পরের শব্দ দেখে চেনো!", "ট্রিক"),
        ],
    },
    {
        "key": "08-shobdo-lingo-bochon",
        "file": "bangla-topic-08-shobdo-lingo-bochon.json",
        "slug": "shobdo-lingo",
        "group": "শব্দ গঠন, পদ ও বাক্যতত্ত্ব",
        "title": "০৮. শব্দের শ্রেণিবিভাগ, লিঙ্গ, বচন, দ্বিরুক্ত ও সংখ্যাবাচক",
        "short": "শব্দ, লিঙ্গ ও বচন",
        "topics": ["উৎসগত শব্দ (তৎসম/তদ্ভব/দেশি/বিদেশি)", "যৌগিক, রূঢ়ি ও যোগরূঢ়", "লিঙ্গ ও বচন", "দ্বিরুক্ত ও সংখ্যাবাচক"],
        "rules_md": """## সংক্ষিপ্ত নোট: শব্দের শ্রেণিবিভাগ, লিঙ্গ ও বচন

| শ্রেণি | মূল উদাহরণ (মুখস্থ করো!) |
|---|---|
| **দেশি শব্দ** | `কুলা, গঞ্জ, চোঙ্গা, টোপর, ডাব, ডাগর, ঢেঁকি, পেট, চুলা, ডিঙ্গা, ঢোল` *(একটি পেট-এ কুলা-ডাব-ঢেঁকি!)* |
| **পর্তুগিজ শব্দ** | `আনারস, আলপিন, আলমারি, গির্জা, গুদাম, চাবি, পাউরুটি, বালতি, বোতাম, পেরেক, জানালা, সাবান, তামাক` |
| **ফারসি শব্দ** | `খোদা, গুনাহ, দোজখ, নামাজ, রোজা, বেহেশত, কারখানা, চশমা, দপ্তর, দোকান, বাগান, আইন, তারিখ, বাদশাহ` |
| **আরবি শব্দ** | `আল্লাহ, ঈমান, কোরআন, হাদিস, কলম, কিতাব, উকিল, আদালত, কানুন, ঈদ, যাকাত, ওজর, এজলাস` |
| **তুর্কি / গুজরাটি / জাপানি / চিনা** | তুর্কি: `চাকু, চাকর, তোপ, দারোগা, বাবা, বেগম, কাঁচি` • গুজরাটি: `খদ্দর, হরতাল` • জাপানি: `রিকশা, হারিকিরি, সুনামি` • চিনা: `চা, চিনি, লিচু` • ফরাসি: `কার্তুজ, কুপন, ডিপো, রেস্তোরাঁ` |
| **অর্থগত ৩ শ্রেণি** | **যৌগিক** (ব্যুৎপত্তি = প্রচলিত: `গায়ক, কর্তব্য, বাবুয়ানা, মধুর, চিকামারা`) • **রূঢ়ি** (অন্য অর্থ: `হস্তী, গবেষণা, বাঁশি, তৈল, প্রবীণ, সন্দেশ`) • **যোগরূঢ়** (সমাসবদ্ধ হয়ে বিশেষ অর্থ: `পঙ্কজ, রাজপুত, মহাযাত্রা, জলধি`) |
| **লিঙ্গ ও বচন** | নিত্য পুরুষ: `কবিরাজ, ঢাকী, কৃতদার, অকৃতদার` • নিত্য স্ত্রী: `সতীন, সধবা, এয়ো, ডাইনি, দাই` • বচনের বাহুল্য নয় (`সকল লোক` ✅, `সকল লোকেরা` ❌) |""",
        "summary": [
            "বিদেশি শব্দ উৎস মনে রাখো: পর্তুগিজ (আনারস, চাবি, আলমারি, বালতি, পাউরুটি), তুর্কি (চাকু, দারোগা, বেগম, কাঁচি), গুজরাটি (হরতাল, খদ্দর), চিনা (চা, চিনি), জাপানি (রিকশা, সুনামি)।",
            "যৌগিক (মধুর, গায়ক), রূঢ়ি (হস্তী, গবেষণা, প্রবীণ, বাঁশি, সন্দেশ), যোগরূঢ় (পঙ্কজ, রাজপুত, জলধি, মহাযাত্রা)।",
            "নিত্য পুরুষবাচক (কবিরাজ, কৃতদার, ঢাকী) এবং নিত্য স্ত্রীবাচক (সতীন, সধবা, ডাইনি, দাই) প্রায়ই আসে।",
        ],
        "formulas": [
            "হস্তী/বাঁশি/গবেষণা/প্রবীণ/তৈল/সন্দেশ = রূঢ়ি শব্দ!",
            "পঙ্কজ/রাজপুত/মহাযাত্রা/জলধি = যোগরূঢ় শব্দ!",
            "পর্তুগিজ: চাবি-বালতি-আলমারি-আনারস-পাউরুটি-জানালা-সাবান!",
            "তুর্কি: চাকু-চাকর-তোপ-দারোগা-বেগম-কাঁচি!",
        ],
        "cards": [
            ("যৌগিক, রূঢ়ি ও যোগরূঢ় শব্দের মূল পার্থক্য?", "যৌগিক: ব্যুৎপত্তি ও ব্যবহারিক অর্থ এক (গায়ক, মধুর)। রূঢ়ি: ভিন্ন অর্থ (হস্তী, গবেষণা, সন্দেশ)। যোগরূঢ়: সমাসবদ্ধ ও বিশেষ অর্থ (পঙ্কজ, রাজপুত)।", "সমাস + বিশেষ অর্থ = যোগরূঢ়!", "অর্থগত শব্দ"),
            ("৬টি পর্তুগিজ শব্দ যা পরীক্ষায় সবচেয়ে বেশি আসে?", "আনারস, আলমারি, চাবি, বালতি, পাউরুটি, জানালা (আরও: আলপিন, গির্জা, গুদাম, সাবান, বোতাম)।", "গির্জায় চাবি-বালতি-আলমারি-আনারস!", "বিদেশি শব্দ"),
            ("গুজরাটি, চিনা ও জাপানি ভাষার প্রধান শব্দগুলো?", "গুজরাটি: খদ্দর, হরতাল। চিনা: চা, চিনি, লিচু। জাপানি: রিকশা, সুনামি, হারিকিরি।", "হরতাল=গুজরাটি • চা/চিনি=চিনা • রিকশা=জাপানি!", "বিদেশি শব্দ"),
            ("তুর্কি ভাষার ৫টি শব্দ?", "চাকু, চাকর, তোপ, দারোগা, বেগম, কাঁচি, বাবা।", "দারোগার কাঁচি-চাকু ও বেগম!", "বিদেশি শব্দ"),
            ("নিত্য পুরুষবাচক ও নিত্য স্ত্রীবাচক শব্দ?", "নিত্য পুরুষ: কবিরাজ, ঢাকী, কৃতদার, অকৃতদার। নিত্য স্ত্রী: সতীন, সধবা, এয়ো, ডাইনি, দাই।", "যাদের বিপরীত লিঙ্গ হয় না!", "লিঙ্গ"),
        ],
    },
    {
        "key": "09-pod-kriya-kal",
        "file": "bangla-topic-09-pod-kriya-kal.json",
        "slug": "pod-kriya",
        "group": "শব্দ গঠন, পদ ও বাক্যতত্ত্ব",
        "title": "০৯. পদ প্রকরণ, ক্রিয়া, ক্রিয়ার কাল ও অনুসর্গ",
        "short": "পদ, ক্রিয়া ও অনুসর্গ",
        "topics": ["বিশেষ্য/বিশেষণ/সর্বনাম/অব্যয়", "সমাপিকা ও অসমাপিকা", "ক্রিয়ার কাল ও ভাব", "অনুসর্গ ও নির্দেশক"],
        "rules_md": """## সংক্ষিপ্ত নোট: পদ প্রকরণ, ক্রিয়া, ক্রিয়ার কাল ও অনুসর্গ

| পদ / শ্রেণি | মূল পরিচয় ও উদাহরণ |
|---|---|
| **বিশেষ্য** | নামবাচক, জাতিবাচক (`মানুষ, নদী`), বস্তুবাচক (`চাল, চিনি`), সমষ্টিবাচক (`দল, সভা`), **ভাববাচক** (`গমন, দর্শন, শয়ন`), গুণবাচক (`সততা`) |
| **বিশেষণ** | বিশেষ্যের বা ক্রিয়া/বিশেষণের দোষ-গুণ-অবস্থা (`সুন্দর, দ্রুত, অত্যন্ত ভালো`) • **নাম বিশেষণ, ভাব বিশেষণ** |
| **অব্যয়** | যার ব্যয়/পরিবর্তন নেই (`এবং, কিন্তু, অথচ, বাহ্, মরি মরি, যেন`) |
| **ক্রিয়া** | **সকর্মক** (`কী/কাকে` প্রশ্ন করলে উত্তর পাওয়া যায়) • **অকর্মক** (উত্তর পাওয়া যায় না: `শিশু ঘুমায়`) • **দ্বিকর্মক** (২টি কর্ম: `মা শিশুকে চাঁদ দেখাচ্ছেন`) • **প্রযোজক** (`মা শিশুকে চাঁদ দেখাচ্ছেন`) • **যৌগিক ক্রিয়া** (`উঠে পড়ল, শুনে রাখ`) |
| **অনুসর্গ (কর্মপ্রবচনীয়)** | আলাদা শব্দ হিসেবে বিভক্তির মতো কাজ করে: `দ্বারা, দিয়া, কর্তৃক, হতে, থেকে, চেয়ে, বিনে, বিনা, অপেক্ষা, পর্যন্ত, প্রতি, জন্য` |""",
        "summary": [
            "কোনো কাজের নাম বোঝালে ভাববাচক বিশেষ্য (গমন, দর্শন, শয়ন, ভোজন)।",
            "ক্রিয়াকে ‘কী/কাকে’ দিয়ে প্রশ্ন করলে উত্তর মিললে সকর্মক; না মিললে অকর্মক।",
            "বিভক্তি শব্দের সাথে যুক্ত থাকে (বইয়ে), কিন্তু অনুসর্গ আলাদা শব্দ হিসেবে বসে (থেকে, দ্বারা, চেয়ে, বিনা)।",
            "বাক্যে ব্যবহারের ওপর পদ নির্ভর করে (যেমন: ‘ভালো’ বিশেষণ আবার কখনো বিশেষ্য)।",
        ],
        "formulas": [
            "কী/কাকে + ক্রিয়া = কর্ম → থাকলে সকর্মক, না থাকলে অকর্মক।",
            "কাজের নাম (গমন/দর্শন/শয়ন) = ভাববাচক বিশেষ্য।",
            "আলাদা শব্দ + বিভক্তির কাজ = অনুসর্গ (হতে, থেকে, দ্বারা, দিয়ে, চেয়ে)।",
        ],
        "cards": [
            ("'গমন', 'দর্শন', 'ভোজন', 'শয়ন' কোন ধরনের বিশেষ্য?", "ভাববাচক বিশেষ্য (ক্রিয়ার ভাব বা কাজের নাম বোঝায়)।", "কাজের নাম = ভাববাচক বিশেষ্য!", "বিশেষ্য"),
            ("সকর্মক, অকর্মক ও প্রযোজক ক্রিয়া চেনার উপায়?", "কী/কাকে-এর উত্তর পেলে সকর্মক; না পেলে অকর্মক; অন্যকে দিয়ে করালে প্রযোজক (মা শিশুকে চাঁদ দেখাচ্ছেন)।", "কী/কাকে = কর্ম!", "ক্রিয়া"),
            ("বিভক্তি ও অনুসর্গের পার্থক্য?", "বিভক্তি শব্দের সাথে লেগে থাকে (-এ, -তে, -কে); অনুসর্গ স্বাধীন শব্দ (থেকে, দ্বারা, দিয়ে, চেয়ে, জন্য)।", "স্বাধীন শব্দ = অনুসর্গ!", "অনুসর্গ"),
            ("যৌগিক ক্রিয়া ও মিশ্র ক্রিয়ার পার্থক্য?", "যৌগিক: অসমাপিকা + সমাপিকা ক্রিয়া (বসে পড়ল, হেসে উঠল)। মিশ্র: বিশেষ্য/বিশেষণ + ক্রিয়া (তাজমহল দর্শন করলাম)।", "ক্রিয়া+ক্রিয়া = যৌগিক • নাম+ক্রিয়া = মিশ্র!", "ক্রিয়া"),
        ],
    },
    {
        "key": "10-karok-bibhokti",
        "file": "bangla-topic-10-karok-bibhokti.json",
        "slug": "karok",
        "group": "শব্দ গঠন, পদ ও বাক্যতত্ত্ব",
        "title": "১০. কারক ও বিভক্তি",
        "short": "কারক ও বিভক্তি",
        "topics": ["৬টি কারক চেনার প্রশ্ন", "৭টি বিভক্তি", "সম্বন্ধ ও সম্বোধন (অ-কারক)", "কঠিন পরীক্ষায় আসা উদাহরণ"],
        "rules_md": """## সংক্ষিপ্ত নোট: কারক ও বিভক্তি চেনার সুপার টেবিল

| কারক | ক্রিয়াকে কী প্রশ্ন করবে? | বিভক্তিসহ ক্লাসিক উদাহরণ |
|---|---|---|
| **কর্তৃকারক** | **কে / কারা?** | `পাগলে` কিনা বলে (কর্তায় ৭মী) • `বাঘে-মহিষে` একঘাটে জল খায় (ব্যতিহার কর্তা) |
| **কর্মকারক** | **কী / কাকে?** | `গুরুজনে` কর নতি (কর্মে ৭মী) • `জিজ্ঞাসিব জনে জনে` (কর্মে ৭মী) • `ডাক্তার` ডাক (কর্মে শূন্য) |
| **করণকারক** | **কী দ্বারা / কী উপায়ে?** | `টাকায়` টাকা হয় (করণে ৭মী) • `ছাত্ররা বল` খেলে (করণে শূন্য) • `ফুলে ফুলে` ঘর ভরেছে (করণে ৭মী) |
| **সম্প্রদানকারক** | **কাকে (স্বত্বত্যাগ করে)?** | `ভিখারিকে` ভিক্ষা দাও • `ধোপাকে` কাপড় দাও *(স্বত্বত্যাগ নেই → **কর্মকারক**!)* • `অন্ধজনে` দেহ আলো (সম্প্রদানে ৭মী) |
| **অপাদানকারক** | **কোথা হতে / কিসের চেয়ে / ভয়-পতন?** | `বিপদে` মোরে রক্ষা কর (অপাদানে ৭মী) • `তিলে` তৈল হয় (অপাদানে ৭মী) • `টাকায়` সুদ আসে (অপাদান) |
| **অধিকরণকারক** | **কোথায় / কখন / কোন বিষয়ে?** | `তিলে` তৈল আছে (অধিকরণে ৭মী) • `সকালে` বৃষ্টি হবে (কালাধিকরণ) • `সূর্যোদয়ে` অন্ধকার দূর হয় (ভাবাধিকরণ) |

> **মনে রাখো:** ‘তিলে তৈল **হয়**’ (উৎপন্ন → **অপাদান**) বনাম ‘তিলে তৈল **আছে**’ (আধার → **অধিকরণ**)! আর ‘**ধোপাকে** কাপড় দাও’ (ফেরত নেবে → **কর্ম**) বনাম ‘**ভিখারিকে** ভিক্ষা দাও’ (ফেরত নেবে না → **সম্প্রদান**)!""",
        "summary": [
            "প্রশ্ন সূত্র: কে=কর্তা, কী/কাকে=কর্ম, কী দিয়ে=করণ, স্বত্বত্যাগ করে কাকে=সম্প্রদান, কোথা হতে/ভয়/পতন=অপাদান, কোথায়/কখন/বিষয়ে=অধিকরণ।",
            "বিভক্তি চেনা: ০/অ=প্রথমা, কে/রে=দ্বিতীয়া, দ্বারা/দিয়া/কর্তৃক=তৃতীয়া, কে/রে(স্বত্বত্যাগ)=চতুর্থী, হতে/থেকে/চেয়ে=পঞ্চমী, র/এর=ষষ্ঠী, এ/য়/তে=সপ্তমী।",
            "শীর্ষ ফাঁদ: ‘তিলে তৈল হয়’ (অপাদান) vs ‘তিলে তৈল আছে’ (অধিকরণ); ‘ভিখারিকে ভিক্ষা দাও’ (সম্প্রদান) vs ‘ধোপাকে কাপড় দাও’ (কর্ম)।",
        ],
        "formulas": [
            "হওয়া/ভয়/রক্ষা/পতন/উৎপত্তি = অপাদান • থাকা/স্থান/কাল/বিষয় = অধিকরণ।",
            "স্বত্বত্যাগ করে দান = সম্প্রদান • ফেরত পাবে = কর্ম।",
            "তৃতীয়া ও পঞ্চমী (দ্বারা/হতে) অনুসর্গ; সপ্তমী = -এ, -য়, -তে!",
        ],
        "cards": [
            ("'তিলে তৈল হয়' vs 'তিলে তৈল আছে' — কোন কারক?", "তিলে তৈল হয় = অপাদান কারক (উৎপত্তি); তিলে তৈল আছে = অধিকরণ কারক (স্থান/আধার)।", "হয় = অপাদান • আছে = অধিকরণ!", "সুপার ফাঁদ"),
            ("'ভিখারিকে ভিক্ষা দাও' vs 'ধোপাকে কাপড় দাও'?", "ভিখারিকে = সম্প্রদান (স্বত্বত্যাগ করে দান, ৪র্থী)। ধোপাকে = কর্মকারক (ফেরত নেওয়া হবে, ২য়া)।", "ফেরত নেই = সম্প্রদান!", "সুপার ফাঁদ"),
            ("'বিপদে মোরে রক্ষা কর' ও 'পাপে বিরত হও' কোন কারক?", "উভয়ই অপাদান কারকে সপ্তমী বিভক্তি ('রক্ষা', 'ভয়', 'বিরত', 'মুক্ত' → অপাদান)।", "রক্ষা/ভয়/বিরত = অপাদান!", "কারক"),
            ("'গুরুজনে কর নতি' ও 'পাগলে কিনা বলে' কোন কারকে কোন বিভক্তি?", "'গুরুজনে' = কর্মকারকে ৭মী। 'পাগলে' = কর্তৃকারকে ৭মী।", "কাকে নতি? = কর্ম • কে বলে? = কর্তা!", "৭মী বিভক্তি"),
            ("সম্বন্ধ ও সম্বোধন পদ কি কারক?", "না! এরা ক্রিয়ার সাথে সরাসরি যুক্ত নয়, তাই কারক নয় (অ-কারক)।", "সম্বন্ধ ও সম্বোধন = অ-কারক!", "মূল নিয়ম"),
        ],
    },
    {
        "key": "11-bakko-bachyo-joti",
        "file": "bangla-topic-11-bakko-bachyo-joti.json",
        "slug": "bakko-joti",
        "group": "শব্দ গঠন, পদ ও বাক্যতত্ত্ব",
        "title": "১১. বাক্য প্রকরণ, বাচ্য, উক্তি ও যতিচিহ্ন",
        "short": "বাক্য, বাচ্য ও যতিচিহ্ন",
        "topics": ["আকাঙ্ক্ষা, আসত্তি ও যোগ্যতা", "সরল, জটিল ও যৌগিক", "বাচ্য ও উক্তি", "বিরাম চিহ্নের বিরতিকাল"],
        "rules_md": """## সংক্ষিপ্ত নোট: বাক্য প্রকরণ, বাচ্য, উক্তি ও যতিচিহ্ন

| বিষয় | মনে রাখার মূল তথ্য |
|---|---|
| **সার্থক বাক্যের ৩ গুণ** | **আকাঙ্ক্ষা** (শেষ না হলে শোনার ইচ্ছা বাকি থাকে) • **আসত্তি** (পদের সুশৃঙ্খল সাজানো) • **যোগ্যতা** (অর্থ ও ভাবের সংগতি — *‘গরু আকাশে ওড়ে’*-এ যোগ্যতা নেই!) |
| **গঠনগত ৩ বাক্য** | **সরল** (১টি সমাপিকা ক্রিয়া) • **জটিল/মিশ্র** (সাপেক্ষ সর্বনাম: `যে-সে, যদি-তবে, যখন-তখন`) • **যৌগিক** (`এবং, ও, আর, কিন্তু, অথচ, তাই`) |
| **যতিচিহ্নের বিরতিকাল** | **কমা (`,`)** = ১ বলার সময় • **সেমিকোলন (`;`)** = কমার দ্বিগুণ • **দাঁড়ি (`।`), প্রশ্ন (`?`), বিস্ময় (`!`), কোলন (`:`), ড্যাস (`—`)** = **১ সেকেন্ড** • **হাইফেন (`-`), ইলেক (`’`), বন্ধনী (`()`)** = **থেমে থাকার প্রয়োজন নেই (০ সেকেন্ড)!** |
| **বাচ্য** | কর্তৃবাচ্য, কর্মবাচ্য, ভাববাচ্য (`আমার যাওয়া হবে না`, `এখানে খেলা হবে না`) |""",
        "summary": [
            "সার্থক বাক্যের ৩ গুণ: আকাঙ্ক্ষা, আসত্তি ও যোগ্যতা ('হাতি আকাশে উড়ছে' বাক্যে যোগ্যতার অভাব)।",
            "সরল (১টি সমাপিকা), জটিল (যে-সে/যদি-তবে), যৌগিক (এবং/কিন্তু/অথচ)।",
            "যতিচিহ্নের বিরতিকাল: কমা = ১ বলার সময়; সেমিকোলন = কমার দ্বিগুণ; দাঁড়ি/প্রশ্ন/বিস্ময়/কোলন/ড্যাস = ১ সেকেন্ড; হাইফেন/ইলেক/বন্ধনী = ০ (থেমে থাকা লাগে না)।",
        ],
        "formulas": [
            "হাইফেন (-), ইলেক (’), বন্ধনী () → বিরতিকাল ০!",
            "কমা (,) = ১ বলতে যতক্ষণ • সেমিকোলন (;) = কমার দ্বিগুণ • দাঁড়ি/কোলন/ড্যাস = ১ সেকেন্ড।",
            "যে-সে / যদি-তবে = জটিল • এবং/কিন্তু/অথচ = যৌগিক।",
        ],
        "cards": [
            ("কোন কোন বিরাম চিহ্নে থামার প্রয়োজন নেই?", "হাইফেন (-), ইলেক বা লোপ চিহ্ন (’), এবং বন্ধনী চিহ্ন ((), {}, [])।", "হাই-ইলে-বন্ধ = ০ বিরতি!", "যতিচিহ্ন"),
            ("কমা ও সেমিকোলনের বিরতিকাল কতটুকু?", "কমা (,) = ১ (এক) বলার সময়; সেমিকোলন (;) = কমার দ্বিগুণ সময়।", "সেমিকোলন = ২ × কমা!", "যতিচিহ্ন"),
            ("সার্থক বাক্যের ৩টি গুণ কী কী?", "আকাঙ্ক্ষা, আসত্তি (পদের ক্রমবিন্যাস), এবং যোগ্যতা (অর্থের সংগতি)।", "আ-আ-যো!", "বাক্য"),
            ("'আমার যাওয়া হবে না' এবং 'কোনো কথা বলা হবে না' কোন বাচ্য?", "ভাববাচ্য (কর্তার প্রধান্য নেই, ক্রিয়ার ভাবই প্রধান)।", "কর্তা ষষ্ঠী + হবে/যাবে = ভাববাচ্য!", "বাচ্য"),
            ("সরল, জটিল ও যৌগিক বাক্য চেনার সহজ সূত্র?", "১টি সমাপিকা = সরল; সাপেক্ষ জোড়া (যদি-তবে/যে-সে) = জটিল; সংযোজক অব্যয় (এবং/কিন্তু) = যৌগিক।", "জোড়া=জটিল • অব্যয়=যৌগিক!", "বাক্য গঠন"),
        ],
    },
    {
        "key": "12-somarthok",
        "file": "bangla-topic-12-somarthok.json",
        "slug": "somarthok",
        "group": "শব্দার্থ, বাগধারা, এক কথায় ও পরিভাষা",
        "title": "১২. সমার্থক শব্দ ও প্রতিশব্দ",
        "short": "সমার্থক শব্দ",
        "topics": ["অগ্নি, সূর্য, চন্দ্র, পানি", "বায়ু, সমুদ্র, পৃথিবী, পর্বত", "রাত্রি, চোখ, পদ্ম, নারী"],
        "rules_md": """## সংক্ষিপ্ত নোট: শীর্ষ পরীক্ষায় আসা সমার্থক শব্দ

| শব্দ | সবচেয়ে গুরুত্বপূর্ণ প্রতিশব্দগুলো |
|---|---|
| **সূর্য** | `রবি, তপন, ভানু, ভাস্কর, দিবাকর, দিনকর, মার্তণ্ড, সবিতা, অর্ক, মিহির, আদিত্য, অংশুমান` |
| **চন্দ্র** | `চাঁদ, শশী, শশাঙ্ক, হিমাংশু, সুধাকর, নিশাকর, বিধু, সোম, ইন্দু, মৃগাঙ্ক, কলাধর` |
| **অগ্নি** | `আগুন, অনল, পাবক, বহ্নি, হুতাশন, বৈশ্বানর, কৃশানু, শিখা, বিভাবসু` |
| **জল / পানি** | `সলিল, বারি, নীর, অম্বু, অপ, তোয়, পয়ঃ, উদক, জীবন, পানীয়` |
| **সমুদ্র** | `সাগর, অর্ণব, বারিধি, জলধি, সিন্ধু, পারাবার, রত্নাকর, উদধি, পয়োনিধি` |
| **পৃথিবী** | `ধরা, ধরণি, বসুন্ধরা, অবনী, মেদিনী, ক্ষিতি, মহী, উর্বী, বসুমতী, ভূবন` |
| **বায়ু** | `বাতাস, পবন, সমীর, সমীরণ, অনিল, মারুত, বাত, প্রবঞ্জন` |
| **পর্বত** | `পাহাড়, অদ্রি, গিরি, শৈল, নগ, অচল, ভূধর, মহীধর` |
| **পদ্ম** | `কমল, পঙ্কজ, সরোজ, শতদল, অরবিন্দ, নলিন, রাজীব, উৎপল, কুবলয়` |
| **রাত্রি** | `নিশা, রজনী, যামিনী, শর্বরী, বিভাবরী, ত্রিযামা, নিশীথিনী` |""",
        "summary": [
            "‘জল’ শব্দের সাথে ‘-ধর’=মেঘ (জলধর), ‘-ধি’=সমুদ্র (জলধি, বারিধি), ‘-জ’=পদ্ম (জলজ, পঙ্কজ)!",
            "‘অনল’=আগুন, কিন্তু ‘অনিল’=বাতাস — পরীক্ষায় সবচেয়ে বড় বানান-অর্থ ফাঁদ!",
            "‘অর্ক/তপন/মার্তণ্ড/সবিতা’=সূর্য; ‘বিধু/হিমাংশু/শশাঙ্ক/মৃগাঙ্ক’=চন্দ্র; ‘শর্বরী/যামিনী/বিভাবরী’=রাত্রি।",
        ],
        "formulas": [
            "জল/বারি + ধি = সমুদ্র • + ধর = মেঘ • + জ = পদ্ম!",
            "অনল = আগুন • অনিল = বাতাস (ই-কার মানে হাওয়া!)।",
            "দিবাকর/দিনকর = সূর্য • নিশাকর/সুধাকর = চাঁদ।",
        ],
        "cards": [
            ("একই 'জল/বারি' থেকে মেঘ, সমুদ্র ও পদ্ম বানানোর সূত্র?", "জল/বারি + ধি = সমুদ্র (বারিধি, জলধি) • + ধর = মেঘ (জলধর, বারিধর) • + জ = পদ্ম (জলজ, পঙ্কজ)।", "ধি=সমুদ্র, ধর=মেঘ, জ=পদ্ম!", "সুপার সূত্র"),
            ("'অনল' বনাম 'অনিল' ও 'বিধু' বনাম 'বধূ'?", "অনল = আগুন; অনিল = বাতাস। বিধু = চাঁদ; বধূ = স্ত্রী।", "অনিল = বাতাস (ই-কার!)।", "ফাঁদ"),
            ("সূর্য-এর ৫টি কঠিন সমার্থক শব্দ?", "মার্তণ্ড, সবিতা, অর্ক, মিহির, ভাস্কর (আরও: রবি, তপন, দিবাকর, আদিত্য)।", "মার্তণ্ড ও সবিতা খুব আসে!", "সমার্থক"),
            ("পৃথিবী ও পর্বতের ৪টি করে সমার্থক শব্দ?", "পৃথিবী: অবনী, মেদিনী, উর্বী, ক্ষিতি। পর্বত: অদ্রি, নগ, শৈল, ভূধর।", "অচল/নগ/ভূধর = পর্বত!", "সমার্থক"),
            ("রাত্রি ও পদ্ম-এর ৫টি করে সমার্থক শব্দ?", "রাত্রি: শর্বরী, যামিনী, বিভাবরী, ত্রিযামা, নিশীথিনী। পদ্ম: কমল, পঙ্কজ, সরোজ, অরবিন্দ, শতদল।", "বিভাবরী/শর্বরী = রাত!", "সমার্থক"),
        ],
    },
    {
        "key": "13-biporit",
        "file": "bangla-topic-13-biporit.json",
        "slug": "biporit",
        "group": "শব্দার্থ, বাগধারা, এক কথায় ও পরিভাষা",
        "title": "১৩. বিপরীতার্থক শব্দ",
        "short": "বিপরীত শব্দ",
        "topics": ["উচ্চ-গুরুত্বপূর্ণ বিপরীত শব্দ", "উপসর্গ দিয়ে বিপরীত", "অর্থবিভ্রান্তিকর জোড়া"],
        "rules_md": """## সংক্ষিপ্ত নোট: শীর্ষ পরীক্ষায় আসা বিপরীতার্থক শব্দ

| শব্দ | বিপরীত | শব্দ | বিপরীত |
|---|---|---|---|
| `অনুগ্রহ` | **নিগ্রহ** | `আবাহন` | **বিসর্জন** |
| `অর্বাচীন` | **প্রাচীন** | `ইহলোক` | **পরলোক** |
| `উগ্র` | **সৌম্য** | `ঈষৎ` | **প্রচুর / অধিক** |
| `ঋজু` | **বঙ্কিম / বক্র** | `ঐহিক` | **পারত্রিক** |
| `কৃশ` | **স্থূল** | `খাতক` | **মহাজন** |
| `চপল` | **গম্ভীর** | `জঙ্গম` | **স্থাবর** |
| `নৈসর্গিক` | **কৃত্রিম** | `নশ্বর` | **অবিনশ্বর / শাশ্বত** |
| `প্রাচ্য` | **প্রতীচ্য** | `বহিঃ` | **অন্তঃ** |
| `সংশয়` | **প্রত্যয়** | `সৌম্য` | **উগ্র / করাল** |
| `হ্রাস` | **বৃদ্ধি** | `আবির্ভাব` | **তিরোভাব** |""",
        "summary": [
            "প্রায়ই আসা কঠিন জোড়া: অর্বাচীন↔প্রাচীন, জঙ্গম↔স্থাবর, খাতক↔মহাজন, ঋজু↔বঙ্কিম, ঐহিক↔পারত্রিক, প্রাচ্য↔প্রতীচ্য।",
            "খেয়াল করো: ‘নশ্বর’↔‘শাশ্বত/অবিনশ্বর’; ‘আবির্ভাব’↔‘তিরোভাব’; ‘আবাহন’↔‘বিসর্জন’; ‘উগ্র’↔‘সৌম্য’।",
            "তৎসম শব্দের বিপরীত শব্দ তৎসম, আর তদ্ভব/চলিত শব্দের বিপরীত চলিত রাখতে হয়।",
        ],
        "formulas": [
            "আবির্ভাব ↔ তিরোভাব • আবাহন ↔ বিসর্জন • জঙ্গম ↔ স্থাবর!",
            "ঋজু (সোজা) ↔ বঙ্কিম (বাঁকা) • ঐহিক ↔ পারত্রিক!",
            "প্রাচ্য (পূর্ব) ↔ প্রতীচ্য (পশ্চিম) • খাতক (ঋণী) ↔ মহাজন (দাতা)।",
        ],
        "cards": [
            ("বিপরীত বলো: জঙ্গম, ঋজু, অর্বাচীন, খাতক?", "স্থাবর, বঙ্কিম/বক্র, প্রাচীন, মহাজন।", "জঙ্গম (চলমান) ↔ স্থাবর (স্থির)!", "বিপরীত"),
            ("বিপরীত বলো: আবির্ভাব, আবাহন, ঐহিক, প্রাচ্য?", "তিরোভাব, বিসর্জন, পারত্রিক, প্রতীচ্য।", "প্রাচ্য=পূর্ব, প্রতীচ্য=পশ্চিম!", "বিপরীত"),
            ("বিপরীত বলো: উগ্র, নৈসর্গিক, নশ্বর, সংশয়?", "সৌম্য, কৃত্রিম, শাশ্বত/অবিনশ্বর, প্রত্যয়।", "নৈসর্গিক = প্রাকৃতিক ↔ কৃত্রিম!", "বিপরীত"),
            ("বিপরীত বলো: কৃশ, চপল, আকুঞ্চন, উদয়?", "স্থূল, গম্ভীর, প্রসারণ, অস্ত।", "কৃশ = রোগা ↔ স্থূল = মোটা!", "বিপরীত"),
        ],
    },
    {
        "key": "14-bagdhara-probad",
        "file": "bangla-topic-14-bagdhara-probad.json",
        "slug": "bagdhara",
        "group": "শব্দার্থ, বাগধারা, এক কথায় ও পরিভাষা",
        "title": "১৪. বাগধারা ও প্রবাদ-প্রবচন",
        "short": "বাগধারা ও প্রবাদ",
        "topics": ["অতি-গুরুত্বপূর্ণ বাগধারা", "বিভ্রান্তিকর জোড়া বাগধারা", "প্রবাদ ও ইংরেজি সমার্থক"],
        "rules_md": """## সংক্ষিপ্ত নোট: শীর্ষ বিভ্রান্তিকর বাগধারা জোড়া

| বাগধারা | অর্থ | বিপরীত/পার্থক্য জোড়া |
|---|---|---|
| `অগাধ জলের মাছ` | **খুব চালাক** | বনাম `কেতাদুরস্ত` (পরিপাটি) |
| `উনপাঁজুরে` | **হতভাগ্য** | বনাম `অক্কা পাওয়া` (মারা যাওয়া) |
| `তামার বিষ` | **অর্থের কুপ্রভাব** | বনাম `অমাবস্যার চাঁদ` (অদৃশ্য বস্তু) |
| `শাঁখের করাত` | **উভয় সংকট** | বনাম `সাপের ছুঁচো গেলা` (অনিচ্ছায় বাধ্য হওয়া) |
| `কাঁকন` / `ননীর পুতুল` | **শ্রমবিমুখ** | বনাম `কুঁপমণ্ডূক` (সীমিত জ্ঞানের মানুষ) |
| `রাবণের চিতা` | **চির অশান্তি** | বনাম `গড্ডলিকা প্রবাহ` (অন্ধ অনুকরণ) |
| `তাসের ঘর` | **ক্ষণস্থায়ী বস্তু** | বনাম `ভুষণ্ডীর কাক` (দীর্ঘজীবী) |
| `ঢাকের কাঠি` | **মোসাহেব / তোষামুদে** | বনাম `ঢাকের বাঁয়া` (অপ্রয়োজনীয়/অকর্মণ্য সঙ্গী) |
| `বাগীশ` / `আক্কেল সেলামি` | `আক্কেল সেলামি` = নির্বুদ্ধিতার দণ্ড | `ষোলো কলা` = সম্পূর্ণ • `ঊনিশ-বিশ` = সামান্য পার্থক্য |""",
        "summary": [
            "প্রায়ই আসে এমন জোড়া গুলিয়ে ফেলো না: ‘ঢাকের কাঠি’ (তোষামুদে) vs ‘ঢাকের বাঁয়া’ (অপ্রয়োজনীয়); ‘রাবণের চিতা’ (চির অশান্তি) vs ‘তাসের ঘর’ (ক্ষণস্থায়ী)।",
            "‘শাঁখের করাত’ = উভয় সংকট; ‘তামার বিষ’ = অর্থের কুপ্রভাব; ‘গড্ডলিকা প্রবাহ’ = অন্ধ অনুকরণ; ‘ভুষণ্ডীর কাক’ = দীর্ঘজীবী।",
            "বাগধারা সবসময় আক্ষরিক নয় — ভাবগত/লাক্ষণিক অর্থ ধরে উত্তর করো।",
        ],
        "formulas": [
            "ঢাকের কাঠি = তোষামুদে • ঢাকের বাঁয়া = অপ্রয়োজনীয়!",
            "তামার বিষ = অর্থের কুপ্রভাব • রাবণের চিতা = চির অশান্তি!",
            "ভুষণ্ডীর কাক = দীর্ঘজীবী • তাসের ঘর = ক্ষণস্থায়ী • শাঁখের করাত = উভয় সংকট!",
        ],
        "cards": [
            ("'ঢাকের কাঠি' বনাম 'ঢাকের বাঁয়া'?", "ঢাকের কাঠি = তোষামুদে/মোসাহেব। ঢাকের বাঁয়া = অপ্রয়োজনীয়/অকর্মণ্য সঙ্গী।", "কাঠি কাজে লাগে (তোষামোদ), বাঁয়া লাগে না!", "বাগধারা"),
            ("'অগাধ জলের মাছ', 'কুঁপমণ্ডূক', 'ভুষণ্ডীর কাক'?", "খুব চালাক • সীমিত জ্ঞানের মানুষ • দীর্ঘজীবী ব্যক্তি।", "কূপের ব্যাঙ = সীমিত জ্ঞান!", "বাগধারা"),
            ("'তামার বিষ', 'রাবণের চিতা', 'শাঁখের করাত', 'গড্ডলিকা প্রবাহ'?", "অর্থের কুপ্রভাব • চির অশান্তি • উভয় সংকট • অন্ধ অনুকরণ।", "৪টি BCS/IBA হিট!", "বাগধারা"),
            ("'অমাবস্যার চাঁদ' বনাম 'ডুমুরের ফুল'?", "অমাবস্যার চাঁদ = অদৃশ্য বস্তু (কখনো দেখা যায় না); ডুমুরের ফুল = অদৃশ্য/অতি দুর্লভ বস্তু।", "দুটিই অত্যন্ত দুর্লভ/অদৃশ্য!", "বাগধারা"),
            ("'ননীর পুতুল', 'আক্কেল সেলামি', 'চৌদ্দ পুরুষের ভিটা'?", "শ্রমবিমুখ • নির্বুদ্ধিতার দণ্ড • পৈতৃক সম্পত্তি।", "ননীর পুতুল পরিশ্রমে গলে যায়!", "বাগধারা"),
        ],
    },
    {
        "key": "15-ek-kothay",
        "file": "bangla-topic-15-ek-kothay.json",
        "slug": "ek-kothay",
        "group": "শব্দার্থ, বাগধারা, এক কথায় ও পরিভাষা",
        "title": "১৫. এক কথায় প্রকাশ (বাক্য সংকোচন)",
        "short": "এক কথায় প্রকাশ",
        "topics": ["অতি-গুরুত্বপূর্ণ এক কথায়", "সাদৃশ্য ও বিভ্রান্তিকর জোড়া", "প্রাণী ও ডাক"],
        "rules_md": """## সংক্ষিপ্ত নোট: শীর্ষ পরীক্ষায় আসা এক কথায় প্রকাশ

| বাক্যাংশ | এক কথায় |
|---|---|
| যা পূর্বে ছিল এখন নেই | **ভূতপূর্ব** *(যা পূর্বে কখনো হয়নি = **অভূতপূর্ব**)* |
| যা দমন করা যায় না / কষ্টে দমন | অদম্য / **দুর্দমনীয়** |
| যা অতিক্রম করা যায় না | **অনতিক্রম্য** |
| যা কষ্টে লাভ করা যায় | **দুর্লভ** |
| যা সহজে লঙ্ঘন করা যায় না | **দুর্লঙ্ঘ্য** |
| যা পূর্বে দেখা যায়নি | **অদৃষ্টপূর্ব** |
| যার উপস্থিত বুদ্ধি আছে | **প্রত্যুৎপন্নমতি** |
| যার কোনো উপায় নেই | **নিরুপায়** |
| যে ভবিষ্যৎ না ভেবেই কাজ করে | **অবিমৃষ্যকারী** |
| যে নারী নিজে স্বামী নির্বাচন করে | **স্বয়ংবরা** |
| যে নারীর স্বামী ও পুত্র নেই | **অবীরা** |
| হনন করার ইচ্ছা / জয় করার ইচ্ছা | **জিঘাংসা** / **জিগীষা** |
| দেখার ইচ্ছা / শোনার ইচ্ছা / জানার ইচ্ছা | **দিদৃক্ষা** / **শুশ্রূষা** / **জিজ্ঞাসা** |
| একই গুরুর শিষ্য / একই মায়ের সন্তান | **সতীর্থ** / **সহোদর** |""",
        "summary": [
            "‘ইচ্ছা’ ভিত্তিক সিরিজ খুব আসে: হননের ইচ্ছা=জিঘাংসা, জয়ের ইচ্ছা=জিগীষা, দেখার ইচ্ছা=দিদৃক্ষা, জানার ইচ্ছা=জিজ্ঞাসা, বাঁচার ইচ্ছা=জিজীবিষা।",
            "‘যার উপস্থিত বুদ্ধি আছে’ = প্রত্যুৎপন্নমতি; ‘যে ভবিষ্যৎ না ভেবে কাজ করে’ = অবিমৃষ্যকারী।",
            "‘যা পূর্বে ছিল এখন নেই’ = ভূতপূর্ব; ‘যা পূর্বে কখনো হয়নি’ = অভূতপূর্ব।",
        ],
        "formulas": [
            "জিঘাংসা (হনন) • জিগীষা (জয়) • জিজীবিষা (বাঁচা) • দিদৃক্ষা (দেখা)!",
            "অবীরা = স্বামী+পুত্র নেই • অনূঢ়া = অবিবাহিতা • স্বয়ংবরা = নিজে বর বাছে!",
            "অবিমৃষ্যকারী = না ভেবে কাজ করে • প্রত্যুৎপন্নমতি = উপস্থিত বুদ্ধি!",
        ],
        "cards": [
            ("ইচ্ছা সিরিজ: হনন, জয়, বাঁচা, দেখা, শোনা, জানা?", "জিঘাংসা, জিগীষা, জিজীবিষা, দিদৃক্ষা, শুশ্রূষা, জিজ্ঞাসা।", "৬টিই সুপার হিট!", "এক কথায়"),
            ("'যে ভবিষ্যৎ না ভেবেই কাজ করে' ও 'যার উপস্থিত বুদ্ধি আছে'?", "অবিমৃষ্যকারী • প্রত্যুৎপন্নমতি।", "উপস্থিত বুদ্ধি = প্রত্যুৎপন্নমতি!", "এক কথায়"),
            ("'যা পূর্বে ছিল এখন নেই' বনাম 'যা পূর্বে কখনো হয়নি'?", "ভূতপূর্ব বনাম অভূতপূর্ব।", "'অ' মানে কখনো হয়নি!", "এক কথায়"),
            ("নারীবিষয়ক: স্বামী+পুত্র নেই • স্বামী বিদেশে • নিজে বর বাছে?", "অবীরা • প্রোষিতভর্তৃকা • স্বয়ংবরা।", "ভর্তা = স্বামী → প্রোষিতভর্তৃকা!", "এক কথায়"),
            ("'একই গুরুর শিষ্য' ও 'আজীবন অবিবাহিত পুরুষ'?", "সতীর্থ • অকৃতদার (অবিবাহিত)।", "একই গুরুর = সতীর্থ!", "এক কথায়"),
        ],
    },
    {
        "key": "16-paribhashik-anubad",
        "file": "bangla-topic-16-paribhashik-anubad.json",
        "slug": "paribhashik",
        "group": "শব্দার্থ, বাগধারা, এক কথায় ও পরিভাষা",
        "title": "১৬. পারিভাষিক শব্দ ও অনুবাদ",
        "short": "পারিভাষিক ও অনুবাদ",
        "topics": ["প্রশাসনিক ও আইনি পরিভাষা", "ব্যাংকিং ও অর্থনৈতিক পরিভাষা", "সঠিক বাংলা অনুবাদ"],
        "rules_md": """## সংক্ষিপ্ত নোট: শীর্ষ পরীক্ষায় আসা পারিভাষিক শব্দ

| ইংরেজি | বাংলা পরিভাষা | ইংরেজি | বাংলা পরিভাষা |
|---|---|---|---|
| `Agenda` | **আলোচ্যসূচি** | `Minutes` | **কার্যবিবরণী** |
| `Ad-hoc` | **তদর্থক** | `Manifesto` | **ইশতেহার** |
| `Bail` | **জামিন** | `Memorandum` | **স্মারকলিপি** |
| `Bill` | **বিল / খসড়া আইন** | `Ordinance` | **অধ্যাদেশ** |
| `Bureaucracy` | **আমলাতন্ত্র** | `Gazette` | **সরকারি বিজ্ঞপ্তি/গেজেট** |
| `Circular` | **পরিপত্র** | `Plaintiff` | **বাদী** |
| `Deputation` | **প্রেষণ** | `Defendant` | **বিবাদী** |
| `Embargo` | **অবরোধ / নিষেধাজ্ঞা** | `Quorum` | **গণপূর্তি / কোরাম** |
| `Honorarium` | **সম্মানী** | `Sub-judice` | **বিচারাধীন** |
| `Lease` | **ইজারা** | `Ultra-vires` | **ক্ষমতাবহির্ভূত** |""",
        "summary": [
            "প্রশাসনিক ও সরকারি চাকরির পরীক্ষায় Agenda (আলোচ্যসূচি), Minutes (কার্যবিবরণী), Circular (পরিপত্র), Deputation (প্রেষণ), Ordinance (অধ্যাদেশ) অত্যন্ত গুরুত্বপূর্ণ।",
            "আইনি পরিভাষা: Plaintiff (বাদী), Defendant (বিবাদী), Bail (জামিন), Sub-judice (বিচারাধীন), Ultra-vires (ক্ষমতাবহির্ভূত)।",
            "অনুবাদে আক্ষরিক শব্দ নয় — স্বাভাবিক, ভাবানুসারী বাংলা বাক্য বেছে নাও।",
        ],
        "formulas": [
            "Agenda = আলোচ্যসূচি • Minutes = কার্যবিবরণী • Circular = পরিপত্র।",
            "Deputation = প্রেষণ • Ordinance = অধ্যাদেশ • Ad-hoc = তদর্থক।",
            "Plaintiff = বাদী • Defendant = বিবাদী • Sub-judice = বিচারাধীন।",
        ],
        "cards": [
            ("Agenda, Minutes, Circular, Deputation — পরিভাষা?", "আলোচ্যসূচি, কার্যবিবরণী, পরিপত্র, প্রেষণ।", "৪টি অফিসিয়াল হিট!", "পারিভাষিক"),
            ("Ordinance, Manifesto, Memorandum, Honorarium?", "অধ্যাদেশ, ইশতেহার, স্মারকলিপি, সম্মানী।", "সংবিধান ও অফিস!", "পারিভাষিক"),
            ("Plaintiff, Defendant, Sub-judice, Ultra-vires?", "বাদী, বিবাদী, বিচারাধীন, ক্ষমতাবহির্ভূত।", "আদালত/আইন!", "পারিভাষিক"),
            ("Ad-hoc, Embargo, Lease, Bureaucracy?", "তদর্থক, নিষেধাজ্ঞা/অবরোধ, ইজারা, আমলাতন্ত্র।", "Ad-hoc = তদর্থক!", "পারিভাষিক"),
        ],
    },
    {
        "key": "17-sahitya-prachin-moddho",
        "file": "bangla-topic-17-sahitya-prachin-moddho.json",
        "slug": "sahitya-prachin",
        "group": "বাংলা সাহিত্য (Non-Grammar)",
        "title": "১৭. বাংলা সাহিত্য — প্রাচীন ও মধ্যযুগ",
        "short": "প্রাচীন ও মধ্যযুগ",
        "topics": ["চর্যাপদ ও আবিষ্কার", "অন্ধকার যুগ ও শ্রীকৃষ্ণকীর্তন", "বৈষ্ণব ও মঙ্গলকাব্য", "রোমান্টিক, আরাকান ও লোকসাহিত্য"],
        "rules_md": """## সংক্ষিপ্ত নোট: বাংলা সাহিত্য — প্রাচীন ও মধ্যযুগ

| যুগ / ধারা | কাল ও প্রধান নিদর্শন | মনে রাখার মূল তথ্য |
|---|---|---|
| **প্রাচীন যুগ (৬৫০–১২০০)** | **চর্যাপদ** (আবিষ্কার: ১৯০৭, হরপ্রসাদ শাস্ত্রী; প্রকাশ: ১৯১৬, বঙ্গীয় সাহিত্য পরিষদ) | পদসংখ্যা **সাড়ে ৪৬টি** (পাওয়া গেছে, মূল ৫০টি), কবি **২৪/২৩ জন**; আদি কবি **লুইপা**, সর্বাধিক পদ **কাহ্নপা (১৩টি)**, ভাষা **সান্ধ্য/আলো-আঁধারি** |
| **অন্ধকার যুগ (১২০১–১৩৫০)** | *শূন্যপুরাণ* (রামাই পণ্ডিত), *সেক শুভোদয়া* (হলায়ুধ মিশ্র) | তুর্কি আক্রমণোত্তর নিষ্প্রভ কাল |
| **শ্রীকৃষ্ণকীর্তন** | **বড়ু চণ্ডীদাস** (আবিষ্কার: ১৯০৯, বসন্তরঞ্জন রায়; প্রকাশ: ১৯১৬) | খণ্ড **১৩টি**, চরিত্র ৩টি (কৃষ্ণ, রাধা, বড়ায়ি) |
| **মঙ্গলকাব্য** | মনসামঙ্গল (**কানা হরিদত্ত**, বিজয়গুপ্ত), চণ্ডীমঙ্গল (**মুকুন্দরাম চক্রবর্তী**), অন্নদামঙ্গল (**ভারতচন্দ্র রায়গুণাকর**) | আদি কবি কানা হরিদত্ত; যুগসন্ধির পূর্বের শেষ বড় কবি ভারতচন্দ্র |
| **রোমান্টিক ও আরাকান** | **শাহ মুহম্মদ সগীর** (*ইউসুফ-জুলেখা* — আদি মুসলমান কবি), **দৌলত কাজী** (*সতী ময়না ও লোরচন্দ্রানী*), **আলাওল** (*পদ্মাবতী*, *তোহফা*) | আরাকান রাজসভার প্রথম বাঙালি কবি দৌলত কাজী; শ্রেষ্ঠ কবি আলাওল |
| **লোকসাহিত্য ও গীতিকা** | **মৈমনসিংহ গীতিকা** (সংগ্রাহক: চন্দ্রকুমার দে; সম্পাদক: দীনেশচন্দ্র সেন) | *মহুয়া, মলুয়া, দেওয়ানা মদিনা* |""",
        "summary": [
            "প্রাচীন যুগ (৬৫০–১২০০): চর্যাপদ আবিষ্কার ১৯০৭ (নেপাল, হরপ্রসাদ শাস্ত্রী), প্রকাশ ১৯১৬; আদি কবি লুইপা, সর্বাধিক পদ কাহ্নপা (১৩টি)।",
            "শ্রীকৃষ্ণকীর্তন: বড়ু চণ্ডীদাস (আবিষ্কার ১৯০৯, প্রকাশ ১৯১৬, ১৩টি খণ্ড)।",
            "মঙ্গলকাব্য: মনসামঙ্গল (কানা হরিদত্ত/বিজয়গুপ্ত), চণ্ডীমঙ্গল (মুকুন্দরাম), অন্নদামঙ্গল (ভারতচন্দ্র — ‘আমার সন্তান যেন থাকে দুধে ভাতে’)।",
            "মুসলমান কবি ও আরাকান রাজসভা: শাহ মুহম্মদ সগীর (ইউসুফ-জুলেখা), দৌলত কাজী (সতী ময়না), আলাওল (পদ্মাবতী)।",
        ],
        "formulas": [
            "আবিষ্কার: চর্যাপদ (১৯০৭, হরপ্রসাদ) • শ্রীকৃষ্ণকীর্তন (১৯০৯, বসন্তরঞ্জন) • উভয়ই প্রকাশ ১৯১৬!",
            "লুইপা = আদি কবি • কাহ্নপা = সর্বাধিক পদ (১৩টি) • ভুসুকুপা = নিজেকে বাঙালি বলেছেন!",
            "ইউসুফ-জুলেখা = শাহ মুহম্মদ সগীর • পদ্মাবতী = আলাওল • সতী ময়না = দৌলত কাজী।",
        ],
        "cards": [
            ("চর্যাপদ আবিষ্কার, প্রকাশ ও সর্বাধিক পদ রচয়িতা?", "আবিষ্কার ১৯০৭ (নেপালের রাজগ্রন্থশালা, হরপ্রসাদ শাস্ত্রী); প্রকাশ ১৯১৬ (বঙ্গীয় সাহিত্য পরিষদ)। আদি কবি: লুইপা; সর্বাধিক পদ: কাহ্নপা (১৩টি)।", "১৯০৭ আবিষ্কার → ১৯১৬ প্রকাশ!", "প্রাচীন যুগ"),
            ("শ্রীকৃষ্ণকীর্তন কাব্যের রচয়িতা, আবিষ্কার ও খণ্ডসংখ্যা?", "বড়ু চণ্ডীদাস; আবিষ্কার ১৯০৯ (বসন্তরঞ্জন রায় বিদ্বদ্বল্লভ, গোয়ালঘর থেকে); খণ্ড ১৩টি; প্রকাশ ১৯১৬।", "১৩ খণ্ড, ১৯০৯ আবিষ্কার!", "মধ্যযুগ"),
            ("মনসামঙ্গল, চণ্ডীমঙ্গল ও অন্নদামঙ্গলের প্রধান কবি?", "মনসামঙ্গল: কানা হরিদত্ত (আদি), বিজয়গুপ্ত। চণ্ডীমঙ্গল: মুকুন্দরাম চক্রবর্তী। অন্নদামঙ্গল: ভারতচন্দ্র রায়গুণাকর।", "ম-কা • চ-মু • অ-ভা!", "মঙ্গলকাব্য"),
            ("আরাকান রাজসভার প্রথম ও শ্রেষ্ঠ কবি এবং তাঁদের কাব্য?", "প্রথম: দৌলত কাজী (সতী ময়না ও লোরচন্দ্রানী)। শ্রেষ্ঠ: আলাওল (পদ্মাবতী, সয়ফুলমূলক বদিউজ্জামাল)।", "দৌলত=প্রথম • আলাওল=শ্রেষ্ঠ!", "আরাকান"),
            ("বাংলা সাহিত্যের প্রথম মুসলমান কবি ও তাঁর কাব্য?", "শাহ মুহম্মদ সগীর; কাব্য: 'ইউসুফ-জুলেখা' (পঞ্চদশ শতক)।", "ইউসুফ-জুলেখা!", "রোমান্টিক"),
        ],
    },
    {
        "key": "18-sahitya-adhunik-bibidh",
        "file": "bangla-topic-18-sahitya-adhunik.json",
        "slug": "sahitya-adhunik",
        "group": "বাংলা সাহিত্য (Non-Grammar)",
        "title": "১৮. বাংলা সাহিত্য — আধুনিক যুগ, কবি-সাহিত্যিক ও বিবিধ",
        "short": "আধুনিক যুগ ও বিবিধ",
        "topics": ["ফোর্ট উইলিয়াম ও গদ্যযুগ", "রবীন্দ্রনাথ, নজরুল, বঙ্কিম, শরৎ", "মাইকেল, জীবনানন্দ, জসীম উদ্‌দীন", "মুক্তিযুদ্ধ, ছদ্মনাম ও পত্রিকা"],
        "rules_md": """## সংক্ষিপ্ত নোট: আধুনিক যুগ — ছদ্মনাম, উপাধি ও প্রথম গ্রন্থ

| সাহিত্যিক | ছদ্মনাম / উপাধি | প্রধান গ্রন্থ / মাইলফলক |
|---|---|---|
| **রবীন্দ্রনাথ ঠাকুর** | *ভানুসিংহ ঠাকুর* • বিশ্বকবি | *গীতাঞ্জলি* (নোবেল ১৯১৩), *শেষের কবিতা, গোরা, চোখের বালি, রক্তকরবী* |
| **কাজী নজরুল ইসলাম** | বিদ্রোহী কবি • জাতীয় কবি | *অগ্নিবীণা* (১৯২২), *বিষের বাঁশি, বাঁধন-হারা* (প্রথম উপন্যাস), *সঞ্চিতা* |
| **মাইকেল মধুসূদন দত্ত** | আধুনিক কবিতার জনক | *মেঘনাদবধ কাব্য* (প্রথম সার্থক মহাকাব্য), *শর্মিষ্ঠা* (প্রথম সার্থক নাটক), *চতুর্দশপদী কবিতাবলী* (সনেট) |
| **বঙ্কিমচন্দ্র চট্টোপাধ্যায়** | সাহিত্যসম্রাট | *দুর্গেশনন্দিনী* (প্রথম সার্থক উপন্যাস, ১৮৬৫), *কপালকুণ্ডলা, বিষবৃক্ষ, কমলাকান্তের দপ্তর* |
| **শরৎচন্দ্র চট্টোপাধ্যায়** | অপরাজেয় কথাশিল্পী | *শ্রীকান্ত, দেবদাস, পথের দাবী, গৃহদাহ, মহেশ* |
| **প্রমথ চৌধুরী / কালীপ্রসন্ন / প্যারীচাঁদ** | `বীরবল` / `হুতোম প্যাঁচা` / `টেকচাঁদ ঠাকুর` | *সবুজপত্র* (১৯১৪) / *হুতোম প্যাঁচার নকশা* / *আলালের ঘরের দুলাল* (১৮৫৮) |
| **মুক্তিযুদ্ধভিত্তিক গ্রন্থ** | উপন্যাস: *রাইফেল রোটি আওরাত* (আনোয়ার পাশা), *জাহান্নাম হইতে বিদায়* (শওকত ওসমান), *আগুনের পরশমণি* (হুমায়ূন আহমেদ) | স্মৃতিকথা: *একাত্তরের দিনগুলি* (জাহানারা ইমাম) • নাটক: *পায়ের আওয়াজ পাওয়া যায়* (সৈয়দ শামসুল হক) |""",
        "summary": [
            "প্রথম বাংলা উপন্যাস ‘আলালের ঘরের দুলাল’ (প্যারীচাঁদ মিত্র), প্রথম সার্থক উপন্যাস ‘দুর্গেশনন্দিনী’ (বঙ্কিমচন্দ্র, ১৮৬৫), প্রথম সার্থক মহাকাব্য ‘মেঘনাদবধ’ (মাইকেল)।",
            "ছদ্মনাম মুখস্থ রাখো: বীরবল (প্রমথ), টেকচাঁদ (প্যারীচাঁদ), ভানুসিংহ (রবীন্দ্র), যাযাবর (বিনয় মুখোপাধ্যায়), বনফুল (বলাইচাঁদ), পরশুরাম (রাজশেখর বসু), গাজী মিয়া (মীর মশাররফ)।",
            "মুক্তিযুদ্ধভিত্তিক: রাইফেল রোটি আওরাত (আনোয়ার পাশা), একাত্তরের দিনগুলি (জাহানারা ইমাম), পায়ের আওয়াজ পাওয়া যায় (সৈয়দ শামসুল হক)।",
        ],
        "formulas": [
            "ভানুসিংহ=রবীন্দ্র • বীরবল=প্রমথ • টেকচাঁদ=প্যারীচাঁদ • হুতোম=কালীপ্রসন্ন • গাজী মিয়া=মীর মশাররফ!",
            "বনফুল=বলাইচাঁদ • যাযাবর=বিনয় মুখোপাধ্যায় • পরশুরাম=রাজশেখর বসু • সত্যপীর=সৈয়দ মুজতবা আলী!",
            "সঞ্চিতা=নজরুল • সঞ্চয়িতা=রবীন্দ্রনাথ (উচ্চারণ ফাঁদ!)।",
        ],
        "cards": [
            ("ছদ্মনাম: বীরবল, ভানুসিংহ, টেকচাঁদ, হুতোম প্যাঁচা, গাজী মিয়া?", "প্রমথ চৌধুরী, রবীন্দ্রনাথ, প্যারীচাঁদ মিত্র, কালীপ্রসন্ন সিংহ, মীর মশাররফ হোসেন।", "৫টি শীর্ষ BCS ছদ্মনাম!", "ছদ্মনাম"),
            ("'সঞ্চিতা' বনাম 'সঞ্চয়িতা' কার কাব্যসংকলন?", "সঞ্চিতা = কাজী নজরুল ইসলাম। সঞ্চয়িতা = রবীন্দ্রনাথ ঠাকুর।", "ছোট নাম (নজরুল) → ছোট বানান (সঞ্চিতা)!", "সুপার ফাঁদ"),
            ("প্রথম সার্থক বাংলা উপন্যাস, নাটক, মহাকাব্য ও ট্র্যাজেডি?", "উপন্যাস: দুর্গেশনন্দিনী (১৮৬৫, বঙ্কিম)। নাটক: শর্মিষ্ঠা (মাইকেল)। মহাকাব্য: মেঘনাদবধ (মাইকেল)। ট্র্যাজেডি: কৃষ্ণকুমারী (মাইকেল)।", "মাইকেল ৩টি প্রথম!", "প্রথম গ্রন্থ"),
            ("মুক্তিযুদ্ধের ৩টি বিখ্যাত গ্রন্থ ও লেখক?", "রাইফেল রোটি আওরাত (আনোয়ার পাশা — ১ম উপন্যাস), একাত্তরের দিনগুলি (জাহানারা ইমাম), পায়ের আওয়াজ পাওয়া যায় (সৈয়দ শামসুল হক — কাব্যনাট্য)।", "মুক্তিযুদ্ধ = প্রতি বছর ১+ প্রশ্ন!", "মুক্তিযুদ্ধ"),
            ("রবীন্দ্রনাথের নোবেল ও নজরুলের বিদ্রোহী কবিতা কত সালে?", "গীতাঞ্জলি নোবেল: ১৯১৩ (সাহিত্যে প্রথম এশীয়)। 'বিদ্রোহী' কবিতা ও 'অগ্নিবীণা': ১৯২২।", "১৯১৩ নোবেল • ১৯২২ বিদ্রোহী!", "সাল"),
        ],
    },
]

# Exact deterministic mapping of all 29 Phenom's Bangla JSONs -> 18 Bangla keys
PHENOM_BAN_MAP = {
    "bangla-phenoms-01-prachin-jug.json": "17-sahitya-prachin-moddho",
    "bangla-phenoms-02-moddho-jug.json": "17-sahitya-prachin-moddho",
    "bangla-phenoms-03-adhunik-jug.json": "18-sahitya-adhunik-bibidh",
    "bangla-phenoms-04-bibidh-sahitya.json": "18-sahitya-adhunik-bibidh",
    "bangla-phenoms-05-somarthok.json": "12-somarthok",
    "bangla-phenoms-06-biporitarthok.json": "13-biporit",
    "bangla-phenoms-07-paribhashik.json": "16-paribhashik-anubad",
    "bangla-phenoms-08-shobder-srenibibhag.json": "08-shobdo-lingo-bochon",
    "bangla-phenoms-09-banan-shuddhikoron.json": "04-banan-shuddhi",
    "bangla-phenoms-10-bhasha-byakoron.json": "01-bhasha-byakoron",
    "bangla-phenoms-11-dhwoni-poriborton.json": "02-dhwoni-borno",
    "bangla-phenoms-12-notto-shotto.json": "03-notto-shotto",
    "bangla-phenoms-13-sondhi.json": "05-sondhi",
    "bangla-phenoms-14-lingo.json": "08-shobdo-lingo-bochon",
    "bangla-phenoms-15-dwirukto.json": "08-shobdo-lingo-bochon",
    "bangla-phenoms-16-songkhyabachok.json": "08-shobdo-lingo-bochon",
    "bangla-phenoms-17-bochon.json": "08-shobdo-lingo-bochon",
    "bangla-phenoms-18-somas.json": "06-somas",
    "bangla-phenoms-19-uposorgo.json": "07-uposorgo-prottoy",
    "bangla-phenoms-20-prokriti-prottoy.json": "07-uposorgo-prottoy",
    "bangla-phenoms-21-pod-prokoron.json": "09-pod-kriya-kal",
    "bangla-phenoms-22-karok-bibhokti.json": "10-karok-bibhokti",
    "bangla-phenoms-23-onusorgo.json": "09-pod-kriya-kal",
    "bangla-phenoms-24-bakko-prokoron.json": "11-bakko-bachyo-joti",
    "bangla-phenoms-25-joti-chinho.json": "11-bakko-bachyo-joti",
    "bangla-phenoms-26-bagdhara.json": "14-bagdhara-probad",
    "bangla-phenoms-27-ek-kothay-prokash.json": "15-ek-kothay",
    "bangla-phenoms-28-probad-bakko.json": "14-bagdhara-probad",
    "bangla-phenoms-29-bibidh-byakoron.json": "01-bhasha-byakoron",
}


def norm_q(s: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9\u0980-\u09ff]+", " ", str(s).lower())).strip()


def load_map(filename: str, expected_len: int, valid_keys: set[str]) -> dict[int, str]:
    p = CLASSIFY_DIR / filename
    if not p.exists():
        raise FileNotFoundError(f"Missing classification map: {p}")
    raw = json.load(open(p, encoding="utf-8"))
    out: dict[int, str] = {}
    for k, v in raw.items():
        ik = int(k)
        if v not in valid_keys:
            raise ValueError(f"{filename}: invalid key {v!r} at index {ik}")
        out[ik] = v
    missing = [i for i in range(expected_len) if i not in out]
    if missing:
        raise ValueError(f"{filename}: missing {len(missing)} indices (e.g. {missing[:5]})")
    return out


def make_cards(prefix: str, card_tuples: list[tuple[str, str, str, str]]) -> list[dict]:
    return [
        {
            "id": f"{prefix}-fc-{i:02d}",
            "front": front,
            "back": back,
            "mnemonic": mnem,
            "tag": tag,
        }
        for i, (front, back, mnem, tag) in enumerate(card_tuples, 1)
    ]


VALID_TAKERS = {"BUET", "IBA", "BIBM", "BPSC", "GENERAL"}


def clone_mcq(m: dict, new_id: str, source_label: str, topic_short: str, default_exam: str) -> dict:
    raw_taker = m.get("examTaker")
    exam_taker = raw_taker if isinstance(raw_taker, str) and raw_taker in VALID_TAKERS else default_exam
    out = {
        "id": new_id,
        "topic": f"{source_label} • {topic_short}",
        "difficulty": m.get("difficulty", "Standard"),
        "question": str(m.get("question", "")).strip(),
        "options": [str(o).strip() for o in m.get("options", [])],
        "correctIndex": int(m.get("correctIndex", 0)),
        "explanation": str(m.get("explanation", "")).strip(),
        "examTaker": exam_taker,
    }
    if m.get("sourceTag"):
        out["sourceTag"] = m["sourceTag"]
    if m.get("yearTag"):
        out["yearTag"] = m["yearTag"]
    if m.get("mnemonic"):
        out["mnemonic"] = m["mnemonic"]
    return out


def main() -> None:
    eng_valid = {t["key"] for t in ENG_TOPICS}
    ban_valid = {t["key"] for t in BAN_TOPICS}
    eng_meta = {t["key"]: t for t in ENG_TOPICS}
    ban_meta = {t["key"]: t for t in BAN_TOPICS}

    # --- Load English sources ---
    eng_phenom_mcqs: list[dict] = []
    for fn in (
        "english-phenoms-grammar-complete.json",
        "english-phenoms-vocabulary-complete.json",
        "english-phenoms-comprehension-literature.json",
    ):
        eng_phenom_mcqs.extend(json.load(open(CHAPTERS_DIR / fn, encoding="utf-8"))["mcqs"])
    eng_bcs_mcqs = json.load(open(CHAPTERS_DIR / "english-bcs-prev-grammar.json", encoding="utf-8"))["mcqs"]
    eng_petro_mcqs = json.load(open(CHAPTERS_DIR / "english-petrobangla-prev.json", encoding="utf-8"))["mcqs"]
    eng_buet_mcqs = json.load(open(CHAPTERS_DIR / "english-buet-nondept-prev.json", encoding="utf-8"))["mcqs"]

    map_eng_phenoms = load_map("map_eng_phenoms.json", len(eng_phenom_mcqs), eng_valid)
    map_eng_bcs = load_map("map_eng_bcs.json", len(eng_bcs_mcqs), eng_valid)
    map_eng_petro = load_map("map_eng_petro.json", len(eng_petro_mcqs), eng_valid)
    map_eng_buet = load_map("map_eng_buet.json", len(eng_buet_mcqs), eng_valid)

    # Bucket English MCQs by topic
    eng_buckets: dict[str, list[tuple[str, str, dict]]] = defaultdict(list)
    for src_label, default_exam, mcqs, cmap in (
        ("Phenom's IBA", "IBA", eng_phenom_mcqs, map_eng_phenoms),
        ("BCS Prev", "BPSC", eng_bcs_mcqs, map_eng_bcs),
        ("Petrobangla", "GENERAL", eng_petro_mcqs, map_eng_petro),
        ("BUET Non-Dept", "BUET", eng_buet_mcqs, map_eng_buet),
    ):
        for i, m in enumerate(mcqs):
            eng_buckets[cmap[i]].append((src_label, default_exam, m))

    # --- Build English Chapters ---
    eng_syllabus_lines = []
    eng_total_written = 0
    print("=== ENGLISH TOPIC-WISE BREAKDOWN ===")
    for meta in ENG_TOPICS:
        key = meta["key"]
        slug = meta["slug"]
        out_path = CHAPTERS_DIR / meta["file"]

        if key == "01-article":
            # Preserve existing english-grammar-article.json (60 MCQs) and append unique new Petrobangla/BUET items
            existing = json.load(open(out_path, encoding="utf-8"))
            base_mcqs = existing["mcqs"]
            # Avoid duplicating any previous extra appends if re-run
            base_mcqs = [m for m in base_mcqs if not str(m.get("id", "")).startswith("eng-tw-article-extra-")]
            seen = {norm_q(m["question"]) for m in base_mcqs}
            extras = []
            for src_label, default_exam, m in eng_buckets[key]:
                if src_label in ("Phenom's IBA", "BCS Prev"):
                    continue
                nq = norm_q(m["question"])
                if nq in seen:
                    continue
                seen.add(nq)
                extras.append(clone_mcq(m, f"eng-tw-article-extra-{len(extras)+1:03d}", src_label, meta["short"], default_exam))
            final_mcqs = base_mcqs + extras
            existing["mcqs"] = final_mcqs
            existing["title"] = f"01. Article (BCS + Phenom's IBA + Petrobangla + BUET + Hard Exceptions)"
            existing["subtitle"] = f"All 14 BCS & Phenom's IBA + {len(extras)} Petrobangla/BUET Article MCQs + 46 hard exceptions & traps ({len(final_mcqs)} MCQs)"
            existing["sourceNote"] = "Combined from 10th–45th BCS English Grammar + Phenom's IBA JS English + Petrobangla Prev + BUET Non-Dept Prev + 46 hard exceptions"
            with open(out_path, "w", encoding="utf-8") as fh:
                json.dump(existing, fh, ensure_ascii=False, indent=2)
            cnt = Counter(src for src, _, _ in eng_buckets[key])
            print(f"  {meta['file']}: {len(final_mcqs)} MCQs (kept {len(base_mcqs)} + appended {len(extras)} extra | raw counts={dict(cnt)})")
            eng_total_written += len(final_mcqs)
            eng_syllabus_lines.append(
                f"        {{ id: 'english-grammar-article', group: '{meta['group']}', title: \"01. Article — BCS, IBA, Petro, BUET & Exceptions ({len(final_mcqs)} MCQs)\", topics: {json.dumps(meta['topics'], ensure_ascii=False)}, resources: [PHENOM_ENG, PETRO_EMINENT, BUET_NONDEPT] }},"
            )
            continue

        items = eng_buckets[key]
        src_counts = Counter(src for src, _, _ in items)
        mcqs_out = [
            clone_mcq(m, f"eng-tw-{slug}-{idx:03d}", src_label, meta["short"], default_exam)
            for idx, (src_label, default_exam, m) in enumerate(items, 1)
        ]
        ph_c = src_counts.get("Phenom's IBA", 0)
        bcs_c = src_counts.get("BCS Prev", 0)
        pet_c = src_counts.get("Petrobangla", 0)
        buet_c = src_counts.get("BUET Non-Dept", 0)
        table_md = (
            "## Source Breakdown (All 4 Combined Sources)\n\n"
            "| Source | MCQs |\n|---|---|\n"
            f"| Phenom's IBA JS English | {ph_c} |\n"
            f"| Prev BCS English (10th–45th) | {bcs_c} |\n"
            f"| Petrobangla Prev (Eminent) | {pet_c} |\n"
            f"| BUET Based Non-Dept Prev | {buet_c} |\n"
            f"| **Total** | **{len(mcqs_out)}** |\n\n---\n\n"
        )
        chapter = {
            "id": meta["file"].replace(".json", ""),
            "subject": "english",
            "partId": "english-grammar",
            "title": f"{meta['title']}",
            "subtitle": f"Combined {len(mcqs_out)} MCQs — Phenom's IBA ({ph_c}) • BCS ({bcs_c}) • Petrobangla ({pet_c}) • BUET ({buet_c})",
            "examTakers": ["BPSC", "IBA", "BIBM", "BUET", "GENERAL"],
            "createdAt": TODAY,
            "sourceNote": "Combined topic-wise from Phenom's IBA JS English, 10th–45th BCS English, Petrobangla Prev (Eminent), and BUET Non-Dept Prev",
            "notesMarkdown": table_md + meta["rules_md"],
            "summaryPoints": meta["summary"],
            "quickFormulasOrRules": meta["formulas"],
            "flashcards": make_cards(f"eng-tw-{slug}", meta["cards"]),
            "written": [],
            "mcqs": mcqs_out,
        }
        with open(out_path, "w", encoding="utf-8") as fh:
            json.dump(chapter, fh, ensure_ascii=False, indent=2)
        eng_total_written += len(mcqs_out)
        print(f"  {meta['file']}: {len(mcqs_out)} MCQs | {dict(src_counts)}")
        eng_syllabus_lines.append(
            f"        {{ id: '{chapter['id']}', group: '{meta['group']}', title: \"{meta['title']} ({len(mcqs_out)} MCQs)\", topics: {json.dumps(meta['topics'], ensure_ascii=False)}, resources: [PHENOM_ENG, PETRO_EMINENT, BUET_NONDEPT] }},"
        )

    # --- Load Bangla sources ---
    ban_petro_mcqs = json.load(open(CHAPTERS_DIR / "bangla-petrobangla-prev.json", encoding="utf-8"))["mcqs"]
    ban_buet_mcqs = json.load(open(CHAPTERS_DIR / "bangla-buet-nondept-prev.json", encoding="utf-8"))["mcqs"]

    map_ban_petro = load_map("map_ban_petro.json", len(ban_petro_mcqs), ban_valid)
    map_ban_buet = load_map("map_ban_buet.json", len(ban_buet_mcqs), ban_valid)

    ban_buckets: dict[str, list[tuple[str, str, dict]]] = defaultdict(list)
    phenom_ban_count = 0
    for fn, tkey in sorted(PHENOM_BAN_MAP.items()):
        data = json.load(open(CHAPTERS_DIR / fn, encoding="utf-8"))
        for m in data["mcqs"]:
            ban_buckets[tkey].append(("Phenom's IBA", "IBA", m))
            phenom_ban_count += 1
    for i, m in enumerate(ban_petro_mcqs):
        ban_buckets[map_ban_petro[i]].append(("Petrobangla", "GENERAL", m))
    for i, m in enumerate(ban_buet_mcqs):
        ban_buckets[map_ban_buet[i]].append(("BUET Non-Dept", "BUET", m))

    # --- Build Bangla Chapters ---
    ban_syllabus_lines = []
    ban_total_written = 0
    print(f"\n=== BANGLA TOPIC-WISE BREAKDOWN (Phenom={phenom_ban_count}, Petro={len(ban_petro_mcqs)}, BUET={len(ban_buet_mcqs)}) ===")
    for meta in BAN_TOPICS:
        key = meta["key"]
        slug = meta["slug"]
        out_path = CHAPTERS_DIR / meta["file"]
        items = ban_buckets[key]
        src_counts = Counter(src for src, _, _ in items)
        mcqs_out = [
            clone_mcq(m, f"ban-tw-{slug}-{idx:03d}", src_label, meta["short"], default_exam)
            for idx, (src_label, default_exam, m) in enumerate(items, 1)
        ]
        ph_c = src_counts.get("Phenom's IBA", 0)
        pet_c = src_counts.get("Petrobangla", 0)
        buet_c = src_counts.get("BUET Non-Dept", 0)
        table_md = (
            "## উৎসভিত্তিক পরিসংখ্যান (৩টি উৎস একত্রে)\n\n"
            "| উৎস | MCQ সংখ্যা |\n|---|---|\n"
            f"| Phenom's IBA JS Bangla | {ph_c} |\n"
            f"| Petrobangla Prev (Eminent) | {pet_c} |\n"
            f"| BUET Based Non-Dept Prev | {buet_c} |\n"
            f"| **মোট** | **{len(mcqs_out)}** |\n\n---\n\n"
        )
        chapter = {
            "id": meta["file"].replace(".json", ""),
            "subject": "bangla",
            "partId": "bangla-topic-wise",
            "title": meta["title"],
            "subtitle": f"মোট {len(mcqs_out)}টি যাচাইকৃত MCQ — Phenom's IBA ({ph_c}) • Petrobangla ({pet_c}) • BUET ({buet_c})",
            "examTakers": ["BPSC", "IBA", "BIBM", "BUET", "GENERAL"],
            "createdAt": TODAY,
            "sourceNote": "Combined topic-wise from Phenom's IBA JS Bangla, Petrobangla Prev (Eminent), and BUET Non-Dept Prev",
            "notesMarkdown": table_md + meta["rules_md"],
            "summaryPoints": meta["summary"],
            "quickFormulasOrRules": meta["formulas"],
            "flashcards": make_cards(f"ban-tw-{slug}", meta["cards"]),
            "written": [],
            "mcqs": mcqs_out,
        }
        with open(out_path, "w", encoding="utf-8") as fh:
            json.dump(chapter, fh, ensure_ascii=False, indent=2)
        ban_total_written += len(mcqs_out)
        print(f"  {meta['file']}: {len(mcqs_out)} MCQs | {dict(src_counts)}")
        ban_syllabus_lines.append(
            f"        {{ id: '{chapter['id']}', group: '{meta['group']}', title: \"{meta['title']} ({len(mcqs_out)} MCQs)\", topics: {json.dumps(meta['topics'], ensure_ascii=False)}, resources: [PHENOM_BAN, PETRO_EMINENT, BUET_NONDEPT] }},"
        )

    # Save exact syllabus blocks to scratch
    (SCRATCH_OUT / "eng_grammar_syllabus_block.ts").write_text("\n".join(eng_syllabus_lines) + "\n", encoding="utf-8")
    (SCRATCH_OUT / "ban_topic_syllabus_block.ts").write_text("\n".join(ban_syllabus_lines) + "\n", encoding="utf-8")
    print(f"\nDONE! English topic-wise total MCQs: {eng_total_written} | Bangla topic-wise total MCQs: {ban_total_written}")


if __name__ == "__main__":
    main()
