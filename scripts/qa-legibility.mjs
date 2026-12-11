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

async function setup(viewport) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  page.on('pageerror', (error) => errors.push(`PAGE ${viewport.width}: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`CONSOLE ${viewport.width}: ${message.text()}`);
  });
  await page.goto('http://127.0.0.1:4173', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForSelector('.hero__video');
  await page.waitForTimeout(4300);
  return page;
}

async function shot(page, selector, yOffset, file) {
  await page.evaluate(
    ({ sel, y }) => {
      const element = document.querySelector(sel);
      window.scrollTo({ top: (element?.offsetTop ?? 0) + y, behavior: 'instant' });
    },
    { sel: selector, y: yOffset },
  );
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${out}/${file}` });
}

const desktop = await setup({ width: 1440, height: 900 });
await desktop.screenshot({ path: `${out}/type-hero.png` });
await shot(desktop, '#services', 0, 'type-services.png');
await shot(desktop, '#projects', 0, 'type-projects.png');
await shot(desktop, '#contact', 0, 'type-contact.png');
await shot(desktop, '.footer', -120, 'type-footer.png');

const desktopMetrics = await desktop.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
  navBrandWidth: document.querySelector('.nav__brand')?.getBoundingClientRect().width,
  navLinksWidth: document.querySelector('.nav__links')?.getBoundingClientRect().width,
  navActionsRight: document.querySelector('.nav__actions')?.getBoundingClientRect().right,
  viewportRight: window.innerWidth,
}));

const tablet = await setup({ width: 1024, height: 900 });
await tablet.screenshot({ path: `${out}/type-tablet-hero.png` });
const tabletMetrics = await tablet.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
}));

const mobile = await setup({ width: 390, height: 844 });
await mobile.screenshot({ path: `${out}/type-mobile-hero.png` });
await shot(mobile, '#services', 0, 'type-mobile-services.png');
await shot(mobile, '#contact', 0, 'type-mobile-contact.png');
const mobileMetrics = await mobile.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
  heroContentBottom: document.querySelector('.hero__content')?.getBoundingClientRect().bottom,
  heroViewport: window.innerHeight,
}));

console.log(
  JSON.stringify({ errors, desktopMetrics, tabletMetrics, mobileMetrics }, null, 2),
);
await browser.close();
