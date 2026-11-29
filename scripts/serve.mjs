// Minimal zero-dependency static server for the ./out export (preview only).
// Usage: node scripts/serve.mjs [--port 4175] [--dir out]
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";

const args = process.argv.slice(2);
const arg = (k, d) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : d;
};
const port = Number(arg("--port", process.env.PORT || 4175));
const root = resolve(arg("--dir", "out"));
const host = process.env.HOST || "0.0.0.0";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon",
};

if (!existsSync(root)) {
  console.error(`No ${root} directory — run "pnpm build" first.`);
  process.exit(1);
}

createServer((req, res) => {
  try {
    const url = new URL(req.url || "/", "http://x");
    let p = decodeURIComponent(url.pathname);
    let file = normalize(join(root, p));
    if (!file.startsWith(root)) {
      res.writeHead(403).end();
      return;
    }
    if (existsSync(file) && statSync(file).isDirectory()) {
      if (!p.endsWith("/")) {
        res.writeHead(308, { Location: p + "/" + url.search }).end();
        return;
      }
      file = join(file, "index.html");
    }
    if (!existsSync(file) && existsSync(file + ".html")) file += ".html";
    let status = 200;
    if (!existsSync(file)) {
      status = 404;
      file = join(root, "404.html");
    }
    const type = TYPES[extname(file)] || "application/octet-stream";
    const immutable = file.includes(`${join(root, "_next", "static")}`);
    res.writeHead(status, {
      "Content-Type": type,
      "Cache-Control": immutable ? "public, max-age=31536000, immutable" : "no-cache",
      "X-Content-Type-Options": "nosniff",
    });
    createReadStream(file).pipe(res);
  } catch {
    res.writeHead(500).end();
  }
}).listen(port, host, () => console.log(`Serving ${root} at http://localhost:${port}/`));
