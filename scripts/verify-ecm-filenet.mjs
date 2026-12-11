import { chromium } from 'playwright';
import { spawn, execSync } from 'child_process';
import http from 'http';

const PORT = 4179;
const BASE_URL = `http://localhost:${PORT}`;
const TOPIC_IDS = Array.from({ length: 32 }, (_, idx) => `topic-${272 + idx}`);
const BANNED_ORANGE_COLORS = new Set([
  'rgb(234, 88, 12)',
  'rgb(249, 115, 22)',
  'rgb(251, 146, 60)'
]);

function waitForServer(url, timeoutMs = 15000) {
  const startTime = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      http
        .get(url, (res) => {
          res.resume();
          if (res.statusCode && res.statusCode < 500) {
            resolve(true);
          } else {
            retry();
          }
        })
        .on('error', () => {
          retry();
        });
    };

    const retry = () => {
      if (Date.now() - startTime > timeoutMs) {
        reject(new Error(`Preview server did not respond at ${url} within ${timeoutMs}ms`));
      } else {
        setTimeout(check, 250);
      }
    };

    check();
  });
}

function stopProcessTree(child) {
  if (!child || !child.pid) return;
  try {
    if (process.platform === 'win32') {
      execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: 'ignore' });
    } else {
      child.kill('SIGTERM');
    }
  } catch {
    // Process already terminated
  }
}

async function auditHomeAndProgress(page, failures) {
  const viewports = [
    { width: 360, height: 800 },
    { width: 1024, height: 768 },
    { width: 1440, height: 900 }
  ];

  for (const vp of viewports) {
    await page.setViewportSize(vp);
    await page.goto(`${BASE_URL}/#home`, { waitUntil: 'load' });
    await page.waitForTimeout(350);

    const homeCheck = await page.evaluate(() => {
      const driveLink = document.querySelector('[data-header-drive-link="true"]');
      const rect = driveLink ? driveLink.getBoundingClientRect() : null;
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        hasEcmCard: document.body.innerText.includes('ECM & FileNet'),
        driveHref: driveLink?.getAttribute('href') || '',
        driveTarget: driveLink?.getAttribute('target') || '',
        driveVisible: Boolean(rect && rect.width > 0 && rect.height > 0 && rect.right <= window.innerWidth + 1)
      };
    });

    if (homeCheck.scrollWidth > homeCheck.innerWidth + 1) {
      failures.push(`HomeView horizontal overflow at ${vp.width}px: ${homeCheck.scrollWidth} > ${homeCheck.innerWidth}`);
    }
    if (!homeCheck.hasEcmCard) {
      failures.push(`HomeView missing ECM & FileNet card at ${vp.width}px`);
    }
    if (!homeCheck.driveVisible) {
      failures.push(`Header Drive link hidden or clipped at ${vp.width}px`);
    }
    if (homeCheck.driveHref !== 'https://drive.google.com/drive/folders/1RPwlFL4PVLLf4VqQMs8tiE-Hi6QmD4d1') {
      failures.push(`Header Drive link unexpected href at ${vp.width}px: ${homeCheck.driveHref}`);
    }
    if (homeCheck.driveTarget !== '_blank') {
      failures.push(`Header Drive link unexpected target at ${vp.width}px: ${homeCheck.driveTarget}`);
    }

    await page.goto(`${BASE_URL}/#progress`, { waitUntil: 'load' });
    await page.waitForTimeout(350);

    const progressCheck = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      hasEcmProgress: document.body.innerText.includes('ECM & FileNet')
    }));

    if (progressCheck.scrollWidth > progressCheck.innerWidth + 1) {
      failures.push(`ProgressView horizontal overflow at ${vp.width}px: ${progressCheck.scrollWidth} > ${progressCheck.innerWidth}`);
    }
    if (!progressCheck.hasEcmProgress) {
      failures.push(`ProgressView missing ECM & FileNet card at ${vp.width}px`);
    }
  }
}

