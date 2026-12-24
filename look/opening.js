/* Opening of the home page: a film fills the screen, shrinks into the middle of three columns
   (middle goes up, sides come down), then films fill the screen again.
   TO SWAP A PHOTO: put the new one in media/photos/wall/ (upright, about 800 x 1000, .webp) and change its name below. */
{
const P=(photo,title,line,dark)=>({photo,title,line,dark});            /* a photo; title and line show under it */
const F=(loop,still,name,place,film)=>({loop,still,name,place,film});  /* a film; film = the long one with sound */
/* the first and last of each list only fill the edges; the 2nd and the 2nd from the end fill the screen */
const MIDDLE=[P('story-ak-kalyanam'),
  F('hero-loop-tall','hero-poster-tall.webp'),
  P('ritual-mehendi','Henna night','The night before',1),P('nalangu','Turmeric blessings','The morning'),P('ritual-music','The groom’s arrival','Pipes and drums'),
  P('garland-moment','Exchange of garlands','The ceremony'),P('ritual-thali','The sacred necklace','The auspicious time'),P('ritual-reception','Reception','The evening',1),
  F('loop-seyon-ashi','loop-seyon-ashi.jpg','Seyon & Ashi','Temple wedding, Sri Lanka','seyon-ashi'),P('story-arjun-barbora')];
const LEFT=[P('g-hug'),F('loop-arjun-barbora','loop-arjun-barbora.jpg'),P('bride-gold'),P('temple-walk'),P('candid-friends'),P('hands'),P('temple-night'),
  F('loop-ak-kalyanam','loop-ak-kalyanam.jpg','AK Kalyanam','Tamil Hindu wedding, Sri Lanka','ak-kalyanam'),P('hero-tall-3')];
const RIGHT=[P('candid-umbrella'),F('loop-ashwini','loop-ashwini.jpg'),P('smile-garlands'),P('moon-window'),P('close-couple'),P('bougainvillea'),P('story-ashwini'),
  F('loop-vicash-thivany','loop-vicash-thivany.jpg','Vicash & Thivany','ITC Ratnadipa, Colombo','vicash-thivany'),P('bride-gold')];
const LEN={open:1,go:4.2,close:1,hold:.45};                            /* how long each part takes, in screens of scrolling */

const root=document.documentElement,track=document.getElementById('track'),stage=document.getElementById('stage'),words=document.getElementById('open'),cue=document.getElementById('cue');
const calm=matchMedia('(prefers-reduced-motion:reduce)'),esc=s=>s.replace(/&/g,'&amp;'),cards=[];
[[LEFT,-1],[MIDDLE,0],[RIGHT,1]].forEach(([list,side])=>list.forEach((d,k)=>{
  const el=document.createElement('figure'),i=k-1;
  el.className='c'+(d.loop?' vid':'')+(side?'':' mid');
  el.innerHTML='<div class="f">'+(d.loop?`<video muted loop playsinline preload="none" poster="media/photos/${d.still}" data-v="media/films/${d.loop}.mp4"></video>`:`<img src="media/photos/wall/${d.photo}.webp" alt="${d.title||''}" decoding="async" fetchpriority="low">`)+
   (d.name?`<div class="over"><h2>${esc(d.name)}</h2><p>${d.place}</p><button class="play" data-film="media/films/${d.film}.mp4" data-name="${esc(d.name)}">Watch the film</button></div>`:'')+'</div>'+
   (d.title?`<figcaption><h2>${d.title}</h2><p>${d.line}</p></figcaption>`:'');
  stage.append(el);
  cards.push({el,d,i,side,last:list.length-3,f:el.firstChild,m:el.querySelector('video,.f>img'),v:el.querySelector('video'),o:el.querySelector('.over')});
}));

let W=0,H=0,phone,g,cur=-1,raf=0,then=0,cols;
const clamp=x=>x<0?0:x>1?1:x,ease=t=>t*t*t*(t*(t*6-15)+10),mix=(a,b,t)=>a+(b-a)*t;
/* tells site.js that the page is white now, so the header changes */
const tell=on=>{if(on!==cols){cols=on;root.classList.toggle('cols',on);document.dispatchEvent(new Event('cols'))}};
function size(){
  W=stage.clientWidth;H=stage.clientHeight;phone=W<700;
  const cw=phone?Math.min(W*.58,H*.42):Math.min(W*.29,H*.5),sw=phone?W*.45:cw*.8;
  g={cw,ch:cw*(phone?1.34:1.26),sw,sh:sw*1.3,gx:phone?W*.032:Math.min(W*.05,90),cap:phone?92:clamp(W/1600)*30+96,gy:phone?W*.032:Math.min(W*.03,44)};
  track.style.height=H*(1+LEN.open+LEN.go+LEN.close+LEN.hold)+'px';
}
function draw(s){
  const a=ease(clamp(s/LEN.open)),t=clamp((s-LEN.open*.55)/(LEN.go+LEN.open*.45+LEN.close*.45)),b=ease(clamp((s-LEN.open-LEN.go)/LEN.close));
  const free=a*(1-b),fullW=phone?W:W/3,sx=mix(fullW,g.cw/2+g.gx+g.sw/2,free);   /* free: 0 = full screen, 1 = three columns */
  for(const c of cards){
    const S=c.side,w0=S?g.sw:g.cw,h0=S?g.sh:g.ch,pitch=h0+(S?g.gy:g.cap),isA=c.i===0,isB=c.i===c.last,full=isA?1-a:isB?b:0;
    const w=mix(w0,fullW+1,full),h=mix(h0,H,full);
    let y=(c.i-t*c.last)*pitch;                                        /* middle: from below, going up */
    y+=Math.sign(c.i)*(1-a)*(H-h0)/2+Math.sign(c.i-c.last)*b*(H-h0)/2;
    if(S)y=-y;                                                         /* sides: from above, coming down */
    if(isA)y*=a;if(isB)y*=1-b;
    const n=y/H,on=Math.abs(y)<H/2+h*.62+(S?0:g.cap);
    if(c.on!==on){c.on=on;c.el.style.visibility=on?'':'hidden'}
    if(!on){if(c.v&&c.playing){c.playing=0;c.v.pause()}continue}
    const x=S*(sx+n*n*W*(phone?.05:.075)*free),r=S?S*n*-9*free:0,z=S?1:1-Math.min(.12,n*n*.3)*free;
    if(c.w!==w||c.h!==h){c.w=w;c.h=h;c.el.style.width=w+'px';c.el.style.height=h+'px'}
    c.el.style.transform=`translate3d(${x-w/2}px,${y-h/2}px,0) rotate(${r}deg) scale(${z})`;
    c.m.style.transform=`translate3d(0,${(n*-7).toFixed(2)}%,0)`;
    c.f.style.setProperty('--r',full>.98?'0px':'4px');
    if(c.d.title)c.el.style.setProperty('--o',clamp(1.5-Math.abs(n)*2.6).toFixed(2));
    if(c.v){const want=Math.abs(x)<W/2+w/2&&!(phone&&S)&&scrollY<track.offsetHeight-H*.2&&!document.querySelector('dialog[open]');
      if(want&&!c.playing){if(!c.v.src)c.v.src=c.v.dataset.v;c.v.play().catch(()=>{})}else if(!want&&c.playing)c.v.pause();c.playing=want}
    if(c.o){const q=clamp((b-.7)/.3);c.o.style.opacity=q;c.o.style.visibility=q>.05?'visible':'hidden'}
  }
  const q=clamp(1-s/(LEN.open*.42));words.style.opacity=q;words.style.visibility=q>.02?'':'hidden';words.style.transform=`translate3d(0,${(1-q)*-60}px,0)`;
  const at=cards.find(c=>!c.side&&c.i===Math.round(t*c.last));
  root.classList.toggle('dusk',!!(at&&(at.d.dark||at.d.loop))&&free>.03);tell(free>.03);
}
function tick(now){
  const goal=Math.min(scrollY/H,(track.offsetHeight-H)/H),dt=Math.min(50,now-then||16);then=now;
  cur=cur<0||Math.abs(goal-cur)>3?goal:cur+(goal-cur)*(1-Math.exp(-dt/85));   /* small glide after the hand stops */
  if(Math.abs(goal-cur)<.0004)cur=goal;
  draw(cur);raf=cur===goal?0:requestAnimationFrame(tick);
}
const wake=()=>{if(!calm.matches&&!raf&&H){then=0;raf=requestAnimationFrame(tick)}};
function start(){
  root.classList.toggle('still',calm.matches);
  if(calm.matches){                                                    /* people who switch off movement get a still page */
    track.style.height='';words.removeAttribute('style');
    cards.forEach(c=>{if(c.v)c.v.pause();c.playing=0;for(const x of[c.el,c.m,c.o])if(x)x.removeAttribute('style');c.w=c.on=undefined;c.el.hidden=c.i<0||c.i>c.last||c.i===0});
    [...cards].sort((p,q)=>p.i-q.i||p.side-q.side).forEach(c=>stage.append(c.el));root.classList.remove('dusk');tell(true);return}
  cards.forEach(c=>c.el.hidden=false);size();cur=-1;wake();
}
addEventListener('scroll',wake,{passive:true});
addEventListener('resize',()=>{if(!calm.matches&&(stage.clientWidth!==W||stage.clientHeight!==H)){size();cur=-1;wake()}});
calm.addEventListener('change',start);document.addEventListener('close',wake,true);
cue.onclick=()=>scrollTo({top:calm.matches?words.offsetHeight:H*(LEN.open+.55),behavior:calm.matches?'auto':'smooth'});
start();
}
