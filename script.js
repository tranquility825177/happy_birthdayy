(()=>{
const C=window.CONFIG,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
$$('.name').forEach(n=>n.textContent=C.name);$('#eyeCap').textContent='Happy birthday, '+C.name;$('#from').textContent=C.from;

// Confetti
const cv=$('#fx'),cx=cv.getContext('2d');let bits=[],running=false;
const size=()=>{cv.width=innerWidth;cv.height=innerHeight};size();addEventListener('resize',size);
function burst(x=innerWidth/2,y=innerHeight/3,n=110){
  if(calm)return;
  for(let i=0;i<n;i++){const a=Math.random()*6.28,s=Math.random()*9+2;bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-3,life:90+Math.random()*50,c:['#9b1318','#c8102e','#e0607e','#c9a04e'][i%4],r:Math.random()*9+7})}
  if(!running){running=true;draw()}
}
function draw(){
  cx.clearRect(0,0,cv.width,cv.height);bits=bits.filter(b=>--b.life>0);
  for(const b of bits){b.vy+=.18;b.vx*=.98;b.x+=b.vx;b.y+=b.vy;cx.globalAlpha=Math.min(1,b.life/40);cx.fillStyle=b.c;cx.fillRect(b.x,b.y,b.r,b.r*.6)}
  if(bits.length)requestAnimationFrame(draw);else running=false;
}
let fwTimers=[];
const stopFx=()=>{fwTimers.forEach(clearTimeout);fwTimers=[];bits=[];cx.clearRect(0,0,cv.width,cv.height)};
const fireworks=()=>{stopFx();for(let i=0;i<5;i++)fwTimers.push(setTimeout(()=>burst(innerWidth*(.15+Math.random()*.7),innerHeight*(.15+Math.random()*.4),80),i*400))};

// Audio: shared context, music box, chime
let actx,mg,timer,playing=false,nodes=new Set(),wasOnHidden=false;
const ctx=()=>{try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume()}catch(e){}return actx};
const N={G4:392,A4:440,B4:494,C5:523,D5:587,E5:659,F5:698,G5:784};
const tune='G4.75 G4.25 A4 G4 C5 B4:2 G4.75 G4.25 A4 G4 D5 C5:2 G4.75 G4.25 G5 E5 C5 B4 A4:2 F5.75 F5.25 E5 C5 D5 C5:2'.split(' ').map(t=>{const m=t.match(/^([A-G]\d)(\.\d+|:\d)?$/);return[N[m[1]],m[2]?+m[2].replace(':',''):1]});
// Last page has its own sound: slow, soft bells instead of the birthday tune
let dream=false;
const bells=[261.6,392,523.3,659.3,587.3,392,220,329.6,440,523.3,493.9,329.6,174.6,261.6,349.2,440,523.3,440,196,293.7,392,493.9,587.3,493.9];
function playDream(){
  const a=ctx();let t=a.currentTime+.1;
  for(const f of bells){const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.11,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+2.6);o.connect(g).connect(mg);o.start(t);o.stop(t+2.7);nodes.add(o);o.onended=()=>nodes.delete(o);t+=.6}
  timer=setTimeout(playDream,(t-a.currentTime)*1000);
}
function setDream(v){if(v===dream)return;dream=v;if(playing){music(false);music(true)}}
function popSound(){
  const a=ctx();if(!a)return;const t=a.currentTime,n=a.sampleRate*.12|0,buf=a.createBuffer(1,n,a.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,5);
  const src=a.createBufferSource(),g=a.createGain();src.buffer=buf;g.gain.value=.7;src.connect(g).connect(a.destination);src.start(t);
  const o=a.createOscillator(),og=a.createGain();o.frequency.setValueAtTime(420,t);o.frequency.exponentialRampToValueAtTime(80,t+.1);og.gain.setValueAtTime(.35,t);og.gain.exponentialRampToValueAtTime(.0001,t+.12);o.connect(og).connect(a.destination);o.start(t);o.stop(t+.13);
}
function play(){
  const a=ctx();let t=a.currentTime+.05;
  for(const[f,d]of tune){const o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d*.55);o.connect(g).connect(mg);o.start(t);o.stop(t+d*.6);nodes.add(o);o.onended=()=>nodes.delete(o);t+=d*.55}
  timer=setTimeout(play,(t-a.currentTime+1.5)*1000);
}
function music(on){
  if(on===playing)return;
  try{if(on){const a=ctx();mg=a.createGain();mg.connect(a.destination);dream?playDream():play()}else{clearTimeout(timer);nodes.forEach(o=>{try{o.stop()}catch(e){}});nodes.clear();mg.disconnect()}playing=on}catch(e){}
  $('#music').textContent='♪ Music '+(playing?'on':'off');$('#music').setAttribute('aria-pressed',playing);
}
$('#music').onclick=()=>music(!playing);
document.addEventListener('visibilitychange',()=>{if(document.hidden){wasOnHidden=playing;music(false)}else if(wasOnHidden){wasOnHidden=false;music(true)}});
function chime(){
  const a=ctx();if(!a)return;[523,659,784,1047,1319].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+i*.1;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.2,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+1.2);o.connect(g).connect(a.destination);o.start(t);o.stop(t+1.3)});
}

