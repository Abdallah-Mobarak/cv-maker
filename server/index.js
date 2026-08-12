const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { execFile } = require('child_process');
const express = require('express');
const { exportCv } = require('./export');
const { buildDocx } = require('./docx-export');
const { closeBrowser } = require('./browser');

const PORT = Number(process.env.PORT) || 3000;
const OPEN_BROWSER = process.argv.includes('--open');
const APP_URL = `http://localhost:${PORT}`;
// Where Puppeteer loads the print route from. Defaults to this same server;
// override with PRINT_BASE_URL to point at the Angular dev server during development.
const PRINT_BASE_URL = process.env.PRINT_BASE_URL || APP_URL;

const CLIENT_DIST = path.join(__dirname, '..', 'client', 'dist', 'client', 'browser');

const app = express();
app.use(express.json({ limit: '20mb' })); // CV data may embed a base64 photo

// ---------------------------------------------------------------------------
// Print payload store: the client POSTs CV data, gets an id, and Puppeteer's
// print page fetches it back by id. Entries expire after 5 minutes.
// ---------------------------------------------------------------------------
const printStore = new Map();
const PRINT_TTL_MS = 5 * 60 * 1000;

setInterval(() => {
  const now = Date.now();
  for (const [id, entry] of printStore) {
    if (now - entry.createdAt > PRINT_TTL_MS) printStore.delete(id);
  }
}, 60 * 1000).unref();

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.get('/api/print-data/:id', (req, res) => {
  const entry = printStore.get(req.params.id);
  if (!entry) return res.status(404).json({ error: 'Print payload not found or expired' });
  res.json(entry.payload);
});

app.post('/api/export', async (req, res) => {
  const { format, data, settings } = req.body || {};
  if (!['pdf', 'jpg', 'docx'].includes(format)) {
    return res.status(400).json({ error: "format must be 'pdf', 'jpg' or 'docx'" });
  }
  if (!data || !settings) {
    return res.status(400).json({ error: 'data and settings are required' });
  }

  const sendFile = (buffer, contentType, extension) => {
    const rawName = (data.personal && data.personal.fullName) || 'cv';
    const safeName = rawName.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'cv';
    res.setHeader('Content-Type', contentType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="cv.${extension}"; filename*=UTF-8''${encodeURIComponent(safeName)}.${extension}`
    );
    res.send(buffer);
  };

  // DOCX is generated directly from the data — no headless browser involved.
  if (format === 'docx') {
    try {
      const buffer = await buildDocx(data, settings);
      return sendFile(
        buffer,
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'docx'
      );
    } catch (err) {
      console.error('[export:docx] failed:', err);
      return res.status(500).json({ error: 'Export failed: ' + err.message });
    }
  }

  const id = crypto.randomUUID();
  printStore.set(id, { payload: { data, settings }, createdAt: Date.now() });
  try {
    const printUrl = `${PRINT_BASE_URL}/print/${id}`;
    const { buffer, contentType, extension } = await exportCv({ printUrl, format });
    sendFile(buffer, contentType, extension);
  } catch (err) {
    console.error('[export] failed:', err);
    res.status(500).json({ error: 'Export failed: ' + err.message });
  } finally {
    printStore.delete(id);
  }
});

// ---------------------------------------------------------------------------
// Static Angular app (production build) + SPA fallback
// ---------------------------------------------------------------------------
if (fs.existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST));
  app.get(/^\/(?!api\/).*/, (_req, res) => {
    res.sendFile(path.join(CLIENT_DIST, 'index.html'));
  });
} else {
  app.get('/', (_req, res) => {
    res
      .status(503)
      .send('Client build not found. Run "npm run build" first, or use the Angular dev server.');
  });
}

function openInBrowser(url) {
  // cmd's "start" opens the default browser without blocking.
  execFile('cmd.exe', ['/c', 'start', '', url], { windowsHide: true }, () => {});
}

const server = app.listen(PORT, () => {
  console.log(`CV Maker running at ${APP_URL}`);
  if (OPEN_BROWSER) openInBrowser(APP_URL);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`Port ${PORT} already in use — the app is probably running. Opening browser.`);
    if (OPEN_BROWSER) openInBrowser(APP_URL);
    process.exit(0);
  }
  throw err;
});

process.on('SIGINT', async () => {
  await closeBrowser();
  process.exit(0);
});
