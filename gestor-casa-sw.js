// Gestor Casa IA 2.2. Escopo restrito ao HTML do Gestor Casa.
// Nunca intercepta ou guarda credenciais, Supabase, IA ou dados da família.
'use strict';
const CACHE='furcin-gestor-casa-shell-v2.2';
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
