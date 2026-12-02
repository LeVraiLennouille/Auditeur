/* =====================================================================
   ux.js — couche d'interaction partagée (chargée dans le <head>)
   Règles appliquées : UX writing (§6.5–6.6, §7), design system (§12),
   lois de l'UX (Tesler, Postel, Fitts, Peak–End).
   1. UX.pl       : accorde « 3 constat(s) » → « 3 constats » (0 et 1 = singulier)
   2. UX.toast    : message de statut, avec « Annuler » pour les actions réversibles
   3. UX.confirm  : confirmation pour les actions irréversibles
   4. Noms accessibles : champs sans libellé et boutons homonymes
   ===================================================================== */
(function(){
'use strict';

/* ---------- 1. Pluriels ---------- */
const pl=(s,n0)=>{
  let n=n0==null?null:n0;
  return String(s).replace(/(\d+(?:[.,]\d+)?)|\(s\)/g,(m,num)=>{
    if(num!==undefined){n=parseFloat(num.replace(',','.'));return m}
    return n===null?m:(n>=2?'s':'');
  });
};
const SKIP=/^(SCRIPT|STYLE|TEXTAREA)$/;
const fixText=root=>{
  if(!root||!root.nodeType)return;
  const base=root.nodeType==3?root.parentElement:root;
  if(!base||(base.textContent||'').indexOf('(s)')<0)return;
  const w=document.createTreeWalker(base,NodeFilter.SHOW_TEXT,{acceptNode:t=>SKIP.test(t.parentElement.tagName)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  let n=null,t;
  while((t=w.nextNode())){
    const v=t.nodeValue;
    if(v.indexOf('(s)')<0){const m=v.match(/\d+(?:[.,]\d+)?/g);if(m)n=parseFloat(m[m.length-1].replace(',','.'));continue}
    const out=pl(v,n);
    const m=v.match(/\d+(?:[.,]\d+)?/g);if(m)n=parseFloat(m[m.length-1].replace(',','.'));
    if(out!==v)t.nodeValue=out;
  }
};

/* ---------- 2. Toast ---------- */
let host=null,timer=0;
const getHost=()=>{
  if(host)return host;
  host=document.createElement('div');
  host.className='UxToast';host.id='uxtoast';
  host.setAttribute('role','status');host.setAttribute('aria-live','polite');
  document.body.appendChild(host);
  return host;
};
const hide=()=>{clearTimeout(timer);if(host)host.textContent=''};
const toast=(msg,o)=>{
  o=o||{};const h=getHost();clearTimeout(timer);
  h.textContent='';
  requestAnimationFrame(()=>{
    const s=document.createElement('span');s.textContent=msg;h.appendChild(s);
    if(o.undo){
      const b=document.createElement('button');
      b.type='button';b.className='Ghost sm';b.textContent=o.label||'Annuler';
      b.addEventListener('click',()=>{hide();o.undo()});
      h.appendChild(b);
    }
    timer=setTimeout(hide,o.ms||8000);
  });
};

/* ---------- 3. Confirmation ---------- */
const confirmDlg=o=>new Promise(res=>{
  let d=document.getElementById('cf');
  if(!d){d=document.createElement('dialog');d.id='cf';d.className='Modal Confirm';d.setAttribute('aria-labelledby','cft');d.setAttribute('aria-describedby','cfb');document.body.appendChild(d)}
  d.textContent='';
  const hd=document.createElement('div');hd.className='ExHd';
  const h2=document.createElement('h2');h2.id='cft';h2.textContent=o.title;
  hd.appendChild(h2);
  const p=document.createElement('p');p.id='cfb';p.className='MainDesc';p.textContent=o.body||'';
  const ft=document.createElement('div');ft.className='ExFt';
  const keep=document.createElement('button');keep.type='button';keep.className='BtnSolid';keep.dataset.cf='keep';keep.textContent=o.keep||'Garder';
  const ok=document.createElement('button');ok.type='button';ok.className='Ghost BtnDanger';ok.dataset.cf='ok';ok.textContent=o.ok;
  ft.append(ok,keep);
  d.append(hd,p,ft);
  let done=false;
  const end=v=>{if(done)return;done=true;if(d.open)d.close();res(v)};
  d.onclick=e=>{const k=e.target.closest&&e.target.closest('[data-cf]');if(k)return end(k.dataset.cf=='ok');if(e.target===d)end(false)};
  d.onclose=()=>end(false);
  d.showModal();
  keep.focus(); /* aucun focus par défaut sur l'action destructrice */
});

/* ---------- 4. Noms accessibles ---------- */
const clean=t=>String(t||'').replace(/\s+/g,' ').replace(/^Ex\.?\s*:?\s*/i,'').replace(/[….]+$/,'').trim();
const KEYN={t:'Intitulé',n:'Remarque',x:'Détail',s:'Note',w:'Poids',c:'Critère',u:'Adresse',d:'Date',o:'Responsable'};
const ROWS='.RaRow,.row,.nt,tr,.PrItem,.pf,.q,.AudRow,li';
const ordinal=el=>{
  const c=el.closest(ROWS);if(!c||!c.parentElement)return{c:null,i:0};
  const sib=[...c.parentElement.children].filter(x=>x.tagName==c.tagName&&x.className==c.className);
  return{c,i:sib.indexOf(c)+1};
};
const unnamed=e=>!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')&&!(e.labels&&e.labels.length)&&!e.title;
const nameFields=()=>{
  const els=[...document.querySelectorAll('#main input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]),#main textarea,#main select')].filter(e=>e.dataset.uxn!==undefined||unnamed(e));
  const info=els.map(e=>{
    const k=(e.dataset.k||'').split('.').pop();
    const base=clean(e.getAttribute('placeholder'))||KEYN[k]||clean(e.options&&e.options[0]&&e.options[0].textContent)||'Champ';
    return{e,base,o:ordinal(e)};
  });
  const cnt={};info.forEach(x=>cnt[x.base]=(cnt[x.base]||0)+1);
  info.forEach(x=>{
    let n=x.base;
    if(cnt[n]>1&&x.o.c){
      const id=x.o.c.querySelector('.RaId');
      n=id?`${x.base} du critère ${id.textContent.trim()}`:`${x.base} ${x.o.i}`;
    }
    x.e.setAttribute('aria-label',n);x.e.dataset.uxn=n;
  });
};
/* Rend uniques les noms accessibles de boutons homonymes :
   « Commencer » ×23 → « Commencer : Persona », « Supprimer la note » → « Supprimer la note 3 ». */
const restore=b=>{
  if(!b.dataset.uxa)return;
  if(b.dataset.uxo)b.setAttribute('aria-label',b.dataset.uxo);else b.removeAttribute('aria-label');
  delete b.dataset.uxa;delete b.dataset.uxo;delete b.dataset.uxb;delete b.dataset.uxt;
};
const nameButtons=()=>{
  const bs=[...document.querySelectorAll('#main button,#main a[href]')].filter(b=>b.getClientRects().length);
  const groups={};
  bs.forEach(b=>{
    if(b.dataset.uxa&&b.dataset.uxt!==b.textContent)restore(b);
    const n=clean(b.dataset.uxb||b.getAttribute('aria-label')||b.textContent).replace(/\s*[→←]\s*$/,'');
    if(!n)return;
    (groups[n]=groups[n]||[]).push(b);
  });
  Object.entries(groups).forEach(([n,a])=>{
    if(a.length<2){a.forEach(restore);return}
    a.forEach(b=>{
      const off=b.closest('.Offer,article');
      let ctx='';
      if(off){const h=off.querySelector('h2,h3');ctx=h?clean(h.textContent):''}
      if(!ctx){const o=ordinal(b);if(o.c)ctx=String(o.i)}
      if(!ctx){const c=b.closest('.card,.Card,section');const h=c&&c.querySelector('h2,h3');ctx=h?clean(h.textContent):''}
      if(!ctx)return;
      if(!b.dataset.uxa){b.dataset.uxo=b.getAttribute('aria-label')||'';b.dataset.uxa='1'}
      b.dataset.uxb=n;b.dataset.uxt=b.textContent;
      b.setAttribute('aria-label',`${n}${/^\d+$/.test(ctx)?' '+ctx:' : '+ctx}`);
    });
  });
};

/* ---------- Observation du DOM ---------- */
let queued=false,targets=new Set();
const run=()=>{
  queued=false;
  targets.forEach(t=>{try{fixText(t)}catch(e){}});targets.clear();
  try{nameFields();nameButtons()}catch(e){}
};
const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(run)}};
const start=()=>{
  new MutationObserver(ms=>{
    ms.forEach(m=>{if(m.type=='characterData')targets.add(m.target);else if(m.target.nodeType==1)targets.add(m.target)});
    schedule();
  }).observe(document.body,{childList:true,subtree:true,characterData:true});
  targets.add(document.body);schedule();
};
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);

window.UX={pl,toast,confirm:confirmDlg,hide};
})();
