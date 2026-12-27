const STORAGE_KEY = "forma-autopilot-leads-v1";
let leads = loadLeads();
let lastEmail = "";
let currentDemo = null;
const $ = (id) => document.getElementById(id);
function loadLeads(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]")}catch{return []}}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(leads));render()}
function escapeHTML(value=""){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300)}
function initials(name){return (name||"?").trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase()}
function showView(name){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===name));$("page-title").textContent=({overview:"Overview",discovery:"Discover",leads:"Prospects",demos:"Demo studio",outreach:"Outreach",documents:"Documents"})[name]||"Overview";if(name==="demos"||name==="outreach")populateSelectors()}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.goto)));
function openLeadDialog(){$("lead-form").reset();$("lead-dialog").showModal()}
$("add-lead").addEventListener("click",openLeadDialog);$("add-lead-top").addEventListener("click",openLeadDialog);
$("lead-form").addEventListener("submit",e=>{e.preventDefault();const name=$("business-name").value.trim();if(!name)return;const lead={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),name,industry:$("business-industry").value.trim(),city:$("business-city").value.trim(),website:$("business-website").value.trim(),email:$("business-email").value.trim(),notes:$("business-notes").value.trim(),followupAt:$("business-followup").value||"",doNotContact:$("business-suppressed").checked,stage:"New",score:scoreLead($("business-website").value,$("business-notes").value),demo:false,created:new Date().toISOString()};leads.unshift(lead);save();$("lead-dialog").close();toast("Prospect saved");});
function scoreLead(website,notes){let score=35;if(!website.trim())score+=35;if(notes.trim())score+=15;if(website.trim())score+=5;return Math.min(score,95)}
function render(){const qualified=leads.filter(l=>["Qualified","Demo ready","Interested"].includes(l.stage)).length; $("stat-total").textContent=leads.length;$("stat-qualified").textContent=qualified;$("stat-demos").textContent=leads.filter(l=>l.demo).length;$("stat-won").textContent=leads.filter(l=>l.stage==="Won").length;renderFollowups();
const recent=$("recent-leads");recent.innerHTML=leads.slice(0,5).map(l=>'<div class="recent-row"><div class="avatar">'+escapeHTML(initials(l.name))+'</div><div class="recent-info"><b>'+escapeHTML(l.name)+'</b><small>'+escapeHTML([l.industry,l.city].filter(Boolean).join(" · ")||"Business prospect")+'</small></div><span class="stage">'+escapeHTML(l.stage)+'</span></div>').join("")||'<div class="empty-state">Your prospects will appear here. Add your first business to get started.</div>';
const q=$("lead-search")?.value.toLowerCase()||"",stage=$("stage-filter")?.value||"";const filtered=leads.filter(l=>(!stage||l.stage===stage)&&[l.name,l.industry,l.city,l.website].join(" ").toLowerCase().includes(q));$("leads-body").innerHTML=filtered.map(l=>'<tr><td><b>'+escapeHTML(l.name)+'</b><br><span style="color:#929b91">'+escapeHTML(l.website||"No website added")+'</span></td><td>'+escapeHTML(l.industry||"—")+'</td><td>'+escapeHTML(l.city||"—")+'</td><td><select class="inline-stage" data-id="'+escapeHTML(l.id)+'">'+["New","Researching","Qualified","Demo ready","Contacted","Interested","Won","Lost"].map(s=>'<option '+(l.stage===s?"selected":"")+'>'+s+'</option>').join("")+'</select></td><td class="score">'+l.score+'/100</td><td>'+escapeHTML(l.followupAt||"—")+(l.doNotContact?" · BLOCKED":"") +'</td><td><div class="row-actions">'+(l.doNotContact?'<button class="small-btn" data-unblock="'+escapeHTML(l.id)+'">Unblock</button>':'<button class="small-btn" data-email="'+escapeHTML(l.id)+'">Email</button><button class="small-btn" data-block="'+escapeHTML(l.id)+'">Block</button>')+'<button class="small-btn" data-delete="'+escapeHTML(l.id)+'">×</button></div></td></tr>').join("");$("leads-empty").style.display=filtered.length?"none":"block";populateSelectors();}
$("lead-search").addEventListener("input",render);$("stage-filter").addEventListener("change",render);
$("leads-body").addEventListener("change",e=>{if(e.target.matches(".inline-stage")){const l=leads.find(x=>x.id===e.target.dataset.id);if(l){l.stage=e.target.value;save()}}});
$("leads-body").addEventListener("click",e=>{const del=e.target.closest("[data-delete]");if(del){leads=leads.filter(l=>l.id!==del.dataset.delete);save();toast("Prospect removed")}const block=e.target.closest("[data-block]");if(block){const l=leads.find(x=>x.id===block.dataset.block);if(l){l.doNotContact=true;save();toast("Business added to do-not-contact list")}}const unblock=e.target.closest("[data-unblock]");if(unblock){const l=leads.find(x=>x.id===unblock.dataset.unblock);if(l){l.doNotContact=false;save();toast("Business unblocked")}}const mail=e.target.closest("[data-email]");if(mail){showView("outreach");populateSelectors();$("email-lead").value=mail.dataset.email}});
function populateSelectors(){["demo-lead","email-lead"].forEach(id=>{const el=$(id);if(!el)return;const selected=el.value;el.innerHTML='<option value="">Choose a prospect…</option>'+leads.map(l=>'<option value="'+escapeHTML(l.id)+'">'+escapeHTML(l.name)+'</option>').join("");if(leads.some(l=>l.id===selected))el.value=selected})}
$("generate-demo").addEventListener("click",()=>{const l=leads.find(x=>x.id===$("demo-lead").value);if(!l){toast("Choose a prospect first");return}const headline=$("demo-headline").value.trim()||("Välkommen till "+l.name);const desc=$("demo-description").value.trim()||("Upptäck "+l.name+" och deras tjänster i "+(l.city||"din närhet")+".");const service=$("demo-service").value.trim()||"Våra tjänster";currentDemo={name:l.name,city:l.city||"",headline,description:desc,service,email:l.email||"",phone:l.phone||""};$("download-demo").disabled=false;$("demo-preview").className="generated-site";$("demo-preview").innerHTML='<div class="site-brand">'+escapeHTML(l.name.toUpperCase())+'</div><h2>'+escapeHTML(headline)+'</h2><p>'+escapeHTML(desc)+'</p><p><strong>'+escapeHTML(service)+'</strong></p><span class="site-cta">Kontakta oss</span><p style="font-size:10px;margin-top:45px">Koncept framtagen av FORMA · Förslag, ej publicerad kundwebbplats</p>';l.demo=true;if(["New","Researching","Qualified"].includes(l.stage))l.stage="Demo ready";save();toast("Website concept generated")});
$("generate-email").addEventListener("click",()=>{const l=leads.find(x=>x.id===$("email-lead").value);if(!l){toast("Choose a prospect first");return}const issue=$("email-problem").value.trim();const service=$("email-service").value.trim()||"en modern webbplats";if(l.doNotContact){toast("This business is on the do-not-contact list");return}if(!l.email){toast("Add a verified public business email first");return}if(!$("outreach-compliance").checked){toast("Confirm your contact and legal-basis check first");return}if(!issue){toast("Add a specific, verified observation");return}lastEmail="Ämne: En idé för "+l.name+"s digitala närvaro\n\nHej!\n\nJag heter Aiyan och driver FORMA. Jag tittade närmare på "+l.name+(l.city?" i "+l.city:"")+".\n\n"+issue+"\n\nVi på FORMA hjälper företag att skapa "+service+" som gör det enklare för besökare att förstå erbjudandet och ta nästa steg.\n\nSkulle det vara intressant att se ett konkret, kostnadsfritt designförslag för er verksamhet?\n\nVänliga hälsningar,\nAiyan\nFORMA\n\nOm du inte vill få fler meddelanden från mig kan du svara och säga till.";const output=$("email-output");output.innerHTML='<div class="email-subject">'+escapeHTML(lastEmail.split("\n")[0])+'</div>'+escapeHTML(lastEmail.substring(lastEmail.indexOf("\n\n")+2));});
$("copy-email").addEventListener("click",async()=>{if(!lastEmail){toast("Generate an email draft first");return}try{await navigator.clipboard.writeText(lastEmail);toast("Email copied")}catch{toast("Clipboard unavailable in this browser")}});
render();

