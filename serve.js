#!/usr/bin/env node
/* Tiny zero-dependency static server for this site.
   Usage: node serve.js [port]   (default 8080)
   Then open http://127.0.0.1:8080 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const root = __dirname;
const port = Number(process.argv[2]) || Number(process.env.PORT) || 8080;

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

function send(res, status, body, headers) {
  res.writeHead(status, Object.assign({ 'Cache-Control': 'no-cache' }, headers || {}));
  res.end(body);
}

http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch (e) {
    return send(res, 400, 'Bad request');
  }

  let file = path.join(root, urlPath);
  if (!file.startsWith(root)) return send(res, 403, 'Forbidden');

  fs.stat(file, (err, stat) => {
    if (!err && stat.isDirectory()) {
      file = path.join(file, 'index.html');
      return serveFile(file);
    }
    if (err) {
      // clean url -> .html fallback, then 404 page
      const html = file + '.html';
      return fs.stat(html, (e2, s2) => {
        if (!e2 && s2.isFile()) serveFile(html);
        else serveFile(path.join(root, '404.html'), 404);
      });
    }
    serveFile(file);
  });

  function serveFile(file, status) {
    fs.stat(file, (err, stat) => {
      if (err || !stat.isFile()) return send(res, status || 404, 'Not found');
      const type = types[path.extname(file).toLowerCase()] || 'application/octet-stream';
      const range = req.headers.range;

      if (range) {
        const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
        if (m) {
          let start = m[1] === '' ? null : parseInt(m[1], 10);
          let end = m[2] === '' ? null : parseInt(m[2], 10);
          if (start === null) start = Math.max(0, stat.size - (end || 0));
          if (end === null || end >= stat.size) end = stat.size - 1;
          if (start > end || start >= stat.size) {
            return send(res, 416, '', { 'Content-Range': 'bytes */' + stat.size });
          }
          res.writeHead(206, {
            'Content-Type': type,
            'Content-Length': end - start + 1,
            'Content-Range': 'bytes ' + start + '-' + end + '/' + stat.size,
            'Accept-Ranges': 'bytes',
            'Cache-Control': 'no-cache'
          });
          return fs.createReadStream(file, { start, end }).pipe(res);
        }
      }

      res.writeHead(status || 200, {
        'Content-Type': type,
        'Content-Length': stat.size,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'no-cache'
      });
      fs.createReadStream(file).pipe(res);
    });
  }
}).listen(port, '127.0.0.1', () => {
  console.log('Aneeba archive running at http://127.0.0.1:' + port);
});
