import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const out = 'qa';
await mkdir(out, { recursive: true });
const errors = [];

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'],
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
  await page.waitForTimeout(5000);
  return page;
}

const desktop = await setup({ width: 1440, height: 900 });
const initial = await desktop.evaluate(() => {
  const video = document.querySelector('.hero__video');
  const track = document.querySelector('.hero-track');
  return {
    videoDuration: video?.duration,
    videoTime: video?.currentTime,
    videoPaused: video?.paused,
    videoMuted: video?.muted,
    videoReadyState: video?.readyState,
    trackHeight: track?.offsetHeight,
    viewport: window.innerHeight,
    scrollHeight: document.documentElement.scrollHeight,
    heroCanvas: Boolean(document.querySelector('.hero .hero-scene')),
    filmTime: document.querySelector('.hero__film-time')?.textContent,
    navSolid: document.querySelector('.nav')?.classList.contains('nav--solid'),
  };
});
await desktop.screenshot({ path: `${out}/video-hero-start.png` });

const range = initial.trackHeight - initial.viewport;
await desktop.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), range * 0.46);
await desktop.waitForTimeout(2000);
const middle = await desktop.evaluate(() => ({
  scrollY: window.scrollY,
  time: document.querySelector('.hero__video')?.currentTime,
  filmTime: document.querySelector('.hero__film-time')?.textContent,
  fill: getComputedStyle(document.querySelector('.hero__film-fill')).transform,
  heroTop: document.querySelector('.hero').getBoundingClientRect().top,
  progressWidth: document.querySelector('.hero__film-track')?.getBoundingClientRect().width,
  navSolid: document.querySelector('.nav')?.classList.contains('nav--solid'),
}));
await desktop.screenshot({ path: `${out}/video-hero-mid.png` });

await desktop.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), range * 0.96);
await desktop.waitForTimeout(2200);
const end = await desktop.evaluate(() => ({
  scrollY: window.scrollY,
  time: document.querySelector('.hero__video')?.currentTime,
  filmTime: document.querySelector('.hero__film-time')?.textContent,
  heroTop: document.querySelector('.hero').getBoundingClientRect().top,
  ribbonTop: document.querySelector('.ribbon').getBoundingClientRect().top,
  navSolid: document.querySelector('.nav')?.classList.contains('nav--solid'),
}));
await desktop.screenshot({ path: `${out}/video-hero-end.png` });

await desktop.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), range + 120);
await desktop.waitForTimeout(1200);
const afterHero = await desktop.evaluate(() => ({
  scrollY: window.scrollY,
  heroTop: document.querySelector('.hero').getBoundingClientRect().top,
  ribbonTop: document.querySelector('.ribbon').getBoundingClientRect().top,
  navSolid: document.querySelector('.nav')?.classList.contains('nav--solid'),
}));
await desktop.screenshot({ path: `${out}/video-hero-after.png` });

// Scroll back to verify reverse scrubbing.
await desktop.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
await desktop.waitForTimeout(1800);
const backToStart = await desktop.evaluate(() => ({
  scrollY: window.scrollY,
  time: document.querySelector('.hero__video')?.currentTime,
  paused: document.querySelector('.hero__video')?.paused,
}));

const mobile = await setup({ width: 390, height: 844 });
await mobile.screenshot({ path: `${out}/video-mobile-start.png` });
const mobileTrack = await mobile.evaluate(() => ({
  trackHeight: document.querySelector('.hero-track')?.offsetHeight,
  viewport: window.innerHeight,
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
}));
await mobile.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), (mobileTrack.trackHeight - mobileTrack.viewport) * 0.52);
await mobile.waitForTimeout(2000);
const mobileMid = await mobile.evaluate(() => ({
  scrollY: window.scrollY,
  time: document.querySelector('.hero__video')?.currentTime,
  filmTime: document.querySelector('.hero__film-time')?.textContent,
  heroTop: document.querySelector('.hero').getBoundingClientRect().top,
}));
await mobile.screenshot({ path: `${out}/video-mobile-mid.png` });

console.log(
  JSON.stringify(
    { errors, initial, middle, end, afterHero, backToStart, mobileTrack, mobileMid },
    null,
    2,
  ),
);
await browser.close();