// Balloon bunches tied at the bottom corners, with parallax
const sky=$('#sky'),NS='http://www.w3.org/2000/svg';
function bunch(side,items){
  const c=el('div','cluster '+side),svg=document.createElementNS(NS,'svg'),ax=side==='l'?60:200;
  svg.setAttribute('viewBox','0 0 260 380');c.append(svg);
  items.forEach(([col,x,y,w,rot,dl])=>{
    const kx=x+w/2,ky=y+w*1.27,p=document.createElementNS(NS,'path');
    p.setAttribute('d',`M${kx} ${ky}Q${(kx+ax)/2+(side==='l'?10:-10)} ${(ky+380)/2} ${ax} 380`);p.setAttribute('stroke','#8a6a66');p.setAttribute('stroke-width','1.2');p.setAttribute('fill','none');svg.append(p);
    const i=new Image();i.src='img/balloon-'+col+'.png';i.alt='';i.style.cssText=`left:${x}px;top:${y}px;width:${w}px;rotate:${rot}deg;animation-delay:-${dl}s`;c.append(i)});
  sky.append(c);
}
bunch('l',[['wine',-10,70,120,-8,0],['red',95,110,105,7,1.5],['rose',30,0,95,-3,3]]);
bunch('r',[['gold',130,60,115,8,0],['wine',20,120,95,-7,2],['red',90,0,90,4,3.5]]);
const par=(x,y)=>$$('#sky .cluster').forEach(c=>c.style.translate=`${-x*28}px ${-y*18}px`);
if(!calm){addEventListener('pointermove',e=>par(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5));
addEventListener('deviceorientation',e=>{if(e.gamma!=null)par(clamp(e.gamma/45,-.5,.5),clamp((e.beta-45)/90,-.5,.5))})}

