// Captures screens of the kindergarten & school edition ("YulduzBola Ta'lim", E:\Programs\yulduzbola_maktab)
// from its web build at phone size (2x = 780x1688). Output: scratch/edu/<name>-<lang>.png, then run tools/eduimages.py.
// Usage: serve the app's build/web on :8140 first, then: node tools/edushots.mjs [lang ...]
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const out = path.resolve(import.meta.dirname, '..', 'scratch', 'edu');
fs.mkdirSync(out, { recursive: true });
const langs = process.argv.slice(2).length ? process.argv.slice(2) : ['uz', 'ru', 'en'];
const now = Date.now();
const kid = (id, name, age, avatar, stars, streak, classId, badges = ['first_step']) =>
  ({ id, name, age, avatar, stars, xp: stars * 10, level: 2, completedTasks: Math.round(stars / 3), createdAt: name.length, streak, badges, classId });
const save = (lang, mode) => mode === 'kg'
  ? {
      profiles: [kid('zar', 'Zarina', 5, '🦄', 14, 3, 'g', ['first_step', 'stars_10', 'artist']), kid('aziz', 'Aziz', 4, '🐻', 9, 1, 'g'), kid('mal', 'Malika', 6, '👧', 21, 2, 'g'), kid('jas', 'Jasur', 5, '🦁', 6, 0, 'g')],
      activeProfileId: 'zar', classes: [{ id: 'g', name: lang === 'en' ? 'Sunshine' : lang === 'ru' ? 'Солнышко' : 'Quyoshcha' }],
      taskCompletions: [{ id: 'c1', taskId: 'draw', profileId: 'zar', startedAt: now - 7e6, completedAt: now - 6e6, stars: 3, timeSpent: 600, quality: 'fast', status: 'approved', qualityRating: 'amazing', bonusStars: 0, approvedAt: now - 5e6 }],
      customTasks: [], rewards: [], rewardClaims: [], language: lang, parentPin: '1234', mode,
    }
  : {
      profiles: [kid('ali', 'Ali', 9, '🦁', 27, 3, 'c'), kid('mad', 'Madina', 9, '👧', 31, 2, 'c'), kid('sar', 'Sardor', 10, '🚀', 18, 1, 'c'), kid('nod', 'Nodira', 8, '🦊', 22, 4, 'c')],
      activeProfileId: 'ali', classes: [{ id: 'c', name: '3-B' }],
      taskCompletions: [{ id: 'c1', taskId: 'homework', profileId: 'ali', startedAt: now - 7e6, completedAt: now - 6e6, stars: 5, timeSpent: 900, quality: 'fast', status: 'approved', qualityRating: 'amazing', bonusStars: 0, approvedAt: now - 5e6 }],
      customTasks: [], rewards: [], rewardClaims: [], language: lang, parentPin: '1234', mode,
    };

const browser = await chromium.launch({ channel: 'chrome', headless: true });
async function shot(name, lang, hash, saved) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  // an empty save with only the language: the first-start screen in that language
  const v = saved ?? { profiles: [], classes: [], taskCompletions: [], customTasks: [], rewards: [], rewardClaims: [], language: lang, parentPin: '1234' };
  await ctx.addInitScript((x) => localStorage.setItem('flutter.yulduzbola_school_v1', JSON.stringify(JSON.stringify(x))), v);
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8140/' + hash, { waitUntil: 'networkidle' });
  await p.waitForTimeout(3500);
  await p.screenshot({ path: path.join(out, `${name}-${lang}.png`) });
  console.log(name, lang, errs.length ? 'ERROR ' + errs.join(' | ') : 'ok');
  await ctx.close();
}
for (const lang of langs) {
  // (the first-start screen, edu-choose, is not used on the site)
  await shot('edu-kgstart', lang, '', save(lang, 'kg'));
  await shot('edu-kgtasks', lang, '#/tasks', save(lang, 'kg'));
  await shot('edu-schoolstart', lang, '', save(lang, 'school'));
  await shot('edu-schooltasks', lang, '#/tasks', save(lang, 'school'));
}
await browser.close();
