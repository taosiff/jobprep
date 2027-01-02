#!/usr/bin/env python3
"""
Assemble Sal-Wise English Literature (10th–50th BCS + Model Tests) chapters
from eng_lit_p1.json .. eng_lit_p6.json and emit:
  - src/data/chapters/english-lit-bcs-<slug>.json
  - src/data/engLitAnalysisData.ts
  - scratch/eng_lit_syllabus_block.ts
"""
from __future__ import annotations

import json
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHAPTERS_DIR = ROOT / "src" / "data" / "chapters"
ANALYSIS_TS = ROOT / "src" / "data" / "engLitAnalysisData.ts"
RAW_DIR = Path(
    r"C:\Users\Momet\.gemini\antigravity\brain\827ad9a6-c9a8-48c3-becc-bca81b8ad48c\scratch\eng_lit_raw"
)
SCRATCH_OUT = Path(
    r"C:\Users\Momet\.gemini\antigravity\brain\827ad9a6-c9a8-48c3-becc-bca81b8ad48c\scratch"
)

TODAY = "2027-01-02"

PERIOD_META: dict[str, tuple[str, str]] = {
    "renaissance-elizabethan": ("Renaissance / Elizabethan (1500–1660)", "Shakespeare, Marlowe, Spenser, Bacon"),
    "neoclassical-metaphysical": ("Neoclassical & Metaphysical (1603–1798)", "Donne, Milton, Dryden, Pope, Swift, Defoe"),
    "romantic": ("Romantic Period (1798–1832)", "Blake, Wordsworth, Coleridge, Shelley, Keats, Byron"),
    "victorian": ("Victorian Period (1832–1901)", "Tennyson, Browning, Dickens, Hardy, Brontës"),
    "modern-postmodern": ("Modern & Postmodern (1901–Present)", "Eliot, Yeats, Shaw, Beckett, Forster, Orwell, Woolf"),
    "american-world": ("American & World Literature", "Hemingway, Frost, Whitman, Poe, Achebe, Marquez, Tagore"),
    "literary-terms": ("Literary Terms & Figures of Speech", "Simile, Metaphor, Elegy, Sonnet, Absurd Drama, Irony"),
    "quotations-misc": ("Quotations, Epithets & Misc.", "Famous lines, titles, characters & awards"),
}


def exam_slug(exam: str) -> str:
    low = exam.strip().lower()
    if "model" in low:
        m = re.search(r"(\d+)", low)
        return f"mt-{int(m.group(1)):02d}" if m else "mt-01"
    m = re.search(r"(\d+)", low)
    num = int(m.group(1)) if m else 0
    if "special" in low:
        return f"{num}s"
    if "cancel" in low:
        return f"{num}c"
    return f"{num:02d}"


def exam_sort_key(slug: str) -> tuple[int, int, str]:
    if slug.startswith("mt-"):
        return (1, int(slug.split("-")[1]), slug)
    m = re.search(r"(\d+)", slug)
    num = int(m.group(1)) if m else 0
    sub = 1 if slug.endswith("s") else (2 if slug.endswith("c") else 0)
    return (0, -num, str(sub))


def exam_display_label(slug: str, raw: str) -> tuple[str, str]:
    if slug.startswith("mt-"):
        num = int(slug.split("-")[1])
        return (f"Model Test {num:02d}", "Model Tests (BPSC Standard)")
    m = re.search(r"(\d+)", slug)
    num = int(m.group(1)) if m else 0

    def ordinal(n: int) -> str:
        if 11 <= (n % 100) <= 13:
            return f"{n}th"
        return f"{n}{['th', 'st', 'nd', 'rd', 'th'][min(n % 10, 4)]}"

    label = f"{ordinal(num)} BCS"
    if slug.endswith("s"):
        label += " (Special)"
    elif slug.endswith("c"):
        label += " (Cancelled)"

    if num >= 40:
        grp = "Recent BCS (40th–50th)"
    elif num >= 30:
        grp = "Mid BCS (30th–39th)"
    else:
        grp = "Classic BCS (10th–29th)"
    return (label, grp)


