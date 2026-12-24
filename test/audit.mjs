// Run against a local static server. Each run uses disposable browser storage.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import axe from 'axe-core';

const baseURL = process.env.BASE_URL || 'http://127.0.0.1:3210';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/chromium' });
const errors = [];

async function checkPage(page) {
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, page.url());
  // Sample settled UI without waiting for the continuous module strip.
  await page.evaluate(() => Promise.all(document.getAnimations()
    .filter(a => a.effect.getTiming().iterations !== Infinity)
    .map(a => a.finished.catch(() => {}))));
  await page.addScriptTag({ content: axe.source });
  const issues = await page.evaluate(async () => {
    const { violations } = await axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] });
    return violations.map(v => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]);
  });
  if (issues.length) errors.push([page.url(), issues]);
}

async function checkControls(card, label) {
  const row = card.locator('.verse-controls');
  assert.equal(await row.locator('.hint-btn').innerText(), label);
  assert.equal(await row.locator('[data-tr]').count(), 2);
  assert.ok(await row.evaluate(el => {
    const [reveal, translation] = el.children;
    return reveal.offsetTop === translation.offsetTop && el.scrollWidth <= el.clientWidth;
  }), 'Passage and translation controls fit on one line');
}

async function checkHiddenPassage(dialog) {
  await checkControls(dialog, 'Show hint');
  assert.equal(await dialog.locator('.hint-text').textContent(), '');
  await dialog.locator('.hint').waitFor({ state: 'hidden' });
}

async function confirmReset(page, selector, touch) {
  const reset = page.locator(selector);
  if (touch) await reset.tap();
  else {
    await reset.click();
    await reset.hover();
  }
  assert.equal(await reset.innerText(), 'Tap again to reset');
  const ratio = await reset.evaluate(button => {
    function luminance(color) {
      const rgb = color.match(/\d+/g).map(n => n / 255)
        .map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
      return .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
    }
    const style = getComputedStyle(button);
    const a = luminance(style.color);
    const b = luminance(style.backgroundColor);
    return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  });
  assert.ok(ratio >= 4.5, selector + ' contrast ' + ratio);
  if (touch) await reset.tap();
  else await reset.click();
}

