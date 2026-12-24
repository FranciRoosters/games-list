// Games List: always the newest copy from the network, and the saved copy when there is none
const C='games-list-11',F=['./','games.json','news.json','synced.json','icon.png','icon-192.png','manifest.webmanifest'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('games-list-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const saved=()=>caches.open(C).then(c=>c.match(r.mode==='navigate'?'./':r,{ignoreSearch:true}));
  const net=fetch(r.url,{cache:'no-cache'}).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(r.mode==='navigate'?'./':r.url,y)))}return x});net.catch(()=>{});
  e.respondWith(Promise.race([net,new Promise((_,no)=>setTimeout(no,4000))]).catch(()=>saved().then(x=>x||net)))});
