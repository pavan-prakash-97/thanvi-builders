import { chromium } from 'playwright-core';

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
  await page.goto('http://127.0.0.1:4173', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForTimeout(3200);
  await page.locator('#projects').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);

  const layout = await page.evaluate(() => {
    const grid = document.querySelector('.projects__grid');
    const gridRect = grid.getBoundingClientRect();
    const style = getComputedStyle(grid);
    return {
      columns: style.gridTemplateColumns,
      rows: style.gridTemplateRows,
      overflow: document.documentElement.scrollWidth > window.innerWidth,
      cards: [...grid.querySelectorAll('.project-card')].map((card) => {
        const rect = card.getBoundingClientRect();
        return {
          title: card.querySelector('h3')?.textContent,
          x: Math.round(rect.left - gridRect.left),
          y: Math.round(rect.top - gridRect.top),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        };
      }),
    };
  });
  await page.locator('.projects__grid').screenshot({ path: `qa/projects-grid-${name}.png` });
  await context.close();
  return layout;
}

const desktop = await inspect('desktop', { width: 1440, height: 1000 });
const tablet = await inspect('tablet', { width: 834, height: 1000 }, true);
const mobile = await inspect('mobile', { width: 390, height: 844 }, true);

console.log(JSON.stringify({ desktop, tablet, mobile }, null, 2));
await browser.close();
