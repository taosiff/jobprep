"""
Assemble verified Wave raw JSON files from scratch/george_bd_raw/ into clean
src/data/chapters/gk-george-bd-*.json files matching the app schema.
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = Path(
    r"C:\Users\Momet\.gemini\antigravity\brain\827ad9a6-c9a8-48c3-becc-bca81b8ad48c\scratch\george_bd_raw"
)
OUT_DIR = ROOT / "src" / "data" / "chapters"

VALID_TAKERS = {"BPSC", "IBA", "BIBM", "BUET", "GENERAL"}

WAVE_SPECS = [
    {
        "id": "gk-george-bd-01-ancient-medieval",
        "title": "০১. বাংলার প্রাচীন ও মধ্যযুগ (পৃ. ১–৪৬)",
        "subtitle": "George's MP3 Bangladesh (Old) — প্রাচীন জনপদ, পাল, সেন, সুলতানি, মুঘল ও নবাবী আমল",
        "raw_files": ["ch01_a.json", "ch01_b.json"],
        "topic": "বাংলার প্রাচীন ও মধ্যযুগ",
    },
    {
        "id": "gk-george-bd-02-british-partition",
        "title": "০২. ইউরোপীয় আগমন, ইংরেজ শাসন ও ভারত বিভাগ (পৃ. ৪৭–৭৬)",
        "subtitle": "George's MP3 Bangladesh (Old) — ইউরোপীয় বণিক, ব্রিটিশ শাসন, সংস্কার আন্দোলন, লাহোর প্রস্তাব ও ১৯৪৩ দুর্ভিক্ষ",
        "raw_files": ["ch02.json"],
        "topic": "ইউরোপীয় আগমন ও ইংরেজ শাসন",
    },
    {
        "id": "gk-george-bd-03-pakistan-language",
        "title": "০৩. পাকিস্তান আমল, ভাষা আন্দোলন, ৬ দফা ও গণঅভ্যুত্থান (পৃ. ৭৭–৯৬)",
        "subtitle": "George's MP3 Bangladesh (Old) — আওয়ামী লীগ, ভাষা আন্দোলন, যুক্তফ্রন্ট, ৬ দফা, আগরতলা ও ৬৯-এর গণঅভ্যুত্থান",
        "raw_files": ["ch03.json"],
        "topic": "পাকিস্তান আমল ও ভাষা আন্দোলন",
    },
    {
        "id": "gk-george-bd-04-liberation-war",
        "title": "০৪. মহান মুক্তিযুদ্ধ, স্বাধীন বাংলা ও যুদ্ধোত্তর বাংলাদেশ (পৃ. ৯৭–১৪৪)",
        "subtitle": "George's MP3 Bangladesh (Old) — ৭ মার্চ, অপারেশন সার্চলাইট, মুজিবনগর, বীরশ্রেষ্ঠ, বিজয়, স্বীকৃতি ও জাতিসংঘ",
        "raw_files": ["ch04_a.json", "ch04_b.json"],
        "topic": "মহান মুক্তিযুদ্ধ ও স্বাধীন বাংলাদেশ",
    },
    {
        "id": "gk-george-bd-05-constitution",
        "title": "০৫. বাংলাদেশের সংবিধান ও সংবিধান সংশোধনী (পৃ. ১৪৫–১৯৮)",
        "subtitle": "George's MP3 Bangladesh (Old) — সংবিধান রচনা, অনুচ্ছেদ, মৌলিক অধিকার, সংশোধনী ও আন্তর্জাতিক চুক্তি",
        "raw_files": ["ch05_a.json", "ch05_b.json"],
        "topic": "বাংলাদেশের সংবিধান ও সংশোধনী",
    },
    {
        "id": "gk-george-bd-06-national-affairs",
        "title": "০৬. বাংলাদেশের জাতীয় বিষয়াবলি, দিবস ও পদক-পুরস্কার (পৃ. ১৯৯–২১৭)",
        "subtitle": "George's MP3 Bangladesh (Old) — জাতীয় প্রতীক, সংগীত, পতাকা, দিবস ও জাতীয় পদক-পুরস্কার",
        "raw_files": ["ch06.json"],
        "topic": "জাতীয় বিষয়াবলি, দিবস ও পুরস্কার",
    },
    {
        "id": "gk-george-bd-07-govt-admin-judiciary",
        "title": "০৭. সরকার ব্যবস্থা, প্রশাসন, স্থানীয় সরকার ও বিচার বিভাগ (পৃ. ২১৮–২৪৭)",
        "subtitle": "George's MP3 Bangladesh (Old) — আইন, নির্বাহী ও বিচার বিভাগ, প্রশাসন, স্থানীয় সরকার ও পৃথকীকরণ",
        "raw_files": ["ch07.json"],
        "topic": "সরকার ব্যবস্থা, প্রশাসন ও বিচার বিভাগ",
    },
    {
        "id": "gk-george-bd-08-ethnic-cht",
        "title": "০৮. উপজাতি, ক্ষুদ্র নৃ-গোষ্ঠী ও পার্বত্য চট্টগ্রাম শান্তি চুক্তি (পৃ. ২৪৮–২৫৮)",
        "subtitle": "George's MP3 Bangladesh (Old) — ক্ষুদ্র নৃ-গোষ্ঠী, সাংস্কৃতিক প্রতিষ্ঠান ও শান্তি চুক্তি",
        "raw_files": ["ch08.json"],
        "topic": "উপজাতি ও পার্বত্য চট্টগ্রাম শান্তি চুক্তি",
    },
    {
        "id": "gk-george-bd-09-famous-social",
        "title": "০৯. বিখ্যাত ব্যক্তি, বাংলাদেশের প্রথম ও সামাজিক সমস্যা (পৃ. ২৫৯–৩১২)",
        "subtitle": "George's MP3 Bangladesh (Old) — সমাজ সংস্কারক, নেতা, নোবেল, বিজ্ঞানী, শিল্পী, প্রথম ও নাগরিক অধিকার",
        "raw_files": ["ch09_a.json", "ch09_b.json"],
        "topic": "বিখ্যাত ব্যক্তি, প্রথম ও সামাজিক সমস্যা",
        "createdAt": "2026-12-28",
    },
    {
        "id": "gk-george-bd-10-geography-rivers",
        "title": "১০. ভৌগোলিক অবস্থান, সীমানা, জলবায়ু, ভূ-প্রকৃতি ও নদ-নদী (পৃ. ৩১৩–৩৬৯)",
        "subtitle": "George's MP3 Bangladesh (Old) — অবস্থান, সীমানা, জলবায়ু, ভূ-প্রকৃতি, নদ-নদী, হাওর, দ্বীপ ও জলপ্রপাত",
        "raw_files": ["ch10_a.json", "ch10_b.json"],
        "topic": "ভৌগোলিক অবস্থান, জলবায়ু ও নদ-নদী",
        "createdAt": "2026-12-29",
    },
    {
        "id": "gk-george-bd-11-heritage-culture",
        "title": "১১. ঐতিহাসিক স্থান, নিদর্শন, স্মৃতিসৌধ ও বাঙালির সংস্কৃতি (পৃ. ৩৭০–৪১৯)",
        "subtitle": "George's MP3 Bangladesh (Old) — ঐতিহাসিক স্থান, প্রত্নতাত্ত্বিক নিদর্শন, স্মৃতিসৌধ, সংস্কৃতি, উৎসব ও স্থাপত্য",
        "raw_files": ["ch11_a.json", "ch11_b.json"],
        "topic": "ঐতিহাসিক স্থান, নিদর্শন ও সংস্কৃতি",
        "createdAt": "2026-12-29",
    },
    {
        "id": "gk-george-bd-12-resources-industry",
        "title": "১২. বাংলাদেশের সম্পদ — কৃষি, খনিজ, বনজ, প্রাণি, জলজ, শক্তি ও শিল্প (পৃ. ৪২০–৪৭৯)",
        "subtitle": "George's MP3 Bangladesh (Old) — কৃষি, বনজ, প্রাণিসম্পদ, খনিজ, জলজ, শক্তি ও শিল্পসম্পদ",
        "raw_files": ["ch12_a.json", "ch12_b.json"],
        "topic": "বাংলাদেশের সম্পদ ও শিল্প",
        "createdAt": "2026-12-29",
    },
    {
        "id": "gk-george-bd-13-transport-comm",
        "title": "১৩. পরিবহন ও যোগাযোগ — বিমান, রেল, সড়ক, সেতু, বন্দর ও ডাক (পৃ. ৪৮০–৫০৫)",
        "subtitle": "George's MP3 Bangladesh (Old) — বিমান, রেল, সড়ক, সেতু, সমুদ্র ও নৌবন্দর এবং ডাক-টেলিযোগাযোগ",
        "raw_files": ["ch13.json"],
        "topic": "পরিবহন ও যোগাযোগ ব্যবস্থা",
        "createdAt": "2026-12-29",
    },
    {
        "id": "gk-george-bd-14-education-health-sports-media",
        "title": "১৪. শিক্ষাব্যবস্থা, স্বাস্থ্যসেবা, খেলাধুলা ও গণমাধ্যম (পৃ. ৫০৬–৫৬৭)",
        "subtitle": "George's MP3 Bangladesh (Old) — শিক্ষা কমিশন, বিশ্ববিদ্যালয়, স্বাস্থ্যসেবা, ক্রীড়া ও গণমাধ্যম",
        "raw_files": ["ch14_a.json", "ch14_b.json"],
        "topic": "শিক্ষা, স্বাস্থ্য, খেলাধুলা ও গণমাধ্যম",
        "createdAt": "2026-12-29",
    },
    {
        "id": "gk-george-bd-15-defense-forces",
        "title": "১৫. প্রতিরক্ষা ও সশস্ত্র বাহিনী — সেনা, নৌ, বিমান, BGB, পুলিশ ও RAB (পৃ. ৫৬৮–৫৭৫)",
        "subtitle": "George's MP3 Bangladesh (Old) — সশস্ত্র বাহিনী, সেনা, নৌ, বিমান, BGB, পুলিশ, আনসার ও RAB",
        "raw_files": ["ch15.json"],
        "topic": "প্রতিরক্ষা ও সশস্ত্র বাহিনী",
        "createdAt": "2026-12-29",
    },
    {
        "id": "gk-george-bd-16-economy-banking",
        "title": "১৬. অর্থনীতি, ব্যাংক, বীমা, মুদ্রা, পুঁজিবাজার ও পরিকল্পনা (পৃ. ৫৭৬–৬৪৬)",
        "subtitle": "George's MP3 Bangladesh (Old) — অর্থনীতি, বাজেট, মুদ্রা, ব্যাংক, বীমা, পুঁজিবাজার ও উন্নয়ন পরিকল্পনা",
        "raw_files": ["ch16_a.json", "ch16_b.json"],
        "topic": "অর্থনীতি, ব্যাংক, মুদ্রা ও পরিকল্পনা",
        "createdAt": "2026-12-29",
    },
    {
        "id": "gk-george-bd-17-environment-human-dev",
        "title": "১৭. পরিবেশ দূষণ ও মানব উন্নয়ন — দারিদ্র্য বিমোচন, BARD, RDA ও এনজিও (পৃ. ৬৪৭–৬৫২, ৭০৫–৭১২)",
        "subtitle": "George's MP3 Bangladesh (Old) — পরিবেশ দূষণ, দারিদ্র্য বিমোচন, BARD, RDA, SDF ও এনজিও",
        "raw_files": ["ch17.json"],
        "topic": "পরিবেশ দূষণ ও মানব উন্নয়ন",
        "createdAt": "2026-12-29",
    },
    {
        "id": "gk-george-bd-18-bcs-preliminary",
        "title": "১৮. বিসিএস প্রিলিমিনারি প্রশ্নোত্তর — বাংলাদেশ বিষয়াবলি (পৃ. ৬৫৩–৭০৪)",
        "subtitle": "George's MP3 Bangladesh (Old) — বিগত বিসিএস প্রিলিমিনারি বাংলাদেশ বিষয়াবলি প্রশ্নোত্তর",
        "raw_files": ["ch18_a.json", "ch18_b.json"],
        "topic": "বিসিএস প্রিলিমিনারি বাংলাদেশ বিষয়াবলি",
        "createdAt": "2026-12-29",
    },
]


def norm_q(s: str) -> str:
    return re.sub(r"[\s।?!.,:;\"'‘’“”()\-—]+", "", s.strip().lower())


def clean_item(raw: dict[str, Any], cid: str, qnum: int, topic: str) -> dict[str, Any] | None:
    q = str(raw.get("question", "")).strip()
    opts = raw.get("options", [])
    ci = raw.get("correctIndex")
    exp = str(raw.get("explanation", "")).strip()
    year_tag = str(raw.get("yearTag", "")).strip()
    taker = str(raw.get("examTaker", "GENERAL")).strip().upper()
    if taker not in VALID_TAKERS:
        if "বিসিএস" in year_tag or "bcs" in year_tag.lower():
            taker = "BPSC"
        elif "ব্যাংক" in year_tag or "bank" in year_tag.lower():
            taker = "BIBM"
        else:
            taker = "GENERAL"

    if not q or not isinstance(opts, list):
        return None
    opts = [str(o).strip() for o in opts if str(o).strip()]
    if len(opts) != 4:
        return None
    if len(set(opts)) < 4:
        return None
    if not isinstance(ci, int) or ci < 0 or ci > 3:
        return None
    if not exp:
        exp = f"সঠিক উত্তর: {opts[ci]}।"

    item: dict[str, Any] = {
        "id": f"{cid}-q{qnum}",
        "question": q,
        "options": opts,
        "correctIndex": ci,
        "explanation": exp,
        "examTaker": taker,
        "difficulty": "Standard",
    }
    if year_tag:
        item["yearTag"] = year_tag
    return item


def build_wave() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    grand_total = 0
    for spec in WAVE_SPECS:
        cid = spec["id"]
        out_path = OUT_DIR / f"{cid}.json"
        if cid.startswith(tuple(f"gk-george-bd-{i:02d}-" for i in range(1, 10))) and out_path.exists():
            print(f"  ✓ Keeping existing {out_path.name}")
            continue
        present = [RAW_DIR / fn for fn in spec["raw_files"] if (RAW_DIR / fn).exists()]
        if not present:
            print(f"  ⏭️  Skipping {cid} (no raw JSON files found yet)")
            continue

        raw_items: list[dict[str, Any]] = []
        for p in present:
            data = json.loads(p.read_text(encoding="utf-8"))
            if isinstance(data, list):
                raw_items.extend(data)
            else:
                print(f"  ⚠️  {p.name} is not a JSON list")

        seen = set()
        mcqs = []
        skipped = 0
        dups = 0
        for r in raw_items:
            if not isinstance(r, dict):
                skipped += 1
                continue
            q_norm = norm_q(str(r.get("question", "")))
            if not q_norm:
                skipped += 1
                continue
            if q_norm in seen:
                dups += 1
                continue
            cleaned = clean_item(r, cid, len(mcqs) + 1, spec["topic"])
            if not cleaned:
                skipped += 1
                continue
            seen.add(q_norm)
            mcqs.append(cleaned)

        if not mcqs:
            print(f"  ⚠️  {cid}: 0 valid MCQs after cleaning!")
            continue

        # Build concise high-yield flashcards from top distinct MCQs (up to 12)
        flashcards = []
        step = max(1, len(mcqs) // 12)
        for idx, m in enumerate(mcqs[::step][:12]):
            flashcards.append(
                {
                    "id": f"{cid}-fc-{idx+1:02d}",
                    "front": m["question"],
                    "back": m["options"][m["correctIndex"]],
                    "mnemonic": m["explanation"][:140],
                    "tag": spec["topic"],
                }
            )

        summary_points = [
            f"মোট যাচাইকৃত MCQ: {len(mcqs)}টি (৩০-MCQ সেটসহ)।",
            "উৎস: George's MP3 সাধারণ জ্ঞান (১ম খণ্ড — বাংলাদেশ, পুরাতন সংস্করণ)।",
        ] + [
            f"{m['question']} → {m['options'][m['correctIndex']]}"
            for m in mcqs[:8]
        ]

        chapter = {
            "id": cid,
            "subject": "gk",
            "partId": "george-gk-old-bd",
            "title": spec["title"],
            "subtitle": f"{spec['subtitle']} ({len(mcqs)} MCQs)",
            "examTakers": ["BPSC", "BIBM", "IBA", "BUET", "GENERAL"],
            "createdAt": spec.get("createdAt", "2026-12-29"),
            "sourceNote": "George's MP3 সাধারণ জ্ঞান ১ম খণ্ড — বাংলাদেশ (George GK.pdf)",
            "notesMarkdown": (
                f"## {spec['title']}\n\n"
                f"- **মোট যাচাইকৃত MCQ:** {len(mcqs)}টি\n"
                f"- **উৎস:** George's MP3 সাধারণ জ্ঞান (বাংলাদেশ — পুরাতন সংস্করণ)\n\n"
                "**No-MCQ** বাটনে ক্লিক করে ব্যাখ্যাসহ সব প্রশ্ন একসাথে পড়তে পারেন, অথবা নিচের **৩০-MCQ সেট** বা **MCQ** বাটনে পরীক্ষা দিন।"
            ),
            "summaryPoints": summary_points,
            "quickFormulasOrRules": [],
            "flashcards": flashcards,
            "mcqs": mcqs,
            "written": [],
        }

        out_path = OUT_DIR / f"{cid}.json"
        out_path.write_text(json.dumps(chapter, ensure_ascii=False, indent=2), encoding="utf-8")
        print(
            f"  ✅ {out_path.name:<48} {len(mcqs):4d} MCQs | {len(flashcards):2d} cards | "
            f"dups={dups} | skipped={skipped}"
        )
        grand_total += len(mcqs)

    print(f"\nWave total assembled: {grand_total} verified MCQs.")


if __name__ == "__main__":
    build_wave()
