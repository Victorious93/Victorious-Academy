// Victorious Framework: run the Java, TypeScript, SQL and Git examples in the track lessons.
// A language is skipped when its tool is not installed, so the guard never blocks a machine that lacks it,
// but where the tool exists a lesson can no longer drift away from code that actually works.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCourse } from '../scripts/lib/content.mjs';

const content = join(dirname(fileURLToPath(import.meta.url)), '..', 'content');
const { course } = buildCourse(content);
const work = mkdtempSync(join(tmpdir(), 'runnable-'));
const have = (cmd, arg = '--version') => spawnSync(cmd, [arg], { encoding: 'utf8' }).status === 0;
// The Java track teaches Java 21 features (pattern-matching switch, virtual threads), so older JDKs skip.
const javaMajor = () => { const r = spawnSync('java', ['-version'], { encoding: 'utf8' }); const m = /version "(\d+)/.exec(`${r.stderr}${r.stdout}`); return m ? Number(m[1]) : 0; };
const haveJava21 = have('java', '-version') && have('javac', '-version') && javaMajor() >= 21;

const blocks = (trackId, lang) => {
  const t = course.tracks.find(x => x.id === trackId);
  return t.lessons.flatMap(l => [...l.body.matchAll(new RegExp('```' + lang + '\\n([\\s\\S]*?)```', 'g'))].map((m, i) => ({ where: `${trackId}/${l.n}#${i}`, code: m[1], lesson: l.n })));
};
const fresh = name => { const d = join(work, name); mkdirSync(d, { recursive: true }); return d; };

test('Java examples compile and run (JDK 21 or newer)', { skip: !haveJava21 }, () => {
  const all = blocks('java', 'java');
  assert.ok(all.length >= 6, 'expected Java examples');
  all.forEach(({ where, code }, i) => {
    const cls = code.match(/public class (\w+)/)[1];
    const dir = fresh(`java${i}`);
    writeFileSync(join(dir, `${cls}.java`), code);
    const r = spawnSync('java', [`${cls}.java`], { cwd: dir, encoding: 'utf8', timeout: 120000 });
    assert.equal(r.status, 0, `${where}: ${r.stderr}`);
    assert.ok(r.stdout.trim().length > 0, `${where}: prints something`);
  });
});

test('Java lesson outputs match what the text states (JDK 21 or newer)', { skip: !haveJava21 }, () => {
  const run = (lesson, cls) => {
    const b = blocks('java', 'java').find(x => x.lesson === lesson && x.code.includes(`public class ${cls}`));
    const dir = fresh(`jv${lesson}${cls}`);
    writeFileSync(join(dir, `${cls}.java`), b.code);
    return spawnSync('java', [`${cls}.java`], { cwd: dir, encoding: 'utf8', timeout: 120000 }).stdout.trim().split('\n');
  };
  assert.deepEqual(run(1, 'Hello'), ['Ada owes 59.97', 'false true', '3 1 3.5', '2147483648 -2147483648']);
  assert.deepEqual(run(3, 'Shapes'), ['3.14 6.0', 'true Rect[w=2.0, h=3.0]', '1']);
  assert.deepEqual(run(5, 'Counter'), ['400000']);
});

test('TypeScript examples type-check under strict mode and run', { skip: !have('tsc') || !have('node') }, () => {
  const all = blocks('typescript', 'ts');
  assert.ok(all.length >= 6, 'expected TypeScript examples');
  all.forEach(({ where, code }, i) => {
    const f = join(fresh(`ts${i}`), 'example.ts');
    writeFileSync(f, code);
    const c = spawnSync('tsc', ['--noEmit', '--strict', '--noUncheckedIndexedAccess', '--target', 'es2022', '--lib', 'es2023,dom', '--module', 'esnext', '--moduleResolution', 'bundler', f], { encoding: 'utf8' });
    assert.equal(c.status, 0, `${where}: ${c.stdout}`);
    const r = spawnSync('node', ['--experimental-strip-types', '--no-warnings', f], { encoding: 'utf8', timeout: 60000 });
    assert.equal(r.status, 0, `${where}: ${r.stderr}`);
  });
});

test('SQL and Python database examples run on SQLite with the results the lessons state', { skip: !have('python3') }, () => {
  const runner = `
import sqlite3, sys, re
text = open(sys.argv[1], encoding='utf8').read()
db = sqlite3.connect(':memory:')
buf = ''
for line in '\\n'.join(re.findall(r'\`\`\`sql\\n(.*?)\`\`\`', text, re.S)).splitlines(True):
    buf += line
    if sqlite3.complete_statement(buf):
        cur = db.execute(buf)
        if buf.lstrip().upper().startswith(('SELECT', 'WITH')):
            for row in cur.fetchall(): print(row)
        buf = ''
`;
  const lessonText = n => {
    const t = course.tracks.find(x => x.id === 'sql').lessons.find(l => l.n === n);
    const f = join(work, `sql${n}.md`); writeFileSync(f, t.body); return f;
  };
  const sql = n => spawnSync('python3', ['-I', '-c', runner, lessonText(n)], { encoding: 'utf8' });
  const l1 = sql(1); assert.equal(l1.status, 0, l1.stderr);
  assert.match(l1.stdout, /\(4, 3, 112\)/);
  assert.match(l1.stdout, /\('Router',\)/);
  const l2 = sql(2); assert.equal(l2.status, 0, l2.stderr);
  assert.match(l2.stdout, /\('Ada', 2, 134\.99\)/);
  const l3 = sql(3); assert.equal(l3.status, 0, l3.stderr);
  assert.match(l3.stdout, /\('Di', 0, 0\)/);
  const l4 = sql(4); assert.equal(l4.status, 0, l4.stderr);
  assert.match(l4.stdout, /\('Ada', 134\.99\)/);
  assert.match(l4.stdout, /\('Cy', 22\.5, 4, 205\.49\)/);
  const py = [[5, 0, ['[(70,), (80,)]', 'rolled back: CHECK constraint failed', '[(70,), (80,)]']], [5, 1, ['SCAN', 'SEARCH']], [6, 0, ['2', '0']]];
  for (const [lesson, idx, expect] of py) {
    const b = blocks('sql', 'python').filter(x => x.lesson === lesson)[idx];
    const f = join(work, `sqlpy${lesson}_${idx}.py`); writeFileSync(f, b.code);
    const r = spawnSync('python3', ['-I', f], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    const lines = r.stdout.trim().split('\n');
    expect.forEach((e, i) => assert.ok(lines[i].startsWith(e), `${lesson}#${idx}: line ${i} "${lines[i]}" should start with "${e}"`));
  }
});

test('Git examples run in a throwaway directory and behave as the lessons say', { skip: !have('git') || !have('bash') }, () => {
  const all = blocks('git', 'bash');
  assert.ok(all.length >= 6, 'expected Git examples');
  const out = {};
  all.forEach(({ where, code, lesson }, i) => {
    const dir = fresh(`git${i}`);
    const env = { ...process.env, HOME: dir, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' };
    const r = spawnSync('bash', ['-c', code], { cwd: dir, encoding: 'utf8', env, timeout: 120000 });
    assert.equal(r.status, 0, `${where}: ${r.stderr}`);
    out[lesson] = r;
  });
  assert.match(out[2].stdout, /<<<<<<< HEAD/);
  assert.match(out[3].stdout, /rejected/);
  assert.match(out[4].stdout, /half done/);
  assert.match(out[5].stdout, /^c4$/m, 'bisect finds the fourth commit');
  assert.match(out[5].stdout, /v1\.0-3-g/);
  assert.match(out[6].stdout, /blocked/);
  assert.match(out[6].stderr, /possible secret/);
});