async function practice(width, colorScheme) {
  const hasTouch = width < 600;
  const page = await browser.newPage({
    baseURL, colorScheme, hasTouch, viewport: { width, height: 844 },
    reducedMotion: hasTouch ? 'reduce' : 'no-preference'
  });
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => errors.push(String(e)));
  page.on('response', response => { if (response.status() >= 400) errors.push(response.url()); });

  await page.goto('/');
  await checkPage(page);
  assert.equal(await page.locator('html').getAttribute('data-theme'), colorScheme);
  assert.equal(await page.locator('iframe').count(), 0);
  const challengeURL = 'https://re-verse-web.netlify.app/';
  assert.equal(await page.locator('#next-challenge a').getAttribute('href'), challengeURL);
  if (!hasTouch) await page.click('.motion');
  const links = page.locator('.strip-track ol:first-child a');
  assert.equal(await links.count(), 12);
  await links.first().click();
  await page.waitForSelector('.panel');
  assert.equal(await page.locator('.panel-title').innerText().then(t => t.toLowerCase()), "a man after god's own heart");
  await page.locator('.verse-head').first().click();
  assert.match(await page.locator('.verse-card.is-open .verse-body').innerText(), /For the eyes of the/);
  const inline = page.locator('.verse-card.is-open');
  await checkControls(inline, 'Show passage');
  await inline.locator('.hint-btn').click();
  assert.match(await inline.locator('.verse-body').innerText(), /range throughout/);
  await inline.locator('[data-tr="ESV"]').click();
  assert.match(await inline.locator('.verse-body').innerText(), /run to and fro/);
  assert.equal(await page.getAttribute('.panel-toolbar [data-tr="ESV"]', 'aria-pressed'), 'true');
  await checkControls(inline, 'Show hint');
  await page.locator('.mem-btn').first().click();
  await page.click('.nav-next');
  await page.waitForURL('**/?module=2');
  await page.click('.back-link');
  await page.waitForSelector('.module-grid');
  await checkPage(page);
  assert.equal(await page.locator('.module-card').count(), 12);
  await page.click('.grid-scene [data-view="all"]');
  await page.locator('.all-scene .verse-head').nth(1).click();
  assert.equal(await inline.locator('[data-tr="ESV"]').getAttribute('aria-pressed'), 'true');
  await inline.locator('[data-tr="NIV"]').click();
  assert.match(await inline.locator('.verse-body').innerText(), /^But if from there you/);
  await page.click('.all-scene .header-controls [data-tr="ESV"]');
  assert.match(await inline.locator('.verse-body').innerText(), /^But from there you will/);
  await page.click('.all-scene [data-display="popup"]');
  assert.equal(await page.locator('.all-scene .verse-head').count(), 49);
  const labels = page.locator('.all-scene .verse-card-module');
  assert.equal(await labels.first().textContent(), "01 A Man After God's Own Heart");
  assert.equal(await labels.last().textContent(), '12 Engaging Your Culture');
  await page.locator('.all-scene .verse-head').first().click();
  assert.equal(await page.getAttribute('dialog [data-tr="ESV"]', 'aria-pressed'), 'true');
  const dialog = page.locator('dialog.result');
  await checkHiddenPassage(dialog);
  await dialog.locator('.hint-btn').click();
  assert.equal(await dialog.locator('.hint-text').innerText(), 'For the eyes of the…');
  await checkControls(dialog, 'Show passage');
  await dialog.locator('.hint-btn').click();
  await page.click('dialog [data-tr="NIV"]');
  assert.match(await page.locator('dialog .hint-text').innerText(), /range throughout/);
  assert.equal(await page.locator('dialog .hint-label').innerText(), 'Full passage · NIV');
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('.result-ref').innerText(), 'Deuteronomy 4:29');
  await checkHiddenPassage(dialog);
  await dialog.locator('.hint-btn').click();
  assert.match(await page.locator('dialog .hint-text').innerText(), /^But if from there you/);
  await page.click('dialog [data-tr="ESV"]');
  assert.match(await page.locator('dialog .hint-text').innerText(), /^But from there you will/);
  await checkPage(page);
  await page.keyboard.press('Escape');
  await page.waitForSelector('dialog', { state: 'hidden' });
  await page.locator('.all-scene .verse-head').nth(1).click();
  await checkHiddenPassage(dialog);
  await page.keyboard.press('Escape');
  await page.waitForSelector('dialog', { state: 'hidden' });

  await page.click('a[href="/verse-wheel/"]');
  await checkPage(page);
  assert.equal(await page.locator('body').getAttribute('data-translation'), 'ESV');
  assert.doesNotMatch(await page.locator('body').innerText(), /\bdeck\b/i);
  await page.click('[data-set="memorized"]');
  assert.equal(await page.locator('.chip:not(.is-off)').count(), 1);
  await page.click('.spin-btn');
  await dialog.waitFor();
  await dialog.locator('[data-tr="NIV"]').click();
  await checkHiddenPassage(dialog);
  await dialog.locator('.hint-btn').click();
  assert.equal(await dialog.locator('.hint-text').innerText(), 'For the eyes of the…');
  await checkPage(page);
  await checkControls(dialog, 'Show passage');
  await dialog.locator('.hint-btn').click();
  assert.match(await dialog.locator('.hint-text').innerText(), /range throughout/);
  await dialog.locator('[data-tr="ESV"]').click();
  assert.match(await dialog.locator('.hint-text').innerText(), /run to and fro/);
  await dialog.locator('.hint-btn').click();
  assert.equal(await dialog.locator('.hint-text').innerText(), 'For the eyes of the…');
  await page.click('[data-act="dismiss"]');
  await page.click('[data-set="all"]');
  await page.locator('.chip-remove').first().click();
  assert.equal(await page.locator('.removed-grid .chip').count(), 1);
  await page.click('.removed-grid .chip-remove');
  assert.equal(await page.locator('.chip:not(.is-off)').count(), 49);
  await page.click('[data-set="todo"]');
  assert.equal(await page.locator('.removed-grid .chip').count(), 1);
  await page.click('.restore-btn');
  await page.locator('.section-btn').first().click();
  assert.equal(await page.locator('.removed-grid .chip').count(), 3);
  await page.reload();
  assert.equal(await page.locator('.removed-grid .chip').count(), 3);
  assert.equal(await page.locator('[data-stat="spins"]').innerText(), '1');
  await confirmReset(page, '.session-reset-btn', hasTouch);
  assert.equal(await page.locator('[data-stat="spins"]').innerText(), '0');
  await page.click('.progress-pill');
  await page.waitForSelector('.progress-drawer.is-open');
  assert.equal(await page.evaluate(() => clcProgress.stats().done), 1);
  await confirmReset(page, '.progress-reset', hasTouch);
  assert.equal(await page.evaluate(() => clcProgress.stats().done), 0);
  assert.equal(await page.locator('.pc-next a').count(), 0);
  // Simulate returning with all 12 modules completed in this browser.
  await page.evaluate(() => {
    const passages = versesData.modules.flatMap(m => m.verses);
    const verses = Object.fromEntries(passages.map(v => [v.id, new Date().toISOString()]));
    localStorage.setItem('clc-progress-v1', JSON.stringify({ v: 1, verses }));
  });
  await page.reload();
  assert.equal(await page.locator('.pc-next a').getAttribute('href'), challengeURL);
  await page.click('.theme-toggle');
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'), colorScheme === 'dark' ? 'light' : 'dark');
  await page.close();
  console.log(width, colorScheme, 'practice flow complete');
}

try {
  for (const width of [1366, 320]) {
    for (const theme of ['light', 'dark']) await practice(width, theme);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
