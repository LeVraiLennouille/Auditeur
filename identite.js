(()=>{
window.PG=window.PG||{};

/* ---------- Réglages ---------- */
const MAX_FILE=5*1024*1024;            // poids maximal du fichier envoyé
const MAX_SRC=1500000;                 // poids maximal de la copie conservée dans l’audit (caractères)
const BGS=[['Blanc','#FFFFFF'],['Gris clair','#E4E4E0'],['Noir','#0A0A0A']];
const SIZES=[16,32,64];
const BLURS=[['Flou léger',1],['Flou moyen',2],['Flou fort',4]];   // écart-type (px) sur un logo de 100 px
const BLUR_CSS=[.625,1.25,2.5];                                    // même flou en % de la largeur de la vignette
// Machado, Oliveira et Fernandes (2009), sévérité 1.0, appliqué en RVB linéaire
const CVD=[
 ['Protanopie',[.152286,1.052583,-.204868,.114503,.786281,.099216,-.003882,-.048116,1.051998]],
 ['Deutéranopie',[.367322,.860646,-.227968,.280085,.672501,.047413,-.011820,.042940,.968881]],
 ['Tritanopie',[1.255528,-.076749,-.178779,-.078411,.930809,.147602,.004733,.691367,.303900]]];
const T_BG=80, T_BG_LOW=50;            // % du logo à 3:1 : suffisant / partiel / insuffisant
const T_FID_OK=.9, T_FID_LOW=.75;      // fidélité à l’original en petite taille
const T_BL_OK=.6, T_BL_LOW=.3;         // contraste restant après flou
const CONF_ORIG=25, CONF_SIM=12;       // ΔE : couleurs distinctes à l’origine / confondues en simulation

/* ---------- Couleur ---------- */
const LIN=Array.from({length:256},(_,i)=>{const v=i/255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)});
const toS=v=>{v=Math.max(0,Math.min(1,v));return Math.round(255*(v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055))};
const lum=(r,g,b)=>.2126*LIN[r]+.7152*LIN[g]+.0722*LIN[b];
const lab=(r,g,b)=>{const R=LIN[r],G=LIN[g],B=LIN[b],f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,
 x=f((.4124*R+.3576*G+.1805*B)/.95047),y=f(.2126*R+.7152*G+.0722*B),z=f((.0193*R+.1192*G+.9505*B)/1.08883);return[116*y-16,500*(x-y),200*(y-z)]};
const dE=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const hex=(r,g,b)=>'#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
const hex2rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const simRGB=(m,r,g,b)=>{const R=LIN[r],G=LIN[g],B=LIN[b];return[toS(m[0]*R+m[1]*G+m[2]*B),toS(m[3]*R+m[4]*G+m[5]*B),toS(m[6]*R+m[7]*G+m[8]*B)]};

/* ---------- Canvas ---------- */
function draw(img,size,fill){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d',{willReadFrequently:true});
 if(fill){x.fillStyle=fill;x.fillRect(0,0,size,size)}
 const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,k=Math.min(size/w,size/h),dw=w*k,dh=h*k;
 x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(img,(size-dw)/2,(size-dh)/2,dw,dh);return c}
const gray=c=>{const n=c.width,d=c.getContext('2d').getImageData(0,0,n,n).data,o=new Float32Array(n*n);for(let i=0;i<o.length;i++)o[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];return o};
const corr=(a,b)=>{const n=a.length;let ma=0,mb=0;for(let i=0;i<n;i++){ma+=a[i];mb+=b[i]}ma/=n;mb/=n;let s=0,va=0,vb=0;for(let i=0;i<n;i++){const x=a[i]-ma,y=b[i]-mb;s+=x*y;va+=x*x;vb+=y*y}return va&&vb?s/Math.sqrt(va*vb):0};
const sd=a=>{const n=a.length;let m=0;for(let i=0;i<n;i++)m+=a[i];m/=n;let v=0;for(let i=0;i<n;i++)v+=(a[i]-m)**2;return Math.sqrt(v/n)};
function blur(a,n,s){const r=Math.ceil(s*3),k=[];let t=0;for(let i=-r;i<=r;i++){const v=Math.exp(-i*i/(2*s*s));k.push(v);t+=v}k.forEach((v,i)=>k[i]=v/t);
 const pass=(src,hz)=>{const o=new Float32Array(src.length);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v=0;for(let i=-r;i<=r;i++){const xx=hz?Math.min(n-1,Math.max(0,x+i)):x,yy=hz?y:Math.min(n-1,Math.max(0,y+i));v+=src[yy*n+xx]*k[i+r]}o[y*n+x]=v}return o};
 return pass(pass(a,true),false)}

