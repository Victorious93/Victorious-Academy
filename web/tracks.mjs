// Victorious Framework: Academy tracks (computer science, AI, Linux, Kali, Arch, BlackArch,
// A+, Network+, Security+, PC building, Hak5). Own storage key, so the original 72-lesson
// progress schema is untouched. Everything rendered here escapes interpolated text and uses
// CSS classes only (the page CSP forbids inline styles).

import { escapeHtml as e, grade } from './core.mjs';

export const TRACKS_KEY = 'victorious-academy-tracks-v1';
const TIER_CLASS = { Beginner: 'tier-beginner', Intermediate: 'tier-intermediate', Advanced: 'tier-advanced', Pro: 'tier-pro' };
const PATHWAY_ORDER = ['Foundations', 'Programming', 'Mobile', 'Operating systems', 'Hardware', 'Certifications', 'Security distributions'];
const ROADMAPS = [
  { name: 'Brand new to computers', steps: ['pc-building', 'a-plus', 'linux', 'network-plus'] },
  { name: 'Aspiring security professional', steps: ['linux', 'network-plus', 'security-plus', 'kali', 'blackarch'] },
  { name: 'Builder and tinkerer', steps: ['pc-building', 'linux', 'arch', 'hak5'] },
  { name: 'Embedded and IoT maker', steps: ['raspberry-pi', 'esp32', 'linux', 'security-plus'] },
  { name: 'Software and AI', steps: ['computer-science', 'python', 'linux', 'ai'] },
  { name: 'Mobile app developer', steps: ['python', 'kotlin', 'android', 'ios'] },
];

export const freshTrackState = () => ({ done: {}, quizzes: {}, labs: {}, exams: {}, last: null });

/** Validate untrusted state (storage or import) against the known course; unknown ids are dropped. */
export function sanitizeTrackState(value, tracks) {
  const out = freshTrackState();
  if (!value || typeof value !== 'object') return out;
  const byId = Object.fromEntries(tracks.map(t => [t.id, t]));
  for (const [id, list] of Object.entries(value.done ?? {})) {
    const t = byId[id];
    if (!t || !Array.isArray(list)) continue;
    const keep = [...new Set(list.filter(n => Number.isInteger(n) && n >= 1 && n <= t.lessons.length))];
    if (keep.length) out.done[id] = keep;
  }
  for (const [id, byLesson] of Object.entries(value.quizzes ?? {})) {
    const t = byId[id];
    if (!t || !byLesson || typeof byLesson !== 'object') continue;
    for (const [n, q] of Object.entries(byLesson)) {
      const lesson = t.lessons[Number(n) - 1];
      if (!lesson || !q || !Array.isArray(q.answers) || q.answers.length !== lesson.quiz.length) continue;
      try { (out.quizzes[id] ??= {})[n] = grade(lesson.quiz, q.answers); } catch { /* drop malformed attempt */ }
    }
  }
  for (const [id, v] of Object.entries(value.labs ?? {})) if (byId[id]?.lab && v === true) out.labs[id] = true;
  for (const [id, q] of Object.entries(value.exams ?? {})) {
    const exam = byId[id]?.finalExam;
    if (!exam?.length || !q || !Array.isArray(q.answers) || q.answers.length !== exam.length) continue;
    try { out.exams[id] = grade(exam, q.answers); } catch { /* drop malformed attempt */ }
  }
  const l = value.last;
  if (l && byId[l.track] && Number.isInteger(l.n) && l.n >= 1 && l.n <= byId[l.track].lessons.length) out.last = { track: l.track, n: l.n };
  return out;
}

