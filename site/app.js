"use strict";
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const allSignals = [...currentSignals,...signals];
const sectors = ["",...new Set(allSignals.map(s=>s.sector))];
const byId = Object.fromEntries(allSignals.map(s=>[s.id,s]));
const views = ["radar","index","scenarios","sources","latest"];
let sector = "", view = "radar", scope="all", trendFilter="all", opener;
const search = $("search"), type = $("type"), issuer=$("issuer"), detail = $("detail");
$("total-signals").textContent=allSignals.length;
$("macro-count").textContent=macroTheses.length;
$("search-icon").innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg>';
$("sectors").innerHTML=sectors.map((c,i)=>`<button class="sector" data-sector="${i}" aria-pressed="${!i}">${esc(c||"All sectors")}</button>`).join("");

const brandFiles = new Map(Object.entries({
  "Y Combinator":"ycombinator","Anthropic":"anthropic","OpenAI":"openai","Microsoft":"microsoft",
  "Google":"google","Alphabet":"google","Google Cloud":"googlecloud","Google for Startups":"google",
  "Amazon":"amazon","AWS":"amazonaws","Meta":"meta","Apple":"apple","NVIDIA":"nvidia","AMD":"amd",
  "Cloudflare":"cloudflare","PyTorch Foundation":"pytorch","CNCF":"cncf","Mozilla Foundation":"mozilla"
}));
const brand = name=>brandFiles.has(name)?`<img class="source-logo" src="assets/brands/${brandFiles.get(name)}.svg" width="20" height="20" alt="" decoding="async">`:"";
const mark = s=>brand(s.name);
const sourceLink = s=>`<a class="source-link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.doc)} <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a>`;
const relatedLink = s=>s.related?`<a class="source-link" href="${esc(s.related.url)}" target="_blank" rel="noopener noreferrer">${esc(s.related.label)} <span aria-hidden="true">↗</span></a>`:"";
const inNovember = s=>Boolean(s.iso&&s.iso>=windowStart&&s.iso<=editionDate);
const isNovember = i=>inNovember(sources[i.source]);
const byDate = (a,b)=>(sources[b.source].iso||"").localeCompare(sources[a.source].iso||"");
const november = currentSignals.filter(isNovember).sort(byDate);
const background = currentSignals.filter(i=>!isNovember(i)).sort(byDate);
const edition = ()=>scope==="current"?november:scope==="archive"?signals:[...november,...background,...signals];
const context = s=>s.iso&&s.iso<windowStart;
const sourceStatus = s=>s.status;
const issuerNames = [...new Set(Object.values(sources).map(s=>s.name))].sort((a,b)=>a.localeCompare(b));
const issuerOptions = [...issuerNames];
const featured = ["Y Combinator","Anthropic","OpenAI","NLnet","ARPA-E"];
issuer.innerHTML='<option value="">All organizations</option>'+issuerOptions.map(n=>`<option>${esc(n)}</option>`).join("");
$("issuer-shortcuts").innerHTML='<span class="mono quick-label">QUICK SOURCES</span>'+featured.map(n=>`<button class="sector brand-text" data-issuer="${esc(n)}" aria-pressed="false">${brand(n)}${esc(n)}</button>`).join("");
document.querySelectorAll(".hero-links button").forEach(button=>button.insertAdjacentHTML("afterbegin",brand(button.dataset.browse)));
const trendScore = group=>{
  const entries=group.ids.map(id=>sources[byId[id].source]);
  const recent=entries.filter(inNovember);
  const distinct=new Set(recent.map(s=>s.evidenceFamily||s.name)).size;
  const multiple=distinct>=2&&!group.shared;
  return {multiple,label:multiple?"Multi-source":group.shared?"Linked evidence":entries.length>recent.length?"November + context":"Single signal",recent:recent.length,distinct:group.shared?Math.min(1,distinct):distinct};
};
function updateTypes(){
  type.innerHTML='<option value="">All signal types</option>'+[...new Set(edition().map(i=>sources[i.source].type))].sort().map(t=>`<option>${esc(t)}</option>`).join("");
}

