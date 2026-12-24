/* Maha's home: fast updates with a small offline safety net. */
const VERSION='maha-worlds-v22.26.0';
const BASE=new URL('./',self.location.href);
const CORE=['./','./index.html','./css/style.css','./js/main.js'];
const urlFor=path=>new URL(path,BASE).href;
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(VERSION);
  await Promise.allSettled(CORE.map(async path=>{
   const response=await fetch(urlFor(path),{cache:'reload'});
   if(response.ok)await cache.put(urlFor(path),response);
  }));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith('maha-worlds-')&&key!==VERSION).map(key=>caches.delete(key)));
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin||!url.pathname.startsWith(BASE.pathname))return;
 // Always check the network for code, styling and changing notes.
 // A cache copy serves as a fallback if the user is offline.
 const changing=/\.(?:js|css|json|html|webmanifest)$/i.test(url.pathname)||request.mode==='navigate';
 if(changing){
  event.respondWith((async()=>{
   const cache=await caches.open(VERSION);
   try{
    const response=await fetch(request);
    if(response.ok)event.waitUntil(cache.put(request,response.clone()).catch(()=>{}));
    return response;
   }catch{
    return await cache.match(request)||await cache.match(urlFor('./index.html'))||Response.error();
   }
  })());
  return;
 }
 event.respondWith((async()=>{
  const cache=await caches.open(VERSION);
  const saved=await cache.match(request);
  if(saved)return saved;
  try{
   const response=await fetch(request);
   if(response.ok)event.waitUntil(cache.put(request,response.clone()).catch(()=>{}));
   return response;
  }catch{return Response.error();}
 })());
});