/* ---------- Les 4 tests ---------- */
function testBg(img){const c=draw(img,256),d=c.getContext('2d').getImageData(0,0,256,256).data;
 return BGS.map(([n,h])=>{const[br,bgr,bb]=hex2rgb(h),Lb=lum(br,bgr,bb);let tot=0,ok=0;
  for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;const a=d[i+3]/255,r=Math.round(d[i]*a+br*(1-a)),g=Math.round(d[i+1]*a+bgr*(1-a)),b=Math.round(d[i+2]*a+bb*(1-a)),L=lum(r,g,b);
   tot++;if((Math.max(L,Lb)+.05)/(Math.min(L,Lb)+.05)>=3)ok++}
  return{n,h,pct:tot?Math.round(ok/tot*100):0}})}
function testSmall(img,tile){const ref=gray(draw(img,128,tile));
 return SIZES.map(s=>{const sm=draw(img,s,tile),up=document.createElement('canvas');up.width=up.height=128;const x=up.getContext('2d');x.imageSmoothingEnabled=true;x.drawImage(sm,0,0,128,128);
  return{px:s,fid:Math.round(corr(ref,gray(up))*100)/100,img:sm.toDataURL('image/png')}})}
function testBlur(img,tile){const g=gray(draw(img,100,tile)),s0=sd(g)||1;
 return BLURS.map(([n,s],i)=>({n,css:BLUR_CSS[i],ret:Math.round(Math.min(1,sd(blur(g,100,s))/s0)*100)/100}))}
function dominant(img){const d=draw(img,96).getContext('2d').getImageData(0,0,96,96).data,B={};let tot=0;
 for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;tot++;const k=(d[i]>>5)+'.'+(d[i+1]>>5)+'.'+(d[i+2]>>5),o=B[k]||(B[k]={n:0,r:0,g:0,b:0});o.n++;o.r+=d[i];o.g+=d[i+1];o.b+=d[i+2]}
 const L=Object.values(B).filter(o=>o.n/Math.max(1,tot)>=.04).sort((a,b)=>b.n-a.n).map(o=>[Math.round(o.r/o.n),Math.round(o.g/o.n),Math.round(o.b/o.n)]),out=[];
 L.forEach(c=>{if(out.length<6&&out.every(o=>dE(lab(...o),lab(...c))>=10))out.push(c)});return out}
function testCvd(img){const cols=dominant(img),base=draw(img,160),bd=base.getContext('2d').getImageData(0,0,160,160);
 return CVD.map(([n,m])=>{const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d'),id=x.createImageData(160,160);
  for(let i=0;i<bd.data.length;i+=4){const[r,g,b]=simRGB(m,bd.data[i],bd.data[i+1],bd.data[i+2]);id.data[i]=r;id.data[i+1]=g;id.data[i+2]=b;id.data[i+3]=bd.data[i+3]}
  x.putImageData(id,0,0);
  const sims=cols.map(c=>simRGB(m,...c)),conf=[];
  for(let i=0;i<cols.length;i++)for(let j=i+1;j<cols.length;j++)if(dE(lab(...cols[i]),lab(...cols[j]))>=CONF_ORIG&&dE(lab(...sims[i]),lab(...sims[j]))<CONF_SIM)conf.push([hex(...cols[i]),hex(...cols[j])]);
  return{n,img:c.toDataURL('image/png'),conf}})}
function analyze(img){const bg=testBg(img),tile=bg[0].pct<bg[2].pct?'#0A0A0A':'#FFFFFF';   // logo clair : tests 2 à 4 sur fond sombre
 return{at:Date.now(),tile,bg,sm:testSmall(img,tile),bl:testBlur(img,tile),cv:testCvd(img),cols:dominant(img).map(c=>hex(...c))}}

