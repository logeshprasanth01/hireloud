// Local server. On Vercel, the files in api/ and public/ are served directly.
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "public");
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".woff2": "font/woff2", ".svg": "image/svg+xml",
};
const routes = {
  "/api/hear": (await import("./api/hear.js")).default,
  "/api/turn": (await import("./api/turn.js")).default,
  "/api/story": (await import("./api/story.js")).default,
  "/api/say": (await import("./api/say.js")).default,
};

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  res.status = (code) => ((res.statusCode = code), res);
  res.json = (data) => {
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(data));
  };
  if (routes[pathname]) {
    const parts = [];
    let size = 0;
    for await (const part of req) {
      size += part.length;
      if (size > 4_500_000) return res.status(413).json({ error: "too_long" });
      parts.push(part);
    }
    try {
      req.body = parts.length ? JSON.parse(Buffer.concat(parts).toString()) : {};
    } catch {
      return res.status(400).json({ error: "bad_json" });
    }
    return routes[pathname](req, res);
  }
  const file = normalize(join(root, pathname === "/" ? "index.html" : pathname));
  if (!file.startsWith(root)) return res.status(404).end();
  try {
    res.setHeader("Content-Type", types[extname(file)] || "application/octet-stream");
    res.end(await readFile(file));
  } catch {
    res.status(404).end("Not found");
  }
});

const port = Number(process.env.PORT) || 3000;
server.listen(port, () => console.log(`You Did That is running at http://localhost:${port}`));
