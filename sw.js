const version='michi-shell-97d2e038a843'
const files=['index.html','manifest.webmanifest','icon.png','signs.js','dashboard.js','menkyo-data.js','menkyo.js','ui.css','course.js','diagrams.js','textbook.js','bank.js','prints.js','exam.js','phone.js','sound.js','drive.mp3','yes.mp3','no.mp3',
 ...Array.from({length:249},(_,n)=>'signs/'+n+'.png')]
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 for(let start=0;start<files.length;start+=32){
  await cache.addAll(files.slice(start,start+32).map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))
 }
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys()){
  if(key.startsWith('michi-shell-')&&key!==version)await caches.delete(key)
 }
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return
 const path=url.href.slice(self.registration.scope.length).split('?')[0]||'index.html'
 if(files.includes(path))e.respondWith(caches.open(version).then(async c=>(await c.match(path))||fetch(e.request)))
})
self.addEventListener('message',event=>{
 if(event.data==='apply-update')event.waitUntil(self.skipWaiting())
})