/* ---------- Verdicts ---------- */
const vBg=p=>p>=T_BG?['ok','Contraste suffisant']:p>=T_BG_LOW?['mid','Contraste partiel']:['ko','Contraste insuffisant'];
const vSm=f=>f>=T_FID_OK?['ok','Détails conservés']:f>=T_FID_LOW?['mid','Silhouette conservée, détails perdus']:['ko','Silhouette dégradée'];
const vBl=r=>r>=T_BL_OK?['ok','Silhouette reconnaissable']:r>=T_BL_LOW?['mid','Silhouette fragile']:['ko','Silhouette qui se dissout'];
const vCv=c=>c.conf.length?['ko','Risque de confusion : '+c.conf.slice(0,2).map(p=>p[0]+' et '+p[1]).join(' ; ')]:['ok','Aucune confusion de couleurs détectée'];
const ICO={ok:'✓',mid:'~',ko:'✕'};
const pc=v=>Math.round(v*100)+' %';
const lines=r=>{const o=[];
 r.bg.forEach(b=>{const v=vBg(b.pct);o.push(['Fond '+b.n.toLowerCase(),v[1]+' : '+b.pct+' % du logo à 3:1 ou plus',v[0]])});
 r.sm.forEach(s=>{const v=vSm(s.fid);o.push([s.px+' px',v[1]+' (fidélité '+pc(s.fid)+')',v[0]])});
 r.bl.forEach(b=>{const v=vBl(b.ret);o.push([b.n,v[1]+' ('+pc(b.ret)+' du contraste conservé)',v[0]])});
 r.cv.forEach(c=>{const v=vCv(c);o.push([c.n,v[1],v[0]])});return o};

/* ---------- Constats ---------- */
function constats(){const r=res(),B=[];if(!r)return B;const ob=(t,x)=>B.push({t,x:'Observation : '+x+' (analyse automatique).'});
 r.bg.forEach(b=>{if(b.pct<T_BG)ob('Logo peu lisible sur fond '+b.n.toLowerCase(),'seuls '+b.pct+' % du logo atteignent un contraste de 3:1 sur fond '+b.n.toLowerCase())});
 r.sm.forEach(s=>{if(s.px<=32&&s.fid<T_FID_LOW)ob('Logo illisible en très petite taille','à '+s.px+' px (favicon, signature d’e-mail), le rendu ne conserve que '+pc(s.fid)+' de l’original')});
 const bl=r.bl[r.bl.length-1];if(bl&&bl.ret<T_BL_LOW)ob('Logo peu identifiable de loin','après un flou fort, il ne reste que '+pc(bl.ret)+' du contraste du logo');
 r.cv.forEach(c=>{if(c.conf.length)ob('Logo ambigu en cas de daltonisme ('+c.n.toLowerCase()+')','les couleurs '+c.conf.slice(0,3).map(p=>p[0]+' et '+p[1]).join(', ')+' deviennent difficiles à distinguer')});
 return B}

/* ---------- État ---------- */
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const st=()=>S.idn&&typeof S.idn=='object'&&!Array.isArray(S.idn)?S.idn:(S.idn={});
const res=()=>{const i=S.idn;return i&&i.src&&i.res&&Array.isArray(i.res.bg)&&Array.isArray(i.res.cv)?i.res:null};
function fix(){st();if(S.ex&&!S.exi){S.exi=1;if(!S.ex.includes('idn'))S.ex.push('idn')}}
const kb=n=>n<1024*1024?Math.max(1,Math.round(n/1024))+' Ko':(n/1024/1024).toLocaleString('fr-FR',{maximumFractionDigits:1})+' Mo';

/* ---------- Lecture du fichier ---------- */
const kindOf=f=>{const n=(f.name||'').toLowerCase(),t=f.type||'';
 if(t=='image/svg+xml'||/\.svg$/.test(n))return'svg';if(t=='image/png'||/\.png$/.test(n))return'png';
 if(t=='image/jpeg'||/\.jpe?g$/.test(n))return'jpg';if(t=='image/webp'||/\.webp$/.test(n))return'webp';return''};
