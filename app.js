let DB;
try{DB=await fetch("data.json").then(r=>{if(!r.ok)throw new Error(r.status);return r.json()})}
catch(e){
  document.getElementById("list").innerHTML='<div class="empty">Daten konnten nicht geladen werden. Seite über http(s) öffnen, nicht als Datei.</div>';
  throw e;
}
const DATA=DB.spots,ids=new Set(DATA.map(e=>e[0]));
const KEY="coords-checked-v1";
let done=new Set();
try{done=new Set(JSON.parse(localStorage.getItem(KEY)||"[]").filter(n=>ids.has(n)))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify([...done]))}catch(e){}};
const $=id=>document.getElementById(id);
const list=$("list");
const esc=t=>t.replace(/&/g,"&amp;").replace(/</g,"&lt;");
const pad=n=>String(n).padStart(3,"0");

async function copy(text){
  try{await navigator.clipboard.writeText(text);return true}catch(e){}
  try{
    const t=document.createElement("textarea");t.value=text;t.style.position="fixed";t.style.opacity="0";
    document.body.appendChild(t);t.select();const ok=document.execCommand("copy");t.remove();return ok;
  }catch(e){return false}
}

const groupOf=name=>{const i=name.indexOf(" - ");return i<0?name:name.slice(0,i)};
const shortName=name=>{const i=name.indexOf(" - ");return i<0?name:name.slice(i+3)};
const groups=new Map(DB.rallies.map(([k,label])=>["rally:"+k,{label,ns:[]}]));
const addTo=(key,label,n)=>{if(!groups.has(key))groups.set(key,{label,ns:[]});groups.get(key).ns.push(n)};

const CHAPTERS=[["japan","Rallies in Japan"],["intl","International"],["pref","Poké Lids nach Präfektur"]];
const INTERNATIONAL=new Set(["apac","mexico"]);
const chapterOf=r=>r==="lid"?"pref":INTERNATIONAL.has(r)?"intl":"japan";

const CK="coords-collapsed-v1";
let collapsed=new Set();
try{collapsed=new Set(JSON.parse(localStorage.getItem(CK)||"[]"))}catch(e){}
const saveCollapsed=()=>{try{localStorage.setItem(CK,JSON.stringify([...collapsed]))}catch(e){}};

const sections=new Map();
function sectionFor(key,label,chapter){
  if(sections.has(key))return sections.get(key);
  const el=document.createElement("section");el.className="grp";
  el.innerHTML='<h3><button class="gh" type="button"><span class="chev" aria-hidden="true"></span><span class="gn">'+esc(label)+'</span><span class="gc"></span><span class="gp" aria-hidden="true"><span></span></span></button></h3><ul></ul>';
  const head=el.querySelector(".gh");
  head.addEventListener("click",()=>{collapsed.has(key)?collapsed.delete(key):collapsed.add(key);saveCollapsed();render()});
  const section={key,chapter,el,head,list:el.querySelector("ul"),ns:[]};
  sections.set(key,section);
  return section;
}

DATA.forEach(([n,name,lat,lng,r])=>{
  const li=document.createElement("li");
  li.keys=["rally:"+r];
  if(r==="lid")li.keys.push("pref:"+groupOf(name));
  li.keys.forEach(k=>addTo(k,k.slice(5),n));
  const key=li.keys[li.keys.length-1];
  const section=sectionFor(key,groups.get(key).label,chapterOf(r));
  section.ns.push(n);
  li.dataset.n=n;
  li.dataset.s=(pad(n)+" "+name).toLowerCase();
  li.innerHTML='<input type="checkbox"><div class="tx"><div class="nm"><i>'+pad(n)+'</i>'+esc(shortName(name))+'</div><div class="co">'+lat+', '+lng+'</div></div><button class="cp" type="button">Copy</button><a class="go" target="_blank" rel="noopener">Open</a>';
  const cb=li.querySelector("input"),btn=li.querySelector("button"),go=li.querySelector("a.go");
  cb.setAttribute("aria-label",name+" abhaken");
  go.addEventListener("click",e=>{e.stopPropagation();set(n,true)});
  go.href="pokemongo://?lat="+lat+"&lng="+lng;
  cb.addEventListener("click",e=>{e.stopPropagation();set(n,cb.checked)});
  const doCopy=async e=>{
    e.stopPropagation();
    const ok=await copy(lat+", "+lng);
    if(ok){set(n,true);btn.textContent="✓";btn.classList.add("ok");setTimeout(()=>{btn.textContent="Copy";btn.classList.remove("ok")},900)}
    else{btn.textContent="Fehler";setTimeout(()=>btn.textContent="Copy",900)}
  };
  btn.addEventListener("click",doCopy);
  li.addEventListener("click",doCopy);
  section.list.appendChild(li);
});