// Scenes
const steps=['intro','ask','cake','balloons','memories','letter','notes','end','finale'];
steps.forEach(()=>$('#dots').append(el('i')));
let cakeOn=false,boardDone=false;
function go(id){
  $$('section').forEach(s=>s.classList.toggle('on',s.id===id));
  $$('#dots i').forEach((d,i)=>d.classList.toggle('on',steps[i]===(id==='angry'?'ask':id)));
  scrollTo(0,0);cakeOn=id==='cake';if(id!=='letter')clearInterval(typing);
  if(id==='ask')resetAsk();
  if(id==='memories'){if(!boardDone){boardDone=true;restack()}else sync()}
  if(id==='end')fireworks();else stopFx();
  setDream(id==='finale');eyes(id==='finale');
}
$$('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));

// Last page: her eyes in ASCII. Dust gathers into her eyes.
const eyes=(()=>{
  const cv=$('#eyes'),g=cv.getContext('2d'),img=new Image(),RAMP='.:-=+*#%@';
  let pts=[],atlas,W,H,dpr,cell,artW,artH,tile,raf=0,t0=0,on=false;
  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,span=(t,a,b)=>ease(clamp((t-a)/(b-a),0,1));
  function build(){
    dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;
    artW=W<H?W*1.55:Math.min(W,H*16/9);artH=artW*9/16;
    const cols=W<600?150:190,rows=Math.round(cols*9/16);cell=artW/cols;tile=Math.ceil(cell*dpr*3);
    const s=document.createElement('canvas');s.width=cols;s.height=rows;const sx=s.getContext('2d',{willReadFrequently:true});
    sx.drawImage(img,0,0,cols,rows);const d=sx.getImageData(0,0,cols,rows).data;
    const colours=new Map();pts=[];
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const k=(y*cols+x)*4,r=d[k],gr=d[k+1],b=d[k+2],l=(.3*r+.59*gr+.11*b)/255;
      // fade the edges into black
      const sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
      const v=sm(Math.min(x,cols-x)/(cols*.16))*sm(Math.min(y,rows-y)/(rows*.22));
      if(v<.04)continue;
      // one gentle tone curve: glyph weight and colour together keep the lids and irises readable
      const tone=clamp((l-.08)*1.12,0,1),ch=Math.min(RAMP.length-1,1+tone*(RAMP.length-1)|0);
      // warm candle-lit tint, keeping a little of the photo's own colour
      const lift=Math.pow(tone,.9)*255/Math.max(1,l*255);
      const col=[r*1.06,gr*.98,b*.88].map(c=>Math.min(255,Math.round(c*lift*v/12)*12));
      const key=col.join();if(!colours.has(key))colours.set(key,colours.size);
      pts.push({x:(x+.5)*cell-artW/2,y:(y+.5)*cell-artH/2,ch,c:colours.get(key),
        rx:Math.random()-.5,ry:Math.random()-.5,d:Math.random(),p:Math.random()*6.28});
    }
    atlas=document.createElement('canvas');atlas.width=tile*RAMP.length;atlas.height=tile*colours.size;
    const a=atlas.getContext('2d');a.font=`700 ${tile*1.2}px ui-monospace,Menlo,Consolas,monospace`;a.textAlign='center';a.textBaseline='middle';
    colours.forEach((row,key)=>{a.fillStyle=`rgb(${key})`;for(let i=0;i<RAMP.length;i++){a.save();a.beginPath();a.rect(i*tile,row*tile,tile,tile);a.clip();a.fillText(RAMP[i],(i+.5)*tile,(row+.5)*tile);a.restore()}});
  }
  function frame(now){
    const t=calm?30:(now-t0)/1000;
    // no zoom: the picture just settles and breathes a little
    const z=0,zoom=1,breathe=1+Math.sin(t*.6)*.006;
    const k=zoom*breathe,fx=artW*.015,fy=0,size=cell*(1+.12*z)*k;
    g.setTransform(dpr,0,0,dpr,0,0);g.globalAlpha=1;g.fillStyle='#050304';g.fillRect(0,0,W,H);
    // faint wash of the photo under the letters once they settle, so the eyes read clearly
    const wash=span(t,6,8.5)*.22;
    if(wash){g.globalAlpha=wash;g.drawImage(img,W/2+(-artW/2-fx)*k,H/2+(-artH/2-fy)*k,artW*k,artH*k);
      // fade that wash into black at the edges
      g.globalAlpha=1;const cx=W/2-fx*k,cy=H/2-fy*k;g.save();g.translate(cx,cy);g.scale(1,9/16);
      const rg=g.createRadialGradient(0,0,artW*k*.3,0,0,artW*k*.46);rg.addColorStop(0,'#05030400');rg.addColorStop(1,'#050304');
      g.fillStyle=rg;g.fillRect(-W*6,-H*6,W*12,H*12);g.restore()}
    for(const p of pts){
      const m=span(t,1.6+p.d*2.4,4.4+p.d*3.2),o=1-m;
      let x=p.x+(p.rx*W*1.2-p.x+Math.sin(t*.7+p.p)*9)*o,y=p.y+(p.ry*H*1.2-p.y+Math.cos(t*.6+p.p)*9)*o;
      x=W/2+(x-fx)*k;y=H/2+(y-fy)*k+Math.sin(t*1.8+p.x*.03)*.5*m*zoom;
      if(x<-size||y<-size||x>W+size||y>H+size)continue;
      g.globalAlpha=span(t,p.d*1.2,p.d*1.2+.8)*(.55+.45*m)*(.93+.07*Math.sin(t*3+p.p));
      const ch=m<.35?0:p.ch,q=size*(m<.35?1.5:1);
      g.drawImage(atlas,ch*tile,p.c*tile,tile,tile,x-q/2,y-q/2,q,q);
    }
    $('#eyeCap').style.opacity=span(t,8,11);
    if(t>11&&$('#finalRow').hidden)$('#finalRow').hidden=false;
    if(on&&!calm)raf=requestAnimationFrame(frame);
  }
  function start(){cancelAnimationFrame(raf);$('#finalRow').hidden=true;$('#eyeCap').style.opacity=0;t0=performance.now();raf=requestAnimationFrame(frame)}
  img.onload=()=>{if(on){build();start()}};img.src=window.EYES;
  addEventListener('resize',()=>{if(on&&img.complete){build();if(calm)raf=requestAnimationFrame(frame)}});
  $('#replay').onclick=start;
  return show=>{
    if(show===on)return;on=show;
    if(on){bits=[];if(img.complete&&img.naturalWidth){build();start()}}else cancelAnimationFrame(raf);
  };
})();

