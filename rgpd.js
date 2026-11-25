/* ---- Conformité RGPD de base : mentions légales, politique de confidentialité, cookies, bandeau, traceurs, formulaires ----
   La détection lit le HTML de la page (liens, gestionnaires de consentement connus, traceurs courants, formulaires).
   Elle ne voit pas ce qui se déclenche après le chargement ni ce que le bandeau bloque réellement : les résultats sont des indices à vérifier.
   Données dans S.rg : {s : statut choisi par point, n : remarques, auto : dernière analyse {at, url, items, trk}}. */
(()=>{
window.PG=window.PG||{};
const PAT={mentions:/mentions?\s*l[ée]gales?|legal[-\s]?notice|mentions-legales/i,privacy:/confidentialit[ée]|privacy|donn[ée]es\s+personnelles|rgpd|gdpr|protection\s+des\s+donn[ée]es/i,cookies:/cookies?|traceurs?/i,cgv:/conditions\s+g[ée]n[ée]rales|\bcgv\b|\bcgu\b|\bterms\b/i};
const CMPS=[['Cookiebot',/cookiebot/i],['OneTrust',/onetrust|optanon/i],['Axeptio',/axeptio/i],['Tarteaucitron',/tarteaucitron/i],['Didomi',/didomi/i],['Iubenda',/iubenda/i],['Complianz',/complianz|cmplz/i],['Quantcast Choice',/quantcast|qc-cmp/i],['CookieYes',/cookieyes|cky-consent/i],['Osano',/osano/i],['Klaro',/klaro/i],['Orejime',/orejime/i],['Termly',/termly/i],['Usercentrics',/usercentrics/i],['Cookie Consent',/cookieconsent|cc-window|cookie-law-info|cookie-?notice/i]];
/* kind : a = analytique ou publicitaire, t = gestionnaire de balises, m = mesure d'audience auto-hébergeable, e = contenu intégré tiers */
const TRK=[['Google Analytics',/google-analytics\.com|googletagmanager\.com\/gtag|\bgtag\s*\(|\bga\s*\(\s*['"]create['"]/i,'a'],['Google Tag Manager',/googletagmanager\.com\/gtm\.js|googletagmanager\.com\/ns\.html/i,'t'],['Meta Pixel',/connect\.facebook\.net|\bfbq\s*\(|facebook\.com\/tr/i,'a'],['Hotjar',/hotjar\.com/i,'a'],['Microsoft Clarity',/clarity\.ms/i,'a'],['LinkedIn Insight',/snap\.licdn\.com|px\.ads\.linkedin\.com/i,'a'],['TikTok Pixel',/analytics\.tiktok\.com/i,'a'],['Google Ads / DoubleClick',/googleadservices\.com|doubleclick\.net|googlesyndication\.com|adsbygoogle/i,'a'],['HubSpot',/js\.hs-scripts\.com|hs-analytics/i,'a'],['Matomo',/matomo|piwik/i,'m'],['YouTube',/youtube\.com\/embed|youtube\.com\/iframe_api/i,'e'],['Vimeo',/player\.vimeo\.com/i,'e'],['X / Twitter',/platform\.twitter\.com|twitter\.com\/widgets/i,'e'],['Pinterest',/assets\.pinterest\.com|pinimg\.com/i,'e'],['Google Maps',/maps\.googleapis\.com|google\.com\/maps\/embed/i,'e']];
const KL={a:'Analytique ou publicitaire',t:'Gestionnaire de balises',m:'Mesure d’audience',e:'Contenu intégré'};
const ITEMS=[
{k:'mentions',l:'Mentions légales',a:1,d:'Une page de mentions légales est accessible depuis le site.'},
{k:'privacy',l:'Politique de confidentialité',a:1,d:'Une politique de confidentialité décrit les données collectées, les finalités et les droits des personnes.'},
{k:'cookies',l:'Information sur les cookies',a:1,d:'Les traceurs utilisés sont expliqués (page dédiée ou section de la politique).'},
{k:'cmp',l:'Bandeau de consentement',a:1,d:'Un bandeau recueille le choix de l’internaute avant les traceurs soumis à consentement.'},
{k:'trk',l:'Traceurs chargés avant consentement',a:1,d:'Aucun traceur soumis à consentement n’est déposé avant l’accord de l’internaute.'},
{k:'forms',l:'Formulaires et données personnelles',a:1,d:'Chaque formulaire qui collecte des données informe de leur usage et renvoie à la politique de confidentialité.'},
{k:'cgv',l:'Conditions générales (si vente en ligne)',a:1,d:'Conditions générales de vente ou d’utilisation accessibles.'},
{k:'refus',l:'Refuser aussi simple qu’accepter',a:0,d:'Le bandeau propose un bouton de refus aussi visible que celui d’acceptation.'},
{k:'droits',l:'Exercice des droits',a:0,d:'Un contact ou un formulaire permet d’exercer ses droits d’accès, de rectification et de suppression.'},
{k:'duree',l:'Durées de conservation',a:0,d:'Les durées de conservation des données sont indiquées.'},
{k:'soustraitants',l:'Sous-traitants et transferts hors UE',a:0,d:'Les sous-traitants sont encadrés par contrat et les transferts hors Union européenne sont maîtrisés.'},
{k:'registre',l:'Registre des traitements',a:0,d:'Un registre des activités de traitement existe et est tenu à jour.'}];
const SL={ok:'Conforme',warn:'À vérifier',ko:'Non conforme',na:'Sans objet'};
const SO=[['','Selon l’analyse'],['ok','Conforme'],['warn','À vérifier'],['ko','Non conforme'],['na','Sans objet']];

function detect(d,html,qa){
const A=qa('a[href]'),find=re=>{for(const a of A){const t=((a.textContent||'')+' '+(a.getAttribute('href')||'')+' '+(a.getAttribute('title')||'')).slice(0,300);if(re.test(t))return a.getAttribute('href')||'#'}return ''};
const legal={mentions:find(PAT.mentions),privacy:find(PAT.privacy),cookies:find(PAT.cookies),cgv:find(PAT.cgv)};
const h=String(html).slice(0,500000);let cmp='';for(const[n,re]of CMPS)if(re.test(h)){cmp=n;break}
const banner=!!cmp||qa('[id],[class]').some(e=>/(cookie|consent|gdpr|rgpd)/i.test((e.id||'')+' '+(typeof e.className=='string'?e.className:'')));
const els=[...qa('script'),...qa('iframe'),...qa('img[src]'),...qa('link[href]')],trk=[];
TRK.forEach(([n,re,kind])=>{let seen=false,direct=false;els.forEach(e=>{const tag=e.tagName.toLowerCase(),src=e.getAttribute('src')||e.getAttribute('href')||'',body=tag=='script'&&!src?(e.textContent||'').slice(0,3000):'',txt=src+' '+body;if(!re.test(txt))return;if(n=='YouTube'&&/youtube-nocookie/i.test(txt))return;seen=true;
const type=(e.getAttribute('type')||'').toLowerCase(),defer=tag=='script'?(type=='text/plain'||e.hasAttribute('data-cookieconsent')||e.hasAttribute('data-category')||e.hasAttribute('data-cookiecategory')||e.hasAttribute('data-cookiename')||e.hasAttribute('data-type')):false;if(!defer&&(tag=='script'||tag=='iframe'||tag=='img'))direct=true});
if(seen)trk.push({n,kind,direct})});
const forms=qa('form').filter(f=>!(f.getAttribute('role')=='search')&&!f.querySelector('input[type=search]')),perso=forms.filter(f=>[...f.querySelectorAll('input,textarea')].some(i=>/^(email|tel)$/i.test(i.getAttribute('type')||'')||/(mail|nom|name|tel|phone|prenom|prénom)/i.test(i.getAttribute('name')||i.getAttribute('id')||''))),
sans=perso.filter(f=>!f.querySelector('input[type=checkbox]')&&!/(donn[ée]es personnelles|rgpd|confidentialit|consentement|traitement de vos donn)/i.test(f.textContent||'')&&![...f.querySelectorAll('a[href]')].some(a=>PAT.privacy.test((a.textContent||'')+' '+(a.getAttribute('href')||''))));
return{legal,cmp:{name:cmp,banner},trk,forms:{n:forms.length,perso:perso.length,sans:sans.length}}}

function evalItems(r){const it={},T=r.trk.filter(t=>t.kind!='e'||true),soumis=T.filter(t=>t.kind=='a'||t.kind=='t'||t.kind=='e'),has=soumis.length>0;
it.mentions=r.legal.mentions?{s:'ok',d:'lien trouvé : '+r.legal.mentions}:{s:'ko',d:'aucun lien vers des mentions légales détecté'};
it.privacy=r.legal.privacy?{s:'ok',d:'lien trouvé : '+r.legal.privacy}:{s:'ko',d:'aucun lien vers une politique de confidentialité détecté'};
it.cookies=has?(r.legal.cookies||r.legal.privacy?{s:'ok',d:'lien trouvé : '+(r.legal.cookies||r.legal.privacy)}:{s:'ko',d:'des traceurs sont présents mais aucune information sur les cookies n’est liée'}):{s:'na',d:'aucun traceur soumis à consentement détecté'};
it.cmp=has?(r.cmp.name||r.cmp.banner?{s:'ok',d:r.cmp.name?'gestionnaire détecté : '+r.cmp.name:'élément de type bandeau détecté (à vérifier)'}:{s:'ko',d:'des traceurs sont présents mais aucun bandeau de consentement n’est détecté'}):{s:'na',d:'aucun traceur soumis à consentement détecté'};
const dir=soumis.filter(t=>t.direct);
it.trk=dir.length?{s:r.cmp.name||r.cmp.banner?'warn':'ko',d:dir.map(t=>t.n).join(', ')+(r.cmp.name||r.cmp.banner?' : présent(s) dans le HTML sans marqueur de consentement, vérifie que le bandeau les bloque bien':' : chargé(s) sans bandeau de consentement')}:{s:'ok',d:has?'traceurs présents mais conditionnés au consentement':'aucun traceur détecté'};
it.forms=r.forms.perso?(r.forms.sans?{s:'ko',d:r.forms.sans+' formulaire(s) sur '+r.forms.perso+' sans mention des données personnelles ni case de consentement'}:{s:'ok',d:r.forms.perso+' formulaire(s) avec mention ou consentement'}):{s:'na',d:'aucun formulaire collectant des données détecté'};
it.cgv=r.legal.cgv?{s:'ok',d:'lien trouvé : '+r.legal.cgv}:{s:'na',d:'aucun lien détecté (utile seulement en cas de vente en ligne)'};
return it}
function fromPage(m){if(!m.rg)return;if(!S.rg||typeof S.rg!='object')fix();S.rg.auto={at:Date.now(),url:m.url||'',items:evalItems(m.rg),trk:m.rg.trk,cmp:m.rg.cmp.name||''}}
function fix(){if(!S.rg||typeof S.rg!='object'||Array.isArray(S.rg))S.rg={};['s','n'].forEach(k=>{if(!S.rg[k]||typeof S.rg[k]!='object'||Array.isArray(S.rg[k]))S.rg[k]={}});if(S.rg.auto&&typeof S.rg.auto!='object')S.rg.auto=null}
const auto=k=>((S.rg&&S.rg.auto&&S.rg.auto.items)||{})[k]||null;
const stt=k=>{const v=S.rg&&S.rg.s&&S.rg.s[k];return SL[v]?v:(auto(k)||{}).s||''};
const nt=k=>String((S.rg&&S.rg.n&&S.rg.n[k])||'').trim();
function stats(){const o={ok:0,warn:0,ko:0,na:0,td:0};ITEMS.forEach(x=>{o[stt(x.k)||'td']++});o.eval=o.ok+o.warn+o.ko;o.pct=o.ok+o.ko+o.warn?Math.round(o.ok/(o.ok+o.ko+o.warn)*100):null;return o}
const todo=()=>ITEMS.filter(x=>stt(x.k)=='ko'||stt(x.k)=='warn');

function page(){const st=stats(),a=S.rg.auto,tk=(a&&a.trk)||[];
return sec('Conformité RGPD','Vérifie les bases de la conformité d’un site : informations légales, consentement aux cookies, traceurs et formulaires. L’analyse lit le HTML de la page ; le reste se contrôle à la main.',
`<div class="card"><h3>Analyse de la page</h3><p class="Hint">${a?'Dernière analyse : '+esc(a.url||'page')+' le '+new Date(a.at).toLocaleDateString('fr-FR')+'. ':''}Elle peut aussi être lancée avec « Analyser et remplir » dans l’audit SEO.</p><div class="SaRow">${L('URL du site audité',I('site.u','https://'))}<button class="BtnSolid" data-rga="run">Analyser la page</button></div><p class="AudErr" id="rgErr" role="alert"></p>
<div class="SaStat"><div><span>Conformes</span><b>${st.ok}</b></div><div><span>À vérifier</span><b>${st.warn}</b></div><div><span>Non conformes</span><b>${st.ko}</b></div><div><span>Sans objet</span><b>${st.na}</b></div><div><span>À évaluer</span><b>${st.td}</b></div></div><div class="Acts"><button class="Ghost" data-rga="pr"${todo().length?'':' disabled'}>Envoyer vers la priorisation${todo().length?' ('+todo().length+')':''}</button></div></div>
<div class="NlGrid">${ITEMS.map(x=>{const au=auto(x.k),s=stt(x.k);return `<div class="card NlQ"><h3>${esc(x.l)}${s?` <span class="RgS ${s}">${SL[s]}</span>`:''}</h3><p class="Hint">${esc(x.d)}</p>${au?`<p class="RgD">Analyse : ${esc(au.d)}</p>`:x.a?'<p class="RgD mu">Pas encore analysé.</p>':'<p class="RgD mu">À vérifier à la main.</p>'}${L('Statut retenu',SEL('rg.s.'+x.k,(S.rg.s||{})[x.k]||'',SO,'Statut : '+x.l))}${L('Remarque',T('rg.n.'+x.k,'Constat, page concernée…',2))}</div>`}).join('')}</div>
<div class="card"><h3>Traceurs et contenus tiers détectés</h3>${tk.length?`<div class="scr"><table class="tb"><thead><tr><th>Service</th><th>Type</th><th>Dans le HTML</th></tr></thead><tbody>${tk.map(t=>`<tr><td>${esc(t.n)}</td><td>${esc(KL[t.kind]||'')}</td><td>${t.direct?'Sans marqueur de consentement':'Conditionné au consentement'}</td></tr>`).join('')}</tbody></table></div>`:'<p class="Empty">Aucun traceur courant détecté dans le HTML'+(a?'.':' (lance d’abord une analyse).')+'</p>'}</div>`)}
document.addEventListener('click',async e=>{const b=e.target.closest('button[data-rga]');if(!b)return;
if(b.dataset.rga=='pr'){todo().forEach(x=>{const pre='RGPD · '+x.l;if(S.pr.some(z=>z.src=='rg'&&String(z.t).startsWith(pre)))return;const n=nt(x.k),au=auto(x.k);S.pr.push({t:pre+(n?' : '+n.slice(0,100):au?' : '+au.d.slice(0,100):''),i:stt(x.k)=='ko'?'3':'2',e:'',src:'rg',o:'',d:'',st:'todo'})});save();return show(cur,1)}
if(b.dataset.rga=='run'){const er=document.getElementById('rgErr'),url=SEOA.norm(S.site.u);if(!url){if(er)er.textContent='Renseigne d’abord l’URL du site audité.';return}
b.disabled=true;b.textContent='Analyse…';try{const m=SEOA.analyze(await SEOA.getHTML(url,SEOA.proxy()),url);fromPage(m);save();show(cur,1)}catch(x){if(er)er.textContent=SEOA.msg(x)||'Lecture impossible';b.disabled=false;b.textContent='Analyser la page'}}});

const hd=k=>`<div class="PageHead"><span class="Eyebrow">${esc(lab(k))}</span><h1 class="MainTitle">${META[k][0]}</h1></div>`;
function html(){const st=stats();if(!st.eval)return '';const a=S.rg.auto,tk=(a&&a.trk)||[];
return `<section class="rp-sec">${hd('rg')}<p class="rp-score">${st.ok} conforme(s), ${st.warn} à vérifier, ${st.ko} non conforme(s), ${st.na} sans objet</p><div class="scr"><table class="tb"><thead><tr><th>Point</th><th>Statut</th><th>Détail</th></tr></thead><tbody>${ITEMS.map(x=>{const s=stt(x.k);if(!s)return '';const au=auto(x.k);return `<tr><td>${esc(x.l)}</td><td><span class="rp-lv l${s=='ok'?3:s=='warn'?1:s=='ko'?0:''}">${SL[s]}</span></td><td>${esc([nt(x.k),au&&!nt(x.k)?au.d:''].filter(Boolean).join(' · '))}</td></tr>`}).join('')}</tbody></table></div>${tk.length?`<h3 style="margin:20px 0 8px">Traceurs et contenus tiers détectés</h3><div class="scr"><table class="tb"><thead><tr><th>Service</th><th>Type</th><th>Dans le HTML</th></tr></thead><tbody>${tk.map(t=>`<tr><td>${esc(t.n)}</td><td>${esc(KL[t.kind]||'')}</td><td>${t.direct?'Sans marqueur de consentement':'Conditionné au consentement'}</td></tr>`).join('')}</tbody></table></div>`:''}<p class="rp-note">Indices tirés du HTML de la page : à confirmer par un contrôle manuel (ce que le bandeau bloque réellement, durées, sous-traitants).</p></section>`}
function pdf(c){const{sect,need,tx,table,empty,M,CW}=c;sect('rg','Conformité RGPD');const st=stats();if(!st.eval){empty('Aucun point évalué.');return}
need(40);tx(st.ok+' conforme(s) · '+st.warn+' à vérifier · '+st.ko+' non conforme(s) · '+st.na+' sans objet',M,c.y+12,10,{b:1});c.y+=26;
table(['Point','Statut','Détail'],ITEMS.filter(x=>stt(x.k)).map(x=>{const au=auto(x.k);return[x.l,SL[stt(x.k)],[nt(x.k),au&&!nt(x.k)?au.d:''].filter(Boolean).join(' · ')||'—']}),{w:[170,80,CW-250]});
const tk=(S.rg.auto&&S.rg.auto.trk)||[];if(tk.length){need(30);tx('TRACEURS ET CONTENUS TIERS',M,c.y+8,8,{b:1,c:c.C.bl});c.y+=20;table(['Service','Type','Dans le HTML'],tk.map(t=>[t.n,KL[t.kind]||'',t.direct?'Sans marqueur de consentement':'Conditionné au consentement']),{w:[160,150,CW-310]})}}

window.PG.rg={label:'Conformité RGPD',group:'conc',meta:['Respecte-t-il les <em>données</em> de ses visiteurs ?','Mentions, cookies, traceurs et formulaires : les bases du RGPD.',['RGPD','Cookies']],page,html,pdf,fix,n:()=>stats().eval,card:()=>{const s=stats();return[s.eval?s.ok+' / '+s.eval:'—','point(s) conforme(s)']}};
window.RG={detect,fromPage,evalItems,stats,ITEMS};
})();
