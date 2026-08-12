const { getBrowser } = require('./browser');

/**
 * Renders the app's /print/:id route in a headless browser and returns
 * a PDF or JPG buffer. The print route renders the exact same Angular
 * template the user sees in the preview, so output is WYSIWYG.
 */
async function exportCv({ printUrl, format }) {
  const browser = await getBrowser();
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 1100, height: 1400, deviceScaleFactor: 2 });
    await page.goto(printUrl, { waitUntil: 'networkidle0', timeout: 30000 });
    // The print page adds .print-ready once data is loaded and fonts are rendered.
    await page.waitForSelector('.print-ready', { timeout: 20000 });
    await page.evaluate(() => document.fonts.ready);

    if (format === 'pdf') {
      // page.pdf() returns a Uint8Array; wrap it so Express sends raw bytes.
      const buffer = Buffer.from(
        await page.pdf({
          format: 'A4',
          printBackground: true,
          preferCSSPageSize: true,
          margin: { top: 0, right: 0, bottom: 0, left: 0 },
        })
      );
      return { buffer, contentType: 'application/pdf', extension: 'pdf' };
    }

    // JPG: screenshot only the CV sheet element (full height, high DPI).
    const sheet = await page.$('.cv-sheet');
    const target = sheet || page;
    const buffer = Buffer.from(await target.screenshot({ type: 'jpeg', quality: 95 }));
    return { buffer, contentType: 'image/jpeg', extension: 'jpg' };
  } finally {
    await page.close().catch(() => {});
  }
}

module.exports = { exportCv };