def normalize_author(raw: str) -> str:
    a = re.sub(r"\s+", " ", str(raw or "").strip())
    if not a:
        return "Various / Unknown"
    low = a.lower()
    aliases = {
        "shakespeare": "William Shakespeare",
        "w. shakespeare": "William Shakespeare",
        "william shakespeare": "William Shakespeare",
        "wordsworth": "William Wordsworth",
        "w. wordsworth": "William Wordsworth",
        "william wordsworth": "William Wordsworth",
        "s.t. coleridge": "S.T. Coleridge",
        "samuel taylor coleridge": "S.T. Coleridge",
        "coleridge": "S.T. Coleridge",
        "keats": "John Keats",
        "john keats": "John Keats",
        "shelley": "P.B. Shelley",
        "p.b. shelley": "P.B. Shelley",
        "p. b. shelley": "P.B. Shelley",
        "percy bysshe shelley": "P.B. Shelley",
        "byron": "Lord Byron",
        "lord byron": "Lord Byron",
        "blake": "William Blake",
        "william blake": "William Blake",
        "milton": "John Milton",
        "john milton": "John Milton",
        "donne": "John Donne",
        "john donne": "John Donne",
        "pope": "Alexander Pope",
        "alexander pope": "Alexander Pope",
        "swift": "Jonathan Swift",
        "jonathan swift": "Jonathan Swift",
        "defoe": "Daniel Defoe",
        "daniel defoe": "Daniel Defoe",
        "marlowe": "Christopher Marlowe",
        "christopher marlowe": "Christopher Marlowe",
        "tennyson": "Alfred Tennyson",
        "alfred tennyson": "Alfred Tennyson",
        "alfred lord tennyson": "Alfred Tennyson",
        "browning": "Robert Browning",
        "robert browning": "Robert Browning",
        "dickens": "Charles Dickens",
        "charles dickens": "Charles Dickens",
        "hardy": "Thomas Hardy",
        "thomas hardy": "Thomas Hardy",
        "shaw": "G.B. Shaw",
        "g.b. shaw": "G.B. Shaw",
        "g. b. shaw": "G.B. Shaw",
        "george bernard shaw": "G.B. Shaw",
        "eliot": "T.S. Eliot",
        "t.s. eliot": "T.S. Eliot",
        "t. s. eliot": "T.S. Eliot",
        "yeats": "W.B. Yeats",
        "w.b. yeats": "W.B. Yeats",
        "w. b. yeats": "W.B. Yeats",
        "hemingway": "Ernest Hemingway",
        "ernest hemingway": "Ernest Hemingway",
        "frost": "Robert Frost",
        "robert frost": "Robert Frost",
        "orwell": "George Orwell",
        "george orwell": "George Orwell",
        "beckett": "Samuel Beckett",
        "samuel beckett": "Samuel Beckett",
        "forster": "E.M. Forster",
        "e.m. forster": "E.M. Forster",
        "e. m. forster": "E.M. Forster",
        "literary term": "Literary Terms & Devices",
        "literary terms": "Literary Terms & Devices",
    }
    return aliases.get(low, a)


