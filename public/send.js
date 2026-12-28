// Which employers' own forms can be shown inside Hireloud, so the application is sent without leaving it.
// Greenhouse, Lever and Workable allow it. SmartRecruiters and Ashby don't, so those open next to Hireloud.
export function inside(job) {
  const [kind, slug, key] = String(job?.id || "").split("~");
  if (!/^[\w.-]+$/.test(slug || "") || !/^[\w-]+$/.test(key || "")) return "";
  if (kind === "gh") return `https://job-boards.greenhouse.io/embed/job_app?for=${slug}&token=${key}`;
  if (kind === "lever") return /^https:\/\/jobs\.(eu\.)?lever\.co\/[\w.-]+\/[\w-]+$/.test(job.url || "") ? `${job.url}/apply` : `https://jobs.lever.co/${slug}/${key}/apply`;
  if (kind === "workable") return `https://apply.workable.com/${slug}/j/${key}/apply/`;
  return "";
}
