import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const out = 'qa';
await mkdir(out, { recursive: true });
const errors = [];
const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
});

async function boot(viewport, mobile = false) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    ...(mobile ? { isMobile: true, hasTouch: true } : {}),
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(`PAGE ${viewport.width}: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`CONSOLE ${viewport.width}: ${message.text()}`);
  });
  await page.goto('http://127.0.0.1:4173', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForTimeout(3600);
  return { context, page };
}

async function scrollToCompare(page) {
  await page.evaluate(() => {
    const compare = document.querySelector('.compare');
    window.scrollTo({
      top: compare.getBoundingClientRect().top + window.scrollY - 180,
      behavior: 'instant',
    });
  });
  await page.waitForTimeout(1400);
}

const desktop = await boot({ width: 1440, height: 1000 });
await scrollToCompare(desktop.page);
const initial = await desktop.page.evaluate(() => {
  const compare = document.querySelector('.compare');
  const rect = compare.getBoundingClientRect();
  const quote = document.querySelector('.why__quote').getBoundingClientRect();
  const quoteText = document.querySelector('.why__quote p');
  const quoteTextRect = quoteText.getBoundingClientRect();
  const quoteLineHeight = parseFloat(getComputedStyle(quoteText).lineHeight);
  const items = [...document.querySelectorAll('.why-item')];
  const lastItem = items.at(-1).getBoundingClientRect();
  return {
    role: compare.getAttribute('role'),
    now: compare.getAttribute('aria-valuenow'),
    valueText: compare.getAttribute('aria-valuetext'),
    width: Math.round(rect.width),
    height: Math.round(rect.height),
    aspectRatio: Number((rect.width / rect.height).toFixed(3)),
    quoteBelowLastStrength: quote.top >= lastItem.bottom,
    quoteTop: Math.round(quote.top),
    lastStrengthBottom: Math.round(lastItem.bottom),
    quoteWidth: Math.round(quote.width),
    quoteLines: Math.max(1, Math.round(quoteTextRect.height / quoteLineHeight)),
    beforeSrc: document.querySelector('.compare__before').currentSrc,
    afterSrc: document.querySelector('.compare__after img').currentSrc,
    overflow: document.documentElement.scrollWidth > window.innerWidth,
  };
});
await desktop.page.screenshot({ path: `${out}/material-slider-desktop.png` });

const box = await desktop.page.locator('.compare').boundingBox();
await desktop.page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
await desktop.page.mouse.down();
await desktop.page.mouse.move(box.x + box.width * 0.72, box.y + box.height * 0.5, { steps: 8 });
await desktop.page.mouse.up();
await desktop.page.waitForTimeout(300);
const afterDrag = await desktop.page.evaluate(() => {
  const compare = document.querySelector('.compare');
  const after = document.querySelector('.compare__after');
  return {
    now: compare.getAttribute('aria-valuenow'),
    clipPath: after.style.clipPath,
  };
});
await desktop.page.screenshot({ path: `${out}/material-slider-after-drag.png` });

await desktop.page.locator('.compare').focus();
await desktop.page.keyboard.press('ArrowLeft');
await desktop.page.keyboard.press('ArrowLeft');
await desktop.page.waitForTimeout(200);
const afterKeyboard = await desktop.page.evaluate(() => ({
  now: document.querySelector('.compare').getAttribute('aria-valuenow'),
  active: document.activeElement?.className,
}));

const mobile = await boot({ width: 390, height: 844 }, true);
await scrollToCompare(mobile.page);
const mobileState = await mobile.page.evaluate(() => {
  const compare = document.querySelector('.compare');
  const rect = compare.getBoundingClientRect();
  return {
    now: compare.getAttribute('aria-valuenow'),
    width: Math.round(rect.width),
    height: Math.round(rect.height),
    overflow: document.documentElement.scrollWidth > window.innerWidth,
  };
});
await mobile.page.screenshot({ path: `${out}/material-slider-mobile.png` });

console.log(
  JSON.stringify({ errors, initial, afterDrag, afterKeyboard, mobileState }, null, 2),
);
await desktop.context.close();
await mobile.context.close();
await browser.close();