CHAPTERS.forEach(([id,title])=>{
  const chapter=document.createElement("div");chapter.className="chapter";
  chapter.innerHTML="<h2>"+title+"</h2>";
  sections.forEach(s=>{if(s.chapter===id)chapter.appendChild(s.el)});
  list.appendChild(chapter);
});

const header=document.querySelector("header");
const setHeaderHeight=()=>document.documentElement.style.setProperty("--hh",header.offsetHeight+"px");
setHeaderHeight();addEventListener("resize",setHeaderHeight);
function flashLabel(btn,text,ms=1400){
  const old=btn.dataset.label||btn.textContent;
  btn.dataset.label=old;btn.textContent=text;
  setTimeout(()=>{btn.textContent=old;delete btn.dataset.label},ms);
}
const GK="coords-group-v2";
const opts=new Map();
const optGroups=new Map(CHAPTERS.map(([id,title])=>{const og=document.createElement("optgroup");og.label=title;return[id,og]}));
groups.forEach((G,k)=>{
  const o=document.createElement("option");o.value=k;opts.set(k,o);
  optGroups.get(k.startsWith("pref:")?"pref":k==="rally:lid"?"pref":chapterOf(k.slice(6))).appendChild(o);
});
$("g").append(...optGroups.values());
try{const s=localStorage.getItem(GK);if(s&&groups.has(s))$("g").value=s}catch(e){}
let gArmed=false;
function setMany(ns,v){
  ns.forEach(n=>v?done.add(n):done.delete(n));
  save();render();
}
function set(n,v){
  v?done.add(n):done.delete(n);
  save();render();
}
function render(){
  const q=$("q").value.trim().toLowerCase(),f=$("f").value,g=$("g").value;
  let shown=0;
  const forceOpen=q!==""||g!=="";
  list.querySelectorAll("li").forEach(li=>{
    const n=+li.dataset.n,d=done.has(n);
    li.classList.toggle("done",d);
    li.querySelector("input").checked=d;
    const vis=(!g||li.keys.includes(g))&&(!q||li.dataset.s.includes(q))&&(f==="all"||(f==="done")===d);
    li.hidden=!vis;
    if(vis)shown++;
  });
  sections.forEach(s=>{
    const cnt=s.ns.filter(n=>done.has(n)).length;
    const open=forceOpen||!collapsed.has(s.key);
    s.el.hidden=!s.list.querySelector("li:not([hidden])");
    s.el.classList.toggle("complete",cnt===s.ns.length);
    s.list.hidden=!open;
    s.head.setAttribute("aria-expanded",open);
    s.head.disabled=forceOpen;
    s.head.querySelector(".gc").textContent=(cnt===s.ns.length?"✓ ":"")+cnt+"/"+s.ns.length;
    s.head.querySelector(".gp span").style.width=(cnt/s.ns.length*100)+"%";
  });
  list.querySelectorAll(".chapter").forEach(c=>{c.hidden=!c.querySelector("section:not([hidden])")});
  const allCollapsed=[...sections.keys()].every(k=>collapsed.has(k));
  $("fold").textContent=allCollapsed?"Alle aufklappen":"Alle zuklappen";
  $("fold").disabled=forceOpen;
  const doneIn=ns=>ns.filter(n=>done.has(n)).length;
  groups.forEach((G,k)=>{opts.get(k).textContent=G.label+" ("+doneIn(G.ns)+"/"+G.ns.length+")"});
  const total=g?groups.get(g).ns.length:DATA.length,cnt=g?doneIn(groups.get(g).ns):done.size;
  $("gbar").hidden=!g;
  if(g){
    const left=total-cnt;
    $("gall").textContent=left?"Alle abhaken ("+left+" offen)":gArmed?"Sicher? Nochmal tippen":"Rally zurücksetzen";
  }
  $("count").textContent=cnt+" / "+total;
  $("fill").style.width=(cnt/total*100)+"%";
  let e=document.getElementById("empty");
  if(!shown&&!e){
    e=document.createElement("div");e.id="empty";e.className="empty";
    e.innerHTML='<p>Nix gefunden.</p><button type="button">Filter zurücksetzen</button>';
    e.querySelector("button").addEventListener("click",()=>{$("q").value="";$("f").value="all";$("g").value="";$("g").dispatchEvent(new Event("change"))});
    list.after(e);
  }
  else if(shown&&e)e.remove();
}
$("q").addEventListener("input",render);
$("q").addEventListener("keydown",e=>{if(e.key==="Enter")e.target.blur()});
$("f").addEventListener("change",render);
$("gall").addEventListener("click",()=>{
  const ns=groups.get($("g").value).ns,all=ns.every(n=>done.has(n));
  if(!all)return setMany(ns,true);
  if(!gArmed){gArmed=true;render();setTimeout(()=>{gArmed=false;render()},2500);return}
  gArmed=false;setMany(ns,false);
});
$("nxt").addEventListener("click",function(){
  const open=[...list.querySelectorAll("li:not([hidden]):not(.done)")];
  if(!open.length)return flashLabel(this,"Nichts offen");
  const edge=header.getBoundingClientRect().bottom+10;
  const sectionOf=li=>sections.get(li.keys[li.keys.length-1]);
  const top=li=>(li.closest("ul").hidden?sectionOf(li).el:li).getBoundingClientRect().top;
  const next=open.find(li=>top(li)>edge+48)||open[0];
  if(next.closest("ul").hidden){collapsed.delete(sectionOf(next).key);saveCollapsed();render()}
  next.scrollIntoView({block:"start"});
  next.classList.remove("flash");void next.offsetWidth;next.classList.add("flash");
  next.addEventListener("animationend",()=>next.classList.remove("flash"),{once:true});
});
$("g").addEventListener("change",()=>{gArmed=false;try{localStorage.setItem(GK,$("g").value)}catch(e){}render();scrollTo(0,0)});
$("fold").addEventListener("click",()=>{
  const allCollapsed=[...sections.keys()].every(k=>collapsed.has(k));
  collapsed=new Set(allCollapsed?[]:sections.keys());
  saveCollapsed();render();scrollTo(0,0);
});
let armed=false;
$("reset").addEventListener("click",function(){
  if(!armed){armed=true;this.textContent="Sicher? Nochmal tippen";setTimeout(()=>{armed=false;this.textContent="Alles zurücksetzen"},2500);return}
  done.clear();save();render();armed=false;this.textContent="Alles zurücksetzen";
});
$("exp").addEventListener("click",async function(){
  const txt=JSON.stringify({v:1,done:[...done].sort((a,b)=>a-b)});
  if(await copy(txt))flashLabel(this,"Kopiert ✓");
  else prompt("Backup kopieren:",txt);
});
$("imp").addEventListener("click",function(){
  const txt=prompt("Backup einfügen (wird mit dem aktuellen Stand zusammengeführt):");
  if(!txt)return;
  try{
    const o=JSON.parse(txt);
    if(!Array.isArray(o.done))throw new Error("format");
    const before=done.size;
    o.done.filter(n=>ids.has(n)).forEach(n=>done.add(n));
    save();render();
    flashLabel(this,"+"+(done.size-before)+" übernommen",2000);
  }catch(e){alert("Kein gültiges Backup.")}
});
let hiddenAt=0;
document.addEventListener("visibilitychange",()=>{
  if(document.hidden){hiddenAt=Date.now();return}
  if(hiddenAt&&Date.now()-hiddenAt>30*60*1000)location.reload();
});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
render();