const loadImg=src=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ko(new Error('Ce fichier n’a pas pu être lu comme une image.'));i.src=src});
const readText=f=>new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>ko(new Error('Lecture du fichier impossible.'));r.readAsText(f)});
function prepSvg(txt){const doc=new DOMParser().parseFromString(txt,'image/svg+xml'),el=doc.documentElement;
 if(!el||el.nodeName.toLowerCase()!='svg'||doc.querySelector('parsererror'))throw new Error('Ce fichier SVG est illisible.');
 doc.querySelectorAll('script,foreignObject').forEach(n=>n.remove());
 doc.querySelectorAll('*').forEach(n=>[...n.attributes].forEach(a=>{if(/^on/i.test(a.name))n.removeAttribute(a.name)}));
 const vb=(el.getAttribute('viewBox')||'').trim().split(/[\s,]+/).map(Number),pct=/%/.test((el.getAttribute('width')||'')+(el.getAttribute('height')||''));
 let w=parseFloat(el.getAttribute('width')),h=parseFloat(el.getAttribute('height'));
 if(pct||!(w>0&&h>0)){if(vb.length==4&&vb[2]>0&&vb[3]>0){w=vb[2];h=vb[3]}else throw new Error('Ce SVG n’a ni dimensions ni viewBox.')}
 if(vb.length!=4||!(vb[2]>0&&vb[3]>0))el.setAttribute('viewBox','0 0 '+w+' '+h);
 const k=512/Math.max(w,h);el.setAttribute('width',Math.round(w*k));el.setAttribute('height',Math.round(h*k));
 if(!el.getAttribute('xmlns'))el.setAttribute('xmlns','http://www.w3.org/2000/svg');
 return{src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(el))}}
async function prepRaster(f){const u=URL.createObjectURL(f);try{const img=await loadImg(u),w=img.naturalWidth,h=img.naturalHeight;if(!w||!h)throw new Error('Image vide.');
 for(const m of [512,384,256]){const k=Math.min(1,m/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);const s=c.toDataURL('image/png');if(s.length<=MAX_SRC||m==256)return{src:s}}}finally{URL.revokeObjectURL(u)}}

async function onFile(f){const er=document.getElementById('idnErr'),sg=document.getElementById('idnSt'),say=t=>{if(sg)sg.textContent=t};if(er)er.textContent='';
 try{if(!f)return;const kind=kindOf(f);if(!kind)throw new Error('Format non pris en charge : envoyez un SVG, JPG, PNG ou WEBP.');
  if(f.size>MAX_FILE)throw new Error('Ce fichier pèse plus de 5 Mo : réduisez-le avant de l’envoyer.');
  say('Analyse en cours…');
  const p=kind=='svg'?prepSvg(await readText(f)):await prepRaster(f);
  if(p.src.length>MAX_SRC)throw new Error('Ce logo est trop lourd à conserver dans l’audit : optimisez-le puis réessayez.');
  const img=await loadImg(p.src);if(!(img.naturalWidth>0&&img.naturalHeight>0))throw new Error('Impossible de déterminer les dimensions du logo.');
  const keep=st().x;S.idn={name:f.name,kind,bytes:f.size,w:img.naturalWidth,h:img.naturalHeight,src:p.src,res:analyze(img)};if(keep)S.idn.x=keep;
  save();show(cur,1)}
 catch(x){say('');if(er)er.textContent=(x&&x.message)||'Analyse impossible.'}}

