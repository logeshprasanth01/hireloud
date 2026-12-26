import { ago } from "/proof.js";
const $ = (id) => document.getElementById(id);

// Someone who has already told us about their work goes straight back to it.
try {
  if (JSON.parse(localStorage.getItem("hireloud-1"))?.said) {
    $("cta").querySelector("svg").remove();
    for (const id of ["go", "cta"]) $(id).href = "/app";
    $("go").textContent = $("cta").querySelector("span").textContent = "Back to your jobs";
  }
} catch { /* a new visitor */ }

const dress = (tile, company) => {
  const picture = Object.assign(new Image(), { src: `/api/logo?of=${encodeURIComponent(company)}`, alt: "" });
  picture.onerror = () => picture.remove(); // the first letter stays
  tile.append(picture);
};
for (const tile of document.querySelectorAll("[data-logo]")) dress(tile, tile.dataset.logo);

const tabs = [...document.querySelectorAll("[role=tab]")];
const pick = (tab) => tabs.forEach((t) => { const on = t === tab; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; $(t.getAttribute("aria-controls")).hidden = !on; });
tabs.forEach((tab, i) => {
  tab.onclick = () => pick(tab);
  tab.onkeydown = ({ key }) => { const step = { ArrowRight: 1, ArrowLeft: -1 }[key]; if (step) { const next = tabs[(i + step + tabs.length) % tabs.length]; pick(next); next.focus(); } };
});

// The demo opens over the page, so the three steps can tell the story on their own.
const film = $("film");
$("play").onclick = () => { film.showModal(); const video = [...film.querySelectorAll("video")].find((v) => v.offsetParent); video?.play().catch(() => {}); video?.focus(); };
film.onclose = () => { for (const video of film.querySelectorAll("video")) video.pause(); };
film.onclick = (event) => { if (event.target === film) film.close(); };

// The newest real jobs, one from each employer.
try {
  const page = await (await fetch("/api/browse?from=0")).json(), seen = new Set();
  const jobs = page.jobs.filter((j) => !seen.has(j.company) && seen.add(j.company)).slice(0, 6);
  if (!jobs.length) throw new Error("none");
  const count = page.all.toLocaleString("en-IN");
  $("openTitle").textContent = `${count} jobs open right now`;
  $("openNote").textContent = `Read from ${page.employers} employers' own career pages: shops, hotels, support centres and tech. You always apply with them directly.`;
  $("all").textContent = `See all ${count} jobs`;
  $("jobs").replaceChildren(...jobs.map((job) => {
    const item = document.createElement("li"), link = document.createElement("a"), tile = Object.assign(document.createElement("span"), { className: "tile", textContent: job.company[0] });
    tile.setAttribute("aria-hidden", "true");
    dress(tile, job.company);
    link.href = "/app?job";
    link.onclick = () => { try { sessionStorage.setItem("hireloud-job", JSON.stringify(job)); } catch { /* opens the app instead */ } };
    const text = (tag, textContent) => Object.assign(document.createElement(tag), { textContent });
    link.append(tile, text("strong", job.title), text("span", job.company), text("span", [job.remote ? `${job.city}, remote` : job.city, ago(job.posted).toLowerCase()].filter(Boolean).join(", ")));
    link.insertAdjacentHTML("beforeend", '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>');
    item.append(link);
    return item;
  }));
} catch { $("jobs").remove(); }
