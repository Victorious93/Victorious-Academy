#!/usr/bin/env node
// Validate content/ and render build/content/course.json for the app.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCourse } from './lib/content.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { problems, course } = buildCourse(join(root, 'content'));
if (problems.length) {
  console.error(`Content validation failed (${problems.length}):\n  - ` + problems.join('\n  - '));
  process.exit(1);
}
const outDir = join(root, 'build', 'content');
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'course.json'), JSON.stringify(course));
const words = course.lessons.reduce((n, l) => n + l.words, 0);
const questions = course.lessons.reduce((n, l) => n + l.quiz.length, 0) + course.finalExam.length;
console.log(`Content OK: ${course.tracks.length} tracks (${course.tracks.reduce((n,t)=>n+t.lessons.length,0)} track lessons), ${course.lessons.length} core lessons (${words.toLocaleString()} words), ${course.labs.length} labs, ${questions} questions, ${course.glossary.length} glossary terms`);
