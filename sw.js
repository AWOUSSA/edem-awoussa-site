/* Appli « Découvrir le Togo » : garde le guide disponible hors connexion */
const CACHE='togo-v1';
const PRE=[
  'decouvrir.html','galerie.js','togo-app.webmanifest','app-icon-192.png','app-icon-512.png',
  'bg-cascade.jpg',
  'bg-grottes-nok.jpg',
  'bg-independance.jpg',
  'bg-lac-togo.jpg',
  'bg-palais-lome.jpg',
  'bismarckburg.jpg',
  'muraille.jpg',
  'ph-agbodrafo.jpg',
  'ph-aklowa.jpg',
  'ph-akodessewa.jpg',
  'ph-aneho.jpg',
  'ph-cathedrale.jpg',
  'ph-fazao.jpg',
  'ph-fosse-lions.jpg',
  'ph-grand-marche.jpg',
  'ph-kara.jpg',
  'ph-keran.jpg',
  'ph-koutammakou.jpg',
  'ph-missahohe.jpg',
  'ph-mont-agou.jpg',
  'ph-musee.jpg',
  'ph-nambonga.jpg',
  'ph-plage.jpg',
  'ph-sarakawa.jpg',
  'ph-sokode.jpg',
];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(PRE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(u.pathname==='/'?'index.html':r,cp));return res;}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('decouvrir.html'))));
    return;
  }
  const keep=res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));}return res;};
  if(/\.(jpg|jpeg|png|webp|woff2?)$/i.test(u.pathname)||/fonts\.(googleapis|gstatic)\.com/.test(u.host)){
    e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(keep)));
  }else if(u.origin===location.origin){
    e.respondWith(fetch(r).then(keep).catch(()=>caches.match(r,{ignoreSearch:true})));
  }
});
