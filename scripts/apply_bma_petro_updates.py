#!/usr/bin/env python3
"""
Apply verified 2025–26 factual updates to:
  1. 95 BMA Special GK Note (gk-bma-set-01..78.json) -> keeps all old MCQs intact
     with inline update notes AND emits gk-bma-updated-2026.json
  2. Petrobangla Prev (Eminent) GK (gk-petrobangla-prev.json) -> keeps all 451 old
     MCQs intact with inline update notes AND emits gk-petrobangla-updated-2026.json
Idempotent: strips any previous [বর্তমান আপডেট (২০২৫–২৬)] / [Current Update (2025–26)] marker first.
"""
from __future__ import annotations

import glob
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHAPTERS_DIR = ROOT / "src" / "data" / "chapters"
UPD_DIR = Path(
    r"C:\Users\Momet\.gemini\antigravity\brain\827ad9a6-c9a8-48c3-becc-bca81b8ad48c\scratch\bma_petro_upd"
)

BN_RANGE_RE = re.compile(r"[\u0980-\u09ff]")
STRIP_MARKER_RE = re.compile(
    r"\s*\n*\[(বর্তমান আপডেট \(২০২৫–২৬\)|Current Update \(2025–26\))\]:.*$",
    re.DOTALL,
)


def is_bangla(text: str) -> bool:
    return bool(BN_RANGE_RE.search(text))


def strip_old_marker(exp: str) -> str:
    return STRIP_MARKER_RE.sub("", str(exp or "")).strip()


def load_updates(names: list[str]) -> dict[str, dict]:
    by_id: dict[str, dict] = {}
    for name in names:
        fp = UPD_DIR / name
        if not fp.exists():
            raise FileNotFoundError(f"Missing {fp}")
        arr = json.load(open(fp, encoding="utf-8"))
        print(f"Loaded {name}: {len(arr)} updates")
        for item in arr:
            by_id[item["id"]] = item
    return by_id


def apply_inline_updates(files: list[Path], upd_map: dict[str, dict]) -> tuple[int, list[dict]]:
    applied_count = 0
    ordered_updates: list[dict] = []
    for fp in sorted(files):
        data = json.load(open(fp, encoding="utf-8"))
        changed = False
        for m in data.get("mcqs", []):
            base_exp = strip_old_marker(m.get("explanation", ""))
            if base_exp != m.get("explanation", ""):
                m["explanation"] = base_exp
                changed = True
            upd = upd_map.get(m["id"])
            if upd:
                curr = str(upd["currentUpdate"]).strip()
                tag = "[বর্তমান আপডেট (২০২৫–২৬)]" if is_bangla(m.get("question", "") + curr) else "[Current Update (2025–26)]"
                m["explanation"] = f"{base_exp}\n\n{tag}: {curr}" if base_exp else f"{tag}: {curr}"
                applied_count += 1
                changed = True
                ordered_updates.append({**upd, "_origQ": m["question"], "_sourceFile": fp.name})
        if changed:
            with open(fp, "w", encoding="utf-8") as fh:
                json.dump(data, fh, ensure_ascii=False, indent=2)
    return applied_count, ordered_updates