async function auditAllTopicsMobile(page, failures) {
  await page.setViewportSize({ width: 360, height: 800 });

  for (const theme of ['light', 'dark']) {
    console.log(`[verify-ecm] Auditing all ${TOPIC_IDS.length} topics at 360px (${theme} mode)...`);
    await page.goto(`${BASE_URL}/#home`, { waitUntil: 'load' });
    await page.evaluate((t) => {
      localStorage.setItem('java_handbook_theme', t);
    }, theme);

    for (const topicId of TOPIC_IDS) {
      await page.goto(`${BASE_URL}/#${topicId}`, { waitUntil: 'load' });
      await page.waitForTimeout(250);

      // Expand any collapsed step drawers so images inside them are loaded and checked at 360px
      const toggleAll = page.locator('[data-steps-toggle-all="true"]');
      if ((await toggleAll.count()) > 0) {
        const preExpandOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1
        );
        if (preExpandOverflow) {
          failures.push(`${topicId} (${theme}) collapsed state overflowed at 360px`);
        }
        await toggleAll.click();
        await page.waitForTimeout(150);
      }

      // Ensure images finish loading before naturalWidth check
      await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll('.markdown-body img'));
        await Promise.all(
          imgs.map(
            (img) =>
              img.complete
                ? Promise.resolve()
                : new Promise((res) => {
                    img.addEventListener('load', res, { once: true });
                    img.addEventListener('error', res, { once: true });
                  })
          )
        );
      });

      const audit = await page.evaluate((bannedList) => {
        const banned = new Set(bannedList);
        const scrollWidth = document.documentElement.scrollWidth;
        const innerWidth = window.innerWidth;

        const imgs = Array.from(document.querySelectorAll('.markdown-body img')).map((img) => ({
          src: img.getAttribute('src') || '',
          ok: img.complete && img.naturalWidth > 0
        }));

        const tables = Array.from(document.querySelectorAll('.markdown-body table'));
        const unwrappedTables = tables.filter((t) => !t.closest('.table-scroll-wrapper')).length;
        const unabsorbedOg = document.querySelectorAll('.markdown-body details[data-type="og"]').length;

        // Verify Prerequisites render readable topic titles as clickable buttons (never raw #topic-NNN IDs)
        const prereqItems = Array.from(document.querySelectorAll('section ul li')).filter((li) =>
          li.closest('section')?.textContent?.includes('Prerequisites:')
        );
        const rawIdPrereqs = prereqItems
          .map((li) => (li.textContent || '').trim())
          .filter((txt) => /#?topic-\d+/i.test(txt));
        const unlinkedPrereqs = prereqItems
          .filter((li) => !li.querySelector('button'))
          .map((li) => (li.textContent || '').trim());

        const orangeHits = [];
        for (const el of document.querySelectorAll('main *')) {
          const bg = getComputedStyle(el).backgroundColor;
          if (banned.has(bg)) {
            orangeHits.push(`${el.tagName}.${el.className}:${bg}`);
            if (orangeHits.length >= 3) break;
          }
        }

        return {
          scrollWidth,
          innerWidth,
          brokenImgs: imgs.filter((i) => !i.ok).map((i) => i.src),
          unwrappedTables,
          unabsorbedOg,
          rawIdPrereqs,
          unlinkedPrereqs,
          orangeHits
        };
      }, Array.from(BANNED_ORANGE_COLORS));

      if (audit.scrollWidth > audit.innerWidth + 1) {
        failures.push(`${topicId} (${theme}) overflow at 360px: ${audit.scrollWidth} > ${audit.innerWidth}`);
      }
      if (audit.brokenImgs.length > 0) {
        failures.push(`${topicId} (${theme}) broken images: ${audit.brokenImgs.join(', ')}`);
      }
      if (audit.unwrappedTables > 0) {
        failures.push(`${topicId} (${theme}) has ${audit.unwrappedTables} unwrapped table(s)`);
      }
      if (audit.unabsorbedOg > 0) {
        failures.push(`${topicId} (${theme}) left ${audit.unabsorbedOg} raw details[data-type="og"] unabsorbed`);
      }
      if (audit.rawIdPrereqs.length > 0) {
        failures.push(`${topicId} (${theme}) displayed raw topic IDs in Prerequisites: ${audit.rawIdPrereqs.join(', ')}`);
      }
      if (audit.unlinkedPrereqs.length > 0) {
        failures.push(`${topicId} (${theme}) unresolved Prerequisites rendered without button: ${audit.unlinkedPrereqs.join(', ')}`);
      }
      if (audit.orangeHits.length > 0) {
        failures.push(`${topicId} (${theme}) banned orange background(s): ${audit.orangeHits.join(', ')}`);
      }
    }
  }
}

