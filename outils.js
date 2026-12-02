/* ---- Outils de parcours et synthèse automatique ----
   · Carte d'empathie (S.em)        · Parcours utilisateur (S.uj)       · User flow (S.uf)
   · Sitemap en arbre (S.map)       · Matrice de priorisation et checklist, générées à partir des audits
   Chargé avant ou après script.js : S, save, show, sec, SEL, I, T, L, esc… ne sont lus qu'à l'appel. */
(()=>{
const A=Array.isArray,ln0=t=>String(t||'').split('\n').map(x=>x.trim()).filter(Boolean);
let BL='#0A4AB5',SF='#E3EEFC',BG='#F4F8FE';const NV='#0A1A4D',MU='#3A4A7A',BD='#CFE3FB',WH='#FFFFFF',LN='#A9C4EE';
const mixc=(h,t,a)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*(1-a)+parseInt(t.slice(i,i+2),16)*a).toString(16).padStart(2,'0')).join('');
const setPal=()=>{const c=window.RP&&RP.cfg?RP.cfg().color:'';BL=c||'#0A4AB5';SF=c?mixc(c,'#FFFFFF',.82):'#E3EEFC';BG=c?mixc(c,'#FFFFFF',.9):'#F4F8FE'};

/* ---------- mesure de texte (mêmes polices que le PDF) ---------- */
const CPm={'€':128,'‚':130,'ƒ':131,'„':132,'…':133,'†':134,'‡':135,'ˆ':136,'‰':137,'Š':138,'‹':139,'Œ':140,'Ž':142,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151,'˜':152,'™':153,'š':154,'›':155,'œ':156,'ž':158,'Ÿ':159};
const wc=ch=>{const c=ch.codePointAt(0);return CPm[ch]||(c==9?32:(c>=32&&c<256&&!(c>126&&c<160)?c:63))};
const mt=(t,sz,b)=>{const w=PDFKIT.fonts[b?1:0].w;let a=0;for(const ch of String(t))a+=w[wc(ch)-32]||0;return a*sz/1000};
const wr=(t,sz,b,mw)=>{const out=[];String(t==null?'':t).trim().split('\n').forEach(par=>{let l='';par.split(' ').forEach(w=>{const c=l?l+' '+w:w;if(mt(c,sz,b)<=mw||!l)l=c;else{out.push(l);l=w}while(mt(l,sz,b)>mw&&l.length>1){let i=l.length-1;while(i>1&&mt(l.slice(0,i),sz,b)>mw)i--;out.push(l.slice(0,i));l=l.slice(i)}});out.push(l)});return out.filter((l,i,a)=>l||a.length>1)};
const cut=(t,sz,b,mw)=>{t=String(t);if(mt(t,sz,b)<=mw)return t;while(t.length>1&&mt(t+'…',sz,b)>mw)t=t.slice(0,-1);return t.trimEnd()+'…'};

/* ---------- formes partagées (aperçu SVG dans l'appli et dessin PDF) ---------- */
const ahead=(x1,y1,x2,y2,s=5)=>{const a=Math.atan2(y2-y1,x2-x1),bx=x2-Math.cos(a)*s*1.5,by=y2-Math.sin(a)*s*1.5,nx=-Math.sin(a)*s*.62,ny=Math.cos(a)*s*.62;return[[x2,y2],[bx+nx,by+ny],[bx-nx,by-ny]]};
const tbase=(s,i,L)=>s.y+s.h/2+(i-(L-1)/2)*s.sz*1.25+s.sz*.35;
function toSVG(sh,W,H,label){setPal();let o='';const F=' font-family="Montserrat,Syne,system-ui,sans-serif"';
sh.forEach(s=>{
if(s.t=='rect'||s.t=='dia'){
 if(s.t=='rect')o+=`<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.r||0}" fill="${s.f}" stroke="${s.s||'none'}" stroke-width="${s.lw||1}"/>`;
 else o+=`<polygon points="${s.x+s.w/2},${s.y} ${s.x+s.w},${s.y+s.h/2} ${s.x+s.w/2},${s.y+s.h} ${s.x},${s.y+s.h/2}" fill="${s.f}" stroke="${s.s}" stroke-width="${s.lw||1}"/>`;
 (s.lines||[]).forEach((l,i,a)=>{const left=s.al=='l';o+=`<text x="${left?s.x+(s.pad||8):s.x+s.w/2}" y="${tbase(s,i,a.length).toFixed(1)}" text-anchor="${left?'start':'middle'}" font-size="${s.sz}" font-weight="${s.b?700:500}" fill="${s.tc}"${F}>${esc(l)}</text>`})}
else if(s.t=='path'){const c=s.col||BL;o+=`<polyline points="${s.pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}" fill="none" stroke="${c}" stroke-width="${s.lw||1.3}"${s.dash?' stroke-dasharray="4 3"':''} stroke-linejoin="round"/>`;
 if(s.arrow){const n=s.pts.length,h=ahead(...s.pts[n-2],...s.pts[n-1]);o+=`<polygon points="${h.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}" fill="${c}"/>`}}
else if(s.t=='text')o+=`<text x="${s.x}" y="${s.y}" text-anchor="${s.al=='c'?'middle':s.al=='r'?'end':'start'}" font-size="${s.sz}" font-weight="${s.b?700:500}" fill="${s.c}"${F}>${esc(s.s)}</text>`});
return`<svg class="Diag" viewBox="0 0 ${W} ${Math.max(H,10)}" role="img" aria-label="${esc(label)}">${o}</svg>`}
function toPDF(c,sh,x0,y0){setPal();const{box,raw,f,PH,tx,txc,txr,hx}=c,P=(x,y)=>f(x0+x)+' '+f(PH-(y0+y));
sh.forEach(s=>{
if(s.t=='rect'||s.t=='dia'){
 if(s.t=='rect')box(x0+s.x,y0+s.y,s.w,s.h,{f:hx(s.f),s:s.s&&hx(s.s),lw:s.lw||1,r:s.r||0});
 else raw(`q ${hx(s.f)} rg ${hx(s.s)} RG ${s.lw||1} w ${P(s.x+s.w/2,s.y)} m ${P(s.x+s.w,s.y+s.h/2)} l ${P(s.x+s.w/2,s.y+s.h)} l ${P(s.x,s.y+s.h/2)} l h B Q`);
 (s.lines||[]).forEach((l,i,a)=>{const yb=tbase(s,i,a.length),o={b:s.b?1:0,c:hx(s.tc)};s.al=='l'?tx(l,x0+s.x+(s.pad||8),y0+yb,s.sz,o):txc(l,x0+s.x+s.w/2,y0+yb,s.sz,o)})}
else if(s.t=='path'){const col=hx(s.col||BL),n=s.pts.length;
 raw(`q ${s.dash?'[3 2.5] 0 d ':''}${col} RG ${s.lw||1.3} w 1 j ${s.pts.map((p,i)=>P(p[0],p[1])+(i?' l':' m')).join(' ')} S Q`);
 if(s.arrow){const h=ahead(...s.pts[n-2],...s.pts[n-1]);raw(`q ${col} rg ${h.map((p,i)=>P(p[0],p[1])+(i?' l':' m')).join(' ')} h f Q`)}}
else if(s.t=='text'){const o={b:s.b?1:0,c:hx(s.c)};(s.al=='c'?txc:s.al=='r'?txr:tx)(s.s,x0+s.x,y0+s.y,s.sz,o)}})}

