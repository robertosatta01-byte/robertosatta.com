/* Roberto Satta — script comune: menu, header, comparse, filtri portfolio, modulo → Agenti Hub */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const EN=document.documentElement.lang==='en';
const TX=EN?{close:'Close',menu:'Menu',closeMenu:'Close',prev:'Previous photo',next:'Next photo',needSvc:'Please choose at least one service.',missing:'Some required fields are missing.',sending:'Sending…',thanks:'Thank you! I have just sent you a confirmation email.',preview:'Preview: the form cannot reach Google from here. It works on your domain.',fail:'Sorry, the message could not be sent. Please try again shortly.',ck:'This site uses no profiling or analytics cookies: it only remembers your language and that you closed this notice.',ckMore:'Privacy & cookies',ckOk:'OK'}
:{close:'Chiudi',menu:'Menu',closeMenu:'Chiudi',prev:'Foto precedente',next:'Foto successiva',needSvc:'Scegli almeno un servizio.',missing:'Mancano dei campi obbligatori.',sending:'Invio in corso…',thanks:'Grazie! Ti ho appena mandato una mail di conferma.',preview:'Anteprima: qui il modulo non può uscire verso Google. Sul tuo dominio funziona.',fail:'Non sono riuscito a inviare. Riprova tra poco.',ck:'Questo sito non usa cookie di profilazione né di statistica: ricorda solo la lingua e che hai chiuso questo avviso.',ckMore:'Privacy e cookie',ckOk:'Ok'};

/* avviso cookie (solo informativo: nessun cookie di profilazione) */
(()=>{let seen=false;try{seen=localStorage.getItem('cookie-ok')==='1'}catch(e){}
  if(seen)return;const b=document.createElement('div');b.className='ck';b.setAttribute('role','region');b.setAttribute('aria-label','Cookie');
  const pr=document.body.dataset.privacy||'privacy/';
  b.innerHTML=`<p>${TX.ck} <a href="${pr}">${TX.ckMore}</a></p><button type="button">${TX.ckOk}</button>`;
  b.querySelector('button').onclick=()=>{try{localStorage.setItem('cookie-ok','1')}catch(e){}b.remove();};
  document.body.append(b);})();
try{localStorage.setItem('lang',EN?'en':'it')}catch(e){}

/* menu on small screens */
const menu=$('.menu'),nav=$('.nav');
if(menu&&nav){menu.addEventListener('click',()=>{const o=nav.classList.toggle('open');menu.setAttribute('aria-expanded',o);menu.textContent=o?TX.closeMenu:TX.menu;});}

/* header line once scrolled */
const hd=$('.hd');
if(hd){const f=()=>hd.classList.toggle('sc',scrollY>8);addEventListener('scroll',f,{passive:true});f();}

/* gentle reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12});
$$('.rv').forEach(el=>io.observe(el));

/* portfolio filters: sector and service */
const grid=$('#works');
if(grid){
  const ALL=($('.filters')||{dataset:{}}).dataset.all||'Tutti';const state={sector:ALL,service:ALL};
  $$('.filters').forEach(g=>g.addEventListener('click',e=>{
    const b=e.target.closest('.chip');if(!b)return;
    g.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',c===b));
    state[g.dataset.f]=b.dataset.v;
    $$('#works .card').forEach(c=>{
      const okS=state.sector===ALL||c.dataset.sector===state.sector;
      const okV=state.service===ALL||c.dataset.services.split('|').includes(state.service);
      c.classList.toggle('hide',!(okS&&okV));
    });
    const none=$('#none');if(none)none.hidden=$$('#works .card:not(.hide)').length>0;
  }));
}

/* lightbox for project galleries */
const lbs=$$('.lb');
if(lbs.length){
  let i=0,box=null;
  const show=k=>{i=(k+lbs.length)%lbs.length;const a=lbs[i];box.querySelector('img').src=a.href;box.querySelector('img').alt=a.dataset.alt;box.querySelector('p').textContent=a.dataset.alt;};
  const close=()=>{box.remove();box=null;lbs[i].focus();};
  lbs.forEach((a,k)=>a.addEventListener('click',e=>{e.preventDefault();
    box=document.createElement('div');box.className='lbx';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
    box.innerHTML=`<figure style="margin:0"><img alt=""><p></p></figure><button class="x" type="button">${TX.close}</button><button class="pv" type="button" aria-label="${TX.prev}">←</button><button class="nx" type="button" aria-label="${TX.next}">→</button>`;
    document.body.append(box);show(k);
    box.querySelector('.x').onclick=close;box.querySelector('.pv').onclick=()=>show(i-1);box.querySelector('.nx').onclick=()=>show(i+1);
    box.addEventListener('click',ev=>{if(ev.target===box)close();});box.querySelector('.x').focus();}));
  addEventListener('keydown',e=>{if(!box)return;if(e.key==='Escape')close();if(e.key==='ArrowRight')show(i+1);if(e.key==='ArrowLeft')show(i-1);});
}

/* contact form → Agenti Hub (Google Apps Script web app) */
const WEBHOOK_URL='https://script.google.com/macros/s/AKfycbzWKw9UZm7YFVXZs8bzubAfaAsyGvEhjEZz4YRuSD_e-Brs6CVx4CKHjMFuJzCAsbMc/exec';
const form=$('#form');
if(form){form.addEventListener('submit',async e=>{
  e.preventDefault();const out=$('#sent'),fd=new FormData(form);
  const servizi=fd.getAll('servizi');
  const miss=[...form.querySelectorAll('[required]')].filter(i=>i.type==='checkbox'?!i.checked:!i.value.trim());
  if(miss.length||!servizi.length){out.textContent=!servizi.length&&!miss.length?TX.needSvc:TX.missing;(miss[0]||form.querySelector('.svc input')).focus();return;}
  if(fd.get('website'))return;
  const data={nome:fd.get('nome'),email:fd.get('email'),telefono:fd.get('telefono'),locale:fd.get('locale'),citta:fd.get('citta'),tipo:fd.get('tipo'),servizi,
    quando:fd.get('quando'),messaggio:fd.get('messaggio'),fonte:fd.get('fonte'),privacy:true,lingua:document.documentElement.lang||'it',pagina:location.pathname,inviato:new Date().toISOString()};
  const btn=form.querySelector('[type=submit]');btn.disabled=true;out.textContent=TX.sending;
  try{await fetch(WEBHOOK_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(data)});
    out.textContent=TX.thanks;form.reset();}
  catch(err){out.textContent=/claude/.test(location.hostname+document.referrer)?TX.preview:TX.fail;}
  btn.disabled=false;
});}
}
