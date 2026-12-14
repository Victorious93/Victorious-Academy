// Victorious Framework: the in-app how-to manual (content/manual.md) exists, is rendered by the content
// pipeline, is reachable from the main navigation, and its facts match the course and the Android project.
// Run: node --test tests/manual.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCourse } from '../scripts/lib/content.mjs';
import { DRILL_TYPES } from '../web/drills.mjs';
import { SCENARIOS } from '../web/sim.mjs';
import { PLAYBACK_RATES } from '../web/video-playback.mjs';
import { INTERVAL_DAYS } from '../web/srs.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => readFileSync(join(root, rel), 'utf8');
const { course, problems } = buildCourse(join(root, 'content'));
const html = course.manualHtml;
const text = html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ');
const WORDS = { 6: 'Six', 9: 'nine' };

test('the manual source exists and the content pipeline renders it', () => {
  assert.ok(existsSync(join(root, 'content', 'manual.md')));
  assert.deepEqual(problems, []);
  assert.equal(typeof html, 'string');
  assert.ok(html.length > 8000, 'a full manual, not a stub');
  assert.ok(!/\sstyle=/.test(html), 'no inline styles (the page CSP forbids them)');
});

test('the manual covers every topic it must', () => {
  const headings = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map(m => m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().replace(/^\d+\.\s*/, ''));
  const required = [
    'Getting around', 'The networking course', 'Practice labs', 'Quizzes and the final assessment', 'Academy tracks',
    'Review and flashcards', 'Subnet drills', 'Packet simulator', 'Search', 'Glossary, hardware guide, atlas, calculators and videos',
    'Study guide and downloads', 'Dim and dark themes', 'My progress: backup, export and import', 'Offline and privacy',
    'Installing and updating the APK', 'Troubleshooting',
  ];
  for (const r of required) assert.ok(headings.includes(r), 'missing section: ' + r + ' (have: ' + headings.join(' | ') + ')');
  for (const phrase of ['scene buttons', 'Resume', 'v1.0.0', 'apk-debug-signed', 'framework.victorious.networking.v2', 'installs **next to** v1'.replace(/\*\*/g, ''), 'uninstall', 'final assessment', 'flashcards', 'No INTERNET permission'.toLowerCase()]) {
    assert.ok(text.toLowerCase().includes(phrase.toLowerCase()), 'manual should mention: ' + phrase);
  }
});

test('the manual lists every main-navigation item by its label', () => {
  const nav = read('web/index.html').match(/<nav id="main-nav">([\s\S]*?)<\/nav>/)[1];
  const labels = [...nav.matchAll(/<a [^>]*>(.*?)<\/a>/g)].map(m => m[1].replace(/<span[^>]*>.*?<\/span>/g, '').replace(/<[^>]+>/g, '').trim());
  assert.ok(labels.length >= 14);
  for (const l of labels) assert.ok(text.includes(l), 'manual should name the sidebar item: ' + l);
});

test('the manual is reachable: main-nav entry and an app route', () => {
  assert.match(read('web/index.html'), /<nav id="main-nav">[\s\S]*<a href="#manual" data-section="manual">How-to manual<\/a>[\s\S]*<\/nav>/);
  assert.match(read('web/app.js'), /route==='manual'\)body=manual\(\)/);
  assert.match(read('web/app.js'), /function manual\(\)\{return [^}]*course\.manualHtml/);
});

test('links inside the manual stay inside the app and point at real routes', () => {
  const routes = new Set(['home', 'manual', 'tracks', 'track', 'course', 'lesson', 'labs', 'atlas', 'videos', 'hardware', 'toolkit', 'inventory', 'glossary', 'progress', 'guide', 'final', 'review', 'drills', 'simulator', 'search', 'placement', 'notes', 'terminal', 'exam', 'certificate']);
  const hrefs = [...html.matchAll(/href="([^"]*)"/g)].map(m => m[1]);
  for (const h of hrefs) {
    assert.ok(h.startsWith('#'), 'external or relative link in an offline manual: ' + h);
    assert.ok(routes.has(h.slice(1).split('/')[0]), 'unknown route: ' + h);
  }
});

test('numbers in the manual match the course data', () => {
  const lessons = course.lessons.length, trackLessons = course.tracks.reduce((n, t) => n + t.lessons.length, 0);
  const label = n => WORDS[n] ?? String(n);
  const expect = [
    [lessons + ' lessons'], [course.levels.length + ' levels'], [course.labs.length + ' labs'],
    [course.finalExam.length + ' questions'], [course.tracks.length + ' tracks'], [trackLessons + ' lessons'],
    [course.glossary.length + ' terms'], [course.catalog.length + ' entries'], [course.atlas.length + ' original diagrams'],
    [label(JSON.parse(read('web/videos.json')).length) + ' offline videos'],
    [label(DRILL_TYPES.length) + ' question types'],
    [INTERVAL_DAYS.slice(1, -1).join(', ') + ' and ' + INTERVAL_DAYS.at(-1) + ' days'],
    ['0.75x, ' + PLAYBACK_RATES.slice(1).map(r => r + 'x').join(', ')],
    ['at least ' + Math.ceil(course.finalExam.length * 0.8) + ' correct'],
  ];
  for (const [s] of expect) assert.ok(text.includes(s), 'manual should state: ' + s);
  for (const name of Object.values(SCENARIOS)) assert.ok(text.includes(name), 'manual should name the simulator scenario: ' + name);
});

test('app identity and privacy statements match the Android project', () => {
  const gradle = read('android/app/build.gradle.kts');
  const id = gradle.match(/applicationId = "([^"]+)"/)[1];
  const name = gradle.match(/versionName = "([^"]+)"/)[1];
  const code = gradle.match(/versionCode = (\d+)/)[1];
  const min = gradle.match(/minSdk = (\d+)/)[1];
  assert.ok(text.includes(id), 'package id');
  assert.ok(text.includes('version ' + name + ' (version code ' + code + ')'), 'version');
  assert.ok(text.includes('API ' + min), 'minimum Android version');
  assert.equal(name, JSON.parse(read('package.json')).version, 'package.json and Gradle versions agree');
  assert.match(read('android/app/src/main/res/values/strings.xml'), new RegExp('<string name="app_name">' + text.match(/launcher name \*{0}(Victorious Networking)/)[1] + '</string>'));
  const manifest = read('android/app/src/main/AndroidManifest.xml').replace(/<!--[\s\S]*?-->/g, '');
  assert.ok(!/uses-permission/.test(manifest), 'the manifest requests no permissions');
  assert.ok(!/INTERNET/.test(manifest), 'no INTERNET permission');
  assert.match(read('.github/workflows/ci.yml'), /name: apk-debug-signed/);
});
