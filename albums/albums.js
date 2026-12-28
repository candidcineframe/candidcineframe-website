/* Album making and video editing for customers abroad (www.candidcineframe.com/albums/). No libraries.
   Server: function album-desk (repo candidcineframe/glo-studio, supabase/functions/album-desk and setup-album-desk.sql). It checks the sign-in at every call.
   Photos and videos go straight from this browser to the studio's Google Drive with a one-time address per file.
   ALBUM_API and ALBUM_PUT are replaced only by the tests and the test copy. */
{
const API=window.ALBUM_API||(async(op,args)=>{let r;try{r=await fetch('https://ajwmbvwpyaojattengty.supabase.co/functions/v1/album-desk',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,args})})}catch(e){throw fault('net')}const j=await r.json().catch(()=>({error:'busy'}));if(!r.ok||j.error)throw fault(j.error||'busy');return j});
const PUT=window.ALBUM_PUT||((url,body,h)=>fetch(url,{method:'PUT',body,...(h?{headers:h}:{})}));
const fault=c=>Object.assign(new Error(c),{code:c});
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],main=$('#main');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),safe=u=>/^https?:\/\//i.test(u||'')?esc(u):'#';
const KEY='ccfAlbum';let tok='';try{tok=localStorage.getItem(KEY)||''}catch(e){}
const keep=t=>{tok=t;try{t?localStorage.setItem(KEY,t):localStorage.removeItem(KEY)}catch(e){}};
let me=null,orders=[],view='',id='',list=[],R=null;
const WORDS={net:'No internet. Please try again.',busy:'That did not work. Please try again in a minute.',closed:'Online orders are not open yet. Please write to us on WhatsApp.',phone:'Please write your WhatsApp number with the country code, for example +44 7700 900123.',name:'Please write your name.',pin:'Please choose 6 digits that are not easy to guess, so not 123456 or 111111.',have:'This number already has an account. Please sign in.',many:'Too many tries today. Please write to us on WhatsApp.',wait:'Too many wrong PINs. Please wait 15 minutes.',wrong:'The number or the PIN is not right.',off:'This account is closed. Please write to us on WhatsApp.',title:'Please give the order a name.',want:'Please choose what you need.',logo:'This logo can’t be used. Please choose a PNG or JPG picture.',web:'Please write the website with https:// in front.',text:'Please write a message first.',shut:'This order is finished. For more work, please make a new order.',full:'This order can’t take more files. Please paste a link instead, or write to us.',room:'We can’t take files here at the moment. Please paste a link instead, or write to us on WhatsApp.',kind:'This kind of file can’t be sent.',size:'This file is empty or bigger than 50 GB.',gone:'This order is no longer here.'};
const say=e=>WORDS[e.code]||WORDS.busy;
const call=async(op,a={})=>{try{return await API(op,{...a,t:tok})}catch(e){if(e.code==='signin'&&tok){keep('');me=null;go('in');throw fault('signin')}throw e}};
const day=t=>{const d=new Date(t);return isNaN(d)?'':d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})};
const gb=b=>b>=1e9?(b/1e9).toFixed(1)+' GB':b>=1e6?Math.round(b/1e6)+' MB':Math.max(1,Math.round(b/1e3))+' KB',nf=n=>n+(n===1?' file':' files');
const WANT={album:'Album design',photo:'Photo editing',video:'Video editing'},ST={new:'Received',work:'In work',look:'Ready to check',ok:'Approved',done:'Finished',off:'Cancelled'};
const pro=()=>me&&me.kind==='pro',cur=()=>orders.find(o=>o.id===id);
const put=o=>{const i=orders.findIndex(x=>x.id===o.id);i<0?orders.unshift(o):orders[i]=o};