/* ---------- Page ---------- */
const fig=(tile,label,v,tileCls,style)=>`<figure class="IdFig"><div class="IdTile${tileCls?' '+tileCls:''}"${style?` style="${style}"`:''}>${tile}</div><figcaption><b>${esc(label)}</b><span class="IdV ${v[0]}"><i aria-hidden="true">${ICO[v[0]]}</i><span>${esc(v[1])}</span></span></figcaption></figure>`;
function drop(){const i=st(),has=!!i.src;
 return `<div class="card"><h3>Votre logo</h3>${has?`<div class="IdFile"><div class="IdThumb"><img src="${i.src}" alt="Aperçu du logo envoyé"></div><div class="IdMeta"><b>${esc(i.name)}</b><small>${esc(String(i.kind).toUpperCase())} · ${i.w} × ${i.h} px · ${kb(i.bytes||0)}</small><div class="Acts"><label class="Ghost IdPick">Remplacer le logo<input type="file" id="idnF" accept=".svg,.jpg,.jpeg,.png,.webp,image/svg+xml,image/jpeg,image/png,image/webp"></label><button class="Ghost" data-idn="del">Retirer le logo</button></div></div></div>`
 :`<label class="IdDrop"><input type="file" id="idnF" accept=".svg,.jpg,.jpeg,.png,.webp,image/svg+xml,image/jpeg,image/png,image/webp"><span class="IdDropT">Déposez votre logo ici</span><small>SVG, JPG, PNG ou WEBP · 5 Mo maximum · l’image reste dans votre navigateur</small><span class="BtnSolid IdBtn">Choisir un fichier</span></label>`}
 <p class="AudErr" id="idnErr" role="alert"></p><p class="Hint" id="idnSt" role="status"></p></div>`}
function summary(r){const L=lines(r),bad=constats().length;
 return `<div class="card"><h3>Synthèse</h3><ul class="IdSum">${[['Fond clair et sombre',L.slice(0,3)],['En tout petit',L.slice(3,6)],['Vue de loin',L.slice(6,9)],['Vision différente',L.slice(9,12)]].map(([t,a])=>{const w=a.some(x=>x[2]=='ko')?'ko':a.some(x=>x[2]=='mid')?'mid':'ok';return `<li class="IdV ${w}"><i aria-hidden="true">${ICO[w]}</i><span><b>${t}</b> · ${w=='ok'?'Aucun point faible':w=='mid'?'À surveiller':'Point faible détecté'}</span></li>`}).join('')}</ul>
 ${r.cols&&r.cols.length?`<p class="Hint">Couleurs dominantes : ${r.cols.map(h=>`<span class="ChDot" style="background:${h}"></span>${h}`).join(' · ')}</p>`:''}
 <div class="Acts"><button class="Ghost" data-idn="cst"${bad?'':' disabled'}>Ajouter les points faibles aux constats UX${bad?' ('+bad+')':''}</button></div></div>`}
function tests(r){const i=st(),src=i.src,dk=r.tile=='#0A0A0A',nt=dk?'<p class="Hint">Votre logo est clair : ces trois tests sont présentés sur fond sombre pour qu’il reste visible.</p>':'';
 const bg=`<div class="card"><h3>Fond clair et sombre</h3><p class="Hint">Votre logo tel quel sur trois fonds. La mesure indique quelle part du logo reste assez contrastée pour être lue.</p><div class="IdTiles">${r.bg.map(b=>fig(`<img src="${src}" alt="Votre logo sur fond ${esc(b.n.toLowerCase())}">`,b.n,[vBg(b.pct)[0],vBg(b.pct)[1]+' : '+b.pct+' % du logo à 3:1 ou plus'],'',`background:${b.h}`)).join('')}</div></div>`;
 const sm=`<div class="card"><h3>En tout petit</h3><p class="Hint">Favicon, signature d’e-mail, pied de document. Chaque vignette est agrandie à partir d’un rendu réel à 16, 32 et 64 px : ce que vous voyez, c’est ce qui reste.</p>${nt}<div class="IdTiles">${r.sm.map(s=>fig(`<img class="${s.px<64?'Px':''}" src="${s.img}" alt="Votre logo rendu à ${s.px} pixels">`,s.px+' px',[vSm(s.fid)[0],vSm(s.fid)[1]+' · fidélité '+pc(s.fid)],'',`background:${r.tile}`)).join('')}</div><p class="Hint">La fidélité compare le rendu réduit à l’original : indicative, elle ne remplace pas un regard humain.</p></div>`;
 const bl=`<div class="card"><h3>De loin, en un coup d’œil</h3><p class="Hint">Le flou simule la distance et le regard pressé : panneau, vitrine, défilement sur un téléphone. Une silhouette nette reste identifiable même floue.</p><div class="IdTiles">${r.bl.map(b=>fig(`<img class="IdBlur" style="--b:${b.css}" src="${src}" alt="Votre logo avec un ${esc(b.n.toLowerCase())}">`,b.n,[vBl(b.ret)[0],vBl(b.ret)[1]+' · '+pc(b.ret)+' du contraste conservé'],'',`background:${r.tile}`)).join('')}</div></div>`;
 const cv=`<div class="card"><h3>Avec une vision des couleurs différente</h3><p class="Hint">Simulation des trois formes de daltonisme (modèle de Machado, 2009). Environ 8 % des hommes perçoivent mal le rouge ou le vert.</p><div class="IdTiles">${r.cv.map(c=>fig(`<img src="${c.img}" alt="Votre logo vu en ${esc(c.n.toLowerCase())}">`,c.n,vCv(c),'',`background:${r.tile}`)).join('')}</div></div>`;
 return bg+sm+bl+cv}