async function auditOgAndExplain(page, failures) {
  const checks = [
    {
      topicId: 'topic-283',
      ogExpected: ['DocumentTitle,', '/Enterprise Repo/Finance/Payable'],
      improvedExpected: ['SELECT', 'This,', '(InvoiceStatus =', '2026-11-01T00:00:00.000']
    },
    {
      topicId: 'topic-288',
      ogExpected: ['package com.training.events;', 'public class SerialNumberHandler', 'SimpleDateFormat', 'doc.save(RefreshMode.REFRESH);'],
      improvedExpected: ['DateTimeFormatter', 'RefreshMode.NO_REFRESH']
    },
    {
      topicId: 'topic-294',
      ogExpected: ['SELECT InvoiceNumber, VendorName', 'FinanceDocument WITH EXCLUDESUBCLASSES'],
      improvedExpected: ['Q21 Final Combined Production Query', 'This INFOLDER']
    },
    {
      topicId: 'topic-299',
      ogExpected: ['package com.training.events;', 'public class SerialNumberHandler', 'SimpleDateFormat', 'doc.save(RefreshMode.REFRESH);'],
      improvedExpected: ['DateTimeFormatter', 'RefreshMode.NO_REFRESH']
    },
    {
      topicId: 'topic-300',
      ogExpected: ['package com.training.events;', 'public class ClosureDateHandler', 'Calendar.getInstance', 'NTIQAL10ClosureDate', 'doc.save(RefreshMode.REFRESH);'],
      improvedExpected: ['ZoneOffset.UTC', 'RefreshMode.NO_REFRESH']
    },
    {
      topicId: 'topic-301',
      ogExpected: ['DO_NOT_AUTO_UNIQUE', 'dayFolder.file'],
      improvedExpected: ['PayableAutoFilingHandler', 'ensureFolderPath', 'Africa/Cairo']
    },
    {
      topicId: 'topic-302',
      ogExpected: ['DO_NOT_AUTO_UNIQUE', 'Large and SME/'],
      improvedExpected: ['CreditAdminAutoFilingHandler', 'facilityFolder', 'ensureFolderPath']
    }
  ];

  for (const vp of [
    { width: 1280, height: 800 },
    { width: 360, height: 800 }
  ]) {
    await page.setViewportSize(vp);
    for (const item of checks) {
      await page.goto(`${BASE_URL}/#${item.topicId}`, { waitUntil: 'load' });
      await page.waitForTimeout(350);

      const badge = page.locator('[data-code-version-badge="true"]').first();
      const improvedToggle = page.locator('[data-og-toggle="true"]').first();
      const versionBanner = page.locator('[data-og-banner="true"]').first();
      const explainBtn = page.locator('[data-breakdown-toggle="true"]').first();
      const codeContainer = improvedToggle.locator('xpath=ancestor::*[contains(@class,"standalone-code-container") or contains(@class,"code-tab-container")]').first();
      const codePane = codeContainer.locator('.overflow-x-auto').first();

      if ((await badge.textContent())?.trim() !== 'OG') {
        failures.push(`${item.topicId} @${vp.width}px initial badge !== OG`);
      }
      if ((await improvedToggle.textContent())?.trim() !== 'Improved') {
        failures.push(`${item.topicId} @${vp.width}px toggle button text !== Improved`);
      }
      if (await versionBanner.isVisible()) {
        failures.push(`${item.topicId} @${vp.width}px version banner visible initially`);
      }

      const initialText = await codePane.innerText();
      for (const token of item.ogExpected) {
        if (!initialText.includes(token)) {
          failures.push(`${item.topicId} @${vp.width}px default OG code pane missing "${token}"`);
        }
      }

      // Toggle ON Improved code
      await improvedToggle.click();
      await page.waitForTimeout(150);

      if ((await badge.textContent())?.trim() !== 'Improved') {
        failures.push(`${item.topicId} @${vp.width}px badge did not flip to Improved`);
      }
      if ((await improvedToggle.getAttribute('aria-pressed')) !== 'true') {
        failures.push(`${item.topicId} @${vp.width}px improvedToggle aria-pressed !== true`);
      }
      if (!(await versionBanner.isVisible())) {
        failures.push(`${item.topicId} @${vp.width}px Improved banner did not appear`);
      }
      const bannerText = await versionBanner.innerText();
      if (bannerText.includes('public class') || bannerText.includes('import java.')) {
        failures.push(`${item.topicId} @${vp.width}px banner leaked source code: ${bannerText.slice(0, 80)}`);
      }

      const improvedText = await codePane.innerText();
      for (const token of item.improvedExpected) {
        if (!improvedText.includes(token)) {
          failures.push(`${item.topicId} @${vp.width}px Improved code pane missing "${token}"`);
        }
      }

      // Toggle back to OG
      await improvedToggle.click();
      await page.waitForTimeout(150);
      if ((await badge.textContent())?.trim() !== 'OG' || (await versionBanner.isVisible())) {
        failures.push(`${item.topicId} @${vp.width}px failed to restore OG state`);
      }
      const restoredText = await codePane.innerText();
      for (const token of item.ogExpected) {
        if (!restoredText.includes(token)) {
          failures.push(`${item.topicId} @${vp.width}px restored OG code missing "${token}"`);
        }
      }

      // Open Explain breakdown
      await explainBtn.click();
      await page.waitForTimeout(150);
      const breakdownPanel = codeContainer.locator('.code-breakdown-panel').first();
      if (!(await breakdownPanel.isVisible())) {
        failures.push(`${item.topicId} @${vp.width}px .code-breakdown-panel did not open`);
      }
      const overflowAfterExplain = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      if (overflowAfterExplain) {
        failures.push(`${item.topicId} @${vp.width}px overflowed horizontally after opening Explain panel`);
      }
    }
  }
}

