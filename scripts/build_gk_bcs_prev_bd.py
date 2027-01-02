#!/usr/bin/env python3
"""
Assemble Sal-Wise Prev BCS Bangladesh GK (10th–50th BCS) chapters from
bcs_bd_p1.json .. bcs_bd_p6.json and emit:
  - src/data/chapters/gk-bcs-bd-<slug>.json  (one chapter per BCS exam, newest first)
  - src/data/bcsBdAnalysisData.ts            (real computed weightage, outdated watchlist,
                                              year-by-year context analysis & next-BCS predictions)
  - scratch/gk_bcs_bd_syllabus_block.ts      (ready-to-paste syllabus block)
"""
from __future__ import annotations

import json
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHAPTERS_DIR = ROOT / "src" / "data" / "chapters"
ANALYSIS_TS = ROOT / "src" / "data" / "bcsBdAnalysisData.ts"
RAW_DIR = Path(
    r"C:\Users\Momet\.gemini\antigravity\brain\827ad9a6-c9a8-48c3-becc-bca81b8ad48c\scratch\bcs_bd_raw"
)
SCRATCH_OUT = Path(
    r"C:\Users\Momet\.gemini\antigravity\brain\827ad9a6-c9a8-48c3-becc-bca81b8ad48c\scratch"
)

TODAY = "2027-01-02"
PDF_PATH = "resource/gk int prev bcs.pdf"

TOPIC_META: dict[str, tuple[str, str]] = {
    "liberation-history": ("মুক্তিযুদ্ধ, ভাষা আন্দোলন ও ইতিহাস", "Liberation & History"),
    "constitution-governance": ("সংবিধান, সংসদ, নির্বাচন ও সংস্কার", "Constitution & Governance"),
    "economy-budget": ("অর্থনীতি, বাজেট, বাণিজ্য ও ব্যাংক", "Economy & Budget"),
    "geography-rivers": ("ভূগোল, নদ-নদী, জলবায়ু ও সীমান্ত", "Geography & Rivers"),
    "culture-heritage": ("সংস্কৃতি, ঐতিহ্য, নৃ-গোষ্ঠী ও ইউনেস্কো", "Culture & Heritage"),
    "agri-energy": ("কৃষি, সম্পদ, গ্যাস ও বিদ্যুৎ", "Agri, Energy & Resources"),
    "census-admin": ("জনশুমারি, জেলা, প্রশাসন ও স্থানীয় সরকার", "Census & Admin"),
    "foreign-policy": ("পররাষ্ট্রনীতি, স্বীকৃতি, চুক্তি ও আন্তর্জাতিক", "Foreign Policy & Treaties"),
    "sports-awards": ("খেলাধুলা, পুরস্কার, পত্রিকা ও ব্যক্তিত্ব", "Sports, Awards & Media"),
    "current-projects": ("সাম্প্রতিক, মেগা প্রকল্প ও প্রতিষ্ঠান", "Projects & Institutions"),
}

BN_DIGITS = str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯")


def to_bn(n: int | str) -> str:
    return str(n).translate(BN_DIGITS)


def exam_sort_key(exam: str) -> tuple[int, int, str]:
    m = re.search(r"(\d+)", exam)
    num = int(m.group(1)) if m else 0
    low = exam.lower()
    # Non-cancelled/main before cancelled/special with same number
    sub = 0
    if "special" in low:
        sub = 1
    elif "cancel" in low:
        sub = 2
    return (-num, sub, exam)


def exam_slug(exam: str) -> str:
    m = re.search(r"(\d+)", exam)
    num = int(m.group(1)) if m else 0
    low = exam.lower()
    if "special" in low:
        return f"{num}s"
    if "cancel" in low:
        return f"{num}c"
    return str(num)


