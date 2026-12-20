import { chromium } from 'playwright-core';

const URL = process.env.CHECK_URL || 'http://localhost:5173';
const SCREENSHOT_PATH = 'check-screenshot.png';

async function main() {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
  });

  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(`[console.error] ${msg.text()}`);
    }
  });
  page.on('pageerror', (err) => {
    errors.push(`[pageerror] ${err.message}`);
  });

  await page.goto(URL, { waitUntil: 'networkidle', timeout: 20000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: SCREENSHOT_PATH });

  await browser.close();

  console.log(`Screenshot saved to ${SCREENSHOT_PATH}`);
  if (errors.length === 0) {
    console.log('Console errors: 0');
  } else {
    console.log(`Console errors (${errors.length}):`);
    for (const e of errors) console.log('  -', e);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
