// Games List: the app itself opens at once from the saved copy and is renewed in the background; the lists come from the network
const C='games-list-12',F=['./','games.json','news.json','synced.json','icon-192.png','manifest.webmanifest'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('games-list-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const page=r.mode==='navigate',key=page?'./':r.url,list=/\.json$/.test(new URL(r.url).pathname);
  const saved=()=>caches.open(C).then(c=>c.match(key,{ignoreSearch:true})).catch(()=>{});
  const net=fetch(r.url,{cache:'no-cache'}).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(key,y)))}return x});e.waitUntil(net.catch(()=>{}));
  if(page||(!list&&r.cache!=='no-cache'))return e.respondWith(saved().then(x=>x||net));
  if(r.cache==='no-store')return e.respondWith(net.catch(()=>saved().then(x=>x||net))); // the list is on screen already: wait for the newest
  e.respondWith(Promise.race([net,new Promise((_,no)=>setTimeout(no,4000))]).catch(()=>saved().then(x=>x||net)))});