def build_updated_chapter(
    *,
    chapter_id: str,
    part_id: str,
    title_prefix: str,
    source_note: str,
    id_prefix: str,
    updates: list[dict],
) -> None:
    mcqs_out = []
    rows_md = []
    for idx, u in enumerate(updates, 1):
        rw = u["rewritten"]
        opts = [str(o).strip() for o in rw["options"]]
        ci = int(rw["correctIndex"])
        assert len(opts) == 4 and len(set(opts)) == 4, f"Bad options in {u['id']}: {opts}"
        assert 0 <= ci <= 3, f"Bad correctIndex in {u['id']}: {ci}"
        mcqs_out.append(
            {
                "id": f"{id_prefix}-q{idx:03d}",
                "question": str(rw["question"]).strip(),
                "options": opts,
                "correctIndex": ci,
                "explanation": str(rw["explanation"]).strip(),
                "examTaker": "GENERAL",
                "difficulty": "High",
                "yearTag": "2025–26 Update",
            }
        )
        old_a = str(u.get("oldAns", "")).replace("|", "/")
        new_a = opts[ci].replace("|", "/")
        q_short = str(rw["question"]).replace("|", "/")
        if len(q_short) > 90:
            q_short = q_short[:87] + "..."
        rows_md.append(f"| {idx} | {q_short} | {old_a} | **{new_a}** |")

    step = max(1, len(mcqs_out) // 12)
    flashcards = [
        {
            "id": f"{id_prefix}-fc-{fc_i:02d}",
            "front": q["question"],
            "back": f"Updated Answer (2025–26): {q['options'][q['correctIndex']]}",
            "mnemonic": source_note,
            "tag": "2025–26 Update",
        }
        for fc_i, q in enumerate(mcqs_out[::step][:12], 1)
    ]

    table_md = (
        f"## Old Answer vs. Updated Fact (2025–26) — {len(mcqs_out)} Items\n\n"
        "| # | Updated Question | Old Answer | Updated Answer (2025–26) |\n"
        "|---|---|---|---|\n"
        + "\n".join(rows_md)
    )

    chapter = {
        "id": chapter_id,
        "subject": "gk",
        "partId": part_id,
        "title": f"{title_prefix} ({len(mcqs_out)} Updated MCQs)",
        "subtitle": f"All {len(mcqs_out)} outdated/time-sensitive MCQs rewritten with verified 2025–26 facts & answers — original MCQs kept intact with inline update notes",
        "examTakers": ["GENERAL"],
        "createdAt": "2027-01-02",
        "sourceNote": source_note,
        "notesMarkdown": table_md,
        "summaryPoints": [
            f"Contains {len(mcqs_out)} genuinely outdated/changed MCQs updated with verified 2025–26 answers.",
            "Every original question remains untouched in its original set/chapter with an inline 2025–26 update note in its explanation.",
            "All questions & options automatically shuffle on every exam and retake.",
        ],
        "flashcards": flashcards,
        "written": [],
        "mcqs": mcqs_out,
    }
    out_path = CHAPTERS_DIR / f"{chapter_id}.json"
    with open(out_path, "w", encoding="utf-8") as fh:
        json.dump(chapter, fh, ensure_ascii=False, indent=2)
    print(f"Wrote {out_path.name}: {len(mcqs_out)} MCQs | {len(flashcards)} flashcards")


def main() -> None:
    bma_upds = load_updates([
        "updates_bma_b1.json",
        "updates_bma_b2.json",
        "updates_bma_b3.json",
        "updates_bma_b4.json",
    ])
    bma_files = [Path(f) for f in sorted(glob.glob(str(CHAPTERS_DIR / "gk-bma-set-*.json")))]
    bma_applied, bma_ordered = apply_inline_updates(bma_files, bma_upds)
    print(f"BMA inline updates applied: {bma_applied} / {len(bma_upds)}")
    build_updated_chapter(
        chapter_id="gk-bma-updated-2026",
        part_id="bma-gk",
        title_prefix="95 BMA Special GK — 2025–26 Updated MCQs",
        source_note="95 BMA Special GK Note — Updated 2025–26 Edition",
        id_prefix="gk-bma-upd26",
        updates=bma_ordered,
    )

    petro_upds = load_updates([
        "updates_petro_b1.json",
        "updates_petro_b2.json",
    ])
    petro_files = [CHAPTERS_DIR / "gk-petrobangla-prev.json"]
    petro_applied, petro_ordered = apply_inline_updates(petro_files, petro_upds)
    print(f"Petrobangla inline updates applied: {petro_applied} / {len(petro_upds)}")
    build_updated_chapter(
        chapter_id="gk-petrobangla-updated-2026",
        part_id="petrobangla-prev",
        title_prefix="Petrobangla Prev GK — 2025–26 Updated MCQs",
        source_note="Petrobangla Prev (Eminent) GK — Updated 2025–26 Edition",
        id_prefix="gk-petro-upd26",
        updates=petro_ordered,
    )


if __name__ == "__main__":
    main()
