const PREFIX='manabitane-inochi-monosashi-';
const CACHE=PREFIX+'v0.1.0-4';
const FILES=[
  './','./index.html','./manifest.webmanifest','./assets/mark.svg','./assets/style.css',
  './assets/art.js','./assets/app.js','./assets/state.js','./assets/time-scale.js',
  './assets/scene.js','./assets/atlas.js','./assets/specimens.js','./assets/guide.js',
  './assets/animal-art.js','./assets/animals.js','./data/animals.json',
  './data/growth.json','./data/compare.json'
];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(path=>new Request(path,{cache:'reload'})))));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for (const key of await caches.keys()) if(key.startsWith(PREFIX) && key!==CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const cached=await (await caches.open(CACHE)).match(request,{ignoreSearch:true});
    return cached||fetch(request);
  })());
});
