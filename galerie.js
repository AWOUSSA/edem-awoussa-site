/* Galerie « En images » : albums photos et vidéos gérés depuis /admin (medias/galerie.json) */
(function(){
const RUB={
 fete:['Fêtes et traditions','#a63d22'],
 terrain:['Terrain','#2e7d5b'],
 stage:['Stages','#0b3d91'],
 colloque:['Colloques','#b5730f'],
 comm:['Communications','#5b2a86'],
 patrimoine:['Patrimoine','#1565c0'],
 autre:['Autres moments','#6b5446']
};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const yt=u=>{const m=String(u||'').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/);return m?m[1]:null};
const isFile=u=>/\.(mp4|webm|mov)(\?|$)/i.test(u||'');
const photos=a=>(a.photos||[]).map(p=>typeof p==='string'?{image:p}:p).filter(p=>p&&p.image);
const videos=a=>(a.videos||[]).map(v=>typeof v==='string'?{lien:v}:v).filter(v=>v&&(v.lien||v.fichier));
const cover=a=>{if(a.couverture)return a.couverture;const p=photos(a);if(p.length)return p[0].image;const v=videos(a).map(v=>yt(v.lien)).find(Boolean);return v?`https://i.ytimg.com/vi/${v}/hqdefault.jpg`:null};

const css=`
.gtabs{display:flex;flex-wrap:wrap;gap:8px;margin:22px 0 24px}
.gtabs button{font:inherit;font-size:15px;font-weight:600;min-height:42px;padding:0 16px;border-radius:99px;border:2px solid #c9dcf3;background:#fff;color:#0b3d91;cursor:pointer}
.gtabs button[aria-pressed=true]{background:linear-gradient(120deg,#1565c0,#5b2a86 55%,#a63d22);color:#fff;border-color:transparent}
.gtabs small{opacity:.75;margin-left:4px}
.ggrid{margin-top:18px;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:20px}
.galb{position:relative;display:block;width:100%;text-align:left;font:inherit;color:inherit;padding:0;border:0;border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 6px 24px #0b3d9118;cursor:pointer;transition:transform .25s,box-shadow .25s}
.galb:hover{transform:translateY(-4px);box-shadow:0 14px 34px #0b3d9130}
.galb .im{aspect-ratio:4/3;background:#eaf3fc center/cover no-repeat;position:relative}
.galb .im:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,#0008)}
.galb .tg{position:absolute;z-index:1;top:12px;left:12px;font-size:12.5px;font-weight:700;padding:3px 10px;border-radius:99px;color:#fff;background:var(--c)}
.galb .ct{position:absolute;z-index:1;right:12px;bottom:12px;display:flex;gap:6px}
.galb .ct span{font-size:12.5px;font-weight:700;padding:3px 9px;border-radius:99px;background:#fffffff0;color:#22160f}
.galb .tx{padding:14px 16px 18px}
.galb h3{margin:0 0 4px;font-size:18px;line-height:1.3}
.galb p{margin:0;font-size:14px;color:#6b5446}
.galb.soon{cursor:default;box-shadow:none;border:2px dashed #c9dcf3;background:transparent}
.galb.soon:hover{transform:none}
.galb.soon .im{display:grid;place-items:center;background:#f4f8fd}
.galb.soon .im:after{display:none}
.galb.soon svg{width:44px;height:44px;opacity:.5}
.glb{position:fixed;inset:0;z-index:50;background:#0a0f1efa;color:#fff;display:none;overflow-y:auto}
.glb.on{display:block}
.glb .in{max-width:1000px;margin:0 auto;padding:22px 18px 48px}
.glb .hd{display:flex;align-items:flex-start;gap:16px;margin-bottom:14px}
.glb h2:after,.glb h2:before{display:none!important}
.glb h2{margin:0;font-size:clamp(22px,3vw,30px);color:#fff}
.glb .sub{color:#c9d6ea;font-size:14.5px;margin-top:2px}
.glb .x{margin-left:auto;flex:none;width:46px;height:46px;border-radius:50%;border:0;background:#ffffff22;color:#fff;font-size:26px;cursor:pointer}
.glb .stage{position:relative;background:#000;border-radius:14px;overflow:hidden;aspect-ratio:16/10;display:grid;place-items:center}
.glb .stage img{max-width:100%;max-height:100%;object-fit:contain}
.glb .stage .nv{position:absolute;top:50%;transform:translateY(-50%);width:48px;height:48px;border-radius:50%;border:0;background:#ffffffd9;color:#0b3d91;font-size:24px;cursor:pointer}
.glb .stage .pv{left:12px}.glb .stage .nx{right:12px}
.glb .cap{min-height:24px;margin:10px 2px 0;color:#dfe7f3;font-size:15px}
.glb .th{display:flex;gap:8px;overflow-x:auto;padding:10px 0}
.glb .th button{flex:none;width:84px;height:62px;border-radius:8px;border:2px solid transparent;background:#222 center/cover;cursor:pointer;opacity:.6}
.glb .th button.on{border-color:#f2b632;opacity:1}
.glb .txt{margin:18px 0 0;font-size:16.5px;line-height:1.7;color:#eef2f8;white-space:pre-line}
.glb h4{margin:28px 0 12px;font-size:18px;color:#f2b632}
.glb .vids{display:grid;gap:18px}
.glb .vids iframe,.glb .vids video{width:100%;aspect-ratio:16/9;border:0;border-radius:12px;background:#000}
.glb .vl{display:inline-flex;align-items:center;min-height:46px;padding:0 18px;border-radius:10px;background:#fff;color:#0b3d91;font-weight:700;text-decoration:none}
.glb .vt{margin:6px 0 0;color:#c9d6ea;font-size:14.5px}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

let albums=[];let lb,cur,idx=0;
function sub(a){return [a.lieu,a.date].filter(Boolean).map(esc).join(' · ')}
function card(a,i){
 const r=RUB[a.rubrique]||RUB.autre,c=cover(a),np=photos(a).length,nv=videos(a).length;
 if(a.page)return `<a class="galb" href="${esc(a.page)}" style="--c:${r[1]};text-decoration:none"><div class="im" style="${c?`background-image:url('${esc(c)}')`:''}"><span class="tg">${esc(r[0])}</span><span class="ct"><span>Voir la page du stage</span></span></div><div class="tx"><h3>${esc(a.titre)}</h3><p>${sub(a)}</p></div></a>`;
 return `<button type="button" class="galb" data-i="${i}" style="--c:${r[1]}"><div class="im" style="${c?`background-image:url('${esc(c)}')`:''}"><span class="tg">${esc(r[0])}</span><span class="ct">${np?`<span>${np} photo${np>1?'s':''}</span>`:''}${nv?`<span>▶ ${nv} vidéo${nv>1?'s':''}</span>`:''}</span></div><div class="tx"><h3>${esc(a.titre)}</h3><p>${sub(a)}</p></div></button>`;
}
function soon(k){const r=RUB[k];return `<div class="galb soon"><div class="im"><svg viewBox="0 0 24 24" fill="none" stroke="${r[1]}" stroke-width="1.6"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/></svg></div><div class="tx"><h3>${esc(r[0])}</h3><p>Les images de cette rubrique arrivent bientôt.</p></div></div>`}

function render(box){
 const only=(box.dataset.rub||'').split(',').filter(Boolean);
 const list=albums.map((a,i)=>[a,i]).filter(([a])=>!only.length||only.includes(a.rubrique||'autre'));
 if(box.dataset.hideEmpty!==undefined){const sec=box.closest('[data-gal-sec]')||box;sec.hidden=!list.length;}
 const tabs=box.dataset.tabs!==undefined;let k=box._k||'all';
 const keys=only.length?only:Object.keys(RUB);
 let h='';
 if(tabs){const n=q=>list.filter(([a])=>q==='all'||(a.rubrique||'autre')===q).length;
  h+=`<div class="gtabs" role="group" aria-label="Filtrer les images"><button type="button" data-k="all" aria-pressed="${k==='all'}">Tout <small>${n('all')}</small></button>`+keys.filter(q=>q!=='autre'||n(q)).map(q=>`<button type="button" data-k="${q}" aria-pressed="${k===q}">${RUB[q][0]} <small>${n(q)}</small></button>`).join('')+`</div>`;}
 const shown=list.filter(([a])=>k==='all'||(a.rubrique||'autre')===k);
 let cards=shown.map(([a,i])=>card(a,i)).join('');
 if(box.dataset.soon!==undefined){const have=new Set(list.map(([a])=>a.rubrique||'autre'));cards+=(k==='all'?keys.filter(q=>q!=='autre'):[k]).filter(q=>!have.has(q)).map(soon).join('');}
 h+=`<div class="ggrid">${cards}</div>`;
 box.innerHTML=h;
}
function openAlb(i){
 cur=albums[i];idx=0;if(!cur)return;
 if(!lb){lb=document.createElement('div');lb.className='glb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');document.body.appendChild(lb);
  lb.addEventListener('click',e=>{if(e.target===lb||e.target.closest('.x'))close();const t=e.target.closest('[data-p]');if(t)show(+t.dataset.p);if(e.target.closest('.pv'))show(idx-1);if(e.target.closest('.nx'))show(idx+1);});
  document.addEventListener('keydown',e=>{if(!lb.classList.contains('on'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(idx-1);if(e.key==='ArrowRight')show(idx+1);});}
 const P=photos(cur),V=videos(cur),r=RUB[cur.rubrique]||RUB.autre;
 let h=`<div class="in"><div class="hd"><div><div class="sub">${esc(r[0])}${sub(cur)?' · '+sub(cur):''}</div><h2>${esc(cur.titre)}</h2></div><button class="x" type="button" aria-label="Fermer">×</button></div>`;
 if(P.length){h+=`<div class="stage">${P.length>1?'<button class="nv pv" type="button" aria-label="Photo précédente">‹</button>':''}<img alt=""><span></span>${P.length>1?'<button class="nv nx" type="button" aria-label="Photo suivante">›</button>':''}</div><p class="cap"></p>`;
  if(P.length>1)h+=`<div class="th">${P.map((p,j)=>`<button type="button" data-p="${j}" style="background-image:url('${esc(p.image)}')" aria-label="Photo ${j+1}"></button>`).join('')}</div>`;}
 if(cur.texte)h+=`<p class="txt">${esc(cur.texte)}</p>`;
 if(V.length){h+=`<h4>Vidéo${V.length>1?'s':''}</h4><div class="vids">`+V.map(v=>{const id=yt(v.lien),src=v.fichier||(isFile(v.lien)?v.lien:null);
  const t=v.titre?`<p class="vt">${esc(v.titre)}</p>`:'';
  if(src)return `<div><video controls preload="metadata" src="${esc(src)}"></video>${t}</div>`;
  if(id)return `<div><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="${esc(v.titre||'Vidéo')}" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>${t}</div>`;
  return `<div><a class="vl" href="${esc(v.lien)}" target="_blank" rel="noopener">▶ Voir la vidéo</a>${t}</div>`;}).join('')+`</div>`;}
 h+=`</div>`;lb.innerHTML=h;lb.classList.add('on');document.body.style.overflow='hidden';lb.scrollTop=0;
 if(P.length)show(0);lb.querySelector('.x').focus();
}
function show(j){const P=photos(cur);if(!P.length)return;idx=(j+P.length)%P.length;const im=lb.querySelector('.stage img');im.src=P[idx].image;im.alt=P[idx].legende||cur.titre||'';lb.querySelector('.cap').textContent=P[idx].legende||(P.length>1?`Photo ${idx+1} sur ${P.length}`:'');lb.querySelectorAll('.th button').forEach((b,n)=>b.classList.toggle('on',n===idx));}
function close(){lb.classList.remove('on');lb.innerHTML='';document.body.style.overflow='';}

const boxes=[...document.querySelectorAll('[data-galerie]')];
boxes.forEach(b=>{b.addEventListener('click',e=>{const t=e.target.closest('.gtabs button');if(t){b._k=t.dataset.k;render(b);return;}const c=e.target.closest('.galb[data-i]');if(c)openAlb(+c.dataset.i);});render(b);});
fetch('medias/galerie.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{if(d&&Array.isArray(d.albums)){albums=d.albums.filter(a=>a&&a.titre);boxes.forEach(render);}}).catch(()=>{});
})();
