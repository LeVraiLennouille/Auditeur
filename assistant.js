/* ---- Assistant IA : un chat qui exécute les actions de l'appli (Gemini, appels de fonctions) ----
   Utilise la clé et le modèle saisis dans le tableau de bord (ia.js). Rien n'est envoyé ailleurs qu'à Google. */
(()=>{
const SECS={dash:'Tableau de bord',persona:'Persona',em:'Carte d’empathie',uj:'Parcours utilisateur',uf:'User flow',conc:'Concurrents',swot:'SWOT',pestel:'PESTEL',porter:'5 forces de Porter',cmp:'Tableau comparatif',seo:'Audit SEO',co:'Audit Contenu',ux:'Audit UX',bp:'Personnalité de marque',nl:'Nielsen',sus:'Score SUS',ra:'RGAA',rg:'RGPD',kw:'Mots-clés',ch:'Palette et typographies',prio:'Priorisation',dv:'Devis',ev:'Évolution',rp:'Rapport client',map:'Sitemap',q:'Questionnaire'};
const SYS=`Tu es l’assistant intégré à un outil d’audit UX/SEO. Tu exécutes les demandes de l’utilisateur en appelant les fonctions fournies, puis tu confirmes en une ou deux phrases, en français, sans jargon.
Sections (id : nom) : ${Object.entries(SECS).map(([k,v])=>k+' : '+v).join(' ; ')}.
Modèle de données (chemins pour lire/ecrire/ajouter, séparés par des points, indices de tableau en nombres) : site.n, site.u ; p.nom/age/job/bio/pers, a.int|aime|deteste|soc|obj|inf|ach|bes|mot|fru[] {t,x} (profil détaillé du persona), p.s0…s6 (0-100) ; em.pense/ressent/dit/fait/frus/bes (une idée par ligne) ; sw.s/w/o/t ; pe.po/ec/so/te/en/le/op/me ; pt.ne|fo|rv|cl|su .s (1-3) et .x ; conc[] {n,u} ; cx[] et cmp[] {c,v:{me,<id concurrent>}} ; au.seo|co|ux[i] {s 0-3, n} ; nt.seo|co|ux[] {t,x} (constats) ; nl.items[i] {s 0-4, n} ; bp.s0…s5 ; map[] {t,d} ; q[] {t,y,o} ; pr[] (actions priorisées) ; kw.items[] {u,k} ; rp.intro.
Règles : appelle lire avant de modifier un tableau ou quand tu n’es pas sûr d’un chemin ; une demande vague (« améliore le SWOT ») se traite en lisant puis en réécrivant ; demande confirmation avant de supprimer ou de tout régénérer sur un audit déjà rempli ; n’ajoute jamais de marqueur comme « [IA] » dans les contenus que tu écris ; réponds aux questions sur l’audit à partir de lire, sans inventer.`;
const T=[
 {name:'ouvrir_section',description:'Affiche une section de l’outil.',parameters:{type:'OBJECT',properties:{id:{type:'STRING',enum:Object.keys(SECS)}},required:['id']}},
 {name:'lire',description:'Lit une valeur de l’audit. Sans chemin : liste les clés principales.',parameters:{type:'OBJECT',properties:{chemin:{type:'STRING'}}}},
 {name:'ecrire',description:'Écrit une valeur à un chemin (texte, ou JSON pour un objet/tableau).',parameters:{type:'OBJECT',properties:{chemin:{type:'STRING'},valeur:{type:'STRING'}},required:['chemin','valeur']}},
 {name:'ajouter',description:'Ajoute un élément (JSON) à la fin d’un tableau.',parameters:{type:'OBJECT',properties:{chemin:{type:'STRING'},element:{type:'STRING'}},required:['chemin','element']}},
 {name:'supprimer',description:'Supprime l’élément d’indice donné d’un tableau.',parameters:{type:'OBJECT',properties:{chemin:{type:'STRING'},indice:{type:'INTEGER'}},required:['chemin','indice']}},
 {name:'lancer',description:'Lance une analyse automatique : analyse_seo (SEO, RGAA, RGPD de la page), charte, mots_cles, priorisation (importe les constats et estime impact/effort).',parameters:{type:'OBJECT',properties:{action:{type:'STRING',enum:['analyse_seo','charte','mots_cles','priorisation']}},required:['action']}},
 {name:'regenerer',description:'Régénère une partie avec Gemini à partir de la page du site : users (persona, empathie, parcours, flow), market (concurrents, SWOT, PESTEL, Porter, comparatifs), audit (grilles, constats, Nielsen, marque, sitemap, questionnaire). Remplace le contenu existant de ces parties.',parameters:{type:'OBJECT',properties:{partie:{type:'STRING',enum:['users','market','audit']}},required:['partie']}},
 {name:'tout_automatiser',description:'Lance l’automatisation complète de l’audit (champs vides uniquement, ou tout si l’option « remplacer » est cochée).',parameters:{type:'OBJECT',properties:{}}}
];
const ok=p=>/^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)*$/.test(p||'')&&!/(^|\.)(__proto__|constructor|prototype)(\.|$)/.test(p);
const json=v=>{v=String(v);if(/^\s*[\[{]/.test(v))try{return JSON.parse(v)}catch(e){}return v};
const tap=(a,v)=>{const b=document.createElement('button');b.dataset[a]=v;b.hidden=true;document.body.appendChild(b);b.click();b.remove()};
let H=[],busy=0,dirty=0;
const KEY='lennaudits.gemini';
const cfg=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return{}}};

async function exec(n,a){
  a=a||{};
  try{
    if(n=='ouvrir_section'){if(!SECS[a.id])return{erreur:'section inconnue'};show(a.id);dirty=0;return{ok:true}}
    if(n=='lire'){if(!a.chemin)return{cles:Object.fromEntries(Object.keys(S).map(k=>{const v=S[k];return[k,Array.isArray(v)?'tableau de '+v.length:typeof v=='object'&&v?'objet : '+Object.keys(v).slice(0,12).join(', '):typeof v]}))};
      if(!ok(a.chemin))return{erreur:'chemin invalide'};const v=get(a.chemin),s=JSON.stringify(v===undefined?null:v);return{valeur:s.length>7000?s.slice(0,7000)+'…(tronqué)':v}}
    if(n=='ecrire'){if(!ok(a.chemin))return{erreur:'chemin invalide'};set(a.chemin,json(a.valeur));dirty=1;return{ok:true}}
    if(n=='ajouter'){if(!ok(a.chemin))return{erreur:'chemin invalide'};let l=get(a.chemin);if(l===undefined){set(a.chemin,[]);l=get(a.chemin)}if(!Array.isArray(l))return{erreur:'ce n’est pas un tableau'};
      const e=json(a.element);if(e&&typeof e=='object'&&!Array.isArray(e)&&['conc'].includes(a.chemin)&&!e.id)e.id=uid();l.push(e);dirty=1;return{ok:true,taille:l.length}}
    if(n=='supprimer'){if(!ok(a.chemin))return{erreur:'chemin invalide'};const l=get(a.chemin);if(!Array.isArray(l)||!(a.indice>=0&&a.indice<l.length))return{erreur:'indice invalide'};l.splice(a.indice,1);dirty=1;return{ok:true,taille:l.length}}
    if(n=='lancer'){
      if(a.action=='analyse_seo'){if(!S.site.u)return{erreur:'URL du site non renseignée'};S.sa=S.sa||{};S.sa.url='';tap('sa','run');for(let i=0;i<120;i++){await new Promise(r=>setTimeout(r,1000));if(S.sa.url){await new Promise(r=>setTimeout(r,1500));return{ok:true}}}return{erreur:'analyse trop longue ou page illisible'}}
      if(a.action=='charte'){tap('cha','run');return{ok:true,note:'extraction lancée'}}
      if(a.action=='mots_cles'){tap('kwa','run');return{ok:true,note:'lancé'}}
      if(a.action=='priorisation'){tap('paa','imp');tap('paa','fill');return{ok:true,actions:(S.pr||[]).length}}
      return{erreur:'action inconnue'}}
    if(n=='regenerer'){await IA.part(a.partie);dirty=0;return{ok:true}}
    if(n=='tout_automatiser'){await IA.run();const s=IA.state();dirty=0;return{ok:!s.err,erreur:s.err||undefined,etapes:s.log.map(l=>l.n+' : '+l.st+(l.m?' ('+l.m+')':''))}}
    return{erreur:'fonction inconnue'};
  }catch(e){return{erreur:(e&&e.message)||'échec'}}
}

async function call(){
  const c=cfg();
  const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(c.model||'gemini-2.5-flash')+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':c.key},
    body:JSON.stringify({systemInstruction:{parts:[{text:SYS}]},contents:H,tools:[{functionDeclarations:T}],generationConfig:{temperature:.3}})});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error((j.error&&j.error.message)||'erreur '+r.status);
  const m=((j.candidates||[])[0]||{}).content;if(!m||!m.parts)throw new Error('réponse vide du modèle');return m;
}

