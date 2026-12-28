import assert from 'node:assert/strict';
import test from 'node:test';
import { createDefaultQuestionBank } from '../src/data/questionBankSeed.ts';
import {
  draftsToQuestionBankItems,
  parseQuestionBankCsv,
  parseQuestionBankJson,
  parseQuestionBankText,
} from '../src/domain/questionBankParser.ts';

test('bundled question bank seed loads all 4 subjects cleanly', () => {
  const seed = createDefaultQuestionBank();
  assert.equal(seed.length, 552);
  const ids = new Set(seed.map((q) => q.id));
  assert.equal(ids.size, seed.length);

  const count = (subj: string) => seed.filter((q) => q.subjectId === subj).length;
  assert.equal(count('mc'), 170);
  assert.equal(count('pfi'), 185);
  assert.equal(count('progc'), 92);
  assert.equal(count('tamil'), 105);

  for (const subj of ['mc', 'pfi']) {
    for (let u = 1; u <= 5; u += 1) {
      assert.ok(seed.some((q) => q.subjectId === subj && q.unitNumber === u), `${subj} unit ${u}`);
    }
  }
});

test('parseQuestionBankText detects units, 2/8/16 marks, and bilingual Tamil pairs', () => {
  const sample = `
UNIT-IV
PART-A 2 Marks
1. Define pointer. (CO4/L1)
2. நடுகல் என்றால் என்ன?
What is a Nadukal?
PART-B 8 Marks
1. Explain file handling in C.
PART-C 16 Marks
1. Discuss dynamic memory allocation in detail.
`;
  const drafts = parseQuestionBankText(sample, 'progc', 1, 2);
  assert.equal(drafts.length, 4);
  assert.equal(drafts[0].unitNumber, 4);
  assert.equal(drafts[0].marks, 2);
  assert.equal(drafts[0].btLevel, 'CO4/L1');
  assert.ok(drafts[1].question.includes('\nWhat is a Nadukal?'));
  assert.equal(drafts[2].marks, 8);
  assert.equal(drafts[3].marks, 16);

  const items = draftsToQuestionBankItems(drafts);
  assert.equal(items.length, 4);
  assert.ok(items.every((i) => !i.isCompleted && i.id.startsWith('qb_imp_')));
});

test('parseQuestionBankCsv and parseQuestionBankJson parse structured imports', () => {
  const csv = 'unit,marks,question,btLevel\n5,2,"What is a macro?",L1\n5,16,"Explain pointers and structures.",L3';
  const csvDrafts = parseQuestionBankCsv(csv, 'progc', 1, 2);
  assert.equal(csvDrafts.length, 2);
  assert.equal(csvDrafts[0].unitNumber, 5);
  assert.equal(csvDrafts[0].marks, 2);
  assert.equal(csvDrafts[1].marks, 16);

  const json = JSON.stringify({
    questions: [{ unitNumber: 3, marks: 8, question: 'Explain recursion.', btLevel: 'L2' }],
  });
  const jsonDrafts = parseQuestionBankJson(json, 'progc', 1, 2);
  assert.equal(jsonDrafts.length, 1);
  assert.equal(jsonDrafts[0].unitNumber, 3);
  assert.equal(jsonDrafts[0].marks, 8);
});
