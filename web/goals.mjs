// Victorious Framework: daily goal, study streak, weekly stats and the "next best action".
// Everything is local: activity counts per day number live in the progress record (schema v2, optional fields).
import { escapeHtml as e } from './core.mjs';
import { touchStreak, liveStreak } from './srs.mjs';
import { passed } from './quiz.mjs';

export const GOAL_CHOICES = [1, 3, 5, 10];
export const DEFAULT_GOAL = 3;
export const KEEP_DAYS = 60;

/** Count one study activity (lesson read, quiz checked, lab recorded, review or drill answer) for today. */
export function logActivity(p, today) {
  p.streak = touchStreak(p.streak, today);
  const next = {};
  for (const [d, n] of Object.entries(p.activity ?? {})) if (Number(d) > today - KEEP_DAYS) next[d] = n;
  next[today] = (next[today] ?? 0) + 1;
  p.activity = next;
  return p;
}

export const todayCount = (p, today) => (p.activity ?? {})[today] ?? 0;

/** The last seven days, oldest first, with totals. */
export function weekStats(p, today) {
  const days = [...Array(7).keys()].map(i => today - 6 + i).map(d => ({ day: d, count: (p.activity ?? {})[d] ?? 0 }));
  const goal = p.goal ?? DEFAULT_GOAL;
  return { days, total: days.reduce((s, d) => s + d.count, 0), active: days.filter(d => d.count > 0).length, goalDays: days.filter(d => d.count >= goal).length };
}

/** One recommended next step, in priority order. */
export function nextBestAction({ progress, course, due }) {
  if (due > 0) return { label: 'Review ' + due + ' due card' + (due === 1 ? '' : 's'), href: '#review', why: 'Due cards are about to be forgotten; reviewing them now is the best use of a few minutes.' };
  const last = course.lessons.find(l => l.id === progress.lastLesson);
  const q = last && progress.quizzes[last.id];
  if (q && !passed(q)) return { label: 'Retry the Lesson ' + last.id + ' quiz', href: '#lesson/' + last.id, why: 'Your last attempt was ' + q.score + ' of ' + q.total + '. Use Retry missed questions to reach 80%.' };
  const next = course.lessons.find(l => !progress.completed.includes(l.id));
  if (next) return { label: 'Continue: Lesson ' + next.id, href: '#lesson/' + next.id, why: next.title };
  if (!passed(progress.final)) return { label: 'Take the final assessment', href: '#final', why: 'Every lesson is marked read. The recommended pass is 80%.' };
  return { label: 'Explore the Academy tracks', href: '#tracks', why: 'The core course is complete. Pick a track to keep going.' };
}

/** Home-page goals band. */
export function goalsBand({ progress, course, due, today }) {
  const goal = progress.goal ?? DEFAULT_GOAL, done = todayCount(progress, today), w = weekStats(progress, today);
  const streak = liveStreak(progress.streak, today), act = nextBestAction({ progress, course, due });
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayName = d => names[(d + 4) % 7];
  return '<section class="card goals-band" aria-labelledby="goals-heading"><div class="section-head"><h2 id="goals-heading">Daily goal and next step</h2></div>'
    + '<div class="goals-grid"><div><p class="goal-line"><strong>' + Math.min(done, goal) + ' of ' + goal + '</strong> study activities today' + (done >= goal ? ' · goal met' : '') + '</p>'
    + '<progress id="goal-progress" value="' + Math.min(done, goal) + '" max="' + goal + '" aria-label="Daily goal progress"></progress>'
    + '<label class="field-label" for="daily-goal">Daily goal</label><select id="daily-goal" class="field">' + GOAL_CHOICES.map(n => '<option value="' + n + '"' + (n === goal ? ' selected' : '') + '>' + n + ' activit' + (n === 1 ? 'y' : 'ies') + ' a day</option>').join('') + '</select>'
    + '<p class="muted small">Counts lessons marked read, quizzes checked, labs recorded, and review and drill answers.</p></div>'
    + '<div><div class="stats">'
    + '<div class="stat"><strong>' + streak + ' d</strong><span>study streak (best ' + progress.streak.best + ')</span></div>'
    + '<div class="stat"><strong>' + w.total + '</strong><span>activities this week</span></div>'
    + '<div class="stat"><strong>' + w.active + '/7</strong><span>active days</span></div>'
    + '<div class="stat"><strong>' + w.goalDays + '/7</strong><span>days goal met</span></div></div>'
    + '<ol class="week-bars" aria-label="Activities in the last seven days">' + w.days.map(d => '<li><span class="bar-count">' + d.count + '</span><span class="bar-day">' + dayName(d.day) + '</span></li>').join('') + '</ol></div></div>'
    + '<div class="flow-band next-action"><div><h3>Next best action</h3><p>' + e(act.why) + '</p></div><a class="button" id="next-best-action" href="' + e(act.href) + '">' + e(act.label) + '</a></div></section>';
}
