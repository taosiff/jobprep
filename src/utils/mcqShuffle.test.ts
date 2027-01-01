import { describe, expect, it } from 'vitest';
import { buildShuffledExam, computeOptionOrder } from './mcqShuffle';

describe('mcqShuffle', () => {
  it('preserves original order when options reference letters like Both A and B', () => {
    const order = computeOptionOrder(['TCP', 'UDP', 'Both A and B', 'HTTP']);
    expect(order).toEqual([0, 1, 2, 3]);

    const banglaOrder = computeOptionOrder(['রবীন্দ্রনাথ', 'নজরুল', 'ক ও খ', 'শরৎচন্দ্র']);
    expect(banglaOrder).toEqual([0, 1, 2, 3]);
  });

  it('pins "None of these", "All of the above", and "কোনটিই নয়" at the last index', () => {
    for (let i = 0; i < 20; i++) {
      expect(computeOptionOrder(['10', '20', '30', 'None of these'])[3]).toBe(3);
      expect(computeOptionOrder(['Apple', 'Banana', 'Cherry', 'All of the above'])[3]).toBe(3);
      expect(computeOptionOrder(['সত্য', 'মিথ্যা', 'অজানা', 'কোনটিই নয়'])[3]).toBe(3);
    }
  });

  it('shuffles questions and options while preserving all unique IDs and indices', () => {
    const sample = Array.from({ length: 12 }, (_, i) => ({
      id: `q-${i}`,
      options: [`optA-${i}`, `optB-${i}`, `optC-${i}`, `optD-${i}`],
    }));

    const res = buildShuffledExam(sample);
    expect(res.orderedQuestions.map((q) => q.id).sort()).toEqual(sample.map((q) => q.id).sort());

    for (const q of sample) {
      expect([...res.optionOrderByQId[q.id]].sort()).toEqual([0, 1, 2, 3]);
    }

    // Over multiple shuffles, at least one order should differ from original
    const sawDifferentQuestionOrder = Array.from({ length: 10 }, () =>
      buildShuffledExam(sample).orderedQuestions.map((q) => q.id).join(',')
    ).some((sig) => sig !== sample.map((q) => q.id).join(','));
    expect(sawDifferentQuestionOrder).toBe(true);
  });
});
