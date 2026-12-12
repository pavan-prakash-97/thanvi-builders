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

async function inspect(name, viewport, mobile = false) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    ...(mobile ? { isMobile: true, hasTouch: true } : {}),
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(`PAGE ${name}: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`CONSOLE ${name}: ${message.text()}`);
  });

  await page.goto('http://127.0.0.1:4173/?view=redesign', {
    waitUntil: 'domcontentloaded',
    timeout: 120000,
  });
  await page.waitForTimeout(3800);

  const sections = await page.evaluate(() => {
    const ids = ['rd-about', 'rd-services', 'rd-project', 'rd-contact'];
    return ids.map((id) => {
      const el = document.getElementById(id);
      const rect = el?.getBoundingClientRect();
      return {
        id,
        exists: Boolean(el),
        height: rect ? Math.round(rect.height) : 0,
        heading: document.querySelector(`#${id} h2`)?.textContent?.trim() ?? null,
      };
    });
  });

  const nav = await page.evaluate(() =>
    [...document.querySelectorAll('.rd-nav__links a')].map((a) => ({
      label: a.textContent.trim(),
      href: a.getAttribute('href'),
    })),
  );

  for (const id of ['rd-about', 'rd-services', 'rd-project', 'rd-contact']) {
    await page.evaluate((target) => {
      const el = document.getElementById(target);
      window.scrollTo({ top: el.offsetTop - 80, behavior: 'instant' });
    }, id);
    await page.waitForTimeout(500);
    await page.locator(`#${id}`).screenshot({ path: `${out}/redesign-${id}-${name}.png` });
  }

  const layout = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > window.innerWidth,
    contactInFooter: Boolean(document.querySelector('.rd-footer#rd-contact')),
    navLinks: document.querySelectorAll('.rd-nav__links a').length,
    mobileLinks: document.querySelectorAll('.rd-menu nav a').length,
    services: document.querySelectorAll('.rd-service').length,
    serviceImages: [...document.querySelectorAll('.rd-service__image')].filter(
      (img) => img.complete && img.naturalWidth > 0,
    ).length,
    projects: document.querySelectorAll('.rd-work-card').length,
    values: document.querySelectorAll('.rd-value').length,
  }));

  await context.close();
  return { sections, nav, layout };
}

const desktop = await inspect('desktop', { width: 1440, height: 1000 });
const tablet = await inspect('tablet', { width: 834, height: 1000 }, true);
const mobile = await inspect('mobile', { width: 390, height: 844 }, true);

console.log(JSON.stringify({ errors, desktop, tablet, mobile }, null, 2));
await browser.close();
