const fs = require('fs');
const puppeteer = require('puppeteer-core');

// Known install locations checked as a fallback when channel resolution fails.
const KNOWN_PATHS = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
];

const LAUNCH_ARGS = ['--no-first-run', '--no-default-browser-check', '--hide-scrollbars'];

let browserPromise = null;

async function launchBrowser() {
  const channels = ['msedge', 'chrome'];
  for (const channel of channels) {
    try {
      return await puppeteer.launch({ channel, headless: true, args: LAUNCH_ARGS });
    } catch (_) {
      /* try next channel */
    }
  }
  for (const executablePath of KNOWN_PATHS) {
    if (fs.existsSync(executablePath)) {
      return await puppeteer.launch({ executablePath, headless: true, args: LAUNCH_ARGS });
    }
  }
  throw new Error(
    'No Chromium-based browser found. Install Microsoft Edge or Google Chrome, ' +
      'or set PUPPETEER_EXECUTABLE_PATH.'
  );
}

/** Lazy singleton browser; relaunches automatically if it was closed/crashed. */
async function getBrowser() {
  if (process.env.PUPPETEER_EXECUTABLE_PATH) {
    KNOWN_PATHS.unshift(process.env.PUPPETEER_EXECUTABLE_PATH);
  }
  if (browserPromise) {
    const browser = await browserPromise.catch(() => null);
    if (browser && browser.connected) return browser;
    browserPromise = null;
  }
  browserPromise = launchBrowser();
  return browserPromise;
}

async function closeBrowser() {
  if (!browserPromise) return;
  const browser = await browserPromise.catch(() => null);
  browserPromise = null;
  if (browser) await browser.close().catch(() => {});
}

module.exports = { getBrowser, closeBrowser };
