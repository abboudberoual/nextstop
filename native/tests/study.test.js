import bank from '../../public/bank.json';
import { math } from '../assets/math.json';
import { answer, counts, GRADE, isOver, newSession, score, SESSION_SIZE } from '../src/study';
import { formulas, pieces } from '../src/tokens';

const NOW = new Date('2026-12-30T12:00:00Z').getTime();
const HOUR = 3600e3;

test('there are questions to study even though the exams are over', () => {
  expect(newSession({}, NOW).cards).toHaveLength(SESSION_SIZE);
  expect(counts({}, NOW)).toEqual({ due: 0, fresh: bank.questions.length });
});

test('a right answer comes back later, and a wrong one after ten minutes', () => {
  const s = newSession({}, NOW);
  const id = s.cards[0].id;
  expect(answer(s, {}, GRADE.GOOD, NOW).progress[id].due).toBe(NOW + 12 * HOUR);
  expect(answer(s, {}, GRADE.AGAIN, NOW).progress[id].due).toBe(NOW + HOUR / 6);
});

test('a missed card returns in the same session, and the retry changes nothing', () => {
  let s = newSession({}, NOW), progress = {};
  const missed = s.cards[0].id;
  ({ session: s, progress } = answer(s, progress, GRADE.AGAIN, NOW));
  const saved = progress[missed];
  expect(s.cards).toHaveLength(SESSION_SIZE + 1);
  expect(s.cards[4].id).toBe(missed);
  while (!isOver(s)) ({ session: s, progress } = answer(s, progress, GRADE.GOOD, NOW));
  expect(progress[missed]).toBe(saved);
  expect(score(s)).toEqual({ right: SESSION_SIZE - 1, total: SESSION_SIZE });
});

test('every formula in the bank has a drawing', () => {
  const missing = bank.questions.flatMap(formulas).filter(tex => !math[tex]);
  expect(missing).toEqual([]);
});

test('fraction bars have a height a phone can draw', () => {
  const bars = Object.values(math).flatMap(m => m.draw).filter(d => d.length === 4);
  expect(bars.length).toBeGreaterThan(0);
  expect(bars.every(([, , width, height]) => width > 0 && height > 0)).toBe(true);
});

test('a comma stays with the formula before it', () => {
  expect(pieces('so $x$, then')).toEqual([[{ word: 'so ' }], [{ tex: 'x' }, { word: ', ' }], [{ word: 'then' }]]);
});
