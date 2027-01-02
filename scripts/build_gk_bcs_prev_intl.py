#!/usr/bin/env python3
"""
Assemble Sal-Wise Prev BCS International GK (10th–50th BCS) chapters from
bcs_intl_p1.json .. bcs_intl_p6.json and emit:
  - src/data/chapters/gk-bcs-intl-<slug>.json   (one chapter per BCS exam, newest first)
  - src/data/bcsIntlAnalysisData.ts             (real computed weightage, outdated watchlist,
                                                 year-by-year context & next-BCS intl predictions)
  - scratch/gk_bcs_intl_syllabus_block.ts       (ready-to-paste syllabus block)
  - scratch/bcs_intl_updated/batch_{1..3}.json  (outdated items queued for MCQ rewriting)
"""
from __future__ import annotations

import json
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHAPTERS_DIR = ROOT / "src" / "data" / "chapters"
ANALYSIS_TS = ROOT / "src" / "data" / "bcsIntlAnalysisData.ts"
RAW_DIR = Path(
    r"C:\Users\Momet\.gemini\antigravity\brain\827ad9a6-c9a8-48c3-becc-bca81b8ad48c\scratch\bcs_intl_raw"
)
UPD_DIR = Path(
    r"C:\Users\Momet\.gemini\antigravity\brain\827ad9a6-c9a8-48c3-becc-bca81b8ad48c\scratch\bcs_intl_updated"
)
SCRATCH_OUT = Path(
    r"C:\Users\Momet\.gemini\antigravity\brain\827ad9a6-c9a8-48c3-becc-bca81b8ad48c\scratch"
)

TODAY = "2027-01-02"
PDF_PATH = "resource/internation prev gk.pdf"

TOPIC_META: dict[str, tuple[str, str]] = {
    "un-agencies": ("জাতিসংঘ ও অঙ্গসংস্থা", "UN & Agencies"),
    "orgs-blocs": ("আন্তর্জাতিক ও আঞ্চলিক জোট", "Orgs & Blocs"),
    "geopolitics-wars": ("ভূ-রাজনীতি, যুদ্ধ ও আন্তর্জাতিক সম্পর্ক", "Geopolitics & Wars"),
    "treaties-climate": ("চুক্তি, সনদ, পরিবেশ ও জলবায়ু (COP)", "Treaties & Climate"),
    "world-geo-straits": ("বিশ্ব ভূগোল, প্রণালি, রাজধানী ও সীমান্ত", "World Geo & Straits"),
    "world-economy-trade": ("বিশ্ব অর্থনীতি, IMF/WB/WTO ও বাণিজ্য", "Economy & Trade"),
    "history-civilization": ("বিশ্ব ইতিহাস, সভ্যতা ও বিশ্বযুদ্ধ", "History & Civilizations"),
    "awards-sports-books": ("নোবেল, পুরস্কার, খেলাধুলা ও গ্রন্থ", "Awards, Sports & Books"),
    "science-space-tech": ("বিজ্ঞান, মহাকাশ ও প্রযুক্তি", "Science, Space & Tech"),
    "current-summits": ("সাম্প্রতিক সম্মেলন ও সমসাময়িক ঘটনা", "Summits & Current"),
}

BN_DIGITS = str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯")


def to_bn(n: int | str) -> str:
    return str(n).translate(BN_DIGITS)


def exam_slug(exam: str) -> str:
    m = re.search(r"(\d+)", exam)
    num = int(m.group(1)) if m else 0
    low = exam.lower()
    if "written" in low:
        return f"{num}w"
    if "special" in low:
        return f"{num}s"
    if "cancel" in low:
        return f"{num}c"
    return str(num)


def exam_sort_key(exam: str) -> tuple[int, int, str]:
    m = re.search(r"(\d+)", exam)
    num = int(m.group(1)) if m else 0
    low = exam.lower()
    sub = 0
    if "special" in low:
        sub = 1
    elif "written" in low:
        sub = 2
    elif "cancel" in low:
        sub = 3
    return (-num, sub, exam)