// Envelope intro
let opening=false;
$('#env').onclick=()=>{
  if(opening)return;opening=true;const e=$('#env');music(true);$('#introHint').hidden=true;buzz([40,30,40]);
  const seq=[[0,'bow-off',20],[550,'seal-off',[30,20,30]],[1000,'flap-open',15],[1350,'flap-behind'],[1500,'card-out',15],[2500,'unfold',[10,20,10,20,10]]];
  seq.forEach(([t,c,v])=>setTimeout(()=>{e.classList.add(c);v&&buzz(v);if(c==='seal-off')burst(innerWidth/2,innerHeight*.5,40)},calm?0:t));
  setTimeout(()=>{burst();go('ask')},calm?100:4100);
};

// Cat mini-game
const say=(b,t)=>{b.textContent=t;b.classList.remove('say');void b.offsetWidth;b.classList.add('say')};
const chat=['Meow! Happy birthday!','Psst... tap Yes','I made you a heart. Take it.','Purr purr purr','You deserve extra cake','Hey! That tickles!'];
$$('.stage .cat').forEach(c=>c.addEventListener('click',()=>{const b=c.parentElement.querySelector('.bubble');if(c.classList.contains('shake'))return;say(b,rnd(chat));buzz(15);const r=c.getBoundingClientRect();burst(r.x+r.width/2,r.y+r.height/3,30)}));
const bub=$('#bubble'),catA=$('#cat'),no=$('#no');let dodges=0,tx=0,ty=0;
const nolines=['Hehe, you can\'t catch me','Are you SURE?','Wrong button...','Last chance, human','Fine, go on then'];
function resetAsk(){dodges=0;tx=ty=0;no.style.translate='';catA.src='img/cat-happy.png';say(bub,'Hi! I made something for you')}
function dodge(){
  const r=no.getBoundingClientRect(),bx=r.left-tx,by=r.top-ty,sc=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s'))||1;
  const zw=210*sc,zh=300*sc,top=88,bot=Math.max(top,innerHeight-r.height-16);let nx=bx,ny=by;
  for(let k=0;k<12;k++){
    const x=16+Math.random()*Math.max(0,innerWidth-r.width-32),y=top+Math.random()*(bot-top);
    if(y+r.height>innerHeight-zh&&(x<zw||x+r.width>innerWidth-zw))continue;nx=x;ny=y;break}
  tx=nx-bx;ty=ny-by;no.style.translate=`${tx}px ${ty}px`;
  say(bub,nolines[Math.min(dodges,4)]);dodges++;if(dodges>=2)catA.src='img/cat-angry.png';buzz(20);
}
addEventListener('resize',()=>{if(dodges){tx=ty=0;no.style.translate=''}});
$('#yes').onpointerenter=e=>{if(e.pointerType==='mouse'){say(bub,'YESSS! Good choice!');catA.src='img/cat-happy.png'}};
$('#yes').onclick=()=>{buzz(25);burst();go('cake')};
no.onpointerenter=e=>{if(e.pointerType==='mouse'&&dodges<4)dodge()};
no.onclick=()=>{if(dodges<4){dodge();return}buzz([60,40,60]);go('angry')};

