// Офлайн-режим «Козла»: игра открывается мгновенно из памяти телефона и работает без интернета (с ботами).
// Сборка 20261208024936 — при новой сборке браузер сам обновит этот файл.
const CACHE='goat-cache-v1';
const CORE=['./','index.html','config.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const EXT=['https://telegram.org/js/telegram-web-app.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all([c.addAll(CORE).catch(()=>{}),...EXT.map(u=>fetch(u,{mode:'no-cors'}).then(r=>c.put(u,r)).catch(()=>{}))])).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',e=>{const req=e.request,u=new URL(req.url);
  if(req.method!=='GET')return;
  if(u.pathname.endsWith('version.json'))return; // проверка обновлений — всегда из сети
  const mine=u.origin===location.origin,ext=EXT.includes(u.origin+u.pathname);
  if(!mine&&!ext)return; // база Firebase и прочее — напрямую
  // сначала отдаём из памяти (мгновенно), а в фоне обновляем; без памяти — из сети
  e.respondWith(caches.open(CACHE).then(async c=>{const key=mine&&(u.pathname.endsWith('/')||u.pathname.endsWith('index.html'))?'index.html':req;
    const hit=await c.match(key,{ignoreSearch:true});
    const net=fetch(req).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(key,r.clone());return r;}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit;}
    const r=await net;return r||new Response('Нет сети',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});}));});
