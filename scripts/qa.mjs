import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const out = 'qa';
await mkdir(out, { recursive: true });

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
  args: ['--disable-gpu-sandbox', '--no-sandbox'],
});

const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (error) => errors.push(`PAGE: ${error.message}`));
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(`CONSOLE: ${message.text()}`);
});
page.on('requestfailed', (request) => errors.push(`REQUEST: ${request.url()} ${request.failure()?.errorText}`));

await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle', timeout: 120000 });
await page.waitForTimeout(3800);
await page.screenshot({ path: `${out}/desktop-hero.png` });

const sections = ['about', 'services', 'projects', 'why-us', 'process', 'start', 'contact'];
for (const id of sections) {
  await page.evaluate((sectionId) => {
    document.querySelector(`#${sectionId}`)?.scrollIntoView({ block: 'start' });
  }, id);
  await page.waitForTimeout(1400);
  await page.screenshot({ path: `${out}/desktop-${id}.png` });
}

await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
await page.waitForTimeout(1000);
await page.screenshot({ path: `${out}/desktop-footer.png` });

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
mobile.on('pageerror', (error) => errors.push(`MOBILE PAGE: ${error.message}`));
mobile.on('console', (message) => {
  if (message.type() === 'error') errors.push(`MOBILE CONSOLE: ${message.text()}`);
});
await mobile.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle', timeout: 120000 });
await mobile.waitForTimeout(3800);
await mobile.screenshot({ path: `${out}/mobile-hero.png` });
for (const id of ['about', 'services', 'projects', 'why-us', 'process', 'start', 'contact']) {
  await mobile.evaluate((sectionId) => {
    document.querySelector(`#${sectionId}`)?.scrollIntoView({ block: 'start' });
  }, id);
  await mobile.waitForTimeout(900);
  await mobile.screenshot({ path: `${out}/mobile-${id}.png` });
}
await mobile.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
await mobile.waitForTimeout(700);
await mobile.screenshot({ path: `${out}/mobile-footer.png` });

console.log(JSON.stringify({ errors, url: page.url() }, null, 2));
await browser.close();