// Public business discovery using Nominatim + Overpass. No contact details are invented.
const scanTags = {
  all: '["name"]',
  beauty: '["shop"~"hairdresser|beauty|cosmetics"]',
  construction: '["craft"~"builder|electrician|plumber|carpenter|painter|roofer"]',
  food: '["amenity"~"restaurant|cafe|fast_food"]',
  retail: '["shop"]',
  health: '["amenity"~"clinic|dentist|doctors|pharmacy"]',
  professional: '["office"]',
  hospitality: '["tourism"~"hotel|guest_house|hostel"]'
};
function osmIndustry(t){return t.shop||t.craft||t.office||t.amenity||t.tourism||"Business"}
function osmProspect(e,city){
  const t=e.tags||{};
  return {id:"osm-"+e.type+"-"+e.id,name:t.name,industry:osmIndustry(t),city,
    website:t.website||t["contact:website"]||"",email:t.email||t["contact:email"]||"",
    phone:t.phone||t["contact:phone"]||"",source:"OpenStreetMap",
    sourceUrl:"https://www.openstreetmap.org/"+e.type+"/"+e.id,
    notes:"Public map listing. Verify all details before contacting.",stage:"New",
    score:t.website||t["contact:website"]?35:60,demo:false,created:new Date().toISOString()};
}
$("scan-businesses")?.addEventListener("click",async()=>{
  const city=$("scan-city").value.trim();
  if(!city){toast("Enter a city or region");return;}
  const btn=$("scan-businesses"),status=$("scan-status"),out=$("scan-results");
  btn.disabled=true;status.textContent="Locating Swedish area…";out.innerHTML="";
  try{
    const g=await fetch("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&country=Sweden&q="+encodeURIComponent(city+", Sweden"),{headers:{"Accept-Language":"sv"}});
    if(!g.ok)throw Error("Location service unavailable");
    const places=await g.json();if(!places.length)throw Error("No matching Swedish location found");
    const p=places[0],tag=scanTags[$("scan-industry").value]||scanTags.all;
    status.textContent="Searching public business map data…";
    const q='[out:json][timeout:35];(node(around:12000,'+p.lat+','+p.lon+')'+tag+';way(around:12000,'+p.lat+','+p.lon+')'+tag+';relation(around:12000,'+p.lat+','+p.lon+')'+tag+';);out center tags 120;';
    const resp=await fetch("https://overpass-api.de/api/interpreter",{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:q});
    if(!resp.ok)throw Error("Public map service busy. Try again later.");
    const data=await resp.json();
    const rows=data.elements.filter(e=>e.tags&&e.tags.name).map(e=>osmProspect(e,city));
    const unique=rows.filter((x,i,a)=>a.findIndex(y=>y.name.toLowerCase()===x.name.toLowerCase())===i);
    let added=0;
    unique.forEach(x=>{if(!leads.some(y=>y.name.toLowerCase()===x.name.toLowerCase()&&y.city.toLowerCase()===x.city.toLowerCase())){leads.push(x);added++;}});
    save();
    status.textContent="Found "+unique.length+" named listings. Added "+added+" new prospects. "+(unique.length-added)+" duplicates skipped.";
    out.innerHTML=unique.slice(0,30).map(x=>'<div class="scan-result"><b>'+escapeHTML(x.name)+'</b><small>'+escapeHTML(x.industry)+' · '+escapeHTML(x.city)+'</small><small>'+escapeHTML(x.website||"No website listed")+' · '+escapeHTML(x.email||"No public email listed")+'</small><a target="_blank" rel="noopener" href="'+escapeHTML(x.sourceUrl)+'">View source ↗</a></div>').join("")||'<div class="empty-state">No named businesses found. Try another location or industry.</div>';
    toast(added+" prospects added");
  }catch(e){status.textContent=e.message||"Search failed";toast("Discovery search failed");}
  finally{btn.disabled=false;}
});