function render() {
  const terms=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hit=edition().filter(item=>{
    const s=sources[item.source];
    return (!issuer.value||s.name===issuer.value)&&(!sector||item.sector===sector)&&(!type.value||s.type===type.value)&&terms.every(t=>[item.title,item.need,item.sector,item.wedge,item.buyer,item.mvp,item.scene,item.example,item.tags.join(" "),s.name,s.type,s.doc,s.status].join(" ").toLowerCase().includes(t));
  });
  $("count").textContent=`${hit.length} ${hit.length===1?"signal":"signals"}`;
  $("reset").hidden=!sector&&!type.value&&!terms.length&&!issuer.value;
  const card = item=>{
    const s=sources[item.source];
    return `<article class="card"><div class="meta">${mark(s)}<span>${esc(s.name)}</span><span class="kind">${esc(sourceStatus(s))}</span></div>
    <h3><button data-open="${item.id}">${esc(item.title)}</button></h3>${item.scene?`<p class="need"><span class="card-label mono">EXAMPLE</span> ${esc(item.scene)}</p><p class="card-wedge"><span class="card-label mono">BUILD</span> ${esc(item.wedge)}</p>`:`<p class="need">${esc(item.need)}</p>`}
    <div class="tags">${item.tags.map(t=>`<span>${esc(t)}</span>`).join("")}</div>
    <div class="card-bottom"><span class="mono">${esc(s.date)}</span><button class="inline-button" data-open="${item.id}" aria-label="Read brief: ${esc(item.title)}">Read brief <span aria-hidden="true">↗</span></button></div></article>`;
  };
  const section=(name,items)=>items.length?`<section class="result-group"><h3 class="group-title">${esc(name)} <span class="mono">${items.length}</span></h3><div class="feed">${items.map(card).join("")}</div></section>`:"";
  $("feed").innerHTML=hit.length ? (scope!=="all"?`<div class="feed">${hit.map(card).join("")}</div>`:
    section("November publications and openings",hit.filter(isNovember))+
    section("Current Y Combinator requests",hit.filter(i=>i.source==="yc"))+
    section("October context and undated programmes",hit.filter(i=>sources[i.source].edition&&!isNovember(i)))+
    section("Founding research and programme references",hit.filter(i=>!sources[i.source].edition&&i.source!=="yc"))) :
    '<div class="empty"><h3>No signals match</h3><p>Try switching to All signals or clearing your filters.</p></div>';
}
function setScope(next){
  scope=next;
  for(const b of $("scope").children)b.setAttribute("aria-pressed",b.dataset.scope===scope);
  $("scope-note").textContent=scope==="current"?"Dated November 1–23 only":scope==="archive"?"YC, Anthropic, OpenAI, NLnet and ARPA-E references":`${november.length} November signals · founding sources retained`;
  updateTypes();
  setSector("");
  render();
}
function setIssuer(value){
  issuer.value=value;
  for(const b of $("issuer-shortcuts").querySelectorAll("button"))b.setAttribute("aria-pressed",b.dataset.issuer===issuer.value);
  render();
}
function setSector(value){
  sector=value;
  for(const b of $("sectors").children)b.setAttribute("aria-pressed",sectors[Number(b.dataset.sector)]===sector);
}
function setView(next,move=false){
  view=views.includes(next)?next:"radar";
  for(const v of views)$(v+"-panel").hidden=v!==view;
  document.querySelectorAll("[data-view]").forEach(b=>b.dataset.view===view?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));
  if(move)window.scrollTo(0,0);
}
let activeMacro = macroTheses[0].id;
const linkOut = (url,label,cls="")=>`<a ${cls?`class="${cls}"`:""} href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a>`;
const evidenceCard = (id,role)=>{const [name,date,type,url,claim]=macroEvidence[id];return `<div class="macro-evidence"><span class="mono evidence-role">${esc(role||type)}</span><span class="mono evidence-date">${esc(date)}</span><div class="brand-text evidence-brand">${brand(name)}${linkOut(url,name,"evidence-source")}</div><p>${esc(claim)}</p></div>`;};
$("macro-menu").innerHTML=macroTheses.map((t,i)=>`<a class="radar-choice" href="#radar/${t.id}" data-macro="${t.id}"><span class="radar-num mono">${String(i+1).padStart(2,"0")}</span><span><small class="mono">${esc(t.sector)}</small><strong>${esc(t.label)}</strong></span><span class="radar-arrow" aria-hidden="true">→</span></a>`).join("");
function renderMacro(id){
  const t=macroTheses.find(s=>s.id===id)||macroTheses[0];
  activeMacro=t.id;
  $("macro-menu").querySelectorAll("[data-macro]").forEach(a=>a.dataset.macro===t.id?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current"));
  $("macro-detail").innerHTML=`<div class="thesis-head"><div class="eyebrow">${esc(t.sector)} <span class="thesis-tag">EDITORIAL THESIS</span></div><h3 id="thesis-title">${esc(t.title)}</h3><p>${esc(t.summary)}</p></div>
    <div class="wedge-banner"><div><div class="mono">FIRST PRODUCT TO TEST</div><h4>${esc(t.product)}</h4></div><button class="primary-action" data-product="${t.id}">Open build brief <span aria-hidden="true">↗</span></button></div>
    <div class="macro-proof"><h4>Evidence and counterpoints</h4><div class="macro-evidence-grid">${t.evidence.map(([role,key])=>evidenceCard(key,role)).join("")}</div>
    <div class="evidence-limit"><div><span class="mono">WHAT THIS DOES NOT PROVE</span><p>${esc(t.limit)}</p></div>${linkOut(macroEvidence[t.limitSource][3],"Read "+macroEvidence[t.limitSource][0],"inline-button")}</div>
    <div class="macro-watch"><span class="mono">WHAT TO WATCH NEXT</span><p>${esc(macroWatch[t.id])}</p></div></div><div id="thesis-wire"></div>`;
  wireForThesis(t.id);
}
const coverageRow = ([id,topic,official])=>{const [name,date,period,url]=macroEvidence[id];return `<div class="coverage-row"><strong class="brand-text">${brand(name)}${esc(name)}</strong><span>${esc(period)}</span><time>${esc(date)}</time><span>${esc(topic)}</span><div>${linkOut(url,"Evidence","inline-button")}${official?linkOut(official,"Issuer IR","inline-button"):""}</div></div>`;};
$("earnings-ledger").innerHTML=`<details open><summary><span><span class="eyebrow">FALL 2026 / SOURCE LEDGER</span><strong>What management actually reported</strong></span><span class="mono ledger-count">${earningsCoverage.length} companies</span></summary><div class="coverage"><div class="coverage-row coverage-label mono" aria-hidden="true"><span>COMPANY</span><span>PERIOD / RECORD</span><span>CALL / RELEASE DATE</span><span>BOTTLENECK REVIEWED</span><span>PROVENANCE</span></div>${earningsCoverage.map(coverageRow).join("")}</div></details>`;
$("macro-sources").innerHTML=Object.keys(macroEvidence).map(id=>evidenceCard(id)).join("");
function showProduct(id,trigger){
  const t=macroTheses.find(s=>s.id===id);if(!t)return;
  opener=trigger;
  $("detail-label").textContent="FOUNDER BUILD BRIEF";
  $("detail-body").innerHTML=`<div class="eyebrow">EDITORIAL HYPOTHESIS · NOT VALIDATED</div><h2 id="detail-title">${esc(t.product)}</h2>
    <section class="brief-block scene"><h3>First product workflow</h3><dl><div><dt>Potential buyer</dt><dd>${esc(t.buyer)}</dd></div><div><dt>Inputs</dt><dd>${esc(t.input)}</dd></div><div><dt>Output</dt><dd>${esc(t.output)}</dd></div><div><dt>First test and kill criterion</dt><dd>${esc(t.test)}</dd></div></dl></section>
    <section class="brief-block"><h3>Related signal briefs</h3><div class="evidence-list">${t.briefs.map(id=>`<button class="evidence-row inline-button" data-open="${id}">${esc(byId[id].title)} <span aria-hidden="true">↗</span></button>`).join("")}</div></section>`;
  detail.showModal();detail.scrollTop=0;
}
function route(move=false){
  const [next,thesis]=location.hash.slice(1).split("/");
  setView(next,move);
  if(view==="radar")renderMacro(thesis);
}
function navigate(next){
  if(next!==location.hash)history.pushState(null,"",next);
  route(true);
}
function showBrief(id,trigger){
  const item=byId[id]; if(!item)return;
  const s=sources[item.source]; if(!detail.open)opener=trigger;
  $("detail-label").textContent="SIGNAL BRIEF";
  $("detail-body").innerHTML=`<div class="meta">${mark(s)} <span>${esc(s.name)} · ${esc(s.type)}</span></div>
    <h2 id="detail-title">${esc(item.title)}</h2><div class="tags">${item.tags.map(t=>`<span>${esc(t)}</span>`).join("")}</div>
    ${item.scene?`<section class="brief-block scene"><div class="eyebrow">ILLUSTRATIVE WORKFLOW · NOT A REPORTED EVENT</div><p>${esc(item.scene)}</p><div class="example mono">${esc(item.example)}</div></section>`:""}
    <section class="brief-block"><h3>Published signal</h3><p>${esc(item.need)}</p><div class="links">${sourceLink(s)}${relatedLink(s)}</div><p class="mono">${esc(s.date)} · Primary source reviewed ${esc(item.observedAt)}</p></section>
    <section class="brief-block"><h3>Support and status</h3><p>${esc(s.support)}</p><p class="mono">${esc(s.status)}</p></section>
    <section class="brief-block"><div class="eyebrow">EDITORIAL HYPOTHESIS · NOT VALIDATED</div><h3>${esc(item.wedge)}</h3>
    <dl><div><dt>Potential buyer</dt><dd>${esc(item.buyer)}</dd></div><div><dt>Technical MVP</dt><dd>${esc(item.mvp)}</dd></div><div><dt>What would invalidate it?</dt><dd>${esc(item.test)}</dd></div></dl></section>`;
  if(!detail.open)detail.showModal();
  else $("close").focus();
  detail.scrollTop=0;
}
function renderTrends(){
  for(const b of $("trend-filter").children)b.setAttribute("aria-pressed",b.dataset.trend===trendFilter);
  const clusters=trendGroups.map(group=>({group,...trendScore(group)})).sort((a,b)=>Number(b.multiple)-Number(a.multiple));
  $("scenarios").innerHTML=clusters.filter(s=>trendFilter==="all"||s.multiple===(trendFilter==="multiple")).map(({group:s,label,recent,multiple,distinct})=>`<article class="scenario">
    <div class="trend-meta"><div class="eyebrow">CLUSTER ${esc(s.num)}</div><span class="kind ${multiple?"supported":""}">${esc(label)} · ${recent} Nov ${recent===1?"signal":"signals"}${multiple?` · ${distinct} independent groups`:""}</span></div>
    <h3>${esc(s.title)}</h3><p>${esc(s.premise)}</p>
    <div class="evidence-list">${s.ids.map(id=>{const item=byId[id], src=sources[item.source];return `<div class="evidence-row"><span class="brand-text mono">${brand(src.name)}${esc(src.date)} · ${esc(src.name)} · ${esc(context(src)?"October context":sourceStatus(src))}</span><button class="inline-button" data-open="${esc(id)}">${esc(item.title)} <span aria-hidden="true">↗</span></button></div>`;}).join("")}</div>
    <div class="trend-take"><p><strong>What to watch:</strong> ${esc(s.watch)}</p><p><strong>Evidence limit:</strong> ${esc(s.limit)}</p></div></article>`).join("");
}
const sourceCards = pairs=>pairs.map(([id,s])=>{const n=allSignals.filter(i=>i.source===id).length;return `<article class="source-card"><div class="meta">${mark(s)} ${esc(s.name)} <span class="kind">${esc(sourceStatus(s))}</span></div><h3>${esc(s.doc)}</h3><p>${esc(s.support)}</p><div class="meta mono">${esc(s.date)} · ${n} indexed ${n===1?"signal":"signals"}</div><div class="links">${sourceLink(s)}${relatedLink(s)}<button class="inline-button" data-browse="${esc(s.name)}">Browse ${esc(s.name)} signals</button></div></article>`;}).join("");
$("sources").innerHTML=sourceCards(Object.entries(sources).filter(([,s])=>s.edition).sort(([,a],[,b])=>(b.iso||"").localeCompare(a.iso||"")));
$("archive-sources").innerHTML=sourceCards(Object.entries(sources).filter(([,s])=>!s.edition));
document.addEventListener("click", e=>{
  const macro=e.target.closest("[data-macro]");
  if(macro&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
    e.preventDefault();
    const target=macro.getAttribute("href");
    if(location.hash!==target){history.pushState(null,"",target);route();}
    if(matchMedia("(max-width: 700px)").matches)$("macro-detail").scrollIntoView({block:"start"});
    return;
  }
  const wireLink=e.target.closest("[data-wire-open]");
  if(wireLink){e.preventDefault();openWireTopic(wireLink.dataset.wireOpen);navigate("#latest");return;}
  const button=e.target.closest("button");
  if(!button)return;
  if(button.hasAttribute("data-sector")){setSector(sectors[Number(button.dataset.sector)]);render();}
  if(button.dataset.view)navigate("#"+button.dataset.view+(button.dataset.view==="radar"?"/"+activeMacro:""));
  if(button.dataset.product)showProduct(button.dataset.product,button);
  if(button.dataset.open)showBrief(button.dataset.open,button);
  if(button.dataset.scope)setScope(button.dataset.scope);
  if(button.dataset.issuer){const next=issuer.value===button.dataset.issuer?"":button.dataset.issuer;search.value="";setScope("all");setIssuer(next);}
  if(button.dataset.browse){search.value="";setScope("all");setIssuer(button.dataset.browse);navigate("#index");$("index-title").setAttribute("tabindex","-1");$("index-title").focus();}
  if(button.dataset.trend){trendFilter=button.dataset.trend;renderTrends();}
});
document.querySelector(".top .wordmark").addEventListener("click",e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();navigate("#radar");});
search.addEventListener("input",render);
type.addEventListener("change",render);
issuer.addEventListener("change",()=>setIssuer(issuer.value));
$("reset").addEventListener("click",()=>{search.value="";type.value="";setSector("");setIssuer("");search.focus();});
$("close").addEventListener("click",()=>detail.close());
detail.addEventListener("click",e=>{if(e.target===detail){const r=detail.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)detail.close();}});
detail.addEventListener("close",()=>opener?.focus());
document.addEventListener("keydown",e=>{if(e.key==="/"&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!detail.open&&!e.target.closest("input,textarea,select,[contenteditable]")){e.preventDefault();navigate("#index");search.focus();}});
window.addEventListener("hashchange",()=>{if(location.hash!=="#content")route();});
setScope("all");
renderTrends();
route();
wireReady.then(()=>{setupWire();if(view==="radar")wireForThesis(activeMacro);});
