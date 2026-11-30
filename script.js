const KEY='uxaudit.v1',$=s=>document.querySelector(s),uid=()=>Math.random().toString(36).slice(2,8);
const mk=l=>l.map(x=>{const[t,w]=[].concat(x);return{t,s:'',n:'',w:w||1}});const N=t=>({t,x:''});
/* ---- v1.2 : critères pondérés et modèles, preuves visuelles, suivi des actions ---- */
const wt=x=>{const w=+x.w;return w>=1&&w<=3?w:1},WL=[[1,'×1 · Normal'],[2,'×2 · Important'],[3,'×3 · Critique']],EVM=6;
const SRCN={seo:'SEO',co:'Contenu',ux:'UX',nl:'Nielsen',rg:'RGPD',ra:'RGAA'},SRCC={seo:'#0A4AB5',co:'#B45309',ux:'#0E8F8F',nl:'#7B5BD6',rg:'#C2410C',ra:'#0369A1'},STN={todo:'À faire',doing:'En cours',done:'Fait'};
const g1=a=>a.map(t=>[t,1]);
const TPL={
gen:{n:'Généraliste',d:'Les grilles par défaut de LennAudits : tous les critères pèsent autant.',au:{
seo:g1(['Vitesse et Core Web Vitals (LCP)','Architecture et URL','Navigation à facettes / budget de crawl','Balises title et meta descriptions','Structure des titres (un seul H1)','Sitemap.xml et robots.txt','Attributs alt des images','Maillage interne']),
co:g1(['Stratégie Top of Funnel (blog, magazine)','Pages destinations / pages money (titres, mots-clés)','Liens contenu → pages produits','Équilibre identité de marque / mot-clé','Proposition de valeur claire','Preuves sociales (avis, références)','Lisibilité du contenu','Cohérence du ton de marque']),
ux:g1(['Mobile first (boutons, menu)','Navigation claire et prévisible','Hiérarchie visuelle','Accessibilité (contrastes, clavier)','Retours système (états, erreurs)','Parcours de conversion fluide'])}},
ecom:{n:'E-commerce',d:'Boutique en ligne : fiches produit, catalogue, tunnel de commande.',au:{
seo:[['Vitesse et Core Web Vitals (LCP)',2],['Architecture des catégories et URL',2],['Navigation à facettes / budget de crawl',2],['Balises title et meta des fiches produit',2],['Données structurées (Product, Offer, avis)',2],['Contenus dupliqués et variantes (canonical)',2],['Structure des titres (un seul H1)',1],['Sitemap.xml et robots.txt',1],['Attributs alt des images produit',1]],
co:[['Fiches produit (descriptions uniques, visuels)',3],['Pages catégories (texte, mots-clés)',2],['Preuves sociales (avis, notes, contenus clients)',2],['Livraison, retours et garanties',2],['Stratégie Top of Funnel (blog, guides d’achat)',1],['Cohérence du ton de marque',1]],
ux:[['Mobile first (boutons, menu, zone du pouce)',3],['Tunnel de commande (étapes, champs, achat invité)',3],['Recherche interne et filtres',2],['Fiche produit : hiérarchie et appel à l’action',2],['Panier : frais visibles, modification simple',2],['Accessibilité (contrastes, clavier)',2],['Retours système (états, erreurs, stocks)',1],['Réassurance (paiement, livraison, SAV)',1]]}},
blog:{n:'Blog / média',d:'Site éditorial : régularité, qualité des articles, lisibilité, audience.',au:{
seo:[['Maillage interne entre articles',3],['Architecture : catégories, tags et URL',2],['Balises title et meta descriptions',2],['Structure des titres (un seul H1)',2],['Vitesse et Core Web Vitals (LCP)',1],['Données structurées (Article, auteur)',1],['Sitemap.xml et robots.txt',1],['Attributs alt des images',1]],
co:[['Ligne éditoriale et régularité de publication',3],['Qualité et profondeur des articles',3],['Mise à jour des contenus anciens',2],['Appels à l’action (newsletter, ressources)',2],['Auteur et crédibilité (expertise, sources)',2],['Liens contenu → offres et pages clés',1]],
ux:[['Lisibilité (typographie, longueur de ligne, contraste)',3],['Navigation et recherche dans les archives',2],['Mobile first',2],['Inscription à la newsletter : visibilité et friction',2],['Pop-ups et publicités : intrusivité',2],['Accessibilité (contrastes, clavier)',2],['Table des matières et repères de lecture',1]]}},
saas:{n:'SaaS / application',d:'Produit logiciel : proposition de valeur, essai, onboarding, tarifs.',au:{
seo:[['Pages produit, fonctionnalités et cas d’usage',3],['Vitesse et Core Web Vitals (LCP)',2],['Balises title et meta descriptions',2],['Pages comparatives et alternatives',2],['Maillage interne (blog → pages produit)',2],['Structure des titres (un seul H1)',1],['Sitemap.xml et robots.txt',1],['Données structurées (application, FAQ)',1]],
co:[['Proposition de valeur claire',3],['Page tarifs : lisibilité des offres',3],['Preuves sociales (logos, études de cas, avis)',2],['Appels à l’action (démo, essai gratuit)',2],['Documentation et centre d’aide',2],['Stratégie Top of Funnel (blog, ressources)',1]],
ux:[['Onboarding et première utilisation',3],['Inscription / essai gratuit : friction',3],['Navigation claire et prévisible',2],['Cohérence du design system',2],['Accessibilité (contrastes, clavier)',2],['Retours système (états, erreurs, chargements)',2],['Mobile first / responsive',1],['Hiérarchie visuelle',1]]}},
inst:{n:'Site institutionnel',d:'Organisation, association ou service public : clarté, accessibilité, démarches.',au:{
seo:[['Architecture et URL',2],['Balises title et meta descriptions',2],['Structure des titres (un seul H1)',2],['Référencement local (fiches, adresses)',2],['Vitesse et Core Web Vitals (LCP)',1],['Sitemap.xml et robots.txt',1],['Attributs alt des images',1],['Maillage interne',1]],
co:[['Clarté de la mission et des services',3],['Langage clair, sans jargon',3],['Actualités et contenus à jour',2],['Pages de contact et d’orientation',2],['Documents et ressources téléchargeables',1],['Transparence (équipe, gouvernance, mentions légales)',1]],
ux:[['Accessibilité (contrastes, clavier, lecteurs d’écran)',3],['Navigation et arborescence',3],['Démarches et formulaires',3],['Mobile first',2],['Recherche interne',2],['Hiérarchie visuelle',1],['Retours système (états, erreurs)',1]]}}
};
const TA=id=>{const a=TPL[id].au,o={};for(const k in a)o[k]=mk(a[k]);return o};
const fd=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?m[3]+'/'+m[2]+'/'+m[1]:''},TD=()=>{const n=new Date();return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0')};
const late=x=>!!(x&&x.d&&x.st!='done'&&x.d<TD());
const PRM=z=>`<small class="Meta"><span class="Src" style="--c:${SRCC[z.src]||'#6B7AA6'}">${SRCN[z.src]||'Manuelle'}</span><b class="Pst st-${z.st||'todo'}">${STN[z.st]||STN.todo}</b>${z.o?`<span>${esc(z.o)}</span>`:''}${z.d?`<span${late(z)?' class="Late"':''}>${late(z)?'En retard · ':'Échéance '}${fd(z.d)}</span>`:''}</small>`;
const SEL=(k,v,o,a)=>`<select data-k="${k}" aria-label="${esc(a)}">${o.map(([x,l])=>`<option value="${x}"${String(v??'')==String(x)?' selected':''}>${esc(l)}</option>`).join('')}</select>`;
const URLOK=u=>/^https?:\/\/[^\s]+$/i.test(String(u||'').trim());
let PF='all',EVT=null;
const fixX=()=>{if(!TPL[S.tpl])S.tpl='gen';if(!S.au||typeof S.au!='object'||Array.isArray(S.au))S.au={};['seo','co','ux'].forEach(k=>{S.au[k]=Array.isArray(S.au[k])?S.au[k].filter(x=>x&&typeof x=='object'):TA('gen')[k]});
Object.values(S.nt||{}).forEach(a=>Array.isArray(a)&&a.forEach(z=>{if(z&&typeof z=='object'&&z.ev!==undefined)z.ev=Array.isArray(z.ev)?z.ev.filter(e=>e&&typeof e=='object'&&(e.k=='img'?/^[A-Za-z0-9]{6,40}$/.test(e.id||''):e.k=='url')).slice(0,EVM):[]}));
S.pr=S.pr.filter(z=>z&&typeof z=='object');S.pr.forEach(z=>{if(!STN[z.st])z.st='todo';if(typeof z.o!='string')z.o='';if(!/^\d{4}-\d{2}-\d{2}$/.test(z.d||''))z.d='';if(z.src&&!SRCN[z.src])z.src=''})};
const DEF=()=>({p:{},a:{int:[N('')],aime:[N('')],deteste:[N('')],soc:[N('')],obj:[N('')],inf:[N('')],ach:[N('')],bes:[N('')],mot:[N('')],fru:[N('')]},site:{n:'',u:''},conc:[{id:uid(),n:'',u:''}],sw:{},pe:{},pt:{},
cx:['ADN','UX','Produits','Client ciblé','Engagement RSE'].map(c=>({c,v:{}})),
cmp:['Nombre d’offres / catalogue','Diversification des services','Atouts stratégiques','Risques / limites','Part de marché'].map(c=>({c,v:{}})),
au:TA('gen'),nt:{seo:[N('Vitesse et Core Web Vitals'),N('Architecture et URL'),N('Navigation à facettes')],co:[N('Stratégie Top of Funnel (inspiration)'),N('Pages destinations (Middle of Funnel)')],ux:[N('Mobile first')]},
map:[{t:'Accueil',d:0}],q:[],pr:[],cur:'dash',tpl:'gen',sa:{},bp:{},nl:{},rp:{},kw:{},ch:{},rg:{},ra:{},sus:{},dv:{}});
const PFX='uxaudit.a.',IDX='uxaudit.v2',lsGet=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
let IX=lsGet(IDX);
if(!IX||!Array.isArray(IX.list)||!IX.list.length){const old=lsGet(KEY),id=uid();IX={cur:id,list:[{id,name:'Audit 1',c:Date.now(),u:Date.now()}]};try{if(old)localStorage.setItem(PFX+id,JSON.stringify(old));localStorage.setItem(IDX,JSON.stringify(IX))}catch(e){}}
if(!IX.list.some(a=>a.id==IX.cur))IX.cur=IX.list[0].id;
const load=id=>{const d=lsGet(PFX+id);return Object.assign(DEF(),d&&typeof d=='object'&&!Array.isArray(d)?d:{})};
let S=load(IX.cur);
const hs=t=>{let h=0;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return h},sig=()=>{const{cur,...r}=S;return hs(JSON.stringify(r))};
const save=()=>{try{localStorage.setItem(PFX+IX.cur,JSON.stringify(S));const m=IX.list.find(a=>a.id==IX.cur),g=sig();if(m){if(m.h===undefined)m.h=g;else if(m.h!==g){m.h=g;m.u=Date.now()}}localStorage.setItem(IDX,JSON.stringify(IX));$('#st').textContent='Enregistré'}catch(e){$('#st').textContent='Stockage indisponible'}};
const get=k=>k.split('.').reduce((o,x)=>o==null?o:o[x],S);
const set=(k,v)=>{const a=k.split('.'),l=a.pop();a.reduce((o,x)=>o[x]??={},S)[l]=v};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const I=(k,ph='')=>`<input data-k="${k}" placeholder="${esc(ph)}" value="${esc(get(k))}">`;
const T=(k,ph='',r=3)=>`<textarea data-k="${k}" rows="${r}" placeholder="${esc(ph)}">${esc(get(k))}</textarea>`;
const L=(t,h)=>`<label class="f"><span>${t}</span>${h}</label>`;
const lab=id=>{const e=document.querySelector(`.rail-btn[data-s="${id}"] .lb`);return e?e.textContent:''};
const sec=(t,d,b)=>`<div class="PageHead"><h1 class="MainTitle">${lab(CID)||t}</h1></div>${b}`;
const add=(p,l)=>`<button class="BtnSolid sm" data-a="add:${p}">+ ${l}</button>`;
const score=k=>{const n=S.au[k].filter(x=>!x.h&&x.s!==''),sw=n.reduce((s,x)=>s+wt(x),0);return sw?Math.round(n.reduce((s,x)=>s+ +x.s*wt(x),0)/sw/3*100):0};
const AK=[['int','Intérêts','#CFE3FB','Ex. Voyageur perpétuel'],['aime','Aime','#D3E6FB','Ex. Les parcours simples et rapides'],['deteste','Déteste','#BBD5F8','Ex. Les formulaires trop longs'],['soc','Réseaux sociaux','#DCEAFD','Ex. Instagram'],['obj','Objectifs','#B9D4F7','Ex. Optimisation budget / expérience'],['inf','Influences','#E3EEFC','Ex. Le bouche-à-oreille'],['ach','Comportement d’achat','#B0CEF6','Ex. Réfléchi et comparatif'],['bes','Besoins','#C5DCF9','Ex. Besoin de réassurance'],['mot','Motivations','#D6E7FC','Ex. Immersion culturelle'],['fru','Frustrations','#A9C9F4','Ex. La gestion de l’imprévu']];
const fixS=()=>{if(S.cur=='about')S.cur='persona';if(Array.isArray(S.ex)&&S.ex.includes('about')){S.ex=S.ex.filter(k=>k!='about');if(!S.ex.includes('persona'))S.ex.push('persona')}AK.forEach(([k])=>{if(!Array.isArray(S.a[k]))S.a[k]=S.a[k]?[{t:'',x:S.a[k]}]:[N('')]});if(!Array.isArray(S.pr))S.pr=[];if(!S.bp||typeof S.bp!='object'||Array.isArray(S.bp))S.bp={};if(S.ex&&!S.exb){S.exb=1;if(!S.ex.includes('bp'))S.ex.push('bp')}if(!S.nl||typeof S.nl!='object'||Array.isArray(S.nl))S.nl={};NL.fix();if(!S.rp||typeof S.rp!='object'||Array.isArray(S.rp))S.rp={};if(S.ex&&!S.exr){S.exr=1;if(!S.ex.includes('syn'))S.ex.unshift('syn')}Object.values(window.PG||{}).forEach(v=>v.fix&&v.fix());if(S.ex&&!S.exs){S.exs=1;['kw','ch','rg','ra','sus','dv'].forEach(k=>{if(!S.ex.includes(k))S.ex.push(k)})}if(S.ex&&!S.exn){S.exn=1;['nl','ev'].forEach(k=>{if(!S.ex.includes(k))S.ex.push(k)})}if(S.ex&&!S.exp){S.exp=1;if(!S.ex.includes('prio'))S.ex.push('prio')}if(S.ex&&!S.ext){S.ext=1;['em','uj','uf','amx','ack'].forEach(k=>{if(!S.ex.includes(k))S.ex.push(k)})}fixX()};fixS();
const SL=[['Introverti','Extraverti'],['Analytique','Créatif'],['Occupé','Libre'],['Désordonné','Organisé'],['Indépendant','Collaboratif'],['Passif','Actif'],['Sûr','Risqué']];
const COLS=()=>[{id:'me',n:S.site.n||'Site audité'},...S.conc.map((x,i)=>({id:x.id,n:x.n||'Concurrent '+(i+1)}))];
const NC={seo:'#86e0a3',co:'#a6e8bd',ux:'#c6f0d2'};
const FP=[['ne','Menace des nouveaux entrants','Barrières à l’entrée, capital, notoriété, réglementation…','var(--Primary)'],['fo','Pouvoir de négociation des fournisseurs','Concentration, coût de changement, exclusivités…','var(--DarkPrimary)'],['rv','Rivalité entre concurrents','Nombre d’acteurs, croissance, différenciation, guerre des prix…','var(--G2)'],['cl','Pouvoir de négociation des clients','Sensibilité au prix, alternatives, coût de changement…','var(--G3)'],['su','Menace des produits de substitution','Solutions alternatives, rapport qualité/prix, évolution des usages…','var(--G4)']];
const Q=(p,k,t,c,r=5)=>`<label class="q" style="--c:${c}"><span>${t}</span>${T(p+'.'+k,'Une idée par ligne',r)}</label>`;
const QT=[['text','Texte libre'],['one','Choix unique'],['multi','Choix multiple'],['scale','Échelle 1–5'],['yn','Oui / Non']];
const SC=['—','Absent','Faible','Correct','Excellent'];
const NOTE=(p,i,ph,c,tg)=>`<div class="nt" data-ep="${p}:${i}" style="--n:${c}"><button class="x" data-a="del:${p}:${i}" aria-label="Supprimer la note">×</button>${I(`${p}.${i}.t`,ph)}${T(`${p}.${i}.x`,tg?'Observation : …\nRisque : …\nRecommandation : …':'Description…',3)}${tg?`<div class="tg">${['Observation','Point fort','Risque','Opportunité','Recommandation','À vérifier'].map(l=>`<button data-a="tag:${p}:${i}:${l}">${l}</button>`).join('')}</div>`:''}${tg?EV(p,i):''}</div>`;
const tbl=(k,l)=>{const cs=COLS();return `<div class="scr"><table class="tb"><thead><tr><th>Critère</th>${cs.map(c=>`<th>${esc(c.n)}</th>`).join('')}<th></th></tr></thead><tbody>${S[k].map((r,i)=>`<tr><td>${I(`${k}.${i}.c`,'Critère')}</td>${cs.map(c=>`<td${c.id=='me'?' class="me"':''}>${T(`${k}.${i}.v.${c.id}`,'',3)}</td>`).join('')}<td><button data-a="del:${k}:${i}" aria-label="Supprimer">×</button></td></tr>`).join('')}</tbody></table></div>`+add(k,l)};
const aud=(k,t,d)=>{const sc=score(k),wv=S.au[k].some(x=>!x.h&&wt(x)!=1),nh=S.au[k].filter(x=>x.h).length,last=S.au[k].length-1,tp=TPL[S.tpl]?S.tpl:'gen';
const rows=S.au[k].map((x,i)=>`<div class="row au${x.h?' off':''}">${I(`au.${k}.${i}.t`,'Critère')}${SEL(`au.${k}.${i}.s`,x.s,SC.map((l,v)=>[v?v-1:'',l]),'Note')}${SEL(`au.${k}.${i}.w`,wt(x),WL,'Poids du critère')}${I(`au.${k}.${i}.n`,'Notes')}<span class="RowAct"><button data-a="mv:au.${k}:${i}:-1" aria-label="Monter"${i?'':' disabled'}>↑</button><button data-a="mv:au.${k}:${i}:1" aria-label="Descendre"${i<last?'':' disabled'}>↓</button><button data-a="hid:au.${k}:${i}" aria-pressed="${!!x.h}" title="${x.h?'Réintégrer ce critère au score':'Exclure ce critère du score et du PDF'}">${x.h?'Afficher':'Masquer'}</button><button data-a="del:au.${k}:${i}" aria-label="Supprimer">×</button></span></div>`).join('');
return sec(t,d,`<div class="card TplCard"><h3>Modèle d’audit</h3><p class="Hint">Remplace les grilles SEO, contenu et UX par celles du modèle choisi. Les critères déjà notés ou commentés sont conservés.</p><div class="TplRow">${SEL('tpl',tp,Object.entries(TPL).map(([id,m])=>[id,m.n]),'Modèle d’audit')}<button class="BtnSolid sm" data-a="tpl:go">Appliquer le modèle</button></div><p class="Hint">${esc(TPL[tp].d)}</p></div><div class="card"><h3>Grille d’évaluation</h3><div class="sc"><span>Score ${wv?'pondéré ':''}<b>${sc} %</b></span><div class="bar"><i style="width:${sc}%"></i></div></div><p class="Hint">Le poids (×1 à ×3) donne plus d’importance à un critère dans le score.${nh?` ${nh} critère(s) masqué(s), ignoré(s) du score et du PDF.`:''}</p>${rows}${add('au.'+k,'Ajouter un critère')}</div><div class="card"><h3>Constats</h3><div class="nts">${S.nt[k].map((_,i)=>window.RSV?RSV(k,i,NOTE('nt.'+k,i,'Titre du constat',NC[k],1)):NOTE('nt.'+k,i,'Titre du constat',NC[k],1)).join('')}</div>${add('nt.'+k,'Ajouter un constat')}</div>`)};/* Radar : un axe par module d'audit noté (liste AUK). Pour ajouter un module : 1) sa clé dans AUK, 2) ses critères et constats dans DEF().au et DEF().nt,
   3) META / GRP / LBL, 4) une entrée dans R, 5) un libellé court ici dans RLAB (sinon LBL est utilisé). Le radar suit tout seul (3 axes ou plus). */
const AUK=['seo','co','ux'],RLAB={seo:'SEO',co:'Contenu',ux:'UX'},SCN=()=>AUK.map(k=>[k,RLAB[k]||LBL[k]||k]),rated=k=>(S.au[k]||[]).some(x=>!x.h&&x.s!=='');
const radar=()=>{const V=SCN().map(([k,l])=>({l,v:score(k),on:rated(k)})),n=V.length;if(n<3)return '';
const cx=160,cy=150,R0=92,A=V.map((_,i)=>(-90+i*360/n)*Math.PI/180),P=(i,r)=>[cx+Math.cos(A[i])*r,cy+Math.sin(A[i])*r],n1=p=>p.map(x=>x.toFixed(1)).join(','),pts=r=>V.map((_,i)=>n1(P(i,r))).join(' ');
const dp=V.map((x,i)=>P(i,R0*x.v/100)),smax=Math.max(...A.map(Math.sin)),top=cy-R0-40,bot=cy+R0*smax+48;
const ex=V.map((x,i)=>{const p=P(i,R0+22),co=Math.cos(A[i]),w=Math.max(x.l.length*7.6,50);return co>.25?[p[0],p[0]+w]:co<-.25?[p[0]-w,p[0]]:[p[0]-w/2,p[0]+w/2]}),minX=Math.min(0,...ex.map(e=>e[0]))-6,maxX=Math.max(320,...ex.map(e=>e[1]))+6;
return `<svg class="Radar" viewBox="${minX.toFixed(0)} ${top} ${(maxX-minX).toFixed(0)} ${bot-top}" role="img" aria-label="Radar des scores : ${V.map(x=>x.l+' '+(x.on?x.v+' %':'non noté')).join(', ')}">${[25,50,75,100].map(g=>`<polygon class="rg" points="${pts(R0*g/100)}"/>`).join('')}${V.map((_,i)=>{const p=P(i,R0);return `<line class="rg" x1="${cx}" y1="${cy}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}"/>`}).join('')}<polygon class="rd" points="${dp.map(n1).join(' ')}"/>${dp.map(p=>`<circle class="rp" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4"/>`).join('')}${V.map((x,i)=>{const p=P(i,R0+22),co=Math.cos(A[i]),si=Math.sin(A[i]),an=Math.abs(co)<.25?'middle':co>0?'start':'end';return `<text class="rl" x="${p[0].toFixed(1)}" y="${(p[1]+(si>.25?6:si<-.25?-6:4)).toFixed(1)}" text-anchor="${an}">${esc(x.l)}<tspan class="rv" x="${p[0].toFixed(1)}" dy="14"> ${x.on?x.v+' %':'—'}</tspan></text>`}).join('')}</svg>`};
const radarSec=()=>`<section class="RadarSec"><div class="SectionTitle"><span class="Eyebrow">Scores</span><h2 class="MainTitle">Ton audit <em>en radar</em></h2><p class="MainDesc">Compare d’un coup d’œil tes scores SEO, contenu et UX.</p></div><div class="Card RadarCard">${SCN().some(([k])=>rated(k))?radar()+`<ul class="RadarKey">${SCN().map(([k,l])=>{const v=score(k);return `<li><button class="RadarLk" data-s="${k}"><span>${l}</span><b>${rated(k)?v+' %':'—'}</b></button><div class="bar"><i style="width:${v}%"></i></div></li>`}).join('')}</ul>`:'<p class="Empty">Note quelques critères dans les audits SEO, contenu ou UX pour faire apparaître le radar.</p>'}</div></section>`;
const IMP=['Faible','Modéré','Fort','Majeur'],EFF=['Léger','Modéré','Lourd','Très lourd'];
const PHN={now:'Maintenant',next:'Ensuite',later:'Si le temps le permet',skip:'À écarter','':'À évaluer'},PHD={now:'Fort impact, effort léger : les quick wins.',next:'Fort impact, effort lourd : les projets majeurs.',later:'Impact faible, effort léger : les petits plus.',skip:'Impact faible, effort lourd : à écarter.','':'Renseigne l’impact et l’effort.'};
const phase=z=>!(+z.i&&+z.e)?'':+z.i>=3?(+z.e<=2?'now':'next'):(+z.e<=2?'later':'skip');
const PRS=()=>{const o={now:0,next:1,later:2,skip:3,'':4};return S.pr.map((z,k)=>({...z,k,ph:phase(z)})).filter(z=>(z.t||'').trim()).sort((a,b)=>o[a.ph]-o[b.ph]||(+b.i||0)-(+a.i||0)||(+a.e||9)-(+b.e||9)||a.k-b.k).map((z,n)=>({...z,n:n+1}))};
const PHS={now:'Quick wins',next:'Projets majeurs',later:'Petits plus',skip:'À écarter'},matrix=L=>{const cs=72,X0=60,Y0=8,cell={};let o='';
[['now',0,0],['next',1,0],['later',0,1],['skip',1,1]].forEach(([p,c,r])=>{o+=`<rect class="mq q-${p}" x="${X0+c*2*cs}" y="${Y0+r*2*cs}" width="${2*cs}" height="${2*cs}"/><text class="ml" x="${X0+c*2*cs+8}" y="${Y0+r*2*cs+16}">${PHS[p]}</text>`});
for(let k=0;k<=4;k++)o+=`<line class="mg" x1="${X0+k*cs}" y1="${Y0}" x2="${X0+k*cs}" y2="${Y0+4*cs}"/><line class="mg" x1="${X0}" y1="${Y0+k*cs}" x2="${X0+4*cs}" y2="${Y0+k*cs}"/>`;
IMP.forEach((l,i)=>o+=`<text class="mt" x="${X0-6}" y="${Y0+(3-i)*cs+cs/2+3}" text-anchor="end">${l}</text>`);
EFF.forEach((l,i)=>o+=`<text class="mt" x="${X0+i*cs+cs/2}" y="${Y0+4*cs+14}" text-anchor="middle">${l}</text>`);
o+=`<text class="ma" x="${X0+2*cs}" y="${Y0+4*cs+32}" text-anchor="middle">Effort</text><text class="ma" transform="rotate(-90)" x="${-(Y0+2*cs)}" y="12" text-anchor="middle">Impact</text>`;
L.forEach(z=>{if(!z.ph)return;const c=+z.e-1,r=4-+z.i,key=c+'-'+r,k=cell[key]=(cell[key]||0)+1,off=[[.3,.5],[.7,.5],[.3,.82],[.7,.82]][(k-1)%4];o+=`<g class="md d-${z.ph}"><circle cx="${X0+c*cs+cs*off[0]}" cy="${Y0+r*cs+cs*off[1]}" r="12"/><text x="${X0+c*cs+cs*off[0]}" y="${Y0+r*cs+cs*off[1]+4}" text-anchor="middle">${z.n}</text></g>`});
return `<svg class="Matrix" viewBox="0 0 ${X0+4*cs+6} ${Y0+4*cs+40}" role="img" aria-label="Matrice impact effort : ${L.filter(z=>z.ph).map(z=>z.n+'. '+esc(z.t)+', impact '+IMP[z.i-1].toLowerCase()+', effort '+EFF[z.e-1].toLowerCase()).join(' ; ')}">${o}</svg>`};
const roadmap=L=>['now','next','later','skip',''].map(p=>[p,L.filter(z=>z.ph==p)]).filter(g=>g[1].length).map(([p,a])=>`<section class="Phase p-${p||'na'}"><h4><i></i>${PHN[p]}<small>${PHD[p]}</small></h4><ol>${a.map(z=>`<li value="${z.n}"${z.st=='done'?' class="done"':''}><span>${esc(z.t)}</span><small>${z.i?IMP[z.i-1]:'—'} · ${z.e?EFF[z.e-1]:'—'}</small>${PRM(z)}</li>`).join('')}</ol></section>`).join('')||'<p class="Empty">Ajoute des actions pour construire ta feuille de route.</p>';
const OPT=(k,x,h,arr)=>`<select data-k="${k}" aria-label="${h}">${['',1,2,3,4].map(v=>`<option value="${v}"${String(x||'')==String(v)?' selected':''}>${v?arr[v-1]:h}</option>`).join('')}</select>`;
const R={
dash(){const nn=a=>a.filter(z=>(z.t+z.x).trim()&&!z.rs).length,has=o=>Object.values(o||{}).some(v=>String(v).trim()),c=(o,ks)=>ks.filter(k=>(o[k]||'').trim()).length,K=AUK;
const nA=AK.reduce((n,x)=>n+nn(S.a[x[0]]),0),nC=K.reduce((n,k)=>n+nn(S.nt[k]),0);
const dn={persona:has(S.p)||nA>0,conc:S.conc.some(x=>(x.n||'').trim())||!!(S.site.n||'').trim(),swot:has(S.sw),pestel:has(S.pe),porter:Object.values(S.pt).some(f=>f.s||(f.x||'').trim()),cmp:S.cmp.some(r=>has(r.v)),...Object.fromEntries(K.map(k=>[k,rated(k)])),bp:BP.n()>0,nl:NL.n()>0,em:EMP.n()>0,uj:UJ.n()>0,uf:UF.n()>0,...Object.fromEntries(Object.entries(window.PG||{}).map(([k,v])=>[k,v.n()>0])),prio:S.pr.some(x=>(x.t||'').trim()),map:S.map.length>1,q:S.q.length>0},done=Object.values(dn);const pct=Math.round(done.filter(Boolean).length/done.length*100),avg=Math.round(K.reduce((s,k)=>s+score(k),0)/K.length);
const cards=[['persona','Persona',c(S.p,['nom','age','job','bio','pers'])+'/5','champs · '+nA+' note(s)'],['conc','Concurrents',S.conc.length,'acteur(s)'],['swot','SWOT',c(S.sw,['s','w','o','t'])+'/4','cadrans'],['pestel','PESTEL',c(S.pe,['po','ec','so','te','en','le','op','me'])+'/8','cadrans'],['porter','Porter',Object.values(S.pt).filter(f=>f.s).length+'/5','forces notées'],['cmp','Comparatif',S.cmp.length,'indicateur(s)'],['seo','Audit SEO',score('seo')+' %',nn(S.nt.seo)+' constat(s)'],['co','Audit Contenu',score('co')+' %',nn(S.nt.co)+' constat(s)'],['ux','Audit UX',score('ux')+' %',nn(S.nt.ux)+' constat(s)'],['bp','Personnalité de marque',BP.n()+'/6','curseurs évalués'],['nl','Heuristiques de Nielsen',NL.n()+'/10','heuristiques évaluées'],['em','Carte d’empathie',EMP.n()+'/6','zones remplies'],['uj','Parcours utilisateur',UJ.n(),'étape(s)'],['uf','User flow',UF.n(),'étape(s)'],...Object.entries(window.PG||{}).map(([k,v])=>[k,v.label,...v.card()]),['prio','Priorisation',S.pr.filter(x=>(x.t||'').trim()).length,'action(s) · '+S.pr.filter(x=>(x.t||'').trim()&&x.st=='done').length+' fait(s)'],['map','Sitemap',S.map.length,'page(s)'],['q','Questionnaire',S.q.length,'question(s)']];
const nm=(S.site&&S.site.n)||'',ur=(S.site&&S.site.u)||'';
return `<div class="PageHead Cover"><h1 class="MainTitle">${nm?esc(nm):'Audit UX'}</h1>${ur?`<p class="CoverUrl">${esc(ur)}</p>`:''}</div><dl class="Figs"><div><dt>Avancement</dt><dd>${pct} %</dd></div><div><dt>Score moyen</dt><dd>${avg} %</dd></div><div><dt>Constats</dt><dd>${nA+nC}</dd></div></dl><ul class="Index">${cards.map(([id,t,v,x])=>`<li${dn[id]?'':' class="Todo"'}><button data-s="${id}"${dn[id]?'':' data-f="1"'}><span class="IxT">${t}</span><span class="IxV">${v}</span></button></li>`).join('')}</ul>`},
persona(){return sec('Persona','Identité, bio et personnalité de l’utilisateur type, puis son profil détaillé : intérêts, besoins, frustrations.',`<div class="g2"><div class="card"><h3>Identité</h3><div class="g3">${L('Prénom',I('p.nom'))}${L('Âge',I('p.age'))}${L('Métier / statut',I('p.job'))}</div>${L('Bio',T('p.bio','Contexte, parcours, quotidien…',6))}</div><div class="card"><h3>Personnalité</h3>${SL.map((s,i)=>`<label class="sl"><span><b>${s[0]}</b><b>${s[1]}</b></span><input type="range" min="0" max="100" data-k="p.s${i}" value="${get('p.s'+i)??50}"></label>`).join('')}${L('Précisions',T('p.pers','Valeurs, façon de décider…',3))}</div></div><div class="SubHead"><h2>Profil détaillé</h2><p class="Hint">Une note par idée : un titre et une description.</p></div><div class="g2">${AK.map(([k,t,c,ph])=>`<div class="card"><h3>${t}</h3><div class="nts">${S.a[k].map((_,i)=>NOTE('a.'+k,i,ph,c)).join('')}</div>${add('a.'+k,'Ajouter une note')}</div>`).join('')}</div>`)},
conc(){return sec('Analyse des concurrents','Comparez le site audité à ses concurrents, critère par critère.',`<div class="card"><h3>Acteurs</h3><div class="g2">${L('Site audité',I('site.n','Nom du site'))}${L('URL',I('site.u','https://'))}</div>${S.conc.map((x,i)=>`<div class="row">${I(`conc.${i}.n`,'Concurrent '+(i+1))}${I(`conc.${i}.u`,'https://')}<button data-a="del:conc:${i}" aria-label="Supprimer">×</button></div>`).join('')}${add('conc','Ajouter un concurrent')}</div>`+tbl('cx','Ajouter un critère'))},
swot(){return sec('Matrice SWOT','Diagnostic interne (forces, faiblesses) et externe (opportunités, menaces).',`<div class="g2 mx">${Q('sw','s','Forces','var(--Primary)')}${Q('sw','w','Faiblesses','var(--DarkPrimary)')}${Q('sw','o','Opportunités','var(--G2)')}${Q('sw','t','Menaces','var(--G3)')}</div>`)},
pestel(){return sec('Matrice PESTEL','Analyse de l’environnement macro, puis les opportunités et les menaces qui en découlent.',`<div class="g3 mx">${[['po','Politique','var(--Primary)'],['ec','Économique','var(--DarkPrimary)'],['so','Social','var(--G2)'],['te','Technologique','var(--G3)'],['en','Environnemental','var(--G4)'],['le','Légal','var(--G5)']].map(([k,t,c])=>Q('pe',k,t,c,6)).join('')}</div><div class="SubHead"><h2>Opportunités et menaces</h2><p class="Hint">Ce que ces facteurs ouvrent comme possibilités, ou font peser comme risques.</p></div><div class="g2 mx">${[['op','Opportunités','var(--Success)'],['me','Menaces','var(--Danger)']].map(([k,t,c])=>Q('pe',k,t,c,6)).join('')}</div>`)},
porter(){const v=FP.map(f=>+(S.pt[f[0]]||{}).s).filter(n=>n>0),avg=v.length?v.reduce((a,b)=>a+b,0)/v.length:0,pct=Math.round(avg/3*100),lab=!v.length?'Pas encore noté':avg<1.67?'Pression faible':avg<2.34?'Pression modérée':'Pression forte';
return sec('Les 5 forces de Porter','Évalue l’intensité de chaque force (faible, modérée, forte) et consigne ton analyse.',`<div class="card"><h3>Intensité concurrentielle globale</h3><div class="sc"><span>${lab} <b>${pct} %</b></span><div class="bar"><i style="width:${pct}%"></i></div></div></div><div class="pfg">${FP.map(([k,t,h,c])=>`<div class="pf" style="--c:${c};grid-area:${k}"><span>${t}</span><small>${h}</small><select data-k="pt.${k}.s">${['—','Faible','Modérée','Forte'].map((l,i)=>`<option value="${i||''}"${String((S.pt[k]||{}).s||'')==String(i||'')?' selected':''}>${l}</option>`).join('')}</select>${T(`pt.${k}.x`,'Analyse : facteurs, exemples, preuves…',4)}</div>`).join('')}</div>`)},
cmp(){return sec('Tableau comparatif','Indicateurs stratégiques : offre, services, atouts, risques, part de marché.',tbl('cmp','Ajouter un indicateur'))},
seo(){return aud('seo','Audit SEO','Notez chaque critère de Absent à Excellent.')},
co(){return aud('co','Audit Contenu','Évaluez la qualité éditoriale.')},
ux(){return aud('ux','Audit UX','Évaluez l’expérience et l’interface.')},
bp(){return BP.page()},
em(){return EMP.page()},
uj(){return UJ.page()},
uf(){return UF.page()},
amx(){return SYN.pageMatrix()},
ack(){return SYN.pageCheck()},
nl(){return NL.page()},
ev(){return EVO.page()},
rp(){return RP.page()},
prio(){const PL=PRS(),fl=['todo','doing','done'].includes(PF)?PF:'all',ls=S.pr.filter(x=>(x.t||'').trim()),nd=ls.filter(x=>x.st=='done').length,nl=ls.filter(late).length,cnt=s=>ls.filter(x=>(x.st||'todo')==s).length,
rows=S.pr.map((x,i)=>fl!='all'&&(x.st||'todo')!=fl?'':`<div class="PrItem st-${x.st||'todo'}"><div class="PrTop"><span class="Src" style="--c:${SRCC[x.src]||'#6B7AA6'}">${SRCN[x.src]||'Manuelle'}</span>${I(`pr.${i}.t`,'Action à mener')}<button data-a="del:pr:${i}" aria-label="Supprimer">×</button></div><div class="PrFields">${L('Impact',SEL(`pr.${i}.i`,x.i,[['','—'],...IMP.map((l,n)=>[n+1,l])],'Impact'))}${L('Effort',SEL(`pr.${i}.e`,x.e,[['','—'],...EFF.map((l,n)=>[n+1,l])],'Effort'))}${L('Statut',SEL(`pr.${i}.st`,x.st||'todo',Object.entries(STN),'Statut'))}${L('Source',SEL(`pr.${i}.src`,x.src||'',[['','Manuelle'],...Object.entries(SRCN)],'Source'))}${L('Responsable',I(`pr.${i}.o`,'Nom ou équipe'))}${L('Échéance',`<input type="date" data-k="pr.${i}.d" value="${esc(x.d||'')}">${late(x)?'<small class="Late">En retard</small>':''}`)}</div></div>`).join('');
return sec('Priorisation','Classe chaque action par impact et effort, puis suis son avancement.',`<div class="card"><h3>Actions</h3>${ls.length?`<div class="PrSum"><span>${nd} / ${ls.length} fait(s)${nl?` · <b class="Late">${nl} en retard</b>`:''}</span><div class="bar"><i style="width:${Math.round(nd/ls.length*100)}%"></i></div></div>`:''}${S.pr.length?`<div class="PrFlt" role="group" aria-label="Filtrer par statut">${[['all','Toutes',ls.length],['todo','À faire',cnt('todo')],['doing','En cours',cnt('doing')],['done','Fait',cnt('done')]].map(([k,l,n])=>`<button class="Chip${fl==k?' on':''}" data-a="flt:${k}" aria-pressed="${fl==k}">${l}<b>${n}</b></button>`).join('')}</div>`:''}${rows}${S.pr.length&&!rows?'<p class="Empty">Aucune action avec ce statut.</p>':''}<div class="Acts">${add('pr','Ajouter une action')}<button class="Ghost" data-a="imp:pr">Importer les constats</button></div></div><div class="PrGrid"><div class="card"><h3>Matrice impact / effort</h3>${PL.some(z=>z.ph)?matrix(PL):'<p class="Empty">Renseigne l’impact et l’effort d’une action pour la placer dans la matrice.</p>'}</div><div class="card"><h3>Feuille de route</h3>${roadmap(PL)}</div></div>`)},map(){return sec('Éditeur de sitemap','Listez les pages, ou importez-les depuis le sitemap .xml du site. Les flèches ← → changent le niveau dans l’arborescence.',SMAP.importer()+S.map.map((x,i)=>`<div class="row" style="margin-left:${x.d*24}px">${I(`map.${i}.t`,'Nom de la page')}<button data-a="ind:map:${i}:-1" aria-label="Remonter d’un niveau">←</button><button data-a="ind:map:${i}:1" aria-label="Descendre d’un niveau">→</button><button data-a="mv:map:${i}:-1" aria-label="Monter">↑</button><button data-a="mv:map:${i}:1" aria-label="Descendre">↓</button><button data-a="del:map:${i}" aria-label="Supprimer">×</button></div>`).join('')+add('map','Ajouter une page')+SMAP.preview())},
q(){return sec('Constructeur de questionnaires','Structurez votre recherche utilisateur.',S.q.map((x,i)=>`<div class="card"><div class="hd"><b>Question ${i+1}</b><span><button data-a="mv:q:${i}:-1" aria-label="Monter">↑</button> <button data-a="mv:q:${i}:1" aria-label="Descendre">↓</button> <button data-a="del:q:${i}">Supprimer</button></span></div>${L('Question',I(`q.${i}.t`,'Votre question…'))}${L('Type',`<select data-k="q.${i}.y">${QT.map(([v,l])=>`<option value="${v}"${(x.y||'text')==v?' selected':''}>${l}</option>`).join('')}</select>`)}${['one','multi'].includes(x.y)?L('Options (une par ligne)',T(`q.${i}.o`)):''}</div>`).join('')+add('q','Ajouter une question'))}
};
const GRP={dash:'dash',persona:'persona',conc:'conc',swot:'conc',pestel:'conc',porter:'conc',cmp:'conc',seo:'conc',co:'conc',ux:'conc',bp:'conc',nl:'conc',ev:'map',rp:'map',map:'map',q:'map',prio:'map',em:'ux2',uj:'ux2',uf:'ux2'};
const GN={dash:'Accueil',persona:'Analyse UX',conc:'Benchmarking',map:'Outils annexes',ux2:'Parcours & usages'};
const LBL={dash:'Tableau de bord',persona:'Persona',conc:'Concurrents',swot:'SWOT',pestel:'PESTEL',porter:'Les 5 forces de Porter',cmp:'Comparatif',seo:'Audit SEO',co:'Audit Contenu',ux:'Audit UX',bp:'Personnalité de marque',nl:'Heuristiques de Nielsen',ev:'Évolution',rp:'Rapport client',syn:'Synthèse du rapport',map:'Sitemap',q:'Questionnaire',prio:'Priorisation',em:'Carte d’empathie',uj:'Parcours utilisateur',uf:'User flow',amx:'Matrice de priorisation',ack:'Checklist des améliorations'};
const META={dash:['Structure ton audit <em>UX</em>','Un tableau de bord pour piloter ton audit, du persona à la restitution.',['Audit','UX'],['persona','Commencer par le persona']],
em:['Entre dans sa <em>tête</em>','Ce que ton persona pense, ressent, dit et fait, puis ce qui le freine et ce dont il a besoin.',['Empathie','Persona']],
uj:['Suis son <em>parcours</em>','Étape par étape : actions, pensées, émotions, frictions et opportunités.',['Parcours','UX']],
uf:['Dessine le <em>chemin</em>','Les étapes et les décisions qui mènent l’utilisateur à son objectif.',['Flow','UX']],
amx:['Par quoi <em>commencer</em> ?','Générée automatiquement à partir de tes audits : l’impact de chaque amélioration face à son effort.',['Matrice','Auto']],
ack:['Ta liste de <em>tâches</em>','Générée automatiquement : les améliorations à réaliser, à cocher au fil de l’eau.',['Checklist','Auto']],
persona:['Qui est ton <em>utilisateur</em> ?','Donne un visage, une bio et une personnalité à ton persona, puis détaille ses intérêts, ses besoins et ses frustrations.',['Persona','UX']],

conc:['Qui joue sur ton <em>terrain</em> ?','Compare ton site à ses concurrents, critère par critère.',['Bench','Rivaux']],
swot:['Où te situes-tu <em>vraiment</em> ?','Forces, faiblesses, opportunités et menaces en un coup d’œil.',['SWOT','Audit']],
pestel:['Le <em>contexte</em> qui t’entoure','Facteurs politiques, économiques, sociaux, technologiques, environnementaux et légaux, puis les opportunités et les menaces qui en découlent.',['PESTEL','Macro']],
porter:['Analyse la <em>pression</em> du marché','Rivalité, nouveaux entrants, clients, fournisseurs et substituts : mesure l’intensité de chaque force.',['Porter','5 forces']],
cmp:['Mesure-toi à la <em>concurrence</em>','Offre, services, atouts, risques et part de marché dans un seul tableau.',['Compare','Marché']],
seo:['Ton audit <em>SEO</em>','Technique, performance et visibilité : note chaque critère et consigne tes constats.',['SEO','Audit']],
co:['Ton audit <em>contenu</em>','Stratégie éditoriale, pages clés et cohérence de marque.',['Contenu','Audit']],
ux:['Ton audit <em>UX</em>','Navigation, hiérarchie, mobile et accessibilité : évalue l’expérience.',['UX','Audit']],
bp:['Quelle est sa <em>personnalité</em> ?','Six curseurs pour situer la marque, un radar pour la voir et le ton de voix qui va avec.',['Marque','Ton']],
rp:['Ton rapport, <em>à ton image</em>','Logo, couleur, introduction et constats clés de la synthèse.',['Identité','Export']],
syn:['L’essentiel à <em>retenir</em>','Les constats clés et les premières actions à mener.',['Constats','Actions']],
nl:['Quels sont ses <em>défauts</em> d’usage ?','Dix heuristiques, une gravité de 0 à 4 pour chacune.',['Nielsen','Gravité']],
ev:['Qu’est-ce qui a <em>changé</em> ?','Compare deux versions du même audit.',['Avant','Après']],
prio:['Priorise tes <em>actions</em>','Classe chaque action par impact et effort pour bâtir ta feuille de route.',['Impact','Effort']],
map:['Dessine l’<em>arborescence</em>','Liste les pages du site et organise leurs niveaux.',['Sitemap','Map']],
q:['Pose les bonnes <em>questions</em>','Structure ton questionnaire de recherche utilisateur.',['Survey','UX']]};
let CID='dash';
const pager=id=>{const o=[...document.querySelectorAll('.rail-btn[data-s]')].map(b=>b.dataset.s),i=o.indexOf(id),p=o[i-1],n=o[i+1];const b=(k,t)=>k?`<button class="Ghost" data-s="${k}"><small>${t}</small><span>${lab(k)}</span></button>`:'<span></span>';return `<nav class="Pager" aria-label="Navigation entre les sections">${b(p,'← Précédent')}${b(n,'Suivant →')}</nav>`};
const page=id=>{CID=id;return `<div class="Body">${R[id]()}${pager(id)}</div>`};
const main=$('#main');let cur;
const fit=()=>document.querySelectorAll('textarea').forEach(t=>{t.style.height='auto';t.style.height=t.scrollHeight+'px'});
const show=(id,keep)=>{const y=scrollY;cur=S.cur=id;main.innerHTML=page(id);fit();hydrate();document.querySelectorAll('.rail-btn').forEach(b=>b.dataset.s==id?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));save();scrollTo(0,keep?y:0)};
const ADD=p=>p=='conc'?{id:uid(),n:'',u:''}:p=='cx'||p=='cmp'?{c:'',v:{}}:p=='map'?{t:'',d:0}:p=='q'?{t:'',y:'text',o:''}:p=='pr'?{t:'',i:'',e:'',src:'',o:'',d:'',st:'todo'}:/^(a|nt)\./.test(p)?{t:'',x:''}:{t:'',s:'',n:''};
/* ---- Preuves visuelles : captures compressées dans IndexedDB, liens dans l'audit ---- */
const IDB={p:null,open(){if(!this.p)this.p=new Promise((ok,ko)=>{try{const r=indexedDB.open('lennaudits',1);r.onupgradeneeded=()=>r.result.createObjectStore('img',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error);r.onblocked=()=>ko(new Error('blocked'))}catch(e){ko(e)}}).catch(e=>{this.p=null;throw e});return this.p},
async run(mode,fn){const d=await this.open();return new Promise((ok,ko)=>{const t=d.transaction('img',mode),q=fn(t.objectStore('img'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>ko(t.error||new Error('idb'))})},
put(o){return this.run('readwrite',s=>s.put(o))},get(id){return this.run('readonly',s=>s.get(id))},del(id){return this.run('readwrite',s=>s.delete(id))},keys(){return this.run('readonly',s=>s.getAllKeys())}};
const BU={};
const hydrate=()=>{main.querySelectorAll('img[data-ev]').forEach(async im=>{const id=im.dataset.ev,fg=im.closest('.EvFig');try{let u=BU[id];if(!u){const r=await IDB.get(id);if(r&&r.blob)u=BU[id]=URL.createObjectURL(r.blob)}if(u)im.src=u;else if(fg)fg.classList.add('Miss')}catch(e){if(fg)fg.classList.add('Miss')}})};
const EV=(p,i)=>{const z=get(p)[i],a=Array.isArray(z.ev)?z.ev:[],full=a.length>=EVM;
const items=a.map((e,j)=>{const kk=`${p}.${i}.ev.${j}`,rm=`<button class="x2" data-a="evdel:${p}:${i}:${j}" aria-label="Retirer cette preuve">×</button>`;
return e.k=='url'?`<div class="EvUrl">${I(kk+'.u','https://…')}${I(kk+'.c','Légende (facultatif)')}${URLOK(e.u)?`<a class="EvGo" href="${esc(String(e.u).trim())}" target="_blank" rel="noopener noreferrer">Ouvrir le lien</a>`:''}${rm}</div>`:`<figure class="EvFig"><button class="EvThumb" data-a="evzoom:${p}:${i}:${j}" aria-label="Agrandir la capture"><img data-ev="${esc(e.id)}" alt="${esc(e.c||'Capture jointe au constat')}"></button>${I(kk+'.c','Légende')}${rm}</figure>`}).join('');
return `<div class="EvZone" data-ep="${p}:${i}">${a.length?`<div class="EvList">${items}</div>`:''}<div class="EvAct"><button data-a="evup:${p}:${i}"${full?' disabled':''}>+ Capture</button><button data-a="evurl:${p}:${i}"${full?' disabled':''}>+ Lien</button><small>Ctrl+V ou glisser-déposer une image ici${full?' · maximum atteint':''}</small></div></div>`};
async function shrink(file){
if(!/^image\//.test(file.type||''))throw new Error('Ce fichier n’est pas une image');
if(file.size>25e6)throw new Error('Image trop lourde (25 Mo maximum)');
let src;try{src=await createImageBitmap(file)}catch(e){src=await new Promise((ok,ko)=>{const im=new Image(),u=URL.createObjectURL(file);im.onload=()=>{URL.revokeObjectURL(u);ok(im)};im.onerror=()=>{URL.revokeObjectURL(u);ko(new Error('Image illisible'))};im.src=u})}
const w0=src.width||src.naturalWidth,h0=src.height||src.naturalHeight;if(!w0||!h0)throw new Error('Image illisible');
const k=Math.min(1,1600/w0,3200/h0),w=Math.max(1,Math.round(w0*k)),h=Math.max(1,Math.round(h0*k)),c=document.createElement('canvas');c.width=w;c.height=h;
const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(src,0,0,w,h);if(src.close)src.close();
const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.8));if(!blob)throw new Error('Compression impossible');return{blob,w,h}}
async function evAdd(files,p,i){const z=(get(p)||[])[i],st=$('#st');if(!z)return;const L=[...files].filter(f=>/^image\//.test(f.type||''));if(!L.length){st.textContent='Ce fichier n’est pas une image';return}
z.ev=Array.isArray(z.ev)?z.ev:[];let n=0,err='';
for(const f of L){if(z.ev.length>=EVM){err='Maximum '+EVM+' preuves par constat';break}
try{st.textContent='Compression de l’image…';const r=await shrink(f),id=uid()+uid()+uid();try{await IDB.put({id,blob:r.blob,w:r.w,h:r.h,n:f.name||'capture',t:Date.now()})}catch(e){throw new Error('Stockage des images indisponible (navigation privée ?)')}z.ev.push({k:'img',id,c:''});n++}catch(e){err=e&&e.message?e.message:'Échec de l’ajout'}}
if(n)show(cur,1);else save();st.textContent=err||n+' image(s) ajoutée(s)'}
const evAct=b=>{const[op,p,i,j]=b.dataset.a.split(':'),arr=get(p),z=arr&&arr[+i];if(!z)return;
if(op=='evup'){EVT={p,i:+i};$('#evf').click();return}
if(op=='evurl'){z.ev=Array.isArray(z.ev)?z.ev:[];if(z.ev.length<EVM)z.ev.push({k:'url',u:'',c:''});show(cur,1);const t=main.querySelector(`.EvZone[data-ep="${p}:${i}"] .EvUrl:last-child input`);if(t)t.focus();return}
if(op=='evdel'){(z.ev||[]).splice(+j,1);show(cur,1);setTimeout(gcImages,300);return}
if(op=='evzoom'){const e=(z.ev||[])[+j];if(e&&e.id)zoomImg(e.id,e.c)}};
async function zoomImg(id,cap){let d=$('#lb');if(!d){d=document.createElement('dialog');d.id='lb';d.className='Modal Lightbox';d.setAttribute('aria-label','Aperçu de la preuve');d.innerHTML='<button class="Ghost" data-lb aria-label="Fermer">×</button><img alt=""><p></p>';d.addEventListener('click',e=>{if(e.target===d||e.target.hasAttribute('data-lb'))d.close()});document.body.appendChild(d)}
let u=BU[id];try{if(!u){const r=await IDB.get(id);if(r&&r.blob)u=BU[id]=URL.createObjectURL(r.blob)}}catch(e){}
if(!u){$('#st').textContent='Image introuvable sur cet appareil';return}
const im=d.querySelector('img');im.src=u;im.alt=cap||'Preuve jointe';d.querySelector('p').textContent=cap||'';d.showModal()}
const evIds=d=>{const s=new Set(),as=[...(d&&d.nt?Object.values(d.nt):[]),...(d&&d.nl&&Array.isArray(d.nl.items)?[d.nl.items]:[])];as.forEach(a=>Array.isArray(a)&&a.forEach(z=>z&&Array.isArray(z.ev)&&z.ev.forEach(e=>e&&e.k=='img'&&e.id&&s.add(e.id))));return[...s]};
async function gcImages(){try{const ref=new Set(evIds(S));for(const m of IX.list){const d=lsGet(PFX+m.id);if(d===null&&m.id!=IX.cur)return;evIds(d).forEach(k=>ref.add(k));if(window.EVO)EVO.snapIds(m.id).forEach(k=>ref.add(k))}
(await IDB.keys()).forEach(k=>{if(!ref.has(k))IDB.del(k).catch(()=>{})})}catch(e){}}
const b2d=b=>new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>ko(r.error);r.readAsDataURL(b)});
const d2b=d=>{const m=/^data:(image\/jpeg);base64,([A-Za-z0-9+/=]+)$/.exec(d);if(!m)return null;const bin=atob(m[2]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:m[1]})};
const putImgs=async im=>{let n=0;for(const id in(im||{})){if(n>=300)break;const o=im[id];if(!/^[A-Za-z0-9]{6,40}$/.test(id)||!o||typeof o.d!='string')continue;const b=d2b(o.d);if(!b)continue;try{await IDB.put({id,blob:b,w:+o.w||0,h:+o.h||0,n:'import',t:Date.now()});n++}catch(e){break}}};
const applyTpl=()=>{const id=TPL[S.tpl]?S.tpl:'gen',a=TPL[id].au;for(const k of AUK){const old=S.au[k]||[],keep=old.filter(x=>x.s!==''||(x.n||'').trim()),used=new Set(),nu=a[k].map(([t,w])=>{const x=old.find(z=>nz(z.t)==nz(t)&&!used.has(z));if(x){used.add(x);return{...x,w,h:false}}return{t,s:'',n:'',w}});keep.forEach(x=>{if(!used.has(x))nu.push(x)});S.au[k]=nu}
show(cur,1);$('#st').textContent='Modèle appliqué : '+TPL[id].n};
const focusFirst=()=>{const q='input[data-k]:not([type=range]):not([type=date]),textarea[data-k],select[data-k]',el=[...main.querySelectorAll('.Body '+q)].find(x=>!String(x.value||'').trim())||main.querySelector('.Body [data-a^="add"]');if(!el)return;
el.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});el.focus({preventScroll:true});const hb=el.closest('.card,.nt,.row,.pf,.q,label')||el;hb.classList.add('Pulse');setTimeout(()=>hb.classList.remove('Pulse'),1800)};
document.body.insertAdjacentHTML('beforeend','<input type="file" id="evf" accept="image/*" multiple hidden>');
$('#evf').addEventListener('change',e=>{const f=e.target.files;if(f&&f.length&&EVT)evAdd(f,EVT.p,EVT.i);e.target.value=''});
document.addEventListener('paste',e=>{const z=e.target.closest&&e.target.closest('[data-ep]');if(!z)return;const fs=[...(e.clipboardData?e.clipboardData.files:[])].filter(f=>/^image\//.test(f.type));if(!fs.length)return;e.preventDefault();const[p,i]=z.dataset.ep.split(':');evAdd(fs,p,+i)});
addEventListener('dragover',e=>{if(e.target.closest&&e.target.closest('[data-ep]')&&[...(e.dataTransfer?e.dataTransfer.types:[])].includes('Files'))e.preventDefault()});
addEventListener('drop',e=>{const z=e.target.closest&&e.target.closest('[data-ep]');if(!z)return;e.preventDefault();const[p,i]=z.dataset.ep.split(':');evAdd(e.dataTransfer.files,p,+i)});
async function exportPDF(keys){
keys=keys||ex();const on=k=>keys.includes(k),st=$('#st');st.textContent='Génération du PDF…';
try{
const EVI={},jpgDim=b=>{if(b[0]!=255||b[1]!=216)return null;let i=2;while(i<b.length){if(b[i]!=255){i++;continue}const m=b[i+1];if(m>=192&&m<=207&&m!=196&&m!=200&&m!=204)return{h:b[i+5]*256+b[i+6],w:b[i+7]*256+b[i+8],n:b[i+9]};if(m==216||m==1||(m>=208&&m<=215)){i+=2;continue}i+=2+b[i+2]*256+b[i+3]}return null};
if(window.RP)RP.pdfLogo(EVI,jpgDim);for(const k of [...AUK,'nl']){if(!on(k))continue;for(const z of(k=='nl'?((S.nl&&S.nl.items)||[]):(S.nt[k]||[]))){for(const e of(Array.isArray(z.ev)?z.ev:[])){if(!e||e.k!='img'||!e.id||EVI[e.id])continue;try{const r=await IDB.get(e.id);if(!r||!r.blob)continue;const u=new Uint8Array(await r.blob.arrayBuffer()),d=jpgDim(u);if(!d||!(d.n==1||d.n==3))continue;let t='';for(let i=0;i<u.length;i+=8192)t+=String.fromCharCode.apply(null,u.subarray(i,i+8192));EVI[e.id]={bin:t,w:d.w,h:d.h,cs:d.n==1?'DeviceGray':'DeviceRGB'}}catch(x){}}}}
const LS=S.or=='l',Z={A3:[842,1191],A5:[420,595]}[S.fm]||[595,842],MW=LS?Z[1]:Z[0],MH=LS?Z[0]:Z[1],PW=LS?842:595,PH=LS?595:842,K=MW/PW,M=42,CW=PW-2*M,TOP=Math.round(PH*96/1123+24),BOT=Math.round(PH*1018/1123-14),pgs=[[],[]],toc=[],anns=[],cv=document.createElement('canvas').getContext('2d');let cur=0,y=TOP;
const hx=h=>[0,2,4].map(i=>(parseInt(h.replace('#','').substr(i,2),16)/255).toFixed(3)).join(' ');
const C={bl:hx('0A4AB5'),db:hx('002599'),ch:hx('0A1A4D'),mu:hx('3A4A7A'),lt:hx('6B7AA6'),bd:hx('CFE3FB'),bg:hx('F4F8FE'),soft:hx('E3EEFC'),wh:'1 1 1',gr:hx('1A7F4B'),am:hx('B45309'),rd:hx('B42318')};
const G={bl:{t:hx('F4F8FE'),a:C.bl},am:{t:hx('E3EEFC'),a:C.db},vi:{t:hx('F4F8FE'),a:C.bl},gr:{t:hx('F4F8FE'),a:hx('207EDE')},ne:{t:hx('F4F8FE'),a:hx('3A4A7A')}},AG={int:G.bl,aime:G.gr,deteste:G.ne,soc:G.bl,obj:G.bl,inf:G.bl,ach:G.am,bes:G.am,mot:G.am,fru:G.am};if(window.RP)RP.accent(C,G,hx);
const CP={'€':128,'‚':130,'ƒ':131,'„':132,'…':133,'†':134,'‡':135,'ˆ':136,'‰':137,'Š':138,'‹':139,'Œ':140,'Ž':142,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151,'˜':152,'™':153,'š':154,'›':155,'œ':156,'ž':158,'Ÿ':159};
const enc=t=>{let o='';for(const ch of String(t)){const c=ch.codePointAt(0);o+=String.fromCharCode(CP[ch]||(c==9?32:(c>=32&&c<256&&!(c>126&&c<160)?c:63)))}return o.replace(/[\\()]/g,'\\$&')};
const FW=PDFKIT.fonts.map(F=>F.w),wd=(t,sz,b)=>{const w=FW[b==2?2:b?1:0];let a=0;for(const ch of String(t)){const c=ch.codePointAt(0),k=CP[ch]||(c==9?32:(c>=32&&c<256&&!(c>126&&c<160)?c:63));a+=w[k-32]||0}return a*sz/1000};
const wrap=(t,sz,b,mw)=>{const out=[];String(t==null?'':t).trim().split('\n').forEach(par=>{let l='';par.split(' ').forEach(w=>{const c=l?l+' '+w:w;if(wd(c,sz,b)<=mw||!l)l=c;else{out.push(l);l=w}while(wd(l,sz,b)>mw&&l.length>1){let i=l.length-1;while(i>1&&wd(l.slice(0,i),sz,b)>mw)i--;out.push(l.slice(0,i));l=l.slice(i)}});out.push(l)});return out.filter((l,i,a)=>l||a.length>1)};
const f=n=>(+n).toFixed(1),raw=s=>pgs[cur].push(s),np=()=>{pgs.push([]);cur=pgs.length-1;y=TOP},need=h=>{if(y+h>BOT)np()};
const IMU=[],img=(id,x,t0,w,h)=>{let n=IMU.indexOf(id);if(n<0)n=IMU.push(id)-1;raw(`q ${f(w)} 0 0 ${f(h)} ${f(x)} ${f(PH-t0-h)} cm /Im${n+1} Do Q`)};
const rr=(x,t,w,h,r)=>{const X=x,Y=PH-t-h;if(!r)return`${f(X)} ${f(Y)} ${f(w)} ${f(h)} re`;const k=.5523*r,P=(...a)=>a.map(f).join(' ');return`${P(X+r,Y)} m ${P(X+w-r,Y)} l ${P(X+w-r+k,Y,X+w,Y+r-k,X+w,Y+r)} c ${P(X+w,Y+h-r)} l ${P(X+w,Y+h-r+k,X+w-r+k,Y+h,X+w-r,Y+h)} c ${P(X+r,Y+h)} l ${P(X+r-k,Y+h,X,Y+h-r+k,X,Y+h-r)} c ${P(X,Y+r)} l ${P(X,Y+r-k,X+r-k,Y,X+r,Y)} c h`};
const box=(x,t,w,h,o={})=>raw(`q ${o.a?'/G'+o.a+' gs ':''}${o.f?o.f+' rg ':''}${o.s?o.s+' RG '+(o.lw||.8)+' w ':''}${rr(x,t,w,h,o.r||0)} ${o.f&&o.s?'B':o.f?'f':'S'} Q`);
const circ=(cx,cy,r,o={})=>box(cx-r,cy-r,2*r,2*r,{...o,r});
const PAT=[],pat=(x1,y1,x2,y2,st)=>{const k=[x1,y1,x2,y2].map(f).join(',')+JSON.stringify(st);let n=PAT.findIndex(p=>p.k==k);if(n<0)n=PAT.push({k,x1,y1,x2,y2,st})-1;return n+1};
const lgo=(sh,x,t,k,ov)=>sh.forEach((q,i)=>{let o='';q.p.forEach(c=>{if(c[0]=='Z'){o+='h ';return}const P=(a,b)=>f(x+a*k)+' '+f(PH-t-b*k);o+=c[0]=='C'?P(c[1],c[2])+' '+P(c[3],c[4])+' '+P(c[5],c[6])+' c ':P(c[1],c[2])+(c[0]=='M'?' m ':' l ')});
if(ov&&ov.fc){raw(`q ${ov.fc} rg ${o}f Q`);return}const g=q.g,n=pat(x+g.x1*k,PH-t-g.y1*k,x+g.x2*k,PH-t-g.y2*k,(ov&&ov[i])||g.s);raw(`q /Pattern cs /P${n} scn ${o}f Q`)});
const FT1='contact@lennouille.fr — 06 52 51 49 19 — lennouille.fr',FT2='EI — SIREN : 945 152 791 — SIRET : 945 152 791 00030';
const mixh=(h,t,a)=>[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*(1-a)+parseInt(t.slice(i,i+2),16)*a).toString(16).padStart(2,'0')).join(''),brandStops=ac=>ac?[[0,'#'+mixh(ac,'#000000',.55)],[.55,ac],[1,'#'+mixh(ac,'#FFFFFF',.2)]]:[[0,'#002599'],[.55,'#0A4AB5'],[1,'#207EDE']];
const poly=(pts,c)=>raw(`q ${c} rg ${pts.map((q,i)=>f(q[0])+' '+f(PH-q[1])+(i?' l':' m')).join(' ')} h f Q`);
const ln=(x1,y1,x2,y2,c,lw)=>raw(`q ${c} RG ${lw||.8} w ${f(x1)} ${f(PH-y1)} m ${f(x2)} ${f(PH-y2)} l S Q`);
const tx=(t,x,yb,sz,o={})=>{const s=`BT /F${o.b==2?3:o.b?2:1} ${sz} Tf ${o.c||C.ch} rg 1 0 0 1 ${f(x)} ${f(PH-yb)} Tm (${enc(t)}) Tj ET`;raw(o.a?`q /G${o.a} gs ${s} Q`:s)};
const txr=(t,xr,yb,sz,o)=>tx(t,xr-wd(t,sz,(o||{}).b),yb,sz,o),txc=(t,xc,yb,sz,o)=>tx(t,xc-wd(t,sz,(o||{}).b)/2,yb,sz,o);
const hg=(t,w,sz,o={})=>String(t||'').trim()?wrap(t,sz,o.b,w).length*(o.lh||sz*1.4):0;
const blk=(t,x,t0,w,sz,o={})=>{const lh=o.lh||sz*1.4,L=String(t||'').trim()?wrap(t,sz,o.b,w):[];L.forEach((l,i)=>tx(l,x,t0+sz+i*lh,sz,o));return L.length*lh};
const pill=(t,xr,t0,col,sz=7.5)=>{const w=wd(t,sz,1)+14;box(xr-w,t0,w,15,{f:col,r:7.5});tx(t,xr-w+7,t0+10.5,sz,{b:1,c:C.wh});return w};
const sect=(k,t,eb)=>{np();toc.push({t,pg:cur});const m=META[k],fs=Math.min(28,CW/wd(t,1,2));if(eb)tx(String(eb).toUpperCase(),M,y+4,7.5,{b:1,c:C.bl});tx(t,M,y+30,fs,{b:2,c:C.ch});y+=58;if(m&&m[1])y+=blk(m[1],M,y,CW,10,{c:C.mu})+4;y+=22};
const empty=m=>{need(24);tx(m,M,y+12,9.5,{c:C.lt});y+=26};
const table=(head,rows,o={})=>{const n=head.length,fw=o.fw||Math.min(112,CW*.27),ws=o.w||[fw,...Array(n-1).fill((CW-fw)/(n-1))],xs=[M];ws.forEach((w,i)=>xs.push(xs[i]+w));
const hdr=()=>{box(M,y,CW,22,{f:C.bl,r:4});head.forEach((h,i)=>tx(h,xs[i]+8,y+14.5,8.5,{b:1,c:C.wh}));y+=22};need(70);hdr();
rows.forEach(r=>{const L=r.map((v,i)=>typeof v=='object'?[]:wrap(v,8.5,i==0,ws[i]-16)),h=Math.max(24,Math.max(...L.map(l=>l.length))*11.7+12);if(y+h>BOT){np();hdr()}
r.forEach((v,i)=>{if(i==0)box(xs[i],y,ws[i],h,{f:C.bg});else if(i==o.hl)box(xs[i],y,ws[i],h,{f:C.soft});
if(v&&v.pl){circ(xs[i]+11,y+h/2,3.6,{f:v.c});tx(v.l,xs[i]+20,y+h/2+3,8,{b:1,c:v.c})}else if(typeof v=='object'){for(let d=0;d<3;d++)circ(xs[i]+13+d*10,y+h/2,3.4,d<v.d?{f:v.c}:{s:C.bd,lw:1});tx(v.l,xs[i]+46,y+h/2+3,8,{b:1,c:v.d<0?C.lt:v.c})}
else if(!L[i].length)tx('—',xs[i]+8,y+14.5,8.5,{c:C.lt});else L[i].forEach((l,j)=>tx(l,xs[i]+8,y+14.5+j*11.7,8.5,{b:i==0}))});
ln(M,y+h,M+CW,y+h,C.bd,.6);y+=h});ln(M,y,M+CW,y,C.bd,.6);y+=18};
const notes=(items,g,cols=2)=>{const gap=12,w=(CW-gap*(cols-1))/cols;for(let i=0;i<items.length;i+=cols){const row=items.slice(i,i+cols),hs=row.map(z=>12+hg(z.t,w-28,10,{b:1})+(z.t&&z.x?4:0)+hg(z.x,w-28,8.8)+14),h=Math.max(...hs,52);need(h+gap);
row.forEach((z,j)=>{const x=M+j*(w+gap),q=z.g||g;if(q.s)box(x,y,w,h,{f:q.t,r:6});else gc(x,y,w,h,q,6);let yy=y+11;if(z.t)yy+=blk(z.t,x+14,yy,w-28,10,{b:1,c:q.s?C.wh:C.ch})+4;blk(z.x,x+14,yy,w-28,8.8,{c:q.s?C.soft:C.mu})});y+=h+gap}};
const quad=(items,cols)=>{const gap=12,w=(CW-gap*(cols-1))/cols,bl=z=>String(z.x||'').split('\n').map(s=>s.trim()).filter(Boolean);for(let i=0;i<items.length;i+=cols){const row=items.slice(i,i+cols),hs=row.map(z=>38+(bl(z).reduce((a,l)=>a+hg(l,w-62,9)+4,0)||14)+8),h=Math.max(...hs,76);need(h+gap);
row.forEach((z,j)=>{const x=M+j*(w+gap);gc(x,y,w,h,z.g,8);txr(z.l,x+w-12,y+h-8,46,{b:1,c:z.g.a,a:2});tx(z.t,x+18,y+20,10.5,{b:1});if(z.tag)pill(z.tag,x+w-12,y+9,z.g.a,6.5);let yy=y+32;const b=bl(z);if(!b.length)tx('—',x+18,yy+9,9,{c:C.lt});b.forEach(l=>{circ(x+21,yy+6,1.8,{f:z.g.a});yy+=blk(l,x+30,yy,w-62,9)+4})});y+=h+gap}};
const gc=(x,t,w,h,g,r=10)=>{box(x,t,w,h,{f:g.t,s:C.bd,lw:.9,r});raw(`q ${rr(x,t,w,h,r)} W n ${g.a} rg ${f(x)} ${f(PH-t-4)} ${f(w)} 4 re f Q`)};
const bar=(pct,col,x,t0,w)=>{box(x,t0,w,7,{f:C.bd,r:3.5});if(pct>0)box(x,t0,Math.max(7,w*pct/100),7,{f:col,r:3.5})};
const nm=S.site.n||'',dt=new Date().toLocaleDateString('fr-FR'),oy=LS?-120:0;
const rcf=window.RP?RP.cfg():{},rbrand=rcf.brand||'Lennouille',rttl=rcf.title||'Dossier d’Audit',cust=!!(rcf.brand||EVI.__logo),brs=brandStops(rcf.color);
cur=0;{const s=Math.min(PW/794,PH/1123),k=s/.75,Yv=v=>v*PH/1123,Xv=v=>M+(v-56)*s,cxr=PW*610/794,cyr=Yv(330),bh=Yv(640),g0=pat(0,PH,PW,PH-bh,brs);
raw(`q /Pattern cs /P${g0} scn 0 ${f(PH-bh)} ${f(PW)} ${f(bh)} re f Q`);circ(cxr,cyr,300*s,{s:'1 1 1',lw:3*s,a:5});circ(cxr,cyr,230*s,{s:'1 1 1',lw:3*s,a:6});
if(!cust)lgo(PDFKIT.logo,cxr-218.1*s,cyr-207.2*s,.6724*s,[[[0,'#F4F8FE'],[1,'#6EA5E6']],[[0,'#FFFFFF'],[1,'#CFE3FB']]]);
const ly=Yv(60);
if(EVI.__logo){const m=EVI.__logo,hh=34*k,ww=Math.min(150*k,m.w*hh/m.h);box(M,ly,ww+14,hh+14,{f:C.wh,r:8});img('__logo',M+7,ly+7,ww,hh);if(rcf.brand)tx(rbrand,M+ww+28,ly+24*k,13*k,{b:1,c:C.wh})}
else if(rcf.brand)tx(rbrand,M,ly+23*k,13*k,{b:1,c:C.wh});
else lgo(PDFKIT.hor,M,Yv(76.05),.2557*s,{fc:'1 1 1'});
tx('Rapport d’audit',M,Yv(573.5),16*s,{b:1,c:C.bd});
const t1=rttl,fs1=Math.min(482.5*s/wd('Dossier d’Audit',1,2),CW/wd(t1,1,2)),t2=nm||(rcf.title?'':'de votre site web'),fs2=Math.min(fs1,CW/Math.max(1,wd(t2,1,2)));tx(t1,M,Yv(736.7),fs1,{b:2,c:C.ch});if(t2)tx(t2,M,Yv(808.7),fs2,{b:2,c:C.ch});
if(S.site.u)tx(S.site.u,M,Yv(899),Math.min(22*s,CW/wd(S.site.u,1,0)),{c:C.mu});
const fl=35.2*s/wd('DATE',1,1),fv=96.8*s/wd('01 / 01 / 2027',1,0);[[57,'DATE',dt],[266,'SECTIONS',String(keys.length)],...(cust?(rcf.brand?[[526,'ÉDITÉ PAR',rbrand]]:[]):[[526,'CONTACT','contact@lennouille.fr']])].forEach(([x,l,v])=>{tx(l,Xv(x),Yv(970),fl,{b:1,c:C.bl});tx(v,Xv(x),Yv(996.5),Math.min(fv,170*s/wd(v,1,0)),{c:C.ch})});
ln(M,Yv(1018),PW-M,Yv(1018),C.bd,.9);const ffs=340.4*s/wd(FT1,1,0);if(cust){tx('Édité le '+dt,M,Yv(1047.5),ffs,{c:C.mu});tx(keys.length+' section'+(keys.length>1?'s':'')+' · Document de synthèse',M,Yv(1073),ffs,{c:C.mu})}else{tx(FT1,M,Yv(1047.5),ffs,{c:C.mu});tx(FT2,M,Yv(1073),ffs,{c:C.mu})}}
y=TOP;
if(on('syn'))RP.pdfSyn({sect,need,tx,blk,hg,notes,table,empty,M,CW,G,C,get y(){return y},set y(v){y=v}});
const CTX={sect,need,tx,txc,txr,box,circ,ln,raw,f,rr,PH,blk,hg,wrap,wd,hx,enc,C,M,CW,BOT,empty,get y(){return y},set y(v){y=v}};
if(on('persona')){sect('persona','Persona');const pn=S.p.nom||'Persona',sb=[S.p.age,S.p.job].filter(Boolean).join(' · '),bio=hg(S.p.bio,CW-40,9.5),h=76+(bio?bio+16:4);need(h+12);
gc(M,y,CW,h,G.vi);circ(M+38,y+38,22,{f:G.vi.a});txc((pn[0]||'P').toUpperCase(),M+38,y+46,22,{b:1,c:C.wh});tx(pn,M+72,y+34,16,{b:1});if(sb)tx(sb,M+72,y+52,10,{c:C.mu});if(bio)blk(S.p.bio,M+20,y+78,CW-40,9.5,{c:C.mu});y+=h+14;
const cw=(CW-40-28)/2,ph=hg(S.p.pers,CW-40,9.5),h2=48+4*40+(ph?ph+22:6);need(h2+12);gc(M,y,CW,h2,G.vi);tx('Personnalité',M+20,y+26,12,{b:1});
SL.forEach((s,i)=>{const x0=M+20+(i%2)*(cw+28),t0=y+44+Math.floor(i/2)*40,v=+(S.p['s'+i]??50);tx(s[0],x0,t0+8,8,{b:1});txr(s[1],x0+cw,t0+8,8,{b:1});ln(x0,t0+22,x0+cw,t0+22,C.ch,.8);box(x0+(cw-28)*v/100,t0+16,28,12,{f:G.vi.a,r:6})});
if(ph){tx('Précisions',M+20,y+h2-ph-14,8.5,{b:1,c:C.lt});blk(S.p.pers,M+20,y+h2-ph-8,CW-40,9.5,{c:C.mu})}y+=h2+10}
if(on('persona')&&AK.some(([k])=>S.a[k].some(z=>(z.t+z.x).trim()))){sect('about','Profil détaillé');let any=0;AK.forEach(([k,t,c])=>{const it=S.a[k].filter(z=>(z.t+z.x).trim());if(!it.length)return;any=1;need(90);circ(M+5,y+8,4.5,{f:AG[k].a});tx(t,M+16,y+12,12,{b:1});y+=26;notes(it,AG[k]);y+=6});if(!any)empty('Aucune note saisie.')}
const cs=COLS(),hd=['Critère',...cs.map(c=>c.n)],tab=k=>S[k].filter(r=>r.c||Object.values(r.v||{}).some(v=>String(v).trim())).map(r=>[r.c,...cs.map(c=>(r.v||{})[c.id]||'')]);
if(on('em'))EMP.pdf(CTX);if(on('uj'))UJ.pdf(CTX);if(on('uf'))UF.pdf(CTX);
if(on('conc')){sect('conc','Analyse des concurrents');notes([{t:(nm||'Site audité'),x:S.site.u||'Site audité',g:G.bl},...S.conc.filter(x=>x.n||x.u).map(x=>({t:x.n||'Concurrent',x:x.u||''}))],G.ne,2);y+=4;tab('cx').length?table(hd,tab('cx'),{hl:1}):empty('Aucun critère renseigné.')}
if(on('cmp')){sect('cmp','Tableau comparatif');tab('cmp').length?table(hd,tab('cmp'),{hl:1}):empty('Aucun indicateur renseigné.')}
if(on('swot')){sect('swot','Matrice SWOT');quad([{t:'Forces',x:S.sw.s,g:G.bl,l:'S',tag:'Interne'},{t:'Faiblesses',x:S.sw.w,g:G.bl,l:'W',tag:'Interne'},{t:'Opportunités',x:S.sw.o,g:G.am,l:'O',tag:'Externe'},{t:'Menaces',x:S.sw.t,g:G.am,l:'T',tag:'Externe'}],2)}
if(on('pestel')){sect('pestel','Matrice PESTEL');quad([['po','Politique',G.bl,'P'],['ec','Économique',G.bl,'E'],['so','Social',G.am,'S'],['te','Technologique',G.am,'T'],['en','Environnemental',G.gr,'E'],['le','Légal',G.gr,'L'],['op','Opportunités',G.gr,'O'],['me','Menaces',G.am,'M']].map(([k,t,g,l])=>({t,x:S.pe[k],g,l,tag:k=='op'||k=='me'?'Synthèse':''})),2)}
const PC={ne:C.bl,fo:C.db,rv:hx('4FA0EE'),cl:hx('002599'),su:hx('207EDE')},IV=[['',''],['Faible',C.gr],['Modérée',C.am],['Forte',C.rd]],pv=FP.map(q=>+(S.pt[q[0]]||{}).s).filter(n=>n>0),pav=pv.length?pv.reduce((a,b)=>a+b,0)/pv.length:0,ppc=Math.round(pav/3*100),pcol=pav<1.67?C.gr:pav<2.34?C.am:C.rd;
if(on('porter')){sect('porter','Les 5 forces de Porter');
need(60);box(M,y,CW,50,{f:C.bg,s:C.bd,lw:.9,r:10});tx('Intensité concurrentielle globale',M+18,y+22,10,{b:1});txr(pv.length?ppc+' %':'Non noté',M+CW-18,y+23,13,{b:1,c:pv.length?pcol:C.lt});bar(ppc,pcol,M+18,y+32,CW-36);y+=70;
const gx=30,gy=LS?22:32,bw=(CW-2*gx)/3,F=Object.fromEntries(FP.map(q=>[q[0],q])),lv=k=>+(S.pt[k]||{}).s||0,ic=k=>[C.lt,C.gr,C.am,C.rd][lv(k)],SN={ne:'Nouveaux entrants',fo:'Fournisseurs',rv:'Rivalité',cl:'Clients',su:'Substituts'};
const prep=k=>{const d=S.pt[k]||{},cen=k=='rv',w=bw-26,tl=wrap(F[k][1],cen?10.5:9.5,1,w),mx=cen?(LS?5:9):(LS?4:6),xl=String(d.x||'').trim()?wrap(d.x,8.5,0,w):[],ls=xl.length>mx?[...xl.slice(0,mx-1),xl[mx-1].slice(0,-3)+'…']:xl;return{k,tl,ls,cen,h:Math.max(cen?100:80,30+tl.length*(cen?14:13)+22+ls.length*11.9+12)}};
const card=(b,x,t0,h)=>{const k=b.k;gc(x,t0,bw,h,G.bl,8);if(b.cen)box(x,t0,bw,h,{s:C.bl,lw:1.4,r:8});let yy=t0+12;b.tl.forEach(l=>{tx(l,x+14,yy+(b.cen?10:9),b.cen?10.5:9.5,{b:1});yy+=b.cen?14:13});yy+=5;
for(let i=0;i<3;i++)box(x+14+i*21,yy,18,5,{f:i<lv(k)?ic(k):C.bd,r:2.5});tx(lv(k)?IV[lv(k)][0]:'Non noté',x+82,yy+5.5,7.5,{b:1,c:lv(k)?ic(k):C.lt});yy+=14;b.ls.forEach((l,i)=>tx(l,x+14,yy+9+i*11.9,8.5,{c:C.mu}))};
const B=Object.fromEntries(['ne','fo','rv','cl','su'].map(k=>[k,prep(k)])),h1=B.ne.h,h2=Math.max(B.fo.h,B.rv.h,B.cl.h),h3=B.su.h;
if(y>TOP)need(h1+h2+h3+2*gy);const xc=M+bw+gx,xr=M+2*(bw+gx),y1=y,y2=y1+h1+gy,y3=y2+h2+gy,cx=xc+bw/2,ym=y2+h2/2;
card(B.ne,xc,y1,h1);card(B.fo,M,y2,h2);card(B.rv,xc,y2,h2);card(B.cl,xr,y2,h2);card(B.su,xc,y3,h3);
const ar=(x1,t1,x2,t2,k)=>{const L=lv(k),c=ic(k),lw=1.6+L*1.3,hl=11,hw=5+L*1.6,d=Math.hypot(x2-x1,t2-t1),ux=(x2-x1)/d,uy=(t2-t1)/d,bx=x2-ux*hl,by=t2-uy*hl;ln(x1,t1,bx,by,c,lw);poly([[x2,t2],[bx-uy*hw,by+ux*hw],[bx+uy*hw,by-ux*hw]],c)};
ar(cx,y1+h1+4,cx,y2-4,'ne');ar(M+bw+4,ym,xc-4,ym,'fo');ar(xr-4,ym,xc+bw+4,ym,'cl');ar(cx,y3-4,cx,y2+h2+4,'su');
y=y3+h3+24;need(70);
[1,2,3].forEach((l,i)=>{const lx=M+i*92;circ(lx+4,y+6,4,{f:IV[l][1]});tx(IV[l][0],lx+13,y+9.5,8.5,{b:1})});tx('La couleur et l’épaisseur des flèches indiquent l’intensité de la pression exercée sur la rivalité.',M,y+27,7.5,{c:C.lt});y+=46;
const rt=['ne','fo','rv','cl','su'].filter(lv);if(rt.length){const mx=Math.max(...rt.map(lv)),mn=Math.min(...rt.map(lv)),nm2=v=>rt.filter(k=>lv(k)==v).map(k=>SN[k]).join(', '),L=['Pression la plus forte : '+nm2(mx)+' ('+IV[mx][0].toLowerCase()+').'];if(mx!=mn)L.push('Pression la plus faible : '+nm2(mn)+' ('+IV[mn][0].toLowerCase()+').');const hh=36+L.length*14;need(hh+6);gc(M,y,CW,hh,G.bl);tx('À retenir',M+18,y+22,10,{b:1});L.forEach((l,i)=>tx(l,M+18,y+40+i*14,9,{c:C.mu}));y+=hh+6}}
const evOf=z=>(Array.isArray(z.ev)?z.ev:[]).filter(e=>e&&((e.k=='img'&&EVI[e.id])||(e.k=='url'&&URLOK(e.u))));
const noteEv=z=>{const pad=14,gap=12,iw=(CW-2*pad-gap)/2,tw=CW-2*pad,ev=evOf(z),im=ev.filter(e=>e.k=='img'),ur=ev.filter(e=>e.k=='url'),hd=12+hg(z.t,tw,10,{b:1})+(z.t?4:0)+hg(z.x,tw,8.8)+10,ul=e=>(e.c?e.c+' : ':'')+String(e.u).trim();
const lay=mx=>{const rows=[];for(let i=0;i<im.length;i+=2){const row=im.slice(i,i+2).map(e=>{const m=EVI[e.id],s=Math.min(iw/m.w,mx/m.h);return{e,cw:m.w*s,ch:m.h*s,cp:hg(e.c,iw,7.8)}});rows.push({row,h:Math.max(...row.map(r=>r.ch+(r.cp?r.cp+6:0)))+10})}return rows};
let mx=200,rows=lay(mx);const uh=ur.reduce((a,e)=>a+hg(ul(e),tw,8)+6,0),tot=()=>hd+rows.reduce((a,r)=>a+r.h,0)+uh+4,cap=BOT-TOP-30;
while(tot()>cap&&mx>50){mx-=15;rows=lay(mx)}
const H=tot();need(H+12);box(M,y,CW,H,{f:C.bl,r:6});let yy=y+11;if(z.t)yy+=blk(z.t,M+pad,yy,tw,10,{b:1,c:C.wh})+4;yy+=blk(z.x,M+pad,yy,tw,8.8,{c:C.soft});yy+=6;
rows.forEach(r=>{r.row.forEach((c,j)=>{const x=M+pad+j*(iw+gap);box(x-2,yy-2,c.cw+4,c.ch+4,{f:C.wh,r:3});img(c.e.id,x,yy,c.cw,c.ch);if(c.e.c)blk(c.e.c,x,yy+c.ch+5,iw,7.8,{c:C.soft})});yy+=r.h});
ur.forEach(e=>{const t=ul(e),hh=hg(t,tw,8),ww=Math.min(tw,Math.max(...wrap(t,8,0,tw).map(l=>wd(l,8,0))));blk(t,M+pad,yy,tw,8,{c:C.wh});anns.push({p:cur,r:[M+pad,PH-(yy+hh),M+pad+ww,PH-yy],u:String(e.u).trim()});yy+=hh+6});
y+=H+12};
['seo','co','ux'].forEach(k=>{if(!on(k))return;sect(k,LBL[k]);const rt=rated(k),sc=score(k),col=!rt?C.lt:sc>=67?C.gr:sc>=34?C.am:C.rd;need(66);box(M,y,CW,54,{f:C.bg,s:C.bd,lw:.9,r:10});tx(rt?sc+' %':'—',M+18,y+37,26,{b:1,c:col});tx(rt?(S.au[k].some(x=>!x.h&&wt(x)!=1)?'Score global pondéré':'Score global de l’audit'):'Audit non évalué',M+110,y+24,10,{b:1});bar(sc,col,M+110,y+32,CW-130);y+=70;
{const vis=S.au[k].filter(x=>!x.h),wv=vis.some(x=>wt(x)!=1),nt0=x=>x.s===''?{d:-1,l:'Non noté',c:C.lt}:{d:+x.s,l:SC[+x.s+1],c:[C.rd,C.am,C.bl,C.gr][+x.s]};
table(wv?['Critère','Poids','Note','Remarques']:['Critère','Note','Remarques'],vis.map(x=>wv?[x.t,'×'+wt(x),nt0(x),x.n]:[x.t,nt0(x),x.n]),{w:wv?[190,44,100,CW-334]:[210,100,CW-310]})}
const it=S.nt[k].filter(z=>!z.rs&&((z.x||'').trim()||evOf(z).length));if(it.length){need(evOf(it[0]).length?300:60);tx('Constats',M,y+12,12,{b:1});y+=26;let run=[];const fl=()=>{if(run.length)notes(run,{t:C.bl,a:C.bl,s:1});run=[]};it.forEach(z=>evOf(z).length?(fl(),noteEv(z)):run.push(z));fl()}});
if(on('bp'))BP.pdf({sect,need,tx,txc,txr,blk,hg,box,circ,ln,poly,table,empty,gc,C,G,M,CW,get y(){return y},set y(v){y=v}});
if(on('nl'))NL.pdf({sect,need,tx,blk,hg,table,empty,M,CW,noteEv,evOf,get y(){return y},set y(v){y=v}});
if(on('ev'))EVO.pdf({sect,need,tx,txc,txr,table,empty,M,CW,ln,poly,circ,C,get y(){return y},set y(v){y=v}});
const PXC={sect,need,tx,txc,txr,blk,hg,box,circ,ln,poly,wd,table,notes,empty,gc,noteEv,evOf,C,G,M,CW,PW,PH,get y(){return y},set y(v){y=v}};for(const k of ['kw','ch','rg','ra','sus'])if(on(k)&&window.PG&&PG[k]&&PG[k].pdf)PG[k].pdf(PXC);
if(on('prio')){sect('prio','Priorisation');const L=PRS();if(!L.length)empty('Aucune action renseignée.');else{
const PCL={now:C.gr,next:C.bl,later:C.lt,skip:C.am,'':C.lt},QB={now:hx('E3EEFC'),next:hx('F4F8FE'),later:hx('FFFFFF'),skip:hx('FBEFE3')},SZ=Math.min(224,CW*.46),cs=SZ/4,x0=M+36,lx=x0+SZ+26,lw=M+CW-lx;
const gr=['now','next','later','skip',''].map(p=>[p,L.filter(z=>z.ph==p)]).filter(g=>g[1].length),lh=gr.reduce((h,[p,a])=>h+20+a.reduce((s2,z)=>s2+hg(z.n+'. '+z.t,lw-8,8.5)+4,0)+8,0),H=Math.max(SZ+40,lh+4);need(H+10);
[['now',0,0],['next',1,0],['later',0,1],['skip',1,1]].forEach(([p,a,b])=>{box(x0+a*2*cs,y+b*2*cs,2*cs,2*cs,{f:QB[p]});tx(PHS[p],x0+a*2*cs+4,y+b*2*cs+10,5.6,{b:1,c:C.mu})});
for(let k=0;k<=4;k++){ln(x0+k*cs,y,x0+k*cs,y+SZ,C.bd,.5);ln(x0,y+k*cs,x0+SZ,y+k*cs,C.bd,.5)}
IMP.forEach((l,i)=>txr(l,x0-4,y+(3-i)*cs+cs/2+2.5,6.5,{c:C.lt}));EFF.forEach((l,i)=>txc(l,x0+i*cs+cs/2,y+SZ+10,6.5,{c:C.lt}));
tx('IMPACT',M,y+7,6.5,{b:1,c:C.mu});txr('EFFORT',x0+SZ,y+SZ+22,6.5,{b:1,c:C.mu});
const cl={};L.forEach(z=>{if(!z.ph)return;const c=+z.e-1,r=4-+z.i,key=c+'-'+r,k=cl[key]=(cl[key]||0)+1,off=[[.3,.5],[.7,.5],[.3,.82],[.7,.82]][(k-1)%4],px=x0+c*cs+cs*off[0],py=y+r*cs+cs*off[1];circ(px,py,9,{f:PCL[z.ph]});txc(String(z.n),px,py+3,8,{b:1,c:C.wh})});
let ly=y;gr.forEach(([p,a])=>{circ(lx+4,ly+7,4,{f:PCL[p]});tx(PHN[p],lx+14,ly+10,9,{b:1});ly+=20;a.forEach(z=>{ly+=blk(z.n+'. '+z.t,lx+4,ly,lw-8,8.5,{c:C.mu})+4});ly+=8});
y+=H+14;{const nd=L.filter(z=>z.st=='done').length,pc=Math.round(nd/L.length*100);need(50);box(M,y,CW,34,{f:C.bg,s:C.bd,lw:.9,r:8});tx(nd+' / '+L.length+' action(s) terminée(s)',M+14,y+21,9.5,{b:1});bar(pc,C.gr,M+CW*.55,y+13.5,CW*.45-14);y+=48}
table(['N°','Action','Source','Impact','Effort','Statut','Resp.','Échéance'],L.map(z=>[String(z.n),z.t,{pl:1,l:SRCN[z.src]||'Manuelle',c:hx(SRCC[z.src]||'#6B7AA6')},z.i?IMP[+z.i-1]:'—',z.e?EFF[+z.e-1]:'—',STN[z.st]||STN.todo,z.o||'—',z.d?fd(z.d):'—']),{w:[28,CW-388,62,48,54,56,64,76]})}}
if(on('dv')&&window.PG&&PG.dv)PG.dv.pdf(PXC);
if(on('map'))SMAP.pdf(CTX);
if(on('q')){sect('q','Questionnaire');if(!S.q.length)empty('Aucune question.');S.q.forEach((x,i)=>{const ty=x.y||'text',ops=String(x.o||'').split('\n').map(s=>s.trim()).filter(Boolean),lbl=(QT.find(t=>t[0]==ty)||['',''])[1],tw=wd(lbl,7.5,1)+14,hq=hg(x.t||'Question',CW-60-tw-20,10.5,{b:1}),ext=ty=='one'||ty=='multi'?ops.length*16+4:ty=='scale'?34:ty=='yn'?28:34,h=22+Math.max(hq,15)+ext+12;need(h+10);
box(M,y,CW,h,{f:C.bg,s:C.bd,lw:.9,r:10});circ(M+22,y+24,11,{f:C.bl});txc(String(i+1),M+22,y+28,10,{b:1,c:C.wh});const q0=blk(x.t||'Question',M+42,y+13,CW-60-tw-20,10.5,{b:1});pill(lbl,M+CW-14,y+14,C.db);let yy=y+22+Math.max(q0,15)+4;
if(ty=='one'||ty=='multi')ops.forEach(o=>{ty=='one'?circ(M+50,yy+6,4,{s:C.lt,lw:1}):box(M+46,yy+2,8,8,{s:C.lt,lw:1,r:1.5});tx(o,M+62,yy+9,9);yy+=16});
else if(ty=='scale'){for(let n=1;n<=5;n++){circ(M+56+(n-1)*44,yy+12,10,{f:C.wh,s:C.bd,lw:1});txc(String(n),M+56+(n-1)*44,yy+15.5,9,{b:1,c:C.mu})}}
else if(ty=='yn'){['Oui','Non'].forEach((l,j)=>{box(M+46+j*70,yy+2,58,20,{f:C.wh,s:C.bd,lw:1,r:10});txc(l,M+75+j*70,yy+15.5,9,{b:1,c:C.mu})})}
else{box(M+46,yy+2,CW-70,24,{f:C.wh,s:C.bd,lw:1,r:6});tx('Réponse libre',M+56,yy+18,8.5,{c:C.lt})}y+=h+10})}
if(on('amx'))SYN.matrix(CTX);if(on('ack'))SYN.check(CTX);
const mt=[];['seo','co','ux'].forEach(k=>on(k)&&rated(k)&&mt.push([LBL[k],score(k),score(k)>=67?C.gr:score(k)>=34?C.am:C.rd]));if(on('porter')&&pv.length)mt.push(['Pression concurrentielle',ppc,pcol]);
const cnt=[on('conc')&&S.conc.filter(x=>x.n).length&&S.conc.filter(x=>x.n).length+' concurrent(s) analysé(s)',on('persona')&&AK.reduce((n,x)=>n+S.a[x[0]].filter(z=>(z.t+z.x).trim()).length,0)+' note(s) sur le persona',on('map')&&S.map.length+' page(s) au sitemap',on('q')&&S.q.length&&S.q.length+' question(s)'].filter(Boolean);
const RAD=SCN().every(([k])=>on(k))&&SCN().some(([k])=>rated(k)),xh=(mt.length?136:20)+(cnt.length?14:0)+(RAD?250:0);let ys=TOP+96,T=1;toc.forEach(()=>{if(ys+26>BOT){T++;ys=TOP+40}ys+=26});if(ys+xh>BOT)T++;
if(T>1){pgs.splice(2,0,...Array.from({length:T-1},()=>[]));toc.forEach(e=>e.pg+=T-1)}
cur=1;y=TOP;tx('Sommaire',M,y+30,28,{b:2,c:C.ch});tx('Clique sur un titre pour accéder directement à la section.',M,y+58,10,{c:C.mu});y+=96;
toc.forEach((e,i)=>{if(y+26>BOT){cur++;y=TOP;tx('SOMMAIRE (SUITE)',M,y+8,8,{b:1,c:C.bl});y+=40}anns.push({p:cur,r:[M,PH-y-20,M+CW,PH-y+2],d:e.pg});tx(String(i+1).padStart(2,'0'),M,y+13,10,{b:1,c:C.bl});tx(e.t,M+30,y+13,10.5,{b:1});const tw=wd(e.t,10.5,1);raw(`q [1 3] 0 d ${C.bd} RG .8 w ${f(M+30+tw+8)} ${f(PH-y-10)} m ${f(M+CW-26)} ${f(PH-y-10)} l S Q`);txr(String(e.pg+1),M+CW,y+13,10,{c:C.mu});y+=26});
if(y+xh>BOT){cur++;y=TOP}
if(mt.length){y+=22;tx('EN BREF',M,y+8,8,{b:1,c:C.bl});y+=22;const g=12,w=(CW-g*(mt.length-1))/mt.length;mt.forEach(([l,v,c],i)=>{const x=M+i*(w+g);gc(x,y,w,78,{t:C.bg,a:c},10);tx(v+' %',x+14,y+34,22,{b:1,c});tx(l,x+14,y+52,8.5,{c:C.mu});bar(v,c,x+14,y+62,w-28)});y+=92}
if(RAD){y+=4;tx('RADAR DES SCORES',M,y+8,8,{b:1,c:C.bl});y+=14;const R0=78,cx0=M+CW/2,cy0=y+R0+24,V=SCN().map(([k,l])=>({l,v:score(k),on:rated(k)})),nA=V.length,A=V.map((_,i)=>(-90+i*360/nA)*Math.PI/180),pt=(i,r)=>[cx0+Math.cos(A[i])*r,cy0+Math.sin(A[i])*r];
[.25,.5,.75,1].forEach(g=>{for(let i=0;i<nA;i++){const a=pt(i,R0*g),b=pt((i+1)%nA,R0*g);ln(a[0],a[1],b[0],b[1],C.bd,.7)}});
V.forEach((_,i)=>{const p=pt(i,R0);ln(cx0,cy0,p[0],p[1],C.bd,.7)});
const dp=V.map((x,i)=>pt(i,R0*x.v/100));poly(dp,C.soft);dp.forEach((p,i)=>{const q=dp[(i+1)%nA];ln(p[0],p[1],q[0],q[1],C.bl,1.6)});dp.forEach(p=>circ(p[0],p[1],3,{f:C.bl}));
V.forEach((x,i)=>{const p=pt(i,R0+16),co=Math.cos(A[i]),si=Math.sin(A[i]),t=x.l+' '+(x.on?x.v+' %':'—'),yy=p[1]+(si>.25?8:si<-.25?-2:3);Math.abs(co)<.25?txc(t,p[0],yy,8.5,{b:1}):co>0?tx(t,p[0]-4,yy,8.5,{b:1}):txr(t,p[0]+4,yy,8.5,{b:1})});y+=R0*(1+Math.max(...A.map(Math.sin)))+62}
if(cnt.length){y+=(mt.length?0:20);blk(cnt.join('   ·   '),M,y,CW,9,{c:C.mu})}
const N=pgs.length,sc=Math.min(PW/794,PH/1123),Yv=v=>v*PH/1123,fs0=340.4*sc/wd(FT1,1,0);for(let i=1;i<N;i++){cur=i;
if(EVI.__logo){const m=EVI.__logo,hh=18*sc/.75,ww=Math.min(110*sc/.75,m.w*hh/m.h);img('__logo',M,Yv(44),ww,hh);if(rcf.brand)tx(rbrand,M+ww+8,Yv(62),9*sc/.75,{b:1,c:C.bl})}else if(rcf.brand)tx(rbrand,M,Yv(62),11*sc/.75,{b:1,c:C.bl});else lgo(PDFKIT.hor,M,Yv(44),.1788*sc,null);
txr((rcf.title||'Dossier Audit')+(nm?' · '+nm:''),PW-M,Yv(64),12*sc,{c:C.mu});ln(M,Yv(96),PW-M,Yv(96),C.bd,.9);ln(M,Yv(1018),PW-M,Yv(1018),C.bd,.9);
if(cust){tx('Rapport d’audit · '+dt,M,Yv(1047.5),fs0,{c:C.mu})}else{tx(FT1,M,Yv(1047.5),fs0,{c:C.mu});tx(FT2,M,Yv(1073),fs0,{c:C.mu})}
const pn=(i+1)+'/'+N,ps=17*sc,pw=wd(pn,ps,1);txr(pn,PW-M,Yv(1048.6),ps,{b:1,c:C.bl});if(i>T){const sw=wd('Sommaire',9,1),xr=PW-M-pw-16;txr('Sommaire',xr,Yv(1048.6),9,{b:1,c:C.bl});anns.push({p:i,r:[xr-sw-4,PH-Yv(1048.6)-3,xr+4,PH-Yv(1048.6)+11],d:1})}}
let out='%PDF-1.4\n';const off=[],put=s=>{off.push(out.length);out+=off.length+' 0 obj\n'+s+'\nendobj\n'};
put('<</Type/Catalog/Pages 2 0 R>>');put('<</Type/Pages/Kids['+pgs.map((_,i)=>(6+2*i)+' 0 R').join(' ')+']/Count '+N+'>>');
const FB=2*N+5+anns.length+IMU.length,FTG=['AAAAAA','BAAAAA','CAAAAA'],fdt=j=>{const F=PDFKIT.fonts[j];return'<</Type/Font/Subtype/TrueType/BaseFont/'+FTG[j]+'+'+F.n+'/FirstChar 32/LastChar 255/Widths['+F.w.join(' ')+']/FontDescriptor '+(FB+2*j)+' 0 R/Encoding/WinAnsiEncoding>>'};put(fdt(0));put(fdt(1));
const AI=pgs.map(()=>[]);anns.forEach((a,j)=>AI[a.p].push(j));
const IL=IMU.slice(),XO=IL.length?'/XObject<<'+IL.map((id,n)=>'/Im'+(n+1)+' '+(2*N+5+anns.length+n)+' 0 R').join('')+'>>':'';
pgs.forEach((c,i)=>{const s=K==1?c.join('\n'):'q '+K.toFixed(5)+' 0 0 '+K.toFixed(5)+' 0 0 cm\n'+c.join('\n')+'\nQ';put('<</Length '+s.length+'>>\nstream\n'+s+'\nendstream');put('<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+f(MW)+' '+f(MH)+']/Resources<</Font<</F1 3 0 R/F2 4 0 R/F3 '+(FB+6)+' 0 R>>'+(PAT.length?'/Pattern<<'+PAT.map((_,j)=>'/P'+(j+1)+' '+(FB+7+j)+' 0 R').join('')+'>>':'')+XO+'/ExtGState<</G1<</ca .09>>/G2<</ca .13>>/G3<</ca .07/CA .07>>/G4<</CA .28>>/G5<</CA .1>>/G6<</CA .26>>>>>>/Contents '+(5+2*i)+' 0 R'+(AI[i].length?'/Annots['+AI[i].map(j=>(2*N+5+j)+' 0 R').join(' ')+']':'')+'>>')});anns.forEach(a=>put('<</Type/Annot/Subtype/Link/Rect['+a.r.map(v=>f(v*K)).join(' ')+']/Border[0 0 0]'+(a.u?'/A<</S/URI/URI('+enc(a.u)+')>>':'/Dest['+(6+2*a.d)+' 0 R/XYZ 0 '+f(MH)+' 0]')+'>>'));
IL.forEach(id=>{const m=EVI[id];put('<</Type/XObject/Subtype/Image/Width '+m.w+'/Height '+m.h+'/ColorSpace/'+m.cs+'/BitsPerComponent 8/Filter/DCTDecode/Length '+m.bin.length+'>>\nstream\n'+m.bin+'\nendstream')});
PDFKIT.fonts.forEach((F,j)=>{put('<</Type/FontDescriptor/FontName/'+FTG[j]+'+'+F.n+'/Flags 32/FontBBox['+F.bbox.join(' ')+']/ItalicAngle 0/Ascent '+F.asc+'/Descent '+F.desc+'/CapHeight '+F.cap+'/StemV '+F.stem+'/FontFile2 '+(FB+2*j+1)+' 0 R>>');const bn=atob(F.d);put('<</Length '+bn.length+'/Length1 '+F.l+'/Filter/FlateDecode>>\nstream\n'+bn+'\nendstream')});put(fdt(2));
const sfn=st=>{const c=h=>hx(h=='white'?'#FFFFFF':h),e=(a,b)=>'<</FunctionType 2/Domain[0 1]/C0['+c(a)+']/C1['+c(b)+']/N 1>>';return st.length==2?e(st[0][1],st[1][1]):'<</FunctionType 3/Domain[0 1]/Functions['+st.slice(1).map((q,i)=>e(st[i][1],q[1])).join('')+']/Bounds['+st.slice(1,-1).map(q=>q[0]).join(' ')+']/Encode['+st.slice(1).map(()=>'0 1').join(' ')+']>>'};
PAT.forEach(p=>put('<</PatternType 2/Matrix['+K.toFixed(5)+' 0 0 '+K.toFixed(5)+' 0 0]/Shading<</ShadingType 2/ColorSpace/DeviceRGB/Coords['+[p.x1,p.y1,p.x2,p.y2].map(f).join(' ')+']/Function '+sfn(p.st)+'/Extend[true true]>>>>'));
const xr=out.length;out+='xref\n0 '+(off.length+1)+'\n0000000000 65535 f \n'+off.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<</Size '+(off.length+1)+'/Root 1 0 R/Info<</Title(Audit UX)/Producer(Lennouille)>>>>\nstartxref\n'+xr+'\n%%EOF';
const bytes=new Uint8Array(out.length);for(let i=0;i<out.length;i++)bytes[i]=out.charCodeAt(i);
const blob=new Blob([bytes],{type:'application/pdf'}),name='audit-ux-'+new Date().toISOString().slice(0,10)+'.pdf',dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;
if(dl)await dl.save({filename:name,data:blob});
else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
st.textContent='PDF prêt'
}catch(e){if(e&&e.code=='declined'){st.textContent='Export annulé';return}console.error(e);st.textContent='Échec du PDF, impression…';let ps=document.getElementById('pgstyle');if(!ps){ps=document.createElement('style');ps.id='pgstyle';document.head.appendChild(ps)}ps.textContent='@page{size:'+(S.fm||'A4')+' '+(S.or=='l'?'landscape':'portrait')+'}';print()}
}
const EXG=[['Rapport',[['syn','Synthèse et constats clés']]],['Analyse UX',[['persona','Persona et profil détaillé']]],['Parcours & usages',[['em','Carte d’empathie'],['uj','Parcours utilisateur'],['uf','User flow']]],['Benchmarking',[['conc','Concurrents'],['cmp','Tableau comparatif'],['swot','Matrice SWOT'],['pestel','Matrice PESTEL'],['porter','Les 5 forces de Porter'],['seo','Audit SEO'],['co','Audit Contenu'],['ux','Audit UX'],['bp','Personnalité de marque'],['nl','Heuristiques de Nielsen'],['sus','Score SUS'],['ra','Checklist RGAA'],['rg','Conformité RGPD'],['kw','Mots-clés cibles'],['ch','Palette et typographies']]],['Outils annexes',[['prio','Priorisation'],['dv','Devis'],['ev','Évolution'],['map','Sitemap'],['q','Questionnaire']]],['Synthèse automatique',[['amx','Matrice de priorisation'],['ack','Checklist des améliorations']]]];
const EXK=EXG.flatMap(g=>g[1].map(x=>x[0])),ex=()=>S.ex||(S.ex=EXK.slice());
function exSync(){const n=ex().length;$('#exn').textContent=n+' / '+EXK.length+' sélectionné(s)';$('#exall').textContent=n==EXK.length?'Tout désélectionner':'Tout sélectionner';$('#exgo').disabled=!n}
function exRender(){const e=ex();$('#exb').innerHTML=EXG.map(([g,l])=>`<fieldset><legend>${g}</legend>${l.map(([k,t])=>`<label class="ck"><input type="checkbox" data-e="${k}"${e.includes(k)?' checked':''}><span>${t}</span></label>`).join('')}</fieldset>`).join('');exSync()}
function openEx(){exRender();document.querySelectorAll('input[name=or]').forEach(r=>r.checked=r.value==(S.or||'p'));document.querySelectorAll('input[name=fm]').forEach(r=>r.checked=r.value==(S.fm||'A4'));$('#ex').showModal()}
function exAct(a){const d=$('#ex');if(a=='cancel')return d.close();if(a=='all'){S.ex=ex().length==EXK.length?[]:EXK.slice();save();return exRender()}if(a=='go'){const k=ex().slice();d.close();exportPDF(k)}}
document.addEventListener('change',e=>{if(e.target.name=='fm'){S.fm=['A3','A5'].includes(e.target.value)?e.target.value:'A4';save();return}if(e.target.name=='or'){S.or=e.target.value=='l'?'l':'p';save();return}const k=e.target.dataset&&e.target.dataset.e;if(!k)return;const a=ex();S.ex=e.target.checked?(a.includes(k)?a:[...a,k]):a.filter(x=>x!=k);save();exSync()});
$('#ex').addEventListener('click',e=>{if(e.target===e.currentTarget)e.currentTarget.close()});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
if(b.dataset.m)return mAct(b);
if('p' in b.dataset)return openEx();if(b.dataset.x)return exAct(b.dataset.x);if(b.dataset.s){show(b.dataset.s);if(b.dataset.f)focusFirst();return}
if(!b.dataset.a)return;if(/^ev/.test(b.dataset.a))return evAct(b);const[op,p,i,d]=b.dataset.a.split(':'),arr=get(p);
if(op=='add')arr.push(ADD(p));
else if(op=='del')arr.splice(+i,1);
else if(op=='mv'){const j=+i+ +d;if(j<0||j>=arr.length)return;[arr[i],arr[j]]=[arr[j],arr[i]]}
else if(op=='imp'){['seo','co','ux'].forEach(k=>S.nt[k].forEach(z=>{const t=(z.t||'').trim();if(t&&!z.rs&&!arr.some(a=>a.t==t&&a.src==k))arr.push({t,i:'',e:'',src:k,o:'',d:'',st:'todo'})}))}
else if(op=='tag')arr[i].x=(arr[i].x?arr[i].x+'\n':'')+d+' : ';
else if(op=='ind')arr[i].d=Math.max(0,Math.min(5,arr[i].d+ +d));
else if(op=='hid')arr[i].h=!arr[i].h;
else if(op=='flt')PF=p;
else if(op=='tpl'){applyTpl();return}
show(cur,1);if(op=='del'&&/^nt\./.test(p))setTimeout(gcImages,300)});
document.addEventListener('input',e=>{const t=e.target,k=t.dataset.k;if(!k)return;set(k,t.value);save();
if(t.tagName=='TEXTAREA'){t.style.height='auto';t.style.height=t.scrollHeight+'px'}else if(t.tagName=='SELECT')show(cur,1)});

addEventListener('scroll',()=>{const h=document.documentElement;$('#rp').style.width=(h.scrollTop/((h.scrollHeight-h.clientHeight)||1)*100)+'%'},{passive:true});
addEventListener('beforeprint',()=>{main.innerHTML=Object.keys(R).map(k=>`<section class="ps">${page(k)}</section>`).join('');main.querySelectorAll('details').forEach(d=>d.open=true);fit();hydrate()});
addEventListener('afterprint',()=>show(cur,1));
$('#rst').onclick=e=>{const b=e.target;if(b.dataset.c){S=DEF();delete b.dataset.c;b.textContent='Réinitialiser';show('dash');setTimeout(gcImages,300)}else{b.dataset.c=1;b.textContent='Confirmer ?';setTimeout(()=>{delete b.dataset.c;b.textContent='Réinitialiser'},3000)}};
/* ---- Mes audits : liste, duplication, renommage, export / import JSON ---- */
const DAY=864e5,BK_DAYS=7,BK_FIRST_DAYS=2,curMeta=()=>IX.list.find(a=>a.id==IX.cur);
const ago=t=>{const s=(Date.now()-t)/1e3,m=s/60,h=m/60,d=h/24;return s<90?'à l’instant':m<60?'il y a '+Math.round(m)+' min':h<24?'il y a '+Math.round(h)+' h':d<2?'hier':d<60?'il y a '+Math.floor(d)+' jours':'il y a '+Math.floor(d/30)+' mois'};
const needBk=m=>!!m&&m.u>m.c+12e4&&(m.b?m.u>m.b&&Date.now()-m.b>BK_DAYS*DAY:Date.now()-m.c>BK_FIRST_DAYS*DAY);
const bk=()=>{const m=curMeta(),l=$('#bkline'),bar=$('#bkbar');if(!m||!l)return;const need=needBk(m);l.textContent='Sauvegarde : '+(m.b?ago(m.b):'jamais');l.classList.toggle('warn',need);let hid=0;try{hid=sessionStorage.getItem('uxaudit.bkx.'+m.id)}catch(e){}const show=need&&!hid;bar.classList.toggle('Hidden',!show);if(show)$('#bktxt').textContent=m.b?'Dernière sauvegarde '+ago(m.b)+'. Ton audit a changé depuis.':'Cet audit n’a jamais été sauvegardé dans un fichier. Une sauvegarde .json le protège si tu vides le cache du navigateur.'};
const D=t=>new Date(t).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}),slug=t=>String(t||'audit').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'audit';
const sw=()=>{const m=IX.list.find(a=>a.id==IX.cur);$('#asw .nm').textContent=m?m.name:'';if(typeof bk=='function')bk()},persist=()=>{try{localStorage.setItem(IDX,JSON.stringify(IX))}catch(e){}};
const uniq=(n,ex)=>{const b=String(n).trim()||'Audit';let t=b,i=2;while(IX.list.some(a=>a.id!=ex&&a.name==t))t=b+' ('+i++ +')';return t};
const mgr=o=>{const L=IX.list.slice().sort((a,b)=>b.u-a.u);$('#mgre').textContent='';$('#mgrm').textContent='';$('#mgrb').innerHTML=L.map(a=>`<div class="AudRow${a.id==IX.cur?' on':''}"><div class="AudNm"><b>${esc(a.name)}</b><small>${a.id==IX.cur?'Ouvert · ':''}Modifié le ${D(a.u)} · ${a.b?'sauvegardé '+ago(a.b):'jamais sauvegardé'}</small></div><div class="AudAct">${a.id==IX.cur?'':`<button class="Ghost" data-m="open:${a.id}">Ouvrir</button>`}<button class="Ghost" data-m="ren:${a.id}">Renommer</button><button class="Ghost" data-m="dup:${a.id}">Dupliquer</button><button class="Ghost" data-m="exp:${a.id}">Exporter</button>${IX.list.length>1?`<button class="Ghost" data-m="del:${a.id}">Supprimer</button>`:''}</div></div>`).join('');if(o&&!$('#mgr').open)$('#mgr').showModal()};
Object.entries(window.PG||{}).forEach(([k,v])=>{META[k]=v.meta;LBL[k]=v.label;GRP[k]=v.group;R[k]=()=>v.page()});
const openAudit=id=>{save();IX.cur=id;persist();S=load(id);fixS();show(S.cur&&R[S.cur]?S.cur:'dash');sw();mgr()};
const newAudit=(name,data)=>{const id=uid();IX.list.push({id,name:uniq(name),c:Date.now(),u:Date.now(),b:0});try{localStorage.setItem(PFX+id,JSON.stringify(data||DEF()))}catch(e){}persist();return id};
const dupAudit=id=>{save();const m=IX.list.find(a=>a.id==id);newAudit(m.name+' (copie)',JSON.parse(JSON.stringify(id==IX.cur?S:load(id))));mgr()};
const delAudit=id=>{if(IX.list.length<2)return;IX.list=IX.list.filter(a=>a.id!=id);try{localStorage.removeItem(PFX+id)}catch(e){}if(window.EVO)EVO.delSnaps(id);if(IX.cur==id){IX.cur=IX.list[0].id;S=load(IX.cur);fixS();show('dash')}persist();sw();mgr();setTimeout(gcImages,300)};
const dl=(name,text,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
const expJSON=async id=>{if(id==IX.cur)save();const m=IX.list.find(a=>a.id==id),dat=id==IX.cur?S:load(id),imgs={};for(const k of [...evIds(dat),...(window.EVO?EVO.snapIds(id):[])]){try{const r=await IDB.get(k);if(r&&r.blob)imgs[k]={d:await b2d(r.blob),w:r.w,h:r.h}}catch(e){}}m.b=Date.now();persist();dl('lennaudits-'+slug(m.name)+'-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify({app:'LennAudits',version:3,exported:new Date().toISOString(),name:m.name,data:dat,images:imgs,snaps:window.EVO?EVO.snaps(id):[]},null,1),'application/json');$('#st').textContent='Sauvegarde téléchargée';bk();if($('#mgr').open)mgr()};
const sane=d=>{const B=DEF(),o={};for(const k in B){const v=d&&d[k],b=B[k];o[k]=v!==undefined&&v!==null&&Array.isArray(v)==Array.isArray(b)&&typeof v==typeof b?v:b}return o};
let PEND=null,UNDO=null;
const isE=v=>v===''||v==null||(Array.isArray(v)&&!v.length)||(typeof v=='object'&&!Array.isArray(v)&&!Object.keys(v).length),nz=t=>String(t==null?'':t).trim().toLowerCase(),arr=v=>Array.isArray(v)?v:[];
/* Fusion de B dans A. mode « fill » : ne remplace rien ; mode « replace » : le fichier l'emporte sur les champs différents. */
const mergeAudit=(A,B,mode)=>{const st={add:0,fill:0,same:0};
const obj=(a,b)=>{if(!b||typeof b!='object')return;for(const k in b){const x=a[k],y=b[k];if(y&&typeof y=='object'&&!Array.isArray(y)){if(!x||typeof x!='object'||Array.isArray(x))a[k]={};obj(a[k],y)}else if(isE(y)){}else if(isE(x)){a[k]=y;st.fill++}else if(JSON.stringify(x)==JSON.stringify(y))st.same++;else if(mode=='replace'){a[k]=y;st.fill++}}};
const list=(a,b,key)=>{const have=new Set(a.map(x=>nz(key(x))).filter(Boolean));arr(b).forEach(y=>{const k=nz(key(y));if(!k)return;if(have.has(k))st.same++;else{a.push(y);have.add(k);st.add++}})};
['p','site','sw','pe','pt','bp','nl','rp','kw','ch','rg','ra','sus','dv'].forEach(k=>obj(A[k],B[k]));
Object.values(window.PG||{}).forEach(v=>v.merge&&v.merge(A,B,st));
arr(B.nl&&B.nl.items).forEach((y,i)=>{const x=((A.nl||{}).items||[])[i];if(!x||!y)return;obj(x,{s:y.s,n:y.n});arr(y.ev).forEach(e=>{x.ev=arr(x.ev);if(x.ev.length<EVM&&!x.ev.some(z=>JSON.stringify(z)==JSON.stringify(e))){x.ev.push(e);st.add++}})});
['a','nt'].forEach(g=>{for(const k in (B[g]||{})){A[g][k]=arr(A[g][k]).filter(x=>nz(x.t)||nz(x.x));list(A[g][k],B[g][k],x=>x.t+'|'+x.x);if(!A[g][k].length)A[g][k]=[N('')]}});
for(const k in (B.au||{})){A.au[k]=arr(A.au[k]);arr(B.au[k]).forEach(y=>{const x=A.au[k].find(z=>nz(z.t)==nz(y.t));if(!x){A.au[k].push(y);st.add++}else obj(x,{s:y.s,n:y.n})})}
const idMap={me:'me'};A.conc=arr(A.conc).filter(x=>nz(x.n)||nz(x.u));
arr(B.conc).forEach(y=>{if(!nz(y.n)&&!nz(y.u))return;const x=A.conc.find(z=>(nz(y.n)&&nz(z.n)==nz(y.n))||(nz(y.u)&&nz(z.u)==nz(y.u)));if(x){idMap[y.id]=x.id;obj(x,{u:y.u});st.same++}else{const id=A.conc.some(z=>z.id==y.id)?uid():y.id;idMap[y.id]=id;A.conc.push({id,n:y.n||'',u:y.u||''});st.add++}});
if(!A.conc.length)A.conc=[{id:uid(),n:'',u:''}];
['cx','cmp'].forEach(g=>arr(B[g]).forEach(y=>{if(!nz(y.c))return;const nv={};for(const id in (y.v||{}))if(idMap[id])nv[idMap[id]]=y.v[id];const x=A[g].find(z=>nz(z.c)==nz(y.c));if(!x){A[g].push({c:y.c,v:nv});st.add++}else{x.v=x.v||{};obj(x.v,nv)}}));
list(A.map,B.map,x=>x.t);list(A.q,B.q,x=>x.t+'|'+x.y);list(A.pr,B.pr,x=>x.t+'|'+(x.src||''));
return st};
const impJSON=async f=>{const st=$('#st');try{if(f.size>80e6)throw 0;const j=JSON.parse(await f.text());if(!j||j.app!='LennAudits'||!j.data||typeof j.data!='object')throw 0;PEND={name:j.name||f.name.replace(/\.json$/i,'')||'Audit importé',data:sane(j.data),file:f.name,images:j.images&&typeof j.images=='object'&&!Array.isArray(j.images)?j.images:{},snaps:Array.isArray(j.snaps)?j.snaps:[]};$('#mrgf').textContent='Fichier : '+f.name+' — audit « '+PEND.name+' »';$('#mrgcur').textContent='« '+curMeta().name+' »';document.querySelector('#mrg input[value=new]').checked=true;$('#mrg').showModal()}catch(e){st.textContent='Fichier non reconnu';$('#mgre').textContent='Ce fichier n’est pas une sauvegarde LennAudits valide.';if(!$('#mgr').open)$('#mgr').showModal()}};
const doImport=async()=>{if(!PEND)return;const mode=document.querySelector('#mrg input[name=mrgm]:checked').value,P=PEND;PEND=null;$('#mrg').close();await putImgs(P.images);
if(mode=='new'){const id=newAudit(P.name,P.data);if(window.EVO)EVO.putSnaps(id,P.snaps);openAudit(id);$('#st').textContent='Audit importé';mgr(true);return}
save();UNDO={id:IX.cur,data:JSON.parse(JSON.stringify(S))};const r=mergeAudit(S,P.data,mode);fixS();save();show(S.cur&&R[S.cur]?S.cur:'dash');mgr(true);
$('#mgrm').innerHTML=esc(r.add+' élément(s) ajouté(s), '+r.fill+' champ(s) '+(mode=='replace'?'remplacé(s) ou complété(s)':'complété(s)')+', '+r.same+' déjà présent(s).')+' <button class="Ghost" data-m="undo">Annuler la fusion</button>';$('#st').textContent='Fusion terminée'};
const undoMerge=()=>{if(!UNDO||UNDO.id!=IX.cur){$('#mgrm').textContent='';return}S=UNDO.data;UNDO=null;fixS();save();show(S.cur&&R[S.cur]?S.cur:'dash');mgr();$('#mgrm').textContent='Fusion annulée.'};
const mAct=b=>{const[op,id]=b.dataset.m.split(':');
if(op=='mgr')return mgr(true);if(op=='close')return $('#mgr').close();if(op=='new')return openAudit(newAudit('Audit '+(IX.list.length+1)));if(op=='import')return $('#impf').click();if(op=='jsonx')return expJSON(IX.cur);if(op=='mrgx'){PEND=null;return $('#mrg').close()}if(op=='mrgok')return doImport();if(op=='undo')return undoMerge();if(op=='bklater'){try{sessionStorage.setItem('uxaudit.bkx.'+IX.cur,'1')}catch(e){}return bk()}
if(op=='open')return openAudit(id);if(op=='dup')return dupAudit(id);if(op=='exp')return expJSON(id);
if(op=='del'){if(!b.dataset.c){b.dataset.c=1;b.textContent='Confirmer ?';setTimeout(()=>{if(b.isConnected){delete b.dataset.c;b.textContent='Supprimer'}},3000);return}return delAudit(id)}
if(op=='ren'){const m=IX.list.find(a=>a.id==id),n=b.closest('.AudRow').querySelector('.AudNm');n.innerHTML=`<input class="AudIn" value="${esc(m.name)}" data-r="${id}" maxlength="60" aria-label="Nom de l’audit"><small>Entrée pour valider</small>`;const i=n.querySelector('input');i.focus();i.select()}};
document.addEventListener('keydown',e=>{if(e.target.classList&&e.target.classList.contains('AudIn')&&e.key=='Enter'){e.preventDefault();e.target.blur()}});
document.addEventListener('focusout',e=>{const t=e.target;if(t.classList&&t.classList.contains('AudIn')){const m=IX.list.find(a=>a.id==t.dataset.r),v=t.value.trim();if(m&&v&&v!=m.name){m.name=uniq(v,m.id);persist()}sw();mgr()}});
$('#mgr').addEventListener('click',e=>{if(e.target===e.currentTarget)e.currentTarget.close()});
$('#impf').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)impJSON(f)});
show(S.cur&&R[S.cur]?S.cur:'dash');sw();
setTimeout(gcImages,4000);
