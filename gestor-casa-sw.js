// Gestor Casa IA 2.6. Escopo restrito ao HTML do Gestor Casa.
// Nunca intercepta ou guarda credenciais, Supabase, IA ou dados da família.
'use strict';
const CACHE='furcin-gestor-casa-shell-v2.6';
const root=new URL('./',self.location.href);
const app=new URL('gestor-casa-ia-piloto.html',root);
const shell=['gestor-casa-ia-piloto.html','gestor-casa-manifest.webmanifest','gestor-casa-icon-192.png','gestor-casa-icon-512.png','gestor-casa-maskable-512.png'].map(f=>new URL(f,root).href);
const allowed=new Set(shell);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(shell.map(url=>new Request(url,{cache:'reload',credentials:'omit'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('furcin-gestor-casa-shell-')&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request,u=new URL(request.url);
 if(request.method!=='GET'||u.origin!==root.origin||u.search||!allowed.has(u.href))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const r=await fetch(request,{cache:'no-store'});
   if(r.ok&&r.type==='basic'&&(u.href!==app.href||r.headers.get('content-type')?.includes('text/html')))await cache.put(u.href,r.clone());
   return r;
  }catch{
   return await cache.match(u.href)||new Response('Conexão indisponível. Reabra o aplicativo com internet.',{status:503,headers:{'content-type':'text/plain;charset=utf-8'}});
  }
 })());
});

// Push events have deliberately generic messages. No family data is cached or displayed.
self.addEventListener('push',event=>{
 let data={};try{data=event.data?.json()||{}}catch{}
 const kind=data.v===1&&['reminder','stale','test'].includes(data.kind)?data.kind:'reminder';
 const body=kind==='test'?'Teste de notificação do Gestor Casa IA.':kind==='stale'?'A agenda familiar foi alterada. Abra o aplicativo para atualizar os lembretes.':'Você tem lembretes na agenda. Abra o Gestor Casa IA para conferir.';
 const tag=typeof data.tag==='string'&&/^[a-zA-Z0-9-]{1,48}$/.test(data.tag)?data.tag:'gc24-reminder';
 const options={body,icon:new URL('gestor-casa-icon-192.png',root).href,badge:new URL('gestor-casa-icon-192.png',root).href,tag,renotify:false,data:{kind:'gc24-agenda'}};
 if(data.sound===true){options.vibrate=[180,80,180]}else options.silent=true;
 event.waitUntil(self.registration.showNotification('Gestor Casa IA',options));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil((async()=>{
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const w of windows){try{const u=new URL(w.url);if(u.origin===app.origin&&u.pathname===app.pathname){await w.focus();w.postMessage({type:'gc24-open-agenda'});return}}catch{}}
  await self.clients.openWindow(app.href+'#agenda');
 })());
});

self.addEventListener('message',event=>{if(event.data?.type==='gc24-version')event.ports?.[0]?.postMessage({version:'2.6'});});