// Cake
let lit=5;
function blow(c){
  if(c.classList.contains('out'))return;c.classList.add('out');buzz(12);
  if(!--lit){chime();burst();buzz([30,40,30,40,80]);$('#cakeHint').textContent='Yay! May it come true';$('#mic').hidden=true;setTimeout(()=>go('balloons'),2000)}
}
for(let i=0;i<5;i++){const c=el('button','candle');c.setAttribute('aria-label','Blow out candle '+(i+1));c.onclick=()=>blow(c);$('#candles').append(c)}
let micBusy=false;
$('#mic').onclick=async()=>{
  if(micBusy)return;micBusy=true;$('#mic').disabled=true;
  try{
    const s=await navigator.mediaDevices.getUserMedia({audio:true});const wasOn=playing;let back=false;const resume=()=>{if(!back){back=true;if(wasOn)music(true)}};music(false);
    const a=ctx(),an=a.createAnalyser();an.fftSize=512;a.createMediaStreamSource(s).connect(an);
    const d=new Uint8Array(an.fftSize);let hot=0,lean=0;$('#mic').textContent='Listening... blow!';
    const tick=()=>{
      if(!cakeOn||!lit){s.getTracks().forEach(t=>t.stop());$('#candles').style.setProperty('--lean',0);resume();return}
      an.getByteTimeDomainData(d);let m=0;for(const v of d)m+=((v-128)/128)**2;m=Math.sqrt(m/d.length);
      lean+=(Math.min(1,m/.18)-lean)*.25;$('#candles').style.setProperty('--lean',lean.toFixed(2));
      hot=m>.18?hot+1:0;if(hot>4){$$('.candle:not(.out)').forEach((c,i)=>setTimeout(()=>blow(c),i*120));hot=0}
      requestAnimationFrame(tick)};tick();
  }catch(e){$('#mic').textContent='Mic unavailable. Tap the flames instead.'}
};

// Balloons
let popped=0;
C.reasons.forEach((r,i)=>{const b=el('button','pop'),img=new Image();img.src='img/balloon-'+['red','rose','gold','wine'][i%4]+'.png';img.alt='';img.style.animationDelay=-i*.4+'s';b.append(img,el('span','glass',r));b.setAttribute('aria-label','Pop balloon '+(i+1));
  b.onclick=()=>{if(b.classList.contains('done'))return;const q=b.getBoundingClientRect();b.classList.add('done');popSound();b.removeAttribute('aria-label');buzz(15);burst(q.x+q.width/2,q.y+q.height/2,28);if(++popped===C.reasons.length)$('#balloons .next').hidden=false};$('#pops').append(b)});

// Photos
function photo(box,m){
  box.append(el('small','','Add '+m.file));
  const img=new Image();img.alt=m.caption;img.onload=()=>box.replaceChildren(img);img.src=m.file;
}
photo($('#lastPic'),C.lastPhoto);$('#lastCap').textContent=C.lastPhoto.caption;

