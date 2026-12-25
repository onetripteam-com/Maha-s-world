/* Small offline fallback; always fetch current JavaScript and CSS first. */
const VERSION='maha-worlds-v22.39.0';
const BASE=new URL('./',self.location.href);
const CORE=[
 './','./index.html','./css/style.css','./js/main.js',
 './js/portal.js','./js/places.js','./js/letters.js','./js/letter-unlocks.js',
 './js/radio.js','./js/radio-ambience.js','./js/cassette.js','./content/mixtape.json',
 './js/cinema.js','./js/travel.js','./js/special-days.js',
 './css/living-room-photo.css','./css/cinema-posters.css','./css/travel-desk-v4.css','./css/special-days.css',
 './assets/rooms/maha-kuwait.webp','./assets/special-days/christmas.avif',
 './css/arcade-scroll-architecture.css','./css/maha-six-arcade.css',
 './js/arcade.js','./js/games/match-core.js','./js/games/sugar-garden.js',
 './js/games/sky-universe.js','./js/games/chai-cafe-studio.js',
 './js/games/little-invitations.js',
 './js/rest.js','./js/garden.js','./css/little-hideaways.css',
 './assets/escapes/rooftop.webp','./assets/escapes/reading-nook.webp','./assets/escapes/midnight-garden.webp',
 './js/games/place-gallery.js',
 './assets/arcade/sugar.svg','./assets/arcade/guess.svg',
 './assets/arcade/cafe.svg','./assets/arcade/stars.svg'
];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(VERSION);
 await Promise.allSettled(CORE.map(async path=>{
  const url=new URL(path,BASE).href;
  const response=await fetch(url,{cache:'reload'});
  if(response.ok)await cache.put(url,response);
 }));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(key=>key.startsWith('maha-worlds-')&&key!==VERSION).map(key=>caches.delete(key)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request;if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin||!url.pathname.startsWith(BASE.pathname))return;
 const changing=request.mode==='navigate'||/\.(?:js|css|json|html|webmanifest)$/i.test(url.pathname);
 event.respondWith((async()=>{
  const cache=await caches.open(VERSION);
  if(changing){try{const response=await fetch(request,{cache:'no-store'});if(response.ok)event.waitUntil(cache.put(request,response.clone()).catch(()=>{}));return response;}catch{return await cache.match(request)||await cache.match(new URL('./index.html',BASE).href)||Response.error();}}
  const cached=await cache.match(request);if(cached)return cached;
  try{const response=await fetch(request);if(response.ok)event.waitUntil(cache.put(request,response.clone()).catch(()=>{}));return response;}catch{return Response.error();}
 })());
});
