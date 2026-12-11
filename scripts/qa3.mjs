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

const desktop = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
desktop.on('pageerror', (e) => errors.push(`PAGE: ${e.message}`));
desktop.on('console', (m) => m.type() === 'error' && errors.push(`CONSOLE: ${m.text()}`));
await desktop.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle', timeout: 120000 });
await desktop.waitForTimeout(3300);

await desktop.locator('#start').scrollIntoViewIfNeeded();
await desktop.waitForTimeout(1200);
await desktop.screenshot({ path: `${out}/v3-cta.png` });

await desktop.locator('.metrics').scrollIntoViewIfNeeded();
await desktop.waitForTimeout(1200);
await desktop.screenshot({ path: `${out}/v3-metrics.png` });

await desktop.locator('#process').scrollIntoViewIfNeeded();
await desktop.waitForTimeout(800);
await desktop.locator('.process-step').nth(3).click();
await desktop.locator('.process__detail').scrollIntoViewIfNeeded();
await desktop.waitForTimeout(1200);
await desktop.screenshot({ path: `${out}/v3-process-build.png` });

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
mobile.on('pageerror', (e) => errors.push(`MOBILE PAGE: ${e.message}`));
mobile.on('console', (m) => m.type() === 'error' && errors.push(`MOBILE CONSOLE: ${m.text()}`));
await mobile.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle', timeout: 120000 });
await mobile.waitForTimeout(3300);
await mobile.locator('#start').scrollIntoViewIfNeeded();
await mobile.waitForTimeout(1100);
await mobile.screenshot({ path: `${out}/v3-mobile-cta.png` });

await mobile.locator('#contact').scrollIntoViewIfNeeded();
await mobile.waitForTimeout(900);
await mobile.locator('.contact-form button[type="submit"]').click();
await mobile.waitForTimeout(500);
await mobile.locator('.contact-consent').scrollIntoViewIfNeeded();
await mobile.waitForTimeout(500);
await mobile.screenshot({ path: `${out}/v3-mobile-validation.png` });

// Confirm success flow on mobile.
await mobile.fill('#contact-name', 'Nisha Rao');
await mobile.fill('#contact-email', 'nisha@example.com');
await mobile.fill('#contact-phone', '+91 99887 77665');
await mobile.selectOption('#contact-service', { index: 3 });
await mobile.fill('#contact-details', 'A boutique commercial interior and facade renovation.');
await mobile.locator('.contact-consent').click();
await mobile.locator('.contact-form button[type="submit"]').click();
await mobile.waitForTimeout(1400);
await mobile.locator('.contact-success').scrollIntoViewIfNeeded();
await mobile.waitForTimeout(400);
await mobile.screenshot({ path: `${out}/v3-mobile-success.png` });

console.log(JSON.stringify({ errors }, null, 2));
await browser.close();
