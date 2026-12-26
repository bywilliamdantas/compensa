// Guarda o app para abrir sem internet. Os preços ficam no Firestore, que tem a própria cópia offline e não passa por aqui.
const V='13.5.0',C='compensa-v2',B='compensa-libs-'+V;
const F=['./','index.html','nuvem.js','firebase-config.js','manifest.webmanifest','icone-192.png'];
const L=['app','app-check','auth','firestore','ai'].map(x=>`https://www.gstatic.com/firebasejs/${V}/firebase-${x}.js`);
self.addEventListener('install',v=>v.waitUntil(Promise.all([caches.open(C).then(c=>c.addAll(F)),caches.open(B).then(c=>c.addAll(L)).catch(()=>{})]).then(()=>self.skipWaiting())));
self.addEventListener('activate',v=>v.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('compensa-')&&x!==C&&x!==B).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',v=>{const q=v.request,u=new URL(q.url);if(q.method!=='GET')return;
  // bibliotecas e fontes têm versão fixa: cópia primeiro
  if((u.host==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'))||/^fonts\.(googleapis|gstatic)\.com$/.test(u.host)){
    v.respondWith(caches.open(B).then(c=>c.match(q.url).then(r=>r||fetch(q).then(n=>{if(n.ok)c.put(q.url,n.clone());return n}))));return}
  if(u.origin!==location.origin||!u.pathname.startsWith(new URL(self.registration.scope).pathname))return;
  // arquivos do app: rede primeiro, para a versão nova aparecer logo; sem sinal ou com sinal muito lento, usa a cópia
  const rede=fetch(q).then(r=>{if(r.ok&&!u.search){const c=r.clone();caches.open(C).then(x=>x.put(q,c))}return r});
  const copia=()=>caches.match(q,{ignoreSearch:true}).then(r=>r||(q.mode==='navigate'?caches.match('index.html'):undefined));
  v.respondWith(Promise.race([rede,new Promise((_,n)=>setTimeout(n,4000))]).catch(()=>copia().then(r=>r||rede)).catch(()=>Response.error()));
  v.waitUntil(rede.catch(()=>{}))});
