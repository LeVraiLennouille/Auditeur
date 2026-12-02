/* ---- Mots-clés cibles par page : où le mot-clé visé apparaît (title, H1, URL, meta, début du texte, alt, sous-titres) ----
   Données dans S.kw : {items : [{u : page, k : mot-clé}], cmp : '1' pour comparer aux concurrents, res : dernière analyse}.
   La lecture des pages passe par le moteur de seoauto.js (SEOA). Chaque emplacement vaut : ok (expression exacte), part (tous les mots, pas dans l'ordre), no. */
(()=>{
window.PG=window.PG||{};
const nm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const chk=(text,kw)=>{const t=' '+nm(text)+' ',k=nm(kw);if(!k)return'no';if(t.includes(' '+k))return'ok';return k.split(' ').every(w=>t.includes(' '+w))?'part':'no'};
const best=(a,kw)=>{let r='no';for(const x of a){const c=chk(x,kw);if(c=='ok')return'ok';if(c=='part')r='part'}return r};
const PL=[['t','Title'],['h','H1'],['u','URL'],['m','Meta'],['l','Début du texte'],['a','Alt'],['s','Sous-titres']];
const SYM={ok:'✓',part:'~',no:'✗'},TXT={ok:'oui',part:'partiel',no:'non'};
const slug=u=>{try{return new URL(u).pathname.replace(/[-_/]+/g,' ')}catch(e){return ''}};
function place(m,k,url){const lead=(m.txt||'').split(/\s+/).slice(0,100).join(' ');
const p={t:chk(m.title,k),h:best(m.h1.map(h=>h.t),k),u:chk(slug(url),k),m:chk(m.desc,k),l:chk(lead,k),a:best(m.alts||[],k),s:best(m.hn.filter(h=>h.l>1).map(h=>h.t),k)};
const sc=Math.round(PL.reduce((s,[x])=>s+(p[x]=='ok'?1:p[x]=='part'?.5:0),0)/PL.length*100),nt=' '+nm(m.txt)+' ',kk=nm(k),occ=kk?(nt.split(' '+kk).length-1):0,words=Math.max(1,nt.trim().split(' ').length);
return{p,sc,occ,dens:+(occ*Math.max(1,kk.split(' ').length)/words*100).toFixed(1)}}
function fix(){if(!S.kw||typeof S.kw!='object'||Array.isArray(S.kw))S.kw={};if(!Array.isArray(S.kw.items))S.kw.items=[];S.kw.items=S.kw.items.filter(x=>x&&typeof x=='object').map(x=>({u:String(x.u||''),k:String(x.k||'')}));if(!S.kw.items.length)S.kw.items.push({u:'',k:''})}
function merge(A,B){const b=B.kw&&Array.isArray(B.kw.items)?B.kw.items:[];if(!A.kw)A.kw={items:[]};b.forEach(x=>{if(x&&(x.u||x.k)&&!A.kw.items.some(y=>y.u==x.u&&y.k==x.k)){const e=A.kw.items.find(y=>!y.u&&!y.k);if(e)Object.assign(e,x);else A.kw.items.push(x)}})}
const pth=u=>{try{const x=new URL(u);return x.pathname+(x.search||'')}catch(e){return u}};
const items=()=>S.kw.items.filter(x=>x.u.trim()&&x.k.trim());
const res=()=>S.kw.res&&Array.isArray(S.kw.res.rows)?S.kw.res:null;
function resolve(u){u=u.trim();if(/^https?:\/\//i.test(u)||/^[\w-]+(\.[\w-]+)+(\/|$)/.test(u))return SEOA.norm(u);const b=SEOA.norm(S.site.u);if(!b)return '';try{return new URL(u.startsWith('/')?u:'/'+u,b).href}catch(e){return ''}}
async function run(btn){const er=document.getElementById('kwErr'),it=items();if(er)er.textContent='';if(!it.length){if(er)er.textContent='Ajoute au moins une page avec son mot-clé.';return}
const proxy=SEOA.proxy();btn.disabled=true;const old=btn.textContent;const cache={},rows=[];let done=0;
const load=async u=>cache[u]||(cache[u]=SEOA.analyze(await SEOA.getHTML(u,proxy),u));
for(const x of it){btn.textContent='Analyse '+(++done)+' / '+it.length+'…';const u=resolve(x.u);if(!u){rows.push({u:x.u,k:x.k,err:'URL non résolue : renseigne l’URL du site audité'});continue}
try{const m=await load(u);rows.push({u,k:x.k,...place(m,x.k,u)})}catch(e){rows.push({u,k:x.k,err:SEOA.msg(e)})}}
const comp=[];if(S.kw.cmp=='1'){const cs=(S.conc||[]).filter(c=>SEOA.norm(c.u)).slice(0,4);for(const c of cs){btn.textContent='Concurrent : '+(c.n||c.u)+'…';const u=SEOA.norm(c.u);try{const m=await load(u);comp.push({n:c.n||u,u,bi:m.bi.slice(0,5),kw:m.kw.slice(0,5).map(k=>[k[0],k[1]]),ev:it.map(x=>{const r=place(m,x.k,u);return{k:x.k,p:{t:r.p.t,h:r.p.h},occ:r.occ}})})}catch(e){comp.push({n:c.n||u,u,err:SEOA.msg(e)})}}}
S.kw.res={at:Date.now(),rows,comp};save();show(cur,1)}
function manques(){const B=[];(res()?res().rows:[]).forEach(r=>{if(r.err)return;const no=PL.filter(([x])=>['t','h','u','m','l'].includes(x)&&r.p[x]=='no').map(x=>x[1]);if(!no.length)return;const ok=PL.filter(([x])=>r.p[x]=='ok').map(x=>x[1]);
B.push({t:'Mot-clé cible mal placé : « '+r.k+' »',x:'Observation : « '+r.k+' » est absent de : '+no.join(', ')+' ('+pth(r.u)+')'+(ok.length?'. Présent dans : '+ok.join(', '):'')+' (analyse automatique).'})});return B}
function page(){const it=S.kw.items,r=res(),cmpOn=S.kw.cmp=='1';
const SY=v=>`<span class="KwS ${v}" aria-label="${TXT[v]}">${SYM[v]}</span>`;
return sec('Mots-clés cibles','Saisis le mot-clé visé pour chaque page : l’outil vérifie où il apparaît (title, H1, URL, meta, début du texte, alt, sous-titres) et compare les expressions fréquentes avec celles des concurrents.',
`<div class="card"><h3>Pages et mots-clés visés</h3><div class="KwRows">${it.map((x,i)=>`<div class="KwRow">${L('Page',I('kw.items.'+i+'.u','/page ou https://…'))}${L('Mot-clé visé',I('kw.items.'+i+'.k','ex. webdesigner poitiers'))}<button class="Ghost sm" data-kwa="del:${i}" aria-label="Supprimer la ligne ${i+1}"${it.length>1?'':' disabled'}>×</button></div>`).join('')}</div><div class="Acts"><button class="Ghost" data-kwa="add">Ajouter une page</button></div>
<label class="ck"><input type="checkbox" data-kwc${cmpOn?' checked':''}><span>Comparer aux concurrents<small>Lit la page d’accueil de chaque concurrent saisi (4 au maximum)</small></span></label>
<div class="Acts"><button class="BtnSolid" data-kwa="run">Analyser les pages</button></div><p class="AudErr" id="kwErr" role="alert"></p></div>
${r?`<div class="card"><h3>Emplacements du mot-clé</h3><p class="Hint">Analyse du ${new Date(r.at).toLocaleDateString('fr-FR')} · ✓ expression exacte · ~ tous les mots mais pas dans l’ordre · ✗ absent</p><div class="scr"><table class="tb KwTb"><thead><tr><th>Page</th><th>Mot-clé</th>${PL.map(([,l])=>`<th>${l}</th>`).join('')}<th>Score</th><th>Occ.</th><th>Densité</th></tr></thead><tbody>${r.rows.map(x=>x.err?`<tr><td>${esc(pth(x.u))}</td><td>${esc(x.k)}</td><td colspan="${PL.length+3}" class="mu">${esc(x.err)}</td></tr>`:`<tr><td>${esc(pth(x.u))}</td><td>${esc(x.k)}</td>${PL.map(([c])=>`<td>${SY(x.p[c])}</td>`).join('')}<td><b>${x.sc} %</b></td><td>${x.occ}</td><td>${String(x.dens).replace('.',',')} %</td></tr>`).join('')}</tbody></table></div><div class="Acts"><button class="Ghost" data-kwa="cst"${manques().length?'':' disabled'}>Ajouter les manques aux constats SEO${manques().length?' ('+manques().length+')':''}</button></div></div>
${r.comp&&r.comp.length?`<div class="card"><h3>Comparaison avec les concurrents</h3><div class="scr"><table class="tb"><thead><tr><th>Expressions fréquentes</th><th>${esc(S.site.n||'Site audité')}</th>${r.comp.map(c=>`<th>${esc(c.n)}</th>`).join('')}</tr></thead><tbody><tr><td>Expressions (2 mots)</td><td>${esc(((S.sa&&S.sa.page&&S.sa.page.bi)||[]).slice(0,5).map(b=>b[0]+' ('+b[1]+')').join(', ')||'—')}</td>${r.comp.map(c=>`<td>${c.err?`<span class="mu">${esc(c.err)}</span>`:esc(c.bi.map(b=>b[0]+' ('+b[1]+')').join(', ')||'—')}</td>`).join('')}</tr>${items().map((x,j)=>`<tr><td>« ${esc(x.k)} » dans title / H1</td><td>${(()=>{const q=r.rows.find(z=>z.k==x.k&&!z.err);return q?SY(q.p.t)+' '+SY(q.p.h):'—'})()}</td>${r.comp.map(c=>`<td>${c.err||!c.ev[j]?'—':SY(c.ev[j].p.t)+' '+SY(c.ev[j].p.h)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="Hint">Les expressions du site viennent de la dernière analyse SEO (page d’accueil ou page analysée). Les concurrents sont lus sur leur page d’accueil.</p></div>`:''}`:''}`)}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-kwa]');if(!b)return;const[op,i]=b.dataset.kwa.split(':');
if(op=='add'){S.kw.items.push({u:'',k:''});save();return show(cur,1)}
if(op=='del'){const sn=JSON.stringify(S);S.kw.items.splice(+i,1);if(!S.kw.items.length)S.kw.items.push({u:'',k:''});save();show(cur,1);return UX.toast('Page supprimée',{undo:()=>{S=JSON.parse(sn);save();show(cur,1)}})}
if(op=='run')return run(b);
if(op=='cst'){const B=manques(),r=SEOA.addConstats('seo',B,{o:'k'});save();b.textContent=r.add+' constat(s) ajouté(s) ✓'+(r.dup?' ('+r.dup+' déjà présent(s))':'')}});
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||t.dataset.kwc===undefined)return;S.kw.cmp=t.checked?'1':'';save()});

