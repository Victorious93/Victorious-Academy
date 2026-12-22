// Victorious Framework: end-to-end browser tests. Run: node scripts/assemble.mjs && node tests/e2e.mjs
// Serves build/course on a local port and drives it with headless Chromium.
import { createServer } from 'node:http';
import { readFile, stat, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, extname, dirname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = join(root, 'build', 'course');
const shots = process.env.SHOTS ?? join(root, 'build', 'screenshots');
await mkdir(shots, { recursive: true });

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.vtt': 'text/vtt', '.txt': 'text/plain' };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  const file = join(site, path === '/' ? 'index.html' : path);
  if (!file.startsWith(site)) { res.writeHead(403).end(); return; }
  try { await stat(file); res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }); res.end(await readFile(file)); }
  catch { res.writeHead(404).end(); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch();
let failures = 0;
const results = [];
async function check(name, fn) {
  try { await fn(); results.push(`PASS  ${name}`); } catch (err) { failures++; results.push(`FAIL  ${name}\n      ${String(err.message).split('\n').slice(0, 4).join('\n      ')}`); }
}

async function newPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, ...opts });
  const page = await ctx.newPage();
  page.setDefaultTimeout(6000);
  page.problems = [];
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) page.problems.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', e => page.problems.push('pageerror: ' + e.message));
  page.on('requestfailed', r => page.problems.push('requestfailed: ' + r.url()));
  await page.goto(base);
  await page.waitForSelector('.hero');
  return page;
}
const go = async (page, hash) => { await page.evaluate(h => { location.hash = h; }, hash); await page.waitForTimeout(80); };
const progress = page => page.evaluate(() => JSON.parse(localStorage.getItem('victorious-networking-progress-v1') ?? 'null'));

// A silent PCM source exercises the real browser media element with the same timing on every runner.
async function substituteTestMedia(player) {
  await player.evaluate(video => {
    const sampleRate = 8000;
    const bytes = new Uint8Array(44 + sampleRate * 170);
    const header = new DataView(bytes.buffer);
    const text = new TextEncoder();
    bytes.set(text.encode('RIFF'), 0);
    header.setUint32(4, bytes.length - 8, true);
    bytes.set(text.encode('WAVEfmt '), 8);
    header.setUint32(16, 16, true);
    header.setUint16(20, 1, true);
    header.setUint16(22, 1, true);
    header.setUint32(24, sampleRate, true);
    header.setUint32(28, sampleRate, true);
    header.setUint16(32, 1, true);
    header.setUint16(34, 8, true);
    bytes.set(text.encode('data'), 36);
    header.setUint32(40, bytes.length - 44, true);
    bytes.fill(128, 44);

    const start = video.currentTime;
    video.src = URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
    video.currentTime = start;
  });
}

await check('home loads with no console errors, CSP violations or failed requests', async () => {
  const page = await newPage();
  assert.deepEqual(page.problems, []);
  assert.match(await page.textContent('.today-band'), /Today/);
  await page.context().close();
});