// Scrapbook: a stack of Polaroids. Tap to flip, tap again (or swipe) to send it away and see the next.
const board=$('#board'),cards=[];let idx=0;
const rots=C.photos.map((_,i)=>(i%2?1:-1)*(2+Math.random()*4));
function sync(){
  const n=cards.length;
  cards.forEach((c,i)=>{
    const d=i-idx,top=d===0;
    c.classList.toggle('gone',d<0);c.classList.toggle('top',top);
    if(d<0)return;
    const k=Math.min(d,3);
    c.style.zIndex=100-d;c.style.opacity=d>3?0:1;
    c.style.setProperty('--r',(top?rots[i]:rots[i]*1.6)+'deg');
    c.style.translate=`${(d%2?1:-1)*k*5}px ${k*8}px`;c.style.scale=1-k*.035;
    c.inert=!top;
  });
  const t=cards[idx];
  $('#count').textContent=idx<n?`${idx+1} / ${n}`:'';
  $('#flipNext').hidden=idx>=n;$('#flipNext').textContent=!t?'':t.classList.contains('flip')?(idx===n-1?'Finish':'Next photo'):'Flip it';
  $('#memNext').hidden=idx<n;$('#again2').hidden=idx<n;$('#memHint').hidden=idx>=n;
  board.hidden=idx>=n;
}
function dismiss(c,dir){
  c.classList.add('leaving');c.style.translate=`${dir*130}% -8%`;c.style.setProperty('--r',dir*28+'deg');c.style.opacity=0;buzz(10);
  setTimeout(()=>{c.classList.remove('leaving');idx++;sync()},calm?0:420);
}
function flipTop(){const c=cards[idx];if(!c)return;c.classList.toggle('flip');buzz(10);sync()}
function advance(dir=1){const c=cards[idx];if(c&&!c.classList.contains('leaving')){c.classList.remove('flip');dismiss(c,dir)}}
function restack(){idx=0;cards.forEach(c=>{c.classList.remove('flip','gone','leaving');c.style.opacity=1});board.hidden=false;sync()}
C.photos.forEach((m,i)=>{
  const c=el('div','polaroid');c.innerHTML='<div class="inner"><div class="face front"><div class="pic"></div><p class="cap"></p></div><div class="face back"><p class="note"></p><small></small></div></div>';
  photo(c.querySelector('.pic'),m);c.querySelector('.cap').textContent=m.caption;c.querySelector('.note').textContent=m.note||'';
  c.querySelector('.back small').textContent=i===C.photos.length-1?'tap to finish':'tap for the next one';
  c.onpointerdown=e=>{
    if(!c.classList.contains('top')||c.classList.contains('leaving'))return;
    c.setPointerCapture(e.pointerId);const sx=e.clientX,sy=e.clientY;let moved=0,dx=0;
    c.onpointermove=ev=>{dx=ev.clientX-sx;const dy=ev.clientY-sy;moved=Math.max(moved,Math.hypot(dx,dy));
      if(moved>6){c.classList.add('drag');c.style.translate=`${dx}px ${dy*.4}px`;c.style.setProperty('--r',(rots[i]+dx/18)+'deg')}};
    const end=()=>{c.onpointermove=c.onpointerup=c.onpointercancel=null;const was=c.classList.contains('drag');c.classList.remove('drag');
      if(!was){if(c.classList.contains('flip'))advance(1);else flipTop()}else if(Math.abs(dx)>90)dismiss(c,dx>0?1:-1);else sync()};
    c.onpointerup=c.onpointercancel=end;
  };
  cards.push(c);board.append(c);
});
$('#flipNext').onclick=()=>{const c=cards[idx];if(!c)return;if(c.classList.contains('flip'))advance(1);else flipTop()};
$('#again2').onclick=restack;
// Letter
const paragraphs=String(C.letter).trim().split(/\n\s*\n/),total=paragraphs.join('').length;
let opened=false,typing;
function finish(){clearInterval(typing);$('#body').replaceChildren(...paragraphs.map(t=>el('p','',t.trim())));$('#skip').hidden=true;$('#letter .next').hidden=false}
function type(){
  if(calm){finish();return}
  $('#skip').hidden=false;const step=Math.max(1,Math.ceil(total/500));let i=0,n=0,p;
  typing=setInterval(()=>{if(!p){p=el('p');$('#body').append(p)}const t=paragraphs[i].trim();n+=step;p.textContent=t.slice(0,n);if(n>=t.length){p=null;n=0;if(++i>=paragraphs.length)finish()}},28);
}
$('#skip').onclick=finish;
$('#sealed').onclick=()=>{if(opened)return;opened=true;buzz([30,30,30]);$('#sealed').classList.add('go');
  setTimeout(()=>{['#sealed','#letterHint','#letterTitle'].forEach(s=>$(s).hidden=true);$('#paper').hidden=false;type()},calm?0:900)};

// Open-when notes
const note=$('#note');let last;
C.openWhen.forEach(o=>{const b=el('button','when glass');const s=new Image();s.src='img/seal.png';s.alt='';b.append(s,el('span','','Open when '+o.title));
  b.onclick=()=>{last=b;note.querySelector('h3').textContent='When '+o.title;note.querySelector('p').textContent=o.note;note.hidden=false;b.classList.add('read');$('#close').focus()};$('#cards').append(b)});
const shut=()=>{if(note.hidden)return;note.hidden=true;last&&last.focus()};
$('#close').onclick=shut;note.onclick=e=>{if(e.target===note)shut()};addEventListener('keydown',e=>{if(e.key==='Escape')shut()});

$('#boom').onclick=fireworks;
$('#again').onclick=()=>location.reload();
go('intro');
})();
