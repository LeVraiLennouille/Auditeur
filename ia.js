/* ---- Tout automatiser : analyse locale + IA Gemini ----
   1. L'analyse locale (seoauto.js) lit la page : SEO, accessibilité, RGPD, charte, mots-clés.
   2. Gemini rédige le qualitatif : persona, empathie, parcours, user flow, concurrents, SWOT, PESTEL, Porter,
      comparatifs, grilles et constats SEO/contenu/UX, Nielsen, marque, sitemap, questionnaire, introduction du rapport.
   3. La priorisation (impact et effort) est ensuite remplie par les règles de prioassist.js.
   Par défaut seuls les champs vides sont remplis. Clé et modèle restent dans localStorage (jamais dans l'audit exporté).
   Non automatisables : SUS (vraies réponses), devis (ton taux journalier), évolution (deux versions de l'audit). */
(()=>{
const SK='lennaudits.gemini',DEFP={key:'',model:'gemini-2.5-flash',over:0};
const P=()=>{try{return{...DEFP,...JSON.parse(localStorage.getItem(SK)||'{}')}}catch(e){return{...DEFP}}};
const PW=o=>{try{localStorage.setItem(SK,JSON.stringify(o))}catch(e){}};
let ST={busy:0,log:[],err:''},OV=0;
const A=Array.isArray,str=v=>String(v==null?'':v).trim(),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const lines=v=>(A(v)?v:str(v).split('\n')).map(x=>str(x).replace(/^[-•*]\s*/,'')).filter(Boolean).join('\n');
const num=(v,a,b)=>{if(v==null||v==='')return null;v=Math.round(+v);return isNaN(v)?null:Math.max(a,Math.min(b,v))};
const put=(o,k,v)=>{v=str(v);if(v&&(OV||!str(o[k])))o[k]=v};
const obj=k=>{if(!S[k]||typeof S[k]!='object'||A(S[k]))S[k]={};return S[k]};
const tap=(a,v)=>{const b=document.createElement('button');b.dataset[a]=v;b.hidden=true;document.body.appendChild(b);b.click();b.remove()};
const clean=t=>String(t||'').replace(/\s+/g,' ').trim();

/* ---------- journal ---------- */
const out=()=>(ST.err?`<p class="AudErr" role="alert">${esc(ST.err)}</p>`:'')+(ST.log.length?`<ul class="SaLog" role="status">${ST.log.map(l=>`<li class="${l.st}"><b aria-hidden="true">${l.st=='run'?'…':l.st=='ok'?'✓':'✕'}</b><span>${esc(l.n)}${l.m?' — '+esc(l.m):''}</span></li>`).join('')}</ul>`:'');
const paint=()=>{const o=document.getElementById('iaOut');if(o)o.innerHTML=out()};
async function step(n,fn){const l={n,st:'run',m:''};ST.log.push(l);paint();try{l.m=(await fn())||'';l.st='ok';paint();return true}catch(e){l.st='ko';l.m=(e&&e.message)||'échec';paint();return false}}

/* ---------- lecture de la page ---------- */
async function pageCtx(url,short){
  const html=await SEOA.getHTML(url,SEOA.proxy()),d=new DOMParser().parseFromString(html,'text/html'),m=d.querySelector('meta[name=description]');
  const heads=[...d.querySelectorAll('h1,h2,h3')].slice(0,short?12:40).map(h=>h.tagName+' : '+clean(h.textContent)).filter(x=>x.length>6);
  const nav=short?[]:[...d.querySelectorAll('nav a[href],header a[href],footer a[href]')].slice(0,90).map(a=>{try{return clean(a.textContent).slice(0,50)+' → '+new URL(a.getAttribute('href'),url).pathname}catch(e){return''}}).filter(x=>x&&!x.startsWith(' →'));
  const b=d.body?d.body.cloneNode(true):null;if(b)b.querySelectorAll('script,style,noscript,svg,template,nav,footer').forEach(e=>e.remove());
  return{url,title:clean(d.title),desc:m?clean(m.getAttribute('content')):'',heads,nav:[...new Set(nav)],text:b?clean(b.textContent).slice(0,short?1500:7000):''};
}

/* ---------- appel Gemini ---------- */
const SYS='Tu es un consultant senior en audit UX, SEO et contenu. Tu réponds en français, uniquement par un objet JSON valide respectant la forme demandée. Règles : (1) tes constats factuels sur le site reposent uniquement sur les données fournies ; (2) ce qui ne peut pas s’observer dans ces données (rendu visuel, comportements réels), tu le formules comme une hypothèse prudente ou tu l’omets ; (3) n’invente ni chiffre, ni citation, ni URL ; (4) reste concret, concis, sans jargon inutile.';
async function gem(prompt){
  const p=P(),c=new AbortController(),t=setTimeout(()=>c.abort(),150000);
  try{
    const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(p.model)+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':p.key},signal:c.signal,
      body:JSON.stringify({systemInstruction:{parts:[{text:SYS}]},contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',temperature:.4}})});
    const j=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error((j.error&&j.error.message)||'erreur '+r.status);
    const tx=((((j.candidates||[])[0]||{}).content||{}).parts||[]).map(x=>x.text||'').join('').replace(/^\s*```(?:json)?|```\s*$/g,'').trim();
    try{return JSON.parse(tx)}catch(e){throw new Error('réponse JSON illisible, relance l’automatisation')}
  }catch(e){throw new Error(e.name=='AbortError'?'délai dépassé':e.message)}finally{clearTimeout(t)}
}
const ctxTxt=(x)=>`URL : ${x.url}\nTitle : ${x.title}\nMeta : ${x.desc}\nTitres :\n${x.heads.join('\n')}${x.nav&&x.nav.length?'\nLiens de navigation :\n'+x.nav.join('\n'):''}\nTexte :\n${x.text}`;

/* ---------- application des réponses (champs vides seulement, sauf option « remplacer ») ---------- */
function applyUsers(r){
  const p=obj('p'),q=r.persona||{};
  ['nom','age','job','bio','pers'].forEach(k=>put(p,k,q[k]));
  (q.curseurs||[]).slice(0,7).forEach((v,i)=>{const n=num(v,0,100);if(n!=null&&(OV||p['s'+i]===undefined))p['s'+i]=n});
  ['int','aime','deteste','soc','obj','inf','ach','bes','mot','fru'].forEach(k=>{const it=((q.profil||{})[k]||[]).filter(z=>z&&str(z.t)).slice(0,4);
    if(it.length&&(OV||!(S.a[k]||[]).some(z=>str(z.t)||str(z.x))))S.a[k]=it.map(z=>({t:str(z.t),x:str(z.x)}))});
  const e=obj('em'),r2=r.empathie||{};['pense','ressent','dit','fait','frus','bes'].forEach(k=>put(e,k,lines(r2[k])));
  const st=(r.parcours||[]).filter(z=>z&&str(z.t)).slice(0,8),uj=obj('uj');
  if(st.length&&(OV||!(A(uj.st)?uj.st:[]).some(z=>z&&['t','a','p','f','o'].some(k=>str(z[k])))))uj.st=st.map(z=>({t:str(z.t),a:lines(z.a),p:lines(z.p),e:String(num(z.e,1,5)||3),f:lines(z.f),o:lines(z.o)}));
  const fl=(r.flow||[]).filter(z=>z&&str(z.t)).slice(0,24),uf=obj('uf');
  if(fl.length&&(OV||!(A(uf.n)?uf.n:[]).some(z=>z&&str(z.t))))uf.n=fl.map(z=>{const k=['start','step','dec','end'].includes(z.k)?z.k:'step',o={t:str(z.t),k};
    if(k=='dec'&&str(z.alt)){o.alt=str(z.alt);o.ret=z.ret!=null&&z.ret!==''&&!isNaN(+z.ret)?String(+z.ret):''}return o});
}
function applyMarket(r){
  if(!S.conc.some(x=>str(x.n))&&A(r.concurrents)&&r.concurrents.length)S.conc=r.concurrents.filter(x=>x&&str(x.n)).slice(0,3).map(x=>({id:uid(),n:str(x.n),u:/^https?:\/\/\S+$/i.test(str(x.u))?str(x.u):''}));
  const ids=['me',...S.conc.map(x=>x.id)];
  [['cx',r.cx],['cmp',r.cmp]].forEach(([k,rows])=>(rows||[]).forEach((row,i)=>{const t=S[k][i];if(!t)return;t.v=t.v||{};ids.forEach((id,j)=>{const v=str(row&&A(row.v)?row.v[j]:'');if(v&&(OV||!str(t.v[id])))t.v[id]=v})}));
  const sw=obj('sw'),pe=obj('pe');
  ['s','w','o','t'].forEach(k=>put(sw,k,lines((r.swot||{})[k])));
  ['po','ec','so','te','en','le','op','me'].forEach(k=>put(pe,k,lines((r.pestel||{})[k])));
  const pt=obj('pt');['ne','fo','rv','cl','su'].forEach(k=>{const f=(r.porter||{})[k];if(!f)return;pt[k]=pt[k]||{};const s=num(f.s,1,3);if(s&&(OV||!pt[k].s))pt[k].s=String(s);put(pt[k],'x',f.x)});
}
const norm=t=>str(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function applyAudit(r,url){
  const g=r.grilles||{};
  ['seo','co','ux'].forEach(k=>{(g[k]||[]).forEach(z=>{const row=(S.au[k]||[])[num(z&&z.i,0,999)];if(!row||row.h)return;const s=num(z.s,0,3);
      if(s!=null&&(OV||row.s===''||row.s==null)){row.s=s;if(str(z.n))row.n=str(z.n)}});
    const it=((r.constats||{})[k]||[]).filter(z=>z&&str(z.t)&&str(z.x)).slice(0,6),cur=S.nt[k]||[],have=new Set(cur.map(z=>norm(z.t))),nw=it.filter(z=>!have.has(norm(z.t)));
    if(nw.length)S.nt[k]=[...cur.filter(z=>str(z.t)||str(z.x)),...nw.map(z=>({t:str(z.t),x:str(z.x)}))]});
  if(window.NL){NL.fix();(r.nielsen||[]).slice(0,10).forEach((z,i)=>{const it=S.nl.items[i];if(!it||!z)return;const s=num(z.s,0,4);if(s!=null&&(OV||(it.s===''&&!str(it.n)))){it.s=s;it.n=lines(z.n)}})}
  const bp=obj('bp');(r.marque||[]).slice(0,6).forEach((v,i)=>{const n=num(v,0,5);if(n!=null&&(OV||bp['s'+i]===undefined||bp['s'+i]===''))bp['s'+i]=n});
  const sm=(r.sitemap||[]).filter(z=>z&&str(z.t)).slice(0,60);
  if(sm.length&&(OV||(S.map.length<=1&&(!S.map[0]||['','Accueil'].includes(str(S.map[0].t))))))S.map=sm.map(z=>({t:str(z.t),d:num(z.d,0,4)||0}));
  const qs=(r.questionnaire||[]).filter(z=>z&&str(z.t)).slice(0,12);
  if(qs.length&&(OV||!S.q.length))S.q=qs.map(z=>({t:str(z.t),y:['text','one','multi','scale','yn'].includes(z.y)?z.y:'text',o:lines(z.o)}));
  const kw=obj('kw'),ks=(r.mots_cles||[]).filter(z=>z&&str(z.k));
  if(ks.length&&(OV||!(A(kw.items)?kw.items:[]).some(z=>str(z.k))))kw.items=ks.slice(0,6).map(z=>{let u=url;try{u=new URL(str(z.u)||'/',url).href}catch(e){}return{u,k:str(z.k)}});
  put(obj('rp'),'intro',r.introduction);
}

/* ---------- prompts ---------- */
const crit=k=>(S.au[k]||[]).map((x,i)=>x.h||!(OV||x.s==='')?null:i+' : '+x.t).filter(Boolean).join('\n');
const base=(site,ctx,cc)=>`SITE AUDITÉ : ${site}\nTYPE D’AUDIT : ${(TPL[S.tpl]||{}).n||'Généraliste'}\n\nPAGE LUE :\n${ctxTxt(ctx)}${cc.length?'\n\nCONCURRENTS LUS :\n'+cc.map(c=>c.n+'\n'+ctxTxt(c)).join('\n---\n'):''}`;
const pUsers=b=>`${b}\n\nRédige l’analyse utilisateur. JSON attendu :\n{"persona":{"nom":"","age":"","job":"","bio":"3 à 5 phrases","pers":"valeurs et façon de décider","curseurs":[7 entiers 0-100 dans l’ordre Introverti→Extraverti, Analytique→Créatif, Occupé→Libre, Désordonné→Organisé, Indépendant→Collaboratif, Passif→Actif, Sûr→Risqué],"profil":{"int":[{"t":"titre court","x":"description"}],"aime":[],"deteste":[],"soc":[],"obj":[],"inf":[],"ach":[],"bes":[],"mot":[],"fru":[]}},\n"empathie":{"pense":["…"],"ressent":["…"],"dit":["…"],"fait":["…"],"frus":["…"],"bes":["…"]},\n"parcours":[{"t":"étape","a":["actions"],"p":["pensées"],"e":1 à 5 (émotion),"f":["frictions"],"o":["opportunités"]}] (5 à 7 étapes),\n"flow":[{"t":"intitulé","k":"start|step|dec|end","alt":"page alternative si décision","ret":"index 0 d’une étape précédente ou vide"}] (7 à 12 étapes, un seul start, au moins un end)}\nPersona crédible pour la cible réelle du site ; 3 éléments par catégorie de profil ; 3 à 4 éléments par zone de la carte d’empathie.`;
const pMarket=b=>`${b}\n\nRédige l’analyse de marché. Les cellules des concurrents ne reposent que sur les pages lues ; sans donnée fiable, laisse "".\nLignes du tableau « concurrents » (cx), dans cet ordre : ${JSON.stringify(S.cx.map(x=>x.c))}\nLignes du tableau « comparatif » (cmp), dans cet ordre : ${JSON.stringify(S.cmp.map(x=>x.c))}\nColonnes de valeurs, dans cet ordre : ${JSON.stringify(['Site audité',...S.conc.map((x,i)=>x.n||'Concurrent '+(i+1))])}\nJSON attendu :\n{"concurrents":[{"n":"","u":"https://…"}] (seulement si aucun concurrent n’est donné : 3 acteurs réels que tu connais avec certitude, sinon []),\n"cx":[{"c":"critère","v":["valeur par colonne"]}],"cmp":[{"c":"indicateur","v":["valeur par colonne"]}],\n"swot":{"s":["…"],"w":["…"],"o":["…"],"t":["…"]},\n"pestel":{"po":["…"],"ec":["…"],"so":["…"],"te":["…"],"en":["…"],"le":["…"],"op":["…"],"me":["…"]},\n"porter":{"ne":{"s":1 faible|2 modérée|3 forte,"x":"analyse"},"fo":{},"rv":{},"cl":{},"su":{}}}\n3 à 4 éléments par liste.`;
const pAudit=(b,sa)=>`${b}\n\nMESURES LOCALES DE LA PAGE : ${JSON.stringify(sa||{}).slice(0,2500)}\n\nRédige l’audit. Critères à noter par grille (index : intitulé) — note de 0 (absent) à 3 (excellent) uniquement si les données permettent de juger, sinon omets-le :\nSEO :\n${crit('seo')||'(aucun)'}\nCONTENU :\n${crit('co')||'(aucun)'}\nUX :\n${crit('ux')||'(aucun)'}\nJSON attendu :\n{"grilles":{"seo":[{"i":0,"s":0-3,"n":"justification courte"}],"co":[],"ux":[]},\n"constats":{"seo":[{"t":"titre court","x":"Observation : …\\nRisque : …\\nRecommandation : …"}],"co":[],"ux":[]} (3 à 5 par grille),\n"nielsen":[10 objets {"s":0-4,"n":"observation"} dans l’ordre des 10 heuristiques, "s":null si indéterminable],\n"marque":[6 entiers 0-5 : 0-2 penche à gauche, 3-5 à droite, pour Chaleureux/Rationnel, Audacieux/Sûr, Créatif/Structuré, Décontracté/Sérieux, Moderne/Traditionnel, Populaire/Exclusif],\n"sitemap":[{"t":"page","d":niveau 0 à 3}] (arborescence déduite des liens de navigation, dans l’ordre de lecture),\n"questionnaire":[{"t":"question","y":"text|one|multi|scale|yn","o":["options"]}] (8 questions de recherche utilisateur),\n"mots_cles":[{"u":"/chemin","k":"mot-clé visé"}] (3 à 5 pages clés),\n"introduction":"paragraphe d’introduction du rapport client, 3 phrases"}`;

/* ---------- orchestration ---------- */
async function run(){
  if(ST.busy)return;const p=P();OV=p.over?1:0;ST={busy:1,log:[],err:''};
  let url=str(S.site.u);if(url&&!/^https?:\/\//i.test(url))url='https://'+url;
  if(!/^https?:\/\/\S+\.\S+/i.test(url)){ST.busy=0;ST.err='Renseigne d’abord l’URL du site audité.';return paint()}
  if(!p.key){ST.busy=0;ST.err='Colle ta clé API Gemini (Google AI Studio) pour lancer l’automatisation.';return paint()}
  S.site.u=url;if(!str(S.site.n))try{S.site.n=new URL(url).hostname.replace(/^www\./,'')}catch(e){}
  let ctx=null;
  if(!await step('Lecture de la page',async()=>{ctx=await pageCtx(url);return Math.round(ctx.text.length/100)/10+' k car. de texte, '+ctx.heads.length+' titres'})){ST.busy=0;ST.err='Sans la page, l’IA devrait inventer : colle son code source dans Audit SEO > « Page non accessible ? », puis relance.';return paint()}
  await step('Analyse locale (SEO, accessibilité, RGPD)',async()=>{S.sa=S.sa||{};S.sa.url='';tap('sa','run');for(let i=0;i<120;i++){await sleep(1000);if(S.sa.url){await sleep(1500);return'terminée'}}throw new Error('trop longue, passe à la suite')});
  await step('Extraction de la charte graphique',async()=>{tap('cha','run');await sleep(300);return'lancée'});
  const cc=[];
  await Promise.all(S.conc.filter(x=>/^https?:\/\//i.test(str(x.u))).slice(0,4).map(async x=>{try{cc.push({n:str(x.n)||x.u,...await pageCtx(str(x.u),1)})}catch(e){}}));
  if(S.conc.some(x=>str(x.u)))ST.log.push({n:'Lecture des concurrents',st:cc.length?'ok':'ko',m:cc.length+' page(s) lue(s) sur '+S.conc.filter(x=>str(x.u)).length});
  const b=base(str(S.site.n),ctx,cc);
  await step('IA : persona, carte d’empathie, parcours, user flow',async()=>{applyUsers(await gem(pUsers(b)));return'rédigés'});
  await step('IA : concurrence, SWOT, PESTEL, Porter, comparatifs',async()=>{applyMarket(await gem(pMarket(b)));return'rédigés'});
  await step('IA : audits SEO/contenu/UX, Nielsen, marque, sitemap, questionnaire',async()=>{applyAudit(await gem(pAudit(b,S.sa&&S.sa.page)),url);return'rédigés'});
  await step('Priorisation (impact et effort)',async()=>{tap('paa','imp');tap('paa','fill');return S.pr.length+' action(s)'});
  await step('Mots-clés cibles par page',async()=>{tap('kwa','run');await sleep(300);return'lancée'});
  ST.log.push({n:'Non automatisables : SUS (réponses réelles), devis (ton taux journalier), évolution (deux versions)',st:'ok',m:''});
  ST.busy=0;ST.err='';save();show(cur,1);
}

/* ---------- régénération d'une partie (utilisée par l'assistant) ---------- */
async function part(n){
  const p=P();if(!p.key)throw new Error('clé API Gemini manquante');
  let url=str(S.site.u);if(url&&!/^https?:\/\//i.test(url))url='https://'+url;
  if(!url)throw new Error('URL du site non renseignée');
  const ctx=await pageCtx(url),cc=[];
  await Promise.all(S.conc.filter(x=>/^https?:\/\//i.test(str(x.u))).slice(0,4).map(async x=>{try{cc.push({n:str(x.n)||x.u,...await pageCtx(str(x.u),1)})}catch(e){}}));
  const b=base(str(S.site.n),ctx,cc);OV=1;
  try{if(n=='users')applyUsers(await gem(pUsers(b)));else if(n=='market')applyMarket(await gem(pMarket(b)));else if(n=='audit')applyAudit(await gem(pAudit(b,S.sa&&S.sa.page)),url);else throw new Error('partie inconnue')}finally{OV=0}
  save();show(cur,1);
}

/* ---------- carte du tableau de bord ---------- */
const card=()=>{const p=P();return `<div class="card SaCard IaCard"><h3>Tout automatiser (IA Gemini)</h3><p class="Hint">Renseigne l’URL : l’analyse locale remplit le SEO, l’accessibilité, le RGPD et la charte, puis Gemini rédige persona, carte d’empathie, parcours, user flow, concurrents, SWOT, PESTEL, Porter, comparatifs, grilles et constats, Nielsen, marque, sitemap, questionnaire et introduction du rapport. La priorisation est ensuite remplie. Seuls les champs vides sont remplis. Le texte de la page et des concurrents est envoyé à Google : relis ce que l’IA a écrit avant de livrer l’audit.</p>
<div class="SaRow">${L('Nom du site',I('site.n','Nom du site'))}${L('URL du site audité',I('site.u','https://'))}</div>
<div class="SaRow"><label class="f"><span>Clé API Gemini</span><input type="password" data-ia="key" value="${esc(p.key)}" autocomplete="off" spellcheck="false" placeholder="AIza…"></label><label class="f"><span>Modèle</span><input data-ia="model" value="${esc(p.model)}" spellcheck="false" autocomplete="off"></label></div>
<div class="SaSrc"><label class="ck"><input type="checkbox" data-ia="over"${p.over?' checked':''}><span>Remplacer aussi le contenu déjà saisi<small>Sinon, seuls les champs vides sont remplis</small></span></label></div>
<div class="Acts"><button class="BtnSolid" data-ia="run"${ST.busy?' disabled':''}>Tout automatiser</button></div><div id="iaOut">${out()}</div>
<p class="Hint">La clé reste dans ce navigateur : elle n’est jamais enregistrée dans l’audit ni dans le .json exporté. Tu peux la créer gratuitement dans Google AI Studio.</p></div>`};
const d0=R.dash;R.dash=()=>{const h=d0(),i=h.indexOf('</div>')+6;return h.slice(0,i)+card()+h.slice(i)};
document.addEventListener('click',e=>{const b=e.target.closest('button[data-ia=run]');if(b)run()});
document.addEventListener('input',e=>{const t=e.target,a=t.dataset&&t.dataset.ia;if(a=='key'||a=='model'){const p=P();p[a]=t.value.trim();if(a=='model'&&!p.model)p.model=DEFP.model;PW(p)}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.ia=='over'){const p=P();p.over=t.checked?1:0;PW(p)}});
if(CID=='dash')show('dash',1);
window.IA={run,part,state:()=>ST,key:()=>P().key,model:()=>P().model,applyUsers,applyMarket,applyAudit};
})();