/* ---------- screens ---------- */
function nav(){$('#abnav').innerHTML=me?`<button data-go="home">My orders</button><button data-go="me">My details</button>`:`<button data-go="in">Sign in</button>`}
function go(v,x=''){view=v;id=x;const h=v==='order'?'#o='+x:v==='front'?'':'#'+v;if(location.hash!==h)history.pushState(null,'',h||location.pathname+location.search);draw();scrollTo(0,0)}
const draw=()=>{nav();main.innerHTML=(V[view]||V.front)();const f=$('form [autofocus]');if(f)f.focus({preventScroll:true})};
const prices=()=>list.length?`<h2>Prices</h2><table class="price">${list.map(p=>`<tr><td>${esc(p.name)}</td><td>${esc(p.price)}</td></tr>`).join('')}</table>`:'';
const V={
front:()=>`<h1>Album making and video editing</h1><p class="lead">Send us your photos and videos from anywhere in the world. We design the album and edit the film, and you check everything online.</p>
<div class="row2" style="margin-bottom:10px"><button class="go" data-go="join">Start an order</button><button data-go="in">I have an account</button></div>
<h2>How it works</h2><ol class="steps3"><li><b>Send your files</b><span>Upload photos and videos here, or paste a Google Drive, Dropbox or WeTransfer link.</span></li><li><b>We design and edit</b><span>We tell you the price first. You see here how far your order is.</span></li><li><b>Check and approve</b><span>Look at every page, write what should change, and approve it when it is right.</span></li></ol>${prices()}`,
join:()=>`<h1>Open an account</h1><form data-f="join">
<label>Your name<input name="name" autocomplete="name" maxlength="80" required></label>
<label>WhatsApp number<small>With the country code, for example +44 7700 900123</small><input name="phone" type="tel" autocomplete="tel" maxlength="24" required></label>
<div class="pair"><label>Country<input name="country" autocomplete="country-name" maxlength="60"></label><label>Email (if you like)<input name="email" type="email" autocomplete="email" maxlength="120"></label></div>
<label>Choose a 6-digit PIN<small>You sign in with your number and this PIN</small><input name="pin" type="password" inputmode="numeric" autocomplete="new-password" maxlength="6" required></label>
<p class="bad" role="alert"></p><div class="row2"><button class="go">Open my account</button><button type="button" data-go="in">I have an account</button></div></form>`,
in:()=>`<h1>Sign in</h1><form data-f="in"><label>WhatsApp number<small>With the country code</small><input name="phone" type="tel" autocomplete="tel" maxlength="24" required autofocus></label>
<label>6-digit PIN<input name="pin" type="password" inputmode="numeric" autocomplete="current-password" maxlength="6" required></label>
<p class="bad" role="alert"></p><div class="row2"><button class="go">Sign in</button><button type="button" data-go="join">Open an account</button></div><p class="hint" style="margin-top:20px">Forgot your PIN? <a href="https://wa.me/94778889768?text=${encodeURIComponent('Hello, I forgot my PIN for the album making page.')}">Ask us on WhatsApp</a> and we give you a new one.</p></form>`,
home:()=>`<h1>Hello ${esc(me.name)}</h1><div class="row2" style="margin:22px 0 30px"><button class="go" data-go="new">New order</button></div>
${orders.length?`<h2>My orders</h2><div class="list">${orders.map(o=>`<button class="ord" data-order="${esc(o.id)}"><span><b>${esc(o.title)}</b><small>Order ${esc(o.no)} · ${day(o.ts)}</small></span><span class="st ${o.st}">${ST[o.st]}</span></button>`).join('')}</div>`:'<p>You have no orders yet. Press New order to send your first one.</p>'}
${pro()&&!(me.brand&&me.brand.name)?`<div class="box"><h2>Your name on the gallery</h2><p>Add your name and logo once. Your clients then see them on every gallery.</p><button data-go="me">Add my name and logo</button></div>`:''}${prices()}`,
new:()=>`<h1>New order</h1><form data-f="order"><label>Name of the order<small>For example: Ana and Ravi, wedding</small><input name="title" maxlength="90" required autofocus></label>
<fieldset><legend>What do you need?</legend>${Object.entries(WANT).map(([k,t])=>`<label class="opt"><input type="checkbox" name="want" value="${k}"><span>${t}</span></label>`).join('')}</fieldset>
<div class="pair" data-album hidden><label>Album size<input name="size" maxlength="60" placeholder="12 × 36 inches"></label><label>Number of pages<input name="pages" maxlength="40" placeholder="40"></label></div>
<label>When do you need it? (if there is a date)<input name="by" type="date"></label>
<label>Anything we should know?<small>Style, songs, people who must be in it</small><textarea name="note" maxlength="3000"></textarea></label>
<label>Link to your files (if you have one)<small>Google Drive, Dropbox or WeTransfer. One link on each line. You can also upload files in the next step.</small><textarea name="links" style="min-height:76px" placeholder="https://"></textarea></label>
${pro()?`<fieldset><legend>Whose name is on the gallery?</legend><label class="opt"><input type="radio" name="show" value="mine" checked><span>${me.brand&&me.brand.name?esc(me.brand.name):'My name'}<small>${me.brand&&me.brand.name?'Your name and logo':'You can add your name and logo under My details'}</small></span></label><label class="opt"><input type="radio" name="show" value="none"><span>No name at all</span></label></fieldset>`:''}
<p class="bad" role="alert"></p><div class="row2"><button class="go">Send the order</button><button type="button" data-go="home">Back</button></div></form>`,
me:()=>{const b=me.brand||{};return`<h1>My details</h1><form data-f="me"><label>Your name<input name="name" value="${esc(me.name)}" maxlength="80" required></label><div class="pair"><label>Country<input name="country" value="${esc(me.country)}" maxlength="60"></label><label>Email<input name="email" type="email" value="${esc(me.email)}" maxlength="120"></label></div><p class="hint" style="margin-top:14px">Your WhatsApp number: +${esc(me.phone)}. To change it, please write to us.</p>
${pro()?`<h2>On your galleries</h2><p class="hint">Your clients see this. Leave it empty and the gallery shows no name.</p><label>Name<input name="b_name" value="${esc(b.name)}" maxlength="80"></label>
<label>Logo<small>PNG or JPG. A dark logo on a clear background looks best.</small></label><div class="logo"><span id="lg">${b.logo?`<img src="${esc(b.logo)}" alt="Your logo">`:''}</span><label class="line" style="margin:0;display:inline-flex;cursor:pointer">Choose a logo<input type="file" id="lgf" accept="image/png,image/jpeg,image/webp" hidden></label>${b.logo?'<button type="button" data-nologo>Remove</button>':''}</div>
<div class="pair"><label>Phone<input name="b_phone" value="${esc(b.phone)}" maxlength="30"></label><label>Email<input name="b_email" value="${esc(b.email)}" maxlength="120"></label><label>Website<input name="b_web" value="${esc(b.web)}" maxlength="200" placeholder="https://"></label><label>Instagram name<input name="b_insta" value="${esc(b.insta)}" maxlength="41"></label></div>`:''}
<p class="bad" role="alert"></p><div class="row2"><button class="go">Save</button><button type="button" data-out>Sign out</button></div></form>`},
order:()=>{const o=cur();if(!o)return'<h1>This order is no longer here</h1><div class="row2"><button data-go="home">My orders</button></div>';const S=['new','work','look','done'],at=S.indexOf(o.st==='ok'?'look':o.st),shut=['done','off'].includes(o.st),run=R&&R.id===o.id;
return`<p style="margin:0"><a href="#home" data-go="home">My orders</a></p><h1 style="font-size:clamp(28px,4vw,44px)">${esc(o.title)}</h1><p class="hint">Order ${esc(o.no)} · ${day(o.ts)}${o.want.length?' · '+o.want.map(w=>WANT[w]).join(', '):''}</p>
${o.st==='off'?'<p class="st" style="display:inline-block">Cancelled</p>':`<ol class="prog">${['Received','In work','Ready to check','Finished'].map((t,i)=>`<li class="${i<=at?'on':''}">${t}</li>`).join('')}</ol>`}
${o.price?`<div class="box"><h2>Price</h2><p style="white-space:pre-wrap">${esc(o.price)}</p></div>`:['new','work'].includes(o.st)?'<div class="box"><h2>Price</h2><p>We will confirm your price here before we start.</p></div>':''}
${o.back.length?`<div class="box"><h2>${o.st==='done'||o.st==='ok'?'Your finished work':'Ready for you to check'}</h2>${o.back.map(b=>`<div class="row2" style="margin-top:10px;justify-content:space-between"><span><b>${esc(b.t)}</b><br><small class="hint">${day(b.ts)}</small></span><a class="go" href="${safe(b.link)}" target="_blank" rel="noopener">Open</a></div>`).join('')}${o.st==='look'?`<p style="margin-top:20px">Look at everything first. If something should change, write it below.</p><button data-ok>Everything is right, I approve</button>`:o.st==='ok'?'<p style="margin-top:20px"><b>You approved this.</b></p>':''}</div>`:''}
${shut?'':`<div class="box"><h2>Your files</h2>${o.n?`<p><b>${nf(o.n)}, ${gb(o.bytes)}</b> received.</p>`:o.links.length?'':'<p>We have no files yet. Add your photos and videos here.</p>'}${o.links.map(l=>`<p style="overflow-wrap:anywhere">Your link: <a href="${safe(l)}" target="_blank" rel="noopener">${esc(l)}</a></p>`).join('')}
${R&&!run?'<p>Another order is uploading now. You can add files here when it is finished.</p>':run&&R.st==='run'?'<p>Uploading. Please keep this page open.</p>':`<div class="drop" data-drop><p style="margin:0 auto">Photos, videos, PDF and ZIP files in full size</p><div class="row2"><label class="go">Choose files<input type="file" multiple data-files></label>${matchMedia('(pointer:coarse)').matches?'':'<label class="line">Choose a folder<input type="file" webkitdirectory data-files></label>'}</div></div><p class="hint" style="margin-top:10px">If the upload stops, choose the same files again. What we already have is not sent twice.</p>`}</div>`}
<div class="box"><h2>Messages</h2>${o.msgs.map(m=>`<div class="msg ${m.me?'me':''}"><small>${m.me?'You':'Candid Cine Frame'}, ${day(m.ts)}</small>${esc(m.text)}</div>`).join('')||'<p class="hint">Write here if something should change, or if you have a question.</p>'}
<form data-f="say" style="max-width:none"><label>Your message<textarea name="text" maxlength="2000" style="min-height:84px"></textarea></label><p class="bad" role="alert"></p><div class="row2" style="margin-top:12px"><button class="go">Send</button></div></form></div>`}};