export function createTracks({ getCourse, persistState, toast }) {
  let state = freshTrackState();
  const tracks = () => getCourse().tracks ?? [];
  const find = id => tracks().find(t => t.id === id);

  const minutes = l => Math.max(2, Math.ceil(l.words / 180));
  const isDone = (id, n) => (state.done[id] ?? []).includes(n);
  const doneCount = t => (state.done[t.id] ?? []).length;
  const save = () => persistState(state);

  function load(raw) {
    try { state = sanitizeTrackState(raw ? JSON.parse(raw) : null, tracks()); } catch { state = freshTrackState(); }
  }

  const head = (kicker, titleText, body = '') => `<div class="page-head"><span class="eyebrow">${e(kicker)}</span><h1>${e(titleText)}</h1>${body ? `<p class="lead">${e(body)}</p>` : ''}</div>`;
  const tierTag = tier => `<span class="tag ${TIER_CLASS[tier] ?? ''}">${e(tier.toUpperCase())}</span>`;

  function trackCard(t) {
    const done = doneCount(t), tiers = [...new Set(t.lessons.map(l => l.tier))];
    return `<a class="card track" href="#track/${e(t.id)}"><span class="tag">${e(t.pathway.toUpperCase())}</span><h3>${e(t.title)}</h3><p>${e(t.summary)}</p><div class="track-meta"><span>${t.lessons.length} lessons</span><span>${e(tiers[0])} to ${e(tiers.at(-1))}</span><span>${done} of ${t.lessons.length} read</span></div><progress value="${done}" max="${t.lessons.length}" aria-label="${e(t.title)} reading progress"></progress></a>`;
  }

  function index() {
    const list = tracks();
    const total = list.reduce((n, t) => n + t.lessons.length, 0), done = list.reduce((n, t) => n + doneCount(t), 0);
    const groups = PATHWAY_ORDER.map(p => [p, list.filter(t => t.pathway === p)]).filter(([, g]) => g.length);
    const roadmaps = ROADMAPS.map(r => ({ name: r.name, steps: r.steps.map(find).filter(Boolean) })).filter(r => r.steps.length);
    const resume = state.last && find(state.last.track);
    return head('ACADEMY TRACKS', 'Beginner to pro, in every direction.', `${list.length} tracks and ${total} lessons across computer science, AI, Python, Kotlin, Android, iPhone and Swift, Linux, Kali, Arch, BlackArch, CompTIA A+, Network+, Security+, PC building, Raspberry Pi, ESP32 and Hak5 hardware. Every lesson is short, ends with a quiz, and links back to the full networking course where it goes deeper.`)
      + `<div class="stats"><div class="stat"><strong>${list.length}</strong><span>tracks</span></div><div class="stat"><strong>${total}</strong><span>lessons</span></div><div class="stat"><strong>${done}</strong><span>read so far</span></div><div class="stat"><strong>4</strong><span>levels: Beginner, Intermediate, Advanced, Pro</span></div></div>`
      + (resume ? `<div class="flow-band"><div><h3>Pick up where you left off</h3><p>${e(resume.title)}, lesson ${state.last.n}.</p></div><a class="button secondary" href="#track/${e(resume.id)}/${state.last.n}">Continue</a></div>` : '')
      + `<div class="section-head"><h2>Suggested roadmaps</h2></div><div class="grid two">${roadmaps.map(r => `<section class="card roadmap"><h3>${e(r.name)}</h3><ol class="roadmap-steps">${r.steps.map(t => `<li><a href="#track/${e(t.id)}">${e(t.title)}</a></li>`).join('')}</ol></section>`).join('')}</div>`
      + groups.map(([p, g]) => `<div class="section-head"><h2>${e(p)}</h2></div><div class="grid">${g.map(trackCard).join('')}</div>`).join('')
      + `<div class="alert"><strong>Use these skills lawfully.</strong> Security tools and hardware in these tracks are for equipment you own or are explicitly authorised to test. Certification exam codes and objectives change; each certification track tells you what to verify with the official provider.</div>`;
  }

  function lessonRow(t, l) {
    const q = state.quizzes[t.id]?.[l.n];
    return `<a class="lesson-row" href="#track/${e(t.id)}/${l.n}"><span class="lesson-number">${String(l.n).padStart(2, '0')}</span><div><h3>${e(l.title)}</h3><p>${tierTag(l.tier)} ${minutes(l)} min reading · ${l.quiz.length} questions${q ? ` · last quiz ${q.score}/${q.total}` : ''}</p></div><span class="pill">${isDone(t.id, l.n) ? 'Read' : 'Lesson'}</span></a>`;
  }

  function trackView(id) {
    const t = find(id);
    if (!t) return missing();
    const tiers = [...new Set(t.lessons.map(l => l.tier))];
    const core = t.core.map(c => ({ c, l: getCourse().lessons[c.lesson - 1] })).filter(x => x.l);
    const next = t.lessons.find(l => !isDone(t.id, l.n)) ?? t.lessons[0];
    return `<article class="reader"><a class="text-link" href="#tracks">All tracks</a>${head(t.pathway.toUpperCase(), t.title, t.summary)}`
      + `<div class="button-row"><a class="button" href="#track/${e(t.id)}/${next.n}">${doneCount(t) ? 'Continue this track' : 'Start this track'}</a><span class="muted small">${t.lessons.length} lessons · ${doneCount(t)} read</span></div>`
      + `<div class="section-head"><h2>What you will be able to do</h2></div><ul class="outcomes">${t.outcomes.map(o => `<li>${e(o)}</li>`).join('')}</ul>`
      + (t.prerequisites.length ? `<p class="muted"><strong>Before you start:</strong> ${t.prerequisites.map(e).join('; ')}</p>` : '')
      + (t.exam ? `<div class="alert"><strong>${e(t.exam.name)}.</strong> ${e(t.exam.note)}</div>` : '')
      + tiers.map(tier => `<div class="section-head"><h2>${e(tier)}</h2></div><div class="lesson-list">${t.lessons.filter(l => l.tier === tier).map(l => lessonRow(t, l)).join('')}</div>`).join('')
      + (t.lab || t.finalExam.length ? `<div class="section-head"><h2>Prove it</h2></div><div class="lesson-list">${t.lab ? `<a class="lesson-row" href="#track/${e(t.id)}/lab"><span class="lesson-number">LAB</span><div><h3>${e(t.lab.title)}</h3><p>${t.lab.minutes} min hands-on · done on equipment you own</p></div><span class="pill">${state.labs[t.id] ? 'Done' : 'Lab'}</span></a>` : ''}${t.finalExam.length ? `<a class="lesson-row" href="#track/${e(t.id)}/exam"><span class="lesson-number">EXAM</span><div><h3>${e(t.title)}: final assessment</h3><p>${t.finalExam.length} questions across the whole track${state.exams[t.id] ? ` · last attempt ${state.exams[t.id].score}/${state.exams[t.id].total}` : ''}</p></div><span class="pill">Assessment</span></a>` : ''}</div>` : '')
      + (core.length ? `<div class="section-head"><h2>Go deeper in the full networking course</h2></div><div class="lesson-list">${core.map(({ c, l }) => `<a class="lesson-row" href="#lesson/${l.id}"><span class="lesson-number">${String(l.id).padStart(2, '0')}</span><div><h3>${e(l.title)}</h3><p>${e(c.why)}</p></div><span class="pill">Core</span></a>`).join('')}</div>` : '')
      + `</article>`;
  }

  function quizHtml(t, l) {
    const saved = state.quizzes[t.id]?.[l.n];
    return `<form class="quiz" data-tquiz="${e(t.id)}/${l.n}"><h2>Check your understanding</h2><p class="muted small">Answer every question. Your latest attempt is saved on this device.</p>${l.quiz.map((q, i) => `<fieldset class="question"><legend>${i + 1}. ${e(q.question)}</legend>${q.options.map((o, j) => `<label class="option"><input required type="radio" name="q${i}" value="${j}" ${saved?.answers[i] === j ? 'checked' : ''}><span>${e(o)}</span></label>`).join('')}</fieldset>`).join('')}<button class="button" type="submit">Check answers</button><div class="quiz-result" aria-live="polite">${saved ? feedback(l.quiz, saved) : ''}</div></form>`;
  }

  function feedback(questions, attempt) {
    return `<div class="quiz-summary">${attempt.score} of ${attempt.total} correct · ${Math.round(attempt.score / attempt.total * 100)}%</div>${questions.map((q, i) => `<div class="feedback ${q.answer === attempt.answers[i] ? '' : 'wrong'}"><strong>Question ${i + 1}: ${q.answer === attempt.answers[i] ? 'Correct' : 'Review this concept'}</strong><p>Answer: ${e(q.options[q.answer])}</p><span>${e(q.explanation)}</span></div>`).join('')}`;
  }

  function lessonView(id, n) {
    const t = find(id), l = t?.lessons[Number(n) - 1];
    if (!l) return missing();
    state.last = { track: t.id, n: l.n };
    save();
    const done = isDone(t.id, l.n);
    return `<article class="reader"><div class="reader-top"><a class="text-link" href="#track/${e(t.id)}">${e(t.title)}</a><span class="chapter-index">Lesson ${l.n} of ${t.lessons.length}</span></div><h1>${e(l.title)}</h1><div class="button-row">${tierTag(l.tier)}<span class="muted small">${minutes(l)} min reading · practice time varies</span></div><div class="reader-body">${l.html}</div>${quizHtml(t, l)}<div class="lesson-actions"><button class="button" data-taction="done" data-track="${e(t.id)}" data-n="${l.n}" aria-pressed="${done}">${done ? 'Marked as read' : 'Mark as read'}</button><div class="button-row">${l.n > 1 ? `<a class="button secondary" href="#track/${e(t.id)}/${l.n - 1}">Previous lesson</a>` : ''}${l.n < t.lessons.length ? `<a class="button secondary" href="#track/${e(t.id)}/${l.n + 1}">Next lesson</a>` : `<a class="button secondary" href="#tracks">All tracks</a>`}</div></div><p class="muted small">Reading progress is separate from quiz results and hands-on practice. Do the Practice section on equipment you own.</p></article>`;
  }

  function missing() {
    return head('ACADEMY TRACKS', 'That page is unavailable.') + '<a class="button" href="#tracks">See all tracks</a>';
  }

  function labView(id) {
    const t = find(id);
    if (!t?.lab) return missing();
    const done = !!state.labs[t.id];
    return `<article class="reader"><div class="reader-top"><a class="text-link" href="#track/${e(t.id)}">${e(t.title)}</a><span class="chapter-index">Hands-on lab</span></div><h1>${e(t.lab.title)}</h1><div class="button-row"><span class="tag">LAB</span><span class="muted small">About ${t.lab.minutes} minutes. Use equipment you own or a virtual machine.</span></div><div class="reader-body">${t.lab.html}</div><div class="lesson-actions"><button class="button" data-taction="lab-done" data-track="${e(t.id)}" aria-pressed="${done}">${done ? 'Practice recorded' : 'Record practice completed'}</button><div class="button-row"><a class="button secondary" href="#track/${e(t.id)}">Back to track</a>${t.finalExam.length ? `<a class="button secondary" href="#track/${e(t.id)}/exam">Final assessment</a>` : ''}</div></div><p class="muted small">Recording a lab is your own honest statement that you did the work and checked the result.</p></article>`;
  }

  function examView(id) {
    const t = find(id);
    if (!t?.finalExam.length) return missing();
    const saved = state.exams[t.id];
    return `<article class="reader"><a class="text-link" href="#track/${e(t.id)}">${e(t.title)}</a>${head('FINAL ASSESSMENT', `${t.title}: put it together`, `${t.finalExam.length} questions drawn from every lesson in the track, plus scenario questions that combine them. Recommended pass: at least ${Math.ceil(t.finalExam.length * 0.8)} correct. Practical labs are a separate requirement.`)}<form class="quiz" data-texam="${e(t.id)}"><h2>Final assessment</h2><p class="muted small">Answer every question. Your latest attempt is saved on this device.</p>${t.finalExam.map((q, i) => `<fieldset class="question"><legend>${i + 1}. ${e(q.question)}</legend>${q.options.map((o, j) => `<label class="option"><input required type="radio" name="q${i}" value="${j}" ${saved?.answers[i] === j ? 'checked' : ''}><span>${e(o)}</span></label>`).join('')}</fieldset>`).join('')}<button class="button" type="submit">Check answers</button><div class="quiz-result" aria-live="polite">${saved ? feedback(t.finalExam, saved) : ''}</div></form></article>`;
  }

  function view(id, n) {
    if (n === 'lab') return labView(id);
    if (n === 'exam') return examView(id);
    return n ? lessonView(id, n) : trackView(id);
  }

  /** Home-page band: a compact grid linking to every track. */
  function homeBand() {
    const list = tracks();
    if (!list.length) return '';
    return `<div class="section-head"><h2>Beyond networking</h2><a class="text-link" href="#tracks">All ${list.length} tracks</a></div><div class="grid">${list.map(trackCard).join('')}</div>`;
  }

  function onClick(ev) {
    const b = ev.target.closest('[data-taction]');
    if (!b) return false;
    if (b.dataset.taction === 'done') {
      const id = b.dataset.track, n = Number(b.dataset.n), t = find(id);
      if (!t || !Number.isInteger(n) || n < 1 || n > t.lessons.length) return true;
      const cur = state.done[id] ?? [];
      const next = cur.includes(n) ? cur.filter(x => x !== n) : [...cur, n];
      if (next.length) state.done[id] = next; else delete state.done[id];
      save();
      b.textContent = next.includes(n) ? 'Marked as read' : 'Mark as read';
      b.setAttribute('aria-pressed', String(next.includes(n)));
    } else if (b.dataset.taction === 'lab-done') {
      const id = b.dataset.track;
      if (!find(id)?.lab) return true;
      if (state.labs[id]) delete state.labs[id]; else state.labs[id] = true;
      save();
      b.textContent = state.labs[id] ? 'Practice recorded' : 'Record practice completed';
      b.setAttribute('aria-pressed', String(!!state.labs[id]));
    }
    return true;
  }

  function onSubmit(ev) {
    const examForm = ev.target.closest('form[data-texam]');
    if (examForm) {
      const t = find(examForm.dataset.texam);
      if (!t?.finalExam.length) return true;
      try {
        const fd = new FormData(examForm);
        const answers = t.finalExam.map((_, i) => (fd.get('q' + i) === null ? NaN : Number(fd.get('q' + i))));
        state.exams[t.id] = grade(t.finalExam, answers);
        save();
        examForm.querySelector('.quiz-result').innerHTML = feedback(t.finalExam, state.exams[t.id]);
      } catch (err) { toast(err.message); }
      return true;
    }
    const form = ev.target.closest('form[data-tquiz]');
    if (!form) return false;
    const [id, nStr] = form.dataset.tquiz.split('/'), t = find(id), l = t?.lessons[Number(nStr) - 1];
    if (!l) return true;
    try {
      const fd = new FormData(form);
      const answers = l.quiz.map((_, i) => (fd.get('q' + i) === null ? NaN : Number(fd.get('q' + i))));
      const result = grade(l.quiz, answers);
      (state.quizzes[id] ??= {})[String(l.n)] = result;
      save();
      form.querySelector('.quiz-result').innerHTML = feedback(l.quiz, result);
    } catch (err) { toast(err.message); }
    return true;
  }

  return {
    load, view, index, homeBand, onClick, onSubmit,
    count: () => tracks().length,
    exportState: () => state,
    importState(value) { state = sanitizeTrackState(value, tracks()); save(); },
    stats: () => ({ labs: Object.keys(state.labs).length, exams: Object.keys(state.exams).length, tracks: tracks().length, lessons: tracks().reduce((n, t) => n + t.lessons.length, 0), done: tracks().reduce((n, t) => n + doneCount(t), 0) }),
  };
}
