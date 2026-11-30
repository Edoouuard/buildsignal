"use strict";
// Automatic news wire: reads feed.json (refreshed by .github/workflows/update-feed.yml).
// Items are collected by script and are not editorially reviewed; the UI says so.
const wire = { data: null, error: null, topic: "", source: "", kind: "", region: "", query: "" };
const wireRegions = { fr: "France", eu: "Europe", intl: "International" };
const wireKind = k => k === "primary" ? "primary" : "press";
const wireEsc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const wireDay = iso => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
const wireStamp = iso => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(new Date(iso)) + " UTC";
const wireWhen = i => i.date || i.firstSeen;
const wireSafeUrl = u => /^https?:\/\//i.test(u) ? u : "#";

const wireReady = fetch("feed.json", { cache: "no-cache" })
  .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
  .then(d => { wire.data = d; d.items.sort((a, b) => wireWhen(b).localeCompare(wireWhen(a))); return d; })
  .catch(e => { wire.error = e; return null; });

function wireItem(i, compact = false) {
  const topics = (i.topics || []).map(t => `<span class="wire-topic">${wireEsc(wire.data.topics[t] || t)}</span>`).join("");
  const when = i.date ? `<time datetime="${wireEsc(i.date)}">${wireDay(i.date)}</time>` : `<span title="The feed gave no publication date">Seen ${wireDay(i.firstSeen)}</span>`;
  return `<li class="wire-item${compact ? " compact" : ""}">
    <div class="wire-meta mono">${when}<span class="wire-source">${wireEsc(i.publisher || i.source)}</span>${i.region && i.region !== "intl" ? `<span class="wire-region">${i.region.toUpperCase()}</span>` : ""}<span class="wire-kind ${wireKind(i.kind)}">${i.kind === "primary" ? "Primary" : "Coverage"}</span>${i.kind === "search" ? `<span title="Found by a news search">via ${wireEsc(i.source)}</span>` : ""}</div>
    <h3><a href="${wireEsc(wireSafeUrl(i.url))}" target="_blank" rel="noopener noreferrer">${wireEsc(i.title)} <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a></h3>
    ${!compact && i.summary ? `<p>${wireEsc(i.summary)}</p>` : ""}
    ${!compact && topics ? `<div class="wire-topics">${topics}</div>` : ""}
  </li>`;
}

function renderWire() {
  const list = document.getElementById("wire-list"), status = document.getElementById("wire-status");
  if (!wire.data) {
    status.textContent = wire.error ? "The news wire could not be loaded." : "Loading…";
    list.innerHTML = wire.error ? `<p class="empty">The news wire is unavailable right now. The curated radar and index are unaffected.</p>` : "";
    return;
  }
  const d = wire.data, q = wire.query.trim().toLowerCase();
  const items = d.items.filter(i =>
    (!wire.topic || (i.topics || []).includes(wire.topic)) &&
    (!wire.source || i.source === wire.source) &&
    (!wire.kind || wireKind(i.kind) === wire.kind) &&
    (!wire.region || (i.region || "intl") === wire.region) &&
    (!q || (i.title + " " + i.summary + " " + i.source + " " + (i.publisher || "")).toLowerCase().includes(q)));
  const ok = d.sources.filter(s => s.ok).length;
  status.textContent = `${items.length} of ${d.items.length} items · ${ok}/${d.sources.length} feeds reachable · updated ${wireStamp(d.updated)}`;
  document.getElementById("wire-reset").hidden = !(wire.topic || wire.source || wire.kind || wire.region || q);
  if (!items.length) { list.innerHTML = `<p class="empty">No items match these filters.</p>`; return; }
  const groups = new Map();
  for (const i of items) { const k = wireDay(wireWhen(i)); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(i); }
  list.innerHTML = [...groups].map(([day, g]) => `<section class="wire-day"><h3 class="group-title">${wireEsc(day)} <span class="mono">${g.length}</span></h3><ul class="wire-items">${g.map(i => wireItem(i)).join("")}</ul></section>`).join("");
}