/* ---------- pressing ---------- */
let logo=null;
document.addEventListener('click',async e=>{const b=e.target.closest('[data-go],[data-order],[data-ok],[data-out],[data-nologo],[data-stop],[data-again]');if(!b)return;const d=b.dataset;
  if('go'in d){e.preventDefault();if(['home','new','me'].includes(d.go)&&!me)return go('in');logo=null;go(d.go);if(d.go==='home')load();return}
  if('order'in d){go('order',d.order);return fresh()}
  if('stop'in d){if(R)R.stop=true;return}
  if('again'in d){const f=R&&R.left;const o=R&&R.id;R=null;pill();if(f&&f.length)send(o,f);return}
  if('out'in d){if(R&&R.st==='run')return;call('out').catch(()=>{});keep('');me=null;orders=[];return go('front')}
  if('nologo'in d){logo='';$('#lg').innerHTML='';b.remove();return}
  if('ok'in d){if(!d.sure){d.sure=1;b.textContent='Press again to approve';return}b.disabled=true;try{put(await call('say',{job:id,ok:true}));draw()}catch(x){b.disabled=false;b.textContent=say(x)}}});
document.addEventListener('change',e=>{const t=e.target;if(t.name==='want'){const f=t.form;$('[data-album]',f).hidden=!$('[value=album]',f).checked}if('files'in t.dataset)send(id,[...t.files]);if(t.id==='lgf'&&t.files[0])shrink(t.files[0]).then(u=>{logo=u;$('#lg').innerHTML=`<img src="${u}" alt="Your logo">`}).catch(()=>{$('.bad').textContent=WORDS.logo})});
document.addEventListener('submit',async e=>{const f=e.target,k=f.dataset.f;if(!k)return;e.preventDefault();const g=n=>(f.elements[n]&&f.elements[n].value||'').trim(),btn=$('.go',f),bad=$('.bad',f),was=btn.textContent;bad.textContent='';
  const links=k==='order'?g('links').split(/\s+/).filter(Boolean):[];if(links.some(l=>!/^https?:\/\/\S+\.\S+/i.test(l))){bad.textContent='A link starts with https://. Please copy the whole link.';return}
  btn.disabled=true;btn.textContent='One moment…';
  try{
    if(k==='join'||k==='in'){const r=await API(k,k==='in'?{phone:g('phone'),pin:g('pin')}:{phone:g('phone'),pin:g('pin'),name:g('name'),country:g('country'),email:g('email')});keep(r.t);me=r.me;orders=[];if(k==='in')await load(true);go(k==='in'?'home':'new');return}
    if(k==='order'){const o=await call('order',{title:g('title'),want:$$('[name=want]:checked',f).map(x=>x.value),size:g('size'),pages:g('pages'),by:g('by'),note:g('note'),links,show:g('show')});put(o);go('order',o.id);return}
    if(k==='me'){const b=me.brand||{},r=await call('me',{name:g('name'),country:g('country'),email:g('email'),brand:pro()?{name:g('b_name'),logo:logo===null?b.logo||'':logo,phone:g('b_phone'),email:g('b_email'),web:g('b_web'),insta:g('b_insta')}:{}});me=r.me;logo=null;go('home');return}
    if(k==='say'){put(await call('say',{job:id,text:g('text')}));draw();return}
  }catch(x){bad.textContent=say(x);}
  btn.disabled=false;btn.textContent=was});