/* ---------- interface ---------- */
const $a=s=>document.querySelector(s);
const root=document.createElement('div');root.className='AsRoot';
root.innerHTML=`<button type="button" class="AsBtn" aria-expanded="false" aria-controls="asPanel">Assistant IA</button>
<section class="AsPanel" id="asPanel" role="dialog" aria-label="Assistant IA" hidden>
<header><strong>Assistant IA</strong><button type="button" class="AsX" aria-label="Fermer l’assistant">×</button></header>
<div class="AsMsgs" aria-live="polite"></div>
<div class="AsKey" hidden><label for="asKey">Clé API Gemini</label><input id="asKey" type="password" autocomplete="off" spellcheck="false" placeholder="AIza…"><button type="button" class="AsSave">Enregistrer</button></div>
<form class="AsForm"><label for="asIn" class="sr">Ta demande</label><textarea id="asIn" rows="2" placeholder="Ex. : remplis tout l’audit, réécris le SWOT, ouvre le rapport…"></textarea><button class="AsSend" type="submit">Envoyer</button></form></section>`;
document.body.appendChild(root);
const btn=$a('.AsBtn'),pan=$a('.AsPanel'),box=$a('.AsMsgs'),inp=$a('#asIn'),keyBox=$a('.AsKey');
const say=(t,c)=>{const d=document.createElement('p');d.className='AsM '+c;d.textContent=t;box.appendChild(d);box.scrollTop=box.scrollHeight;return d};
const toggle=o=>{pan.hidden=!o;btn.setAttribute('aria-expanded',o);if(o){const c=cfg();keyBox.hidden=!!c.key;if(!box.children.length)say('Bonjour ! Dis-moi ce que tu veux faire : remplir ou régénérer une partie, modifier un champ, lancer une analyse, ouvrir une section ou répondre à une question sur l’audit.','bot');inp.focus()}else btn.focus()};
btn.onclick=()=>toggle(pan.hidden);$a('.AsX').onclick=()=>toggle(0);
pan.addEventListener('keydown',e=>{if(e.key=='Escape')toggle(0)});
$a('.AsSave').onclick=()=>{const v=$a('#asKey').value.trim();if(!v)return;const c=cfg();c.key=v;c.model=c.model||'gemini-2.5-flash';try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}keyBox.hidden=true;say('Clé enregistrée dans ce navigateur.','bot')};
inp.addEventListener('keydown',e=>{if(e.key=='Enter'&&!e.shiftKey){e.preventDefault();$a('.AsForm').requestSubmit()}});
$a('.AsForm').addEventListener('submit',async e=>{
  e.preventDefault();const q=inp.value.trim();if(!q||busy)return;
  if(!cfg().key){keyBox.hidden=false;say('Renseigne d’abord ta clé API Gemini.','bot');return}
  inp.value='';busy=1;$a('.AsSend').disabled=true;say(q,'me');const keep=H.slice();H.push({role:'user',parts:[{text:q}]});
  const us=H.map((m,i)=>m.role=='user'&&m.parts[0]&&m.parts[0].text?i:-1).filter(i=>i>=0);if(us.length>6)H=H.slice(us[us.length-6]);
  const w=say('…','bot');
  try{
    for(let i=0;i<10;i++){
      const m=await call();H.push(m);
      const fc=m.parts.filter(p=>p.functionCall);
      const tx=m.parts.filter(p=>p.text).map(p=>p.text).join('').trim();
      if(!fc.length){w.textContent=tx||'C’est fait.';break}
      if(tx)w.textContent=tx;
      const res=[];
      for(const p of fc){w.textContent=(tx?tx+'\n':'')+'→ '+p.functionCall.name.replace(/_/g,' ')+'…';res.push({functionResponse:{name:p.functionCall.name,response:await exec(p.functionCall.name,p.functionCall.args)}})}
      H.push({role:'user',parts:res});
      if(i==9)w.textContent='Je m’arrête après 10 actions : redis-moi si tu veux continuer.';
    }
  }catch(err){w.textContent='Je n’ai pas pu terminer : '+((err&&err.message)||'échec')+'. Réessaie.';w.classList.add('err');H=keep}
  if(dirty){save();show(cur,1);dirty=0}
  busy=0;$a('.AsSend').disabled=false;box.scrollTop=box.scrollHeight;inp.focus();
});
})();