async function auditStepsAndChoiceLists(page, failures) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const specs = [
    { topicId: 'topic-291', minChoiceLists: 0 },
    { topicId: 'topic-292', minChoiceLists: 1 },
    { topicId: 'topic-301', minChoiceLists: 4 },
    { topicId: 'topic-302', minChoiceLists: 9 }
  ];

  for (const s of specs) {
    await page.goto(`${BASE_URL}/#${s.topicId}`, { waitUntil: 'load' });
    await page.waitForTimeout(300);

    const toggleAll = page.locator('[data-steps-toggle-all="true"]');
    if (!(await toggleAll.isVisible())) {
      failures.push(`${s.topicId} missing visible Expand/Collapse All Steps toolbar`);
      continue;
    }
    if ((await toggleAll.textContent())?.trim() !== 'Expand All Steps') {
      failures.push(`${s.topicId} initial steps toolbar button !== "Expand All Steps"`);
    }

    const openInitially = await page
      .locator('[data-steps-drawer="true"]')
      .evaluateAll((els) => els.filter((el) => el.open).length);
    if (openInitially > 0) {
      failures.push(`${s.topicId} had ${openInitially} steps drawer(s) open by default`);
    }

    // Open individual first drawer
    await page.locator('[data-steps-drawer="true"] > summary').first().click();
    await page.waitForTimeout(100);
    const firstOpen = await page.locator('[data-steps-drawer="true"]').first().evaluate((el) => el.open);
    if (!firstOpen) {
      failures.push(`${s.topicId} first steps drawer failed to open on summary click`);
    }

    // Open all via toolbar (first drawer open -> clicking still leaves not-all-open -> opens all)
    await toggleAll.click();
    await page.waitForTimeout(150);
    const allOpen = await page
      .locator('[data-steps-drawer="true"]')
      .evaluateAll((els) => els.every((el) => el.open));
    if (!allOpen) {
      failures.push(`${s.topicId} Expand All Steps did not open every drawer`);
    }
    if ((await toggleAll.textContent())?.trim() !== 'Collapse All Steps') {
      failures.push(`${s.topicId} toggle button did not switch to Collapse All Steps`);
    }

    // Collapse all back
    await toggleAll.click();
    await page.waitForTimeout(100);
    const anyStillOpen = await page
      .locator('[data-steps-drawer="true"]')
      .evaluateAll((els) => els.some((el) => el.open));
    if (anyStillOpen) {
      failures.push(`${s.topicId} Collapse All Steps left drawers open`);
    }

    if (s.minChoiceLists > 0) {
      const clCount = await page.locator('[data-choicelist-card="true"]').count();
      if (clCount < s.minChoiceLists) {
        failures.push(`${s.topicId} expected >= ${s.minChoiceLists} Choice List cards, got ${clCount}`);
      }
      const copyBtns = await page.locator('[data-choicelist-card="true"] .copy-btn').count();
      if (copyBtns < s.minChoiceLists) {
        failures.push(`${s.topicId} Choice List cards missing Copy button`);
      }
    }
  }

  // Legacy route redirect check (#topic-304 -> topic-302 Credit Admin)
  await page.goto(`${BASE_URL}/#topic-304`, { waitUntil: 'load' });
  await page.waitForTimeout(250);
  const bodyText = await page.locator('h1').first().innerText();
  if (!bodyText.includes('Credit Admin')) {
    failures.push(`Legacy alias #topic-304 did not redirect cleanly to Credit Admin (got: ${bodyText})`);
  }
}

