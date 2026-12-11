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

async function open(contextOptions) {
  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(`PAGE: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`CONSOLE: ${message.text()}`);
  });
  await page.goto('http://127.0.0.1:4173', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForSelector('.hero__video');
  await page.waitForTimeout(4500);
  return { context, page };
}

const mobile = await open({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true,
});

const mobileStart = await mobile.page.evaluate(() => {
  const video = document.querySelector('.hero__video');
  const track = document.querySelector('.hero-track');
  const film = document.querySelector('.hero__film');
  return {
    coarsePointer: window.matchMedia('(pointer: coarse)').matches,
    smallViewport: window.matchMedia('(max-width: 760px)').matches,
    paused: video.paused,
    loop: video.loop,
    muted: video.muted,
    currentTime: video.currentTime,
    duration: video.duration,
    trackHeight: track.offsetHeight,
    viewportHeight: window.innerHeight,
    scrollY: window.scrollY,
    filmDuration: document.querySelector('.hero__film-duration')?.textContent,
    filmLabel: film?.getAttribute('aria-label'),
    scrollCopy: document.querySelector('.hero__scroll span:last-child')?.textContent,
    progress: getComputedStyle(document.querySelector('.hero__film-fill')).transform,
  };
});

await mobile.page.waitForTimeout(2200);
const mobilePlaying = await mobile.page.evaluate(() => {
  const video = document.querySelector('.hero__video');
  return {
    paused: video.paused,
    currentTime: video.currentTime,
    progress: getComputedStyle(document.querySelector('.hero__film-fill')).transform,
    timecode: document.querySelector('.hero__film-time')?.textContent,
  };
});
await mobile.page.screenshot({ path: `${out}/mobile-video-loop.png` });

await mobile.page.evaluate(() => window.scrollTo({ top: 1100, behavior: 'instant' }));
await mobile.page.waitForTimeout(1200);
const mobileOffscreen = await mobile.page.evaluate(() => ({
  paused: document.querySelector('.hero__video').paused,
  heroTop: document.querySelector('.hero').getBoundingClientRect().top,
}));

await mobile.page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
await mobile.page.waitForTimeout(1600);
const mobileReturn = await mobile.page.evaluate(() => {
  const video = document.querySelector('.hero__video');
  return { paused: video.paused, currentTime: video.currentTime };
});

const desktop = await open({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const desktopStart = await desktop.page.evaluate(() => {
  const video = document.querySelector('.hero__video');
  return {
    paused: video.paused,
    loop: video.loop,
    trackHeight: document.querySelector('.hero-track').offsetHeight,
    scrollCopy: document.querySelector('.hero__scroll span:last-child')?.textContent,
    filmDuration: document.querySelector('.hero__film-duration')?.textContent,
  };
});
await desktop.page.evaluate(() => window.scrollTo({ top: 559, behavior: 'instant' }));
await desktop.page.waitForTimeout(1800);
const desktopScrub = await desktop.page.evaluate(() => {
  const video = document.querySelector('.hero__video');
  return {
    paused: video.paused,
    currentTime: video.currentTime,
    timecode: document.querySelector('.hero__film-time')?.textContent,
  };
});

console.log(
  JSON.stringify(
    { errors, mobileStart, mobilePlaying, mobileOffscreen, mobileReturn, desktopStart, desktopScrub },
    null,
    2,
  ),
);

await mobile.context.close();
await desktop.context.close();
await browser.close();