document.addEventListener('dragover',e=>{const d=e.target.closest&&e.target.closest('[data-drop]');if(d){e.preventDefault();d.classList.add('over')}});document.addEventListener('dragleave',e=>{const d=e.target.closest&&e.target.closest('[data-drop]');if(d)d.classList.remove('over')});
document.addEventListener('drop',async e=>{const d=e.target.closest&&e.target.closest('[data-drop]');if(!d)return;e.preventDefault();const at=id;send(at,await walk([...e.dataTransfer.items].map(i=>i.webkitGetAsEntry&&i.webkitGetAsEntry()).filter(Boolean)))});
async function walk(items){const out=[],one=async x=>{if(x.isFile)await new Promise(ok=>x.file(f=>{out.push(f);ok()},ok));else if(x.isDirectory){const r=x.createReader();for(;;){const L=await new Promise(ok=>r.readEntries(ok,()=>ok([])));if(!L.length)break;for(const y of L)await one(y)}}};for(const x of items)await one(x);return out}
/* the logo is made small enough to travel with every gallery */
async function shrink(file){const u=URL.createObjectURL(file),im=new Image();try{await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=u})}finally{setTimeout(()=>URL.revokeObjectURL(u),1000)}
  for(const w of[600,420,300,200]){const k=Math.min(1,w/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);const p=c.toDataURL('image/png');if(p.length<200000)return p}throw fault('logo')}

