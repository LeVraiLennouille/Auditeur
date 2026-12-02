/* ---- Évolution : compare l'audit ouvert (« maintenant ») à un instantané de cet audit ou à un autre audit (« avant ») ----
   Instantanés : copies figées de l'audit, gardées dans localStorage « lennaudits.snap.<id audit> » (12 maximum),
   et inclus dans l'export .json de l'audit. */
(()=>{
const f0=x=>x==null?'—':typeof x=='number'?x.toLocaleString('fr-FR'):String(x);
const sc=(D,k)=>{const r=((D.au||{})[k]||[]).filter(x=>!x.h&&x.s!==''),sw=r.reduce((s,x)=>s+wt(x),0);return sw?Math.round(r.reduce((s,x)=>s+ +x.s*wt(x),0)/sw/3*100):null};
const num=v=>v===undefined||v===null||v===''||isNaN(+v)?null:+v;
const coh=D=>{const b=D.bp||{};let a=0,n=0;for(let i=0;i<6;i++){const p=num(b['s'+i]),w=num(b['w'+i]);if(p!=null&&w!=null){a+=Math.abs(p-w);n++}}return n?Math.round(100-a/n/5*100):null};
const sev=D=>{const nl=D.nl||{},v=[];for(let i=0;i<10;i++){const x=num(Array.isArray(nl.items)?(nl.items[i]||{}).s:nl['s'+i]);if(x!=null)v.push(x)}return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length*10)/10:null};
const cst=D=>['seo','co','ux'].reduce((s,k)=>s+((D.nt||{})[k]||[]).filter(z=>(z.x||'').trim()&&!z.rs).length,0);
const rsv=D=>['seo','co','ux'].reduce((s,k)=>s+((D.nt||{})[k]||[]).filter(z=>z.rs).length,0);
const act=D=>{const p=(D.pr||[]).filter(z=>(z.t||'').trim());return p.length?Math.round(p.filter(z=>z.st=='done').length/p.length*100):null};
/* dir : 1 = plus haut c'est mieux, -1 = plus bas c'est mieux, 0 = neutre */
const IND0=[['Score SEO',D=>sc(D,'seo'),1,' pts'],['Score Contenu',D=>sc(D,'co'),1,' pts'],['Score UX',D=>sc(D,'ux'),1,' pts'],['Cohérence de la personnalité de marque (voulue / perçue)',coh,1,' pts'],['Gravité moyenne des problèmes (Nielsen, sur 4)',sev,-1,''],['Constats ouverts (SEO, Contenu, UX)',cst,0,''],['Constats résolus',rsv,1,''],['Actions terminées (% de la priorisation)',act,1,' pts']];
const IND=()=>[...IND0,...Object.values(window.PG||{}).flatMap(v=>v.ind||[])];

/* ---- Instantanés ---- */
const SK=id=>'lennaudits.snap.'+id;
const snaps=id=>{try{const a=JSON.parse(localStorage.getItem(SK(id))||'[]');return Array.isArray(a)?a.filter(x=>x&&x.id&&x.data&&typeof x.data=='object'):[]}catch(e){return[]}};
const putSnaps=(id,a)=>{try{if(a.length)localStorage.setItem(SK(id),JSON.stringify(a.slice(-12)));else localStorage.removeItem(SK(id));return true}catch(e){return false}};
const snapIds=id=>{const s=new Set();snaps(id).forEach(x=>evIds(x.data).forEach(k=>s.add(k)));return[...s]};
const fmtDT=t=>new Date(t).toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
function snapSave(name){const d=JSON.parse(JSON.stringify(S));['sa','evr','ex','exb','exn','cur'].forEach(k=>delete d[k]);
const a=snaps(IX.cur),at=Date.now(),x={id:uid(),at,name:(name||'').trim()||'Version du '+fmtDT(at),data:d};a.push(x);
if(!putSnaps(IX.cur,a)){a.shift();if(!putSnaps(IX.cur,a))return null}return x}

const ref=()=>{let id=S.evr;const sn=snaps(IX.cur);if(!id&&sn.length)id='snap:'+sn[sn.length-1].id;
if(id&&String(id).startsWith('snap:')){const x=sn.find(z=>'snap:'+z.id==id);return x?{id,name:x.name,at:x.at,snap:1,D:Object.assign(DEF(),x.data)}:null}
if(!id||id==IX.cur||!IX.list.some(a=>a.id==id))return null;return{id,name:(IX.list.find(a=>a.id==id)||{}).name||'Audit de référence',D:load(id)}};
function rows(){const r=ref();if(!r)return null;return IND().map(([l,f,dir,u])=>{const a=f(r.D),b=f(S),d=a!=null&&b!=null?Math.round((b-a)*10)/10:null;return{l,a,b,d,dir,u}})}
const dTxt=x=>x.d==null?'—':x.d==0?'Stable':(x.d>0?'+':'-')+Math.abs(x.d).toLocaleString('fr-FR')+x.u;
const dCls=x=>x.d==null||x.d==0||!x.dir?'':(x.d*x.dir>0?'EvUp':'EvDown');
function rad(a,b){const cx=160,cy=140,R0=88,A=[-90,30,150].map(x=>x*Math.PI/180),P=(i,r)=>[cx+Math.cos(A[i])*r,cy+Math.sin(A[i])*r],n1=p=>p.map(x=>x.toFixed(1)).join(','),pts=r=>A.map((_,i)=>n1(P(i,r))).join(' '),LB=['SEO','Contenu','UX'];
const poly=(v,cls)=>{const dp=v.map((x,i)=>P(i,R0*Math.max(.04,(x||0)/100)));return `<polygon class="${cls}" points="${dp.map(n1).join(' ')}"/>`};
return `<svg class="Radar" viewBox="-30 20 380 ${cy+R0*.5+62-20}" role="img" aria-label="Scores avant et maintenant : ${LB.map((l,i)=>l+' '+f0(a[i])+' puis '+f0(b[i])).join(', ')}">${[25,50,75,100].map(g=>`<polygon class="rg" points="${pts(R0*g/100)}"/>`).join('')}${A.map((_,i)=>{const p=P(i,R0);return `<line class="rg" x1="${cx}" y1="${cy}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}"/>`}).join('')}${poly(a,'rx rw sel')}${poly(b,'rd')}${LB.map((l,i)=>{const p=P(i,R0+22),co=Math.cos(A[i]);return `<text class="rl" x="${p[0].toFixed(1)}" y="${(p[1]+(i==0?-8:12)).toFixed(1)}" text-anchor="${Math.abs(co)<.25?'middle':co>0?'start':'end'}">${l}<tspan class="rv" x="${p[0].toFixed(1)}" dy="14">${f0(a[i])} → ${f0(b[i])}</tspan></text>`}).join('')}</svg>`}
function table(R2,r){return `<div class="scr"><table class="tb"><thead><tr><th>Indicateur</th><th>Avant · ${esc(r.name)}</th><th>Maintenant</th><th>Évolution</th></tr></thead><tbody>${R2.map(x=>`<tr><td>${esc(x.l)}</td><td>${f0(x.a)}</td><td>${f0(x.b)}</td><td class="${dCls(x)}"><b>${dTxt(x)}</b></td></tr>`).join('')}</tbody></table></div>`}

function snapCard(){const sn=snaps(IX.cur).slice().reverse(),cu=ref();
return `<div class="card EvSnapCard"><h3>Instantanés de cet audit</h3><p class="Hint">Fige l’état actuel pour le comparer plus tard, sans dupliquer l’audit. Les instantanés restent dans ce navigateur et partent avec l’export .json.</p><div class="SaRow"><label class="f"><span>Nom (facultatif)</span><input id="evsnName" placeholder="Avant refonte" autocomplete="off"></label><button class="BtnSolid" data-evsn="save">Figer cette version</button></div><p class="AudErr" id="evsnErr" role="alert"></p>${sn.length?`<ul class="EvSnaps">${sn.map(x=>`<li><span><b>${esc(x.name)}</b><small>${fmtDT(x.at)}</small></span>${cu&&cu.id=='snap:'+x.id?'<span class="Chip on">Comparé</span>':`<button class="Ghost" data-evsn="use:${x.id}">Comparer</button>`}<button class="Ghost" data-evsn="del:${x.id}">Supprimer</button></li>`).join('')}</ul>`:'<p class="Empty">Aucun instantané pour le moment.</p>'}</div>`}
function page(){const others=IX.list.filter(a=>a.id!=IX.cur),sn=snaps(IX.cur),r=ref(),R2=rows();
const sel=others.length||sn.length?`<div class="card"><h3>Version de référence</h3>${L('Comparer à la version « avant »',`<select data-evs aria-label="Version de référence"><option value="">— Choisir —</option>${sn.length?`<optgroup label="Instantanés de cet audit">${sn.slice().reverse().map(x=>`<option value="snap:${x.id}"${r&&r.id=='snap:'+x.id?' selected':''}>${esc(x.name)} · ${fmtDT(x.at)}</option>`).join('')}</optgroup>`:''}${others.length?`<optgroup label="Autres audits">${others.map(a=>`<option value="${esc(a.id)}"${r&&r.id==a.id?' selected':''}>${esc(a.name)}${a.u?' · modifié le '+new Date(a.u).toLocaleDateString('fr-FR'):''}</option>`).join('')}</optgroup>`:''}</select>`)}</div>`:'';
const D0='Compare deux versions d’un même audit, par exemple avant et après une refonte.',head=snapCard()+sel;
if(!r)return sec('Évolution',D0,head);
const a=['seo','co','ux'].map(k=>sc(r.D,k)),b=['seo','co','ux'].map(k=>sc(S,k));
return sec('Évolution',D0,`${head}<div class="BpRes"><section class="card BpProfile"><h3>Scores d’audit</h3>${rad(a,b)}<p class="BpLeg"><span class="BpKey rw">Avant · ${esc(r.name)}</span><span class="BpKey rd">Maintenant</span></p></section><div>${table(R2,r)}</div></div>`)}
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||t.dataset.evs===undefined)return;S.evr=t.value;save();show(cur,1)});
document.addEventListener('click',e=>{const b=e.target.closest('button[data-evsn]');if(!b)return;const[op,id]=b.dataset.evsn.split(':');
if(op=='save'){const inp=document.getElementById('evsnName'),x=snapSave(inp?inp.value:'');if(!x){const er=document.getElementById('evsnErr');if(er)er.textContent='Stockage plein : supprime un instantané ou un audit pour libérer de la place.';return}return show(cur,1)}
if(op=='use'){S.evr='snap:'+id;save();return show(cur,1)}
if(op=='del')return UX.confirm({title:'Supprimer cet instantané ?',body:'Tu ne pourras plus l’utiliser comme version de référence.',ok:'Supprimer l’instantané',keep:'Garder l’instantané'}).then(ok=>{if(!ok)return;
putSnaps(IX.cur,snaps(IX.cur).filter(x=>x.id!=id));if(S.evr=='snap:'+id)S.evr='';save();show(cur,1);UX.toast('Instantané supprimé');setTimeout(()=>{try{gcImages()}catch(e){}},300)})});
function pdf(c){const{sect,empty,table:tb,CW,tx,txc,txr,M,need,ln,poly,circ}=c;sect('ev','Évolution');const r=ref(),R2=rows();if(!r){empty('Aucune version de référence choisie.');return}
need(30);tx('Avant : '+r.name+' · Maintenant : '+(S.site&&S.site.n||'audit ouvert'),M,c.y+10,9.5,{b:1});c.y+=24;
if(c.C){const C=c.C,a=['seo','co','ux'].map(k=>sc(r.D,k)),b=['seo','co','ux'].map(k=>sc(S,k)),LB=['SEO','Contenu','UX'];need(200);
const R0=70,cx0=M+CW/2,cy0=c.y+R0+22,A=[-90,30,150].map(x=>x*Math.PI/180),pt=(i,rr)=>[cx0+Math.cos(A[i])*rr,cy0+Math.sin(A[i])*rr];
[.25,.5,.75,1].forEach(g=>{for(let i=0;i<3;i++){const p=pt(i,R0*g),q=pt((i+1)%3,R0*g);ln(p[0],p[1],q[0],q[1],C.bd,.7)}});A.forEach((_,i)=>{const p=pt(i,R0);ln(cx0,cy0,p[0],p[1],C.bd,.7)});
const dpA=a.map((v,i)=>pt(i,R0*Math.max(.04,(v||0)/100))),dpB=b.map((v,i)=>pt(i,R0*Math.max(.04,(v||0)/100))),OR='0.706 0.325 0.035';
poly(dpB,C.soft);dpA.forEach((p,i)=>{const q=dpA[(i+1)%3];ln(p[0],p[1],q[0],q[1],OR,1.4)});dpA.forEach(p=>circ(p[0],p[1],2.6,{f:OR}));dpB.forEach((p,i)=>{const q=dpB[(i+1)%3];ln(p[0],p[1],q[0],q[1],C.bl,1.8)});dpB.forEach(p=>circ(p[0],p[1],3,{f:C.bl}));
LB.forEach((l,i)=>{const p=pt(i,R0+14),co=Math.cos(A[i]),t=l+' '+f0(a[i])+' > '+f0(b[i]),yy=p[1]+(i==0?-4:12);Math.abs(co)<.25?txc(t,p[0],yy,8.5,{b:1}):co>0?tx(t,p[0]-4,yy,8.5,{b:1}):txr(t,p[0]+4,yy,8.5,{b:1})});
c.y+=R0*1.5+58;ln(M,c.y-4,M+14,c.y-4,OR,2.4);tx('Avant',M+18,c.y,8,{c:C.lt});ln(M+70,c.y-4,M+84,c.y-4,C.bl,2.4);tx('Maintenant',M+88,c.y,8,{c:C.lt});c.y+=16}
tb(['Indicateur','Avant','Maintenant','Évolution'],R2.map(x=>[x.l,f0(x.a),f0(x.b),dTxt(x)]),{w:[CW-290,80,80,130]})}
const getSnaps=id=>snaps(id),putS=(id,a)=>{if(Array.isArray(a)&&a.length)putSnaps(id,a.filter(x=>x&&x.id&&x.data))};
window.EVO={page,pdf,rows,ref,dTxt,rad,snaps:getSnaps,putSnaps:putS,snapIds,snapSave,delSnaps:id=>{try{localStorage.removeItem(SK(id))}catch(e){}}};
})();