async function auditLightbox(page, failures) {
  await page.setViewportSize({ width: 1280, height: 800 });

  for (const topicId of ['topic-273', 'topic-291', 'topic-302']) {
    await page.goto(`${BASE_URL}/#${topicId}`, { waitUntil: 'load' });
    await page.waitForTimeout(350);

    const toggleAll = page.locator('[data-steps-toggle-all="true"]');
    if ((await toggleAll.count()) > 0 && (await toggleAll.textContent())?.trim() === 'Expand All Steps') {
      await toggleAll.click();
      await page.waitForTimeout(150);
    }

    const img = page.locator('.markdown-body img').first();
    await img.scrollIntoViewIfNeeded();
    await img.click();
    await page.waitForTimeout(200);

    const modal = page.locator('[data-topic-lightbox="true"]');
    if (!(await modal.isVisible())) {
      failures.push(`${topicId} lightbox failed to open on image click`);
      continue;
    }

    const imgNaturalWidth = await modal.locator('img').evaluate((el) => el.naturalWidth);
    if (imgNaturalWidth <= 0) {
      failures.push(`${topicId} lightbox image naturalWidth <= 0`);
    }

    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    if ((await modal.count()) > 0 && (await modal.isVisible())) {
      failures.push(`${topicId} lightbox did not close on Escape`);
    }
  }
}

async function auditSearchModal(page, failures) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${BASE_URL}/#home`, { waitUntil: 'load' });
  await page.waitForTimeout(300);

  await page.keyboard.press('Control+k');
  await page.waitForTimeout(200);

  const searchInput = page.locator('#search-modal-title');
  if (!(await searchInput.isVisible())) {
    failures.push('SearchModal did not open on Control+k');
    return;
  }

  // Verify ECM & FileNet scope chip exists
  const ecmChip = page.locator('button:has-text("ECM & FileNet")').first();
  if (!(await ecmChip.isVisible())) {
    failures.push('SearchModal missing "ECM & FileNet" scope chip');
  }

  const queries = [
    { q: 'SearchSQL', expectAny: ['SearchSQL', 'Lab 4'] },
    { q: 'EventActionHandler', expectAny: ['EventActionHandler', 'SerialNumberHandler', 'ClosureDateHandler'] },
    { q: 'Choice List', expectAny: ['Choice List', 'Controlled Metadata'] },
    { q: 'Jace.jar', expectAny: ['Libraries', 'Eclipse Setup'] },
    { q: 'Payable', expectAny: ['Payable', 'BRD'] },
    { q: 'Credit Admin', expectAny: ['Credit Admin', 'TRN00001'] }
  ];

  for (const testCase of queries) {
    await searchInput.fill(testCase.q);
    await page.waitForTimeout(200);
    const modalText = await page.locator('#search-modal-title').locator('xpath=ancestor::div[contains(@class,"rounded-2xl")]').first().innerText();
    const matched = testCase.expectAny.some((hint) => modalText.includes(hint));
    if (!matched) {
      failures.push(`Search query "${testCase.q}" did not match expected Part 7 results`);
    }
  }

  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);
}

async function main() {
  console.log(`[verify-ecm] Starting preview server on port ${PORT}...`);
  const previewProcess = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], {
    shell: true,
    stdio: 'pipe'
  });

  const failures = [];
  let browser;

  try {
    await waitForServer(BASE_URL);
    console.log(`[verify-ecm] Preview server listening at ${BASE_URL}`);

    browser = await chromium.launch({ headless: true, channel: 'chrome' }).catch(() => chromium.launch({ headless: true }));
    const page = await browser.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('chrome-extension://') && !text.includes('unsafe-eval')) {
          failures.push(`Console Error: ${text}`);
        }
      }
    });

    page.on('pageerror', (err) => {
      failures.push(`Page Error: ${err.message}`);
    });

    await auditHomeAndProgress(page, failures);
    await auditAllTopicsMobile(page, failures);
    await auditStepsAndChoiceLists(page, failures);
    await auditOgAndExplain(page, failures);
    await auditLightbox(page, failures);
    await auditSearchModal(page, failures);

    if (failures.length > 0) {
      console.error('\n[verify-ecm] FAILED assertions:');
      for (const f of failures) {
        console.error(`  - ${f}`);
      }
      process.exitCode = 1;
    } else {
      console.log('\n[verify-ecm] SUCCESS: All 32 Part 7 topics, viewports, OG/Explain toggles, Lightbox, and Search passed cleanly!');
    }
  } finally {
    if (browser) await browser.close();
    stopProcessTree(previewProcess);
  }
}

main().catch((err) => {
  console.error('[verify-ecm] Unhandled failure:', err);
  process.exit(1);
});
