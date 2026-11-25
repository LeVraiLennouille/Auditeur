/* ---- Priorisation assistée : impact et effort suggérés, import des constats rédigés, vue « gains rapides » ----
   Les suggestions viennent de règles sur l'intitulé du constat (RULES) : [motif, impact 1 à 4, effort 1 à 4].
   Elles sont à ajuster : seuls les champs vides sont remplis, jamais ceux déjà choisis. */
(()=>{
const RULES=[
[/noindex|robots\.txt|sitemap|robots/i,3,1],
[/title|meta description|meta absente|metas? en double/i,3,1],
[/\bh1\b/i,2,1],
[/canonical/i,2,1],
[/attribut lang|viewport|open graph/i,2,1],
[/liens? (internes? )?cass|introuvable|erreur/i,3,2],
[/\balt\b/i,2,2],
[/lien.*(sans|nom)|ancre/i,2,2],
[/formulaire|libellé|label|bouton/i,3,2],
[/donn[ée]es structur|json-ld/i,2,2],
[/lisib|phrases trop longues|difficile|registre/i,2,3],
[/peu fournies|mot-cl|contenu|répétition/i,2,3],
[/vitesse|lcp|core web|performance|image/i,3,3],
[/accessibilit|contraste|clavier|tabindex|iframe|repère/i,3,3],
[/refonte|refaire|reconstruire|migration|nouvelle? (navigation|architecture)/i,0,4],
[/heuristique/i,0,3]];
const sug=z=>{const t=String(z.t||'');for(const[re,i,e]of RULES)if(re.test(t))return{i:i||0,e};return{i:2,e:2}};
const missing=()=>S.pr.filter(z=>(z.t||'').trim()&&(!z.i||!z.e));
const importable=()=>{const a=[];['seo','co','ux'].forEach(k=>(S.nt[k]||[]).forEach(z=>{const t=(z.t||'').trim();if(t&&(z.x||'').trim()&&!z.rs&&!S.pr.some(p=>p.t==t&&p.src==k))a.push({t,k})}));return a};
const quick=()=>S.pr.filter(z=>(z.t||'').trim()&&z.st!='done'&&phase(z)=='now');
function card(){const mi=missing().length,im=importable().length,q=quick();
return `<div class="card PaCard"><h3>Priorisation assistée</h3><p class="Hint">Importe les constats rédigés avec un impact et un effort suggérés, puis complète ce qui manque. Les suggestions viennent de règles simples sur l’intitulé : à ajuster ensuite. Tes choix déjà faits ne sont jamais modifiés.</p><div class="Acts"><button class="Ghost" data-paa="imp"${im?'':' disabled'}>Importer les constats avec suggestions${im?' ('+im+')':''}</button><button class="Ghost" data-paa="fill"${mi?'':' disabled'}>Compléter impact et effort${mi?' ('+mi+')':''}</button></div>
<h4 class="PaT">Gains rapides</h4>${q.length?`<div class="scr"><table class="tb"><thead><tr><th>Action</th><th>Impact</th><th>Effort</th><th>Statut</th></tr></thead><tbody>${q.map(z=>`<tr><td>${esc(z.t)}</td><td>${esc(IMP[+z.i-1]||'—')}</td><td>${esc(EFF[+z.e-1]||'—')}</td><td>${esc(STN[z.st||'todo'])}</td></tr>`).join('')}</tbody></table></div><p class="Hint">Fort impact, effort léger ou modéré : à traiter en premier.</p>`:'<p class="Empty">Aucun gain rapide pour l’instant : il apparaît dès qu’une action a un impact fort ou majeur et un effort léger ou modéré.</p>'}</div>`}
const p0=R.prio;R.prio=()=>{const h=p0(),i=h.indexOf('</div>')+6;return h.slice(0,i)+card()+h.slice(i)};
document.addEventListener('click',e=>{const b=e.target.closest('button[data-paa]');if(!b)return;const a=b.dataset.paa;
if(a=='imp'){importable().forEach(({t,k})=>{const s=sug({t});S.pr.push({t,i:s.i?String(s.i):'',e:String(s.e),src:k,o:'',d:'',st:'todo'})})}
if(a=='fill'){missing().forEach(z=>{const s=sug(z);if(!z.i&&s.i)z.i=String(s.i);if(!z.e)z.e=String(s.e)})}
save();show(cur,1)});
window.PA={sug,missing,importable,quick,RULES};
})();
