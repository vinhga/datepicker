/** Capture the real examples for the README. A fixed clock keeps the pictures reproducible. */
import { chromium } from 'playwright';
import { createServer } from 'vite';

const server = await createServer({ root: 'demo', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'chrome', ignoreDefaultArgs: ['--hide-scrollbars'] });
try {
  const page = await browser.newPage({
    viewport: { width: 1120, height: 820 },
    colorScheme: 'light',
    timezoneId: 'UTC',
  });
  await page.clock.setFixedTime(new Date('2026-05-12T12:00:00Z'));
  const url = server.resolvedUrls!.local[0]!;
  await page.goto(url);
  for (const [name, title] of [
    ['single', 'Single date'],
    ['range', 'Date range'],
    ['presets', 'Presets'],
    ['months', 'Two months'],
    ['theme', 'Theme'],
    ['prices', 'Custom days'],
  ] as const) {
    await page.addStyleTag({
      content: `
      .examples > section, main > header, h2, p { display:none }
      .examples { display:block; }
      main { padding:24px; }
      .examples > section:has([aria-label="Docs for ${title}"]) { display:block; width:${name === 'months' ? 604 : 304}px }
    `,
    });
    const trigger = page.locator('.vdate-trigger:visible');
    await trigger.click();
    const panel = page.locator('.vdate-panel:visible');
    await panel.waitFor();
    await page.mouse.move(0, 0);
    await page.evaluate(() => document.fonts.ready);
    const rect = (await panel.boundingBox())!;
    await page.screenshot({
      path: 'images/' + name + '.png',
      clip: { x: 8, y: 8, width: rect.width + 32, height: Math.ceil(rect.y + rect.height) + 8 },
    });
    await page.reload();
  }
  const phone = await browser.newPage({
    viewport: { width: 390, height: 664 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    colorScheme: 'light',
    timezoneId: 'UTC',
  });
  await phone.clock.setFixedTime(new Date('2026-05-27T12:00:00Z'));
  await phone.goto(url);
  const modal = phone.locator('dialog.vdate-modal:modal');
  for (const [name, label] of [
    ['single', 'Delivery date'],
    ['range', 'Stay'],
  ] as const) {
    const trigger = phone.getByRole('button', { name: label, exact: true });
    await trigger.evaluate((button) => button.closest('section')!.scrollIntoView());
    await phone.evaluate(() => window.scrollBy(0, -18));
    await trigger.tap();
    if (name === 'single') {
      await modal.locator('[data-date="2026-05-19"]').tap();
    } else {
      // Show the end of May and the beginning of June in the same viewport.
      await modal.locator('.vdate-months').evaluate((list) => list.scrollBy(0, 165));
    }
    // Let Chrome's touch highlight fade before capturing the modal.
    await phone.waitForTimeout(700);
    await phone.screenshot({ path: 'images/mobile-' + name + '.png' });
    await modal.getByRole('button', { name: 'Close' }).tap();
  }
  await phone.close();

  // A narrow viewport with a mouse shows the themed scrollbar while hovering.
  await page.setViewportSize({ width: 390, height: 664 });
  await page.clock.setFixedTime(new Date('2026-05-27T12:00:00Z'));
  await page.goto(url);
  await page.addStyleTag({ content: '.vdate { --vdate-scrollbar: #6084bc }' });
  await page.getByRole('button', { name: 'Stay', exact: true }).click();
  const months = page.locator('dialog:modal .vdate-months');
  await months.evaluate((list) => list.scrollBy(0, 165));
  const clip = (await months.boundingBox())!;
  await page.mouse.move(clip.x + 15, clip.y + 15);
  await page.screenshot({ path: 'images/scrollbar.png', clip });
  await page.setViewportSize({ width: 1120, height: 820 });
  await page.clock.setFixedTime(new Date('2026-05-12T12:00:00Z'));

  await page.goto(url + 'macos.html', { waitUntil: 'networkidle' });
  await page.locator('#stay').click();
  await page.mouse.move(0, 0);
  await page.locator('.vdate-panel:visible').waitFor();
  await page.screenshot({ path: 'images/macos.png' });

  // Clicking empty space beside the label must dismiss the popup and keep it closed.
  const field = (await page.locator('#stay').boundingBox())!;
  const label = (await page.locator('label[for="stay"]').boundingBox())!;
  for (let i = 0; i < 2; i++) {
    await page.mouse.click(field.x + field.width / 2, label.y + label.height / 2);
    if (await page.locator('.vdate-panel:visible').count()) {
      throw new Error('A calendar remained visible after clicking beside Hotel stay.');
    }
  }
} finally {
  await browser.close();
  await server.close();
}
