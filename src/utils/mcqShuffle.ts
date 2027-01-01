/**
 * Smart MCQ question & option shuffler.
 * - Shuffles question order on every attempt/retake.
 * - Shuffles option order while protecting letter-referencing answers ("Both (a) and (b)")
 *   and keeping anchor options ("All of the above", "None of these", "কোনটিই নয়") pinned last.
 */

export function shuffleArray<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const LETTER_REF_RE =
  /(\bboth\s+\(?[a-d]\)?\s+(&|and)\s+\(?[a-d]\)?|\([a-d]\)\s+(&|and)\s+\([a-d]\)|\b[a-d]\s*&\s*[a-d]\b|ক\s*(ও|এবং)\s*খ|খ\s*(ও|এবং)\s*গ|ক\s*(ও|এবং)\s*গ|উভয়ই|উভয়েই)/i;

const ANCHOR_LAST_RE =
  /^(all of the above|all of these|none of the above|none of these|both of the above|both of these|neither of the above|neither of these|উপরের সবগুলো|উপরোক্ত সবগুলো|সবগুলোই?|কোনটিই নয়|কোনোটিই নয়|কোনটিই না|কোনোটিই না|উপরের কোনটিই নয়|উপরের কোনোটিই নয়)\.?$/i;

export function computeOptionOrder(options: readonly string[]): number[] {
  const n = options.length;
  const indices = Array.from({ length: n }, (_, i) => i);
  if (n <= 1) return indices;

  // Preserve original order if any option references option letters or "both (a) and (b)"
  if (options.some((opt) => LETTER_REF_RE.test(opt.trim()))) {
    return indices;
  }

  // Keep anchor options ("All of the above", "None of these", "কোনটিই নয়") pinned at the end
  const pinned: number[] = [];
  const movable: number[] = [];
  for (let i = 0; i < n; i++) {
    const clean = options[i].trim();
    if (ANCHOR_LAST_RE.test(clean)) pinned.push(i);
    else movable.push(i);
  }

  if (pinned.length === n) return indices;
  return [...shuffleArray(movable), ...pinned];
}

export interface ShuffledExam<T> {
  orderedQuestions: T[];
  optionOrderByQId: Record<string, number[]>;
}

export function buildShuffledExam<T extends { id: string; options: readonly string[] }>(
  questions: readonly T[]
): ShuffledExam<T> {
  const orderedQuestions = shuffleArray(questions);
  const optionOrderByQId: Record<string, number[]> = {};
  for (const q of orderedQuestions) {
    optionOrderByQId[q.id] = computeOptionOrder(q.options);
  }
  return { orderedQuestions, optionOrderByQId };
}
