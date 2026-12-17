const PREFIX='manabitane-inochi-monosashi-';
const CACHE=PREFIX+'v0.1.0-13';
const FILES=[
  './','./index.html','./manifest.webmanifest','./assets/mark.svg','./assets/style.css',
  './assets/art.js','./assets/app.js','./assets/state.js','./assets/time-scale.js',
  './assets/scene.js','./assets/atlas.js','./assets/specimens.js','./assets/guide.js',
  './assets/animal-art.js','./assets/animals.js','./data/animals.json',
  './data/growth.json','./data/compare.json'
];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(FILES.map(path=>new Request(path,{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    // v6 pages lack a controllerchange listener. Only migrate existing controlled
    // app windows, before claim adds first-time visitors to the list.
    // v0.1.0-6 の旧版の端末がなくなったら、この移行処理は削除してよい。
    const legacy=keys.includes(PREFIX+'v0.1.0-6') ? await self.clients.matchAll({type:'window'}) : [];
    for(const key of keys)if(key.startsWith(PREFIX) && key!==CACHE)await caches.delete(key);
    await self.clients.claim();
    for(const client of legacy){
      const url=new URL(client.url);
      url.search=url.hash='';
      if(url.href===self.registration.scope || url.href===self.registration.scope+'index.html'){
        // Navigation fetches may wait for activation to finish.
        client.navigate(client.url).catch(()=>{ /* The tab may have closed. */ });
      }
    }
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const cached=await cache.match(request,{ignoreSearch:true});
    if(cached)return cached;
    const painting=request.url.startsWith(self.registration.scope+'assets/illust/');
    const response=painting?await fetch(request,{cache:'reload'}):await fetch(request);
    // Only unlocked atlas images, on demand. A missing picture cannot break installation.
    if(painting &&
       response.ok && response.headers.get('content-type')?.startsWith('image/webp')){
      try{await cache.put(request,response.clone())}catch{/* Still show the online image. */}
    }
    return response;
  })());
});