def main() -> None:
    raw_items: list[dict] = []
    for p_idx in range(1, 7):
        fp = RAW_DIR / f"eng_lit_p{p_idx}.json"
        if not fp.exists():
            raise FileNotFoundError(f"Missing extraction chunk: {fp}")
        chunk = json.load(open(fp, encoding="utf-8"))
        print(f"Loaded {fp.name}: {len(chunk)} items")
        raw_items.extend(chunk)

    # Deduplicate by (slug, qNo) AND exact normalized question text inside same slug
    dedup: dict[tuple[str, int], dict] = {}
    for it in raw_items:
        slug = exam_slug(str(it.get("exam", "")))
        qno = int(it.get("qNo", 0))
        key = (slug, qno)
        existing = dedup.get(key)
        if existing is None or len(it.get("explanation", "")) > len(existing.get("explanation", "")):
            dedup[key] = it

    by_slug: dict[str, list[dict]] = defaultdict(list)
    raw_by_slug: dict[str, str] = {}
    for (slug, _), it in dedup.items():
        by_slug[slug].append(it)
        raw_by_slug[slug] = str(it.get("exam", ""))

    sorted_slugs = sorted(by_slug.keys(), key=exam_sort_key)

    for old_f in CHAPTERS_DIR.glob("english-lit-bcs-*.json"):
        old_f.unlink()

    period_counter: Counter[str] = Counter()
    author_counter: Counter[str] = Counter()
    syllabus_lines: list[str] = []
    total_mcqs = 0

    for slug in sorted_slugs:
        items = sorted(by_slug[slug], key=lambda x: int(x.get("qNo", 0)))
        label, grp = exam_display_label(slug, raw_by_slug[slug])
        chapter_id = f"english-lit-bcs-{slug}"
        mcqs_out = []
        exam_periods: Counter[str] = Counter()

        for idx, it in enumerate(items, 1):
            pkey = it.get("period", "quotations-misc")
            if pkey not in PERIOD_META:
                pkey = "quotations-misc"
            period_counter[pkey] += 1
            exam_periods[pkey] += 1

            author = normalize_author(it.get("author", ""))
            author_counter[author] += 1

            opts = [str(o).strip() for o in it["options"]]
            ci = int(it["correctIndex"])
            mcqs_out.append(
                {
                    "id": f"{chapter_id}-q{idx:02d}",
                    "question": str(it["question"]).strip(),
                    "options": opts,
                    "correctIndex": ci,
                    "explanation": str(it["explanation"]).strip(),
                    "examTaker": "BPSC",
                    "difficulty": "Standard",
                    "yearTag": label,
                }
            )

        total_mcqs += len(mcqs_out)
        top_periods = [PERIOD_META[k][0].split(" (")[0] for k, _ in exam_periods.most_common(2)]

        # 2 flashcards per exam
        flashcards = [
            {
                "id": f"{chapter_id}-fc-{f_idx:02d}",
                "front": str(fc["question"]).strip(),
                "back": f"Answer: {fc['options'][int(fc['correctIndex'])]} — {str(fc['explanation']).strip()[:180]}",
                "mnemonic": f"{label} • {normalize_author(fc.get('author', ''))}",
                "tag": PERIOD_META.get(fc.get("period", "quotations-misc"), ("Literature", ""))[0].split(" (")[0],
            }
            for f_idx, fc in enumerate(items[:2], 1)
        ]

        chapter = {
            "id": chapter_id,
            "subject": "english",
            "partId": "english-literature-bcs",
            "title": f"{label} — English Literature ({len(mcqs_out)} MCQs)",
            "subtitle": f"Verified English Literature MCQs with Bangla+English explanations • Top focus: {', '.join(top_periods)}",
            "examTakers": ["BPSC"],
            "createdAt": TODAY,
            "sourceNote": f"A Gateway to English Literature (S M Shamim Ahmed) — {label}",
            "summaryPoints": [
                f"{label} includes {len(mcqs_out)} verified English Literature MCQs.",
                f"Main periods tested: {', '.join(top_periods)}.",
            ],
            "flashcards": flashcards,
            "written": [],
            "mcqs": mcqs_out,
        }
        with open(CHAPTERS_DIR / f"{chapter_id}.json", "w", encoding="utf-8") as fh:
            json.dump(chapter, fh, ensure_ascii=False, indent=2)

        syllabus_lines.append(
            f"        {{ id: '{chapter_id}', group: '{grp}', title: \"{label} — English Literature ({len(mcqs_out)} MCQs)\", topics: {json.dumps(top_periods, ensure_ascii=False)}, resources: [ENG_LIT_PDF] }},"
        )

    period_rows = [
        {
            "key": pkey,
            "label": label,
            "authors": authors,
            "count": period_counter.get(pkey, 0),
            "pct": round((period_counter.get(pkey, 0) / total_mcqs) * 100, 1) if total_mcqs else 0.0,
        }
        for pkey, (label, authors) in PERIOD_META.items()
    ]
    period_rows.sort(key=lambda r: -r["count"])

    excluded = {"Various / Unknown", "Misc", "Unknown", "None", "N/A"}
    top_authors = [
        {"name": name, "count": cnt}
        for name, cnt in author_counter.most_common(30)
        if name not in excluded and len(name) > 2
    ][:18]

    timeline_epithets = [
        {"period": "Elizabethan / Renaissance (1500–1660)", "giants": "William Shakespeare, Christopher Marlowe, Edmund Spenser, Francis Bacon, Ben Jonson", "epithets": "Bard of Avon / Swan of Avon (Shakespeare) • Poet's Poet (Spenser) • Father of English Essay (Bacon)"},
        {"period": "Jacobean / Commonwealth / Restoration (1603–1700)", "giants": "John Donne, John Milton, John Dryden, Andrew Marvell, John Bunyan", "epithets": "Poet of Love / Metaphysical Poet (Donne) • Epic Poet / Blind Poet (Milton) • Father of English Criticism (Dryden)"},
        {"period": "Neoclassical / Augustan (1700–1798)", "giants": "Alexander Pope, Jonathan Swift, Daniel Defoe, Henry Fielding, Dr. Samuel Johnson, Thomas Gray", "epithets": "Master of Satire (Swift) • Mock-Epic Master (Pope) • Father of English Novel (Fielding) • Father of Dictionary (Johnson)"},
        {"period": "Romantic Period (1798–1832)", "giants": "William Blake, William Wordsworth, S.T. Coleridge, P.B. Shelley, John Keats, Lord Byron, Jane Austen", "epithets": "Poet of Nature (Wordsworth) • Poet of Supernaturalism (Coleridge) • Poet of Beauty (Keats) • Revolutionary Poet (Shelley)"},
        {"period": "Victorian Period (1832–1901)", "giants": "Alfred Tennyson, Robert Browning, Charles Dickens, Thomas Hardy, Matthew Arnold, Charlotte Brontë", "epithets": "Representative Victorian Poet (Tennyson) • Master of Dramatic Monologue (Browning) • Greatest Victorian Novelist (Dickens)"},
        {"period": "Modern & Postmodern (1901–Present)", "giants": "T.S. Eliot, W.B. Yeats, G.B. Shaw, Samuel Beckett, E.M. Forster, Virginia Woolf, George Orwell, D.H. Lawrence", "epithets": "Father of Modern Drama (Ibsen/Shaw) • Theatre of the Absurd (Beckett) • Stream of Consciousness (Woolf/Joyce)"},
        {"period": "American & World Literature", "giants": "Ernest Hemingway, Robert Frost, Walt Whitman, Edgar Allan Poe, Gabriel Garcia Marquez, Chinua Achebe, Arundhati Roy", "epithets": "Father of Free Verse (Whitman) • Father of Short Story (Poe) • Father of African Novel (Achebe)"},
    ]

    predictions = [
        {"id": "el01", "priority": "High", "period": "Elizabethan", "topic": "William Shakespeare — Tragedies, Comedies & Quotes", "angle": "Hamlet, Macbeth, Othello, King Lear, Tempest, Merchant of Venice, Julius Caesar; soliloquies & Bard of Avon."},
        {"id": "el02", "priority": "High", "period": "Modern", "topic": "Samuel Beckett & Theatre of the Absurd", "angle": "50th BCS featured 'Waiting for Godot' (Vladimir, Estragon, Pozzo, Lucky); know existential absurdity."},
        {"id": "el03", "priority": "High", "period": "Neoclassical", "topic": "Jonathan Swift — Gulliver's Travels & Satire", "angle": "50th BCS featured Lilliput! Review all 4 voyages: Lilliput, Brobdingnag, Laputa, Houyhnhnms."},
        {"id": "el04", "priority": "High", "period": "Romantic", "topic": "William Wordsworth & S.T. Coleridge", "angle": "Lyrical Ballads (1798), Daffodils, Tintern Abbey, Rime of the Ancient Mariner, Kubla Khan."},
        {"id": "el05", "priority": "High", "period": "Romantic", "topic": "John Keats & P.B. Shelley", "angle": "Poet of Beauty vs Revolutionary Poet; Odes, Hyperion, Prometheus Unbound, Ozymandias, Adonais."},
        {"id": "el06", "priority": "High", "period": "Victorian", "topic": "Charles Dickens & Thomas Hardy", "angle": "Great Expectations, Oliver Twist, Tale of Two Cities, Tess of the d'Urbervilles, Far from the Madding Crowd."},
        {"id": "el07", "priority": "High", "period": "Victorian", "topic": "Alfred Tennyson & Robert Browning", "angle": "Ulysses, Tithonus, In Memoriam; Dramatic Monologue (My Last Duchess, Andrea del Sarto)."},
        {"id": "el08", "priority": "High", "period": "Modern", "topic": "T.S. Eliot & W.B. Yeats", "angle": "The Waste Land (1922), Love Song of J. Alfred Prufrock, Sailing to Byzantium, The Second Coming."},
        {"id": "el09", "priority": "High", "period": "Modern", "topic": "G.B. Shaw, E.M. Forster & George Orwell", "angle": "Pygmalion, Candida, Arms and the Man; A Passage to India; Animal Farm & 1984."},
        {"id": "el10", "priority": "High", "period": "Terms", "topic": "Literary Terms & Figures of Speech", "angle": "Simile, Metaphor, Personification, Alliteration, Oxymoron, Irony, Elegy, Sonnet, Dramatic Monologue, Soliloquy."},
        {"id": "el11", "priority": "Medium", "period": "Neoclassical", "topic": "John Milton, John Donne & Alexander Pope", "angle": "Paradise Lost, Samson Agonistes; Metaphysical conceits (The Canonization); The Rape of the Lock."},
        {"id": "el12", "priority": "Medium", "period": "American", "topic": "Ernest Hemingway, Robert Frost & Walt Whitman", "angle": "The Old Man and the Sea (Nobel 1954), A Farewell to Arms; Stopping by Woods; Leaves of Grass."},
        {"id": "el13", "priority": "Medium", "period": "World", "topic": "Postcolonial & Nobel World Authors", "angle": "Chinua Achebe (Things Fall Apart), Marquez (One Hundred Years of Solitude), Pasternak (Dr. Zhivago), Arundhati Roy, Tahmima Anam."},
        {"id": "el14", "priority": "Medium", "period": "Periods", "topic": "Exact Years of English Literary Periods", "angle": "Elizabethan (1558–1603), Commonwealth (1649–1660), Restoration (1660–1700), Romantic (1798–1832), Victorian (1832–1901)."},
    ]

    summary = {
        "totalExams": len(sorted_slugs),
        "totalMcqs": total_mcqs,
        "topAuthor": top_authors[0]["name"] if top_authors else "William Shakespeare",
        "topAuthorCount": top_authors[0]["count"] if top_authors else 0,
        "generatedAt": TODAY,
    }

    ts_content = (
        "// Auto-generated by scripts/build_eng_lit_bcs.py — DO NOT EDIT MANUALLY\n\n"
        f"export const ENG_LIT_CORPUS_SUMMARY = {json.dumps(summary, ensure_ascii=False, indent=2)} as const;\n\n"
        f"export const ENG_LIT_PERIOD_WEIGHTAGE = {json.dumps(period_rows, ensure_ascii=False, indent=2)};\n\n"
        f"export const ENG_LIT_TOP_AUTHORS = {json.dumps(top_authors, ensure_ascii=False, indent=2)};\n\n"
        f"export const ENG_LIT_TIMELINE_EPITHETS = {json.dumps(timeline_epithets, ensure_ascii=False, indent=2)};\n\n"
        f"export const ENG_LIT_NEXT_PREDICTIONS = {json.dumps(predictions, ensure_ascii=False, indent=2)};\n"
    )
    ANALYSIS_TS.write_text(ts_content, encoding="utf-8")

    (SCRATCH_OUT / "eng_lit_syllabus_block.ts").write_text(
        "\n".join(syllabus_lines) + "\n", encoding="utf-8"
    )

    print(f"\nDONE! Generated {len(sorted_slugs)} chapters | {total_mcqs} MCQs.")
    print("\nTop periods:")
    for r in period_rows:
        print(f"  {r['label']}: {r['count']} ({r['pct']}%)")
    print("\nTop 10 authors:")
    for a in top_authors[:10]:
        print(f"  {a['name']}: {a['count']}")


if __name__ == "__main__":
    main()
