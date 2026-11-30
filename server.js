import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, 'dist');
const indexFile = path.join(distDir, 'index.html');

const app = express();
app.disable('x-powered-by');

app.get('/health', (_req, res) => {
  res.status(200).json({ ok: true });
});

if (fs.existsSync(distDir)) {
  app.use(
    express.static(distDir, {
      maxAge: '1y',
      immutable: true,
      setHeaders(res, filePath) {
        const base = path.basename(filePath);
        if (
          base === 'index.html' ||
          base === 'sw.js' ||
          base === 'manifest.webmanifest' ||
          base.startsWith('workbox-')
        ) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        }
      },
    })
  );
}

app.get('*', (_req, res) => {
  if (!fs.existsSync(indexFile)) {
    res
      .status(503)
      .send('Production build not found. Run "npm run build" before starting server.js.');
    return;
  }
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.sendFile(indexFile);
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, '0.0.0.0', () => {
  console.log(`Bitcoin Mining Pool server listening on http://0.0.0.0:${port}`);
});
