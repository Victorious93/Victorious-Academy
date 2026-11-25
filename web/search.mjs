// Victorious Framework: ranked full-text search over lessons, labs and glossary (pure functions).

const normalize = text => text.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

export function tokenize(query) {
  return normalize(query).split(/[^a-z0-9./+#-]+/).filter(t => t.length > 0);
}

function score(title, body, tokens) {
  let total = 0;
  for (const t of tokens) {
    const inTitle = title.includes(t);
    const bodyHits = body.split(t).length - 1;
    if (!inTitle && bodyHits === 0) return 0; // every term must appear somewhere
    total += (inTitle ? 12 : 0) + Math.min(bodyHits, 8);
  }
  return total;
}

function snippet(body, tokens, width = 150) {
  const lower = normalize(body);
  const at = tokens.map(t => lower.indexOf(t)).filter(i => i >= 0).sort((a, b) => a - b)[0] ?? 0;
  const start = Math.max(0, at - 50);
  const clip = body.slice(start, start + width).replace(/\s+/g, ' ').trim();
  return (start > 0 ? '…' : '') + clip + (start + width < body.length ? '…' : '');
}

/** Search the course. Returns ranked lessons, labs and glossary terms. */
export function search(course, query, limit = 25) {
  const tokens = tokenize(query);
  if (!tokens.length) return { tokens, lessons: [], labs: [], terms: [], tracks: [] };
  const plain = body => body.replace(/[#*`>|]/g, ' ');

  const rank = (rows, getTitle, getBody) => rows
    .map(row => {
      const title = normalize(getTitle(row)), body = normalize(getBody(row));
      return { row, score: score(title, body, tokens) };
    })
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  const trackRows = (course.tracks ?? []).flatMap(t => t.lessons.map(l => ({ t, l })));
  return {
    tokens,
    lessons: rank(course.lessons, l => l.title, l => l.body).map(r => ({ lesson: r.row, score: r.score, snippet: snippet(plain(r.row.body), tokens) })),
    labs: rank(course.labs, l => l.title, l => l.body).map(r => ({ lab: r.row, score: r.score, snippet: snippet(plain(r.row.body), tokens) })),
    tracks: rank(trackRows, r => r.l.title + ' ' + r.t.title, r => r.l.body).map(r => ({ track: r.row.t, lesson: r.row.l, score: r.score, snippet: snippet(plain(r.row.l.body), tokens) })),
    terms: rank(course.glossary, g => g.term, g => g.definition).map(r => ({ term: r.row, score: r.score })),
  };
}