function page(){const r=res();
 return sec('Audit d’identité','Envoyez un logo et vérifiez en quatre tests qu’il reste lisible : sur fond clair ou sombre, en très petit, de loin et avec une vision des couleurs différente.',
 `${drop()}${r?summary(r)+tests(r):`<div class="card"><p class="Empty">Les résultats des quatre tests apparaîtront ici dès que le logo sera envoyé.</p></div>`}
 <div class="card"><h3>Remarques</h3>${L('Observations sur l’identité visuelle',T('idn.x','Usage du logo, versions disponibles, zone de protection…',3))}</div>`)}

/* ---------- Rapport ---------- */
function html(){const r=res();if(!r)return '';const i=st();
 return `<section class="rp-sec">${hd('idn')}<p><img src="${i.src}" alt="Logo audité" style="max-height:96px;max-width:100%"></p><p class="rp-note">${esc(i.name)} · ${i.w} × ${i.h} px</p><div class="scr"><table class="tb"><thead><tr><th>Test</th><th>Résultat</th></tr></thead><tbody>${lines(r).map(l=>`<tr><td>${esc(l[0])}</td><td>${ICO[l[2]]} ${esc(l[1])}</td></tr>`).join('')}</tbody></table></div>${(i.x||'').trim()?`<p class="rp-note">${esc(i.x)}</p>`:''}</section>`}
function pdf(c){const{sect,need,tx,table,empty,M}=c,r=res();sect('idn','Audit d’identité');if(!r){empty('Aucun logo analysé.');return}
 need(30);tx(String(st().name||'')+' · '+st().w+' × '+st().h+' px',M,c.y+10,9,{c:c.C.lt});c.y+=26;
 table(['Test','Résultat'],lines(r).map(l=>[l[0],ICO[l[2]]+' '+l[1]]),{w:[130,c.CW-130]})}

/* ---------- Événements ---------- */
document.addEventListener('change',e=>{if(e.target&&e.target.id=='idnF'){const f=e.target.files&&e.target.files[0];e.target.value='';onFile(f)}});
document.addEventListener('click',e=>{const b=e.target.closest('button[data-idn]');if(!b)return;const a=b.dataset.idn;
 if(a=='del'){const x=st().x;S.idn=x?{x}:{};save();return show(cur,1)}
 if(a=='cst'){const r=SEOA.addConstats('ux',constats(),{o:'c'});save();b.textContent=r.add+' constat(s) ajouté(s) ✓'+(r.dup?' ('+r.dup+' déjà présent(s))':'')}});
['dragover','dragenter'].forEach(t=>document.addEventListener(t,e=>{const d=e.target.closest&&e.target.closest('.IdDrop');if(d){e.preventDefault();d.classList.add('on')}}));
['dragleave','drop'].forEach(t=>document.addEventListener(t,e=>{const d=e.target.closest&&e.target.closest('.IdDrop');if(d)d.classList.remove('on')}));
document.addEventListener('drop',e=>{if(!(e.target.closest&&e.target.closest('.IdDrop')))return;e.preventDefault();onFile(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0])});

window.PG.idn={label:'Audit d’identité',group:'conc',meta:['Audit d’<em>identité</em>','Un logo testé sur fonds clairs et sombres, en petit, de loin et en simulation de daltonisme.',['Logo','Tests']],page,html,pdf,fix,
 n:()=>res()?1:0,card:()=>{const r=res();return[r?'4/4':'—',r?'tests réalisés':'logo à envoyer']}};
window.IDN={analyze,constats,lines};
})();
