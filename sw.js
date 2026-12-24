/* Lightweight offline shell. Never block installation on optional media or hundreds of assets. */
const VERSION='maha-worlds-v22.25.0';
const BASE=new URL('./',self.location.href);
const CORE=['./','./index.html','./js/main.js','./css/style.css'];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(VERSION);
  await Promise.allSettled(CORE.map(async path=>{
   const url=new URL(path,BASE);
   const response=await fetch(url,{cache:'reload'});
   if(response.ok)await cache.put(url,response);
  }));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>/^(maha-opening-|maha-studio-|maha-worlds-)/.test(k)&&k!==VERSION).map(k=>caches.delete(k)));
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==self.location.origin||!url.href.startsWith(BASE.href))return;
 event.respondWith((async()=>{
  const cache=await caches.open(VERSION);
  const cached=await cache.match(event.request,{ignoreSearch:true});
  const ext=url.pathname.split('.').pop().toLowerCase();
  const networkFirst=event.request.mode==='navigate'||['json','html','webmanifest'].includes(ext);
  const fetchAndCache=async()=>{
   const response=await fetch(event.request);
   if(response.ok)cache.put(event.request,response.clone()).catch(()=>{});
   return response;
  };
  if(!networkFirst&&cached)return cached;
  try{
   const response=await fetchAndCache();
   if(response.ok)return response;
   return cached||response;
  }catch{
   if(cached)return cached;
   if(event.request.mode==='navigate')return await cache.match(new URL('./index.html',BASE))||Response.error();
   return Response.error();
  }
 })());
});