/* ---------- sending files ---------- */
const PIECE=16*1024*1024,nap=ms=>new Promise(r=>setTimeout(r,ms));let lock=null;
const busy=()=>R&&R.st==='run';
/* tries again for no internet or a busy server; anything else is passed on */
async function again(U,f){for(let t=0;;t++){if(U.stop)throw fault('stop');try{const r=await f();if(U.wait){U.wait=false;pill()}return r}catch(e){if(!['net','busy'].includes(e.code)||(e.code==='busy'&&t>12))throw e;U.wait=e.code==='net';pill();await nap(Math.min(30000,1000*2**Math.min(t,5)))}}}
async function hit(url,b,h){let r;try{r=await PUT(url,b,h)}catch(e){throw fault('net')}if(r.status>=500||r.status===429)throw fault('busy');return r}
async function one(U,f){const F=f.file;let url='',at=0,ask=false,miss=0;const step=n=>{U.sent+=n-f.sent;f.sent=n;pill()};
  for(;;){if(!url){url=(await again(U,()=>call('file',{job:U.id,name:f.name,size:F.size,type:F.type}))).url;at=0;ask=false;step(0)}
    const r=await again(U,async()=>{
      /* after a break: how much has arrived already? */
      if(ask){const q=await hit(url,new Blob([]),{'Content-Range':`bytes */${F.size}`});if(q.status!==308)return q;const m=/-(\d+)$/.exec(q.headers.get('Range')||'');if(!m&&at)return{status:410};at=m?+m[1]+1:0;ask=false;step(at)}
      const end=Math.min(F.size,at+PIECE);let b;try{b=await F.slice(at,end).arrayBuffer()}catch(e){throw fault('read')}
      ask=true;const q=await hit(url,b,F.size>PIECE?{'Content-Range':`bytes ${at}-${end-1}/${F.size}`}:null);ask=false;if(q.status===308){at=end;step(at)}return q});
    if(r.status===308)continue;if(r.ok){step(F.size);return}if(++miss>4)throw fault('busy');url=''}}
