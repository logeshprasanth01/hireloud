// The open jobs, before anyone has said a word. Works without Sarvam.
import { CITY_NAMES, FIELD_NAMES, LEVELS, feed, pool } from "../lib/jobs.js";

export default async function browse(req, res) {
  const { city, field, level, easy, from } = req.query || {};
  const { jobs, employers } = await pool();
  res.setHeader("Cache-Control", jobs.length ? "public, s-maxage=600, stale-while-revalidate=3600" : "no-store");
  res.status(200).json({
    ...feed(jobs, { city: city === "remote" || CITY_NAMES.includes(city) ? city : "", field: FIELD_NAMES.includes(field) ? field : "", level: LEVELS.includes(level) ? level : "", easy: easy === "1", from: Math.min(2000, Math.max(0, Number(from) || 0)) }),
    all: jobs.length, employers, cities: CITY_NAMES, fields: FIELD_NAMES, levels: LEVELS,
  });
}
