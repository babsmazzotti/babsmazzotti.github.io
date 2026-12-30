const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],menu=$('#menu'),nav=$('#nav'),narrow=matchMedia('(max-width:1040px)');
const english=document.documentElement.lang==='en',allArea=english?'All':'Tutte';
function toggle(open=false){menu.hidden=!narrow.matches;nav.hidden=narrow.matches&&!open;menu.setAttribute('aria-expanded',String(!nav.hidden));menu.textContent=open?(english?'Close':'Chiudi'):'Menu'}
toggle();narrow.addEventListener('change',()=>toggle());menu.onclick=()=>toggle(nav.hidden);nav.addEventListener('click',()=>toggle());addEventListener('keydown',e=>{if(e.key==='Escape'&&narrow.matches&&!nav.hidden){toggle();menu.focus()}});
const items=all('.record'),filters=all('.filters button'),q=$('#q'),more=$('#more'),fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let area=allArea,expanded=false;
function render(){
let found=items.filter(x=>(area===allArea||x.dataset.area===area)&&fold(Array.from(x.querySelectorAll('b,summary,p')).map(y=>y.textContent).join(' ')).replace(/\s+/g,' ').includes(fold(q.value.trim())));
let view=expanded?found:found.slice(0,6);items.forEach(x=>x.hidden=!view.includes(x));filters.forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===area)));
$('#tot').textContent=found.length?(english?'Showing '+view.length+' of '+found.length+' experiences':'Esperienze mostrate: '+view.length+' su '+found.length):(english?'No results. Try another word or select All.':'Nessun risultato. Prova un’altra parola o seleziona Tutte.');
more.hidden=found.length<=6;more.textContent=expanded?(english?'Show fewer':'Mostra meno'):(english?'Show all (':'Mostra tutte (')+found.length+')';more.setAttribute('aria-expanded',String(expanded))}
if(q){
$('#tools').hidden=false;filters.forEach(b=>b.onclick=()=>{area=b.textContent;expanded=false;render()});q.oninput=()=>{expanded=false;render()};more.onclick=()=>{expanded=!expanded;render();if(!expanded)$('#esperienze').scrollIntoView();else items.filter(x=>!x.hidden)[6]?.querySelector('summary').focus()};render()}
function route(){let id=location.hash.slice(1);if(!id)return;
if(!q&&$('main .hero')){
 if(/^voce-(s)?\d+$/.test(id)||['esperienze','servizi','destinatari'].includes(id)){location.replace('organizzazioni.html#'+id);return}
 if(id==='profilo'||id==='studi'){location.replace('profilo.html'+(id==='studi'?'#studi':''));return}}
let t=document.getElementById(id);if(!t)return;if(t.closest('details')&&t.tagName!=='DETAILS'){t.closest('details').open=true}if(t.tagName==='DETAILS'){if(t.closest('.record')){area=allArea;q.value='';expanded=true;render()}t.open=true;t.querySelector('summary').focus({preventScroll:true})}t.scrollIntoView()}
if(location.hash)requestAnimationFrame(route);addEventListener('hashchange',route);all('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{if(a.hash===location.hash)requestAnimationFrame(route)}))

