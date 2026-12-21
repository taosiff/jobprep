# Grade-9 Nexus BD — 9th-Grade Govt & Bank CSE Job Preparation Platform

Built for **Bangladesh 9th-Grade Competitive Recruitment** (**Bangladesh Bank Assistant Programmer / AD**, **Petrobangla & Subsidiaries AE/AM**, **NSI Assistant Director**, **Power Sector PGCB/DESCO/DPDC/BPDB AE CSE**, and **BPSC 9th-Grade Non-Cadre**) across **BUET**, **IBA (DU)**, **BIBM**, and **BPSC** exam patterns.

## Key Capabilities

1. **4+1 Core Subject Pillars**:
   - **CSE (Technical)**: DBMS & SQL, Networking & VLSM Subnetting, OS Deadlock, C/C++ Pointers, DSA, Cryptography
   - **General Knowledge (GK)**: 1971 Liberation War Sectors, BD Constitution Articles, Bangladesh Bank & Petrobangla Energy Facts
   - **English**: DU IBA High-Trap Grammar (Subjunctive, Dangling Modifiers), Vocabulary & Editorial Translation
   - **Bangla (`বাংলা`)**: Pramit Banan, Shomash, Language Movement & Liberation War Literature, Bangla Focus Writing
   - **Math & Analytical**: IBA/BIBM Work-Rate, Repeated Mixture Replacement, Probability & Written Step-by-Step Math
2. **>10-Day Spaced Revision Reminder System**:
   - Automatically tracks `learnedAt` and `lastPracticedAt` per chapter.
   - Whenever **more than 10 days** elapse without practice, triggers an **Overdue Alert Banner**, **1-Click Overdue Revision Exam**, **Browser Notifications**, and downloadable **`.ics` Calendar Reminders**.
3. **Dual Exam Engines (MCQ + Written) & Active-Recall Flashcards**:
   - **MCQ Simulator**: Configurable negative marking (`0.00` BUET, `-0.25` BB/IBA/BIBM, `-0.50` BPSC/NSI), countdown timer, Mistake Vault auto-capture, and memory hooks.
   - **Written Exam Lab**: Monospace code/SQL box & descriptive focus-writing pad with Examiner Model Scripts and step-by-step interactive marking rubrics.
4. **Zero-Config GitOps CI/CD Integration**:
   - Drop any new chapter JSON into `src/data/chapters/<slug>.json` (or send a photo of your textbook/notes in chat to have it generated and integrated automatically).
   - Vite auto-discovers every chapter via `import.meta.glob`, and `.github/workflows/ci-cd.yml` runs `npm run validate:content`, `npm test`, `npm run build`, and deploys to GitHub Pages.

## Commands

```bash
npm install
npm run dev               # Start local dev server
npm run validate:content  # Validate all chapter MCQ & Written JSON schemas
npm test                  # Run Vitest unit suite
npm run build             # Validate + Typecheck + Production bundle
```
