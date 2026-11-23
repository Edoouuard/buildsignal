"use strict";
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const sectors = ["",...new Set(signals.map(s=>s.sector))];
const byId = Object.fromEntries(signals.map(s=>[s.id,s]));
const views = ["index","scenarios","sources"];
let sector = "", view = "index", opener;
const search = $("search"), type = $("type"), detail = $("detail");
$("total-signals").textContent=signals.length;
$("total-sources").textContent=Object.keys(sources).length;
$("search-icon").innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg>';
$("sectors").innerHTML=sectors.map((c,i)=>`<button class="sector" data-sector="${i}" aria-pressed="${!i}">${esc(c||"All sectors")}</button>`).join("");
type.insertAdjacentHTML("beforeend",[...new Set(Object.values(sources).map(s=>s.type))].map(t=>`<option>${esc(t)}</option>`).join(""));

const mark = s=>`<span class="monogram ${esc(s.color)}" aria-hidden="true">${esc(s.mark)}</span>`;
const sourceLink = s=>`<a class="source-link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.doc)} <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a>`;

function render() {
  const terms=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hit=signals.filter(item=>{
    const s=sources[item.source];
    return (!sector||item.sector===sector)&&(!type.value||s.type===type.value)&&terms.every(t=>[item.title,item.need,item.sector,item.wedge,item.buyer,item.mvp,item.tags.join(" "),s.name,s.type].join(" ").toLowerCase().includes(t));
  });
  $("count").textContent=`${hit.length} ${hit.length===1?"signal":"signals"}`;
  $("reset").hidden=!sector&&!type.value&&!terms.length;
  $("feed").innerHTML=hit.length ? hit.map(item=>{
    const s=sources[item.source];
    return `<article class="card"><div class="meta">${mark(s)}<span>${esc(s.name)}</span><span class="kind">${esc(s.type)}</span></div>
    <h3><button data-open="${item.id}">${esc(item.title)}</button></h3><p class="need">${esc(item.need)}</p>
    <div class="tags">${item.tags.map(t=>`<span>${esc(t)}</span>`).join("")}</div>
    <div class="card-bottom"><span class="mono">${esc(s.date)}</span><button class="inline-button" data-open="${item.id}" aria-label="Read brief: ${esc(item.title)}">Read brief <span aria-hidden="true">↗</span></button></div></article>`;
  }).join("") : '<div class="empty"><h3>No signals match</h3><p>Try a broader term like “inference” or clear your filters to return to the full index.</p></div>';
}
function setSector(value){
  sector=value;
  for(const b of $("sectors").children)b.setAttribute("aria-pressed",sectors[Number(b.dataset.sector)]===sector);
}
function setView(next,move=false){
  view=views.includes(next)?next:"index";
  for(const v of views)$(v+"-panel").hidden=v!==view;
  document.querySelectorAll("[data-view]").forEach(b=>b.dataset.view===view?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));
  if(move)$(view+"-panel").scrollIntoView({block:"nearest"});
}
function showBrief(id,trigger){
  const item=byId[id]; if(!item)return;
  const s=sources[item.source]; opener=trigger;
  $("detail-body").innerHTML=`<div class="meta">${mark(s)} <span>${esc(s.name)} · ${esc(s.type)}</span></div>
    <h2 id="detail-title">${esc(item.title)}</h2><div class="tags">${item.tags.map(t=>`<span>${esc(t)}</span>`).join("")}</div>
    <section class="brief-block"><h3>Published signal</h3><p>${esc(item.need)}</p>${sourceLink(s)}<p class="mono">${esc(s.date)} · Primary source reviewed ${esc(item.observedAt)}</p></section>
    <section class="brief-block"><h3>Support and status</h3><p>${esc(s.support)}</p><p class="mono">${esc(s.status)}</p></section>
    <section class="brief-block"><div class="eyebrow">EDITORIAL HYPOTHESIS · NOT VALIDATED</div><h3>${esc(item.wedge)}</h3>
    <dl><div><dt>Potential buyer</dt><dd>${esc(item.buyer)}</dd></div><div><dt>Technical MVP</dt><dd>${esc(item.mvp)}</dd></div><div><dt>What would invalidate it?</dt><dd>${esc(item.test)}</dd></div></dl></section>`;
  detail.showModal(); detail.scrollTop=0;
}
$("scenarios").innerHTML=scenarios.map(s=>`<article class="scenario"><div class="eyebrow">SCENARIO ${s.num} / CONDITIONAL</div><h3>${esc(s.title)}</h3><p>${esc(s.premise)}</p><p>${esc(s.watch)}</p><div class="scenario-links">${s.ids.map(id=>`<button class="inline-button" data-open="${id}">${esc(byId[id].title)} <span aria-hidden="true">↗</span></button>`).join("")}</div></article>`).join("");
$("sources").innerHTML=Object.entries(sources).map(([id,s])=>`<article class="source-card"><div class="meta">${mark(s)} ${esc(s.name)} <span class="kind">${esc(s.status)}</span></div><h3>${esc(s.doc)}</h3><p>${esc(s.support)}</p><div class="meta mono">${esc(s.date)} · ${signals.filter(i=>i.source===id).length} indexed ${signals.filter(i=>i.source===id).length===1?"signal":"signals"}</div>${sourceLink(s)}</article>`).join("");
document.addEventListener("click", e=>{
  const button=e.target.closest("button");
  if(!button)return;
  if(button.hasAttribute("data-sector")){setSector(sectors[Number(button.dataset.sector)]);render();}
  if(button.dataset.view)setView(button.dataset.view,button.dataset.view!=="index");
  if(button.dataset.open)showBrief(button.dataset.open,button);
});
document.querySelector(".top .wordmark").addEventListener("click",e=>{e.preventDefault();setView("index");window.scrollTo(0,0);});
search.addEventListener("input",render);
type.addEventListener("change",render);
$("reset").addEventListener("click",()=>{search.value="";type.value="";setSector("");render();search.focus();});
$("close").addEventListener("click",()=>detail.close());
detail.addEventListener("click",e=>{if(e.target===detail){const r=detail.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)detail.close();}});
detail.addEventListener("close",()=>opener?.focus());
document.addEventListener("keydown",e=>{if(e.key==="/"&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!detail.open&&!e.target.closest("input,textarea,select,[contenteditable]")){e.preventDefault();setView("index");search.focus();}});
render();
