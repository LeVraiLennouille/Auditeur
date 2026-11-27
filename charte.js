/* ---- Palette et typographies : extraites des feuilles de style du site, comparées à la charte de la marque ----
   Données dans S.ch : {pal : couleurs de la charte (hex, une par ligne ou séparées par des virgules), fonts : polices de la charte, x : remarques, res : dernière extraction}.
   Lecture : balises style, attributs style et feuilles liées (via le moteur de seoauto.js, donc soumise au CORS ou au relais public) ; sinon CSS collé à la main. */
(()=>{
window.PG=window.PG||{};
const hx2=(r,g,b)=>'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('').toUpperCase();
const hsl=(h,s,l)=>{s/=100;l/=100;const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1))};return hx2(f(0)*255,f(8)*255,f(4)*255)};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const dist=(a,b)=>{const x=rgb(a),y=rgb(b);return Math.sqrt((x[0]-y[0])**2+(x[1]-y[1])**2+(x[2]-y[2])**2)};
const neutral=h=>{const c=rgb(h);return Math.max(...c)-Math.min(...c)<22};
const normHex=v=>{v=String(v).trim().replace(/^#/,'');if(/^[0-9a-f]{3}$/i.test(v))v=v.replace(/./g,'$&$&');return/^[0-9a-f]{6}$/i.test(v)?'#'+v.toUpperCase():''};
const GEN=new Set(['serif','sans-serif','monospace','cursive','fantasy','system-ui','ui-sans-serif','ui-serif','ui-monospace','ui-rounded','inherit','initial','unset','emoji','math','fangsong','-apple-system','blinkmacsystemfont']);

function extract(css,fontLinks){
const col={},fon={},siz={},vars=[],bump=(o,k)=>o[k]=(o[k]||0)+1;
css=String(css||'').replace(/\/\*[\s\S]*?\*\//g,'');
css.replace(/(-{0,2}[a-z][\w-]*)\s*:\s*([^;{}]+)/gi,(m,prop,val)=>{
 val.replace(/#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})(?![\w-])/gi,(x,h)=>{h=h.length<=4?h.slice(0,3).split('').map(c=>c+c).join(''):h.slice(0,6);const H='#'+h.toUpperCase();bump(col,H);if(prop.startsWith('--')&&vars.length<30&&!vars.some(v=>v[0]==prop))vars.push([prop,H]);return x});
 val.replace(/rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})/gi,(x,r,g,b)=>{bump(col,hx2(+r,+g,+b));return x});
 val.replace(/hsla?\(\s*(\d+(?:\.\d+)?)(?:deg)?\s*[, ]\s*(\d+(?:\.\d+)?)%\s*[, ]\s*(\d+(?:\.\d+)?)%/gi,(x,h,s,l)=>{bump(col,hsl(+h,+s,+l));return x});
 if(/^font-family$/i.test(prop)){const f=val.split(',')[0].replace(/!important/i,'').replace(/["']/g,'').trim();if(f&&!GEN.has(f.toLowerCase())&&!/^var\(/i.test(f))bump(fon,f)}
 if(/^font-size$/i.test(prop)){const q=val.match(/^\s*([0-9.]+)(px|rem|em)\b/i);if(q){const px=Math.round(parseFloat(q[1])*(q[2]=='px'?1:16)*2)/2;if(px>=8&&px<=200)bump(siz,px)}}});
(css.match(/@font-face\s*\{[^}]*\}/gi)||[]).forEach(b=>{const q=b.match(/font-family\s*:\s*([^;}]+)/i);if(q){const f=q[1].replace(/["']/g,'').trim();if(f)fon[f]=(fon[f]||0)}});
const gf=[];(fontLinks||[]).forEach(h=>{String(h).replace(/family=([^&:]+)/g,(m,f)=>{const n=decodeURIComponent(f.replace(/\+/g,' '));if(!gf.includes(n))gf.push(n);return m})});
gf.forEach(n=>{if(fon[n]===undefined)fon[n]=0});
const top=(o,n)=>Object.entries(o).sort((a,b)=>b[1]-a[1]||String(a[0]).localeCompare(String(b[0]))).slice(0,n);
return{colors:top(col,24),fonts:top(fon,12),gfonts:gf,sizes:top(siz,10).sort((a,b)=>a[0]-b[0]),vars:vars.slice(0,16)}}

const parsePal=t=>[...new Set((String(t||'').match(/#?[0-9a-f]{6}\b|#?[0-9a-f]{3}\b/gi)||[]).map(normHex).filter(Boolean))];
const parseFonts=t=>String(t||'').split(/[,;\n]/).map(x=>x.replace(/["']/g,'').trim()).filter(Boolean);
const res=()=>S.ch&&S.ch.res&&Array.isArray(S.ch.res.colors)?S.ch.res:null;
function compare(){const r=res(),pal=parsePal(S.ch&&S.ch.pal),fon=parseFonts(S.ch&&S.ch.fonts);if(!r)return null;
const cols=r.colors,P=pal.map(h=>{let best=null;cols.forEach(([c,n])=>{const d=dist(h,c);if(!best||d<best.d)best={c,n,d}});return{hex:h,found:!!best&&best.d<=24,close:best?best.c:'',n:best?best.n:0,d:best?Math.round(best.d):null}});
const off=pal.length?cols.filter(([c,n])=>n>=2&&!neutral(c)&&pal.every(h=>dist(h,c)>40)).map(([c,n])=>({hex:c,n})):[];
const sf=r.fonts.map(f=>f[0]),F=fon.map(f=>({f,found:sf.some(s=>s.toLowerCase()==f.toLowerCase())})),offF=fon.length?sf.filter(s=>!fon.some(f=>f.toLowerCase()==s.toLowerCase())):[];
return{P,off,F,offF,hasPal:pal.length>0,hasFon:fon.length>0}}
function constats(){const c=compare(),B=[];if(!c)return B;
const ob=(t,x)=>B.push({t,x:'Observation : '+x+' (analyse automatique).'});
if(c.hasPal){const miss=c.P.filter(p=>!p.found);if(c.off.length)ob('Couleurs hors charte',c.off.length+' couleur(s) fréquente(s) du site ne figurent pas dans la charte : '+c.off.slice(0,5).map(o=>o.hex+' ('+o.n+')').join(', '));if(miss.length)ob('Couleurs de la charte absentes du site',miss.length+' couleur(s) de la charte ne sont pas retrouvées dans les feuilles de style : '+miss.map(p=>p.hex).join(', '))}
if(c.hasFon){const miss=c.F.filter(f=>!f.found);if(c.offF.length)ob('Typographies hors charte',c.offF.length+' police(s) utilisée(s) sur le site ne figurent pas dans la charte : '+c.offF.slice(0,5).join(', '));if(miss.length)ob('Typographies de la charte absentes du site',miss.map(f=>f.f).join(', ')+' : non retrouvée(s) dans les feuilles de style')}
return B}
function fix(){if(!S.ch||typeof S.ch!='object'||Array.isArray(S.ch))S.ch={}}
async function run(btn,pasted){const er=document.getElementById('chErr');if(er)er.textContent='';btn.disabled=true;const old=btn.textContent;
try{let css='',fl=[],url='',sheets=0;
if(pasted!=null){css=pasted;if(!css.trim())throw new Error('Colle d’abord du CSS.')}
else{url=SEOA.norm(S.site.u);if(!url)throw new Error('Renseigne d’abord l’URL du site audité.');const proxy=SEOA.proxy(),m=SEOA.analyze(await SEOA.getHTML(url,proxy),url);css=m.css||'';fl=m.fontLinks||[];
 for(const h of (m.sheets||[]).slice(0,6)){btn.textContent='Feuille '+(sheets+1)+'…';try{css+='\n'+(await SEOA.getRaw(new URL(h,url).href,proxy,t=>!/^\s*</.test(t))).slice(0,500000);sheets++}catch(e){}}
 if(!css.trim()||(!sheets&&!m.css.trim()))throw new Error('Aucune feuille de style lisible : colle le CSS du site dans le champ prévu.')}
const r=extract(css,fl);if(!r.colors.length&&!r.fonts.length)throw new Error('Aucune couleur ni police trouvée dans ce CSS.');
S.ch.res={at:Date.now(),url,sheets,...r};save();show(cur,1)}catch(x){if(er)er.textContent=SEOA.msg(x)||'Extraction impossible';btn.disabled=false;btn.textContent=old}}
const sw=(h,n,extra)=>`<div class="ChSw"><i style="background:${h}" aria-hidden="true"></i><span><b>${h}</b><small>${n} occurrence${n>1?'s':''}${extra||''}</small></span></div>`;
function page(){const r=res(),c=compare();
return sec('Palette et typographies','Extrais les couleurs et les polices réellement utilisées par le site et compare-les à la charte de la marque.',
`<div class="card"><h3>Charte de la marque</h3><div class="g2">${L('Couleurs de la charte',T('ch.pal','#47A490, #134C85…',3))}${L('Typographies de la charte',T('ch.fonts','Syne, Inter…',3))}</div></div>
<div class="card"><h3>Extraction depuis le site</h3><div class="SaRow">${L('URL du site audité',I('site.u','https://'))}<button class="BtnSolid" data-cha="run">Extraire du site</button></div><details class="ChPaste"${(S.ch.po)?' open':''}><summary>Le site bloque la lecture ? Colle son CSS</summary><label class="f"><span>CSS</span><textarea id="chPaste" rows="4" placeholder=":root{--accent:#47A490}…" spellcheck="false"></textarea></label><button class="Ghost" data-cha="paste">Analyser ce CSS</button></details><p class="AudErr" id="chErr" role="alert"></p></div>
${r?`<div class="card"><h3>Couleurs</h3><p class="Hint">${r.url?esc(r.url)+' · ':''}${r.sheets} feuille(s) liée(s) lue(s) · extraction du ${new Date(r.at).toLocaleDateString('fr-FR')}. Les couleurs sont comptées dans les règles CSS : une couleur très présente n’est pas forcément très visible à l’écran.</p><div class="ChSws">${r.colors.map(([h,n])=>sw(h,n,neutral(h)?' · neutre':(c&&c.P.some(p=>p.found&&p.close==h)?' · charte ✓':(c&&c.off.some(o=>o.hex==h)?' · hors charte':'')))).join('')}</div>${r.vars.length?`<h4 class="PaT">Variables CSS de couleur</h4><p class="Hint">${r.vars.map(v=>esc(v[0])+' : '+v[1]).join(' · ')}</p>`:''}</div>
<div class="card"><h3>Typographies</h3>${r.fonts.length?`<div class="scr"><table class="tb"><thead><tr><th>Police</th><th>Déclarations</th><th>Charte</th></tr></thead><tbody>${r.fonts.map(([f,n])=>`<tr><td style="font-family:'${esc(f)}',sans-serif">${esc(f)}</td><td>${n||'—'}</td><td>${c&&c.hasFon?(c.F.some(x=>x.f.toLowerCase()==f.toLowerCase())?'✓':'hors charte'):'—'}</td></tr>`).join('')}</tbody></table></div>`:'<p class="Empty">Aucune police nommée trouvée.</p>'}${r.sizes.length?`<h4 class="PaT">Tailles de texte les plus utilisées</h4><p class="Hint">${r.sizes.map(s=>s[0]+' px ('+s[1]+')').join(' · ')}</p>`:''}</div>`:''}
${c&&(c.hasPal||c.hasFon)?`<div class="card"><h3>Écarts avec la charte</h3>${c.hasPal?`<p class="Hint"><b>Couleurs de la charte</b> : ${c.P.map(p=>`<span class="ChDot" style="background:${p.hex}"></span>${p.hex} ${p.found?'✓ retrouvée':'✗ absente'}`).join(' · ')}</p>${c.off.length?`<p class="Hint"><b>Hors charte</b> : ${c.off.slice(0,8).map(o=>`<span class="ChDot" style="background:${o.hex}"></span>${o.hex} (${o.n})`).join(' · ')}</p>`:'<p class="Hint">Aucune couleur fréquente hors charte.</p>'}`:''}${c.hasFon?`<p class="Hint"><b>Polices de la charte</b> : ${c.F.map(f=>esc(f.f)+(f.found?' ✓':' ✗')).join(' · ')}${c.offF.length?' · <b>hors charte</b> : '+c.offF.slice(0,6).map(esc).join(', '):''}</p>`:''}<div class="Acts"><button class="Ghost" data-cha="cst"${constats().length?'':' disabled'}>Ajouter les écarts aux constats UX${constats().length?' ('+constats().length+')':''}</button></div></div>`:''}
<div class="card"><h3>Remarques</h3>${L('Cohérence entre la charte et le site',T('ch.x','Ce que la charte impose, ce que le site applique réellement…',3))}</div>`)}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-cha]');if(!b)return;const a=b.dataset.cha;
if(a=='run')return run(b);
if(a=='paste'){S.ch.po=1;return run(b,(document.getElementById('chPaste')||{}).value)}
if(a=='cst'){const r=SEOA.addConstats('ux',constats(),{o:'c'});save();b.textContent=r.add+' constat(s) ajouté(s) ✓'+(r.dup?' ('+r.dup+' déjà présent(s))':'')}});
document.addEventListener('toggle',e=>{const d=e.target;if(d.classList&&d.classList.contains('ChPaste')){S.ch.po=d.open?1:0}},true);

const hd=k=>`<div class="PageHead"><span class="Eyebrow">${esc(lab(k))}</span><h1 class="MainTitle">${META[k][0]}</h1></div>`;
function html(){const r=res();if(!r)return '';const c=compare();
return `<section class="rp-sec">${hd('ch')}<div class="ChSws">${r.colors.map(([h,n])=>sw(h,n,neutral(h)?' · neutre':'')).join('')}</div>${r.fonts.length?`<h3 style="margin:20px 0 8px">Typographies</h3><div class="scr"><table class="tb"><thead><tr><th>Police</th><th>Déclarations</th></tr></thead><tbody>${r.fonts.map(([f,n])=>`<tr><td>${esc(f)}</td><td>${n||'—'}</td></tr>`).join('')}</tbody></table></div>`:''}${r.sizes.length?`<p class="rp-note">Tailles de texte : ${r.sizes.map(s=>s[0]+' px ('+s[1]+')').join(' · ')}</p>`:''}${c&&(c.off.length||c.offF.length||c.P.some(p=>!p.found))?`<h3 style="margin:20px 0 8px">Écarts avec la charte</h3><ul>${c.P.filter(p=>!p.found).map(p=>`<li>Couleur de la charte absente du site : ${p.hex}</li>`).join('')}${c.off.map(o=>`<li>Couleur hors charte : ${o.hex} (${o.n} occurrences)</li>`).join('')}${c.offF.map(f=>`<li>Police hors charte : ${esc(f)}</li>`).join('')}</ul>`:''}</section>`}
const rgbS=h=>rgb(h).map(v=>(v/255).toFixed(3)).join(' ');
function pdf(c){const{sect,need,tx,box,table,empty,M,CW}=c,r=res();sect('ch','Palette et typographies');if(!r){empty('Aucune extraction de palette.');return}
const cols=r.colors.slice(0,12),per=6,w=(CW-(per-1)*8)/per;
for(let i=0;i<cols.length;i+=per){need(70);cols.slice(i,i+per).forEach(([h,n],j)=>{const x=M+j*(w+8);box(x,c.y,w,34,{f:rgbS(h),r:6});tx(h,x,c.y+46,8,{b:1});tx(n+' occ.',x,c.y+57,7,{c:c.C.lt})});c.y+=70}
if(r.fonts.length){need(40);tx('TYPOGRAPHIES',M,c.y+8,8,{b:1,c:c.C.bl});c.y+=20;table(['Police','Déclarations'],r.fonts.map(([f,n])=>[f,n?String(n):'—']),{w:[CW-120,120]})}
if(r.sizes.length){need(30);tx('Tailles de texte : '+r.sizes.map(s=>s[0]+' px ('+s[1]+')').join(' · '),M,c.y+10,8.5,{c:c.C.lt});c.y+=24}
const cp=compare();if(cp&&(cp.off.length||cp.offF.length||cp.P.some(p=>!p.found))){need(30);tx('ÉCARTS AVEC LA CHARTE',M,c.y+8,8,{b:1,c:c.C.bl});c.y+=20;
table(['Écart','Détail'],[...cp.P.filter(p=>!p.found).map(p=>['Couleur de la charte absente',p.hex]),...cp.off.map(o=>['Couleur hors charte',o.hex+' ('+o.n+' occ.)']),...cp.offF.map(f=>['Police hors charte',f])],{w:[170,CW-170]})}}

window.PG.ch={label:'Palette et typographies',group:'conc',meta:['Respecte-t-il sa <em>charte</em> ?','Couleurs et typographies extraites du site, comparées à la charte.',['Palette','Polices']],page,html,pdf,fix,n:()=>res()?1:0,card:()=>{const r=res();return[r?r.colors.length+' couleurs':'—','extraites du site']}};
window.CH={extract,compare,constats,parsePal,parseFonts};
})();
