// shoot.js — screenshot runner for "A Letter for the Lighthouse" (scratch
// tooling, not part of the entry). Serves game/ on port 8083, loads each
// ?shot= preset in real Chromium, waits for window.__shotReady, and saves
// a 1280x720 JPEG under screenshots/. Also runs a full play-through smoke
// test with real clicks to prove the game is completable.
const { chromium } = require('playwright-core');
const fs = require('fs');
const { spawn } = require('child_process');

const ENTRY = '/home/hatch/workspace/makefun-point-and-click-20261206-v2';
const PORT = 8083;
const BASE = `http://localhost:${PORT}/`;
const shots = JSON.parse(fs.readFileSync(`${ENTRY}/shots.json`, 'utf8'));

async function waitForServer(url, tries) {
  for (let i = 0; i < tries; i += 1) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 300));
  }
  return false;
}

(async () => {
  const server = spawn('node', ['serve.ts', '--port', String(PORT)], { cwd: ENTRY, stdio: ['ignore', 'pipe', 'pipe'] });
  let serverLog = '';
  server.stdout.on('data', (d) => { serverLog += d; });
  server.stderr.on('data', (d) => { serverLog += d; });
  try {
    if (!(await waitForServer(BASE, 40))) throw new Error(`server did not start: ${serverLog}`);
    console.log('server up:', serverLog.trim());
    const browser = await chromium.launch({
      executablePath: '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
      args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--disable-gpu-sandbox'],
    });
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    const external = [];
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
    page.on('requestfailed', (r) => errors.push(`reqfail: ${r.url()}`));
    page.on('request', (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith('data:')) external.push(r.url()); });
    for (const shot of shots) {
      errors.length = 0;
      external.length = 0;
      const url = BASE + shot.query;
      console.log(`--- ${shot.name} <- ${url}`);
      await page.goto(url, { waitUntil: 'load', timeout: 60000 });
      await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 30000 });
      await page.waitForTimeout(250);
      if (errors.length) console.log('  ERRORS:', errors.join(' | '));
      if (external.length) console.log('  EXTERNAL REQUESTS:', external.join(' | '));
      const out = `${ENTRY}/screenshots/${shot.name}`;
      await page.screenshot({ path: out, type: 'jpeg', quality: 88 });
      console.log(`  saved ${out} (${fs.statSync(out).size} bytes)`);
    }
    // Full play-through with real clicks: letter -> stamp -> token -> lamp
    // oil -> flame -> ferry -> key -> door -> bell -> letter to Ada.
    errors.length = 0;
    async function advanceDialogue() {
      for (let i = 0; i < 8; i += 1) {
        if (!(await page.isVisible('#dialogue'))) return;
        await page.click('#dialogue', { timeout: 1000 });
        await page.waitForTimeout(350);
      }
    }
    const clickAt = async (x, y, label) => {
      await advanceDialogue();
      await page.mouse.click(x, y);
      await page.waitForTimeout(3200);
      await advanceDialogue();
      console.log(`  played: ${label}`);
    };
    await page.goto(BASE, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(500);
    await page.click('#begin-button');
    await page.waitForTimeout(3600);
    await advanceDialogue();
    await clickAt(1000, 200, 'take letter from pigeonholes');
    await clickAt(660, 150, 'look at clock (stamp glints)');
    await clickAt(660, 150, 'take stamp');
    await clickAt(510, 360, 'talk to Heddle');
    await clickAt(510, 360, 'talk to Heddle again (token)');
    // Select stamp (slot 2) then click Heddle to hand it over.
    await page.click('.slot:nth-child(2)');
    await page.waitForTimeout(300);
    await clickAt(510, 360, 'give stamp to Heddle');
    await clickAt(690, 390, 'take oil lamp');
    await clickAt(1225, 430, 'exit to square');
    await clickAt(880, 530, 'fill lamp at barrel');
    // Select lamp (slot 3) then click brazier.
    await page.click('.slot:nth-child(3)');
    await page.waitForTimeout(300);
    await clickAt(330, 500, 'light lamp at brazier');
    await clickAt(1050, 480, 'talk to Bram / cross');
    await page.waitForTimeout(1500);
    await clickAt(880, 565, 'take key from doormat');
    // Select key (slot 3) then click door.
    await page.click('.slot:nth-child(3)');
    await page.waitForTimeout(300);
    await clickAt(880, 520, 'unlock lighthouse door');
    await page.waitForTimeout(1500);
    await clickAt(335, 445, 'ring the bell');
    // Select letter (slot 1) then click Ada.
    await page.click('.slot:nth-child(1)');
    await page.waitForTimeout(300);
    await clickAt(645, 480, 'give letter to Ada');
    await page.waitForTimeout(2500);
    const endingVisible = await page.isVisible('#ending');
    console.log('  play-through ending visible:', endingVisible);
    console.log('  play-through errors:', errors.length ? errors.join(' | ') : 'none');
    console.log('  play-through external:', external.length ? external.join(' | ') : 'none');
    await page.screenshot({ path: '/tmp/letter-play-smoke.jpg', type: 'jpeg', quality: 85 });
    console.log('  play smoke frame saved /tmp/letter-play-smoke.jpg');
    await browser.close();
  } finally {
    server.kill();
  }
})().catch((e) => { console.error('SHOOT FAILED:', e); process.exit(1); });
