// Called when the page opens, so the job list is ready before anyone finishes speaking.
import { pool } from "../lib/jobs.js";
export default async function warm(req, res) {
  const { jobs, employers, failed, at } = await pool();
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ jobs: jobs.length, employers, failed, at });
}
