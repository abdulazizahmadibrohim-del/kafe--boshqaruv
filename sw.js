const C='kafe-v11';
const SHELL=['./','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const put=(req,res)=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(req,cp))}return res};
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const u=new URL(req.url);
  // Kutubxona (versiyasi qat'iy) — keshdan darhol
  if(u.hostname==='cdn.jsdelivr.net'||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'||u.hostname==='images.unsplash.com'||(u.hostname.endsWith('.supabase.co')&&u.pathname.includes('/storage/v1/object/public/'))){e.respondWith(caches.match(req).then(r=>r||fetch(req).then(res=>put(req,res))));return}
  if(u.origin!==self.location.origin)return;
  // Sayt fayllari — avval tarmoq, 2 soniyadan oshsa keshdagi nusxa
  e.respondWith(new Promise(resolve=>{
    let done=false;const fin=r=>{if(!done&&r){done=true;resolve(r)}};
    const t=setTimeout(()=>caches.match(req).then(fin),2000);
    fetch(req).then(res=>{clearTimeout(t);fin(put(req,res))})
      .catch(()=>{clearTimeout(t);caches.match(req).then(r=>r?fin(r):caches.match(self.registration.scope).then(r2=>fin(r2||Response.error())))});
  }));
});
// Push bildirishnomalar
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(_){d={title:'Kafe',body:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.title||'Kafe boshqaruvi',{body:d.body||'',tag:d.tag||undefined,renotify:true,icon:'icon-192.png',badge:'icon-192.png',vibrate:[200,100,200,100,300],requireInteraction:false,data:{view:d.view||''}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    for(const c of cs){if(c.url.startsWith(self.registration.scope)&&'focus' in c)return c.focus()}
    return self.clients.openWindow(self.registration.scope);
  }));
});
