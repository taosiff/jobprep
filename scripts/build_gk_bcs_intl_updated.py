#!/usr/bin/env python3
"""Assemble rewritten 2025–26 updated International BCS GK MCQs into one chapter JSON."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_PATH = ROOT / "src" / "data" / "chapters" / "gk-bcs-intl-updated-2026.json"
BATCH_DIR = Path(
    r"C:\Users\Momet\.gemini\antigravity\brain\827ad9a6-c9a8-48c3-becc-bca81b8ad48c\scratch\bcs_intl_updated"
)


def main() -> None:
    items = []
    for idx in (1, 2, 3):
        fp = BATCH_DIR / f"rewritten_{idx}.json"
        if not fp.exists():
            raise FileNotFoundError(f"Missing {fp}")
        chunk = json.load(open(fp, encoding="utf-8"))
        print(f"Loaded {fp.name}: {len(chunk)} MCQs")
        items.extend(chunk)

    mcqs_out = []
    for i, it in enumerate(items, 1):
        opts = [str(o).strip() for o in it["options"]]
        ci = int(it["correctIndex"])
        assert len(opts) == 4 and len(set(opts)) == 4, f"Bad options at {i}: {opts}"
        assert 0 <= ci <= 3, f"Bad correctIndex at {i}: {ci}"
        mcqs_out.append(
            {
                "id": f"gk-bcs-intl-upd26-q{i:03d}",
                "question": str(it["question"]).strip(),
                "options": opts,
                "correctIndex": ci,
                "explanation": str(it["explanation"]).strip(),
                "examTaker": "BPSC",
                "difficulty": "High",
                "yearTag": str(it.get("yearTag", "২০২৫–২৬ আপডেট")).strip(),
            }
        )

    step = max(1, len(mcqs_out) // 12)
    flashcards = [
        {
            "id": f"gk-bcs-intl-upd26-fc-{fc_i:02d}",
            "front": q["question"],
            "back": f"সঠিক উত্তর (২০২৫–২৬): {q['options'][q['correctIndex']]}",
            "mnemonic": q["yearTag"],
            "tag": "২০২৫–২৬ আপডেট",
        }
        for fc_i, q in enumerate(mcqs_out[::step][:12], 1)
    ]

    chapter = {
        "id": "gk-bcs-intl-updated-2026",
        "subject": "gk",
        "partId": "gk-bcs-prev-intl",
        "title": f"২০২৫–২৬ আপডেটকৃত আন্তর্জাতিক বিসিএস প্রশ্নব্যাংক ({len(mcqs_out)} MCQs)",
        "subtitle": f"১০ম–৫০তম বিসিএসের সকল সময়সাপেক্ষ ও পরিবর্তিত {len(mcqs_out)}টি আন্তর্জাতিক প্রশ্নের হালনাগাদ MCQ সংস্করণ",
        "examTakers": ["BPSC"],
        "createdAt": "2027-01-02",
        "sourceNote": "Rewritten with verified 2025–26 updates from all flagged outdated International Affairs BCS questions",
        "notesMarkdown": (
            "## কেন এই আপডেটকৃত আন্তর্জাতিক MCQ সেটটি অত্যন্ত জরুরি?\n\n"
            "পুরোনো বিসিএসে আসা সদস্যসংখ্যা (UN/NATO/BRICS/EU/ASEAN), রাষ্ট্র ও সংস্থা প্রধান, COP সম্মেলন, "
            "অলিম্পিক/বিশ্বকাপ, নোবেল ও পরিবর্তিত দেশ/রাজধানীর নাম **পরীক্ষায় পুরোনো উত্তর লিখলে ভুল হবে!**\n\n"
            "> এই অধ্যায়ে প্রতিটি সময়সাপেক্ষ প্রশ্নকে **২০২৫–২৬ সালের সঠিক তথ্য ও নতুন অপশনসহ** সাজানো হয়েছে।"
        ),
        "summaryPoints": [
            f"১০ম–৫০তম বিসিএসের সকল সময়সাপেক্ষ/পরিবর্তিত {len(mcqs_out)}টি আন্তর্জাতিক প্রশ্নের হালনাগাদ সংস্করণ।",
            "প্রতিটি ব্যাখ্যায় ২০২৫–২৬ সঠিক তথ্যের পাশাপাশি পুরোনো বিসিএস উত্তরের তুলনা যুক্ত।",
            "পরীক্ষা ও রিটেকে প্রশ্ন এবং অপশন প্রতিবার স্বয়ংক্রিয়ভাবে শাফল হবে।",
        ],
        "flashcards": flashcards,
        "written": [],
        "mcqs": mcqs_out,
    }

    with open(OUT_PATH, "w", encoding="utf-8") as fh:
        json.dump(chapter, fh, ensure_ascii=False, indent=2)
    print(f"Wrote {OUT_PATH}: {len(mcqs_out)} MCQs | {len(flashcards)} flashcards")


if __name__ == "__main__":
    main()