async function send(job,list){if(R&&R.st==='run'||!list.length)return;const U=R={id:job,st:'run',files:[],sent:0,all:0,done:0,left:[],odd:0,wait:false};if(view==='order')draw();pill();
  try{lock=await navigator.wakeLock.request('screen')}catch(e){}
  try{const got=new Map((await again(U,()=>call('open',{job}))).have.map(f=>[f.name,f.size])),names=new Map();
    for(const file of list){if(/^\./.test(file.name))continue;if(!file.size){U.odd++;continue}
      /* two different files with the same name from two folders: the second one gets a number */
      let n=file.name,i=1;while(names.has(n)&&names.get(n)!==file.size){i++;n=file.name.replace(/(\.[^.]*)?$/,x=>` (${i})${x}`)}if(names.has(n))continue;names.set(n,file.size);
      if(got.get(n)===file.size)continue;U.files.push({file,name:n,sent:0});U.all+=file.size}
    let k=0,why='';await Promise.all([0,1,2].map(async()=>{while(k<U.files.length&&!U.stop&&!why){const f=U.files[k++];try{await one(U,f);f.ok=true;U.done++}catch(e){if(['kind','size'].includes(e.code)){U.odd++;f.ok=true;U.all-=f.file.size}else if(e.code!=='read')why=e.code}pill()}}));
    U.left=U.files.filter(f=>!f.ok).map(f=>f.file);U.why=why;
    if(U.files.length||got.size)put(await again({},()=>call('sent',{job})));
    U.st=U.left.length?'bad':'done'}
  catch(e){U.st='bad';U.why=e.code;U.left=U.left.length?U.left:list}
  try{lock&&lock.release()}catch(e){}lock=null;pill();if(view==='order'&&id===job&&!($('[data-f=say] textarea')||{}).value)draw();
  if(U.st==='done')setTimeout(()=>{if(R===U){R=null;pill();if(view==='order'&&!($('[data-f=say] textarea')||{}).value)draw()}},9000)}
let last=0,late=0;
function pill(){const e=$('#abup');if(Date.now()-last<250&&busy()){if(!late)late=setTimeout(()=>{late=0;last=0;pill()},260);return}last=Date.now();if(!R){e.hidden=true;return}e.hidden=false;const p=R.all?Math.floor(R.sent*100/R.all):0;
  e.innerHTML=R.st==='run'?`<div style="display:flex;gap:12px;align-items:center;justify-content:space-between"><span>${R.wait?'<b>No internet.</b> It goes on by itself.':R.files.length?`<b>${p}%</b> · ${R.done} of ${nf(R.files.length)} · ${gb(R.sent)} of ${gb(R.all)}. Keep this page open.`:'Getting ready…'}</span><button data-stop>Stop</button></div><div class="bar"><i style="width:${p}%"></i></div>`
   :R.st==='done'?`<b>All your files have arrived.</b>${R.odd?` ${nf(R.odd)} could not be sent, because they are empty or not photos, videos or documents.`:''} Thank you.`
   :`<div style="display:flex;gap:12px;align-items:center;justify-content:space-between"><span>${R.stop?`Stopped. ${nf(R.left.length)} left.`:esc(WORDS[R.why]||'The upload stopped.')}</span><button data-again>Go on</button></div>`}
addEventListener('beforeunload',e=>{if(busy())e.preventDefault()});

/* ---------- start ---------- */
async function load(quiet){try{const r=await call('list');me=r.me;orders=r.orders;if(!quiet&&view==='home')draw()}catch(e){if(quiet)throw e}}
async function fresh(){const at=id;try{const o=await call('see',{job:at});put(o);if(view==='order'&&id===at&&!busy()&&!($('[data-f=say] textarea')||{}).value)draw()}catch(e){}}
function read(){const h=location.hash.slice(1);if(h.startsWith('o='))return['order',h.slice(2)];return[['join','in','home','new','me'].includes(h)?h:me?'home':'front','']}
addEventListener('popstate',()=>{[view,id]=read();if(!me&&!['front','join','in'].includes(view))view='in';draw()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&me&&view==='order')fresh()});
(async()=>{const p=API('prices',{}).then(r=>{list=Array.isArray(r.prices)?r.prices:[]}).catch(()=>{});
  if(tok){main.innerHTML='<p>One moment…</p>';try{await load(true)}catch(e){if(e.code!=='signin'){main.innerHTML=`<h1>${esc(say(e))}</h1><div class="row2"><button class="go" onclick="location.reload()">Try again</button></div>`;return}}}
  [view,id]=read();if(!me&&!['front','join','in'].includes(view))view='in';draw();await p;if(list.length&&['front','home'].includes(view))draw()})();
}
