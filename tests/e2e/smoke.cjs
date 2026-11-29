/**
 * Ujian E2E asas (Playwright, Chromium pra-pasang). Jalankan: npm run e2e
 * Melancarkan pelayan dev sendiri pada port 5175.
 */
const { spawn } = require('node:child_process');
const { chromium, devices } = require('playwright');

const URL = 'http://localhost:5175/';

async function waitUp() {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(URL)).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('Pelayan dev tidak bermula');
}

const phase = (p) => p.evaluate(() => window.__game?.state.phase);

async function run() {
  const b = await chromium.launch();
  const errors = [];
  const ctx = await b.newContext(devices['Pixel 7']);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await p.goto(URL);
  await p.evaluate(() => localStorage.setItem('congkak-legend:settings', '{"speed":"instant"}'));
  await p.reload();

  // Dua pemain: mula serentak
  await p.getByRole('button', { name: 'Dua Pemain' }).click();
  await p.getByRole('button', { name: 'Mula Bermain' }).click();
  if ((await p.locator('button.pit.selectable').count()) !== 14)
    throw new Error('2P: 14 lubang sepatutnya boleh dipilih');
  await p.locator('button.pit.selectable').first().click();
  await p.locator('button.pit.selectable').last().click();
  await p.waitForTimeout(500);
  if ((await phase(p)) === undefined) throw new Error('2P: tiada permainan');
  await p.getByRole('button', { name: 'Menu' }).click();
  await p.getByRole('button', { name: 'Keluar' }).click();

  // Lawan AI hingga tamat, dengan muat semula di tengah jalan
  await p.getByRole('button', { name: 'Lawan AI' }).click();
  await p.getByText('Pantas', { exact: true }).click();
  await p
    .locator('li.char')
    .filter({ hasText: 'Mak Intan' })
    .getByRole('button', { name: 'CABAR' })
    .click();
  let reloaded = false;
  for (let k = 0; k < 1500; k++) {
    const ph = await phase(p);
    if (ph === 'gameOver') break;
    if (k === 40 && !reloaded) {
      reloaded = true;
      await p.reload();
      await p.getByRole('button', { name: 'Sambung Permainan' }).click();
      continue;
    }
    if (ph === 'roundOver' && !(await p.evaluate(() => window.__game.animating))) {
      await p.waitForTimeout(300);
      await p.getByRole('button', { name: 'Pusingan Seterusnya' }).click({ timeout: 5000 });
      await p.waitForTimeout(300);
      continue;
    }
    const s = p.locator('button.pit.selectable');
    if (await s.count())
      await s
        .first()
        .click({ timeout: 2000 })
        .catch(() => {});
    await p.waitForTimeout(80);
  }
  if ((await phase(p)) !== 'gameOver') throw new Error('AI: permainan tidak tamat');
  await p.getByRole('button', { name: 'Menu Utama' }).click();
  if (await p.getByRole('button', { name: 'Sambung Permainan' }).count())
    throw new Error('Save tidak dipadam selepas tamat');
  await b.close();
  if (errors.length) throw new Error(`Ralat konsol:\n${errors.join('\n')}`);
}

const server = spawn('npx', ['vite', '--port', '5175', '--strictPort', '--bypass-lock'], {
  stdio: 'ignore',
  detached: true,
});
waitUp()
  .then(run)
  .then(() => console.log('E2E lulus ✓'))
  .catch((e) => {
    console.error('E2E GAGAL:', e.message);
    process.exitCode = 1;
  })
  .finally(() => process.kill(-server.pid));