def exam_display_label(exam: str) -> tuple[str, str]:
    """Returns (englishLabel, banglaLabel)."""
    m = re.search(r"(\d+)", exam)
    num = int(m.group(1)) if m else 0
    low = exam.lower()

    def ordinal(n: int) -> str:
        if 11 <= (n % 100) <= 13:
            return f"{n}th"
        return f"{n}{['th', 'st', 'nd', 'rd', 'th'][min(n % 10, 4)]}"

    base_en = f"{ordinal(num)} BCS"
    base_bn = f"{to_bn(num)}তম বিসিএস"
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
    raw_items: list[dict] = []
    for p_idx in range(1, 7):
        fp = RAW_DIR / f"bcs_bd_p{p_idx}.json"
        if not fp.exists():
            raise FileNotFoundError(f"Missing extraction chunk: {fp}")
        chunk = json.load(open(fp, encoding="utf-8"))
        print(f"Loaded {fp.name}: {len(chunk)} items")
        raw_items.extend(chunk)

    # Deduplicate by (slug, qNo), keeping item with longer explanation / currentUpdate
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

    # Group by exam slug
    by_slug: dict[str, list[dict]] = defaultdict(list)
    exam_name_by_slug: dict[str, str] = {}
    for (slug, _), item in dedup.items():
        by_slug[slug].append(item)
        exam_name_by_slug[slug] = item["exam"]

    sorted_slugs = sorted(by_slug.keys(), key=lambda s: exam_sort_key(exam_name_by_slug[s]))

    # Clean old generated chapters first
    for old_f in CHAPTERS_DIR.glob("gk-bcs-bd-*.json"):
        old_f.unlink()

    topic_counter: Counter[str] = Counter()
    outdated_list: list[dict] = []
    exam_stats: list[dict] = []
    syllabus_lines: list[str] = []
    total_mcqs = 0

    for slug in sorted_slugs:
        items = sorted(by_slug[slug], key=lambda x: int(x.get("qNo", 0)))
        exam_raw = exam_name_by_slug[slug]
        label_en, label_bn = exam_display_label(exam_raw)
        grp = exam_group(exam_raw)
        chapter_id = f"gk-bcs-bd-{slug}"
        mcqs_out = []
        exam_outdated = 0
        exam_topics: Counter[str] = Counter()

        for idx, it in enumerate(items, 1):
            tkey = it.get("topic", "current-projects")
            if tkey not in TOPIC_META:
                tkey = "current-projects"
            t_bn, _ = TOPIC_META[tkey]
            topic_counter[tkey] += 1
            exam_topics[tkey] += 1

            opts = [str(o).strip() for o in it["options"]]
            ci = int(it["correctIndex"])
            exp = str(it.get("explanation", "")).strip()
            is_outdated = bool(it.get("outdated", False))
            curr_upd = str(it.get("currentUpdate", "")).strip()

            if is_outdated and curr_upd:
                exam_outdated += 1
                exp = f"{exp}\n\n[বর্তমান আপডেট (২০২৫–২৬)]: {curr_upd}"
                outdated_list.append(
                    {
                        "id": f"{chapter_id}-q{idx:02d}",
                        "examLabel": label_en,
                        "examBangla": label_bn,
                        "topicKey": tkey,
                        "topicBangla": t_bn,
                        "question": str(it["question"]).strip(),
                        "oldAnswer": opts[ci],
                        "currentUpdate": curr_upd,
                    }
                )
            elif is_outdated:
                exam_outdated += 1
                outdated_list.append(
                    {
                        "id": f"{chapter_id}-q{idx:02d}",
                        "examLabel": label_en,
                        "examBangla": label_bn,
                        "topicKey": tkey,
                        "topicBangla": t_bn,
                        "question": str(it["question"]).strip(),
                        "oldAnswer": opts[ci],
                        "currentUpdate": "সময়সাপেক্ষ তথ্য — সাম্প্রতিক অর্থনৈতিক সমীক্ষা ও সরকারি তথ্য থেকে যাচাই করুন।",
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

        # Build concise flashcards from up to 3 standout questions (prefer outdated ones!)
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
                    "tag": "আপডেট সতর্কতা" if fc.get("outdated") else TOPIC_META.get(fc.get("topic", ""), ("বিসিএস", ""))[0],
                }
            )

        chapter = {
            "id": chapter_id,
            "subject": "gk",
            "partId": "gk-bcs-prev-bd",
            "title": f"{label_bn} ({label_en}) — বাংলাদেশ বিষয়াবলি",
            "subtitle": f"{len(mcqs_out)}টি যাচাইকৃত MCQ • {exam_outdated}টি সময়সাপেক্ষ প্রশ্নে ২০২৫–২৬ আপডেট যুক্ত",
            "examTakers": ["BPSC"],
            "createdAt": TODAY,
            "sourceNote": f"George's MP3 বাংলাদেশ — {label_bn} প্রিলিমিনারি (gk int prev bcs.pdf)",
            "summaryPoints": [
                f"{label_bn} প্রিলিমিনারিতে মোট {to_bn(len(mcqs_out))}টি বাংলাদেশ বিষয়াবলির প্রশ্ন সংকলিত।",
                f"এর মধ্যে {to_bn(exam_outdated)}টি প্রশ্ন সময়সাপেক্ষ/পুরোনো তথ্যনির্ভর — ব্যাখ্যায় ২০২৫–২৬ সালের আপডেট সংযুক্ত করা হয়েছে।",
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
            + f")', topics: {json.dumps([TOPIC_META[k][0] for k in top_topic_keys[:2]], ensure_ascii=False)}, resources: [BCS_BD_GK_PDF] }},"
        )

    # Emit TypeScript analysis data file
    topic_rows = []
    for tkey, (t_bn, t_en) in TOPIC_META.items():
        cnt = topic_counter.get(tkey, 0)
        pct = round((cnt / total_mcqs) * 100, 1) if total_mcqs else 0.0
        topic_rows.append(
            {
                "key": tkey,
                "labelBn": t_bn,
                "labelEn": t_en,
                "count": cnt,
                "pct": pct,
            }
        )
    topic_rows.sort(key=lambda r: -r["count"])

    year_context = [
        {
            "era": "৫০তম বিসিএস (২০২৫–২৬ প্রেক্ষাপট)",
            "focus": "সাংবিধানিক সংস্কার ও অর্থনীতির কাঠামোগত বিশ্লেষণ",
            "examples": "সংস্কার কমিশন (উচ্চকক্ষের ১০০+৫ আসন ও PR পদ্ধতি), Middle-Income Trap ও TFP, মানিলন্ডারিং আইন ২০১২, UNESCO টাঙ্গাইল শাড়ি বুনন শিল্প (২০২৫), অর্থনৈতিক সমীক্ষা ২০২৪–২৫ এর রপ্তানি (৮২.৪৬% RMG) ও জিডিপি।",
            "trend": "শুধু সাল মুখস্থ নয় — নীতিগত/তাত্ত্বিক প্রশ্ন (যেমন: অর্থনীতির ফাঁদ, উৎপাদনশীলতা, নতুন সংস্কার প্রস্তাব) দ্রুত বাড়ছে।",
        },
        {
            "era": "৪৫তম–৪৯তম বিসিএস (২০২৩–২৫)",
            "focus": "সাম্প্রতিক অর্থনৈতিক সমীক্ষা, জনশুমারি ২০২২ ও কূটনীতি",
            "examples": "অষ্টম পঞ্চবার্ষিকী পরিকল্পনা, জনশুমারি ও গৃহগণনা ২০২২, মেগা প্রকল্প (মেট্রোরেল/পদ্মা সেতু/কর্ণফুলী টানেল), রাজস্ব-বাজেট, কৃষি শুমারি, পররাষ্ট্রনীতি।",
            "trend": "প্রতি বছর বাজেট/অর্থনৈতিক সমীক্ষা/পঞ্চবার্ষিকী থেকে ২–৪টি প্রশ্ন সরাসরি আসে — পুরোনো সালের পরিসংখ্যান অবশ্যই ২০২৫–২৬ দিয়ে আপডেট করতে হবে।",
        },
        {
            "era": "৪০তম–৪৪তম বিসিএস (২০১৯–২২)",
            "focus": "সংবিধান, প্রাচীন বাংলা, মুক্তিযুদ্ধ ও উন্নয়ন সূচক",
            "examples": "সংবিধানের মৌলিক অনুচ্ছেদ, ১৯৭১-এর মুক্তিযুদ্ধ ও মুজিবনগর সরকার, প্রাচীন জনপদ (হরিকেল, পুণ্ড্র, সমতট), নৃ-গোষ্ঠী, রেল/সড়ক/বন্দর, জিডিপি ও মাথাপিছু আয়।",
            "trend": "৪০তম পরবর্তী বিসিএসগুলোতে প্রাচীন জনপদ, সংবিধানের অনুচ্ছেদ ও ইউনেস্কো ঐতিহ্যের পুনরাবৃত্তি সবচেয়ে বেশি।",
        },
        {
            "era": "১০তম–৩৯তম বিসিএস (ক্লাসিক ভিত্তি)",
            "focus": "চিরন্তন ইতিহাস, ভূগোল, নদ-নদী ও মৌলিক সংবিধান",
            "examples": "মুক্তিযুদ্ধের সেক্টর, ভাষা আন্দোলন, সংবিধানের কার্যকর তারিখ (১৬ ডিসেম্বর ১৯৭২), নদ-নদীর শাখানদী ও উপনদী, পাহাড়পুর/মহাস্থানগড়, প্রথম স্বীকৃতিদানকারী দেশ, রাষ্ট্রপতির ক্ষমতা।",
            "trend": "প্রায় ৩০–৪০% প্রশ্ন এখনও এই চিরন্তন কোর থেকে ঘুরেফিরে আসে — তবে রাজনৈতিকভাবে সংবেদনশীল প্রশ্ন ও পুরোনো পরিসংখ্যান বদলে গেছে।",
        },
    ]

    predictions = [
        {"id": "p01", "priority": "High", "category": "সংবিধান ও সংস্কার", "topic": "সংবিধান সংস্কার কমিশন ও জুলাই সনদ", "why": "৫০তম বিসিএসে দ্বিকক্ষবিশিষ্ট সংসদ ও PR পদ্ধতি সরাসরি এসেছে।", "angle": "৫০৫ সদস্যের প্রস্তাবিত সংসদ, উচ্চকক্ষ ১০০ PR + ৫ মনোনীত, প্রধানমন্ত্রীর মেয়াদসীমা, তত্ত্বাবধায়ক সরকার ব্যবস্থা ও ৭০ অনুচ্ছেদ সংস্কার।"},
        {"id": "p02", "priority": "High", "category": "সংবিধান ও সংস্কার", "topic": "নির্বাচন কমিশন, বিচার বিভাগ ও পুলিশ সংস্কার", "why": "রাষ্ট্র সংস্কারের প্রধান কমিশনসমূহের সুপারিশ চলমান হট টপিক।", "angle": "প্রধান কমিশনগুলোর প্রধানদের নাম, বিচার বিভাগীয় পৃথকীকরণ (অনুচ্ছেদ ২২ ও ১০৯), স্বাধীন নিয়োগ কমিশন।"},
        {"id": "p03", "priority": "High", "category": "মুক্তিযুদ্ধ ও ইতিহাস", "topic": "জুলাই ২০২৪ গণঅভ্যুত্থান ও অন্তর্বর্তীকাল থেকে নির্বাচিত সরকার উত্তরণ", "why": "সাম্প্রতিক রাজনৈতিক পরিবর্তনের ফলে নতুন পাঠ্যবই ও প্রশ্নে এটি কেন্দ্রীয় বিষয়।", "angle": "জুলাই গণঅভ্যুত্থানের সময়রেখা, শহিদ/আহত কল্যাণ তহবিল, জাতীয় ঐকমত্য কমিশন, ২০২৬ সালের সাধারণ নির্বাচন প্রেক্ষাপট।"},
        {"id": "p04", "priority": "High", "category": "মুক্তিযুদ্ধ ও ইতিহাস", "topic": "মুক্তিযুদ্ধ, স্বাধীনতা ঘোষণা ও জিয়াউর রহমানের ভূমিকা", "why": "সরকারি পরিবর্তনের পর পাঠ্যক্রম ও সরকারি প্রশ্নপত্রে ভারসাম্যপূর্ণ ঐতিহাসিক তথ্য প্রাধান্য পাচ্ছে।", "angle": "২৭ মার্চ কালুরঘাট বেতার কেন্দ্র, ১১টি সেক্টর (জেড ফোর্স), ১৯৭১-এর অস্থায়ী সরকার, প্রথম ও পরবর্তী স্বীকৃতিদানকারী দেশ।"},
        {"id": "p05", "priority": "High", "category": "অর্থনীতি ও বাজেট", "topic": "বাংলাদেশ অর্থনৈতিক সমীক্ষা ২০২৫ ও ২০২৬ (সর্বশেষ)", "why": "প্রতিটি বিসিএসে সমীক্ষা থেকে ১–৩টি আপডেট প্রশ্ন আসে।", "angle": "মাথাপিছু আয়, জিডিপি প্রবৃদ্ধি, কৃষি/শিল্প/সেবা খাতের অবদান, দারিদ্র্যের হার, গড় আয়ু, সাক্ষরতা ও শিশুমৃত্যু হার।"},
        {"id": "p06", "priority": "High", "category": "অর্থনীতি ও বাজেট", "topic": "LDC থেকে উত্তরণ (Graduation — ২০২৬)", "why": "নভেম্বর ২০২৬-এ বাংলাদেশের স্বল্পোন্নত দেশ থেকে উত্তরণের সময়সীমা নির্ধারিত।", "angle": "৩টি মানদণ্ড (GNI, HAI, EVI), উত্তরণ-পরবর্তী শুল্কমুক্ত সুবিধা (GSP+) ও চ্যালেঞ্জসমূহ।"},
        {"id": "p07", "priority": "High", "category": "অর্থনীতি ও বাজেট", "topic": "বাজেট ২০২৫–২৬ / ২০২৬–২৭ ও কর-জিডিপি অনুপাত", "why": "বাজেটের আকার, ঘাটতি, রাজস্ব লক্ষ্যমাত্রা ও ভর্তুকি প্রতি বছর পরীক্ষায় আসে।", "angle": "মোট বাজেট, ADP বরাদ্দ, সর্বোচ্চ বরাদ্দ খাত, করমুক্ত আয়সীমা, মূল্যস্ফীতির লক্ষ্যমাত্রা।"},
        {"id": "p08", "priority": "High", "category": "অর্থনীতি ও বাজেট", "topic": "ব্যাংকিং খাত সংস্কার, খেলাপি ঋণ (NPL) ও মানিলন্ডারিং আইন", "why": "৫০তম বিসিএসেই মানিলন্ডারিং আইন ২০১২ থেকে প্রশ্ন এসেছে।", "angle": "রিজার্ভ (BPM6 পদ্ধতি), রেমিট্যান্স প্রবাহ, বাংলাদেশ ব্যাংকের নীতি সুদহার (Repo), ব্যাংক রেজ্যুলেশন অধ্যাদেশ, BFIU।"},
        {"id": "p09", "priority": "High", "category": "অর্থনীতি ও বাজেট", "topic": "Middle-Income Trap, TFP ও রপ্তানি বহুমুখীকরণ", "why": "৫০তম বিসিএসের সরাসরি সিগন্যাল — বিশ্লেষণধর্মী অর্থনীতি।", "angle": "RMG-এর বাইরে চামড়া, ওষুধ, কৃষি-প্রক্রিয়াকরণ ও আইটি রপ্তানি; উৎপাদনশীলতা ও দক্ষ মানবসম্পদ।"},
        {"id": "p10", "priority": "High", "category": "সংস্কৃতি ও ঐতিহ্য", "topic": "UNESCO Intangible Cultural Heritage ও GI পণ্য", "why": "৫০তম বিসিএসে টাঙ্গাইল শাড়ি বুনন শিল্প (২০২৫) সরাসরি এসেছে।", "angle": "বাংলাদেশের মোট UNESCO অধরা ঐতিহ্য (বাউল গান ২০০৮, জামদানি ২০১৩, মঙ্গল শোভাযাত্রা ২০১৬, শীতলপাটি ২০১৭, রিকশা ২০২৩, টাঙ্গাইল শাড়ি ২০২৫) ও নতুন GI পণ্য।"},
        {"id": "p11", "priority": "High", "category": "সংস্কৃতি ও ঐতিহ্য", "topic": "বাংলাদেশের প্রাচীন জনপদ ও প্রত্নতাত্ত্বিক নিদর্শন", "why": "১০ম থেকে ৫০তম — প্রায় প্রতি ২য় বিসিএসে নিশ্চিত প্রশ্ন।", "angle": "পুণ্ড্র, বঙ্গ, সমতট, হরিকেল, রাঢ়, গৌড়; উয়ারী-বটেশ্বর, পাহাড়পুর (১৯৮৫ UNESCO), মহাস্থানগড়, শালবন বিহার।"},
        {"id": "p12", "priority": "High", "category": "ভূগোল ও নদী", "topic": "পদ্মা-যমুনা-মেঘনার শাখানদী, উপনদী ও আন্তঃসীমান্ত নদী", "why": "৫০তম বিসিএসে শাখানদী ও দীর্ঘতম নদী উভয়ই এসেছে (২টি প্রশ্ন!)।", "angle": "গড়াই/আড়িয়াল খাঁ/মধুমতী, তিস্তা/আত্রাই/করতোয়া, সুরমা-কুশিয়ারা, ৫৪টি অভিন্ন নদী (ভারত) ও নাফ/সাঙ্গু/মাতামুহুরি।"},
        {"id": "p13", "priority": "Medium", "category": "ভূগোল ও নদী", "topic": "জলবায়ু পরিবর্তন, COP৩০/COP৩১ ও বাংলাদেশের লস অ্যান্ড ড্যামেজ", "why": "জলবায়ু ঝুঁকিপূর্ণ দেশ হওয়ায় পরিবেশ ও COP সম্মেলন নিয়মিত আসে।", "angle": "সর্বশেষ COP (COP৩০ ব্রাজিল/বেলেম ২০২৫, COP৩১ ২০২৬ তুরস্ক/অস্ট্রেলিয়া আপডেট), মুজিব ক্লাইমেট/সোলার, সুন্দরবন ও প্রাকৃতিক দুর্যোগ (সিডর, আইলা, মোখা, রেমাল)।"},
        {"id": "p14", "priority": "Medium", "category": "জনশুমারি ও প্রশাসন", "topic": "জনশুমারি ও গৃহগণনা ২০২২ (সর্বশেষ চূড়ান্ত প্রতিবেদন)", "why": "পরবর্তী শুমারি (২০৩১) না আসা পর্যন্ত এই ডেটাই চূড়ান্ত।", "angle": "মোট জনসংখ্যা, বৃদ্ধির হার, ঘনত্ব, নারী-পুরুষ অনুপাত, সাক্ষরতার হার, ক্ষুদ্র নৃ-গোষ্ঠীর সংখ্যা ও ধর্মীয় বিন্যাস।"},
        {"id": "p15", "priority": "Medium", "category": "জনশুমারি ও প্রশাসন", "topic": "রেল সংযোগহীন জেলা ও নতুন মেগা অবকাঠামো", "why": "৫০তম বিসিএসে রেল সংযোগহীন ১৫টি জেলা সরাসরি এসেছে।", "angle": "পদ্মা সেতু রেল সংযোগ, যমুনা রেল সেতু, কক্সবাজার-দোহাজারী রেল, মাতারবাড়ী গভীর সমুদ্রবন্দর, থার্ড টার্মিনাল।"},
        {"id": "p16", "priority": "Medium", "category": "পররাষ্ট্রনীতি ও চুক্তি", "topic": "পার্বত্য চট্টগ্রাম শান্তি চুক্তি ও সমুদ্রসীমা রায়", "why": "৫০তম বিসিএসে শান্তি চুক্তি (২ ডিসেম্বর ১৯৯৭) এসেছে; ITLOS/PCA প্রায়ই আসে।", "angle": "মিয়ানমার (ITLOS ২০১২) ও ভারত (PCA ২০১৪) সমুদ্রসীমা, ১,১৮,৮১৩ বর্গকিমি জলসীমা, সেন্টমার্টিন ও রোহিঙ্গা সংকট।"},
        {"id": "p17", "priority": "Medium", "category": "পররাষ্ট্রনীতি ও চুক্তি", "topic": "তিস্তা চুক্তি, গঙ্গা পানিবণ্টন নবায়ন (২০২৬) ও আঞ্চলিক বাণিজ্য", "why": "১৯৯৬ সালের ৩০ বছর মেয়াদি গঙ্গা পানিবণ্টন চুক্তির মেয়াদ ২০২৬ সালে শেষ হচ্ছে!", "angle": "গঙ্গা চুক্তি (১২ ডিসেম্বর ১৯৯৬ → ডিসেম্বর ২০২৬ নবায়ন আলোচনা), তিস্তা মহাপরিকল্পনা, SAARC পুনরুজ্জীবন, BIMSTEC ও চীনের সাথে সম্পর্ক।"},
        {"id": "p18", "priority": "Medium", "category": "কৃষি, গ্যাস ও বিদ্যুৎ", "topic": "গ্যাসক্ষেত্র, রূপপুর পারমাণবিক বিদ্যুৎ ও নবায়নযোগ্য জ্বালানি", "why": "জ্বালানি সংকট ও নতুন গ্যাস অনুসন্ধান চলমান আলোচ্য বিষয়।", "angle": "সর্বশেষ আবিষ্কৃত গ্যাসক্ষেত্র (ভোলা/জকিগঞ্জ/ইলিশা), রূপপুর ইউনিট-১ (১,২০০ মেগাওয়াট), এলএনজি টার্মিনাল, নেপাল-ভুটান জলবিদ্যুৎ আমদানি।"},
        {"id": "p19", "priority": "Medium", "category": "কৃষি, গ্যাস ও বিদ্যুৎ", "topic": "নতুন উচ্চফলনশীল ধানের জাত (ব্রি/বিনা) ও কৃষি শুমারি", "why": "কৃষি গবেষণা ইনস্টিটিউটগুলোর নতুন জাত বিসিএসের চিরকালীন প্রিয়।", "angle": "লবণাক্ততা ও খরাসহিষ্ণু ধানের জাত, পাটের জীবনরহস্য, চাল/মাছ/সবজি উৎপাদনে বাংলাদেশের বৈশ্বিক অবস্থান।"},
        {"id": "p20", "priority": "Medium", "category": "সংবিধান ও সংস্কার", "topic": "বাংলাদেশের সংবিধানের মৌলিক অনুচ্ছেদ, তফসিল ও সংশোধনীসমূহ", "why": "৫০তম বিসিএসে সংবিধান কার্যকর ও রক্ষাকর্তা (সুপ্রিম কোর্ট) — ২টি প্রশ্ন!", "angle": "অনুচ্ছেদ ১–৪৭ (মূলনীতি ও মৌলিক অধিকার), ১৫তম সংশোধনী সংক্রান্ত রায়, তফসিলসমূহ, সুপ্রিম কোর্ট ও আপিল বিভাগের এখতিয়ার।"},
        {"id": "p21", "priority": "Medium", "category": "খেলাধুলা ও পুরস্কার", "topic": "বাংলাদেশ ক্রিকেট, ফুটবল (হামজা চৌধুরী) ও নারী ফুটবল/ক্রিকেট", "why": "সমসাময়িক বড় ক্রীড়া অর্জন ও একুশে/স্বাধীনতা পদক প্রায়ই আসে।", "angle": "SAFF নারী চ্যাম্পিয়নশিপ, সাম্প্রতিক টেস্ট/ODI সিরিজ, সর্বশেষ একুশে পদক ও স্বাধীনতা পুরস্কার (২০২৫–২৬)।"},
        {"id": "p22", "priority": "Medium", "category": "সংস্কৃতি ও ঐতিহ্য", "topic": "বাউল দর্শন, সুফি-মরমী সাহিত্য ও লোকসংস্কৃতি", "why": "৫০তম বিসিএসে বাউল গানের বৈশিষ্ট্য সরাসরি এসেছে।", "angle": "লালন শাহ, হাসন রাজা, শাহ আবদুল করিম, পাগলা কানাই, মৈমনসিংহ গীতিকা ও নৃ-গোষ্ঠীর প্রধান উৎসব (বৈসাবি, ওয়ানগালা, সাংগ্রাই)।"},
        {"id": "p23", "priority": "Medium", "category": "পররাষ্ট্রনীতি ও চুক্তি", "topic": "প্রবাসীদের ভোটাধিকার, শ্রমবাজার ও ডিপ্লোম্যাটিক চ্যালেঞ্জ", "why": "রেমিট্যান্স ও নতুন প্রবাসী নীতি সাম্প্রতিক সরকারি অগ্রাধিকার।", "angle": "সর্বোচ্চ রেমিট্যান্স প্রেরণকারী দেশ, পোস্টাল ব্যালট ভোটাধিকার উদ্যোগ, নতুন শ্রমবাজার (জাপান, কোরিয়া, ইউরোপ)।"},
        {"id": "p24", "priority": "Medium", "category": "সাম্প্রতিক প্রকল্প ও প্রতিষ্ঠান", "topic": "নতুন/পুনর্গঠিত সরকারি প্রতিষ্ঠান ও ডিজিটাল পাবলিক সার্ভিস", "why": "সরকারি সংস্কারের ফলে প্রতিষ্ঠানভিত্তিক প্রশ্ন নতুনভাবে আসছে।", "angle": "BBS (১৯৭৪), বাংলাদেশ ব্যাংক, BIDA, ACC, ICT ও সাইবার সুরক্ষা অধ্যাদেশ, Starlink অনুমোদন/টেলিযোগাযোগ আপডেট।"},
    ]

    summary = {
        "totalExams": len(sorted_slugs),
        "totalMcqs": total_mcqs,
        "totalOutdated": len(outdated_list),
        "examRange": f"{exam_stats[-1]['labelEn']} – {exam_stats[0]['labelEn']}" if exam_stats else "",
        "generatedAt": TODAY,
    }

    ts_content = (
        "// Auto-generated by scripts/build_gk_bcs_prev_bd.py — DO NOT EDIT MANUALLY\n\n"
        f"export const BCS_BD_CORPUS_SUMMARY = {json.dumps(summary, ensure_ascii=False, indent=2)} as const;\n\n"
        f"export const BCS_BD_TOPIC_WEIGHTAGE = {json.dumps(topic_rows, ensure_ascii=False, indent=2)};\n\n"
        f"export const BCS_BD_EXAM_STATS = {json.dumps(exam_stats, ensure_ascii=False, indent=2)};\n\n"
        f"export const BCS_BD_OUTDATED_WATCHLIST = {json.dumps(outdated_list, ensure_ascii=False, indent=2)};\n\n"
        f"export const BCS_BD_YEAR_CONTEXT = {json.dumps(year_context, ensure_ascii=False, indent=2)};\n\n"
        f"export const BCS_BD_NEXT_PREDICTIONS = {json.dumps(predictions, ensure_ascii=False, indent=2)};\n"
    )
    ANALYSIS_TS.write_text(ts_content, encoding="utf-8")

    (SCRATCH_OUT / "gk_bcs_bd_syllabus_block.ts").write_text(
        "\n".join(syllabus_lines) + "\n", encoding="utf-8"
    )

    print(
        f"\nDONE! Generated {len(sorted_slugs)} exam chapters | {total_mcqs} MCQs | "
        f"{len(outdated_list)} outdated->updated items."
    )
    print("\nTop topics:")
    for r in topic_rows:
        print(f"  {r['labelEn']}: {r['count']} ({r['pct']}%)")


if __name__ == "__main__":
    main()
