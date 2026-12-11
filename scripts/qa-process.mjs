import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const out = 'qa';
await mkdir(out, { recursive: true });
const errors = [];
const expected = [
  'stage-consultation',
  'service-planning',
  'stage-estimate',
  'service-construction',
  'stage-inspection',
  'stage-handover',
];

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.on('pageerror', (error) => errors.push(`PAGE: ${error.message}`));
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(`CONSOLE: ${message.text()}`);
});
page.on('requestfailed', (request) => {
  if (!request.url().startsWith('data:')) {
    errors.push(`REQUEST: ${request.url()} ${request.failure()?.errorText}`);
  }
});

await page.goto('http://127.0.0.1:4173', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForTimeout(3800);
await page.locator('#process').scrollIntoViewIfNeeded();
await page.waitForTimeout(1000);

const stages = [];
for (let index = 0; index < expected.length; index += 1) {
  await page.locator('.process-step').nth(index).click();
  await page.waitForTimeout(900);
  const state = await page.evaluate(() => {
    const image = document.querySelector('.process__detail-bg');
    const title = document.querySelector('.process__detail h3');
    return {
      title: title?.textContent,
      background: image ? getComputedStyle(image).backgroundImage : null,
      imageBox: image?.getBoundingClientRect().toJSON(),
    };
  });
  stages.push({ ...state, expected: expected[index] });
  await page.locator('.process__detail').screenshot({
    path: `${out}/process-stage-${index + 1}.png`,
  });
}

console.log(JSON.stringify({ errors, stages }, null, 2));
await browser.close();
