import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve("dist/client");
const BACKEND_PORT = 3000;
const PORT = 3001;
const MIME = {
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".html": "text/html; charset=utf-8",
};

http
  .createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const rel = decodeURIComponent(url.pathname);
    const file = path.normalize(path.join(ROOT, rel));
    if (rel !== "/" && file.startsWith(ROOT) && fs.existsSync(file) && fs.statSync(file).isFile()) {
      res.writeHead(200, { "Content-Type": MIME[path.extname(file)] ?? "application/octet-stream" });
      fs.createReadStream(file).pipe(res);
      return;
    }

    const proxy = http.request(
      {
        hostname: "127.0.0.1",
        port: BACKEND_PORT,
        path: req.url,
        method: req.method,
        headers: { ...req.headers, host: "localhost:3000" },
      },
      (upstream) => {
        res.writeHead(upstream.statusCode ?? 502, upstream.headers);
        upstream.pipe(res);
      },
    );
    proxy.on("error", (error) => {
      res.writeHead(502);
      res.end(String(error));
    });
    req.pipe(proxy);
  })
  .listen(PORT, "127.0.0.1", () => {
    console.log(`Preview with CSS: http://127.0.0.1:${PORT}/`);
  });
