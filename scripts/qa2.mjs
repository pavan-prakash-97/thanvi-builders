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

async function makePage(viewport) {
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
  await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle', timeout: 120000 });
  await page.waitForTimeout(3600);
  return page;
}

async function scrollTo(page, selector, offset = 0) {
  await page.evaluate(
    ({ sel, off }) => {
      const element = document.querySelector(sel);
      if (!element) return;
      window.scrollTo({ top: element.offsetTop + off, behavior: 'instant' });
    },
    { sel: selector, off: offset },
  );
  await page.waitForTimeout(1100);
}

const desktop = await makePage({ width: 1440, height: 1000 });
await desktop.screenshot({ path: `${out}/v2-hero.png` });

const overflowDesktop = await desktop.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
  height: document.documentElement.scrollHeight,
}));

const brokenImages = await desktop.evaluate(() =>
  [...document.images].filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.src),
);

// Navigation scroll test.
await desktop.locator('.nav__links a', { hasText: 'Services' }).click();
await desktop.waitForTimeout(1600);
const navTest = await desktop.evaluate(() => ({
  scrollY: window.scrollY,
  servicesTop: document.querySelector('#services').getBoundingClientRect().top,
}));

// Screenshot lower sections.
await scrollTo(desktop, '#projects', 650);
await desktop.screenshot({ path: `${out}/v2-projects-grid.png` });

// Project filtering.
await scrollTo(desktop, '#projects', 0);
await desktop.locator('.project-filter', { hasText: 'Commercial' }).click();
await desktop.waitForTimeout(800);
const filteredCount = await desktop.locator('.project-card').count();
await desktop.screenshot({ path: `${out}/v2-projects-filtered.png` });

// Project modal.
await desktop.locator('.project-card').first().click();
await desktop.waitForTimeout(800);
const modalVisible = await desktop.locator('.project-modal__panel').isVisible();
await desktop.screenshot({ path: `${out}/v2-project-modal.png` });
await desktop.keyboard.press('Escape');
await desktop.waitForTimeout(700);
const modalClosed = (await desktop.locator('.project-modal__panel').count()) === 0;

// Reset filter.
await desktop.locator('.project-filter', { hasText: 'All Work' }).click();
await desktop.waitForTimeout(500);

await scrollTo(desktop, '#why-us', 700);
await desktop.screenshot({ path: `${out}/v2-why-bottom.png` });

await scrollTo(desktop, '#process', 550);
await desktop.screenshot({ path: `${out}/v2-process-detail.png` });

await scrollTo(desktop, '#contact', 600);
await desktop.screenshot({ path: `${out}/v2-contact-lower.png` });

// Form validation.
await desktop.locator('.contact-form button[type="submit"]').click();
await desktop.waitForTimeout(500);
const validationErrors = await desktop.locator('.field__error').count();
await desktop.screenshot({ path: `${out}/v2-contact-validation.png` });

// Fill and submit.
await desktop.fill('#contact-name', 'Aarav Mehta');
await desktop.fill('#contact-email', 'aarav@example.com');
await desktop.fill('#contact-phone', '+91 98765 43210');
await desktop.selectOption('#contact-service', { index: 1 });
await desktop.fill(
  '#contact-details',
  'A residential project with a focus on concrete, daylight, and a quiet courtyard.',
);
await desktop.locator('.contact-consent').click();
await desktop.locator('.contact-form button[type="submit"]').click();
await desktop.waitForTimeout(1500);
const successVisible = await desktop.locator('.contact-success').isVisible();
const storedInquiries = await desktop.evaluate(
  () => JSON.parse(localStorage.getItem('thanvi-inquiries') || '[]').length,
);
await desktop.screenshot({ path: `${out}/v2-contact-success.png` });

// Mobile.
const mobile = await makePage({ width: 390, height: 844 });
await mobile.screenshot({ path: `${out}/v2-mobile-hero.png` });
const overflowMobile = await mobile.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
  height: document.documentElement.scrollHeight,
}));

await mobile.locator('.nav__burger').click();
await mobile.waitForTimeout(900);
const menuVisible = await mobile.locator('.menu').isVisible();
await mobile.screenshot({ path: `${out}/v2-mobile-menu.png` });
await mobile.locator('.menu__links a', { hasText: 'About Us' }).click();
await mobile.waitForTimeout(1500);
const menuClosed = (await mobile.locator('.menu').count()) === 0;

await scrollTo(mobile, '#start', 0);
await mobile.screenshot({ path: `${out}/v2-mobile-cta.png` });

await scrollTo(mobile, '#contact', 400);
await mobile.screenshot({ path: `${out}/v2-mobile-form.png` });

// Tablet check.
const tablet = await makePage({ width: 834, height: 1000 });
const overflowTablet = await tablet.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
}));
await scrollTo(tablet, '#why-us', 0);
await tablet.screenshot({ path: `${out}/v2-tablet-why.png` });
await scrollTo(tablet, '#projects', 0);
await tablet.screenshot({ path: `${out}/v2-tablet-projects.png` });

console.log(
  JSON.stringify(
    {
      errors,
      overflowDesktop,
      overflowMobile,
      overflowTablet,
      brokenImages,
      navTest,
      filteredCount,
      modalVisible,
      modalClosed,
      validationErrors,
      successVisible,
      storedInquiries,
      menuVisible,
      menuClosed,
    },
    null,
    2,
  ),
);

await browser.close();
