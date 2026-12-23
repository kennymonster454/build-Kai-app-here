(function(){
"use strict";
var sources=[
 "https://banana-hackers.gitlab.io/store-db/data.json",
 "https://bananahackers.github.io/store-db/data.json"
];
var apps=[],category="All",manager=null,session=null;
var list=document.getElementById("results"),detail=document.getElementById("detail");
var search=document.getElementById("search"),status=document.getElementById("status");
function txt(v){return v==null?"":String(v)}
function say(s){status.textContent=s}
function load(i){
 if(i>=sources.length){say("Catalog unavailable — check connection");list.textContent="Could not load the catalog.";return}
 fetch(sources[i],{cache:"no-store"}).then(function(r){if(!r.ok)throw Error("HTTP "+r.status);return r.json()})
 .then(function(data){if(!data||!Array.isArray(data.apps))throw Error("Bad catalog");apps=data.apps;say("Catalog ready");buildCategories();render()})
 .catch(function(){load(i+1)});
}
function connectManager(){
 try{
  if(!window.lib_session||!window.lib_apps){say("Install service unavailable in this app build");return}
  session=new lib_session.Session();
  var state={};
  state.onsessionconnected=function(){
   lib_apps.AppsManager.get(session).then(function(svc){manager=svc;say("Installer connected");})
   .catch(function(e){manager=null;say("Installer unavailable: "+txt(e&&e.message||e));});
  };
  state.onsessiondisconnected=function(){manager=null;say("Installer disconnected");};
  session.open("websocket","localhost","secrettoken",state,true);
 }catch(e){manager=null;say("Installer could not start: "+txt(e.message||e));}
}
function buildCategories(){
 var seen={All:true},nav=document.getElementById("categories");nav.innerHTML="";
 function add(c){var b=document.createElement("button");b.textContent=c;b.className=c===category?"active":"";b.addEventListener("click",function(){category=c;buildCategories();render()});nav.appendChild(b)}
 add("All");
 apps.forEach(function(a){var c=a.meta&&a.meta.categories||[];if(!Array.isArray(c))c=[c];c.forEach(function(v){v=txt(v).trim();if(v&&!seen[v]){seen[v]=true;add(v)}})});
}
function render(){
 var q=search.value.toLowerCase().trim(),shown=[];
 apps.forEach(function(a){var c=a.meta&&a.meta.categories||[];if(!Array.isArray(c))c=[c];var hay=[a.name,a.description,a.author,c.join(" ")].join(" ").toLowerCase();if((category==="All"||c.indexOf(category)!==-1)&&hay.indexOf(q)!==-1)shown.push(a)});
 list.innerHTML="";
 if(!shown.length){list.textContent="No apps match this search."}
 shown.forEach(function(a){
  var card=document.createElement("article");card.className="app";card.tabIndex=0;
  var img=document.createElement("img");img.alt="";img.src=txt(a.icon);img.onerror=function(){this.hidden=true};
  var info=document.createElement("div"),h=document.createElement("h2"),p=document.createElement("p");
  h.textContent=txt(a.name)||"Unnamed app";p.textContent=txt(a.description);
  info.appendChild(h);info.appendChild(p);card.appendChild(img);card.appendChild(info);
  card.addEventListener("click",function(){showDetail(a)});
  card.addEventListener("keydown",function(e){if(e.key==="Enter"){showDetail(a)}});
  list.appendChild(card);
 });
 document.getElementById("count").textContent=shown.length+" apps";
}
function showDetail(a){
 detail.hidden=false;detail.innerHTML="";
 var h=document.createElement("h2"),p=document.createElement("p"),meta=document.createElement("p");
 h.textContent=txt(a.name);p.textContent=txt(a.description);meta.textContent="By "+txt(a.author)+" · "+txt(a.license);
 detail.appendChild(h);detail.appendChild(p);detail.appendChild(meta);
 if(a.git_repo){var repo=document.createElement("a");repo.href=a.git_repo;repo.textContent="Project page";repo.target="_blank";repo.rel="noopener";detail.appendChild(repo)}
 var manifest=a.download&&a.download.manifest;
 var install=document.createElement("button");install.textContent="Install PWA";install.className="install";
 install.disabled=!manifest;
 install.addEventListener("click",function(){installApp(a,manifest,install)});
 detail.appendChild(install);
 var note=document.createElement("p");note.className="muted";
 note.textContent=manifest?"Requests PWA installation through the KaiOS 3 Apps Manager. This only works if the phone exposes that service to this app.":"This listing has no PWA manifest URL, so it cannot be installed from this entry.";
 detail.appendChild(note);
 var back=document.createElement("button");back.textContent="Back to apps";back.addEventListener("click",function(){detail.hidden=true});detail.appendChild(back);
 detail.scrollIntoView();
}
function installApp(a,manifest,button){
 if(!manager){say("Installer unavailable — this build lacks Apps Manager access");return}
 button.disabled=true;button.textContent="Installing…";say("Requesting installation: "+txt(a.name));
 manager.installPwa(manifest).then(function(result){
  button.textContent="Installed";say(txt(a.name)+" installed");button.disabled=true;
 }).catch(function(err){
  button.disabled=false;button.textContent="Try install again";
  var reason=txt(err&&err.message||err);
  say("Install failed: "+(reason||"KaiOS rejected the package"));
 });
}
search.addEventListener("input",render);
document.addEventListener("keydown",function(e){if(e.key==="Escape"||(e.key==="Backspace"&&document.activeElement!==search)){detail.hidden=true}});
connectManager();load(0);
})();