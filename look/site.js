/* Candid Cine Frame website. Films feed, moving photo columns, forms. No libraries. */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,WA='94778889768',MAIL='vasanthan@candidcineframe.com';
const test=document.documentElement.dataset.test==='1';   /* the test copy never opens WhatsApp or email */
const top=$('#top'),films=$$('.film'),rail=$('#rail');

/* films: one per screen, only the one on screen plays */
let shown=[],dots=[];
function rails(){const f=films.filter(x=>x.offsetParent);if(f.length===shown.length)return;shown=f;   /* a wide screen shows fewer, the rest are in the opening */
  rail.innerHTML=shown.map((x,i)=>`<button aria-label="Film ${i+1} of ${shown.length}" data-to="${i}"></button>`).join('');dots=$$('button',rail)}
if(films.length){rails();
  const io=new IntersectionObserver(es=>es.forEach(e=>{const v=$('video',e.target);e.target.classList.toggle('now',e.isIntersecting);
    if(v&&!calm)e.isIntersecting?v.play().catch(()=>{}):v.pause();
    if(e.isIntersecting)dots.forEach((d,i)=>shown[i]===e.target?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current'))}),{threshold:.55});
  films.forEach(f=>io.observe(f));
}

/* on scroll: header, and snapping only inside the films */
let tick=0;
function onScroll(){tick=0;if(!shown.length)return;const y=scrollY,first=shown[0].offsetTop,last=shown[shown.length-1].offsetTop,h=shown[0].offsetHeight;
  document.documentElement.classList.toggle('snap',!calm&&y>first+4&&y<last-4);
  const over=y<last+h*.75;top.classList.toggle('solid',!over||(y<first-h*.5&&document.documentElement.classList.contains('cols')));
  rail.classList.toggle('off',!over||y<first-h*.4)}
addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(onScroll)},{passive:true});
document.addEventListener('cols',onScroll);
addEventListener('resize',()=>{rails();onScroll()});addEventListener('load',onScroll);onScroll();

/* film player */
const pl=$('#player'),pv=pl&&$('video',pl);
if(pl)pl.addEventListener('close',()=>{pv.pause();pv.removeAttribute('src');pv.load();const n=$('.film.now video');if(n&&!calm)n.play().catch(()=>{})});

/* messages: WhatsApp or email with the words ready */
function send(kind,text,subject,out,num){
  if(test){out.textContent='Test copy, nothing was sent. On the real site '+(kind==='mail'?'the email app':'WhatsApp')+' opens with this ready:\n\n'+text;return}
  if(kind==='mail'){location.href=`mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;out.textContent=`Your email app should open. You can also write to ${MAIL}.`}
  else{open(`https://wa.me/${WA}?text=${encodeURIComponent(text)}`,'_blank','noopener');out.textContent='WhatsApp should open with your message ready. Press send there. If nothing opened, message +94 77 888 9768.'}
}
const digits=s=>s.replace(/\D/g,'');
const pf=$('#form-page');
if(pf)pf.onsubmit=e=>{e.preventDefault();const n=$('#p-phone').value.trim(),o=$('.status',pf);
  if(digits(n).length<9){o.textContent='Please type the whole number, with the country code if you live abroad.';return}
  send('wa',`Hello Candid Cine Frame. Please send me the link to our wedding page.\nMy number on the booking: ${n}`,'',o)};
const ef=$('#form-ask');
if(ef){const words=()=>{const d=new FormData(ef),v=k=>(d.get(k)||'').trim();return['Hello Candid Cine Frame!','',`Names: ${v('names')}`,v('date')&&`Wedding date: ${v('date')}`,v('venue')&&`Venue or city: ${v('venue')}`,`We live in: ${v('country')}`,d.getAll('events').length&&`Please cover: ${d.getAll('events').join(', ')}`,`We would like: ${v('style')}`,v('email')&&`Email: ${v('email')}`,v('phone')&&`WhatsApp: ${v('phone')}`,v('message')&&`\n${v('message')}`].filter((x,i)=>x||i===1).join('\n')};
  const ask=k=>{const o=$('.status',ef);if(!ef.reportValidity())return;if(!$('#f-email').value&&digits($('#f-phone').value).length<9){o.textContent='Please add your WhatsApp number or email, so we can reply.';$('#f-phone').focus();return}
    send(k,words(),'Wedding enquiry: '+$('#f-names').value,o)};
  ef.onsubmit=e=>{e.preventDefault();ask('wa')};$('#ask-mail').onclick=()=>ask('mail')}

document.addEventListener('click',e=>{
  if(e.target.matches('dialog'))return e.target.close();
  const a=e.target.closest('a[href^="#"]');if(a){const m=a.closest('dialog');if(m)m.close();document.documentElement.classList.remove('snap')}
  const b=e.target.closest('button');if(!b)return;const s=b.dataset;
  if(s.film){pv.src=s.film;$('p',pl).textContent=s.name+(test?'. A 30-second piece in this test copy; the real site plays the whole film.':'');$$('.film video').forEach(v=>v.pause());pl.showModal();pv.play().catch(()=>{})}
  else if(s.open)$('#'+s.open).showModal();
  else if(b.matches('.x'))b.closest('dialog').close();
  else if(s.to)shown[s.to].scrollIntoView({behavior:calm?'auto':'smooth'});
});
}
