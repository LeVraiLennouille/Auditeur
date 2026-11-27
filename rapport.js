/* ---- Rapport client : identité (nom, titre, couleur, logo), synthèse, constats clés, export HTML et CSV ----
   Réglages dans S.rp {brand, title, color, logo (JPEG en data URL), intro, key[] (constats clés choisis)}.
   Le PDF (script.js) lit ces réglages via RP.cfg(), RP.accent(), RP.pdfLogo() et RP.pdfSyn().
   Le rapport HTML reprend les pages cochées dans la fenêtre d'export, figées, avec feuille de style intégrée : un seul fichier. */
(()=>{
const RLAB={seo:'SEO',co:'Contenu',ux:'UX'};
const hexOk=v=>{v=String(v||'').trim().replace(/^#/,'');if(/^[0-9a-f]{3}$/i.test(v))v=v.replace(/./g,'$&$&');return/^[0-9a-f]{6}$/i.test(v)?'#'+v.toUpperCase():''};
const mix=(h,t,a)=>{h=h.replace('#','');t=t.replace('#','');return[0,2,4].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*(1-a)+parseInt(t.slice(i,i+2),16)*a).toString(16).padStart(2,'0')).join('').toUpperCase()};
const cfg=()=>{const r=S.rp||{};return{brand:String(r.brand||'').trim(),title:String(r.title||'').trim(),color:hexOk(r.color),intro:String(r.intro||'').trim(),logo:/^data:image\/jpeg;base64,/.test(r.logo||'')?r.logo:''}};

/* ---- Constats clés et premières actions ---- */
function cands(){const a=[];['seo','co','ux'].forEach(k=>(S.nt[k]||[]).forEach(z=>{if((z.x||'').trim()&&!z.rs)a.push({id:k+'|'+(z.t||''),k,sec:RLAB[k],t:z.t||'Sans titre',x:z.x.trim(),ev:z.ev})}));
if(window.NL)NL.H.forEach((h,i)=>{const v=NL.sv(i);if(v!=null&&v>=3)a.push({id:'nl|'+i,k:'nl',sec:'Nielsen',t:'Heuristique '+(i+1)+' · '+h[0],x:NL.nt(i)||'Gravité '+v+' sur 4 : '+NL.SL[v],sev:v,ev:NL.evs(i)})});return a}
function keyFindings(){const c=cands(),sel=(S.rp&&Array.isArray(S.rp.key)?S.rp.key:[]).map(id=>c.find(z=>z.id==id)).filter(Boolean).slice(0,5);
if(sel.length)return{list:sel,auto:0};
const sc=k=>rated(k)?score(k):101,nl=c.filter(z=>z.k=='nl').sort((a,b)=>b.sev-a.sev),gr=c.filter(z=>z.k!='nl').sort((a,b)=>sc(a.k)-sc(b.k));return{list:[...nl,...gr].slice(0,5),auto:1}}
function firstActions(){const a=S.pr.filter(z=>(z.t||'').trim()&&z.st!='done'),q=a.filter(z=>phase(z)=='now');return(q.length?q:a.slice().sort((x,y)=>(+y.i||0)-(+x.i||0))).slice(0,5)}

/* ---- Logo : réduit et converti en JPEG sur fond blanc ---- */
async function logoFrom(file){if(!/^image\//.test(file.type||''))throw new Error('Ce fichier n’est pas une image');
let src;try{src=await createImageBitmap(file)}catch(e){src=await new Promise((ok,ko)=>{const im=new Image(),u=URL.createObjectURL(file);im.onload=()=>{URL.revokeObjectURL(u);ok(im)};im.onerror=()=>ko(new Error('Image illisible'));im.src=u})}
const w0=src.width||src.naturalWidth,h0=src.height||src.naturalHeight;if(!w0||!h0)throw new Error('Image illisible');
const k=Math.min(1,480/w0,160/h0),w=Math.max(1,Math.round(w0*k)),h=Math.max(1,Math.round(h0*k)),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(src,0,0,w,h);return c.toDataURL('image/jpeg',.9)}
function pdfLogo(EVI,jpgDim){const l=cfg().logo;if(!l)return;try{const bin=atob(l.split(',')[1]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const d=jpgDim(u);if(d&&(d.n==1||d.n==3))EVI.__logo={bin,w:d.w,h:d.h,cs:d.n==1?'DeviceGray':'DeviceRGB'}}catch(e){}}
/* Couleur d'accent du PDF : on remplace les teintes vertes de la palette (objets modifiés sur place) */
function accent(C,G,hx){const c=cfg().color;if(!c)return;const t=a=>hx(mix(c,'#FFFFFF',a));C.bl=hx(c.slice(1));C.db=hx(mix(c,'#000000',.25));C.soft=t(.82);G.bl.t=t(.9);G.bl.a=C.bl;G.am.t=t(.82);G.am.a=C.db;G.vi.t=t(.9);G.vi.a=C.bl;G.gr.t=t(.93);G.gr.a=hx(mix(c,'#FFFFFF',.35))}
/* Section « Synthèse » du PDF */
function pdfSyn(c){const{sect,need,tx,blk,hg,notes,table,empty,M,CW,G}=c,cf=cfg(),rv=resolved();sect('syn','Synthèse','Rapport');
if(cf.intro){const h=hg(cf.intro,CW,10);need(h+16);blk(cf.intro,M,c.y,CW,10,{c:c.C.mu});c.y+=h+16}
const kf=keyFindings();need(40);tx('LES CONSTATS CLÉS',M,c.y+8,8,{b:1,c:c.C.bl});c.y+=22;
if(!kf.list.length)empty('Aucun constat renseigné.');else notes(kf.list.map(z=>({t:z.sec+' · '+z.t,x:z.x})),G.vi,1);
const fa=firstActions();if(fa.length){c.y+=6;need(60);tx('PREMIÈRES ACTIONS',M,c.y+8,8,{b:1,c:c.C.bl});c.y+=22;
table(['Action','Impact','Effort','Échéance'],fa.map(z=>[z.t,z.i?IMP[+z.i-1]||'—':'—',z.e?EFF[+z.e-1]||'—':'—',z.d?fd(z.d):'—']),{w:[CW-250,70,70,110]})}
if(rv.length){c.y+=6;need(60);tx('CORRECTIONS DÉJÀ APPORTÉES',M,c.y+8,8,{b:1,c:c.C.bl});c.y+=22;table(['Constat résolu','Section','Date'],rv.map(r=>[r.t,r.sec,new Date(r.rs).toLocaleDateString('fr-FR')]),{w:[CW-190,90,100]})}
const dv=window.DV?DV.totals():null;if(dv&&dv.n&&dv.c.tjm){c.y+=6;const m='Chiffrage indicatif des actions restantes : '+DV.jf(dv.d)+' jour(s), '+DV.eur(dv.ht)+' HT (détail dans la section Devis).',h=hg(m,CW,9);need(h+12);blk(m,M,c.y+4,CW,9,{b:1});c.y+=h+12}}

/* ---- Page de réglages ---- */
const col0='#0A4AB5';
function page(){const r=S.rp||{},cf=cfg(),kf=keyFindings(),all=cands(),sel=new Set(Array.isArray(r.key)?r.key:[]),full=sel.size>=5;
return sec('Rapport client','Personnalise l’identité du rapport, choisis les constats clés de la synthèse, puis exporte-le en PDF, en HTML ou en CSV.',
`<div class="card"><h3>Identité du rapport</h3><div class="g2">${L('Nom affiché',I('rp.brand','Lennouille'))}${L('Titre du rapport',I('rp.title','Audit UX'))}</div>
<div class="RpRow">${L('Couleur d’accent',`<input type="color" data-k="rp.color" value="${esc(cf.color||col0)}" aria-label="Couleur d’accent">`)}<button class="Ghost" data-rpa="color0">Couleur d’origine</button></div>
<div class="RpLogo"><span class="RpT">Logo</span>${cf.logo?`<img src="${esc(cf.logo)}" alt="Logo du rapport">`:'<small>Aucun logo : celui de Lennouille est utilisé.</small>'}<div class="Acts"><label class="Ghost SaFile">Choisir une image<input type="file" accept="image/*" data-rpl hidden></label>${cf.logo?'<button class="Ghost" data-rpa="logo0">Retirer</button>':''}</div><p class="AudErr" id="rpErr" role="alert"></p></div>
${L('Introduction de la synthèse',T('rp.intro','Contexte, périmètre de l’audit, ce que le client doit retenir…',4))}</div>
<div class="card"><h3>Constats clés de la synthèse</h3><p class="Hint">${kf.auto?'Aucun choix pour l’instant : les 5 plus importants sont sélectionnés automatiquement (heuristiques de gravité 3 ou plus, puis constats des audits les moins bien notés).':'Tu as choisi '+kf.list.length+' constat(s) sur 5 au maximum.'}</p>${all.length?`<div class="RpKeys">${all.map(z=>`<label class="ck"><input type="checkbox" data-rpk="${esc(z.id)}"${sel.has(z.id)?' checked':''}${!sel.has(z.id)&&full?' disabled':''}><span>${esc(z.t)}<small>${esc(z.sec)}</small></span></label>`).join('')}</div>`:'<p class="Empty">Aucun constat rédigé pour l’instant.</p>'}</div>
<div class="card"><h3>Exporter</h3><p class="Hint">La fenêtre d’export propose le PDF, le rapport HTML autonome et le CSV des constats et actions. La synthèse y figure en première section.</p><div class="Acts"><button class="BtnSolid" data-p>Ouvrir l’export</button></div></div>`)}
document.addEventListener('change',async e=>{const t=e.target;if(!t||!t.dataset)return;
if(t.dataset.rpk!==undefined){S.rp=S.rp||{};let a=Array.isArray(S.rp.key)?S.rp.key.slice():[];if(t.checked){if(a.length<5&&!a.includes(t.dataset.rpk))a.push(t.dataset.rpk)}else a=a.filter(x=>x!=t.dataset.rpk);S.rp.key=a;save();show(cur,1)}
if(t.dataset.rpl!==undefined){const f=t.files&&t.files[0];t.value='';if(!f)return;try{const d=await logoFrom(f);S.rp=S.rp||{};S.rp.logo=d;save();show(cur,1)}catch(x){const er=document.getElementById('rpErr');if(er)er.textContent=x.message||'Image illisible'}}});
document.addEventListener('click',e=>{const b=e.target.closest('button[data-rpa]');if(!b)return;S.rp=S.rp||{};if(b.dataset.rpa=='color0')S.rp.color='';if(b.dataset.rpa=='logo0')S.rp.logo='';save();show(cur,1)});

/* ---- Rapport HTML ---- */
const CSS=`:root{--tx:#0A1A4D;--mu:#3A4A7A;--bd:#CFE3FB;--bg:#F4F8FE;--cd:#E3EEFC;--ac:#0A4AB5}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font:15px/1.55 Montserrat,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.rp{max-width:980px;margin:0 auto;padding:48px 24px 80px}h1,h2,h3{line-height:1.2;margin:0}
.rp-cover{padding:24px 0 36px;border-bottom:2px solid var(--tx);margin-bottom:12px}.rp-logo{display:block;max-height:60px;max-width:240px;margin:0 0 22px;border-radius:6px}.rp-brand{font-weight:700;margin:0 0 18px}.rp-eb,.Eyebrow{display:block;font-size:.75rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ac);margin-bottom:8px}
.rp-cover h1{font-family:Syne,Montserrat,system-ui,sans-serif;font-size:2.6rem;font-weight:700}.rp-cover p{color:var(--mu);margin:10px 0 0}.rp-cover .rp-sub{font-size:1.2rem;color:var(--tx);font-weight:600}
.rp-sec{padding:36px 0;border-bottom:1px solid var(--bd);break-inside:auto}.rp-sec:last-child{border:0}.rp-intro{font-size:1.05rem;max-width:760px;white-space:pre-wrap;margin:0 0 22px}
.MainTitle{font-size:1.9rem;font-weight:700;margin:0 0 8px}.MainDesc,.Hint,.mu{color:var(--mu)}.MainDesc{margin:0 0 20px}.Hint{font-size:.88rem;margin:6px 0}
.card{background:var(--cd);border:1px solid var(--bd);border-radius:14px;padding:18px 20px;margin:0 0 16px;break-inside:avoid}.card h3{font-size:1.05rem;margin:0 0 10px}
.v{white-space:pre-wrap}div.v{margin:4px 0 0}label.f{display:block;margin:0 0 10px}label.f>span:first-child{display:block;font-size:.75rem;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--mu);margin-bottom:2px}
.scr{overflow-x:auto}table{width:100%;border-collapse:collapse}.tb th,.tb td,th,td{text-align:left;padding:9px 10px;border-bottom:1px solid var(--bd);vertical-align:top;font-size:.9rem}th{font-size:.72rem;text-transform:uppercase;letter-spacing:.04em;color:var(--mu)}
.rp-scores,.SaStat{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:12px 0}.rp-scores div,.SaStat div{padding:10px 14px;border:1px solid var(--bd);border-radius:12px;background:var(--cd)}
.rp-scores span,.SaStat span{display:block;font-size:.72rem;font-weight:700;text-transform:uppercase;color:var(--mu)}.rp-scores b,.SaStat b{font-size:1.4rem}
.BpRes{display:grid;grid-template-columns:minmax(0,420px) minmax(0,1fr);gap:28px;align-items:start}.BpGrid,.NlGrid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.BpTr article{padding:0 0 16px;margin:0 0 16px;border-bottom:1px solid var(--bd)}.BpTr h3{font-size:1.15rem;margin:0 0 8px}.BpTr p{margin:0 0 8px;font-size:.92rem}
.BpVal{margin:6px 0 0;color:var(--mu);font-size:.85rem}.BpLeg{display:flex;flex-wrap:wrap;gap:6px 16px;margin:6px 0 0}.BpKey{font-size:.8rem;color:var(--mu)}.BpKey::before{content:"";display:inline-block;width:18px;border-top:3px solid var(--c,var(--ac));vertical-align:middle;margin-right:6px}
.BpKey.rw{--c:#B45309}.BpKey.rc0{--c:#2F6FEB}.BpKey.rc1{--c:#8B5CF6}.BpKey.rc2{--c:#0E9F9F}.BpKey.rc3{--c:#6B7280}
.Radar{width:100%;max-width:440px;height:auto;display:block}.Radar .rg{fill:none;stroke:#d5d3cc;stroke-width:1}.Radar .rd{fill:var(--ac);fill-opacity:.18;stroke:var(--ac);stroke-width:2}.Radar .rp{fill:var(--ac)}.Radar .rl{font:600 11px system-ui,sans-serif;fill:#0A1A4D}.Radar .rv{font-weight:400;fill:#3A4A7A;font-size:10px}
.Radar .rx{fill:none;stroke-width:1.8}.Radar .rw{stroke:#B45309;stroke-dasharray:6 4}.Radar .rc0{stroke:#2F6FEB}.Radar .rc1{stroke:#8B5CF6}.Radar .rc2{stroke:#0E9F9F}.Radar .rc3{stroke:#6B7280}.Radar .rq{stroke:none}.Radar .rq.rw{fill:#B45309}.Radar .rq.rc0{fill:#2F6FEB}.Radar .rq.rc1{fill:#8B5CF6}.Radar .rq.rc2{fill:#0E9F9F}.Radar .rq.rc3{fill:#6B7280}
.rp-lv{display:inline-block;padding:1px 10px;border-radius:99px;font-size:.78rem;font-weight:700;white-space:nowrap;background:var(--bd);color:var(--mu)}.rp-lv.l0{background:#f8d7d3;color:#8a1c14}.rp-lv.l1{background:#fde9c8;color:#8a5a00}.rp-lv.l2{background:#dbe9fb;color:#1d4e9e}.rp-lv.l3{background:#d6f0dd;color:#1f6b32}
.rp-score{font-size:1.1rem;margin:0 0 14px}.rp-note{color:var(--mu);font-size:.85rem}.rp-ct{margin:0 0 14px;break-inside:avoid}.rp-ct h3{font-size:1rem;margin:0 0 4px}.rp-ct p{margin:0;white-space:pre-wrap}.rp-tag{display:inline-block;margin-right:8px;padding:1px 8px;border-radius:99px;background:var(--ac);color:#fff;font-size:.7rem;font-weight:700;letter-spacing:.03em;text-transform:uppercase;vertical-align:middle}
.rp-evs{display:flex;flex-wrap:wrap;gap:10px;margin:8px 0 0}.rp-evs figure{margin:0;max-width:300px}.rp-evs img{display:block;max-width:100%;border:1px solid var(--bd);border-radius:8px}.rp-evs figcaption{font-size:.78rem;color:var(--mu);margin-top:3px}
.ChSws{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:8px 0}.ChSw{display:flex;gap:10px;align-items:center}.ChSw i{flex:none;width:38px;height:38px;border-radius:8px;border:1px solid var(--bd)}.ChSw span{display:grid;line-height:1.25}.ChSw small{color:var(--mu);font-size:.74rem}
.EvUp b{color:#1f7a34}.EvDown b{color:#b3261e}.Empty{color:var(--mu)}
@media(max-width:760px){.BpRes,.BpGrid,.NlGrid{grid-template-columns:1fr}}@media print{body{background:#fff}.rp-sec{break-inside:auto}}`;
let IMG={};
async function loadImgs(){IMG={};const ids=new Set();[...Object.values(S.nt||{}),(S.nl&&S.nl.items)||[]].forEach(a=>Array.isArray(a)&&a.forEach(z=>z&&Array.isArray(z.ev)&&z.ev.forEach(e=>e&&e.k=='img'&&e.id&&ids.add(e.id))));
for(const id of ids){try{const r=await IDB.get(id);if(r&&r.blob){const u=new Uint8Array(await r.blob.arrayBuffer());let t='';for(let i=0;i<u.length;i+=8192)t+=String.fromCharCode.apply(null,u.subarray(i,i+8192));IMG[id]='data:image/jpeg;base64,'+btoa(t)}}catch(e){}}}
const evHtml=ev=>{const a=(Array.isArray(ev)?ev:[]).filter(e=>e&&((e.k=='img'&&IMG[e.id])||(e.k=='url'&&URLOK(e.u))));if(!a.length)return '';
return `<div class="rp-evs">${a.map(e=>e.k=='img'?`<figure><img src="${IMG[e.id]}" alt="${esc(e.c||'Capture jointe')}">${e.c?`<figcaption>${esc(e.c)}</figcaption>`:''}</figure>`:`<a href="${esc(String(e.u).trim())}">${esc(e.c||String(e.u).trim())}</a>`).join('')}</div>`};
function frozen(k){const keep=CID;let h;try{h=page(k)}finally{CID=keep}
const c=document.createElement('div');c.innerHTML=h;
c.querySelectorAll('script,style,dialog,button,nav,.Pager,.pager,.TplCard,.Acts,.Hidden,[hidden],.SaCard,.CtCard,.SaMini,.BpTabs,.BpMode,.BpGrid,.EvSnapCard,input[type=range],input[type=file],input[type=radio],input[type=hidden]').forEach(e=>e.remove());
const rep=(e,v,tag)=>{if(!String(v==null?'':v).trim()){e.remove();return}const n=document.createElement(tag);n.className='v';n.textContent=v;e.replaceWith(n)};
c.querySelectorAll('textarea').forEach(e=>rep(e,e.value||e.textContent,'div'));
c.querySelectorAll('input').forEach(e=>{const t=(e.getAttribute('type')||'text').toLowerCase();t=='checkbox'?rep(e,e.checked?'☑':'☐','span'):rep(e,e.value,'span')});
c.querySelectorAll('select').forEach(e=>{const o=e.selectedOptions&&e.selectedOptions[0];rep(e,o&&o.value!==''?o.textContent:'','span')});
c.querySelectorAll('label.f').forEach(l=>{if(!l.querySelector('.v'))l.remove()});
c.querySelectorAll('details').forEach(d=>d.setAttribute('open',''));
c.querySelectorAll('[contenteditable]').forEach(e=>e.removeAttribute('contenteditable'));
if(!c.querySelector('.v,polygon.rd,polygon.rx'))return '';return `<section class="rp-sec">${c.innerHTML}</section>`}
const head=(k,eb)=>`<div class="PageHead"><span class="Eyebrow">${esc(eb||lab(k))}</span><h1 class="MainTitle">${META[k][0]}</h1></div>`;
const FLB={dt:'title en double',dd:'meta en double',nt:'sans title',nd:'sans meta',n1:'sans H1',m1:'plusieurs H1',th:'peu de contenu',ni:'noindex'};
const pth=u=>{try{const x=new URL(u);return x.pathname+(x.search||'')}catch(e){return u}};
function multiTbl(m){return `<h3 style="margin:22px 0 8px">Analyse du site</h3><p class="rp-note">${m.n} page(s) analysée(s)${m.total?' sur '+m.total+' du sitemap':''} le ${new Date(m.at).toLocaleDateString('fr-FR')} · ${m.issues.dupT} title(s) en double, ${m.issues.dupD} meta(s) en double, ${m.issues.noH1} page(s) sans H1, ${m.issues.thin} page(s) peu fournie(s)${m.checked?', '+m.issues.broken+' lien(s) interne(s) cassé(s) sur '+m.checked+' vérifié(s)':''}.</p><div class="scr"><table class="tb"><thead><tr><th>Page</th><th>Title</th><th>Meta</th><th>H1</th><th>Mots</th><th>À corriger</th></tr></thead><tbody>${m.pages.map(x=>`<tr><td>${esc(pth(x.u))}</td><td>${x.t}</td><td>${x.d}</td><td>${x.h}</td><td>${x.w}</td><td>${x.f.length?esc(x.f.map(f=>FLB[f]).join(', ')):'—'}</td></tr>`).join('')}</tbody></table></div>`}
function gridSec(k){
const rows=(S.au[k]||[]).filter(x=>!x.h&&(x.s!==''||(x.n||'').trim())),cs=(S.nt[k]||[]).filter(z=>(z.x||'').trim()),mu=k=='seo'&&S.sa&&S.sa.multi?multiTbl(S.sa.multi):'';
if(!rows.length&&!cs.length&&!mu)return '';
const lv=x=>x.s===''?'<span class="rp-lv">Non noté</span>':`<span class="rp-lv l${+x.s}">${esc(SC[+x.s+1])}</span>`;
return `<section class="rp-sec">${head(k)}${rated(k)?`<p class="rp-score">Score : <b>${score(k)} %</b></p>`:''}${rows.length?`<div class="scr"><table class="tb"><thead><tr><th>Critère</th><th>Niveau</th><th>Remarque</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${esc(x.t)}${wt(x)!=1?` <span class="rp-note">(×${wt(x)})</span>`:''}</td><td>${lv(x)}</td><td>${esc(x.n||'')}</td></tr>`).join('')}</tbody></table></div>`:''}${cs.length?`<h3 style="margin:20px 0 10px">Constats</h3>${cs.map(z=>`<div class="rp-ct"><h3>${esc(z.t||'Sans titre')}${z.rs?` <span class="rp-lv l3">Résolu le ${new Date(z.rs).toLocaleDateString('fr-FR')}</span>`:''}</h3><p>${esc(z.x)}</p>${evHtml(z.ev)}</div>`).join('')}`:''}${mu}</section>`}
function nlSec(){const st=NL.stats();if(!st.n)return '';
return `<section class="rp-sec">${head('nl')}<p class="rp-score">Gravité moyenne : <b>${st.avg.toLocaleString('fr-FR',{maximumFractionDigits:1})} / 4</b> · ${st.n} heuristique(s) évaluée(s) sur 10</p><div class="scr"><table class="tb"><thead><tr><th>Heuristique</th><th>Gravité</th><th>Observations</th></tr></thead><tbody>${NL.H.map((h,i)=>{const v=NL.sv(i);return v==null?'':`<tr><td>${i+1}. ${esc(h[0])}</td><td><span class="rp-lv l${v>=3?0:v==2?1:v==1?2:3}">${v} · ${esc(NL.SL[v])}</span></td><td>${esc(NL.nt(i))}${evHtml(NL.evs(i))}</td></tr>`}).join('')}</tbody></table></div></section>`}
function prioSec(){const a=S.pr.filter(z=>(z.t||'').trim());if(!a.length)return '';
return `<section class="rp-sec">${head('prio')}<div class="scr"><table class="tb"><thead><tr><th>Action</th><th>Source</th><th>Impact</th><th>Effort</th><th>Statut</th><th>Responsable</th><th>Échéance</th></tr></thead><tbody>${a.map(z=>`<tr><td>${esc(z.t)}</td><td>${esc(SRCN[z.src]||'Manuelle')}</td><td>${z.i?esc(IMP[+z.i-1]||''):'—'}</td><td>${z.e?esc(EFF[+z.e-1]||''):'—'}</td><td>${esc(STN[z.st]||STN.todo)}</td><td>${esc(z.o||'—')}</td><td>${z.d?esc(fd(z.d)):'—'}</td></tr>`).join('')}</tbody></table></div></section>`}
const resolved=()=>['seo','co','ux'].flatMap(k=>(S.nt[k]||[]).filter(z=>z.rs).map(z=>({sec:RLAB[k],t:z.t,rs:z.rs})));
function synSec(){const cf=cfg(),kf=keyFindings(),fa=firstActions(),rv=resolved(),dv=window.DV?DV.totals():null;if(!cf.intro&&!kf.list.length&&!fa.length&&!rv.length)return '';
return `<section class="rp-sec rp-syn"><div class="PageHead"><span class="Eyebrow">Rapport</span><h1 class="MainTitle">L’essentiel à retenir</h1></div>${cf.intro?`<p class="rp-intro">${esc(cf.intro)}</p>`:''}${kf.list.length?`<h3 style="margin:8px 0 12px">Constats clés</h3>${kf.list.map(z=>`<div class="rp-ct"><h3><span class="rp-tag">${esc(z.sec)}</span>${esc(z.t)}</h3><p>${esc(z.x)}</p>${evHtml(z.ev)}</div>`).join('')}`:''}${fa.length?`<h3 style="margin:22px 0 10px">Premières actions</h3><div class="scr"><table class="tb"><thead><tr><th>Action</th><th>Impact</th><th>Effort</th><th>Échéance</th></tr></thead><tbody>${fa.map(z=>`<tr><td>${esc(z.t)}</td><td>${z.i?esc(IMP[+z.i-1]||'—'):'—'}</td><td>${z.e?esc(EFF[+z.e-1]||'—'):'—'}</td><td>${z.d?esc(fd(z.d)):'—'}</td></tr>`).join('')}</tbody></table></div>`:''}${rv.length?`<h3 style="margin:22px 0 10px">Corrections déjà apportées</h3><ul>${rv.map(r=>`<li><span class="rp-tag">${esc(r.sec)}</span>${esc(r.t)} <span class="rp-note">résolu le ${new Date(r.rs).toLocaleDateString('fr-FR')}</span></li>`).join('')}</ul>`:''}${dv&&dv.n&&dv.c.tjm?`<p class="rp-note" style="margin-top:18px">Chiffrage indicatif des actions restantes : <b>${DV.jf(dv.d)} jour(s)</b>, <b>${DV.eur(dv.ht)} HT</b> (détail dans la section Devis).</p>`:''}</section>`}
const sectionOf=k=>{const keep=CID;try{return k=='syn'?synSec():window.PG&&PG[k]&&PG[k].html?(CID=k,PG[k].html()):k=='seo'||k=='co'||k=='ux'?(CID=k,gridSec(k)):k=='nl'?(CID='nl',nlSec()):k=='prio'?(CID=k,prioSec()):frozen(k)}finally{CID=keep}};
async function build(keys){await loadImgs();
const cf=cfg(),name=(S.site&&S.site.n)||'Audit',u=(S.site&&S.site.u)||'',d=new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});
const sc=['seo','co','ux'].filter(k=>rated(k)).map(k=>`<div><span>${RLAB[k]}</span><b>${score(k)} %</b></div>`).join('');
const body=keys.map(sectionOf).join('');
return `<!DOCTYPE html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(cf.title||'Rapport d’audit')} · ${esc(name)}</title><style>@font-face{font-family:Syne;src:url(https://audits.lennouille.fr/fonts/Syne.ttf);font-weight:400 800;font-display:swap}@font-face{font-family:Montserrat;src:url(https://audits.lennouille.fr/fonts/Montserrat.ttf);font-weight:100 900;font-display:swap}${CSS}${cf.color?':root{--ac:'+cf.color+'}':''}</style></head><body><main class="rp"><header class="rp-cover">${cf.logo?`<img class="rp-logo" src="${cf.logo}" alt="${esc(cf.brand||'Logo')}">`:''}${cf.brand&&!cf.logo?`<p class="rp-brand">${esc(cf.brand)}</p>`:''}<span class="rp-eb">Rapport d’audit</span><h1>${esc(name)}</h1>${cf.title?`<p class="rp-sub">${esc(cf.title)}</p>`:''}<p>${esc(d)}${u?' · '+esc(u):''}</p>${sc?`<div class="rp-scores">${sc}</div>`:''}</header>${body}</main></body></html>`}

function csv(){
const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""').replace(/\r?\n/g,' ')+'"',rows=[['Section','Type','Titre','Détail','Gravité ou impact','Effort','Statut','Responsable','Échéance','Jours estimés','Montant HT']];
['seo','co','ux'].forEach(k=>(S.nt[k]||[]).filter(z=>(z.x||'').trim()).forEach(z=>rows.push([RLAB[k],'Constat',z.t,z.x,'','',z.rs?'Résolu':'Ouvert','','','',''])));
if(window.NL)NL.H.forEach((h,i)=>{const v=NL.sv(i);if(v!=null)rows.push(['Nielsen','Heuristique',h[0],NL.nt(i),v+' · '+NL.SL[v],'','','','','',''])});
S.pr.filter(z=>(z.t||'').trim()).forEach(z=>{const jr=window.DV?DV.days(z):null,tj=window.DV?DV.totals().c.tjm:0;rows.push([SRCN[z.src]||'Manuelle','Action',z.t,'',z.i?IMP[+z.i-1]||'':'',z.e?EFF[+z.e-1]||'':'',STN[z.st]||STN.todo,z.o||'',z.d||'',jr==null?'':String(jr).replace('.',','),jr==null||!tj?'':String(jr*tj).replace('.',',')])});
return '\ufeff'+rows.map(r=>r.map(q).join(';')).join('\r\n')}

const slug=()=>String((S.site&&S.site.n)||'audit').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'audit';
function dl(file,type,text){const a=document.createElement('a'),u=URL.createObjectURL(new Blob([text],{type}));a.href=u;a.download=file;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
document.addEventListener('click',async e=>{const b=e.target.closest('button[data-xr]');if(!b)return;const day=new Date().toISOString().slice(0,10);
if(b.dataset.xr=='csv')return dl('audit-'+slug()+'-'+day+'.csv','text/csv;charset=utf-8',csv());
const sel=ex(),keys=EXG.flatMap(([,l])=>l.map(x=>x[0])).filter(k=>sel.includes(k));
if(!keys.length){const n=document.getElementById('exn');if(n)n.textContent='Coche au moins un élément';return}
b.disabled=true;try{dl('rapport-audit-'+slug()+'-'+day+'.html','text/html;charset=utf-8',await build(keys))}finally{b.disabled=false}});
window.RP={cfg,accent,pdfLogo,pdfSyn,page,build,csv,frozen,keyFindings,firstActions,cands};
})();
