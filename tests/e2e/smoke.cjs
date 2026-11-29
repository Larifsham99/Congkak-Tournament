/**
 * Ujian E2E (Playwright, Chromium pra-pasang). Jalankan: npm run e2e
 * Melancarkan pelayan dev sendiri pada port 5175. Emulasi telefon (Pixel 7).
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
const btn = (p, name) => p.getByRole('button', { name, exact: true });

async function dismissRewards(p) {
  for (let i = 0; i < 20; i++) {
    const h = btn(p, 'Hebat!');
    if (!(await h.count())) return;
    await p.waitForTimeout(250);
    await h.click();
    await p.waitForTimeout(250);
  }
}

let page;
function step(name, fn) {
  console.log('→', name);
  return fn().catch(async (e) => {
    await page?.screenshot({ path: 'e2e-failure.png' }).catch(() => {});
    throw new Error(`[${name}] ${e.message}`);
  });
}

let browser;
async function run() {
  const b = await chromium.launch();
  browser = b;
  const errors = [];
  const ctx = await b.newContext(devices['Pixel 7']);
  const p = await ctx.newPage();
  page = p;
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await p.goto(URL);
  await p.evaluate(() =>
    localStorage.setItem('congkak-legend:settings', '{"speed":"instant","music":0}'),
  );
  await p.reload();

  await step('selamat datang', async () => {
    await p.getByPlaceholder('Nama anda').fill('Ujian');
    await btn(p, 'Mula Tutorial').click();
  });

  await step('tutorial', async () => {
    for (let k = 0; k < 30; k++) {
      const sel = p.locator('button.pit.selectable');
      if (await sel.count()) {
        await sel.first().click();
        await p.waitForTimeout(4500);
      }
      if (await btn(p, 'Selesai').count()) break;
      await btn(p, 'Seterusnya').click({ timeout: 8000 });
    }
    await btn(p, 'Selesai').click();
    await dismissRewards(p);
  });

  await step('dua pemain', async () => {
    await btn(p, 'Dua Pemain').click();
    await btn(p, 'Mula Bermain').click();
    if ((await p.locator('button.pit.selectable').count()) !== 14)
      throw new Error('14 lubang sepatutnya boleh dipilih');
    await p.locator('button.pit.selectable').first().click();
    await p.locator('button.pit.selectable').last().click();
    await p.waitForTimeout(500);
    await btn(p, 'Menu').click();
    await p.waitForTimeout(300);
    await btn(p, 'Keluar').click();
    await p.waitForTimeout(400);
    await btn(p, 'Keluar').click();
    await p.waitForTimeout(300);
  });

  await step('roda bertuah & mod bebas', async () => {
    await btn(p, 'Roda Bertuah').click();
    await p.getByRole('tab', { name: 'Sejarah' }).click();
    await p.getByText('Mod bebas', { exact: false }).first().click();
    await p.getByRole('tab', { name: 'Roda Bertuah' }).click();
    await btn(p, 'PUTAR RODA').click();
    await p.waitForTimeout(4800);
    await dismissRewards(p);
    if (!(await btn(p, 'Terima Lawan').count())) throw new Error('tiada keputusan roda');
    await p.getByRole('tab', { name: 'Pilih Sendiri' }).click();
  });

  await step('lawan Mak Intan hingga tamat (dengan sambung)', async () => {
    await p
      .locator('li.char')
      .filter({ hasText: 'Mak Intan' })
      .getByRole('button', { name: 'CABAR' })
      .click();
    await p.getByText('Pantas', { exact: true }).click();
    await btn(p, 'Terima Cabaran!').click();
    let reloaded = false;
    for (let k = 0; k < 1500; k++) {
      const ph = await phase(p);
      if (ph === 'gameOver') break;
      if (k === 30 && !reloaded) {
        reloaded = true;
        await p.reload();
        await dismissRewards(p);
        await btn(p, 'Sambung Permainan').click();
        continue;
      }
      if (ph === 'roundOver' && !(await p.evaluate(() => window.__game.animating))) {
        await p.waitForTimeout(300);
        await btn(p, 'Pusingan Seterusnya').click({ timeout: 5000 });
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
    if ((await phase(p)) !== 'gameOver') throw new Error('permainan tidak tamat');
    await p.waitForTimeout(400);
    await btn(p, 'Menu Utama').click();
    await dismissRewards(p);
    if (await btn(p, 'Sambung Permainan').count())
      throw new Error('save tidak dipadam selepas tamat');
  });

  await step('statistik direkod', async () => {
    await btn(p, 'Scoreboard').click();
    await p.getByRole('tab', { name: 'Sejarah' }).click();
    if (!(await p.getByText('Lawan Mak Intan').count()))
      throw new Error('sejarah perlawanan kosong');
    await btn(p, 'Kembali').click();
  });

  await step('skrin lain dibuka tanpa ralat', async () => {
    for (const name of ['Level & Cabaran', 'Profil', 'Koleksi Tema', 'Pencapaian', 'Tetapan']) {
      await btn(p, name).first().click();
      await p.waitForTimeout(250);
      await btn(p, 'Kembali').click();
      await p.waitForTimeout(200);
    }
    const sw = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (sw > 0) throw new Error(`limpahan mendatar ${sw}px`);
  });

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
  .finally(async () => {
    await browser?.close().catch(() => {});
    process.kill(-server.pid);
  });
