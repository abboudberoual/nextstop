// The rules of a session, with no screens and no storage. Which question comes next and when it
// comes back is decided by ../../src/srs.js, the same file the other app uses.
import bank from '../../public/bank.json';
import { buildSession, dueCount, GRADE, review, shuffleChoices } from '../../src/srs.js';

export { GRADE };
export const SESSION_SIZE = 10;
const DAY = 24 * 3600e3;

// srs.js skips a course once its exam has passed. Fall 2026 is over, so for practice
// each finished course gets an exam 30 days from now.
export function courses(now = Date.now()) {
  return bank.courses.map(c =>
    new Date(c.exam).getTime() > now ? c : { ...c, exam: new Date(now + 30 * DAY).toISOString() });
}

export const courseOf = q => bank.courses.find(c => c.id === q.course);

export const counts = (progress, now = Date.now()) => dueCount(bank.questions, progress, courses(now), now);

export function newSession(progress, now = Date.now()) {
  const cards = buildSession(bank.questions, progress, courses(now), { n: SESSION_SIZE }, now);
  return { cards: cards.map(shuffleChoices), index: 0, results: {} };
}

// Records one answer. Returns the next session and the next progress without changing the old ones.
export function answer(session, progress, grade, now = Date.now()) {
  const card = session.cards[session.index];
  const next = { ...session, index: session.index + 1 };

  // Only the first try counts. A retry in the same session is practice.
  if (card.id in session.results) return { session: next, progress };

  const course = courses(now).find(c => c.id === card.course);
  next.results = { ...session.results, [card.id]: grade !== GRADE.AGAIN };
  if (grade === GRADE.AGAIN) {
    // A missed card comes back a few cards later.
    next.cards = [...session.cards];
    next.cards.splice(session.index + 4, 0, card);
  }
  return { session: next, progress: { ...progress, [card.id]: review(progress[card.id], grade, course, now) } };
}

export const isOver = session => session.index >= session.cards.length;

export function score(session) {
  const results = Object.values(session.results);
  return { right: results.filter(Boolean).length, total: results.length };
}
