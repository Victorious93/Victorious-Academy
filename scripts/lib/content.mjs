// Victorious Framework: course content reading, validation and rendering.
//
// Source layout (content/):
//   meta.json  levels.json  atlas.json  sources.json  catalog.json  glossary.json  final-exam.json
//   intro.md   guide.md   manual.md (the in-app how-to manual)
//   lessons/NN-slug.md   labs/NN-slug.md
// A lesson/lab file is a JSON front-matter block between `---` lines, then a Markdown body.
import { questionProblems } from '../../web/qtypes.mjs';
import { validateVBlocks, countReadingWords } from '../../web/blocks.mjs';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

export const LESSONS_PER_LEVEL = 6;
export const TIERS = ['Beginner', 'Intermediate', 'Advanced', 'Pro'];

export function parseSource(text, file) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing JSON front matter`);
  let meta;
  try { meta = JSON.parse(m[1]); } catch (e) { throw new Error(`${file}: front matter is not valid JSON (${e.message})`); }
  return { meta, body: m[2].replace(/^\n+/, '').replace(/\s+$/, '') };
}

export function serializeSource(meta, body) {
  return `---\n${JSON.stringify(meta, null, 2)}\n---\n\n${body.trim()}\n`;
}

/** Render Markdown with pandoc, matching the settings the original course was built with. */
export function renderMarkdown(markdown) {
  const r = spawnSync('pandoc', ['-f', 'markdown', '-t', 'html5', '--no-highlight'], { input: markdown, encoding: 'utf8', maxBuffer: 64 << 20 });
  if (r.status !== 0) throw new Error(`pandoc failed: ${r.stderr}`);
  // The page CSP forbids inline styles: drop pandoc's width hints and turn alignment into classes (see app.css).
  return r.stdout
    .replace(/<colgroup>[\s\S]*?<\/colgroup>\n?/g, '')
    .replace(/ style="width:[^"]*"/g, '')
    .replace(/ style="text-align: ?(left|center|right);?"/g, ' class="align-$1"')
    .replace(/\n+$/, '');
}

export const countWords = body => body.split(/\s+/).filter(Boolean).length;

const readJson = (root, name) => JSON.parse(readFileSync(join(root, name), 'utf8'));
const listMd = dir => readdirSync(dir).filter(f => /^\d+-.*\.md$/.test(f)).sort();

function figure(atlasEntry) {
  const { src, title } = atlasEntry;
  return `<figure><a href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="${title}" loading="lazy"></a><figcaption>${title}</figcaption></figure>`;
}

/** Read every source file and return the course object the app loads, plus validation problems. */
export function buildCourse(root) {
  const problems = [];
  const fail = msg => problems.push(msg);
  const meta = readJson(root, 'meta.json');
  const levels = readJson(root, 'levels.json');
  const atlas = readJson(root, 'atlas.json');
  const sources = readJson(root, 'sources.json');
  const catalog = readJson(root, 'catalog.json');
  const glossary = readJson(root, 'glossary.json');
  const finalExam = readJson(root, 'final-exam.json');
  const atlasById = Object.fromEntries(atlas.map(a => [a.id, a]));

  const checkQuiz = (quiz, where, min, max) => {
    if (!Array.isArray(quiz) || quiz.length < min || quiz.length > max) return fail(`${where}: needs ${min}-${max} questions`);
    quiz.forEach((q, i) => {
      for (const problem of questionProblems(q)) fail(`${where} question ${i + 1}: ${problem}`);
    });
  };

  const lessons = listMd(join(root, 'lessons')).map(file => {
    const { meta: m, body } = parseSource(readFileSync(join(root, 'lessons', file), 'utf8'), file);
    const where = `lesson ${m.id} (${file})`;
    if (!file.startsWith(String(m.id).padStart(2, '0') + '-')) fail(`${where}: file number does not match id`);
    if (m.level !== Math.ceil(m.id / LESSONS_PER_LEVEL)) fail(`${where}: level ${m.level} does not match position`);
    if (m.visual && !atlasById[m.visual]) fail(`${where}: unknown visual ${m.visual}`);
    for (const r of m.references ?? []) if (!sources[r]) fail(`${where}: unknown reference ${r}`);
    if (!m.references?.length) fail(`${where}: needs at least one reference`);
    checkQuiz(m.quiz, where, 3, 12);
    for (const [, n] of body.matchAll(/\(#lesson\/(\d+)\)/g)) if (Number(n) < 1 || Number(n) > 72) fail(`${where}: link to missing lesson ${n}`);
    if (m.format && m.format !== 'cards') fail(`${where}: unknown format ${m.format}`);
    if (m.evidence && !['desk-checked', 'simulated', 'hardware'].includes(m.evidence)) fail(`${where}: unknown evidence ${m.evidence}`);
    const html = (atlasById[m.visual] ? figure(atlasById[m.visual]) : '') + renderMarkdown(body);
    for (const p of validateVBlocks(html, where)) fail(p);
    return { id: m.id, title: m.title, level: m.level, body, html, words: countWords(body), readingWords: countReadingWords(body), format: m.format ?? null, hook: m.hook ?? null, minutes: m.minutes ?? null, evidence: m.evidence ?? null, quiz: m.quiz, references: m.references, visual: m.visual ?? null };
  });
  lessons.forEach((l, i) => { if (l.id !== i + 1) fail(`lessons must be numbered 1..N without gaps (found ${l.id} at position ${i + 1})`); });
  if (lessons.length !== levels.length * LESSONS_PER_LEVEL) fail(`expected ${levels.length * LESSONS_PER_LEVEL} lessons, found ${lessons.length}`);

  const labs = listMd(join(root, 'labs')).map(file => {
    const { meta: m, body } = parseSource(readFileSync(join(root, 'labs', file), 'utf8'), file);
    return { id: m.id, title: m.title, body, html: renderMarkdown(body), optionalPhysical: Boolean(m.optionalPhysical) };
  });
  labs.forEach((l, i) => { if (l.id !== i + 1) fail(`labs must be numbered 1..N without gaps (found ${l.id} at position ${i + 1})`); });


  // Academy tracks: content/tracks/<slug>/track.json plus NN-slug.md lessons (Victorious Framework).
  const tracks = [];
  const tracksDir = join(root, 'tracks');
  if (existsSync(tracksDir)) {
    for (const slug of readdirSync(tracksDir).filter(d => statSync(join(tracksDir, d)).isDirectory()).sort()) {
      const dir = join(tracksDir, slug);
      const t = JSON.parse(readFileSync(join(dir, 'track.json'), 'utf8'));
      const tw = `track ${slug}`;
      if (t.id !== slug) fail(`${tw}: id must equal the folder name`);
      for (const k of ['title', 'pathway', 'summary']) if (!t[k]?.trim()) fail(`${tw}: missing ${k}`);
      if (!Number.isInteger(t.order)) fail(`${tw}: order must be an integer`);
      if (!Array.isArray(t.outcomes) || t.outcomes.length < 3) fail(`${tw}: needs at least 3 outcomes`);
      for (const c of t.core ?? []) if (!Number.isInteger(c.lesson) || c.lesson < 1 || c.lesson > 72 || !c.why?.trim()) fail(`${tw}: bad core lesson link ${JSON.stringify(c)}`);
      let lastTier = 0;
      const tl = listMd(dir).map(file => {
        const { meta: m, body } = parseSource(readFileSync(join(dir, file), 'utf8'), `${slug}/${file}`);
        const where = `${slug} lesson ${m.id} (${file})`;
        if (!file.startsWith(String(m.id).padStart(2, '0') + '-')) fail(`${where}: file number does not match id`);
        const tier = TIERS.indexOf(m.tier);
        if (tier < 0) fail(`${where}: tier must be one of ${TIERS.join(', ')}`);
        else { if (tier < lastTier) fail(`${where}: tiers must not go backwards`); lastTier = tier; }
        for (const r of m.references ?? []) if (!sources[r]) fail(`${where}: unknown reference ${r}`);
        checkQuiz(m.quiz, where, 3, 8);
        for (const [, n] of body.matchAll(/\(#lesson\/(\d+)\)/g)) if (Number(n) < 1 || Number(n) > 72) fail(`${where}: link to missing lesson ${n}`);
        if (/\bTODO\b|lorem ipsum/i.test(body)) fail(`${where}: placeholder text`);
        if (m.format && m.format !== 'cards') fail(`${where}: unknown format ${m.format}`);
        if (m.evidence && !['desk-checked', 'simulated', 'hardware'].includes(m.evidence)) fail(`${where}: unknown evidence ${m.evidence}`);
        const html = renderMarkdown(body);
        for (const p of validateVBlocks(html, where)) fail(p);
        return { n: m.id, title: m.title, tier: m.tier, body, html, words: countWords(body), readingWords: countReadingWords(body), format: m.format ?? null, hook: m.hook ?? null, minutes: m.minutes ?? null, evidence: m.evidence ?? null, quiz: m.quiz };
      });
      tl.forEach((l, i) => { if (l.n !== i + 1) fail(`${tw}: lessons must be numbered 1..N without gaps (found ${l.n} at position ${i + 1})`); });
      if (tl.length < 1) fail(`${tw}: has no lessons`);
      // Optional per-track hands-on lab (lab.md) and cumulative final exam (final-exam.json).
      let lab = null, finalExam = [];
      if (existsSync(join(dir, 'lab.md'))) {
        const { meta: m, body } = parseSource(readFileSync(join(dir, 'lab.md'), 'utf8'), `${slug}/lab.md`);
        if (!m.title?.trim()) fail(`${tw} lab: missing title`);
        if (!Number.isInteger(m.minutes) || m.minutes < 10 || m.minutes > 480) fail(`${tw} lab: minutes must be 10 to 480`);
        for (const h of ['## Goal', '## Safety and scope', '## Steps', '## Check your result', '## Clean up']) if (!body.includes(h)) fail(`${tw} lab: missing ${h}`);
        if (/\bTODO\b|lorem ipsum/i.test(body)) fail(`${tw} lab: placeholder text`);
        lab = { title: m.title, minutes: m.minutes, body, html: renderMarkdown(body), words: countWords(body) };
      }
      if (existsSync(join(dir, 'final-exam.json'))) {
        finalExam = JSON.parse(readFileSync(join(dir, 'final-exam.json'), 'utf8'));
        checkQuiz(finalExam, `${tw} final exam`, 12, 40);
      }
      tracks.push({ id: t.id, order: t.order, title: t.title, pathway: t.pathway, summary: t.summary, outcomes: t.outcomes, prerequisites: t.prerequisites ?? [], exam: t.exam ?? null, core: t.core ?? [], lessons: tl, lab, finalExam });
    }
    tracks.sort((a, b) => a.order - b.order);
    if (new Set(tracks.map(t => t.order)).size !== tracks.length) fail('track order values must be unique');
    const known = Object.fromEntries(tracks.map(t => [t.id, t.lessons.length]));
    for (const t of tracks) for (const l of t.lessons)
      for (const [, id, n] of l.body.matchAll(/\(#track\/([a-z0-9-]+)\/(\d+)\)/g)) if (!(Number(n) >= 1 && Number(n) <= known[id])) fail(`track ${t.id} lesson ${l.n}: link to missing track lesson ${id}/${n}`);
  }

  checkQuiz(finalExam, 'final exam', 30, 60);
  glossary.forEach((g, i) => { if (!g.term?.trim() || !g.definition?.trim()) fail(`glossary entry ${i + 1} is incomplete`); });
  if (new Set(glossary.map(g => g.term.toLowerCase())).size !== glossary.length) fail('glossary has duplicate terms');
  for (const c of catalog) if (!sources[c.source]) fail(`catalog ${c.name}: unknown source ${c.source}`);

  const intro = renderMarkdown(readFileSync(join(root, 'intro.md'), 'utf8'));
  const guide = renderMarkdown(readFileSync(join(root, 'guide.md'), 'utf8'));
  if (!existsSync(join(root, 'manual.md'))) fail('content/manual.md (the in-app how-to manual) is missing');
  const manual = renderMarkdown(readFileSync(join(root, 'manual.md'), 'utf8'));

  return {
    problems,
    course: { ...meta, levels, lessons, labs, finalExam, sources, atlas, catalog, glossary, tracks, introHtml: intro, guideHtml: guide, manualHtml: manual },
  };
}
