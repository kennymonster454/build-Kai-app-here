(function(){
"use strict";
var catalogUrls=["./games/catalog.json","https://raw.githubusercontent.com/kennymonster454/build-Kai-app-here/main/games/catalog.json"];
var db=null,games=[],filter="All",selected=null;
var $=function(id){return document.getElementById(id)};
function status(s){$("status").textContent=s}
function openDB(){return new Promise(function(resolve,reject){var q=indexedDB.open("bHackerStore",1);q.onupgradeneeded=function(){var d=q.result;if(!d.objectStoreNames.contains("games"))d.createObjectStore("games",{keyPath:"id"})};q.onsuccess=function(){db=q.result;resolve(db)};q.onerror=function(){reject(q.error)}})}
function transaction(mode,fn){return new Promise(function(resolve,reject){var tx=db.transaction("games",mode),store=tx.objectStore("games"),result;try{result=fn(store)}catch(e){reject(e);return}tx.oncomplete=function(){resolve(result)};tx.onerror=function(){reject(tx.error)};tx.onabort=function(){reject(tx.error)}})}
function saved(id){return new Promise(function(resolve,reject){var q=db.transaction("games").objectStore("games").get(id);q.onsuccess=function(){resolve(q.result||null)};q.onerror=function(){reject(q.error)}})}
function button(label,fn,cls){var b=document.createElement("button");b.textContent=label;if(cls)b.className=cls;b.addEventListener("click",fn);return b}
function render(){
 var root=$("results");root.innerHTML="";var q=$("search").value.toLowerCase();
 var list=games.filter(function(g){return(filter==="All"||g.category===filter)&&((g.name+" "+g.description).toLowerCase().indexOf(q)>=0)});
 $("count").textContent=list.length+" games";
 if(!list.length){root.textContent="No games found.";return}
 list.forEach(function(g){var card=document.createElement("article");card.className="game";var info=document.createElement("div"),h=document.createElement("h2"),p=document.createElement("p"),actions=document.createElement("div");h.textContent=g.name;p.textContent=g.description;info.appendChild(h);info.appendChild(p);actions.className="actions";actions.appendChild(button("Details",function(){details(g)}));saved(g.id).then(function(s){actions.appendChild(button(s?"Play":"Download",function(){if(s)play(g);else download(g)},"primary"))});card.appendChild(info);card.appendChild(actions);root.appendChild(card)});
}
function categories(){var nav=$("categories");nav.innerHTML="";["All"].concat(Array.from(new Set(games.map(function(g){return g.category||"Other"})))).forEach(function(c){nav.appendChild(button(c,function(){filter=c;categories();render()},filter===c?"active":""))})}
function details(g){selected=g;$("detail").hidden=false;$("detail").innerHTML="";var h=document.createElement("h2"),p=document.createElement("p");h.textContent=g.name;p.textContent=g.description+"\nCategory: "+g.category;$("detail").appendChild(h);$("detail").appendChild(p);saved(g.id).then(function(s){$("detail").appendChild(button(s?"Play offline":"Download for offline play",function(){if(s)play(g);else download(g)},"primary"))});$("detail").appendChild(button("Back",function(){$("detail").hidden=true}));$("detail").scrollIntoView()}
function download(g){status("Downloading "+g.name+"…");fetch(g.url,{cache:"no-store"}).then(function(r){if(!r.ok)throw Error("Download failed ("+r.status+")");return r.text()}).then(function(html){if(html.length>1500000)throw Error("Game file is too large");return transaction("readwrite",function(s){s.put({id:g.id,name:g.name,html:html,version:g.version||1,downloaded:Date.now()})})}).then(function(){status(g.name+" saved for offline play");render();if(selected&&selected.id===g.id)details(g)}).catch(function(e){status("Could not download: "+e.message)})}
function play(g){saved(g.id).then(function(s){if(!s){status("Download this game first");return}var blob=new Blob([s.html],{type:"text/html"}),url=URL.createObjectURL(blob);$("playerFrame").src=url;$("playerName").textContent=g.name;$("player").hidden=false;status("Playing saved game offline");}).catch(function(e){status("Could not open game: "+e.message)})}
function fetchCatalog(index){return fetch(catalogUrls[index],{cache:"no-store"}).then(function(r){if(!r.ok)throw Error("Catalog unavailable");return r.json()}).catch(function(e){if(index+1<catalogUrls.length)return fetchCatalog(index+1);throw e})}\nfunction refresh(){status("Checking game catalog…");fetchCatalog(0).then(function(data){if(!Array.isArray(data.games))throw Error("Catalog format error");games=data.games;categories();render();status("Catalog updated · "+games.length+" games")}).catch(function(){status("Offline mode · showing saved games");games=[];return new Promise(function(resolve){var q=db.transaction("games").objectStore("games").getAll();q.onsuccess=function(){games=(q.result||[]).map(function(s){return{id:s.id,name:s.name,description:"Saved on this phone",category:"Downloaded",offline:true}});categories();render();resolve()}})})}
$("search").addEventListener("input",render);
$("refresh").addEventListener("click",refresh);
$("closePlayer").addEventListener("click",function(){$("playerFrame").src="about:blank";$("player").hidden=true;status("Game closed")});
document.addEventListener("keydown",function(e){if(e.key==="Escape"||e.key==="Backspace"){if(!$("player").hidden){$("closePlayer").click()}else{$("detail").hidden=true}}});
openDB().then(refresh).catch(function(e){status("Offline storage unavailable: "+e.message)});
})();