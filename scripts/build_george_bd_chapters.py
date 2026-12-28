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
            "createdAt": "2026-12-28",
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