/* =====================================================================
   CARTE D'EMPATHIE
   ===================================================================== */
const em=()=>S.em&&typeof S.em=='object'&&!A(S.em)?S.em:(S.em={});
const EMK=[['pense','Pense','Ce qu’il pense sans forcément le dire.'],['ressent','Ressent','Ses émotions, ses craintes, ses envies.'],['dit','Dit','Ce qu’il exprime à voix haute, avec ses mots.'],['fait','Fait','Ses actions et comportements observables.']];
const emN=()=>['pense','ressent','dit','fait','frus','bes'].filter(k=>String(em()[k]||'').trim()).length;
const EMP={n:emN,
page(){const pn=esc((S.p&&S.p.nom)||'Persona');
return sec('Carte d’empathie','Mets-toi à la place de ton persona : ce qu’il pense, ressent, dit et fait, puis ce qui le freine et ce dont il a besoin. Un élément par ligne.',
`<div class="card"><p class="Hint">Le persona est au centre de la carte. Tu peux reprendre ses frustrations et ses besoins déjà saisis dans « À propos ».</p><div class="Acts"><button class="Ghost" data-xa="em:fill">Reprendre frustrations et besoins du persona</button></div></div>
<div class="EmWrap"><div class="EmGrid">${EMK.map(([k,t,h])=>`<div class="card EmQ"><h3>${t}</h3><p class="Hint">${h}</p>${T('em.'+k,'Un élément par ligne',5)}</div>`).join('')}<div class="EmCore" aria-hidden="true"><span>${pn}</span></div></div></div>
<div class="EmFoot"><div class="card"><h3>Frustrations</h3>${T('em.frus','Ce qui le freine',3)}</div><div class="card"><h3>Besoins</h3>${T('em.bes','Ce dont il a besoin',3)}</div></div>`)},
pdf(c){const{sect,need,tx,txc,box,circ,blk,hg,wrap,hx,C,M,CW,empty}=c;sect('em','Carte d’empathie');const d=em();
if(!emN()){empty('Carte d’empathie non renseignée.');return}
const gap=12,w=(CW-gap)/2,sz=9,lw=w-44,pn=(S.p&&S.p.nom)||'Persona';
const ih=k=>ln0(d[k]).reduce((a,t)=>a+wrap(t,sz,0,lw).length*12.4+4,0),rh=ks=>Math.max(104,...ks.map(k=>ih(k)+46)),h1=rh(['pense','ressent']),h2=rh(['dit','fait'])+14,fh=k=>Math.max(38,hg(d[k]||'—',w-112,sz)+22),h3=Math.max(fh('frus'),fh('bes'));
need(h1+gap+h2+gap+h3);const y0=c.y;
[['pense','PENSE',0,y0,h1],['ressent','RESSENT',1,y0,h1],['dit','DIT',0,y0+h1+gap,h2],['fait','FAIT',1,y0+h1+gap,h2]].forEach(([k,t,col,yy,hh])=>{const x=M+col*(w+gap),o=yy>y0?14:0;box(x,yy,w,hh,{f:C.bg,s:C.bd,lw:1,r:10});tx(t,x+14,yy+20+o,8,{b:1,c:C.bl});let ty=yy+36+o;const L=ln0(d[k]);if(!L.length)tx('—',x+14,ty+8,sz,{c:C.lt});L.forEach(it=>{circ(x+17,ty+6,2.2,{f:C.bl});ty+=blk(it,x+28,ty,lw,sz,{c:C.ch})+4})});
const cx=M+CW/2,cy=y0+h1+gap/2;circ(cx,cy,31,{f:C.bl,s:C.wh,lw:3});const pl=wrap(pn,7.8,1,54).slice(0,3);pl.forEach((l,i)=>txc(l,cx,cy+(i-(pl.length-1)/2)*9.5+2.8,7.8,{b:1,c:C.wh}));
const yb=y0+h1+gap+h2+gap;[['frus','FRUSTRATIONS',0],['bes','BESOINS',1]].forEach(([k,t,col])=>{const x=M+col*(w+gap);box(x,yb,w,h3,{f:C.wh,s:C.bd,lw:1,r:10});tx(t,x+14,yb+22,8,{b:1,c:C.bl});blk(d[k]||'—',x+104,yb+11,w-118,sz,{c:C.mu})});
c.y=yb+h3+6}};

/* =====================================================================
   PARCOURS UTILISATEUR
   ===================================================================== */
