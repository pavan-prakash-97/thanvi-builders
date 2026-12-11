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

async function open(viewport, mobile = false) {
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
  await page.waitForTimeout(3800);
  return { context, page };
}

async function scrollToAbout(page, offset) {
  await page.evaluate((topOffset) => {
    const frame = document.querySelector('.about__image-frame');
    window.scrollTo({
      top: frame.getBoundingClientRect().top + window.scrollY - topOffset,
      behavior: 'instant',
    });
  }, offset);
  await page.waitForTimeout(2200);
}

async function state(page) {
  return page.evaluate(() => {
    const video = document.querySelector('.about__video');
    const frame = document.querySelector('.about__image-frame').getBoundingClientRect();
    const title = document.querySelector('.about__title').getBoundingClientRect();
    const inset = document.querySelector('.about__inset').getBoundingClientRect();
    const values = document.querySelector('.about__values');
    const columns = getComputedStyle(values).gridTemplateColumns.split(' ').filter(Boolean).length;
    return {
      paused: video.paused,
      loop: video.loop,
      muted: video.muted,
      currentTime: video.currentTime,
      duration: video.duration,
      readyState: video.readyState,
      poster: video.getAttribute('poster'),
      objectFit: getComputedStyle(video).objectFit,
      hasControl: Boolean(document.querySelector('.about__video-control')),
      frameTop: Math.round(frame.top),
      titleTop: Math.round(title.top),
      topDelta: Math.round(title.top - frame.top),
      insetBelowFrame: Math.round(inset.bottom - frame.bottom),
      valueColumns: columns,
      valuesWidth: Math.round(values.getBoundingClientRect().width),
      overflow: document.documentElement.scrollWidth > window.innerWidth,
    };
  });
}

const desktop = await open({ width: 1440, height: 1000 });
await scrollToAbout(desktop.page, 150);
const desktopState = await state(desktop.page);
await desktop.page.screenshot({ path: `${out}/about-video-desktop.png` });
await desktop.page.evaluate(() => {
  const values = document.querySelector('.about__values');
  window.scrollTo({
    top: values.getBoundingClientRect().top + window.scrollY - 160,
    behavior: 'instant',
  });
});
await desktop.page.waitForTimeout(800);
await desktop.page.screenshot({ path: `${out}/about-values-desktop.png` });

await desktop.page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
await desktop.page.waitForTimeout(800);
const offscreen = await desktop.page.evaluate(
  () => document.querySelector('.about__video').paused,
);
await scrollToAbout(desktop.page, 150);
const returned = await state(desktop.page);

const tablet = await open({ width: 834, height: 1000 }, true);
await scrollToAbout(tablet.page, 100);
const tabletState = await state(tablet.page);
await tablet.page.screenshot({ path: `${out}/about-video-tablet.png` });
await tablet.page.evaluate(() => {
  const values = document.querySelector('.about__values');
  window.scrollTo({
    top: values.getBoundingClientRect().top + window.scrollY - 120,
    behavior: 'instant',
  });
});
await tablet.page.waitForTimeout(700);
await tablet.page.screenshot({ path: `${out}/about-values-tablet.png` });

const mobile = await open({ width: 390, height: 844 }, true);
await scrollToAbout(mobile.page, 110);
const mobileState = await state(mobile.page);
await mobile.page.screenshot({ path: `${out}/about-video-mobile.png` });
await mobile.page.evaluate(() => {
  const values = document.querySelector('.about__values');
  window.scrollTo({
    top: values.getBoundingClientRect().top + window.scrollY - 100,
    behavior: 'instant',
  });
});
await mobile.page.waitForTimeout(700);
await mobile.page.screenshot({ path: `${out}/about-values-mobile.png` });

console.log(
  JSON.stringify(
    {
      errors,
      desktop: desktopState,
      resumed: returned,
      offscreenPaused: offscreen,
      tablet: tabletState,
      mobile: mobileState,
    },
    null,
    2,
  ),
);
await desktop.context.close();
await tablet.context.close();
await mobile.context.close();
await browser.close();
