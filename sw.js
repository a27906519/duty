const C='duty-v1',F=['./','index.html','manifest.json','xlsx.full.min.js','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('duty-')&&x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// 先抓網路上的新版，3 秒內沒回應或沒網路就用手機裡存的
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;const cached=()=>caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}));
if(e.request.mode!='navigate'){e.respondWith(cached().then(r=>r||fetch(e.request)));return}
const net=fetch(e.request).then(async r=>{if(r.ok)(await caches.open(C)).put('./',r.clone());return r});e.waitUntil(net.catch(()=>{}));
e.respondWith(Promise.race([net,new Promise((_,n)=>setTimeout(n,3000))]).catch(()=>caches.open(C).then(c=>c.match('./'))).then(r=>r||net))});
