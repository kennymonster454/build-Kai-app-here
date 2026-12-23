(function(){
"use strict";
var sources=[
 "https://banana-hackers.gitlab.io/store-db/data.json",
 "https://bananahackers.github.io/store-db/data.json"
];
var apps=[],category="All",selected=-1;
var list=document.getElementById("results"),detail=document.getElementById("detail");
var search=document.getElementById("search"),status=document.getElementById("status");
function text(v){return v==null?"":String(v)}
function get(url){return fetch(url,{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json()})}
function load(i){
 if(i>=sources.length){status.textContent="Catalog unavailable — check connection";list.innerHTML='<p class="muted">Could not load the catalog. Try again when connected.</p>';return}
 get(sources[i]).then(function(data){
  if(!data||!Array.isArray(data.apps))throw new Error("Invalid catalog");
  apps=data.apps;status.textContent="Catalog updated";buildCategories();render();
 }).catch(function(){load(i+1)});
}
function buildCategories(){
 var seen={All:true},nav=document.getElementById("categories");
 nav.innerHTML="";
 addCategory("All");
 apps.forEach(function(a){var cats=a.meta&&a.meta.categories||[];if(!Array.isArray(cats))cats=[cats];cats.forEach(function(c){c=text(c).trim();if(c&&!seen[c]){seen[c]=true;addCategory(c)}})});
 function addCategory(c){var b=document.createElement("button");b.textContent=c;b.dataset.category=c;if(c===category)b.className="active";b.addEventListener("click",function(){category=c;selected=-1;detail.hidden=true;buildCategories();render()});nav.appendChild(b)}
}
function render(){
 var q=search.value.toLowerCase().trim(),shown=[];
 apps.forEach(function(a){var cats=a.meta&&a.meta.categories||[];if(!Array.isArray(cats))cats=[cats];var hay=[a.name,a.description,a.author,cats.join(" ")].join(" ").toLowerCase();if((category==="All"||cats.indexOf(category)!==-1)&&hay.indexOf(q)!==-1)shown.push(a)});
 list.innerHTML="";
 if(!shown.length){list.innerHTML='<p class="muted">No apps match this search.</p>'}
 shown.forEach(function(a,index){
  var card=document.createElement("article");card.className="app";card.tabIndex=0;
  var img=document.createElement("img");img.alt="";img.src=text(a.icon);img.onerror=function(){this.style.visibility="hidden"};
  var info=document.createElement("div"),h=document.createElement("h2"),p=document.createElement("p"),meta=document.createElement("div");
  h.textContent=text(a.name)||"Unnamed app";p.textContent=text(a.description);meta.className="meta";meta.textContent=text(a.author)+(a.license?" · "+text(a.license):"");
  info.appendChild(h);info.appendChild(p);info.appendChild(meta);card.appendChild(img);card.appendChild(info);
  card.addEventListener("click",function(){showDetail(a)});
  card.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();showDetail(a)}});
  list.appendChild(card);
 });
 document.getElementById("count").textContent=shown.length+" apps";
}
function showDetail(a){
 detail.hidden=false;detail.innerHTML="";
 var h=document.createElement("h2"),p=document.createElement("p"),author=document.createElement("p"),repo=document.createElement("a"),download=document.createElement("a"),back=document.createElement("button");
 h.textContent=text(a.name);p.textContent=text(a.description);author.textContent="By "+text(a.author)+" · "+text(a.license);
 detail.appendChild(h);detail.appendChild(p);detail.appendChild(author);
 if(a.git_repo){repo.href=a.git_repo;repo.textContent="Project page";repo.target="_blank";repo.rel="noopener";detail.appendChild(repo)}
 if(a.download&&a.download.url){download.href=a.download.url;download.textContent="Download package";download.target="_blank";download.rel="noopener";detail.appendChild(download)}
 var note=document.createElement("p");note.className="muted";note.textContent="This catalog viewer does not install apps. Installation depends on your phone's supported KaiOS install method.";detail.appendChild(note);
 back.textContent="Back to apps";back.addEventListener("click",function(){detail.hidden=true});detail.appendChild(back);
 detail.scrollIntoView();
}
search.addEventListener("input",render);
document.addEventListener("keydown",function(e){if(e.key==="Escape"||e.key==="Backspace"&&document.activeElement!==search){detail.hidden=true}});
load(0);
})();