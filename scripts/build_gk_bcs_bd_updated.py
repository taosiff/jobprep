#!/usr/bin/env python3
"""Assemble all 146 rewritten 2025–26 updated BCS Bangladesh GK MCQs into one chapter JSON."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_PATH = ROOT / "src" / "data" / "chapters" / "gk-bcs-bd-updated-2026.json"
BATCH_DIR = Path(
    r"C:\Users\Momet\.gemini\antigravity\brain\827ad9a6-c9a8-48c3-becc-bca81b8ad48c\scratch\bcs_bd_updated"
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
                "id": f"gk-bcs-bd-upd26-q{i:03d}",
                "question": str(it["question"]).strip(),
                "options": opts,
                "correctIndex": ci,
                "explanation": str(it["explanation"]).strip(),
                "examTaker": "BPSC",
                "difficulty": "High",
                "yearTag": str(it.get("yearTag", "২০২৫–২৬ আপডেট")).strip(),
            }
        )

    # Pick 12 crisp flashcards from across the updated items
    step = max(1, len(mcqs_out) // 12)
    flashcards = []
    for fc_i, q in enumerate(mcqs_out[::step][:12], 1):
        flashcards.append(
            {
                "id": f"gk-bcs-bd-upd26-fc-{fc_i:02d}",
                "front": q["question"],
                "back": f"সঠিক উত্তর (২০২৫–২৬): {q['options'][q['correctIndex']]}",
                "mnemonic": q["yearTag"],
                "tag": "২০২৫–২৬ আপডেট",
            }
        )

    chapter = {
        "id": "gk-bcs-bd-updated-2026",
        "subject": "gk",
        "partId": "gk-bcs-prev-bd",
        "title": "২০২৫–২৬ আপডেটকৃত বিসিএস প্রশ্নব্যাংক (146 MCQs)",
        "subtitle": "১০ম–৫০তম বিসিএসের সকল সময়সাপেক্ষ ও পরিবর্তিত ১৪৬টি প্রশ্নের হালনাগাদ MCQ সংস্করণ (৫টি ৩০-MCQ সেটসহ)",
        "examTakers": ["BPSC"],
        "createdAt": "2027-01-02",
        "sourceNote": "Rewritten with verified 2025–26 updates from all 146 flagged outdated questions in 10th–50th BCS Bangladesh Affairs",
        "notesMarkdown": (
            "## কেন এই ১৪৬টি আপডেটকৃত MCQ সবচেয়ে গুরুত্বপূর্ণ?\n\n"
            "১০ম–৫০তম বিসিএসে আসা সময়সাপেক্ষ প্রশ্নগুলো (পুরোনো অর্থনৈতিক সমীক্ষা, বাজেট, রপ্তানি, দারিদ্র্য, "
            "পঞ্চবার্ষিকী পরিকল্পনা, রেল/সিটি কর্পোরেশন/জেলা সংখ্যা, চা/কৃষি উৎপাদন, সংবিধান সংশোধনী ও রাজনৈতিক প্রেক্ষাপট) "
            "পরীক্ষায় পুনরায় আসে — কিন্তু **পুরোনো উত্তর লিখলে ভুল হবে!**\n\n"
            "> এই অধ্যায়ে সেই **১৪৬টি পুরোনো প্রশ্নকেই ২০২৫–২৬ সালের সঠিক তথ্য ও নতুন অপশনসহ** পুনরায় MCQ আকারে সাজানো হয়েছে। "
            "প্রতিটি ব্যাখ্যায় ব্র্যাকেটে পুরোনো বিসিএসের উত্তরটিও তুলনার জন্য রাখা হয়েছে।"
        ),
        "summaryPoints": [
            "১০ম থেকে ৫০তম বিসিএসের সকল সময়সাপেক্ষ/পরিবর্তিত ১৪৬টি প্রশ্নের হালনাগাদ ২০২৫–২৬ সংস্করণ।",
            "প্রতিটি MCQ-তে বর্তমান তথ্যভিত্তিক ৪টি নতুন অপশন এবং ব্যাখ্যায় পুরোনো বিসিএস উত্তরের তুলনা যুক্ত।",
            "পরীক্ষা দেওয়ার সময় প্রশ্ন ও অপশন প্রতিবার স্বয়ংক্রিয়ভাবে শাফল হবে (মুখস্থ ফাঁদ এড়াতে)।",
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