const hd=k=>`<div class="PageHead"><span class="Eyebrow">${esc(lab(k))}</span><h1 class="MainTitle">${META[k][0]}</h1></div>`;
function html(){const r=res();if(!r)return '';
return `<section class="rp-sec">${hd('kw')}<p class="rp-note">Analyse du ${new Date(r.at).toLocaleDateString('fr-FR')} · ✓ expression exacte · ~ tous les mots, ordre différent · ✗ absent</p><div class="scr"><table class="tb"><thead><tr><th>Page</th><th>Mot-clé</th>${PL.map(([,l])=>`<th>${l}</th>`).join('')}<th>Score</th></tr></thead><tbody>${r.rows.map(x=>x.err?`<tr><td>${esc(pth(x.u))}</td><td>${esc(x.k)}</td><td colspan="${PL.length+1}">${esc(x.err)}</td></tr>`:`<tr><td>${esc(pth(x.u))}</td><td>${esc(x.k)}</td>${PL.map(([c])=>`<td>${SYM[x.p[c]]}</td>`).join('')}<td><b>${x.sc} %</b></td></tr>`).join('')}</tbody></table></div>${r.comp&&r.comp.length?`<h3 style="margin:20px 0 8px">Expressions fréquentes des concurrents</h3><div class="scr"><table class="tb"><thead><tr><th>Concurrent</th><th>Expressions (2 mots)</th></tr></thead><tbody>${r.comp.map(c=>`<tr><td>${esc(c.n)}</td><td>${c.err?esc(c.err):esc(c.bi.map(b=>b[0]+' ('+b[1]+')').join(', ')||'—')}</td></tr>`).join('')}</tbody></table></div>`:''}</section>`}
function pdf(c){const{sect,need,tx,table,empty,M,CW}=c,r=res();sect('kw','Mots-clés cibles');if(!r){empty('Aucune analyse de mots-clés.');return}
const S2={ok:'Oui',part:'~',no:'Non'};need(30);tx('Oui = expression exacte · ~ = tous les mots, ordre différent · Non = absent',M,c.y+8,8,{c:c.C.lt});c.y+=18;
table(['Page','Mot-clé',...PL.map(x=>x[0]=='l'?'Début':x[0]=='s'?'H2-H6':x[1]),'Score'],r.rows.map(x=>x.err?[pth(x.u),x.k,x.err,'','','','','','','']:[pth(x.u),x.k,...PL.map(([k])=>S2[x.p[k]]),x.sc+' %']),{w:[84,86,...PL.map(()=>34),CW-84-86-PL.length*34]});
if(r.comp&&r.comp.length){need(30);tx('EXPRESSIONS FRÉQUENTES DES CONCURRENTS',M,c.y+8,8,{b:1,c:c.C.bl});c.y+=20;table(['Concurrent','Expressions (2 mots)'],r.comp.map(x=>[x.n,x.err||x.bi.map(b=>b[0]+' ('+b[1]+')').join(', ')||'—']),{w:[130,CW-130]})}}

window.PG.kw={label:'Mots-clés cibles',group:'conc',meta:['Vise-t-il les <em>bons mots</em> ?','Le mot-clé visé, page par page : title, H1, URL, début du texte.',['Mots-clés','Pages']],page,html,pdf,fix,merge,n:()=>res()?res().rows.filter(x=>!x.err).length:0,card:()=>{const r=res();return[r?r.rows.filter(x=>!x.err).length+' / '+items().length:'—','page(s) analysée(s)']}};
window.KW={place,chk};
})();
