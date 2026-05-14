/**
 * Fisher-Yates shuffle
 */
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Split 360 shuffled questions into 9 variants of 40 each.
 * Each page refresh gives a new random split.
 */
export function buildVariants(questions) {
  const shuffled = shuffle(questions);
  return Array.from({ length: 9 }, (_, i) =>
    shuffled.slice(i * 40, i * 40 + 40)
  );
}

/**
 * Score a completed variant.
 * @returns {{ correct, total, percent, points }}
 */
export function score(variantQuestions, answers) {
  let correct = 0;
  variantQuestions.forEach((q, i) => {
    if (answers[i] === q.answer) correct++;
  });
  const total = variantQuestions.length;
  const percent = Math.round((correct / total) * 100);
  const points = correct * 2.5; // 40 questions × 2.5 = 100 points max
  return { correct, total, percent, points };
}

/**
 * Grade table (standard AITU letter grading).
 */
export function grade(points) {
  if (points >= 95) return { letter: 'A',  gpa: '4.0',  label: 'Отлично' };
  if (points >= 90) return { letter: 'A-', gpa: '3.67', label: 'Отлично' };
  if (points >= 85) return { letter: 'B+', gpa: '3.33', label: 'Хорошо' };
  if (points >= 80) return { letter: 'B',  gpa: '3.0',  label: 'Хорошо' };
  if (points >= 75) return { letter: 'B-', gpa: '2.67', label: 'Хорошо' };
  if (points >= 70) return { letter: 'C+', gpa: '2.33', label: 'Удовл.' };
  if (points >= 65) return { letter: 'C',  gpa: '2.0',  label: 'Удовл.' };
  if (points >= 60) return { letter: 'C-', gpa: '1.67', label: 'Удовл.' };
  if (points >= 55) return { letter: 'D+', gpa: '1.33', label: 'Удовл.' };
  if (points >= 50) return { letter: 'D',  gpa: '1.0',  label: 'Удовл.' };
  if (points >= 25) return { letter: 'F+', gpa: '0.5',  label: 'Не зачёт' };
  return               { letter: 'F',  gpa: '0',    label: 'Не зачёт' };
}

/**
 * Format seconds -> MM:SS
 */
export function fmtTime(sec) {
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}
