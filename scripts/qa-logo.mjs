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
  page.on('requestfailed', (request) => {
    if (!request.url().startsWith('data:')) {
      errors.push(`REQUEST ${viewport.width}: ${request.url()} ${request.failure()?.errorText}`);
    }
  });
  await page.goto('http://127.0.0.1:4173', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForSelector('.hero__video');
  await page.waitForTimeout(4500);
  return page;
}

const desktop = await setup({ width: 1440, height: 900 });
const logoState = await desktop.evaluate(() => {
  const logo = document.querySelector('.nav__brand .brand-lockup');
  const light = document.querySelector('.nav__brand .brand-lockup__logo--light');
  const dark = document.querySelector('.nav__brand .brand-lockup__logo--dark');
  return {
    lightClass: logo?.classList.contains('brand-lockup--light'),
    lightOpacity: getComputedStyle(light).opacity,
    darkOpacity: getComputedStyle(dark).opacity,
    width: logo?.getBoundingClientRect().width,
    height: logo?.getBoundingClientRect().height,
    lightLoaded: light?.naturalWidth,
    darkLoaded: dark?.naturalWidth,
    navHeight: document.querySelector('.nav__inner')?.getBoundingClientRect().height,
  };
});
await desktop.screenshot({ path: `${out}/logo-hero.png` });

await desktop.evaluate(() => window.scrollTo({ top: 1750, behavior: 'instant' }));
await desktop.waitForTimeout(1400);
const scrolledLogo = await desktop.evaluate(() => {
  const logo = document.querySelector('.nav__brand .brand-lockup');
  const light = document.querySelector('.nav__brand .brand-lockup__logo--light');
  const dark = document.querySelector('.nav__brand .brand-lockup__logo--dark');
  return {
    lightClass: logo?.classList.contains('brand-lockup--light'),
    lightOpacity: getComputedStyle(light).opacity,
    darkOpacity: getComputedStyle(dark).opacity,
    navSolid: document.querySelector('.nav')?.classList.contains('nav--solid'),
  };
});
await desktop.screenshot({ path: `${out}/logo-scrolled.png` });

await desktop.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
await desktop.waitForTimeout(1200);
await desktop.screenshot({ path: `${out}/logo-footer.png` });

const mobile = await setup({ width: 390, height: 844 });
await mobile.screenshot({ path: `${out}/logo-mobile-hero.png` });
await mobile.locator('.nav__burger').click();
await mobile.waitForTimeout(900);
await mobile.screenshot({ path: `${out}/logo-mobile-menu.png` });
const overflow = await mobile.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
}));

console.log(JSON.stringify({ errors, logoState, scrolledLogo, overflow }, null, 2));
await browser.close();
