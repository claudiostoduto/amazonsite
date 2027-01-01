{
const $=s=>document.querySelector(s),voci=[...document.querySelectorAll('[data-voce]')];
// I dati Amazon non si mostrano oltre le 24 ore, anche se il bot è fermo.
for(const x of document.querySelectorAll('[data-fino]'))if(Date.now()>Date.parse(x.dataset.fino))x.remove();
// Data italiana: il sito è statico, quindi le scadenze si controllano anche qui.
const oggi=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date());
let cat='',pagina=1;
// Al massimo 4 righe di offerte per pagina: quante sono dipende dalle colonne che entrano nello schermo.
const RIGHE=4,griglia=$('.griglia'),nav=griglia&&$('#conteggio')?document.createElement('nav'):null;
if(nav){nav.className='pagine';nav.setAttribute('aria-label','Pagine delle offerte');griglia.after(nav);}
const colonne=()=>getComputedStyle(griglia).gridTemplateColumns.split(' ').length;
let perPagina=nav?RIGHE*colonne():Infinity;
const filtra=()=>{
  if(!$('#conteggio'))return;
  const q=$('#cerca').value.toLowerCase().trim().split(/\s+/),neg=$('#negozio')?.value||'';const buone=[];
  for(const v of voci){
    const d=v.dataset,ok=(!d.scade||d.scade>=oggi)&&(!cat||d.cat===cat)&&(!neg||d.negozio===neg)&&q.every(p=>d.testo.includes(p));
    v.hidden=!ok;if(ok)buone.push(v);
  }
  const n=buone.length,tot=Math.max(1,Math.ceil(n/perPagina));
  pagina=Math.min(Math.max(1,pagina),tot);
  buone.forEach((v,i)=>v.hidden=Math.floor(i/perPagina)!==pagina-1);
  $('#conteggio').textContent=(n===1?'1 risultato':n+' risultati')+(tot>1?`, pagina ${pagina} di ${tot}`:'');$('#vuoto').hidden=n>0;
  if(nav)disegna(tot);
};
const disegna=tot=>{
  nav.hidden=tot<2;nav.replaceChildren();
  const bottone=(testo,p,nome)=>{
    const b=document.createElement('button');b.type='button';b.textContent=testo;b.disabled=p<1||p>tot;
    if(nome)b.setAttribute('aria-label',nome);
    b.onclick=()=>{
      pagina=p;filtra();ricorda(true);
      (nav.querySelector('[aria-current]')||nav).focus({preventScroll:true});$('.filtri').scrollIntoView();
    };
    nav.append(b);return b;
  };
  bottone('‹ Indietro',pagina-1,'Pagina precedente').className='passo';
  let prima=0;
  for(let p=1;p<=tot;p++){
    if(p>1&&p<tot&&Math.abs(p-pagina)>1)continue;
    if(p-prima>1){const s=document.createElement('span');s.textContent='…';nav.append(s);}
    const b=bottone(p,p,'Pagina '+p);if(p===pagina)b.setAttribute('aria-current','page');prima=p;
  }
  bottone('Avanti ›',pagina+1,'Pagina successiva').className='passo';
};
// Pagina e filtri stanno nell'indirizzo: tornando da un'offerta si ritrova lo stesso punto.
const ricorda=nuova=>{
  if(!nav)return;
  const q=new URLSearchParams();
  for(const [k,v] of [['categoria',cat],['cerca',$('#cerca').value.trim()],['negozio',$('#negozio')?.value],['pagina',pagina>1?pagina:'']])if(v)q.set(k,v);
  history[nuova?'pushState':'replaceState'](null,'',location.pathname+([...q].length?'?'+q:''));
};
const riprendi=()=>{
  if(!nav)return filtra();
  const q=new URLSearchParams(location.search),b=[...document.querySelectorAll('[data-filtro]')].find(x=>x.dataset.filtro===(q.get('categoria')||''));
  cat=b?b.dataset.filtro:'';pagina=parseInt(q.get('pagina'))||1;
  if($('#cerca'))$('#cerca').value=q.get('cerca')||'';
  if($('#negozio')){$('#negozio').value=q.get('negozio')||'';if($('#negozio').selectedIndex<0)$('#negozio').value='';}
  document.querySelectorAll('[data-filtro]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.filtro===cat));filtra();
};
const daCapo=()=>{pagina=1;filtra();ricorda(false);};
if(nav){
  addEventListener('popstate',riprendi);
  addEventListener('resize',()=>{
    const nuovo=RIGHE*colonne();if(nuovo===perPagina)return;
    pagina=Math.floor((pagina-1)*perPagina/nuovo)+1;perPagina=nuovo;filtra();ricorda(false);
  });
}
for(const b of document.querySelectorAll('[data-filtro]'))b.onclick=()=>{
  cat=b.dataset.filtro;
  document.querySelectorAll('[data-filtro]').forEach(x=>x.setAttribute('aria-pressed',x===b));daCapo();
};
$('#cerca')?.addEventListener('input',daCapo);$('#negozio')?.addEventListener('change',daCapo);riprendi();
for(const b of document.querySelectorAll('[data-copia]'))b.onclick=async()=>{
  const s=b.querySelector('small'),prima=s.dataset.t||(s.dataset.t=s.textContent);
  try{await navigator.clipboard.writeText(b.dataset.copia);s.textContent='Copiato';}
  catch{getSelection().selectAllChildren(b.querySelector('span'));s.textContent='Selezionato: copialo';}
  setTimeout(()=>s.textContent=prima,2500);
};
}
