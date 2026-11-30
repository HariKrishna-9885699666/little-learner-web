import { buildImoExamPaper, IMO_GRADE_3_BANK } from './imoGrade3';

/** ponytail: smoke check — verifies Grade 3 IMO question bank & paper assembly. */
function selfCheck(): void {
  const full = buildImoExamPaper(3, 'fullMock');
  console.assert(full.length === 35, `expected 35 questions in full mock, got ${full.length}`);
  const totalMarks = full.reduce((sum, q) => sum + q.marks, 0);
  console.assert(totalMarks === 40, `expected 40 total marks, got ${totalMarks}`);
  console.assert(
    IMO_GRADE_3_BANK.every((q) => q.options.length === 4 && q.explanation.length > 10),
    'every question has 4 options and an explanation',
  );
  console.log('IMO Grade 3 bank self-check ok');
}

selfCheck();