function setupWire() {
  const d = wire.data;
  if (d) {
    document.getElementById("wire-topics").innerHTML = `<button data-wire-topic="" aria-pressed="true">All topics</button>` +
      Object.entries(d.topics).map(([id, label]) => `<button data-wire-topic="${wireEsc(id)}" aria-pressed="false">${wireEsc(label)}</button>`).join("");
    const names = [...new Set(d.items.map(i => i.source))].sort((a, b) => a.localeCompare(b));
    document.getElementById("wire-source").innerHTML = `<option value="">All sources</option>` + names.map(n => `<option>${wireEsc(n)}</option>`).join("");
    document.getElementById("wire-feeds").innerHTML = d.sources.slice().sort((a, b) => a.name.localeCompare(b.name)).map(s =>
      `<li><span class="wire-dot ${s.ok ? "ok" : "down"}" aria-hidden="true"></span>${wireEsc(s.name)} <span class="mono">${wireEsc(wireRegions[s.region] || "")} · ${s.ok ? (s.kind === "primary" ? "primary" : s.kind === "search" ? "news search" : "coverage") : "unreachable"}</span></li>`).join("");
    const week = Date.now() - 7 * 864e5;
    const fresh = d.items.filter(i => new Date(wireWhen(i)) >= week).length;
    const badge = document.getElementById("wire-badge");
    if (badge && fresh) { badge.textContent = fresh; badge.hidden = false; }
  }
  const panel = document.getElementById("latest-panel");
  panel.addEventListener("click", e => {
    const b = e.target.closest("[data-wire-topic]");
    if (!b) return;
    wire.topic = b.dataset.wireTopic;
    for (const x of document.querySelectorAll("[data-wire-topic]")) x.setAttribute("aria-pressed", x.dataset.wireTopic === wire.topic);
    renderWire();
  });
  document.getElementById("wire-kind").addEventListener("click", e => {
    const b = e.target.closest("[data-wire-kind]");
    if (!b) return;
    wire.kind = b.dataset.wireKind;
    for (const x of document.querySelectorAll("[data-wire-kind]")) x.setAttribute("aria-pressed", x.dataset.wireKind === wire.kind);
    renderWire();
  });
  document.getElementById("wire-region").addEventListener("click", e => {
    const b = e.target.closest("[data-wire-region]");
    if (!b) return;
    wire.region = b.dataset.wireRegion;
    for (const x of document.querySelectorAll("[data-wire-region]")) x.setAttribute("aria-pressed", x.dataset.wireRegion === wire.region);
    renderWire();
  });
  document.getElementById("wire-source").addEventListener("change", e => { wire.source = e.target.value; renderWire(); });
  document.getElementById("wire-search").addEventListener("input", e => { wire.query = e.target.value; renderWire(); });
  document.getElementById("wire-reset").addEventListener("click", () => {
    wire.topic = wire.source = wire.kind = wire.region = wire.query = "";
    document.getElementById("wire-search").value = ""; document.getElementById("wire-source").value = "";
    for (const x of document.querySelectorAll("[data-wire-topic],[data-wire-kind],[data-wire-region]")) x.setAttribute("aria-pressed", (x.dataset.wireTopic ?? x.dataset.wireKind ?? x.dataset.wireRegion) === "");
    renderWire();
  });
  renderWire();
}

// Latest items for one radar thesis (topic id = thesis id), shown under the thesis.
function wireForThesis(id) {
  const box = document.getElementById("thesis-wire");
  if (!box || !wire.data) return;
  const items = wire.data.items.filter(i => (i.topics || []).includes(id)).slice(0, 4);
  box.innerHTML = items.length ? `<div class="macro-wire"><div class="macro-wire-head"><span class="mono">LATEST ON THIS BOTTLENECK · AUTOMATIC, NOT REVIEWED</span><a class="inline-button" href="#latest" data-wire-open="${wireEsc(id)}">See all →</a></div><ul class="wire-items">${items.map(i => wireItem(i, true)).join("")}</ul></div>` : "";
}
function openWireTopic(id) {
  wire.topic = id; wire.source = wire.kind = wire.region = wire.query = "";
  for (const x of document.querySelectorAll("[data-wire-topic]")) x.setAttribute("aria-pressed", x.dataset.wireTopic === id);
  for (const x of document.querySelectorAll("[data-wire-kind],[data-wire-region]")) x.setAttribute("aria-pressed", (x.dataset.wireKind ?? x.dataset.wireRegion) === "");
  const search = document.getElementById("wire-search"), source = document.getElementById("wire-source");
  if (search) search.value = ""; if (source) source.value = "";
  renderWire();
}
