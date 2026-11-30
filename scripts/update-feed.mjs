// Collects recent items from the watched RSS/Atom feeds and merges them into site/feed.json.
// Usage: node scripts/update-feed.mjs [--dry-run]
// No dependencies: Node 20+ (global fetch).
import { readFile, writeFile } from "node:fs/promises";
import { feeds, topics } from "./feeds.mjs";

const OUT = new URL("../site/feed.json", import.meta.url);
const KEEP_DAYS = 90;
const MAX_ITEMS = 400;
const MAX_PER_SOURCE = 25;
const TIMEOUT_MS = 20000;
const dryRun = process.argv.includes("--dry-run");

const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", hellip: "…" };
const decode = s => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => {
  if (e[0] === "#") { const n = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return Number.isFinite(n) ? String.fromCodePoint(n) : m; }
  return entities[e.toLowerCase()] ?? m;
});
const unwrap = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
const text = s => decode(unwrap(s || "").replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const tag = (block, names) => {
  for (const n of names) {
    const m = block.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, "i"));
    if (m) return m[1];
  }
  return "";
};
const atomLink = block => {
  const links = [...block.matchAll(/<link\b([^>]*?)\/?>/gi)].map(m => m[1]);
  const pick = links.find(a => /rel=["']alternate["']/i.test(a)) || links.find(a => !/rel=/i.test(a)) || links[0];
  const href = pick && pick.match(/href=["']([^"']+)["']/i);
  return href ? decode(href[1]) : "";
};
const clip = (s, n) => s.length > n ? s.slice(0, s.lastIndexOf(" ", n) > n * 0.6 ? s.lastIndexOf(" ", n) : n).replace(/[,;:.\s]+$/, "") + "…" : s;

export function parseFeed(xml, base = "") {
  const isAtom = /<feed[\s>]/i.test(xml) && !/<rss[\s>]/i.test(xml);
  const blocks = [...xml.matchAll(isAtom ? /<entry\b[\s\S]*?<\/entry>/gi : /<item\b[\s\S]*?<\/item>/gi)].map(m => m[0]);
  return blocks.map(b => {
    const title = text(tag(b, ["title"]));
    let link = isAtom ? atomLink(b) : text(tag(b, ["link"])) || atomLink(b);
    if (!link) { const g = text(tag(b, ["guid", "id"])); if (/^https?:\/\//.test(g)) link = g; }
    if (link && base) { try { link = new URL(link.trim(), base).toString(); } catch {} }
    // Bing News wraps article links in a redirect; keep the publisher's URL.
    if (/bing\.com\/news\/apiclick/i.test(link)) { try { link = new URL(link).searchParams.get("url") || link; } catch {} }
    const rawDate = text(tag(b, ["pubDate", "published", "dc:date", "updated", "date"]));
    const summary = text(tag(b, ["description", "summary", "content:encoded", "content"]));
    const publisher = text(tag(b, ["source", "News:Source"]));
    const d = rawDate ? new Date(rawDate) : null;
    let t = title;
    if (publisher && t.endsWith(" - " + publisher)) t = t.slice(0, -(publisher.length + 3));
    return { title: t, link: link.trim(), date: d && !isNaN(d) ? d.toISOString() : null, summary, publisher };
  }).filter(i => i.title && /^https?:\/\//.test(i.link));
}

const canonical = url => {
  try {
    const u = new URL(url);
    for (const k of [...u.searchParams.keys()]) if (/^(utm_|ref$|source$|fbclid|gclid)/i.test(k)) u.searchParams.delete(k);
    u.hash = "";
    return u.toString().replace(/\/$/, "");
  } catch { return url; }
};
// Each keyword must start at a word boundary ("edge" does not match "knowledge"), accents included.
const matchers = Object.entries(topics).filter(([, t]) => t.words).map(([id, t]) => [id, t.titleOnly, new RegExp(`(?<![\\p{L}\\p{N}])(?:${t.words.map(w => w.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/'/g, "['’]")).join("|")})`, "iu")]);
const derived = Object.entries(topics).filter(([, t]) => t.derived);
export function topicsFor(item) {
  const hay = `${item.title} ${item.summary}`;
  const found = matchers.filter(([, titleOnly, re]) => re.test(titleOnly ? item.title : hay)).map(([id]) => id);
  for (const [id, t] of derived) if (t.derived.every(d => found.includes(d))) found.unshift(id);
  return found;
}
const keep = (feed, itemTopics) => feed.filter === true ? itemTopics.length > 0 : Array.isArray(feed.filter) ? feed.filter.some(t => itemTopics.includes(t)) : true;

// EU Funding & Tenders portal: open and forthcoming grant topics, newest first.
const SEDIA_RELEVANT = /\b(AI|artificial intelligence|GenAI|digital|data|cloud|edge|semiconductor|chips?|quantum|robot\w*|energy|grid|electricity|battery|batteries|hydrogen|storage|cyber\w*|start-?ups?|SMEs?|scale-?ups?|EIC|innovation|manufacturing|compute|computing|HPC)\b/i;
async function fetchSedia(feed) {
  const form = new FormData();
  const json = o => new Blob([JSON.stringify(o)], { type: "application/json" });
  form.append("query", json({ bool: { must: [{ terms: { type: ["1", "2", "8"] } }, { terms: { status: ["31094501", "31094502"] } }] } }));
  form.append("sort", json({ order: "DESC", field: "startDate" }));
  form.append("languages", json(["en"]));
  const res = await fetch(`${feed.urls[0]}?apiKey=SEDIA&text=***&pageSize=100&pageNumber=1`, { method: "POST", body: form, signal: AbortSignal.timeout(TIMEOUT_MS), headers: { "user-agent": "BuildsignalBot/1.0 (+https://github.com/Edoouuard/buildsignal)", accept: "application/json" } });
  if (!res.ok) throw new Error(`${feed.urls[0]} → HTTP ${res.status}`);
  const data = await res.json();
  if (!(data.results || []).length) throw new Error(`${feed.urls[0]} → no results (${Object.keys(data).join(",")})`);
  const first = v => Array.isArray(v) ? v[0] : v;
  const items = data.results.map(r => {
    const m = r.metadata || {};
    const id = first(m.identifier) || first(m.callIdentifier);
    const title = first(m.title) || r.summary || id;
    // The API returns offsets like +0200; normalise to +02:00 before parsing.
    const when = v => { const x = v ? new Date(String(v).replace(/([+-]\d{2})(\d{2})$/, "$1:$2")) : null; return x && !isNaN(x) ? x : null; };
    const opens = when(first(m.startDate)), deadline = when(first(m.deadlineDate));
    // Item date = when the topic first appeared on the portal (opening dates are often months ahead).
    const d = when(first(m.esDA_FirstIngestDate)) || (opens && opens <= new Date() ? opens : null);
    const forthcoming = first(m.status) === "31094501";
    const day = x => x.toISOString().slice(0, 10);
    return {
      title: text(String(title || "")),
      summary: [forthcoming ? `Forthcoming${opens ? ", opens " + day(opens) : ""}` : "Open", deadline ? `deadline ${day(deadline)}` : "", id].filter(Boolean).map(String).join(" · "),
      publisher: "",
      link: id ? `https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/opportunities/topic-details/${encodeURIComponent(String(id).toLowerCase())}` : (r.url || ""),
      date: d ? d.toISOString() : null
    };
  }).filter(i => i.title && /^https?:\/\//.test(i.link) && SEDIA_RELEVANT.test(i.title + " " + i.summary));
  return { url: feed.urls[0], items, force: ["calls"] };
}

async function fetchFeed(feed) {
  if (feed.type === "sedia") return fetchSedia(feed);
  const errors = [];
  for (const url of feed.urls) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
        redirect: "follow",
        headers: { "user-agent": "BuildsignalBot/1.0 (+https://github.com/Edoouuard/buildsignal)", accept: "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5" }
      });
      if (!res.ok) { errors.push(`${url} → HTTP ${res.status}`); continue; }
      const body = await res.text();
      const xmlBase = (body.match(/<feed\b[^>]*xml:base=["']([^"']+)["']/i) || [])[1];
      const items = parseFeed(body, xmlBase ? new URL(xmlBase, url).toString() : url);
      if (!items.length) { errors.push(`${url} → no items (${res.headers.get("content-type") || "unknown type"}: ${body.slice(0, 60).replace(/\s+/g, " ")})`); continue; }
      return { url, items };
    } catch (e) { errors.push(`${url} → ${e.name === "TimeoutError" ? "timeout" : e.message}`); }
  }
  throw new Error(errors.join("; "));
}

async function main() {
  const now = new Date();
  const cutoff = new Date(now - KEEP_DAYS * 864e5).toISOString();
  const future = new Date(+now + 2 * 864e5).toISOString();
  let previous = { items: [] };
  try { previous = JSON.parse(await readFile(OUT, "utf8")); } catch {}
  // Re-check stored items against the current config, so removed sources and tightened filters apply to history too.
  const feedByName = new Map(feeds.map(f => [f.name, f]));
  const byUrl = new Map();
  for (const i of previous.items || []) {
    const feed = feedByName.get(i.source);
    if (!feed) continue;
    const t = [...new Set([...(feed.type === "sedia" ? ["calls"] : []), ...topicsFor(i)])];
    if (!keep(feed, t)) continue;
    byUrl.set(i.id, { ...i, region: feed.region || "intl", topics: t });
  }

  const results = await Promise.all(feeds.map(async feed => {
    try {
      const { url, items, force = [] } = await fetchFeed(feed);
      let added = 0, kept = 0;
      for (const it of items) {
        const id = canonical(it.link);
        const known = byUrl.get(id);
        const date = it.date && it.date <= future ? it.date : known?.date || null;
        const firstSeen = known?.firstSeen || now.toISOString();
        const effective = date || firstSeen;
        if (effective < cutoff) continue;
        const itemTopics = [...new Set([...force, ...topicsFor(it)])];
        if (!keep(feed, itemTopics)) continue;
        kept++;
        if (!known) added++;
        byUrl.set(id, { id, source: feed.name, region: feed.region || "intl", kind: feed.kind, ...(it.publisher && feed.kind === "search" ? { publisher: it.publisher } : {}), title: clip(it.title, 200), url: it.link, date, firstSeen, summary: /news\.google\.com/.test(url) ? "" : clip(it.summary, 320), topics: itemTopics });
      }
      return { name: feed.name, region: feed.region || "intl", kind: feed.kind, feed: url, ok: true, items: kept, added };
    } catch (e) {
      return { name: feed.name, region: feed.region || "intl", kind: feed.kind, feed: feed.urls[0], ok: false, error: e.message.slice(0, 300) };
    }
  }));

  const sortKey = i => i.date || i.firstSeen;
  const perSource = new Map();
  const items = [...byUrl.values()]
    .filter(i => sortKey(i) >= cutoff)
    .sort((a, b) => sortKey(b).localeCompare(sortKey(a)))
    .filter(i => { const n = (perSource.get(i.source) || 0) + 1; perSource.set(i.source, n); return n <= MAX_PER_SOURCE; })
    .slice(0, MAX_ITEMS);

  const out = { updated: now.toISOString(), keepDays: KEEP_DAYS, topics: Object.fromEntries(Object.entries(topics).map(([id, t]) => [id, t.label])), sources: results, items };
  for (const r of results) console.log(`${r.ok ? "ok  " : "FAIL"} ${r.name.padEnd(28)} ${r.ok ? `${r.items} kept, ${r.added} new` : r.error}`);
  console.log(`${items.length} items total, ${results.filter(r => r.ok).length}/${results.length} feeds reachable`);

  // Only rewrite when the content changed, so scheduled runs do not create empty commits.
  const strip = o => JSON.stringify({ ...o, updated: undefined, sources: o.sources?.map(({ added, ...s }) => s) });
  if (strip(out) === strip(previous)) { console.log("No change."); return; }
  if (!dryRun) await writeFile(OUT, JSON.stringify(out, null, 1) + "\n");
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch(e => { console.error(e); process.exit(1); });
