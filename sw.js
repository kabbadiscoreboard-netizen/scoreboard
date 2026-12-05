const CACHE='newmark-scoreboard-offline-v5';
const ASSETS=['./','./index.html','./saradhi-logo.png','./arena-bg.jpg','./countdown-beep.mp3','./doordie.mp3','./beep-03.mp3'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('newmark-scoreboard-offline-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  if(request.mode==='navigate'){
   try{const response=await fetch(request);if(response.ok)await cache.put(request,response.clone());return response}catch(error){return (await cache.match(request))||(await cache.match('./index.html'))}
  }
  const cached=await cache.match(request.url);
  if(cached){
   const range=request.headers.get('Range');
   if(range){
    const match=/^bytes=(\d*)-(\d*)$/.exec(range);
    if(match){const bytes=await cached.arrayBuffer();const size=bytes.byteLength;const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));const end=match[1]&&match[2]?Math.min(Number(match[2]),size-1):size-1;
     if(start>=size||start>end)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${size}`}});
     return new Response(bytes.slice(start,end+1),{status:206,headers:{'Content-Type':cached.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});
    }
   }
   return cached;
  }
  const response=await fetch(request);if(response.ok)await cache.put(request,response.clone());return response;
 })());
});
