{
const $=s=>document.querySelector(s),voci=[...document.querySelectorAll('[data-voce]')];
// I dati Amazon non si mostrano oltre le 24 ore, anche se il bot è fermo.
for(const x of document.querySelectorAll('[data-fino]'))if(Date.now()>Date.parse(x.dataset.fino))x.remove();
// Data italiana: il sito è statico, quindi le scadenze si controllano anche qui.
const oggi=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date());
let cat='';
const filtra=()=>{
  if(!$('#conteggio'))return;
  const q=$('#cerca').value.toLowerCase().trim().split(/\s+/),neg=$('#negozio')?.value||'';let n=0;
  for(const v of voci){
    const d=v.dataset,ok=(!d.scade||d.scade>=oggi)&&(!cat||d.cat===cat)&&(!neg||d.negozio===neg)&&q.every(p=>d.testo.includes(p));
    v.hidden=!ok;n+=ok;
  }
  $('#conteggio').textContent=n===1?'1 risultato':n+' risultati';$('#vuoto').hidden=n>0;
};
for(const b of document.querySelectorAll('[data-filtro]'))b.onclick=()=>{
  cat=b.dataset.filtro;
  document.querySelectorAll('[data-filtro]').forEach(x=>x.setAttribute('aria-pressed',x===b));filtra();
};
$('#cerca')?.addEventListener('input',filtra);$('#negozio')?.addEventListener('change',filtra);filtra();
for(const b of document.querySelectorAll('[data-copia]'))b.onclick=async()=>{
  const s=b.querySelector('small'),prima=s.dataset.t||(s.dataset.t=s.textContent);
  try{await navigator.clipboard.writeText(b.dataset.copia);s.textContent='Copiato';}
  catch{getSelection().selectAllChildren(b.querySelector('span'));s.textContent='Selezionato: copialo';}
  setTimeout(()=>s.textContent=prima,2500);
};
}