def exam_display_label(exam: str) -> tuple[str, str]:
    m = re.search(r"(\d+)", exam)
    num = int(m.group(1)) if m else 0
    low = exam.lower()

    def ordinal(n: int) -> str:
        if 11 <= (n % 100) <= 13:
            return f"{n}th"
        return f"{n}{['th', 'st', 'nd', 'rd', 'th'][min(n % 10, 4)]}"

    base_en = f"{ordinal(num)} BCS"
    base_bn = f"{to_bn(num)}তম বিসিএস"
    if "written" in low:
        return (f"{base_en} (Special/Written)", f"{base_bn} (বিশেষ/লিখিত)")
    if "special" in low:
        return (f"{base_en} (Special)", f"{base_bn} (বিশেষ)")
    if "cancel" in low:
        return (f"{base_en} (Cancelled)", f"{base_bn} (বাতিলকৃত)")
    return (base_en, base_bn)


def exam_group(exam: str) -> str:
    m = re.search(r"(\d+)", exam)
    num = int(m.group(1)) if m else 0
    if num >= 40:
        return "Recent BCS (40th–50th)"
    if num >= 30:
        return "Mid BCS (30th–39th)"
    return "Classic BCS (10th–29th)"


def main() -> None:
    UPD_DIR.mkdir(parents=True, exist_ok=True)
    raw_items: list[dict] = []
    for p_idx in range(1, 7):
        fp = RAW_DIR / f"bcs_intl_p{p_idx}.json"
        if not fp.exists():
            raise FileNotFoundError(f"Missing extraction chunk: {fp}")
        chunk = json.load(open(fp, encoding="utf-8"))
        print(f"Loaded {fp.name}: {len(chunk)} items")
        raw_items.extend(chunk)

    # Deduplicate by (slug, qNo), preferring longer explanation/update
    dedup: dict[tuple[str, int], dict] = {}
    for item in raw_items:
        exam = str(item.get("exam", "")).strip()
        qno = int(item.get("qNo", 0))
        key = (exam_slug(exam), qno)
        existing = dedup.get(key)
        if existing is None:
            dedup[key] = item
        else:
            old_score = len(existing.get("explanation", "")) + len(existing.get("currentUpdate", ""))
            new_score = len(item.get("explanation", "")) + len(item.get("currentUpdate", ""))
            if new_score > old_score:
                dedup[key] = item

    by_slug: dict[str, list[dict]] = defaultdict(list)
    exam_name_by_slug: dict[str, str] = {}
    for (slug, _), item in dedup.items():
        by_slug[slug].append(item)
        exam_name_by_slug[slug] = item["exam"]

    sorted_slugs = sorted(by_slug.keys(), key=lambda s: exam_sort_key(exam_name_by_slug[s]))

    for old_f in CHAPTERS_DIR.glob("gk-bcs-intl-*.json"):
        if "updated-2026" in old_f.name:
            continue
        old_f.unlink()

    topic_counter: Counter[str] = Counter()
    outdated_list: list[dict] = []
    outdated_rewrite_items: list[dict] = []
    exam_stats: list[dict] = []
    syllabus_lines: list[str] = []
    total_mcqs = 0

    for slug in sorted_slugs:
        items = sorted(by_slug[slug], key=lambda x: int(x.get("qNo", 0)))
        exam_raw = exam_name_by_slug[slug]
        label_en, label_bn = exam_display_label(exam_raw)
        grp = exam_group(exam_raw)
        chapter_id = f"gk-bcs-intl-{slug}"
        mcqs_out = []
        exam_outdated = 0
        exam_topics: Counter[str] = Counter()

        for idx, it in enumerate(items, 1):
            tkey = it.get("topic", "current-summits")
            if tkey not in TOPIC_META:
                tkey = "current-summits"
            t_bn, _ = TOPIC_META[tkey]
            topic_counter[tkey] += 1
            exam_topics[tkey] += 1

            opts = [str(o).strip() for o in it["options"]]
            ci = int(it["correctIndex"])
            exp = str(it.get("explanation", "")).strip()
            is_outdated = bool(it.get("outdated", False))
            curr_upd = str(it.get("currentUpdate", "")).strip()

            if is_outdated:
                exam_outdated += 1
                upd_text = curr_upd or "সময়সাপেক্ষ আন্তর্জাতিক তথ্য — সর্বশেষ ২০২৫–২৬ তথ্য থেকে যাচাই করুন।"
                exp = f"{exp}\n\n[বর্তমান আপডেট (২০২৫–২৬)]: {upd_text}"
                outdated_list.append(
                    {
                        "id": f"{chapter_id}-q{idx:02d}",
                        "examLabel": label_en,
                        "examBangla": label_bn,
                        "topicKey": tkey,
                        "topicBangla": t_bn,
                        "question": str(it["question"]).strip(),
                        "oldAnswer": opts[ci],
                        "currentUpdate": upd_text,
                    }
                )
                outdated_rewrite_items.append(
                    {
                        "id": f"{chapter_id}-q{idx:02d}",
                        "year": label_en,
                        "q": str(it["question"]).strip(),
                        "oldAns": opts[ci],
                        "currentUpdate": upd_text,
                    }
                )

            mcqs_out.append(
                {
                    "id": f"{chapter_id}-q{idx:02d}",
                    "question": str(it["question"]).strip(),
                    "options": opts,
                    "correctIndex": ci,
                    "explanation": exp,
                    "examTaker": "BPSC",
                    "difficulty": "High" if is_outdated else "Standard",
                    "yearTag": label_en,
                }
            )

        total_mcqs += len(mcqs_out)
        top_topic_keys = [k for k, _ in exam_topics.most_common(3)]
        exam_stats.append(
            {
                "slug": slug,
                "labelEn": label_en,
                "labelBn": label_bn,
                "total": len(mcqs_out),
                "outdated": exam_outdated,
                "topTopics": [TOPIC_META[k][0] for k in top_topic_keys],
            }
        )

        fc_candidates = [it for it in items if it.get("outdated") and it.get("currentUpdate")][:2]
        if len(fc_candidates) < 2:
            fc_candidates += [it for it in items if it not in fc_candidates][: 2 - len(fc_candidates)]
        flashcards = []
        for f_idx, fc in enumerate(fc_candidates, 1):
            opts = [str(o).strip() for o in fc["options"]]
            ci = int(fc["correctIndex"])
            back = f"বিসিএস উত্তর: {opts[ci]}"
            if fc.get("outdated") and fc.get("currentUpdate"):
                back += f" | বর্তমান আপডেট (২০২৫–২৬): {fc['currentUpdate']}"
            flashcards.append(
                {
                    "id": f"{chapter_id}-fc-{f_idx:02d}",
                    "front": str(fc["question"]).strip(),
                    "back": back,
                    "mnemonic": label_bn,
                    "tag": "আপডেট সতর্কতা" if fc.get("outdated") else TOPIC_META.get(fc.get("topic", ""), ("আন্তর্জাতিক", ""))[0],
                }
            )

        chapter = {
            "id": chapter_id,
            "subject": "gk",
            "partId": "gk-bcs-prev-intl",
            "title": f"{label_bn} ({label_en}) — আন্তর্জাতিক বিষয়াবলি",
            "subtitle": f"{len(mcqs_out)}টি যাচাইকৃত MCQ • {exam_outdated}টি সময়সাপেক্ষ প্রশ্নে ২০২৫–২৬ আপডেট যুক্ত",
            "examTakers": ["BPSC"],
            "createdAt": TODAY,
            "sourceNote": f"George's MP3 আন্তর্জাতিক — {label_bn} (internation prev gk.pdf)",
            "summaryPoints": [
                f"{label_bn} আন্তর্জাতিক বিষয়াবলিতে মোট {to_bn(len(mcqs_out))}টি প্রশ্ন সংকলিত।",
                f"এর মধ্যে {to_bn(exam_outdated)}টি প্রশ্ন সময়সাপেক্ষ/পরিবর্তিত — ব্যাখ্যায় ২০২৫–২৬ আপডেট সংযুক্ত করা হয়েছে।",
                f"শীর্ষ আলোচিত অধ্যায়: {', '.join(TOPIC_META[k][0] for k in top_topic_keys)}।",
            ],
            "flashcards": flashcards,
            "written": [],
            "mcqs": mcqs_out,
        }
        with open(CHAPTERS_DIR / f"{chapter_id}.json", "w", encoding="utf-8") as fh:
            json.dump(chapter, fh, ensure_ascii=False, indent=2)

        syllabus_lines.append(
            f"        {{ id: '{chapter_id}', group: '{grp}', title: '{label_bn} — {label_en} ({len(mcqs_out)} MCQs"
            + (f", {exam_outdated} Updated" if exam_outdated else "")
            + f")', topics: {json.dumps([TOPIC_META[k][0] for k in top_topic_keys[:2]], ensure_ascii=False)}, resources: [BCS_INTL_GK_PDF] }},"
        )

    # Export outdated items into 3 balanced batches for MCQ rewriting
    n_upd = len(outdated_rewrite_items)
    c1 = (n_upd + 2) // 3
    c2 = c1 + (n_upd + 1) // 3
    for b_idx, chunk in enumerate((outdated_rewrite_items[:c1], outdated_rewrite_items[c1:c2], outdated_rewrite_items[c2:]), 1):
        with open(UPD_DIR / f"batch_{b_idx}.json", "w", encoding="utf-8") as fh:
            json.dump(chunk, fh, ensure_ascii=False, indent=2)
        print(f"Exported outdated rewrite batch_{b_idx}.json: {len(chunk)} items")

    topic_rows = []
    for tkey, (t_bn, t_en) in TOPIC_META.items():
        cnt = topic_counter.get(tkey, 0)
        pct = round((cnt / total_mcqs) * 100, 1) if total_mcqs else 0.0
        topic_rows.append({"key": tkey, "labelBn": t_bn, "labelEn": t_en, "count": cnt, "pct": pct})
    topic_rows.sort(key=lambda r: -r["count"])

    year_context = [
        {
            "era": "৪৬তম–৫০তম বিসিএস (২০২৪–২৬ প্রেক্ষাপট)",
            "focus": "ভূ-রাজনৈতিক তত্ত্ব, BRICS+, ইন্দো-প্যাসিফিক ও জলবায়ু (COP)",
            "examples": "হার্টল্যান্ড তত্ত্ব (ম্যাকিন্ডার), ইন্দো-প্যাসিফিক (শিনজো আবে), WTO (মারাক্কেশ), BRICS ও NDB, UNFCCC COP1 (বার্লিন ১৯৯৫) এবং মুদ্রার অবমূল্যায়নের প্রভাব।",
            "trend": "তত্ত্ব + সাম্প্রতিক জোটের অর্থনৈতিক-কৌশলগত উদ্দেশ্য এখন সবচেয়ে বড় ট্রেন্ড।",
        },
        {
            "era": "৪০তম–৪৫তম বিসিএস (২০১৯–২৩)",
            "focus": "বৈশ্বিক সংস্থা, জলবায়ু চুক্তি, যুদ্ধ ও কূটনীতি",
            "examples": "UN/ICJ/ICC, NATO সম্প্রসারণ, প্যারিস চুক্তি ও COP সম্মেলন, রাশিয়া-ইউক্রেন/মধ্যপ্রাচ্য ভূ-রাজনীতি, IMF/WB ঋণ ও বিশ্ববাণিজ্য।",
            "trend": "পুরোনো সদস্যসংখ্যা, COP নম্বর এবং রাষ্ট্রপ্রধানদের নাম দ্রুত পরিবর্তন হয় — নিয়মিত আপডেট আবশ্যক।",
        },
        {
            "era": "৩০তম–৩৯তম বিসিএস (২০১০–১৮)",
            "focus": "আন্তর্জাতিক চুক্তি, সদর দপ্তর, সীমারেখা ও প্রণালি",
            "examples": "জাতিসংঘ অঙ্গসংস্থা, IAEA/OIC/ASEAN/EU, জিব্রাল্টার/বেরিং/হরমুজ প্রণালি, ঐতিহাসিক চুক্তি, নোবেল ও অলিম্পিক।",
            "trend": "সদর দপ্তর, প্রণালি ও ঐতিহাসিক চুক্তি চিরন্তন — বারবার পুনরাবৃত্তি হয়।",
        },
        {
            "era": "১০তম–২৯তম বিসিএস (ক্লাসিক ভিত্তি)",
            "focus": "বিশ্বযুদ্ধ, স্নায়ুযুদ্ধ, পুরোনো নাম-রাজধানী ও ক্রীড়া",
            "examples": "হিরোশিমা, সুয়েজ খাল জাতীয়করণ (১৯৫৬), বাস্তিল দুর্গ (১৭৮৯), সলসবেরি→হারারে, জাইরে→কঙ্গো, ওডার-নীচ রেখা, উইম্বলডন/এশিয়ান গেমস।",
            "trend": "ক্লাসিক ইতিহাস স্থায়ী, তবে অনেক ক্রীড়া/সংগঠন সদস্যসংখ্যা ও দেশের নাম হালনাগাদ করতে হবে।",
        },
    ]

    predictions = [
        {"id": "ip01", "priority": "High", "category": "জোট ও ভূ-রাজনীতি", "topic": "BRICS+ সম্প্রসারণ (১০টি পূর্ণ সদস্য ও NDB)", "why": "৫০তম বিসিএসে BRICS ও NDB থেকে ২টি সরাসরি প্রশ্ন এসেছে!", "angle": "ইন্দোনেশিয়া (জানুয়ারি ২০২৫) সহ ১০ সদস্য, সদর দপ্তর (সাংহাই — NDB), ডি-ডলারাইজেশন আলোচনা।"},
        {"id": "ip02", "priority": "High", "category": "জোট ও ভূ-রাজনীতি", "topic": "NATO-এর ৩২ সদস্য (ফিনল্যান্ড ও সুইডেন)", "why": "রাশিয়া-ইউক্রেন যুদ্ধের পর NATO সম্প্রসারণ প্রতিবার আলোচনায়।", "angle": "৩১তম ফিনল্যান্ড (২০২৩), ৩২তম সুইডেন (২০২৪), আর্টিকেল-৫, বর্তমান মহাসচিব ও সদর দপ্তর।"},
        {"id": "ip03", "priority": "High", "category": "জলবায়ু ও COP", "topic": "UNFCCC: COP29 (বাকু), COP30 (বেলেম ২০২৫) ও COP31 (২০২৬)", "why": "৫০তম বিসিএসে COP1 এসেছে; পরের পরীক্ষায় সাম্প্রতিক COP নিশ্চিত!", "angle": "COP29 ($300B/বছর লক্ষ্যমাত্রা), COP30 ব্রাজিল (আমাজন/বেলেম ২০২৫), COP31 (২০২৬), Loss & Damage Fund।"},
        {"id": "ip04", "priority": "High", "category": "ভূ-রাজনীতি ও তত্ত্ব", "topic": "হার্টল্যান্ড, রিমল্যান্ড, ইন্দো-প্যাসিফিক, QUAD ও AUKUS", "why": "৫০তম বিসিএসে হার্টল্যান্ড ও ইন্দো-প্যাসিফিক সরাসরি এসেছে।", "angle": "ম্যাকিন্ডার (হার্টল্যান্ড), স্পাইকম্যান (রিমল্যান্ড), জোসেফ নাই (সফট পাওয়ার), QUAD ও AUKUS সদস্য।"},
        {"id": "ip05", "priority": "High", "category": "অর্থনীতি ও বাণিজ্য", "topic": "WTO, শুল্কযুদ্ধ (Tariffs) ও মুদ্রার অবমূল্যায়ন", "why": "৫০তম বিসিএসে WTO ও অবমূল্যায়ন দুটোই এসেছে।", "angle": "মারাক্কেশ চুক্তি (১৯৯৪), Ngozi Okonjo-Iweala, বৈশ্বিক শুল্কনীতি ও বাণিজ্য যুদ্ধের প্রভাব।"},
        {"id": "ip06", "priority": "High", "category": "যুদ্ধ ও শান্তি", "topic": "মধ্যপ্রাচ্য (গাজা, সিরিয়া, ইরান-ইসরায়েল) ও ইউক্রেন সংকট", "why": "সর্বশেষ বিশ্ব রাজনীতিতে সবচেয়ে বড় ফ্ল্যাশপয়েন্ট।", "angle": "ICJ/ICC পদক্ষেপ, বাব-আল-মান্দেব/হরমুজ প্রণালি, শান্তি আলোচনা ও শরণার্থী সংকট।"},
        {"id": "ip07", "priority": "High", "category": "পুরস্কার ও নোবেল", "topic": "নোবেল পুরস্কার ২০২৪ ও ২০২৫", "why": "বিসিএস ও ব্যাংক পরীক্ষায় প্রায় প্রতি বছর নোবেল আসে।", "angle": "২০২৪: হান কাং (সাহিত্য), নিহন হিদানকিও (শান্তি), অ্যাসেমোগলু-জনসন-রবিনসন (অর্থনীতি), হিন্টন-হপফিল্ড (পদার্থ)।"},
        {"id": "ip08", "priority": "High", "category": "খেলাধুলা", "topic": "FIFA বিশ্বকাপ ২০২৬ (৪৮ দল) ও প্যারিস ২০২৪ / LA ২০২৮ অলিম্পিক", "why": "১০ম–৪০তম বিসিএসের নিয়মিত ধারা — পরবর্তী বড় ক্রীড়া আসর।", "angle": "যুক্তরাষ্ট্র-কানাডা-মেক্সিকো, ৪৮ দল, ১০৪ ম্যাচ; আইসিসি চ্যাম্পিয়ন্স ট্রফি ২০২৫ ও বিশ্ব টেস্ট চ্যাম্পিয়নশিপ।"},
        {"id": "ip09", "priority": "High", "category": "জাতিসংঘ", "topic": "জাতিসংঘ সংস্কার, ১৯৩ সদস্য ও ICJ/ICC/UNSG", "why": "প্রতিটি বিসিএসে জাতিসংঘ থেকে ১–৩টি প্রশ্ন নিশ্চিত।", "angle": "স্থায়ী ৫ সদস্য ও ভেটো, ১৯৩তম দক্ষিণ সুদান, সাধারণ পরিষদের অধিবেশন (সেপ্টেম্বরের ৩য় মঙ্গলবার), ICJ (দ্য হেগ)।"},
        {"id": "ip10", "priority": "High", "category": "অর্থনীতি ও বাণিজ্য", "topic": "ব্রেটন উডস (IMF, World Bank) ও বিকল্প ব্যাংক (AIIB, NDB)", "why": "১০ম থেকে ৫০তম — ধারাবাহিকভাবে শীর্ষ প্রশ্ন।", "angle": "১৯৪৪ ব্রেটন উডস, SDR, বর্তমান MD/President, AIIB (বেইজিং) বনাম ADB (ম্যানিলা) বনাম NDB (সাংহাই)।"},
        {"id": "ip11", "priority": "Medium", "category": "বিশ্ব ভূগোল", "topic": "গুরুত্বপূর্ণ প্রণালি, খাল ও সীমারেখা", "why": "চিরন্তন আন্তর্জাতিক ভূগোল টপিক।", "angle": "বেরিং, জিব্রাল্টার, হরমুজ, মালাক্কা, বাব-আল-মান্দেব, পানামা/সুয়েজ খাল, ডুরান্ড/ম্যাকমোহন/র‍্যাডক্লিফ/৩৮তম অক্ষরেখা।"},
        {"id": "ip12", "priority": "Medium", "category": "বিশ্ব ভূগোল", "topic": "পরিবর্তিত দেশ/রাজধানীর নাম ও বিখ্যাত পর্বত/হ্রদ", "why": "৫০তম বিসিএসে এভারেস্টের তিব্বতি/চীনা নাম এসেছে।", "angle": "হারারে (সলসবেরি), কঙ্গো (জাইরে), ইস্তাম্বুল (কনস্টান্টিনোপল), এভারেস্ট (সাগরমাথা/চোমোলাংমা), হাজার হ্রদের দেশ (ফিনল্যান্ড)।"},
        {"id": "ip13", "priority": "Medium", "category": "বিজ্ঞান ও প্রযুক্তি", "topic": "AI শাসনব্যবস্থা, EU AI Act ও মহাকাশ মিশন", "why": "বিশ্ব প্রযুক্তির সবচেয়ে আলোচিত নীতি ও আবিষ্কার।", "angle": "EU AI Act, আর্টেমিস মিশন, জেমস ওয়েব টেলিস্কোপ, চন্দ্রযান-৩ ও সেমিকন্ডাক্টর ভূ-রাজনীতি।"},
        {"id": "ip14", "priority": "Medium", "category": "জোট ও সংস্থা", "topic": "EU, G7, G20, ASEAN, OIC ও BIMSTEC", "why": "আঞ্চলিক জোটগুলোর সদস্য ও সদর দপ্তর নিয়মিত আসে।", "angle": "EU (২৭ সদস্য), G20 (আফ্রিকান ইউনিয়নসহ), OIC (৫৭, জেদ্দা), ASEAN (১১তম সদস্য পূর্ব তিমুর প্রক্রিয়া), BIMSTEC (ঢাকা)।"},
        {"id": "ip15", "priority": "Medium", "category": "চুক্তি ও সনদ", "topic": "ঐতিহাসিক ও পরিবেশগত চুক্তি (মন্ট্রিল, কিগালি, রামসার, বাসেল)", "why": "চুক্তির সাল ও বিষয়বস্তু প্রায়ই আসে।", "angle": "ওজোন (মন্ট্রিল ১৯৮৭), জলাভূমি (রামসার ১৯৭১), বিপজ্জনক বর্জ্য (বাসেল ১৯৮৯), জৈববৈচিত্র্য (কুনমিং-মন্ট্রিল)।"},
        {"id": "ip16", "priority": "Medium", "category": "বিশ্ব ইতিহাস", "topic": "১ম ও ২য় বিশ্বযুদ্ধ, স্নায়ুযুদ্ধ ও ঐতিহাসিক বিপ্লব", "why": "ফরাসি/রুশ বিপ্লব ও বিশ্বযুদ্ধের সাল চিরকালীন প্রশ্ন।", "angle": "বাস্তিল দুর্গ (১৭৮৯), ভার্সাই চুক্তি (১৯১৯), পার্ল হারবার (১৯৪১), হিরোশিমা (৬ আগস্ট ১৯৪৫), জার্মানির আত্মসমর্পণ (মে ১৯৪৫)।"},
    ]

    summary = {
        "totalExams": len(sorted_slugs),
        "totalMcqs": total_mcqs,
        "totalOutdated": len(outdated_list),
        "examRange": f"{exam_stats[-1]['labelEn']} – {exam_stats[0]['labelEn']}" if exam_stats else "",
        "generatedAt": TODAY,
    }

    ts_content = (
        "// Auto-generated by scripts/build_gk_bcs_prev_intl.py — DO NOT EDIT MANUALLY\n\n"
        f"export const BCS_INTL_CORPUS_SUMMARY = {json.dumps(summary, ensure_ascii=False, indent=2)} as const;\n\n"
        f"export const BCS_INTL_TOPIC_WEIGHTAGE = {json.dumps(topic_rows, ensure_ascii=False, indent=2)};\n\n"
        f"export const BCS_INTL_EXAM_STATS = {json.dumps(exam_stats, ensure_ascii=False, indent=2)};\n\n"
        f"export const BCS_INTL_OUTDATED_WATCHLIST = {json.dumps(outdated_list, ensure_ascii=False, indent=2)};\n\n"
        f"export const BCS_INTL_YEAR_CONTEXT = {json.dumps(year_context, ensure_ascii=False, indent=2)};\n\n"
        f"export const BCS_INTL_NEXT_PREDICTIONS = {json.dumps(predictions, ensure_ascii=False, indent=2)};\n"
    )
    ANALYSIS_TS.write_text(ts_content, encoding="utf-8")

    (SCRATCH_OUT / "gk_bcs_intl_syllabus_block.ts").write_text(
        "\n".join(syllabus_lines) + "\n", encoding="utf-8"
    )

    print(
        f"\nDONE! Generated {len(sorted_slugs)} exam chapters | {total_mcqs} MCQs | "
        f"{len(outdated_list)} outdated->updated items."
    )
    for r in topic_rows:
        print(f"  {r['labelEn']}: {r['count']} ({r['pct']}%)")


if __name__ == "__main__":
    main()
