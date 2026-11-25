/* ---- Devis : convertit la priorisation en jours et en montant ----
   Réglages dans S.dv : {tjm : taux journalier, d : [jours pour un effort 1 à 4], tva : '0' (non applicable) ou un taux, cond : conditions}.
   Par action (S.pr) : dj = jours saisis à la main (sinon déduits de l'effort), dq = '1' pour inclure ou '0' pour exclure
   (sans valeur : incluse sauf si faite ou à écarter). */
(()=>{
window.PG=window.PG||{};
const DFLT=['0.25','0.5','1.5','3'],PHN={now:'Maintenant',next:'Ensuite',later:'Plus tard',skip:'À écarter'};
const nz2=v=>{const x=parseFloat(String(v==null?'':v).replace(',','.'));return isFinite(x)?x:null};
const cfg=()=>{const d=S.dv||{},a=Array.isArray(d.d)?d.d:[];return{tjm:nz2(d.tjm)||0,d:[0,1,2,3].map(i=>{const v=nz2(a[i]);return v==null?+DFLT[i]:v}),tva:String(d.tva==null?'0':d.tva),cond:String(d.cond||'').trim()}};
const days=z=>{const o=nz2(z.dj);if(o!=null)return o;const e=+z.e;return e>=1&&e<=4?cfg().d[e-1]:null};
const incl=z=>z.dq==='1'||(z.dq!=='0'&&z.st!='done'&&phase(z)!='skip');
const eur=x=>x.toLocaleString('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:0,maximumFractionDigits:2});
const jf=x=>x.toLocaleString('fr-FR',{maximumFractionDigits:2});
const lines=()=>S.pr.map((z,i)=>({z,i})).filter(({z})=>(z.t||'').trim()).map(({z,i})=>{const d=days(z),c=cfg(),inc=incl(z);return{z,i,d,inc,ph:phase(z),amt:d!=null?d*c.tjm:null}});
function totals(){const c=cfg(),L2=lines().filter(x=>x.inc&&x.d!=null),by={};['now','next','later','skip'].forEach(p=>by[p]={n:0,d:0,amt:0});L2.forEach(x=>{const b=by[x.ph]||by.next;b.n++;b.d+=x.d;b.amt+=x.amt});
const d=L2.reduce((s,x)=>s+x.d,0),ht=d*c.tjm,tv=c.tva=='0'?0:(nz2(c.tva)||0),tva=ht*tv/100;return{c,by,d,ht,tv,tva,ttc:ht+tva,n:L2.length,noDays:lines().filter(x=>x.inc&&x.d==null).length}}
const mention=c=>c.tva=='0'?'TVA non applicable, article 293 B du CGI':'TVA '+c.tva+' %';
function fix(){if(!S.dv||typeof S.dv!='object'||Array.isArray(S.dv))S.dv={};if(!Array.isArray(S.dv.d)||S.dv.d.length!=4)S.dv.d=DFLT.slice();if(S.dv.tva===undefined)S.dv.tva='0'}

function page(){const t=totals(),c=t.c,ls=lines();
return sec('Devis','Convertis les actions de la priorisation en jours puis en montant. Les jours viennent de l’effort de chaque action ; tu peux les corriger ligne par ligne.',
`<div class="card"><h3>Réglages</h3><div class="g2">${L('Taux journalier (€ HT)',I('dv.tjm','Ex. 400'))}${L('TVA',SEL('dv.tva',c.tva,[['0','Non applicable (art. 293 B du CGI)'],['20','20 %'],['10','10 %'],['5.5','5,5 %']],'TVA'))}</div><p class="Hint">Jours estimés pour chaque niveau d’effort :</p><div class="DvDays">${EFF.map((l,i)=>L(l,I('dv.d.'+i,DFLT[i]))).join('')}</div>${L('Conditions (validité, acompte, délais…)',T('dv.cond','Ex. devis valable 30 jours, acompte de 30 % à la commande.',3))}</div>
<div class="card"><h3>Lignes du devis</h3>${t.noDays?`<p class="AudErr" role="status">${t.noDays} action(s) incluse(s) sans effort défini : renseigne leur effort dans la priorisation ou saisis les jours à la main.</p>`:''}${ls.length?`<div class="scr"><table class="tb DvTb"><thead><tr><th>Inclure</th><th>Action</th><th>Phase</th><th>Effort</th><th>Jours</th><th>Montant HT</th></tr></thead><tbody>${ls.map(x=>`<tr class="${x.inc?'':'off'}"><td><input type="checkbox" data-dvq="${x.i}"${x.inc?' checked':''} aria-label="Inclure « ${esc(x.z.t)} »"></td><td>${esc(x.z.t)}</td><td>${esc(PHN[x.ph]||'')}</td><td>${x.z.e?esc(EFF[+x.z.e-1]||'—'):'—'}</td><td>${I('pr.'+x.i+'.dj',x.d==null?'—':jf(x.d))}</td><td>${x.amt==null||!x.inc?'—':eur(x.amt)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="Empty">Aucune action dans la priorisation pour l’instant.</p>'}</div>
<div class="card"><h3>Chiffrage</h3>${t.n?`<div class="scr"><table class="tb"><thead><tr><th>Phase</th><th>Actions</th><th>Jours</th><th>Montant HT</th></tr></thead><tbody>${['now','next','later','skip'].filter(p=>t.by[p].n).map(p=>`<tr><td>${PHN[p]}</td><td>${t.by[p].n}</td><td>${jf(t.by[p].d)}</td><td>${eur(t.by[p].amt)}</td></tr>`).join('')}<tr><td><b>Total HT</b></td><td><b>${t.n}</b></td><td><b>${jf(t.d)}</b></td><td><b>${eur(t.ht)}</b></td></tr>${t.tv?`<tr><td>TVA ${t.c.tva} %</td><td></td><td></td><td>${eur(t.tva)}</td></tr><tr><td><b>Total TTC</b></td><td></td><td></td><td><b>${eur(t.ttc)}</b></td></tr>`:''}</tbody></table></div><p class="Hint">${esc(mention(t.c))}.${c.tjm?'':' Renseigne ton taux journalier pour obtenir les montants.'}</p>`:'<p class="Empty">Le chiffrage apparaît dès qu’au moins une action incluse a des jours.</p>'}</div>`)}
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||t.dataset.dvq===undefined)return;const z=S.pr[+t.dataset.dvq];if(!z)return;z.dq=t.checked?'1':'0';save();show(cur,1)});

const hd=k=>`<div class="PageHead"><span class="Eyebrow">${esc(lab(k))}</span><h1 class="MainTitle">${META[k][0]}</h1></div>`;
function html(){const t=totals();if(!t.n)return '';
return `<section class="rp-sec">${hd('dv')}<div class="scr"><table class="tb"><thead><tr><th>Phase</th><th>Actions</th><th>Jours</th><th>Montant HT</th></tr></thead><tbody>${['now','next','later','skip'].filter(p=>t.by[p].n).map(p=>`<tr><td>${PHN[p]}</td><td>${t.by[p].n}</td><td>${jf(t.by[p].d)}</td><td>${eur(t.by[p].amt)}</td></tr>`).join('')}<tr><td><b>Total HT</b></td><td><b>${t.n}</b></td><td><b>${jf(t.d)}</b></td><td><b>${eur(t.ht)}</b></td></tr>${t.tv?`<tr><td>TVA ${t.c.tva} %</td><td></td><td></td><td>${eur(t.tva)}</td></tr><tr><td><b>Total TTC</b></td><td></td><td></td><td><b>${eur(t.ttc)}</b></td></tr>`:''}</tbody></table></div><h3 style="margin:20px 0 8px">Détail</h3><div class="scr"><table class="tb"><thead><tr><th>Action</th><th>Phase</th><th>Jours</th><th>Montant HT</th></tr></thead><tbody>${lines().filter(x=>x.inc&&x.d!=null).map(x=>`<tr><td>${esc(x.z.t)}</td><td>${esc(PHN[x.ph]||'')}</td><td>${jf(x.d)}</td><td>${eur(x.amt)}</td></tr>`).join('')}</tbody></table></div><p class="rp-note">${esc(mention(t.c))}.${t.c.cond?' '+esc(t.c.cond):''}</p></section>`}
function pdf(c){const{sect,need,tx,blk,hg,table,empty,M,CW}=c,t=totals();sect('dv','Devis');if(!t.n){empty('Aucune ligne chiffrée.');return}
table(['Phase','Actions','Jours','Montant HT'],[...['now','next','later','skip'].filter(p=>t.by[p].n).map(p=>[PHN[p],String(t.by[p].n),jf(t.by[p].d),eur(t.by[p].amt)]),['Total HT',String(t.n),jf(t.d),eur(t.ht)],...(t.tv?[['TVA '+t.c.tva+' %','','',eur(t.tva)],['Total TTC','','',eur(t.ttc)]]:[])],{w:[CW-270,70,70,130]});
need(30);tx('DÉTAIL',M,c.y+8,8,{b:1,c:c.C.bl});c.y+=20;
table(['Action','Phase','Jours','Montant HT'],lines().filter(x=>x.inc&&x.d!=null).map(x=>[x.z.t,PHN[x.ph]||'',jf(x.d),eur(x.amt)]),{w:[CW-270,80,60,130]});
const m=mention(t.c)+'.'+(t.c.cond?' '+t.c.cond:''),h=hg(m,CW,8.5);need(h+12);blk(m,M,c.y+4,CW,8.5,{c:c.C.lt});c.y+=h+12}

window.PG.dv={label:'Devis',group:'map',meta:['Combien <em>ça coûte</em> ?','Convertis la priorisation en jours et en montant.',['Jours','HT']],page,html,pdf,fix,n:()=>totals().n,card:()=>{const t=totals();return[t.n?eur(t.ht):'—','HT · '+t.n+' ligne(s)']}};
window.DV={totals,lines,days,incl,eur,jf};
})();