await check('home gives phone learners three clear paths without hiding the primary action', async () => {
  const page = await newPage({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  assert.equal(await page.locator('.hero h1').innerText(), 'Build something that works.');
  const lesson = page.locator('.academy-hero-actions a').first();
  assert.equal(await lesson.innerText(), 'Start networking');
  const box = await lesson.boundingBox();
  assert.ok(box && box.height >= 44 && box.y + box.height <= 740, 'first lesson action is visible and touch-sized');
  assert.equal(await lesson.getAttribute('href'), '#lesson/1');
  await page.getByRole('link', { name: 'Browse tracks', exact: true }).click();
  await page.waitForURL('**/#tracks');
  assert.match(await page.locator('.page-head h1').innerText(), /Choose what you want to build/);
  assert.match(await page.locator('.track-card-cta').first().innerText(), /Start track/);
  await go(page, 'home');
  await page.getByRole('link', { name: /Try the LED lab/ }).click();
  await page.waitForSelector('#led-resistor');
  assert.equal(await page.evaluate(() => location.hash), '#labs/status-led');
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

await check('cellular reports and band comparisons work on a phone', async () => {
  const page = await newPage({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true });
  await go(page, 'track/cellular/1');
  const mode = page.locator('[data-id="radio-mode"]');
  for (const [name, choice] of [['Download starts','NSA'], ['Registration','SA'], ['Idle phone','Unknown'], ['Neighbor scan','Unknown']]) {
    await mode.locator('select').selectOption(name);
    assert.equal(await mode.getByRole('status').textContent(), '');
    await mode.getByRole('button', {name:choice, exact:true}).click();
    assert.match(await mode.getByRole('status').textContent(), /^Correct/);
  }
  await go(page, 'track/cellular/2');
  const bands = page.locator('[data-id="radio-bands"]');
  assert.match(await bands.getByRole('status').textContent(), /Same frequency range/);
  await bands.getByLabel('Second band').selectOption('n71');
  assert.match(await bands.innerText(), /617–652 MHz/);
  await bands.getByLabel('First band').selectOption('n71');
  assert.match(await bands.getByRole('status').textContent(), /Choose a different/);
  await page.close();
});

await check('hands-on electronics & PCB track embeds interactive LED lab in card view, grades preserved quiz, and renders KiCad 10.0 widgets', async () => {
  const page = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await go(page, 'track/electronics/1');
  await page.waitForSelector('.card-bar');
  await page.click('[data-card-next]');
  await page.waitForSelector('.vb-circuit-lab .led-diagram canvas');
  const status = page.locator('.vb-circuit-lab #led-result');
  assert.match(await status.textContent(), /3\.9 mA/);
  await page.selectOption('.vb-circuit-lab #led-resistor', '1000');
  assert.match(await status.textContent(), /1\.3 mA/);
  await page.uncheck('.vb-circuit-lab #led-closed');
  assert.match(await status.textContent(), /Open return.*0\.0 mA.*LED off/);
  // Answer the preserved 5 mixed questions (typed, single, single, multi, single) and submit
  await page.fill('form[data-tquiz="electronics/1"] input[name="q0"]', '3.9');
  await page.check('form[data-tquiz="electronics/1"] input[name="q1"][value="0"]');
  await page.check('form[data-tquiz="electronics/1"] input[name="q2"][value="1"]');
  await page.check('form[data-tquiz="electronics/1"] input[name="q3"][value="0"]');
  await page.check('form[data-tquiz="electronics/1"] input[name="q3"][value="1"]');
  await page.check('form[data-tquiz="electronics/1"] input[name="q4"][value="2"]');
  await page.click('form[data-tquiz="electronics/1"] button[type="submit"]');
  assert.match(await page.textContent('form[data-tquiz="electronics/1"] .quiz-result'), /5 of 5/);
  // Verify KiCad 10.0 schematic capture (lesson 12) and capstone (lesson 15) card widgets
  await go(page, 'track/electronics/12');
  await page.waitForSelector('.card-bar');
  await page.click('[data-card-next]');
  await page.waitForSelector('.vb-steps');
  await page.click('.vb-steps .vb-next');
  assert.match(await page.textContent('.vb-steps .vb-badge'), /STEP 2 OF 5/);
  await go(page, 'track/electronics/15');
  await page.waitForSelector('.card-bar');
  await page.click('[data-card-toggle]');
  await page.click('[data-id="el15-c3f"] .vb-choice[data-opt="1"]');
  assert.match(await page.textContent('[data-id="el15-c3f"] .vb-feedback'), /Found it\./);
  await page.click('[data-card-toggle]');
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

await check('status LED lab predicts current and detects an open return', async () => {
  const page = await newPage({ viewport: { width: 360, height: 740 }, hasTouch: true });
  await go(page, 'labs');
  await page.getByRole('link', {name: /Diagnose a status LED/}).click();
  await page.waitForSelector('.led-diagram canvas');
  const status = page.locator('#led-result');
  assert.match(await status.textContent(), /3\.9 mA/);
  await page.selectOption('#led-resistor', '1000');
  assert.match(await status.textContent(), /1\.3 mA/);
  await page.uncheck('#led-closed');
  assert.match(await status.textContent(), /Open return.*0\.0 mA.*LED off/);
  await page.getByRole('link', {name: 'Practice lab library'}).click();
  await page.locator('.led-diagram canvas').waitFor({state: 'detached'});
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

await check('every route renders and nothing overflows horizontally (desktop + phone, dim + dark)', async () => {
const routes = ['home', 'course', 'lesson/1', 'lesson/2', 'lesson/3', 'lesson/4', 'lesson/5', 'lesson/6', 'lesson/7', 'lesson/8', 'lesson/9', 'lesson/10', 'lesson/11', 'lesson/12', 'lesson/21', 'lesson/72', 'tracks', 'track/linux', 'track/linux/1', 'track/kali/3', 'track/a-plus/5', 'track/network-plus/3', 'track/ai/4', 'track/hak5/5', 'track/raspberry-pi/2', 'track/raspberry-pi/3', 'track/raspberry-pi/8', 'track/raspberry-pi/12', 'track/raspberry-pi/lab', 'track/electronics', 'track/electronics/1', 'track/electronics/2', 'track/electronics/3', 'track/electronics/12', 'track/electronics/15', 'track/esp32/1', 'track/esp32/2', 'track/esp32/4', 'track/esp32/8', 'track/esp32/12', 'track/esp32/lab', 'track/linux/lab', 'track/linux/exam', 'track/ai/lab', 'track/esp32/exam', 'track/computer-science/7', 'labs', 'labs/1', 'atlas', 'videos', 'videos/02-subnetting', 'hardware', 'toolkit', 'inventory', 'glossary', 'progress', 'guide', 'manual', 'final', 'review', 'drills', 'simulator', 'search/subnet'];
  for (const [label, opts] of [['desktop', {}], ['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
    for (const theme of ['dark', 'dim']) {
      const page = await newPage(opts);
      await page.evaluate(t => { localStorage.setItem('victorious-theme', t); }, theme);
      await page.reload(); await page.waitForSelector('.hero');
      for (const r of routes) {
        await go(page, r);
        const w = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, theme: document.documentElement.dataset.theme, h1: document.querySelector('main h1')?.textContent }));
        assert.equal(w.theme, theme);
        assert.ok(w.h1, `${label}/${theme}/${r}: has a heading`);
        assert.ok(w.sw <= w.iw + 1, `${label}/${theme}/${r}: horizontal overflow ${w.sw} > ${w.iw}`);
      }
      assert.deepEqual(page.problems, [], `${label}/${theme}`);
      await page.context().close();
    }
  }
});

await check('guide page labels the PDF, EPUB and lab kit downloads as v1.0.0 editions', async () => {
  const page = await newPage();
  await go(page, 'guide');
  await page.waitForSelector('#legacy-downloads-note');
  const note = await page.textContent('#legacy-downloads-note');
  assert.match(note, /v1\.0\.0/); assert.match(note, /2\.x expansions of Levels 1 to 12/);
  for (const href of ['Victorious-Networking-Course.pdf', 'Victorious-Networking-Course.epub', 'Victorious-Networking-Lab-Kit.zip']) {
    assert.match(await page.textContent(`a[href$="${href}"]`), /v1\.0\.0/, href);
  }
  const text = await page.textContent('main');
  assert.ok(!/FULL EBOOK|All 72 lessons, diagrams/.test(text), 'no wording that presents the downloads as the current full course');
  await page.context().close();
});

await check('how-to manual: reachable from the main navigation, readable, and its links navigate', async () => {
  const page = await newPage();
  await page.click('#main-nav a[data-section=manual]');
  await page.waitForSelector('.manual h1');
  assert.equal(await page.evaluate(() => location.hash), '#manual');
  assert.match((await page.textContent('.manual h1')).replace(/\s+/g, ' '), /How to use Victorious Networking Academy/);
  assert.ok(await page.locator('.manual h2').count() >= 16, 'sixteen sections');
  assert.match(await page.textContent('#main-nav a.active'), /How-to manual/);
  const text = await page.textContent('.manual');
  for (const s of ['apk-debug-signed', 'framework.victorious.networking.v2', 'INTERNET', 'Subnet drills', 'Packet simulator', 'scene buttons']) assert.ok(text.includes(s), s);
  await page.click('.manual a[href="#review"]');
  await page.waitForSelector('#feature-root');
  assert.equal(await page.evaluate(() => location.hash), '#review');
  await page.context().close();
  const phone = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await phone.click('#menu-btn');
  await phone.click('#main-nav a[data-section=manual]');
  await phone.waitForSelector('.manual h1');
  assert.equal(await phone.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, 'no horizontal overflow on a phone');
  assert.deepEqual(phone.problems, []);
  await phone.screenshot({ path: join(shots, 'manual-phone.png') });
  await phone.context().close();
});

await check('theme toggle cycles auto -> dim -> dark and persists', async () => {
  const page = await newPage({ colorScheme: 'dark' });
  assert.equal(await page.textContent('#theme-btn'), 'Theme: Auto');
  await page.click('#theme-btn'); assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dim');
  assert.equal(await page.textContent('#theme-btn'), 'Theme: Dim');
  await page.click('#theme-btn'); assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
  await page.click('#theme-btn'); assert.equal(await page.textContent('#theme-btn'), 'Theme: Auto');
  await page.click('#theme-btn'); await page.reload(); await page.waitForSelector('.hero');
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dim');
  await page.screenshot({ path: join(shots, 'home-dim.png') });
  await page.context().close();
});

await check('there is no white UI: auto under a light operating system, a stored light value and the dark neon palette', async () => {
  const paint = page => page.evaluate(() => {
    const rgb = sel => getComputedStyle(document.querySelector(sel)).backgroundColor;
    return { theme: document.documentElement.dataset.theme, body: rgb('body'), sidebar: rgb('.sidebar'), card: rgb('.card'), meta: document.querySelector('meta[name=theme-color]').content };
  });
  const notWhite = p => { for (const k of ['body', 'sidebar', 'card']) { const sum = p[k].match(/\d+/g).slice(0, 3).reduce((x, y) => x + Number(y), 0); assert.ok(sum < 240, k + ' is not dark: ' + p[k]); } };
  // Auto while the operating system asks for a light appearance: dim, never white.
  let page = await newPage({ colorScheme: 'light' });
  let p = await paint(page); assert.equal(p.theme, 'dim'); assert.equal(p.body, 'rgb(21, 28, 46)'); notWhite(p);
  await page.context().close();
  // A preference saved by an older edition as "light" reads as dim and is rewritten.
  page = await newPage({ colorScheme: 'light' });
  await page.evaluate(() => localStorage.setItem('victorious-theme', 'light')); await page.reload(); await page.waitForSelector('.hero');
  p = await paint(page); assert.equal(p.theme, 'dim'); notWhite(p);
  assert.equal(await page.textContent('#theme-btn'), 'Theme: Dim');
  assert.equal(await page.evaluate(() => localStorage.getItem('victorious-theme')), 'dim');
  await page.context().close();
  // Auto under a dark operating system is the neon default.
  page = await newPage({ colorScheme: 'dark' });
  p = await paint(page); assert.equal(p.theme, 'dark'); assert.equal(p.body, 'rgb(11, 15, 26)'); assert.equal(p.meta, '#0B0F1A'); notWhite(p);
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.button')).backgroundColor), 'rgb(0, 229, 255)');
  await page.screenshot({ path: join(shots, 'home-dark.png') });
  await page.context().close();
});

await check('review: cards unlock after a lesson quiz, answers schedule cards, progress persists', async () => {
  const page = await newPage();
  await go(page, 'review');
  assert.match(await page.textContent('#feature-root'), /Review cards unlock/);
  await go(page, 'lesson/1');
  await page.click('[data-action=complete]');
  const questions = await page.locator('.quiz fieldset').count();
  assert.ok(questions >= 6);
  for (let i = 0; i < questions; i++) await page.locator(`.quiz fieldset:nth-of-type(${i + 1}) input`).first().check();
  await page.click('.quiz button[type=submit]');
  await go(page, 'review');
  assert.equal(await page.isVisible('[data-feature=rv-start]'), true);
  await page.screenshot({ path: join(shots, 'review-home.png') });
  await page.click('[data-feature=rv-start]');
  const first = await page.textContent('#feature-root .flash h2');
  assert.ok(first.length > 5);
  await page.click('[data-feature=rv-choose] >> nth=0');
  assert.ok(await page.isVisible('.feedback'));
  await page.screenshot({ path: join(shots, 'review-card.png') });
  const p = await progress(page);
  assert.equal(Object.keys(p.srs).length, 1);
  assert.equal(p.streak.count, 1);
  await page.click('[data-feature=rv-next]');
  assert.ok(await page.isVisible('#feature-root .flash'));
  await page.context().close();
});

await check('review: glossary flip cards reveal then rate', async () => {
  const page = await newPage();
  await page.evaluate(() => localStorage.setItem('victorious-networking-progress-v1', JSON.stringify({ schema: 2, completed: [1], bookmarks: [], notes: {}, quizzes: {}, labs: [], final: null, lastLesson: 1, srs: {}, drills: { attempted: 0, correct: 0, byType: {} }, streak: { last: null, count: 0, best: 0 } })));
  await page.reload(); await page.waitForSelector('.hero');
  await go(page, 'review');
  await page.click('[data-feature=rv-start]');
  for (let guard = 0; guard < 40; guard++) {
    if (await page.isVisible('[data-feature=rv-reveal]')) break;
    if (await page.isVisible('[data-feature=rv-choose]')) { await page.click('[data-feature=rv-choose] >> nth=0'); await page.click('[data-feature=rv-next]'); }
    else if (await page.isVisible('[data-feature=rv-next]')) await page.click('[data-feature=rv-next]');
    else break;
  }
  if (await page.isVisible('[data-feature=rv-reveal]')) {
    await page.click('[data-feature=rv-reveal]');
    assert.ok(await page.isVisible('.flash-def'));
    await page.click('[data-rating=good]');
  }
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

await check('drills: wrong answer shows the solution and is recorded; accuracy table updates', async () => {
  const page = await newPage();
  await go(page, 'drills');
  await page.selectOption('#drill-type', 'network');
  await page.click('.drill-setup button');
  assert.match(await page.textContent('.flash h2'), /network address/);
  await page.fill('#drill-answer', '1.2.3.4');
  await page.click('[data-feature-form=dr-answer] button');
  const fb = await page.textContent('.feedback');
  assert.match(fb, /Not quite\. Answer: \d+\.\d+\.\d+\.\d+/);
  const expected = fb.match(/Answer: (\d+\.\d+\.\d+\.\d+)/)[1];
  await page.screenshot({ path: join(shots, 'drill-feedback.png') });
  await page.click('[data-feature=dr-next]');
  await page.click('[data-feature=dr-end]');
  const p = await progress(page);
  assert.equal(p.drills.attempted, 1); assert.equal(p.drills.correct, 0); assert.equal(p.drills.byType.network.a, 1);
  assert.match(expected, /^\d+\.\d+\.\d+\.\d+$/);
  await page.context().close();
});

await check('drills: typing the revealed answer to a repeat-type question scores correct', async () => {
  const page = await newPage();
  await go(page, 'drills');
  await page.selectOption('#drill-type', 'mask');
  await page.click('.drill-setup button');
  const prompt = await page.textContent('.flash h2');
  const prefix = Number(prompt.match(/\/(\d+)/)[1]);
  const mask = [0, 0, 0, 0].map((_, i) => { const bits = Math.max(0, Math.min(8, prefix - i * 8)); return 256 - 2 ** (8 - bits); }).join('.');
  await page.fill('#drill-answer', mask);
  await page.keyboard.press('Enter');
  assert.match(await page.textContent('.feedback'), /^Correct/);
  await page.context().close();
});

await check('simulator: NAT rewrites the source, TTL 1 expires at the home router, no gateway fails', async () => {
  const page = await newPage();
  await go(page, 'simulator');
  for (let i = 0; i < 3; i++) await page.click('[data-feature=sim-next]');
  const row = page.locator('tr.changed', { hasText: 'Source IP' });
  assert.equal(await row.count(), 1);
  assert.match(await row.textContent(), /203\.0\.113\.2.*changed/);
  await page.screenshot({ path: join(shots, 'simulator.png') });
  await page.fill('#sim-ttl', '1');
  for (let i = 0; i < 3; i++) await page.click('[data-feature=sim-next]');
  assert.match(await page.textContent('.sim-step'), /TTL expired/);
  await page.fill('#sim-ttl', '64');
  await page.uncheck('[name=gateway]');
  await page.click('[data-feature=sim-next]');
  assert.match(await page.textContent('.sim-step'), /No route to host/);
  assert.equal(await page.isDisabled('[data-feature=sim-next]'), true);
  await page.context().close();
});

await check('a schema-1 backup from the old app imports and upgrades', async () => {
  const page = await newPage();
  page.on('dialog', d => d.accept());
  await go(page, 'progress');
  const v1 = { schema: 1, completed: [1, 2, 3], bookmarks: [4], notes: { 2: 'my note' }, quizzes: { 1: { answers: [0, 0, 0], score: 1, total: 3 } }, labs: [1], final: null, lastLesson: 3 };
  await page.setInputFiles('#import-file', { name: 'old.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(v1)) });
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('victorious-networking-progress-v1') ?? '{}').completed?.length === 3);
  const p = await progress(page);
  assert.equal(p.schema, 2); assert.deepEqual(p.srs, {}); assert.equal(p.notes[2], 'my note');
  await page.context().close();
});

await check('search ranks by title, requires all words, and escapes the query', async () => {
  const page = await newPage();
  await page.fill('#search', 'subnet mask'); await page.press('#search', 'Enter');
  await page.waitForSelector('.lesson-row');
  assert.ok(await page.locator('.lesson-row').count() > 0);
  await page.fill('#search', '<img src=x onerror=alert(1)>'); await page.press('#search', 'Enter');
  await page.waitForTimeout(100);
  assert.equal(await page.locator('main img[src=x]').count(), 0);
  assert.deepEqual(page.problems.filter(p => !/Failed to load resource/.test(p)), []);
  await page.context().close();
});

await check('videos: scene markers seek the player and lessons link to their videos', async () => {
  const page = await newPage();
  await go(page, 'lesson/7');
  assert.match(await page.textContent('.video-callout'), /Calculate a subnet/);
  await page.click('.video-callout a');
  await page.waitForSelector('.chapters button');
  const buttons = await page.locator('.chapters button').count();
  assert.ok(buttons >= 3, `scene buttons: ${buttons}`);
  const t = await page.locator('#video-02-subnetting .chapters button').nth(1).getAttribute('data-t');
  await page.locator('#video-02-subnetting .chapters button').nth(1).click();
  assert.ok(await page.evaluate(() => document.querySelector('#player-02-subnetting') !== null));
  assert.ok(Number(t) > 0);
  assert.deepEqual(page.problems.filter(p => !/play|NotAllowed|interrupted|Failed to load resource/i.test(p)), []);
  await page.context().close();
});

await check('videos: speed survives loading and a chapter overrides the saved position', async () => {
  const page = await newPage();
  try {
    const id = '02-subnetting';
    const playerId = 'player-' + id;
    const oldTime = 12.5;
    await page.evaluate(({ id, oldTime }) => localStorage.setItem('victorious-networking-progress-v1', JSON.stringify({
      schema: 1, notes: {}, quizzes: {}, videoState: { [id]: { time: oldTime, rate: 0.75, revision: 2 } },
    })), { id, oldTime });
    await page.reload();
    await go(page, 'videos/' + id);
    const card = page.locator('#video-' + id);
    const player = page.locator('#' + playerId);
    const rate = card.locator('[data-playback-rate]');
    const resume = card.locator('[data-resume-video]');

    assert.equal(await rate.inputValue(), '0.75');
    assert.equal(await player.evaluate(v => v.readyState), 0);
    assert.equal(await player.evaluate(v => v.currentTime), oldTime);
    assert.match(await resume.textContent(), /0:12/);
    await rate.selectOption('1.25');
    assert.deepEqual((await progress(page)).videoState[id], { time: oldTime, rate: 1.25, revision: 2 });
    await substituteTestMedia(player);

    const chapter = card.locator('.chapters button').nth(1);
    const target = Number(await chapter.getAttribute('data-t'));
    assert.ok(target > oldTime + 5);
    await chapter.click();
    await page.waitForFunction(({ playerId, target }) => {
      const v = document.getElementById(playerId);
      return v.readyState >= 2 && !v.seeking && !v.paused && v.currentTime >= target - 0.2 && v.currentTime < target + 4;
    }, { playerId, target });
    assert.equal(await player.evaluate(v => v.playbackRate), 1.25);
    await page.evaluate(() => window.VictoriousAndroid.pauseVideos());
    const saved = (await progress(page)).videoState[id];
    assert.ok(saved.time >= target - 0.2 && saved.time < target + 5);
    assert.equal(await player.evaluate(v => v.paused), true);

    await page.reload();
    await resume.waitFor({ state: 'visible' });
    assert.equal(await rate.inputValue(), '1.25');
    assert.ok(Math.abs(await player.evaluate(v => v.currentTime) - saved.time) < 0.05);
    await substituteTestMedia(player);
    await resume.click();
    await page.waitForFunction(({ playerId, time }) => {
      const v = document.getElementById(playerId);
      return !v.paused && !v.seeking && v.currentTime >= time - 0.2 && v.currentTime < time + 4;
    }, { playerId, time: saved.time });

    await player.evaluate(v => { v.currentTime = v.duration - 0.25; });
    await page.waitForFunction(id => JSON.parse(localStorage.getItem('victorious-networking-progress-v1')).videoState[id].time === 0, id);
    assert.equal(await resume.isVisible(), false);
  } finally {
    await page.context().close();
  }
});

await check('tracks: index lists every track, a lesson can be read, quizzed and marked, and progress persists', async () => {
  const page = await newPage();
  await go(page, 'tracks');
  await page.waitForSelector('.card.track');
  const cards = await page.locator('.card.track').count();
  assert.ok(cards >= 27, `expected at least 27 track cards, saw ${cards}`);
  assert.match(await page.textContent('#tracks-count'), /^\d+$/);
  await go(page, 'track/linux/3');
  await page.waitForSelector('form[data-tquiz]');
  assert.match(await page.textContent('main h1'), /Permissions/);
  // answer the first option of every question, then submit
  const groups = await page.locator('form[data-tquiz] fieldset.question').count();
  for (let i = 0; i < groups; i++) await page.locator(`input[name="q${i}"]`).first().check();
  await page.click('form[data-tquiz] button[type=submit]');
  await page.waitForSelector('.quiz-summary');
  assert.match(await page.textContent('.quiz-summary'), /of \d+ correct/);
  await page.click('[data-taction="done"]');
  assert.equal(await page.getAttribute('[data-taction="done"]', 'aria-pressed'), 'true');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('victorious-academy-tracks-v1')));
  assert.deepEqual(saved.done.linux, [3]);
  assert.ok(saved.quizzes.linux['3'].total === groups);
  await page.reload(); await page.waitForSelector('form[data-tquiz]');
  assert.match(await page.textContent('.quiz-summary'), /of \d+ correct/);
  assert.equal(await page.getAttribute('[data-taction="done"]', 'aria-pressed'), 'true');
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

await check('tracks: lab can be recorded and the final exam graded, and both persist', async () => {
  const page = await newPage();
  await go(page, 'track/kali');
  await page.waitForSelector('a[href="#track/kali/lab"]');
  await page.click('a[href="#track/kali/lab"]');
  await page.waitForSelector('[data-taction="lab-done"]');
  assert.match(await page.textContent('main h1'), /Lab/);
  assert.match(await page.textContent('.reader-body'), /scope sentence/i);
  await page.click('[data-taction="lab-done"]');
  assert.equal(await page.getAttribute('[data-taction="lab-done"]', 'aria-pressed'), 'true');
  await go(page, 'track/kali/exam');
  await page.waitForSelector('form[data-texam]');
  const n = await page.locator('form[data-texam] fieldset.question').count();
  assert.ok(n >= 12, `exam has ${n} questions`);
  for (let i = 0; i < n; i++) await page.locator(`input[name="q${i}"]`).first().check();
  await page.click('form[data-texam] button[type=submit]');
  await page.waitForSelector('.quiz-summary');
  assert.match(await page.textContent('.quiz-summary'), new RegExp(`of ${n} correct`));
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('victorious-academy-tracks-v1')));
  assert.equal(saved.labs.kali, true);
  assert.equal(saved.exams.kali.total, n);
  await page.reload(); await page.waitForSelector('form[data-texam]');
  assert.match(await page.textContent('.quiz-summary'), new RegExp(`of ${n} correct`));
  await go(page, 'track/kali');
  await page.waitForSelector('.lesson-list');
  assert.match(await page.textContent('main'), /Prove it/);
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

await check('security tools: six tracks are visible and lesson, lab, and exam progress persist', async () => {
  const page = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    await go(page, 'tracks');
    await page.getByRole('heading', { name: 'Security tools', exact: true }).waitFor();
    for (const id of ['wireguard', 'nmap', 'burp-suite', 'metasploit', 'beef', 'set']) {
      const card = page.locator(`.card.track[href="#track/${id}"]`);
      assert.equal(await card.count(), 1, id);
      assert.match(await card.textContent(), /4 lessons/);
    }
    await page.locator('.card.track[href="#track/nmap"]').click();
    await page.locator('.lesson-row[href="#track/nmap/2"]').click();
    const lesson = page.locator('form[data-tquiz]');
    await lesson.waitFor();
    assert.match(await page.textContent('.reader-body'), /nmap -n -sT -p 18080,18081/);
    assert.equal(await lesson.locator('fieldset.question').count(), 7);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.click('[data-taction="done"]');

    await go(page, 'track/nmap/lab');
    await page.click('[data-taction="lab-done"]');
    await go(page, 'track/nmap/exam');
    const exam = page.locator('form[data-texam]');
    await exam.waitFor();
    const questions = exam.locator('fieldset.question');
    assert.equal(await questions.count(), 12);
    for (const field of await questions.all()) await field.locator('input').first().check();
    await exam.locator('button[type=submit]').click();
    await page.waitForSelector('.quiz-summary');
    await page.reload();
    await page.waitForSelector('.quiz-summary');
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('victorious-academy-tracks-v1')));
    assert.deepEqual(saved.done.nmap, [2]);
    assert.equal(saved.labs.nmap, true);
    assert.equal(saved.exams.nmap.total, 12);
    assert.deepEqual(page.problems, []);
  } finally {
    await page.context().close();
  }
});

await check('Nmap inventory: compare samples offline from the XML lesson on a phone viewport', async () => {
  const page = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    await go(page, 'track/nmap/3');
    await page.getByRole('link', { name: 'Nmap inventory comparison', exact: true }).click();
    await page.getByRole('heading', { name: 'Compare Nmap inventories' }).waitFor();
    const storage = await page.evaluate(() => JSON.stringify(localStorage));
    const requests = [];
    page.on('request', request => requests.push(request.url()));
    await page.getByRole('button', { name: 'Load sample reports' }).click();
    await page.getByRole('button', { name: 'Compare reports' }).click();

    const rows = page.locator('#inventory-table tbody tr');
    assert.deepEqual(await page.locator('#inventory-counts strong').allTextContents(), ['1', '1', '1', '1']);
    const cells = await Promise.all((await rows.all()).map(row => row.locator('td').allTextContents()));
    assert.deepEqual(cells, [
      ['192.0.2.25', '8080/tcp', 'closed', 'filtered', 'Changed'],
      ['192.0.2.25', '8443/tcp', 'open', 'No explicit row', 'Baseline only'],
      ['192.0.2.25', '9443/tcp', 'No explicit row', 'open', 'Follow-up only'],
    ]);
    assert.match(await page.textContent('#inventory-grouped'), /Baseline 3 closed\. Follow-up 3 closed\./);
    assert.equal(await page.locator('#inventory-scope').isVisible(), false);
    await page.getByLabel('Show rows').selectOption('all');
    assert.deepEqual(await rows.first().locator('td').allTextContents(), ['192.0.2.25', '443/tcp', 'open', 'open', 'Unchanged']);
    assert.equal(await rows.count(), 4);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    assert.equal(await page.evaluate(() => JSON.stringify(localStorage)), storage);
    assert.deepEqual(requests, []);

    await page.getByRole('button', { name: 'Clear reports' }).click();
    assert.equal(await page.getByLabel('Baseline XML', { exact: true }).inputValue(), '');
    assert.equal(await page.getByLabel('Follow-up XML', { exact: true }).inputValue(), '');
    assert.equal(await page.locator('#inventory-results').isVisible(), false);
    assert.deepEqual(page.problems, []);
  } finally {
    await page.context().close();
  }
});

await check('Nmap inventory: import XML, normalize IPv6, paginate, and report invalid input', async () => {
  const page = await newPage();
  try {
    await go(page, 'toolkit');
    await page.getByRole('link', { name: 'Compare Nmap inventories', exact: true }).click();
    const ports = Array.from({ length: 42 }, (_, i) => i + 1);
    const scan = (address, scope, state) => `<nmaprun scanner="nmap">
      <scaninfo type="udp" protocol="udp" services="${scope}"/>
      <host><address addrtype="ipv6" addr="${address}"/>
        <ports>${ports.map(port => `<port protocol="udp" portid="${port}"><state state="${state}"/></port>`).join('')}</ports>
      </host></nmaprun>`;
    const baseline = page.getByLabel('Baseline XML', { exact: true });
    const followUp = page.getByLabel('Follow-up XML', { exact: true });
    const compare = page.getByRole('button', { name: 'Compare reports' });
    const status = page.locator('#inventory-status');
    const results = page.locator('#inventory-results');

    await page.getByLabel('Choose baseline XML', { exact: true }).setInputFiles({
      name: 'baseline.xml', mimeType: 'application/xml', buffer: Buffer.from(scan('2001:db8:0:0:0:0:0:1', '1-42', 'open|filtered')),
    });
    await page.getByText('Baseline XML loaded.', { exact: true }).waitFor();
    await followUp.fill(scan('2001:db8::1', '1-43', 'closed'));
    await compare.click();
    assert.deepEqual(await page.locator('#inventory-counts strong').allTextContents(), ['42', '0', '0', '0']);
    assert.match(await page.textContent('#inventory-scope'), /port lists differ/);
    assert.equal(await page.locator('#inventory-table tbody tr').count(), 40);
    await page.getByRole('button', { name: 'Next page' }).click();
    assert.match(await page.textContent('#inventory-range'), /41–42 of 42/);
    assert.equal(await page.locator('#inventory-table tbody tr').count(), 2);
    assert.deepEqual(await page.locator('#inventory-table tbody tr').first().locator('td').allTextContents(), [
      '2001:db8::1', '41/udp', 'open|filtered', 'closed', 'Changed',
    ]);

    for (const [xml, error] of [
      ['<nmaprun scanner="nmap"><host>', /incomplete or malformed/],
      ['<inventory/>', /Choose an Nmap XML/],
      ['<!DOCTYPE nmaprun SYSTEM "nmap.dtd"><nmaprun scanner="nmap"/>', /no custom declarations/],
    ]) {
      await followUp.fill(xml);
      await compare.click();
      assert.match(await status.textContent(), error);
      assert.equal(await results.isVisible(), false);
    }
    assert.match(await baseline.inputValue(), /2001:db8:0:0:0:0:0:1/);
    await page.getByLabel('Choose follow-up XML', { exact: true }).setInputFiles({
      name: 'oversized.xml', mimeType: 'application/xml', buffer: Buffer.alloc(2 * 1024 * 1024 + 1, 32),
    });
    await page.getByText('Follow-up XML. Use an XML report of 2 MiB or less.', { exact: true }).waitFor();
    assert.deepEqual(page.problems, []);
  } finally {
    await page.context().close();
  }
});

await check('Nmap inventory: Android picker callback handles cancellation and ignores an old route request', async () => {
  const page = await newPage();
  try {
    await page.addInitScript(() => {
      window.inventoryRequests = [];
      window.AndroidCourse = { importInventoryReport: id => window.inventoryRequests.push(id) };
    });
    await page.reload();
    await page.locator('.hero').waitFor();
    await go(page, 'inventory');
    const picker = page.getByRole('button', { name: 'Choose baseline XML', exact: true });
    const baseline = page.getByLabel('Baseline XML', { exact: true });
    const compare = page.getByRole('button', { name: 'Compare reports' });
    await picker.click();
    assert.equal(await compare.isDisabled(), true);
    await go(page, 'toolkit');
    await go(page, 'inventory');
    await picker.click();
    await page.evaluate(() => {
      const [stale, current] = window.inventoryRequests;
      window.VictoriousAndroid.receiveInventoryReport(stale, '<nmaprun scanner="nmap"/>', null);
      window.VictoriousAndroid.receiveInventoryReport(current, null, 'cancelled');
    });
    assert.equal(await baseline.inputValue(), '');
    assert.equal(await compare.isDisabled(), false);
    await picker.click();
    await page.evaluate(() => {
      window.VictoriousAndroid.receiveInventoryReport(window.inventoryRequests.at(-1), '<nmaprun scanner="nmap"/>', null);
    });
    await page.getByText('Baseline XML loaded.', { exact: true }).waitFor();
    assert.equal(await baseline.inputValue(), '<nmaprun scanner="nmap"/>');
    assert.deepEqual(page.problems, []);
  } finally {
    await page.context().close();
  }
});

await check('review: a track lesson quiz unlocks spaced-review cards, labelled with the track', async () => {
  const page = await newPage();
  await go(page, 'review');
  await page.waitForSelector('.stats');
  assert.match(await page.textContent('main'), /Review cards unlock as you go/);
  await go(page, 'track/linux/3');
  await page.waitForSelector('form[data-tquiz]');
  const n = await page.locator('form[data-tquiz] fieldset.question').count();
  for (let i = 0; i < n; i++) await page.locator(`input[name="q${i}"]`).first().check();
  await page.click('form[data-tquiz] button[type=submit]');
  await page.waitForSelector('.quiz-summary');
  await go(page, 'review');
  await page.waitForSelector('[data-feature="rv-start"]');
  assert.match(await page.textContent('[data-feature="rv-start"]'), new RegExp(`\\(${Math.min(n, 8)} card`));
  await page.click('[data-feature="rv-start"]');
  await page.waitForSelector('progress');
  assert.match(await page.textContent('main'), /Linux: Beginner to Pro, lesson 3/);
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

await check('tracks: search finds track lessons and a progress backup round-trips track progress', async () => {
  const page = await newPage();
  await go(page, 'search/LUKS');
  await page.waitForSelector('.lesson-list');
  assert.match(await page.textContent('main'), /Academy tracks/);
  await go(page, 'track/arch/2');
  await page.waitForSelector('[data-taction="done"]');
  await page.click('[data-taction="done"]');
  const exported = await page.evaluate(() => {
    const t = JSON.parse(localStorage.getItem('victorious-academy-tracks-v1'));
    return t;
  });
  assert.deepEqual(exported.done.arch, [2]);
  // hostile state must be dropped, not trusted
  await page.evaluate(() => localStorage.setItem('victorious-academy-tracks-v1', JSON.stringify({ done: { arch: [2, 99, 'x'], nope: [1] }, quizzes: { arch: { 2: { answers: [0], score: 99, total: 1 } } }, last: { track: 'arch', n: 500 } })));
  await page.reload(); await page.waitForSelector('main h1');
  await go(page, 'track/arch');
  await page.waitForSelector('.lesson-list');
  assert.match(await page.textContent('main'), /1 read/);
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

await check('quiz engine: instant check, retry missed only, pass marks read, assessments stay plain', async () => {
  const page = await newPage();
  const quiz = await page.evaluate(async () => (await (await fetch('course.json')).json()).lessons[1].quiz);
  await go(page, 'lesson/2');
  await page.waitForSelector('form[data-quiz="2"]');
  const wrong0 = (quiz[0].answer + 1) % quiz[0].options.length;
  await page.check('form[data-quiz="2"] input[name="q0"][value="' + wrong0 + '"]');
  await page.click('[data-qcheck="0"]');
  assert.match(await page.textContent('fieldset[data-q="0"] .q-feedback'), /Not quite[\s\S]*Answer:/);
  for (let i = 1; i < quiz.length; i++) await page.check('form[data-quiz="2"] input[name="q' + i + '"][value="' + quiz[i].answer + '"]');
  await page.click('form[data-quiz="2"] button[type=submit]');
  await page.waitForSelector('[data-qretry]');
  assert.match(await page.textContent('.quiz-summary'), new RegExp((quiz.length - 1) + ' of ' + quiz.length + ' correct'));
  await page.click('[data-qretry]');
  assert.equal(await page.locator('form[data-quiz="2"] fieldset.question:visible').count(), 1);
  assert.equal(await page.isChecked('input[name="q0"][value="' + wrong0 + '"]'), false);
  await page.check('input[name="q0"][value="' + quiz[0].answer + '"]');
  await page.click('form[data-quiz="2"] button[type=submit]');
  await page.waitForSelector('.quiz-summary');
  assert.match(await page.textContent('.quiz-summary'), /100% · passed/);
  assert.equal(await page.locator('form[data-quiz="2"] fieldset.question:visible').count(), quiz.length);
  assert.equal(await page.getAttribute('[data-action=complete]', 'aria-pressed'), 'true');
  const saved = await progress(page);
  assert.ok(saved.completed.includes(2));
  assert.equal(saved.quizzes['2'].score, quiz.length);
  await go(page, 'final');
  await page.waitForSelector('form[data-quiz="final"]');
  assert.equal(await page.locator('form[data-quiz="final"] [data-qcheck]').count(), 0);
  await go(page, 'track/linux/exam');
  await page.waitForSelector('form[data-texam]');
  assert.equal(await page.locator('form[data-texam] [data-qcheck]').count(), 0);
  // a track lesson quiz passed at 100% marks the track lesson read
  const tq = await page.evaluate(async () => (await (await fetch('course.json')).json()).tracks.find(t => t.id === 'git').lessons[0].quiz);
  await go(page, 'track/git/1');
  await page.waitForSelector('form[data-tquiz]');
  for (let i = 0; i < tq.length; i++) await page.check('form[data-tquiz] input[name="q' + i + '"][value="' + tq[i].answer + '"]');
  await page.click('form[data-tquiz] button[type=submit]');
  await page.waitForSelector('.quiz-summary');
  assert.equal(await page.getAttribute('[data-taction="done"]', 'aria-pressed'), 'true');
  const ts = await page.evaluate(() => JSON.parse(localStorage.getItem('victorious-academy-tracks-v1')));
  assert.deepEqual(ts.done.git, [1]);
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

await check('goals: daily goal persists, any study activity counts, next best action links onward', async () => {
  const page = await newPage();
  await page.waitForSelector('.goals-band');
  assert.equal(await page.getAttribute('#next-best-action', 'href'), '#lesson/1');
  await page.selectOption('#daily-goal', '1');
  await page.waitForSelector('#daily-goal option[value="1"][selected]', { state: 'attached' });
  assert.equal((await progress(page)).goal, 1);
  await go(page, 'lesson/1');
  await page.click('[data-action=complete]');
  await go(page, 'home');
  await page.waitForSelector('.goals-band');
  assert.match(await page.textContent('.goals-band'), /1 of 1 study activities today · goal met/);
  assert.match(await page.textContent('.goals-band'), /1 d\s*study streak/);
  assert.equal(await page.getAttribute('#next-best-action', 'href'), '#lesson/2');
  await page.reload(); await page.waitForSelector('.goals-band');
  assert.equal(await page.inputValue('#daily-goal'), '1');
  const p = await progress(page);
  assert.equal(Object.values(p.activity).reduce((a, b) => a + b, 0), 1);
  // a track lab also counts
  await go(page, 'track/git/lab');
  await page.click('[data-taction="lab-done"]');
  assert.equal(Object.values((await progress(page)).activity).reduce((a, b) => a + b, 0), 2);
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

await check('accessibility: text size and spacing persist, focus order through a quiz, every control has a name', async () => {
  const page = await newPage();
  const size = () => page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('main p')).fontSize));
  const before = await size();
  await page.click('#text-btn'); await page.click('#text-btn');
  await page.click('#spacing-btn');
  assert.equal(await page.getAttribute('html', 'data-text'), 'larger');
  assert.equal(await page.getAttribute('html', 'data-spacing'), 'relaxed');
  assert.ok((await size()) > before, 'text got larger');
  assert.match(await page.textContent('#text-btn'), /Larger/);
  await page.reload(); await page.waitForSelector('.hero');
  assert.equal(await page.getAttribute('html', 'data-text'), 'larger');
  assert.equal(await page.getAttribute('html', 'data-spacing'), 'relaxed');
  // focus order: the first Tab reaches the skip link
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.className), 'skip');
  // inside a quiz: radio group, then its Check button, then the next question
  await go(page, 'lesson/3');
  await page.waitForSelector('form[data-quiz="3"]');
  await page.focus('fieldset[data-q="0"] input:first-of-type');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.qcheck), '0');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.closest('fieldset')?.dataset.q), '1');
  // every form control on these routes has an accessible name
  for (const route of ['home', 'lesson/3', 'review', 'drills', 'simulator', 'toolkit', 'glossary', 'progress', 'final', 'track/git/1']) {
    await go(page, route);
    await page.waitForTimeout(60);
    const unnamed = await page.evaluate(() => [...document.querySelectorAll('main input:not([type=hidden]):not([hidden]), main select, main textarea, main button, aside button')]
      .filter(el => !(el.getAttribute('aria-label') || el.labels?.length || el.closest('label') || (el.tagName === 'BUTTON' && el.textContent.trim()) || el.getAttribute('aria-labelledby')))
      .map(el => el.outerHTML.slice(0, 80)));
    assert.deepEqual(unnamed, [], route + ' has unnamed controls');
  }
  assert.ok(await page.locator('form.quiz[aria-label]').count() >= 1);
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

await check('placement and mastery: suggestion from existing questions, meters on progress and track pages', async () => {
  const page = await newPage();
  await page.waitForSelector('.placement-band');
  const qs = await page.evaluate(async () => { const c = await (await fetch('course.json')).json(); return c.levels.map(v => { const ls = c.lessons.filter(l => l.level === v.id); return ls[Math.min(2, ls.length - 1)].quiz[0]; }); });
  await go(page, 'placement');
  await page.waitForSelector('form[data-placement]');
  for (let i = 0; i < qs.length; i++) await page.check('form[data-placement] input[name="q' + i + '"][value="' + (i === 2 ? (qs[i].answer + 1) % qs[i].options.length : qs[i].answer) + '"]');
  await page.click('form[data-placement] button[type=submit]');
  await page.waitForSelector('.quiz-result .flow-band');
  assert.match(await page.textContent('.quiz-result'), /11 of 12 correct[\s\S]*Suggested start: Level 3/);
  assert.equal(await page.getAttribute('.quiz-result a.button', 'href'), '#lesson/13');
  assert.equal((await progress(page)).placement.level, 3);
  await go(page, 'home'); assert.equal(await page.locator('.placement-band').count(), 0);
  await go(page, 'progress');
  await page.waitForSelector('.mastery-list');
  assert.equal(await page.locator('.mastery-list').first().locator('.mastery-row').count(), 12);
  assert.match(await page.textContent('main'), /Mastery by Academy track/);
  await go(page, 'track/git');
  assert.match(await page.textContent('.mastery-row'), /Track mastery[\s\S]*NOT STARTED · 0%/);
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

await check('question types: typed, multi-select and ordering questions render, check, retry and grade', async () => {
  const page = await newPage();
  const fx = JSON.parse(await readFile(join(root, 'tests', 'fixtures', 'question-types.json'), 'utf8'));
  // Serve a course whose lesson 72 quiz is the test fixture (the shipped course has no such questions yet).
  await page.route('**/course.json', async route => { const res = await route.fetch(); const c = await res.json(); c.lessons[71].quiz = fx; await route.fulfill({ response: res, json: c }); });
  await page.reload(); await page.waitForSelector('.hero');
  await go(page, 'lesson/72');
  await page.waitForSelector('form[data-quiz="72"] fieldset[data-type="order"]');
  await page.fill('input[name="q0"]', '64');
  await page.click('[data-qcheck="0"]');
  assert.match(await page.textContent('fieldset[data-q="0"] .q-feedback'), /Not quite[\s\S]*Answer: 62/);
  await page.fill('input[name="q1"]', ' 10.1.2.192 ');
  await page.check('input[name="q2"][value="1"]'); await page.check('input[name="q2"][value="2"]');
  for (let s = 0; s < 4; s++) await page.selectOption('select[name="q3.' + s + '"]', String(s));
  await page.click('form[data-quiz="72"] button[type=submit]');
  await page.waitForSelector('[data-qretry]');
  assert.match(await page.textContent('.quiz-summary'), /3 of 4 correct/);
  await page.click('[data-qretry]');
  assert.equal(await page.locator('form[data-quiz="72"] fieldset.question:visible').count(), 1);
  assert.equal(await page.inputValue('input[name="q0"]'), '');
  await page.fill('input[name="q0"]', '62');
  await page.click('form[data-quiz="72"] button[type=submit]');
  await page.waitForSelector('.quiz-summary');
  assert.match(await page.textContent('.quiz-summary'), /4 of 4 correct · 100% · passed/);
  const saved = await progress(page);
  assert.deepEqual(saved.quizzes['72'].answers, ['62', ' 10.1.2.192 ', [1, 2], [0, 1, 2, 3]]);
  await page.reload(); await page.waitForSelector('form[data-quiz="72"]');
  assert.equal(await page.inputValue('input[name="q0"]'), '62');
  assert.equal(await page.inputValue('select[name="q3.2"]'), '2');
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

await check('notes and mistakes: notes hub searches notes, mistakes notebook lists a wrong answer and reviews it', async () => {
  const page = await newPage();
  const quiz = await page.evaluate(async () => (await (await fetch('course.json')).json()).lessons[3].quiz);
  await go(page, 'lesson/4');
  await page.fill('#lesson-note', 'Remember the switch MAC table');
  await page.click('[data-action=save-note]');
  for (let i = 0; i < quiz.length; i++) await page.check('form[data-quiz="4"] input[name="q' + i + '"][value="' + (i === 0 ? (quiz[0].answer + 1) % quiz[0].options.length : quiz[i].answer) + '"]');
  await page.click('form[data-quiz="4"] button[type=submit]');
  await page.waitForSelector('.quiz-summary');
  await page.click('nav a[href="#notes"]');
  await page.waitForSelector('.mistake-list');
  assert.equal(await page.locator('.mistake').count(), 1);
  assert.match(await page.textContent('.mistake'), new RegExp('Your answer: [\\s\\S]*Answer: '));
  assert.match(await page.textContent('#notes-results'), /switch MAC table/);
  await page.fill('#notes-filter', 'nothing-like-this');
  assert.match(await page.textContent('#notes-results'), /No notes match/);
  await page.fill('#notes-filter', 'mac');
  assert.equal(await page.locator('#notes-results .note-card').count(), 1);
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('[data-action=export-notes]')]);
  assert.equal(download.suggestedFilename(), 'Victorious-Networking-Notes.md');
  await page.click('a[href="#review/mistakes"]');
  await page.waitForSelector('#feature-root .flash');
  assert.match(await page.textContent('#feature-root'), /Card 1 of 1 · Lesson 4/);
  await page.click('[data-feature="rv-choose"][data-i="0"]');
  assert.ok(Object.keys((await progress(page)).srs).includes('q4.0'));
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

await check('practice terminal: simulated commands, a broken-gateway ticket is diagnosed, fixed and checked', async () => {
  const page = await newPage();
  await page.click('nav a[href="#terminal"]');
  await page.waitForSelector('#term-cmd');
  assert.match(await page.textContent('main .alert'), /Simulated/);
  await page.selectOption('#term-scenario', 'gateway');
  const run = async cmd => { await page.fill('#term-cmd', cmd); await page.press('#term-cmd', 'Enter'); };
  await run('ping -c 1 198.51.100.20');
  assert.match(await page.textContent('.term-out'), /Destination Host Unreachable/);
  await page.click('[data-term="check"]');
  assert.match(await page.textContent('.term-result'), /Not fixed yet/);
  await run('ip route');
  await run('sudo ip route del default');
  await run('sudo ip route add default via 192.0.2.1');
  await run('ping -c 1 www.example.com');
  assert.match(await page.textContent('.term-out'), /1 received, 0% packet loss/);
  await page.click('[data-term="check"]');
  assert.match(await page.textContent('.term-result'), /Fixed\./);
  assert.equal(await page.evaluate(() => document.activeElement.id === 'term-cmd' || document.activeElement.dataset.term === 'check'), true);
  await page.reload(); await page.waitForSelector('#term-scenario');
  assert.match(await page.textContent('#term-scenario option[value="gateway"]'), /\(solved\)/);
  await run('clear');
  assert.equal((await page.textContent('.term-out')).trim(), '');
  assert.deepEqual(page.problems, []);
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

await check('practice exams: timed exam from course questions, weak-area report, results and certificate', async () => {
  const page = await newPage();
  await page.click('nav a[href="#exam"]');
  await page.waitForSelector('form[data-exam-form="setup"]');
  assert.match(await page.textContent('main .alert'), /Not an official exam, and not mapped/);
  await page.selectOption('#exam-length', '10');
  await page.selectOption('#exam-minutes', '10');
  await page.click('form[data-exam-form="setup"] button[type=submit]');
  await page.waitForSelector('.exam-timer');
  assert.match(await page.textContent('.exam-timer'), /^(10:00|9:5\d)$/);
  assert.equal(await page.locator('form[data-exam-form="answers"] fieldset').count(), 10);
  for (let i = 0; i < 9; i++) await page.locator('fieldset[data-q="' + i + '"] input').first().check();
  page.once('dialog', d => d.accept());
  await page.click('form[data-exam-form="answers"] button[type=submit]');
  await page.waitForSelector('.mastery-list');
  assert.match(await page.textContent('main h1'), /of 10 · \d+%/);
  assert.match(await page.textContent('main'), /Not answered/);
  await page.click('[data-exam="again"]');
  await page.waitForSelector('form[data-exam-form="setup"]');
  assert.match(await page.textContent('main'), /Recent results[\s\S]*of 10 · 10-minute limit/);
  await page.click('a[href="#certificate"]');
  await page.fill('#cert-name', 'Test Learner');
  await page.click('form[data-exam-form="name"] button[type=submit]');
  await page.waitForSelector('.certificate');
  assert.match(await page.textContent('.certificate'), /Test Learner[\s\S]*Best practice exam, Networking course[\s\S]*not an official certificate/);
  const bg = await page.evaluate(() => getComputedStyle(document.querySelector('.certificate')).backgroundColor);
  assert.notEqual(bg, 'rgb(255, 255, 255)');
  assert.deepEqual(page.problems, [], page.problems.join(' | '));
  await page.context().close();
});

await check('keyboard: skip link, menu escape and focus management on phone', async () => {
  const page = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await page.click('#menu-btn');
  assert.equal(await page.getAttribute('#menu-btn', 'aria-expanded'), 'true');
  await page.keyboard.press('Escape');
  assert.equal(await page.getAttribute('#menu-btn', 'aria-expanded'), 'false');
  await page.screenshot({ path: join(shots, 'home-phone.png') });
  await page.context().close();
});

await check('lesson diagrams: animated, keyboard usable, text fallback, reduced motion, offline only', async () => {
  const page = await newPage();
  const remote = [];
  page.on('request', r => { if (!r.url().startsWith(base) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) remote.push(r.url()); });
  await go(page, '#lesson/5');
  await page.click('[data-card-toggle]');
  await page.waitForSelector('.vdiagram[data-enhanced="true"] .vd-stage');
  assert.equal(await page.getAttribute('.vd-stage', 'aria-hidden'), 'true');
  assert.equal(await page.locator('.vd-stage .vd-layer').count(), 5);
  assert.ok(await page.locator('.vdiagram ol.vd-text li').first().isVisible(), 'the text version stays visible');
  const [stageBg, pageBg] = await page.evaluate(() => [getComputedStyle(document.querySelector('.vd-stage')).backgroundColor, getComputedStyle(document.body).backgroundColor]);
  assert.equal(stageBg, pageBg, 'the diagram uses the theme background (#0B0F1A in dark, the dim variant in dim)');
  assert.notEqual(stageBg, 'rgb(255, 255, 255)');
  await page.focus('.vd-controls button:nth-child(2)');
  await page.keyboard.press('Enter');
  assert.match(await page.textContent('.vd-status'), /^Step 1 of 5: Application data: an HTTP message$/);
  await page.click('.vd-controls button:nth-child(1)');
  await page.waitForTimeout(3600);
  assert.equal(await page.locator('.vd-stage .vd-off').count(), 0);
  await page.screenshot({ path: join(shots, 'diagram-lesson-05.png'), fullPage: false });
  await go(page, '#lesson/18');
  // Lesson 18 is card format now; a remembered card view hides the diagram's card, so switch to Show all.
  if ((await page.textContent('[data-card-toggle]')).trim() === 'Show all') await page.click('[data-card-toggle]');
  await page.waitForSelector('.vdiagram[data-enhanced="true"] .vd-step');
  assert.equal(await page.locator('.vd-step.vd-message').count(), 6);
  assert.deepEqual(await page.locator('.vd-party').allTextContents(), ['Client', 'Server 192.0.2.1']);
  await go(page, '#lesson/10');
  if ((await page.textContent('[data-card-toggle]')).trim() === 'Show all') await page.click('[data-card-toggle]');
  await page.waitForSelector('.vdiagram[data-enhanced="true"] .vd-step');
  assert.equal(await page.locator('.vd-step.vd-note').count(), 2);
  assert.ok(await page.evaluate(() => [...document.scripts].some(s => s.src.endsWith('app.js'))));
  assert.ok(await page.evaluate(() => performance.getEntriesByType('resource').some(e => e.name.endsWith('/vendor/anime/anime.esm.min.js'))), 'anime.js loads from the bundle');
  assert.deepEqual(remote, [], 'no request leaves the app');
  assert.deepEqual(page.problems, [], page.problems.join(' | '));
  await page.context().close();

  const still = await newPage({ reducedMotion: 'reduce' });
  await go(still, '#lesson/5');
  await still.click('[data-card-toggle]');
  await still.waitForSelector('.vdiagram[data-enhanced="true"]');
  await still.click('.vd-controls button:nth-child(1)');
  assert.match(await still.textContent('.vd-status'), /Animation is off/);
  assert.equal(await still.locator('.vd-stage .vd-off').count(), 0, 'reduced motion shows the finished diagram');
  assert.deepEqual(still.problems, [], still.problems.join(' | '));
  await still.context().close();

  const noLib = await newPage();
  await noLib.route('**/vendor/anime/anime.esm.min.js', r => r.abort());
  await go(noLib, '#lesson/5');
  await noLib.click('[data-card-toggle]');
  await noLib.waitForSelector('.vdiagram[data-enhanced="true"]');
  assert.ok(await noLib.locator('.vdiagram ol.vd-text li').first().isVisible(), 'without the library the text and a static diagram remain');
  await noLib.context().close();
});

await check('lesson 22 NAT lab: drag and menus place devices, flows show the recorded translation, offline only', async () => {
  const page = await newPage();
  const remote = [];
  page.on('request', r => { if (!r.url().startsWith(base) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) remote.push(r.url()); });
  await go(page, '#lesson/22');
  // Lesson 22 is card format now; a remembered card view hides the NAT lab's card, so switch to Show all.
  if ((await page.textContent('[data-card-toggle]')).trim() === 'Show all') await page.click('[data-card-toggle]');
  await page.waitForSelector('.vnatlab[data-enhanced="true"] canvas');
  assert.equal(await page.getAttribute('.vnat-stage', 'aria-hidden'), 'true');
  assert.ok(await page.locator('.vnatlab table').first().isVisible(), 'the text tables stay visible');
  const sends = page.locator('.vnat-actions button', { hasText: 'Send from' });
  assert.equal(await sends.first().isDisabled(), true, 'sending waits until every device is placed');
  // Drag Client 1 with the mouse onto the first inside position.
  await page.locator('.vnat-stage').scrollIntoViewIfNeeded();
  const [from, to] = await page.evaluate(() => {
    const st = globalThis.Konva.stages[0], box = st.container().getBoundingClientRect();
    const n = st.findOne('.device-c1').getAbsolutePosition();
    const s = st.findOne('.slot-in1').getAbsolutePosition();
    return [[box.left + n.x + 20, box.top + n.y + 20], [box.left + s.x + 20, box.top + s.y + 20]];
  });
  await page.mouse.move(...from); await page.mouse.down(); await page.mouse.move(to[0], to[1], { steps: 8 }); await page.mouse.up();
  await page.waitForTimeout(400);
  assert.match(await page.textContent('.vnat-status'), /Client 1 placed on the inside network/);
  // A wrong placement from the keyboard menu is refused with a reason.
  const menus = page.locator('.vnat-menu select');
  await menus.nth(1).selectOption('rt');
  assert.match(await page.textContent('.vnat-status'), /Client 2 does not go there/);
  await menus.nth(1).selectOption('in2');
  await menus.nth(2).selectOption('rt');
  await menus.nth(3).selectOption('wan');
  assert.match(await page.textContent('.vnat-status'), /Everything is in place/);
  assert.equal(await sends.first().isDisabled(), false);
  await page.click('.vnat-actions button:has-text("Send from Client 2")');
  await page.waitForFunction(() => /^1\. Client 2 sends/.test(document.querySelector('.vnat-status').textContent), null, { timeout: 12000 });
  const said = await page.textContent('.vnat-status');
  assert.match(said, /10\.30\.0\.12:45539 → 198\.51\.100\.20:8080[\s\S]*198\.51\.100\.1:35877[\s\S]*198\.51\.100\.20:8080 → 10\.30\.0\.12:45539/);
  await page.screenshot({ path: join(shots, 'natlab-lesson-22.png') });
  assert.deepEqual(remote, [], 'no request leaves the app');
  assert.deepEqual(page.problems, [], page.problems.join(' | '));
  await page.context().close();

  const still = await newPage({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await go(still, '#lesson/22');
  // Lesson 22 is card format now; a remembered card view hides the NAT lab's card, so switch to Show all.
  if ((await still.textContent('[data-card-toggle]')).trim() === 'Show all') await still.click('[data-card-toggle]');
  await still.waitForSelector('.vnatlab[data-enhanced="true"] canvas');
  const m = still.locator('.vnat-menu select');
  for (const [i, v] of [[0, 'in1'], [1, 'in2'], [2, 'rt'], [3, 'wan']]) await m.nth(i).selectOption(v);
  await still.click('.vnat-actions button:has-text("unsolicited")');
  await still.waitForFunction(() => /^1\. The outside host tries/.test(document.querySelector('.vnat-status').textContent), null, { timeout: 4000 });
  assert.match(await still.textContent('.vnat-status'), /refuses the connection itself/);
  assert.deepEqual(still.problems, [], still.problems.join(' | '));
  await still.context().close();

  const noLib = await newPage();
  await noLib.route('**/vendor/konva/konva.min.js', r => r.abort());
  await go(noLib, '#lesson/22');
  // Lesson 22 is card format now; a remembered card view hides the NAT lab's card, so switch to Show all.
  if ((await noLib.textContent('[data-card-toggle]')).trim() === 'Show all') await noLib.click('[data-card-toggle]');
  await noLib.waitForSelector('.vnatlab[data-enhanced="no-canvas"]');
  assert.ok(await noLib.locator('.vnatlab table').first().isVisible(), 'without Konva the text tables remain');
  await noLib.context().close();
});


await check('phase 0 style pilot: card view, Show all toggle, topology/predict/steps/compare/fault-finder widgets, isolated microcheck storage, intact end quizzes', async () => {
  const page = await newPage();
  const remote = [];
  page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:') && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) remote.push(r.url()); });

  // Core Lesson 1: card view, topology toggle, inline microcheck, isolated storage, intact 6-question end quiz
  await go(page, 'lesson/1');
  await page.waitForSelector('.card-bar');
  assert.match(await page.textContent('.card-counter'), /Card 1 of 9/);
  assert.equal(await page.locator('.lesson-card:visible').count(), 1);
  assert.equal(await page.locator('form[data-quiz="1"] fieldset.question').count(), 6);

  // Next card -> Try it topology
  await page.click('[data-card-next]');
  assert.match(await page.textContent('.card-counter'), /Card 2 of 9/);
  await page.waitForSelector('.vb-topology');
  await page.click('.vb-link-btn:has-text("Upstream link")');
  const topoText = await page.textContent('.vb-topo-tests');
  assert.match(topoText, /Phone → Printer \(local\)\s*REACHABLE/);
  assert.match(topoText, /Phone → Website \(internet\)\s*BLOCKED/);

  // Next card -> inline microcheck (single)
  await page.click('[data-card-next]');
  await page.check('.vb-microcheck input[type="radio"][value="0"]');
  await page.click('.vb-microcheck .vb-check-btn');
  assert.match(await page.textContent('.vb-microcheck .vb-feedback'), /Correct\./);

  // Verify isolated storage: card/microcheck state is in victorious-academy-cards-v1, NOT in core quiz scores
  const storageCheck = await page.evaluate(() => ({
    cards: JSON.parse(localStorage.getItem('victorious-academy-cards-v1') || 'null'),
    core: JSON.parse(localStorage.getItem('victorious-networking-progress-v1') || 'null'),
  }));
  assert.equal(storageCheck.cards.blocks['core:1']['l1-c3q'].ok, true);
  assert.deepEqual(storageCheck.core.quizzes, {});

  // Show all toggle reveals every card and persists across reload
  await page.click('[data-card-toggle]');
  assert.equal(await page.locator('.lesson-card:visible').count(), 9);
  await page.reload();
  await page.waitForSelector('.card-bar');
  assert.equal(await page.locator('.lesson-card:visible').count(), 9);
  await page.click('[data-card-toggle]'); // back to Card view

  // Core Lesson 21: predict, steps, typed numeric microcheck (47), fault-finder, intact 10-question end quiz
  await go(page, 'lesson/21');
  await page.waitForSelector('.card-bar');
  assert.equal(await page.locator('form[data-quiz="21"] fieldset.question').count(), 10);
  await page.click('[data-card-toggle]'); // Show all to test widgets cleanly
  await page.click('.vb-predict .vb-choice[data-opt="1"]');
  assert.match(await page.textContent('.vb-predict .vb-feedback'), /Spot on\./);
  await page.click('.vb-steps .vb-next');
  assert.match(await page.textContent('.vb-steps .vb-badge'), /STEP 2 OF 5/);
  await page.fill('[data-id="l21-c6q"] .vb-input', '47');
  await page.click('[data-id="l21-c6q"] .vb-check-btn');
  assert.match(await page.textContent('[data-id="l21-c6q"] .vb-feedback'), /Correct\./);
  await page.click('[data-id="l21-c7"] .vb-choice[data-opt="1"]');
  assert.match(await page.textContent('[data-id="l21-c7"] .vb-feedback'), /Found it\./);

  // ESP32 Track Lesson 1: compare tabs, microcheck, intact 6-question end quiz
  await go(page, 'track/esp32/1');
  await page.waitForSelector('.card-bar');
  assert.equal(await page.locator('form[data-tquiz] fieldset.question').count(), 6);
  await page.click('.vb-compare [data-idx="3"]');
  assert.match(await page.textContent('.vb-compare-card'), /ESP32-S2[\s\S]*None/);

  assert.deepEqual(remote, [], 'no network request leaves the app');
  assert.deepEqual(page.problems, [], page.problems.join(' | '));
  await page.context().close();
});

await check('phase 1 ESP32 room sensor: card lessons render widgets, kept quizzes stay 6 questions, new lesson quiz grades', async () => {
  const page = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const remote = [];
  page.on('request', r => { if (!r.url().startsWith(base) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) remote.push(r.url()); });
  await go(page, 'track/esp32/2');
  await page.waitForSelector('.card-bar');
  await page.click('[data-card-toggle]');
  await page.waitForSelector('.vblock[data-id="esp2-c2s"] .vb-steps-head');
  assert.equal(await page.locator('form[data-tquiz="esp32/2"] fieldset[data-q]').count(), 6, 'lesson 2 keeps its 6-question quiz');
  await go(page, 'track/esp32/12');
  await page.waitForSelector('.card-bar');
  if (!(await page.locator('[data-id="esp12-c4f"]').isVisible())) await page.click('[data-card-toggle]');
  const ff = page.locator('[data-id="esp12-c4f"]');
  await ff.locator('.vb-choice[data-opt="1"]').click();
  assert.match(await ff.locator('.vb-feedback').textContent(), /Found it\./);
  await go(page, 'track/esp32/lab');
  assert.match(await page.locator('main').innerText(), /not verified on physical ESP32 hardware/i);
  assert.deepEqual(remote, [], 'no request leaves the app');
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

await check('rewrite wave 1 batch 1 (core lessons 2-6): card view, widgets, and intact 6-question quizzes', async () => {
  const page = await newPage({ viewport: { width: 390, height: 844 } });
  const remote = [];
  page.on('request', r => { if (!r.url().startsWith(base) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) remote.push(r.url()); });

  // Lesson 2: typed numeric microcheck (40) + intact 6-question end quiz
  await go(page, 'lesson/2');
  await page.waitForSelector('.card-bar');
  assert.equal(await page.locator('form[data-quiz="2"] fieldset.question').count(), 6);
  await page.click('[data-card-toggle]'); // Show all
  await page.fill('[data-id="l2-c3q"] .vb-input', '40');
  await page.click('[data-id="l2-c3q"] .vb-check-btn');
  assert.match(await page.textContent('[data-id="l2-c3q"] .vb-feedback'), /Correct\./);

  // Lesson 3: compare tabs + fault-finder + intact 6-question end quiz
  await go(page, 'lesson/3');
  await page.waitForSelector('.card-bar');
  assert.equal(await page.locator('form[data-quiz="3"] fieldset.question').count(), 6);
  await page.click('[data-id="l3-c4"] [data-idx="1"]');
  assert.match(await page.textContent('[data-id="l3-c4"] .vb-compare-card'), /Optical Fiber/);
  await page.click('[data-id="l3-c6"] .vb-choice[data-opt="1"]');
  assert.match(await page.textContent('[data-id="l3-c6"] .vb-feedback'), /Found it\./);

  // Lesson 4: custom topology link toggle keeps LAN reachable while blocking Internet + intact 6-question quiz
  await go(page, 'lesson/4');
  await page.waitForSelector('.card-bar');
  assert.equal(await page.locator('form[data-quiz="4"] fieldset.question').count(), 6);
  await page.click('[data-id="l4-c2"] .vb-link-btn[data-link="3"]'); // disconnect WAN / NAT
  const topoText = await page.textContent('[data-id="l4-c2"] .vb-topo-tests');
  assert.match(topoText, /Local LAN[\s\S]*REACHABLE/);
  assert.match(topoText, /Internet[\s\S]*BLOCKED/);

  // Lesson 5: animated stack diagram + typed numeric MSS (1460) + steps + intact 6-question quiz
  await go(page, 'lesson/5');
  await page.waitForSelector('.card-bar');
  assert.equal(await page.locator('form[data-quiz="5"] fieldset.question').count(), 6);
  assert.ok((await page.locator('.vdiagram').count()) >= 1, 'lesson 5 keeps animated stack diagram');
  await page.fill('[data-id="l5-c5q"] .vb-input', '1460');
  await page.click('[data-id="l5-c5q"] .vb-check-btn');
  assert.match(await page.textContent('[data-id="l5-c5q"] .vb-feedback'), /Correct\./);

  // Lesson 6: checklist + predict + intact 6-question quiz
  await go(page, 'lesson/6');
  await page.waitForSelector('.card-bar');
  assert.equal(await page.locator('form[data-quiz="6"] fieldset.question').count(), 6);
  await page.click('[data-id="l6-c2"] .vb-choice[data-opt="1"]');
  assert.match(await page.textContent('[data-id="l6-c2"] .vb-feedback'), /Spot on\./);
  await page.click('[data-id="l6-c6b"] input[type="checkbox"][data-i="0"]');
  assert.equal(await page.locator('[data-id="l6-c6b"] input[type="checkbox"]:checked').count(), 1);

  // Verify dim theme stays dark (no white background) on rewritten lesson
  await page.click('#menu-btn');
  await page.click('#theme-btn');
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const sum = bg.match(/\d+/g).slice(0, 3).reduce((a, b) => a + Number(b), 0);
  assert.ok(sum < 240, 'dim theme body stays dark: ' + bg);

  assert.deepEqual(remote, [], 'no network request leaves the app');
  assert.deepEqual(page.problems, [], page.problems.join(' | '));
  await page.context().close();
});

await check('rewrite wave 1 batch 2 (core lessons 7-12): card view, widgets, lesson 10 ARP diagram, and intact 6-question quizzes', async () => {
  const page = await newPage({ viewport: { width: 390, height: 844 } });
  const remote = [];
  page.on('request', r => { if (!r.url().startsWith(base) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) remote.push(r.url()); });
  for (const id of [7, 8, 9, 10, 11, 12]) {
    await go(page, 'lesson/' + id);
    await page.waitForSelector('.card-bar');
    assert.equal(await page.locator(`form[data-quiz="${id}"] fieldset.question`).count(), 6, `lesson ${id} keeps its 6-question end quiz`);
  }

  // Lesson 8: typed network address microcheck
  await go(page, 'lesson/8');
  if ((await page.textContent('[data-card-toggle]')).trim() === 'Show all') await page.click('[data-card-toggle]');
  await page.fill('[data-id="l8-c4q"] .vb-input', '10.4.8.192');
  await page.click('[data-id="l8-c4q"] .vb-check-btn');
  assert.match(await page.textContent('[data-id="l8-c4q"] .vb-feedback'), /Correct\./);

  // Lesson 10: keeps its animated ARP exchange diagram, and the STALE microcheck grades
  await go(page, 'lesson/10');
  if ((await page.textContent('[data-card-toggle]')).trim() === 'Show all') await page.click('[data-card-toggle]');
  assert.ok((await page.locator('.vdiagram[data-kind="exchange"]').count()) >= 1, 'lesson 10 keeps animated ARP exchange diagram');
  await page.click('[data-id="l10-c5q"] .vb-radio input[value="1"]');
  await page.click('[data-id="l10-c5q"] .vb-check-btn');
  assert.match(await page.textContent('[data-id="l10-c5q"] .vb-feedback'), /Correct\./);

  // Lesson 12: typed solicited-node multicast microcheck
  await go(page, 'lesson/12');
  if ((await page.textContent('[data-card-toggle]')).trim() === 'Show all') await page.click('[data-card-toggle]');
  await page.fill('[data-id="l12-c6q"] .vb-input', 'ff02::1:ff00:20');
  await page.click('[data-id="l12-c6q"] .vb-check-btn');
  assert.match(await page.textContent('[data-id="l12-c6q"] .vb-feedback'), /Correct\./);

  assert.deepEqual(remote, [], 'no network request leaves the app');
  assert.deepEqual(page.problems, [], page.problems.join(' | '));
  await page.context().close();
});

await check('rewrite wave 1 batch 3 (core lessons 13-18, Level 3): card view, widgets, lesson 18 DHCP diagram, level gate, and intact end quizzes', async () => {
  const page = await newPage({ viewport: { width: 390, height: 844 } });
  const remote = [];
  page.on('request', r => { if (!r.url().startsWith(base) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) remote.push(r.url()); });
  const showAll = async () => { if ((await page.textContent('[data-card-toggle]')).trim() === 'Show all') await page.click('[data-card-toggle]'); };
  const quizCounts = { 13: 8, 14: 8, 15: 8, 16: 8, 17: 9, 18: 9 };
  for (const id of [13, 14, 15, 16, 17, 18]) {
    await go(page, 'lesson/' + id);
    await page.waitForSelector('.card-bar');
    assert.equal(await page.locator(`form[data-quiz="${id}"] fieldset.question`).count(), quizCounts[id], `lesson ${id} keeps its ${quizCounts[id]}-question end quiz`);
  }

  // Lesson 13: predict grades, and the learn/flood/relearn steps widget renders
  await go(page, 'lesson/13');
  await showAll();
  await page.click('[data-id="l13-c2"] .vb-choice[data-opt="1"]');
  assert.match(await page.textContent('[data-id="l13-c2"] .vb-feedback'), /floods the frame/);
  assert.ok((await page.locator('[data-id="l13-c7"] .vb-step-pill').count()) === 4, 'lesson 13 steps widget has 4 steps');

  // Lesson 14: fault-finder finds the dropped VLAN 30 on the trunk
  await go(page, 'lesson/14');
  await showAll();
  await page.click('[data-id="l14-c7"] .vb-choice[data-opt="0"]');
  assert.match(await page.textContent('[data-id="l14-c7"] .vb-feedback'), /Found it\./);

  // Lesson 15: single-flow bond microcheck
  await go(page, 'lesson/15');
  await showAll();
  await page.click('[data-id="l15-c6q"] .vb-radio input[value="1"]');
  await page.click('[data-id="l15-c6q"] .vb-check-btn');
  assert.match(await page.textContent('[data-id="l15-c6q"] .vb-feedback'), /Correct\./);

  // Lesson 18: typed T1 microcheck (14,400), animated DHCP diagram and the Level 3 gate stay
  await go(page, 'lesson/18');
  await showAll();
  await page.fill('[data-id="l18-c4q"] .vb-input', '14400');
  await page.click('[data-id="l18-c4q"] .vb-check-btn');
  assert.match(await page.textContent('[data-id="l18-c4q"] .vb-feedback'), /Correct\./);
  await page.waitForSelector('.vdiagram[data-kind="exchange"][data-enhanced="true"] .vd-step');
  assert.equal(await page.locator('.vd-step.vd-message').count(), 6, 'lesson 18 keeps its six-frame animated DHCP diagram');
  assert.ok(await page.getByRole('heading', { name: 'Level 3 gate' }).count() === 1, 'lesson 18 keeps the Level 3 gate');

  assert.deepEqual(remote, [], 'no network request leaves the app');
  assert.deepEqual(page.problems, [], page.problems.join(' | '));
  await page.context().close();
});

await check('Phase 1 Part 2 Raspberry Pi dashboard: card lessons, widgets, microcheck, and capstone lab (offline only)', async () => {
  const page = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const remote = [];
  page.on('request', r => { if (!r.url().startsWith(base) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) remote.push(r.url()); });
  try {
    // Converted headless lesson 2 keeps its 6-question quiz in card view
    await go(page, 'track/raspberry-pi/2');
    await page.waitForSelector('.card-bar');
    assert.equal(await page.locator('form[data-tquiz="raspberry-pi/2"] fieldset.question').count(), 6);

    // New lesson 8: card view + Show all + microcheck interaction
    await go(page, 'track/raspberry-pi/8');
    await page.waitForSelector('.card-bar');
    if ((await page.textContent('[data-card-toggle]')).trim() === 'Show all') await page.click('[data-card-toggle]');
    assert.ok((await page.locator('.vblock').count()) >= 4, 'Pi lesson 8 has >= 4 vblocks');
    await page.click('[data-id="pi8-c3q"] .vb-radio input[value="0"]');
    await page.click('[data-id="pi8-c3q"] .vb-check-btn');
    assert.match(await page.textContent('[data-id="pi8-c3q"] .vb-feedback'), /Correct\./);

    // New lesson 12: LAN-only topology widget
    await go(page, 'track/raspberry-pi/12');
    await page.waitForSelector('.card-bar');
    if ((await page.textContent('[data-card-toggle]')).trim() === 'Show all') await page.click('[data-card-toggle]');
    await page.locator('.vblock[data-type="topology"]').waitFor();

    // Capstone lab: Room sensor dashboard & backup/restore + Answer key
    await go(page, 'track/raspberry-pi/lab');
    const labText = await page.textContent('main');
    assert.match(labText, /Room\s+sensor dashboard & backup\/restore\s+capstone/);
    assert.match(labText, /Answer key/);

    assert.deepEqual(remote, [], 'no network request leaves the app');
    assert.deepEqual(page.problems, [], page.problems.join(' | '));
  } finally {
    await page.context().close();
  }
});

await check('rewrite wave 1 batch 4 (core lessons 19-24, Level 4): card view, widgets, lesson 22 NAT lab diagram, level 4 gate, and intact end quizzes', async () => {
  const page = await newPage({ viewport: { width: 390, height: 844 } });
  const remote = [];
  page.on('request', r => { if (!r.url().startsWith(base) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) remote.push(r.url()); });
  const showAll = async () => { if ((await page.textContent('[data-card-toggle]')).trim() === 'Show all') await page.click('[data-card-toggle]'); };
  const quizCounts = { 19: 10, 20: 10, 21: 10, 22: 9, 23: 10, 24: 10 };
  for (const id of [19, 20, 21, 22, 23, 24]) {
    await go(page, 'lesson/' + id);
    await page.waitForSelector('.card-bar');
    assert.equal(await page.locator(`form[data-quiz="${id}"] fieldset.question`).count(), quizCounts[id], `lesson ${id} keeps its ${quizCounts[id]}-question end quiz`);
  }

  // Lesson 19: predict grades, ordered lookup microcheck
  await go(page, 'lesson/19');
  await showAll();
  await page.click('[data-id="l19-c2"] .vb-choice[data-opt="1"]');
  assert.match(await page.textContent('[data-id="l19-c2"] .vb-feedback'), /explicit negative answer/);

  // Lesson 20: fault-finder separates a refusal from silence
  await go(page, 'lesson/20');
  await showAll();
  await page.click('[data-id="l20-c7"] .vb-choice[data-opt="1"]');
  assert.match(await page.textContent('[data-id="l20-c7"] .vb-feedback'), /Found it\./);

  // Lesson 22: CGNAT microcheck, and the Konva NAT lab still renders with its text tables
  await go(page, 'lesson/22');
  await showAll();
  await page.click('[data-id="l22-c5q"] .vb-radio input[value="0"]');
  await page.click('[data-id="l22-c5q"] .vb-check-btn');
  assert.match(await page.textContent('[data-id="l22-c5q"] .vb-feedback'), /Correct\./);
  await page.waitForSelector('.vnatlab[data-enhanced="true"] canvas');
  assert.equal(await page.locator('.vnatlab table').count(), 2, 'lesson 22 keeps both NAT lab text tables');

  // Lesson 23: display-filter microcheck
  await go(page, 'lesson/23');
  await showAll();
  await page.click('[data-id="l23-c3q"] .vb-radio input[value="2"]');
  await page.click('[data-id="l23-c3q"] .vb-check-btn');
  assert.match(await page.textContent('[data-id="l23-c3q"] .vb-feedback'), /Correct\./);

  // Lesson 24: typed 1,472 microcheck, decision-tree steps, and the Level 4 gate stays
  await go(page, 'lesson/24');
  await showAll();
  await page.fill('[data-id="l24-c5q"] .vb-input', '1472');
  await page.click('[data-id="l24-c5q"] .vb-check-btn');
  assert.match(await page.textContent('[data-id="l24-c5q"] .vb-feedback'), /Correct\./);
  assert.equal(await page.locator('[data-id="l24-c3"] .vb-step-pill').count(), 8, 'lesson 24 decision tree has 8 steps');
  assert.equal(await page.getByRole('heading', { name: 'Level 4 gate' }).count(), 1, 'lesson 24 keeps the Level 4 gate');

  assert.deepEqual(remote, [], 'no network request leaves the app');
  assert.deepEqual(page.problems, [], page.problems.join(' | '));
  await page.context().close();
});

await check('Phase 1 Homelab & Self-Hosting: lessons 1, 10 and capstone lab render offline on phone viewport', async () => {
  const page = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const remote = [];
  page.on('request', r => { if (!r.url().startsWith(base) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) remote.push(r.url()); });
  try {
    const showAll = async () => { if ((await page.textContent('[data-card-toggle]')).trim() === 'Show all') await page.click('[data-card-toggle]'); };

    await go(page, 'track/homelab/1');
    await page.waitForSelector('.card-bar');
    await showAll();
    assert.equal(await page.locator('form[data-tquiz] fieldset.question').count(), 5);
    await page.click('[data-id="hl1-c2"] .vb-choice[data-opt="1"]');
    assert.match(await page.textContent('[data-id="hl1-c2"] .vb-feedback'), /Idle power draw/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no horizontal overflow on lesson 1');

    await go(page, 'track/homelab/10');
    await page.waitForSelector('.card-bar');
    await showAll();
    assert.equal(await page.locator('form[data-tquiz] fieldset.question').count(), 5);
    await page.click('[data-id="hl10-c4"] .vb-choice[data-opt="1"]');
    assert.match(await page.textContent('[data-id="hl10-c4"] .vb-feedback'), /Found it\./);

    await go(page, 'track/homelab/lab');
    await page.waitForSelector('[data-taction="lab-done"]');
    assert.match(await page.textContent('.reader-body'), /desk-checked \/ simulated,\s+not verified on physical homelab hardware/);
    assert.match(await page.textContent('.reader-body'), /Answer key/);

    assert.deepEqual(remote, [], 'no network request leaves the app');
    assert.deepEqual(page.problems, [], page.problems.join(' | '));
  } finally {
    await page.context().close();
  }
});

await browser.close(); server.close();
console.log(results.join('\n'));
console.log(`\n${results.length - failures}/${results.length} passed; screenshots in ${shots}`);
process.exit(failures ? 1 : 0);
