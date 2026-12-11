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

const desktop = await open({ width: 1440, height: 1000 });
await desktop.page.evaluate(() => {
  const frame = document.querySelector('.about__image-frame');
  window.scrollTo({
    top: frame.getBoundingClientRect().top + window.scrollY - 150,
    behavior: 'instant',
  });
});
await desktop.page.waitForTimeout(2600);
const playing = await desktop.page.evaluate(() => {
  const video = document.querySelector('.about__video');
  return {
    paused: video.paused,
    loop: video.loop,
    muted: video.muted,
    currentTime: video.currentTime,
    duration: video.duration,
    readyState: video.readyState,
    poster: video.getAttribute('poster'),
    objectFit: getComputedStyle(video).objectFit,
    buttonLabel: document.querySelector('.about__video-control')?.getAttribute('aria-label'),
  };
});
await desktop.page.screenshot({ path: `${out}/about-video-desktop.png` });

await desktop.page.locator('.about__video-control').click();
await desktop.page.waitForTimeout(300);
const paused = await desktop.page.evaluate(() => ({
  paused: document.querySelector('.about__video').paused,
  buttonLabel: document.querySelector('.about__video-control')?.getAttribute('aria-label'),
}));
await desktop.page.locator('.about__video-control').click();
await desktop.page.waitForTimeout(700);
const resumed = await desktop.page.evaluate(() => ({
  paused: document.querySelector('.about__video').paused,
  buttonLabel: document.querySelector('.about__video-control')?.getAttribute('aria-label'),
}));

await desktop.page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
await desktop.page.waitForTimeout(800);
const offscreen = await desktop.page.evaluate(() => ({
  paused: document.querySelector('.about__video').paused,
}));
await desktop.page.locator('#about').scrollIntoViewIfNeeded();
await desktop.page.waitForTimeout(1000);
const returned = await desktop.page.evaluate(() => ({
  paused: document.querySelector('.about__video').paused,
}));

const mobile = await open({ width: 390, height: 844 }, true);
await mobile.page.locator('#about').scrollIntoViewIfNeeded();
await mobile.page.waitForTimeout(2200);
await mobile.page.screenshot({ path: `${out}/about-video-mobile.png` });
const mobileState = await mobile.page.evaluate(() => {
  const video = document.querySelector('.about__video');
  return {
    paused: video.paused,
    currentTime: video.currentTime,
    frame: document.querySelector('.about__image-frame')?.getBoundingClientRect().toJSON(),
    overflow: document.documentElement.scrollWidth > window.innerWidth,
  };
});

console.log(
  JSON.stringify({ errors, playing, paused, resumed, offscreen, returned, mobileState }, null, 2),
);
await desktop.context.close();
await mobile.context.close();
await browser.close();
