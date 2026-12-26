// The employer's own icon, fetched here so visitors' browsers never call another site.
import { siteOf } from "../lib/jobs.js";

export default async function logo(req, res) {
  const site = siteOf(String(req.query?.of || ""));
  try {
    if (!site || process.env.BOARDS_BASE) throw new Error("none");
    const found = await fetch(`https://www.google.com/s2/favicons?domain=${site}&sz=128`, { signal: AbortSignal.timeout(5000) });
    const type = found.headers.get("content-type") || "";
    if (!found.ok || !type.startsWith("image/")) throw new Error("none");
    res.setHeader("Content-Type", type);
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=2592000");
    res.status(200).end(Buffer.from(await found.arrayBuffer()));
  } catch {
    res.setHeader("Cache-Control", "public, max-age=3600"); // the page shows a letter instead
    res.status(404).end();
  }
}