// Save Basic and Enterprise PDFs locally in IndexedDB.
function openFormaDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open("forma-assets-v1",1);req.onupgradeneeded=()=>req.result.createObjectStore("pdfs");req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function pdfPut(key,file){const db=await openFormaDB();return new Promise((resolve,reject)=>{const tx=db.transaction("pdfs","readwrite");tx.objectStore("pdfs").put({name:file.name,size:file.size,blob:file},key);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
async function pdfGet(key){const db=await openFormaDB();return new Promise((resolve,reject)=>{const req=db.transaction("pdfs").objectStore("pdfs").get(key);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function pdfDelete(key){const db=await openFormaDB();return new Promise((resolve,reject)=>{const tx=db.transaction("pdfs","readwrite");tx.objectStore("pdfs").delete(key);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
async function pdfRefresh(){for(const k of ["basic","enterprise"]){const f=await pdfGet(k);$(k+"-pdf-status").textContent=f?f.name+" · "+Math.round(f.size/1024)+" KB":"No PDF uploaded";}}
for(const k of ["basic","enterprise"]){
  $(k+"-pdf")?.addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;if(f.type!=="application/pdf"||f.size>8*1024*1024){toast("Choose a PDF under 8 MB");return;}try{await pdfPut(k,f);await pdfRefresh();toast("PDF saved on this device");}catch{toast("Could not save PDF");}});
  $("remove-"+k)?.addEventListener("click",async()=>{await pdfDelete(k);await pdfRefresh();toast("PDF removed");});
}
pdfRefresh().catch(()=>{});


// Follow-up reminders are local to this browser and only appear while the workspace is open.
function renderFollowups(){
  const target=$("followup-list");if(!target)return;
  const today=new Date().toISOString().slice(0,10);
  const items=leads.filter(l=>l.followupAt&&!l.doNotContact&&l.stage!=="Won"&&l.stage!=="Lost")
    .sort((a,b)=>a.followupAt.localeCompare(b.followupAt)).slice(0,12);
  target.innerHTML=items.map(l=>'<div class="recent-row"><div class="avatar">↗</div><div class="recent-info"><b>'+escapeHTML(l.name)+'</b><small>'+escapeHTML(l.followupAt)+(l.followupAt<today?' · overdue':l.followupAt===today?' · due today':'')+'</small></div><button class="small-btn" data-open-followup="'+escapeHTML(l.id)+'">Open</button></div>').join("")||'<div class="empty-state">Set follow-up dates on prospects to see reminders here.</div>';
}
$("followup-list")?.addEventListener("click",e=>{const b=e.target.closest("[data-open-followup]");if(b){showView("leads");$("lead-search").value=leads.find(l=>l.id===b.dataset.openFollowup)?.name||"";render();}});
function downloadFile(name,type,content){const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$("export-backup")?.addEventListener("click",()=>downloadFile("forma-backup-"+new Date().toISOString().slice(0,10)+".json","application/json",JSON.stringify({version:1,exportedAt:new Date().toISOString(),leads},null,2)));
$("export-csv")?.addEventListener("click",()=>{const cols=["name","industry","city","website","email","phone","stage","score","followupAt","doNotContact","source","sourceUrl","notes"];const q=v=>'"'+String(v??"").replace(/"/g,'""')+'"';const csv=[cols.join(","),...leads.map(l=>cols.map(c=>q(l[c])).join(","))].join("\r\n");downloadFile("forma-prospects-"+new Date().toISOString().slice(0,10)+".csv","text/csv;charset=utf-8", "\ufeff"+csv);});
$("import-backup")?.addEventListener("change",async e=>{const file=e.target.files[0];if(!file)return;try{const data=JSON.parse(await file.text());if(!data||!Array.isArray(data.leads))throw Error("Invalid backup file");const allowedStages=["New","Researching","Qualified","Demo ready","Contacted","Interested","Won","Lost"];const valid=data.leads.filter(l=>l&&typeof l.name==="string"&&l.name.trim()).map((l,i)=>({id:typeof l.id==="string"?l.id:"import-"+Date.now()+"-"+i,name:String(l.name).slice(0,100),industry:String(l.industry||"").slice(0,80),city:String(l.city||"").slice(0,100),website:String(l.website||"").slice(0,500),email:String(l.email||"").slice(0,200),phone:String(l.phone||"").slice(0,80),notes:String(l.notes||"").slice(0,2000),stage:allowedStages.includes(l.stage)?l.stage:"New",score:Number.isFinite(Number(l.score))?Math.max(0,Math.min(100,Number(l.score))):0,followupAt:/^\d{4}-\d{2}-\d{2}$/.test(l.followupAt||"")?l.followupAt:"",doNotContact:l.doNotContact===true,source:String(l.source||"").slice(0,80),sourceUrl:String(l.sourceUrl||"").slice(0,500),demo:l.demo===true,created:typeof l.created==="string"?l.created:new Date().toISOString()}));if(!confirm("Import "+valid.length+" prospects? Existing prospects with the same name and city will be skipped."))return;let added=0;valid.forEach(l=>{if(!leads.some(x=>x.name.toLowerCase()===l.name.toLowerCase()&&(x.city||"").toLowerCase()===(l.city||"").toLowerCase())){leads.push({...l,id:leads.some(x=>x.id===l.id)?("import-"+Date.now()+"-"+added):l.id});added++;}});save();toast(added+" prospects imported");}catch(err){toast(err.message||"Could not import backup");}finally{e.target.value="";}});


// Export the reviewed concept as a self-contained, responsive HTML file.
$("download-demo")?.addEventListener("click",()=>{
  if(!currentDemo){toast("Generate a concept first");return;}
  const d=currentDemo, esc=escapeHTML;
  const contact=d.email?'<a class="button" href="mailto:'+esc(d.email)+'">Kontakta oss</a>': '<span class="button">Kontakta oss</span>';
  const page='<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(d.name)+'</title><meta name="description" content="'+esc(d.description)+'"><style>*{box-sizing:border-box}body{margin:0;font-family:Arial,sans-serif;color:#1b2b20;background:#f8f8f3}header{padding:24px 7%;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e6e9e1}.brand{font-weight:800;letter-spacing:2px}.hero{padding:100px 8%;min-height:65vh;background:linear-gradient(130deg,#edf2e8,#f8f8f3)}h1{font-size:clamp(38px,7vw,76px);line-height:1.04;max-width:850px;margin:18px 0}.eyebrow{letter-spacing:2px;text-transform:uppercase;font-size:11px;color:#71816f}.intro{font-size:18px;line-height:1.7;color:#627064;max-width:650px}.button{display:inline-block;margin-top:24px;background:#233d2c;color:white;text-decoration:none;padding:15px 22px;border-radius:4px;font-weight:700}.service{padding:70px 8%;background:white}.service h2{font-size:30px}.footer{padding:28px 8%;background:#17251b;color:#dce7d7;font-size:13px}@media(max-width:600px){.hero{padding:70px 7%}.intro{font-size:16px}}</style></head><body><header><div class="brand">'+esc(d.name.toUpperCase())+'</div><div>'+esc(d.city)+'</div></header><main><section class="hero"><div class="eyebrow">'+esc(d.city||"Välkommen")+'</div><h1>'+esc(d.headline)+'</h1><p class="intro">'+esc(d.description)+'</p>'+contact+'</section><section class="service"><div class="eyebrow">DET HÄR ERBJUDER VI</div><h2>'+esc(d.service)+'</h2><p class="intro">Kontakta oss för mer information och personlig service.</p></section></main><footer class="footer">'+esc(d.name)+(d.email?' · '+esc(d.email):'')+(d.phone?' · '+esc(d.phone):'')+'<br><small>Designkoncept från FORMA. Verifiera och komplettera innehållet innan publicering.</small></footer></body></html>';
  downloadFile((d.name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"forma-demo")+".html","text/html;charset=utf-8",page);
});
