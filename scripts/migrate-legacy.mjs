#!/usr/bin/env node
// One-time migration: split legacy/course.v1.json (extracted from the v1.0.0 APK) into editable sources under content/.
// Kept for provenance. Re-running overwrites content/.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { serializeSource } from './lib/content.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'content');
const d = JSON.parse(readFileSync(join(root, 'legacy', 'course.v1.json'), 'utf8'));
const slug = t => t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 56).replace(/-$/, '');
const json = (name, value) => writeFileSync(join(out, name), JSON.stringify(value, null, 2) + '\n');
const toMarkdown = html => spawnSync('pandoc', ['-f', 'html', '-t', 'markdown', '--wrap=none'], { input: html, encoding: 'utf8' }).stdout.trim() + '\n';

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'lessons'), { recursive: true });
mkdirSync(join(out, 'labs'), { recursive: true });

json('meta.json', { title: d.title, edition: d.edition, date: d.date, author: d.author });
json('levels.json', d.levels); json('atlas.json', d.atlas); json('sources.json', d.sources);
json('catalog.json', d.catalog); json('glossary.json', d.glossary); json('final-exam.json', d.finalExam);
writeFileSync(join(out, 'intro.md'), toMarkdown(d.introHtml));
writeFileSync(join(out, 'guide.md'), toMarkdown(d.guideHtml));

for (const l of d.lessons) {
  const meta = { id: l.id, title: l.title, level: l.level, visual: l.visual, references: l.references, quiz: l.quiz };
  writeFileSync(join(out, 'lessons', `${String(l.id).padStart(2, '0')}-${slug(l.title)}.md`), serializeSource(meta, l.body));
}
for (const l of d.labs) {
  writeFileSync(join(out, 'labs', `${String(l.id).padStart(2, '0')}-${slug(l.title)}.md`), serializeSource({ id: l.id, title: l.title, optionalPhysical: l.optionalPhysical }, l.body));
}
console.log(`Migrated ${d.lessons.length} lessons and ${d.labs.length} labs into content/`);