const nsx=()=>({t:'',a:'',p:'',e:'3',f:'',o:''});
const uj=()=>{if(!S.uj||typeof S.uj!='object'||A(S.uj))S.uj={};if(!A(S.uj.st))S.uj.st=[];S.uj.st=S.uj.st.filter(z=>z&&typeof z=='object').slice(0,8);while(S.uj.st.length<5)S.uj.st.push(nsx());return S.uj};
const ujSteps=()=>{const all=uj().st;let last=-1;all.forEach((z,i)=>{if(['t','a','p','f','o'].some(k=>String(z[k]||'').trim()))last=i});return all.slice(0,last+1)};
const EMO=[['1','1 · Très négatif'],['2','2 · Négatif'],['3','3 · Neutre'],['4','4 · Positif'],['5','5 · Très positif']];
function curve(){const st=uj().st,n=st.length,W=600,H=124,px=i=>46+(i+.5)*((W-70)/n),py=e=>18+(5-e)/4*(H-52);
const pts=st.map((z,i)=>+z.e>=1&&+z.e<=5?[px(i),py(+z.e)]:null).filter(Boolean);
return`<svg class="UjCurve" viewBox="0 0 ${W} ${H}" role="img" aria-label="Courbe émotionnelle du parcours"><line x1="40" y1="${py(3)}" x2="${W-12}" y2="${py(3)}" stroke="currentColor" stroke-opacity=".35" stroke-dasharray="4 4"/><text x="14" y="${py(5)+4}" font-size="13" font-weight="700" fill="currentColor">+</text><text x="14" y="${py(1)+4}" font-size="13" font-weight="700" fill="currentColor">–</text>${pts.length>1?`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="var(--Primary)" stroke-width="2.6" stroke-linejoin="round"/>`:''}${pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="var(--Card)" stroke="var(--Primary)" stroke-width="2.6"/>`).join('')}${st.map((z,i)=>`<text x="${px(i)}" y="${H-8}" text-anchor="middle" font-size="11" fill="currentColor" fill-opacity=".7">${i+1}</text>`).join('')}</svg>`}
const UJ={n:()=>ujSteps().length,
page(){const st=uj().st;
return sec('Parcours utilisateur','Suis l’expérience de ton persona étape par étape : ce qu’il fait, pense et ressent, ce qui coince et ce qui pourrait l’aider. Un élément par ligne.',
`<div class="card UjCard"><h3>Courbe émotionnelle</h3>${curve()}</div>
<div class="UjGrid">${st.map((z,i)=>`<div class="card UjStep"><div class="hd"><b>Étape ${i+1}</b><span><button data-xa="uj:mv:${i}:-1" aria-label="Déplacer l’étape ${i+1} vers la gauche"${i?'':' disabled'}>←</button> <button data-xa="uj:mv:${i}:1" aria-label="Déplacer l’étape ${i+1} vers la droite"${i<st.length-1?'':' disabled'}>→</button> <button data-xa="uj:del:${i}"${st.length>2?'':' disabled'}>Supprimer</button></span></div>${L('Intitulé',I('uj.st.'+i+'.t','Ex. Découverte'))}${L('Actions',T('uj.st.'+i+'.a','Ce qu’il fait',3))}${L('Pensées',T('uj.st.'+i+'.p','Ce qu’il pense',3))}${L('Émotion',SEL('uj.st.'+i+'.e',z.e,EMO,'Émotion de l’étape '+(i+1)))}${L('Points de friction',T('uj.st.'+i+'.f','Ce qui le bloque',3))}${L('Opportunités',T('uj.st.'+i+'.o','Ce qui pourrait l’aider',3))}</div>`).join('')}</div>
<div class="Acts"><button class="BtnSolid sm" data-xa="uj:add"${st.length<8?'':' disabled'}>+ Ajouter une étape</button></div>`)},
pdf(c){const{sect,need,tx,box,circ,ln,raw,f,PH,blk,wrap,hx,C,M,CW,empty}=c;sect('uj','Parcours utilisateur');const st=ujSteps();
if(!st.length){empty('Parcours non renseigné.');return}
const n=st.length,lw=68,g=6,x0=M+lw+g,cw=(CW-lw-g-(n-1)*g)/n,sz=n>5?7:7.6,lh=sz*1.36,tot=n*cw+(n-1)*g;
const ch=k=>Math.max(46,...st.map(z=>ln0(z[k]).reduce((a,t)=>a+wrap(t,sz,0,cw-26).length*lh+3,0)+18)),hs={a:ch('a'),p:ch('p'),f:ch('f'),o:ch('o'),e:88};
const hdr=()=>{st.forEach((z,i)=>{const x=x0+i*(cw+g);box(x,c.y,cw,24,{f:C.bl,r:4});tx(cut((i+1)+' · '+(String(z.t||'').trim()||'Étape'),8,1,cw-14),x+8,c.y+15.5,8,{b:1,c:C.wh})});c.y+=24+g};
need(24+g+hs.a+g);hdr();
[['a','Actions',C.bl],['p','Pensées',C.bl],['e','Émotions'],['f','Points de friction',C.rd],['o','Opportunités',C.bl]].forEach(([k,lab,col])=>{const h=hs[k],b=c.y;need(h+g);if(c.y<b)hdr();const yy=c.y;
 box(M,yy,lw,h,{f:C.soft,r:8});wrap(lab,8.2,1,lw-14).forEach((l,i,a)=>tx(l,M+8,yy+h/2+(i-(a.length-1)/2)*10+3,8.2,{b:1,c:C.ch}));
 st.forEach((z,i)=>{const x=x0+i*(cw+g);box(x,yy,cw,h,k=='e'?{f:C.bg,s:C.bd,lw:1,r:8}:{f:C.wh,s:C.bd,lw:1,r:8});
  if(k!='e'){let ty=yy+10;ln0(z[k]).forEach(t=>{circ(x+10,ty+sz*.55,1.8,{f:col});ty+=blk(t,x+18,ty,cw-26,sz,{c:C.ch})+3})}});
 if(k=='e'){const my=yy+h/2;raw(`q [3 3] 0 d ${C.lt} RG .6 w ${f(x0)} ${f(PH-my)} m ${f(x0+tot)} ${f(PH-my)} l S Q`);tx('+',x0+8,yy+15,9,{b:1,c:C.mu});tx('–',x0+8,yy+h-7,9,{b:1,c:C.mu});
  const pts=st.map((z,i)=>({x:x0+i*(cw+g)+cw/2,e:+z.e})).filter(p=>p.e>=1&&p.e<=5).map(p=>({x:p.x,y:yy+18+(5-p.e)/4*(h-36)}));
  pts.forEach((p,i)=>{if(i){const q=pts[i-1];ln(q.x,q.y,p.x,p.y,C.bl,1.8)}});pts.forEach(p=>circ(p.x,p.y,4.4,{f:C.wh,s:C.bl,lw:1.8}))}
 c.y=yy+h+g})}};

/* =====================================================================
   USER FLOW
   ===================================================================== */
const uf=()=>{if(!S.uf||typeof S.uf!='object'||A(S.uf))S.uf={};if(!A(S.uf.n))S.uf.n=[];S.uf.n=S.uf.n.filter(z=>z&&typeof z=='object').slice(0,24);return S.uf};
const UFK=[['start','Début'],['step','Étape'],['dec','Décision'],['end','Fin']];
const UFX=[{t:'Arrivée',k:'start'},{t:'Accueil',k:'step'},{t:'Besoin clair ?',k:'dec',alt:'Blog / FAQ',ret:'1'},{t:'Services',k:'step'},{t:'Étude de cas',k:'step'},{t:'Contact',k:'step'},{t:'Confirmation',k:'end'}];
function flow(N,W){setPal();const sh=[],n=N.length;if(!n)return{h:0,sh};
const gap=18,pm=Math.max(2,Math.min(7,Math.floor((W-24+gap)/(68+gap)))),rows=Math.ceil(n/pm),per=Math.ceil(n/rows),nw=Math.min(98,(W-24-(per-1)*gap)/per),nh=34,dh=52,fs=7.4,pos=[],ri=[];let y=6;
const hasAlt=z=>z.k=='dec'&&String(z.alt||'').trim();
for(let r=0;r<rows;r++){const it=N.slice(r*per,(r+1)*per),H0=it.some(z=>z.k=='dec')?dh:nh,ex=it.some(hasAlt)?24+nh+4:0,tot=it.length*nw+(it.length-1)*gap,x0=(W-tot)/2,cy=y+H0/2;
 it.forEach((z,j)=>{const h=z.k=='dec'?dh:nh,x=x0+j*(nw+gap);pos[r*per+j]={x,y:cy-h/2,w:nw,h,cx:x+nw/2,cy,row:r}});ri.push({y,H0,ex});y+=H0+ex+(r<rows-1?32:6)}
const arrow=(pts,dash)=>sh.push({t:'path',pts,arrow:1,dash:!!dash,lw:1.3}),lab=(s,x,yy,al)=>sh.push({t:'text',x,y:yy,s,sz:6.6,b:1,c:BL,al:al||'c'});
N.forEach((z,i)=>{const p=pos[i],k=z.k,pill=k=='start'||k=='end',t=String(z.t||'').trim()||(k=='dec'?'Décision ?':k=='start'?'Début':k=='end'?'Fin':'Étape');
 sh.push({t:k=='dec'?'dia':'rect',x:p.x,y:p.y,w:p.w,h:p.h,r:pill?p.h/2:5,f:pill?BL:k=='dec'?SF:WH,s:BL,lw:1.2,lines:wr(t,fs,1,k=='dec'?p.w*.56:p.w-14).slice(0,3),sz:fs,tc:pill?WH:BL,b:1});
 if(hasAlt(z)){const ay=p.y+p.h+24,al=String(z.alt).trim();arrow([[p.cx,p.y+p.h],[p.cx,ay]]);lab('Non',p.cx+5,p.y+p.h+15,'l');
  sh.push({t:'rect',x:p.x,y:ay,w:p.w,h:nh,r:5,f:WH,s:BL,lw:1.2,lines:wr(al,fs,1,p.w-14).slice(0,3),sz:fs,tc:BL,b:1});
  const rt=z.ret;if(rt!==''&&rt!=null&&!isNaN(+rt)&&+rt<i&&pos[+rt]&&pos[+rt].row==p.row){const tg=pos[+rt];arrow([[p.x,ay+nh/2],[tg.cx,ay+nh/2],[tg.cx,tg.y+tg.h]],1)}}
 if(i<n-1){const b=pos[i+1];
  if(b.row==p.row){arrow([[p.x+p.w,p.cy],[b.x,b.cy]]);if(hasAlt(z))lab('Oui',p.x+p.w+gap/2,p.cy-5)}
  else{const q=ri[p.row],ey=q.y+q.H0+q.ex+16,sp=hasAlt(z)?[[p.x+p.w,p.cy],[p.x+p.w+10,p.cy],[p.x+p.w+10,ey]]:[[p.cx,p.y+p.h],[p.cx,ey]];arrow([...sp,[b.cx,ey],[b.cx,b.y]]);if(hasAlt(z))lab('Oui',p.x+p.w+5,p.cy-5,'l')}}});
return{h:y,sh}}
const UF={n:()=>uf().n.filter(z=>String(z.t||'').trim()).length,
page(){const N=uf().n,idx=(i,k)=>`${i+1}`;
const row=(z,i)=>`<div class="UfRow"><span class="UfN">${i+1}</span><div class="UfMain">${SEL('uf.n.'+i+'.k',z.k||'step',UFK,'Type de l’étape '+(i+1))}${I('uf.n.'+i+'.t','Intitulé de l’étape')}<span class="UfCtl"><button data-xa="uf:mv:${i}:-1" aria-label="Monter"${i?'':' disabled'}>↑</button><button data-xa="uf:mv:${i}:1" aria-label="Descendre"${i<N.length-1?'':' disabled'}>↓</button><button data-xa="uf:del:${i}" aria-label="Supprimer">×</button></span></div>${z.k=='dec'?`<div class="UfAlt">${L('Si non, brancher vers',I('uf.n.'+i+'.alt','Ex. Blog / FAQ'))}${L('Puis revenir à',SEL('uf.n.'+i+'.ret',z.ret??'',[['','Pas de retour'],...N.slice(0,i).map((q,j)=>[String(j),(j+1)+' · '+(String(q.t||'').trim()||'Étape')])],'Retour vers l’étape'))}</div>`:''}</div>`;
const W=640,fl=flow(N,W);
return sec('User flow','Dessine le chemin que suit l’utilisateur pour atteindre son objectif : un début, des étapes, des décisions avec leur branche alternative, et une fin.',
`<div class="card"><h3>Étapes du parcours</h3><p class="Hint">Dans l’ordre de lecture, de gauche à droite. Une décision peut renvoyer vers une page alternative, puis revenir à une étape précédente.</p>${N.length?N.map(row).join(''):'<p class="Empty">Aucune étape pour le moment.</p>'}<div class="Acts"><button class="BtnSolid sm" data-xa="uf:add"${N.length<24?'':' disabled'}>+ Ajouter une étape</button>${N.length?'':'<button class="Ghost" data-xa="uf:ex">Insérer un exemple</button>'}</div></div>
<div class="card"><h3>Aperçu</h3>${N.length?`<div class="DiagWrap">${toSVG(fl.sh,W,fl.h,'User flow')}</div>`:'<p class="Empty">L’aperçu apparaît dès la première étape.</p>'}</div>`)},
pdf(c){const{sect,need,empty,CW}=c;sect('uf','User flow');const N=uf().n.filter(z=>String(z.t||'').trim());
if(!N.length){empty('User flow non renseigné.');return}
const fl=flow(N.map(z=>({...z})),CW);need(fl.h+4);toPDF(c,fl.sh,c.M,c.y);c.y+=fl.h+10}};

/* =====================================================================
   SITEMAP EN ARBRE
   ===================================================================== */
function smForest(){const roots=[],st=[];(S.map||[]).forEach(x=>{if(!x||typeof x!='object')return;const d=Math.max(0,+x.d||0),nd={t:String(x.t||'').trim()||'Page sans titre',c:[],d,dep:0};while(st.length&&st[st.length-1].d>=d)st.pop();if(st.length){const p=st[st.length-1];nd.dep=p.dep+1;p.c.push(nd)}else roots.push(nd);st.push(nd)});return roots}
const flat=(n,out=[])=>{n.c.forEach(k=>{out.push(k);flat(k,out)});return out};
function smLayout(root,W){setPal();const gap=14,mc=Math.max(1,Math.min(6,Math.floor((W-8+gap)/(88+gap)))),kids=root.c,nk=kids.length,rw=Math.min(180,Math.max(104,mt(root.t,9.6,1)+34)),rh=28,segs=[],S1='#9DB4DD';
const rootBox=()=>({t:'rect',x:(W-rw)/2,y:0,w:rw,h:rh,r:6,f:BL,s:BL,lw:1,lines:wr(root.t,9.6,1,rw-14).slice(0,1),sz:9.6,tc:WH,b:1});
if(!nk)return[{h:rh+6,sh:[rootBox()]}];
const cols=Math.min(nk,mc),colW=Math.min(122,(W-10-(cols-1)*gap)/cols),nr=Math.ceil(nk/cols),spine=4;
for(let r=0;r<nr;r++){const it=kids.slice(r*cols,(r+1)*cols),sh=[],busY=r?8:rh+18,top=busY+14,tw=it.length*colW+(it.length-1)*gap,X0=(W-tw)/2;let rowH=28;
 const stacks=it.map(k=>flat(k).map(n=>{const ind=(n.dep-2)*10,L=wr(n.t,7.4,0,colW-14-ind-12).slice(0,2);return{n,ind,L,h:L.length>1?30:20}}));
 const stackH=stacks.map(s=>s.length?6+s.reduce((a,q)=>a+q.h+6,0):0);rowH=28+Math.max(0,...stackH);
 const h=top+rowH+20,last=r==nr-1;
 if(!r)sh.push(rootBox());
 const cxs=it.map((_,j)=>X0+j*(colW+gap)+colW/2),mid=W/2;
 if(!r){sh.push({t:'path',pts:[[mid,rh],[mid,busY]],lw:1.4,col:MU})}
 if(it.length>1||nr>1){const a=nr>1?spine:Math.min(cxs[0],mid),b=Math.max(cxs[cxs.length-1],nr>1?cxs[cxs.length-1]:mid);sh.push({t:'path',pts:[[a,busY],[b,busY]],lw:1.4,col:MU})}
 if(nr>1){sh.push({t:'path',pts:[[spine,r?0:busY],[spine,last?busY:h]],lw:1.4,col:MU})}
 it.forEach((k,j)=>{const cx=cxs[j],x=cx-colW/2;sh.push({t:'path',pts:[[cx,busY],[cx,top]],lw:1.4,col:MU});
  sh.push({t:'rect',x,y:top,w:colW,h:28,r:6,f:BL,s:BL,lw:1,lines:wr(k.t,8.4,1,colW-12).slice(0,2),sz:8.4,tc:WH,b:1});
  let yy=top+28+6;const st=stacks[j];if(st.length){const lx=x+8;let ly=yy;
   st.forEach(q=>{const bx=x+14+q.ind;sh.push({t:'path',pts:[[lx,ly+q.h/2],[bx,ly+q.h/2]],lw:1.1,col:S1});
    sh.push({t:'rect',x:bx,y:ly,w:colW-14-q.ind,h:q.h,r:5,f:SF,s:BD,lw:1,lines:q.L,sz:7.4,tc:MU,b:0});ly+=q.h+6});
   sh.push({t:'path',pts:[[lx,top+28],[lx,yy+st.reduce((a,q,i)=>i<st.length-1?a+q.h+6:a,0)+st[st.length-1].h/2]],lw:1.1,col:S1})}});
 segs.push({h,sh})}
return segs}
function smShapes(W){const all=[];let y=0;smForest().forEach(t=>{smLayout(t,W).forEach(sg=>{sg.sh.forEach(s=>all.push(shift(s,y)));y+=sg.h});y+=16});return{h:y,sh:all}}
const shift=(s,dy)=>s.t=='path'?{...s,pts:s.pts.map(p=>[p[0],p[1]+dy])}:{...s,y:s.y+dy};

/* =====================================================================
   IMPORT AUTOMATIQUE DEPUIS UN SITEMAP .XML
   Lecture directe du fichier (ou relais public si le site bloque le CORS), sans clé.
   ===================================================================== */
const SMX={u:null,proxy:1,busy:0,msg:'',err:0,prev:null};
const smxDef=()=>{const u=String((S.site&&S.site.u)||'').trim();if(!u||u=='https://')return'';try{return new URL(/^https?:\/\//i.test(u)?u:'https://'+u).origin+'/sitemap.xml'}catch(e){return''}};
const smxIsX=t=>/<(urlset|sitemapindex)/i.test(t);
async function smxGet(url,proxy,ok){
 let why='';
 const go=async(u,ms)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{return await fetch(u,{signal:c.signal,cache:'no-store'})}finally{clearTimeout(t)}};
 try{const r=await go(url,20000);if(r.ok){const tx=await r.text();if(ok(tx))return tx;why='le fichier n’est pas un sitemap XML (les .xml.gz ne sont pas lus)'}else why='le site répond '+r.status}catch(e){why=e.name=='AbortError'?'délai dépassé':'lecture directe bloquée par le navigateur (CORS)'}
 if(!proxy)throw new Error(why+' — coche le relais public pour réessayer');
 try{const r=await go('https://api.allorigins.win/raw?url='+encodeURIComponent(url),30000),tx=r.ok?await r.text():'';if(ok(tx))return tx}catch(e){}
 throw new Error(why+', et le relais public n’a rien renvoyé d’exploitable')}
const smxLocs=tx=>[...tx.matchAll(/<loc>\s*(?:<!\[CDATA\[)?\s*([^<\]\s]+)\s*(?:\]\]>)?\s*<\/loc>/gi)].map(m=>m[1].replace(/&amp;/g,'&'));
const smxEXT=/\.(pdf|jpe?g|png|gif|webp|svg|ico|zip|xml|json|css|js|mp4|mp3|docx?|xlsx?|pptx?)$/i;
const smxTitle=s=>{s=s.replace(/\.(html?|php|aspx?)$/i,'').replace(/[-_+]+/g,' ').replace(/\s+/g,' ').trim();return s?s.charAt(0).toUpperCase()+s.slice(1):'Page'};
function smxTree(urls){
 const root={ch:new Map()};
 urls.forEach(u=>{let x;try{x=new URL(u)}catch(e){return}
  const segs=x.pathname.split('/').filter(Boolean).map(s=>{try{return decodeURIComponent(s)}catch(e){return s}});
  if(segs.length&&/^index\.(html?|php)$/i.test(segs[segs.length-1]))segs.pop();
  let nd=root;segs.forEach(s=>{const k=s.toLowerCase();if(!nd.ch.has(k))nd.ch.set(k,{t:smxTitle(s),ch:new Map()});nd=nd.ch.get(k)})});
 const out=[{t:'Accueil',d:0}],walk=(nd,d)=>nd.ch.forEach(c=>{out.push({t:c.t,d:Math.min(5,d)});walk(c,d+1)});
 walk(root,1);return out}
async function smxRun(){
 const A0=S,fail=m=>{SMX.err=1;SMX.msg=m},val=SMX.u==null?smxDef():SMX.u;
 let url=String(val||'').trim();
 if(!url){fail('Indique l’adresse du sitemap (ou celle du site).');show(cur,1);return}
 if(!/^https?:\/\//i.test(url))url='https://'+url;
 let u0;try{u0=new URL(url)}catch(e){fail('Adresse non reconnue : saisis-la sous la forme exemple.fr.');show(cur,1);return}
 SMX.busy=1;SMX.err=0;SMX.msg='Lecture du sitemap…';show(cur,1);
 try{
  let sm=url;
  if(!/\.xml$/i.test(u0.pathname)){sm=u0.origin+'/sitemap.xml';
   try{const rb=await smxGet(u0.origin+'/robots.txt',SMX.proxy,t=>!/^\s*</.test(t)),mm=rb.match(/^\s*sitemap:\s*(\S+)/im);if(mm)sm=mm[1]}catch(e){}}
  const tx=await smxGet(sm,SMX.proxy,smxIsX);let urls=[];
  if(/<sitemapindex/i.test(tx)){for(const k of smxLocs(tx).filter(u=>!/image|video|news/i.test(u)).slice(0,12)){try{urls.push(...smxLocs(await smxGet(k,SMX.proxy,smxIsX)))}catch(e){}if(urls.length>=3000)break}}else urls=smxLocs(tx);
  const host=new URL(sm).hostname.replace(/^www\./,''),seen=new Set(),ok=[];
  urls.forEach(u=>{try{const x=new URL(u);if(!/^https?:$/.test(x.protocol)||x.hostname.replace(/^www\./,'')!=host||smxEXT.test(x.pathname))return;x.hash='';if(!seen.has(x.href)){seen.add(x.href);ok.push(x.href)}}catch(e){}});
  if(!ok.length)throw new Error('aucune page exploitable dans '+sm);
  let tree=smxTree(ok),cut=0;if(tree.length>300){cut=tree.length-300;tree=tree.slice(0,300)}
  if(S!==A0)return;
  SMX.prev=JSON.parse(JSON.stringify(S.map||[]));S.map=tree;save();
  SMX.msg=ok.length+' page(s) lue(s) dans le sitemap → '+tree.length+' entrée(s) dans l’arborescence'+(cut?' ('+cut+' de plus ignorée(s), limite de 300)':'')+'. Les noms viennent des adresses : renomme-les au besoin.'
 }catch(e){fail('Import impossible : '+(e.message||'échec'));}
 SMX.busy=0;show(cur,1)}
document.addEventListener('input',e=>{const t=e.target;if(t.id=='smx-u')SMX.u=t.value;else if(t.id=='smx-p')SMX.proxy=t.checked?1:0});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.id=='smx-u'&&!SMX.busy){e.preventDefault();smxRun()}});
document.addEventListener('click',e=>{const b=e.target.closest('button[data-smx]');if(!b||SMX.busy)return;
 if(b.dataset.smx=='undo'){if(SMX.prev){S.map=SMX.prev;SMX.prev=null;SMX.err=0;SMX.msg='Import annulé : l’arborescence précédente est restaurée.';save();show(cur,1)}}
 else smxRun()});

const SMAP={importer(){const v=SMX.u==null?smxDef():SMX.u;return`<div class="card SmxCard"><h3>Importer depuis le sitemap du site</h3><p class="Hint">Indique l’adresse du fichier .xml (ou simplement celle du site) : les pages sont lues puis rangées en arborescence d’après leurs URL. Remplace l’arborescence actuelle, avec un bouton pour annuler.</p><div class="SaRow SmxRow"><label class="f"><span>Adresse du sitemap</span><input id="smx-u" type="url" inputmode="url" placeholder="https://exemple.fr/sitemap.xml" value="${esc(v)}"></label><button class="BtnSolid sm" data-smx="run"${SMX.busy?' disabled':''}>${SMX.busy?'Lecture…':'Générer le sitemap'}</button></div><div class="SaSrc"><label class="ck"><input type="checkbox" id="smx-p"${SMX.proxy?' checked':''}><span>Relais public si la lecture directe est bloquée<small>allorigins.win reçoit l’adresse du sitemap</small></span></label></div>${SMX.msg?`<p class="SmxMsg${SMX.err?' err':''}" role="status">${esc(SMX.msg)}</p>`:''}${SMX.prev&&!SMX.busy?'<div class="Acts"><button class="Ghost" data-smx="undo">Annuler l’import</button></div>':''}</div>`},
preview(){const W=640,r=smShapes(W);return`<div class="card"><h3>Aperçu de l’arborescence</h3>${r.sh.length?`<div class="DiagWrap">${toSVG(r.sh,W,r.h,'Arborescence du site')}</div>`:'<p class="Empty">Ajoute des pages pour voir l’arborescence.</p>'}</div>`},
pdf(c){const{sect,need,empty,CW,M}=c;sect('map','Sitemap');const T=smForest();if(!T.length){empty('Aucune page.');return}
T.forEach(root=>{smLayout(root,CW).forEach(sg=>{need(sg.h+2);toPDF(c,sg.sh,M,c.y);c.y+=sg.h});c.y+=14})}};

/* =====================================================================
   SYNTHÈSE AUTOMATIQUE : matrice de priorisation + checklist
   ===================================================================== */
const norm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const HEAVY=/refonte|architecture|facette|crawl|mobile|vitesse|core web|lcp|performance|accessib|parcours|navigation|migration|https|hierarchie|conversion|formulaire|responsive/,LIGHT=/\balt\b|meta|title|balise|\bh1\b|titre|robots|sitemap|ancre|favicon|canonical|langue|\burl\b|libelle|cta|appel a l.action|coordonnees|mentions/;
const effort=t=>{const s=norm(t);return HEAVY.test(s)?3:LIGHT.test(s)?1:2};
const NLE=[2,2,2,2,2,2,3,2,1,3];
const SYG=[['seo','Audit SEO'],['co','Audit Contenu'],['ux','Audit UX'],['nl','Heuristiques de Nielsen'],['pr','Autres actions']];
const TAG={now:'Quick win',next:'Projet majeur',later:'Si le temps',skip:'À écarter'};
function list(){const L=[];
['seo','co','ux'].forEach(k=>((S.au&&S.au[k])||[]).forEach(x=>{if(!x||x.h||x.s===''||x.s==null||!(+x.s<=1))return;const t=String(x.t||'').trim();if(!t)return;const w=wt(x),i=Math.max(1,Math.min(4,(+x.s==0?3:2)+w-1));L.push({src:k,t,i,e:effort(t),note:String(x.n||'').trim(),done:false})}));
try{NL.H.forEach((h,k)=>{const v=NL.sv(k);if(v==null||v<2)return;L.push({src:'nl',t:h[0],i:Math.max(2,Math.min(4,v)),e:NLE[k]||2,note:NL.nt(k),done:false})})}catch(x){}
(S.pr||[]).forEach(z=>{if(!z||!String(z.t||'').trim()||z.src=='nl')return;L.push({src:'pr',t:String(z.t).trim(),i:+z.i||2,e:+z.e||2,note:'',done:z.st=='done'})});
L.forEach(z=>z.ph=phase(z));const o={now:0,next:1,later:2,skip:3};
L.map((z,k)=>({z,k})).sort((a,b)=>o[a.z.ph]-o[b.z.ph]||b.z.i-a.z.i||a.z.e-b.z.e||a.k-b.k).forEach(({z},n)=>z.n=n+1);
return L.sort((a,b)=>a.n-b.n)}
const SYN={list,
pageMatrix(){const L=list().filter(z=>!z.done),Q=[['now','Quick wins'],['next','Projets majeurs'],['later','Si on a le temps'],['skip','À écarter']];
return sec('Matrice de priorisation','Générée automatiquement à partir de tes audits : l’impact de chaque amélioration face à son effort.',L.length?`<div class="AmxGrid">${Q.map(([p,t])=>{const it=L.filter(z=>z.ph==p);return`<div class="card AmxQ"><h3>${t} <small>${it.length}</small></h3>${it.length?`<ul>${it.map(z=>`<li><b>${z.n}</b> ${esc(z.t)}</li>`).join('')}</ul>`:'<p class="Empty">—</p>'}</div>`}).join('')}</div><p class="Hint">Impact estimé d’après la note et le poids de chaque critère ; effort estimé d’après le type d’intervention. Les actions de l’onglet Priorisation gardent l’impact et l’effort que tu as saisis.</p>`:'<p class="Empty">Aucune amélioration détectée : note des critères d’audit (« Absent » ou « Faible ») ou ajoute des actions dans la priorisation.</p>')},
pageCheck(){const L=list().filter(z=>z.ph!='skip'),gs=SYG.map(([k,name])=>({name,it:L.filter(z=>z.src==k)})).filter(g=>g.it.length);
return sec('Checklist des améliorations','Générée automatiquement : les améliorations à réaliser, à cocher au fil de l’eau.',gs.length?gs.map((g,i)=>`<div class="card CkGroup"><h3><span>${String(i+1).padStart(2,'0')}</span> ${esc(g.name)}</h3><ul class="CkList">${g.it.map(z=>`<li><span class="CkBox${z.done?' on':''}" aria-hidden="true"></span><b>${z.n}</b><span class="CkT">${esc(z.t)}</span><em>${TAG[z.ph]||''}</em></li>`).join('')}</ul></div>`).join(''):'<p class="Empty">Aucune amélioration à réaliser pour le moment.</p>')},

matrix(c){setPal();const{sect,need,tx,txc,txr,raw,f,PH,box,ln,hx,C,M,CW,BOT,blk,rr,enc,wd}=c;const L=list().filter(z=>!z.done);if(!L.length)return;
sect('amx','Matrice de priorisation');
const ax=30,x0=M+ax,W=CW-ax,H=Math.max(220,Math.min(BOT-c.y-70,410)),qw=W/2,qh=H/2,y0=c.y+4;
const Q={now:[0,0,SF,'Quick wins'],next:[1,0,BG,'Projets majeurs'],later:[0,1,WH,'Si on a le temps'],skip:[1,1,WH,'À écarter']};
raw(`q ${rr(x0,y0,W,H,12)} W n`);Object.values(Q).forEach(([a,b,fill])=>box(x0+a*qw,y0+b*qh,qw,qh,{f:hx(fill)}));raw('Q');
ln(x0+qw,y0,x0+qw,y0+H,C.bd,1);ln(x0,y0+qh,x0+W,y0+qh,C.bd,1);box(x0,y0,W,H,{s:C.bd,lw:1.2,r:12});
const cap=Math.max(3,Math.floor((qh-40)/13.5));
Object.entries(Q).forEach(([p,[a,b,,name]])=>{const x=x0+a*qw,yy=y0+b*qh,it=L.filter(z=>z.ph==p);tx(name,x+14,yy+23,10,{b:1,c:C.bl});txr(String(it.length),x+qw-14,yy+23,8,{c:C.lt});
 const sh=it.length>cap?cap-1:it.length;it.slice(0,sh).forEach((z,i)=>{const ty=yy+42+i*13.5;tx(String(z.n),x+14,ty,7.8,{b:1,c:C.bl});tx(cut(z.t,7.8,0,qw-56),x+30,ty,7.8,{c:C.ch})});
 if(it.length>sh)tx('+ '+(it.length-sh)+' autre'+(it.length-sh>1?'s':'')+' (voir la checklist)',x+14,yy+42+sh*13.5,7.4,{c:C.lt})});
txr('Fort',x0-6,y0+12,7.4,{c:C.lt});txr('Faible',x0-6,y0+H-2,7.4,{c:C.lt});
raw(`BT /F2 8 Tf ${C.mu} rg 0 1 -1 0 ${f(M+10)} ${f(PH-(y0+H/2)-wd('IMPACT',8,1)/2)} Tm (IMPACT) Tj ET`);
tx('Léger',x0,y0+H+13,7.4,{c:C.lt});txr('Lourd',x0+W,y0+H+13,7.4,{c:C.lt});txc('EFFORT',x0+W/2,y0+H+14,8,{b:1,c:C.mu});
const nb=blk('Impact estimé d’après la note et le poids de chaque critère ; effort estimé d’après le type d’intervention. Les actions de l’onglet Priorisation gardent l’impact et l’effort que tu as saisis.',M,y0+H+26,CW,7.8,{c:C.mu});c.y=y0+H+26+nb+6},
check(c){const{sect,need,tx,txr,box,ln,C,M,CW,BOT,blk,wrap}=c;const L=list().filter(z=>z.ph!='skip');if(!L.length)return;
sect('ack','Checklist des améliorations');const lw=CW-44-96,gs=SYG.map(([k,name])=>({name,it:L.filter(z=>z.src==k)})).filter(g=>g.it.length);
/* tient sur une seule page : on resserre la mise en page tant que ça déborde */
const dims=m=>({sz:m==2?8.6:9.3,pad:m==2?5:12,hd:m==2?28:36,notes:m==0}),rowH=(z,d)=>{const nl=wrap(z.t,d.sz,0,lw).length,nt=d.notes&&z.note?Math.min(2,wrap(z.note,7.6,0,lw).length):0;return nl*d.sz*1.33+nt*10.4+d.pad},tot=d=>gs.reduce((a,g)=>a+d.hd+g.it.reduce((q,z)=>q+rowH(z,d),0)+8,0);
let m=0;while(m<2&&tot(dims(m))>BOT-c.y)m++;const d=dims(m);
gs.forEach((g,gi)=>{need(d.hd+rowH(g.it[0],d));tx(String(gi+1).padStart(2,'0'),M,c.y+14,9,{b:1,c:C.bl});tx(g.name,M+24,c.y+14.5,m==2?12:13,{b:1,c:C.ch});c.y+=d.hd;
 g.it.forEach(z=>{const h=rowH(z,d);need(h);const yy=c.y;
  box(M,yy+1,13,13,{s:C.bl,lw:1.3,r:3.5,f:z.done?C.bl:C.wh});if(z.done){ln(M+3.4,yy+7.6,M+5.8,yy+10.2,C.wh,1.6);ln(M+5.8,yy+10.2,M+10,yy+4.6,C.wh,1.6)}
  tx(String(z.n),M+22,yy+11,8,{b:1,c:C.bl});const lh=blk(z.t,M+40,yy+1.4,lw,d.sz,{c:C.ch});
  if(d.notes&&z.note){const w=wrap(z.note,7.6,0,lw);w.slice(0,2).forEach((l,i)=>tx(i==1&&w.length>2?cut(l+' …',7.6,0,lw):l,M+40,yy+1.4+lh+9+i*10.4,7.6,{c:C.mu}))}
  txr(TAG[z.ph]||'',M+CW,yy+11,7.8,{c:C.mu});c.y+=h});c.y+=8})}};

/* ---------- actions de l'interface ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('button[data-xa]');if(!b)return;const[m,op,i,d]=b.dataset.xa.split(':');
if(m=='em'&&op=='fill'){const x=em(),g=k=>(S.a&&A(S.a[k])?S.a[k]:[]).map(z=>String(z.t||z.x||'').trim()).filter(Boolean).join('\n');if(!String(x.frus||'').trim())x.frus=g('fru');if(!String(x.bes||'').trim())x.bes=g('bes')}
else if(m=='uj'){const a=uj().st;if(op=='add'){if(a.length<8)a.push(nsx())}else if(op=='del'){if(a.length>2){const sn=JSON.stringify(S);a.splice(+i,1);UX.toast('Étape supprimée',{undo:()=>{S=JSON.parse(sn);save();show(cur,1)}})}}else if(op=='mv'){const j=+i+ +d;if(j>=0&&j<a.length)[a[+i],a[j]]=[a[j],a[+i]]}}
else if(m=='uf'){const a=uf().n,fix=f=>a.forEach(z=>{if(z.ret!==''&&z.ret!=null&&!isNaN(+z.ret))z.ret=f(+z.ret)});
 if(op=='add'){if(a.length<24)a.push({t:'',k:'step'})}
 else if(op=='ex')S.uf.n=UFX.map(z=>({...z}));
 else if(op=='del'){const k=+i,sn=JSON.stringify(S);a.splice(k,1);fix(r=>r==k?'':String(r>k?r-1:r));UX.toast('Étape supprimée',{undo:()=>{S=JSON.parse(sn);save();show(cur,1)}})}
 else if(op=='mv'){const k=+i,j=k+ +d;if(j>=0&&j<a.length){[a[k],a[j]]=[a[j],a[k]];fix(r=>String(r==k?j:r==j?k:r))}}}
else return;
save();show(cur,1)});

window.EMP=EMP;window.UJ=UJ;window.UF=UF;window.SMAP=SMAP;window.SYN=SYN;
})();
