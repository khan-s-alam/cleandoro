/**
 * `npm run preview` – serves dist/ locally exactly like Hostinger will
 * (same rules as public/.htaccess): /about -> /about/index.html,
 * trailing slashes redirected, unknown URLs -> 404.html with status 404.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const port = Number(process.env.PORT) || 4173;
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain',
  '.webmanifest': 'application/manifest+json',
};

const isFile = (p) => fs.existsSync(p) && fs.statSync(p).isFile();

http
  .createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (url.length > 1 && url.endsWith('/')) {
      res.writeHead(301, { Location: url.slice(0, -1) });
      return res.end();
    }
    let file = path.join(dist, url);
    if (!file.startsWith(dist)) {
      res.writeHead(403);
      return res.end();
    }
    let status = 200;
    if (!isFile(file)) file = path.join(file, 'index.html');
    if (!isFile(file)) {
      file = path.join(dist, '404.html');
      status = 404;
    }
    res.writeHead(status, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  })
  .listen(port, () => console.log(`Previewing dist/ at http://localhost:${port}`));
