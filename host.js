// The big screen: plays the music, seats the players, draws the show.
const Host=(()=>{
  const $=id=>document.getElementById(id),KEYS=['drums','guitar','bass','vocals'];
  let net,code,phase='lobby',si=0,S=null,seats={},list=[],crowdN=0,delay=0,ac=null,bus={},master,noise,start=0,timer=null,t0=0,paused=false;
  let charts={},ptr={},fx={},mood=.5,cheer=0,cmds=new Map(),cheers=new Map(),pongs={},stats={},raf;
  try{delay=+localStorage.getItem('lrl.delay')||0}catch(e){}
  const num=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?Math.min(b,Math.max(a,v)):d;
  const clean=s=>String(s||'').replace(/[^\p{L}\p{N} '._-]/gu,'').trim().slice(0,12)||'Player';

  // ---- sound: every instrument is synthesised, one volume control ("bus") each
  function audio(){
    if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();
      const lim=ac.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=5;master=ac.createGain();master.gain.value=.8;master.connect(lim).connect(ac.destination);
      for(const k of[...KEYS,'pad']){bus[k]=ac.createGain();bus[k].connect(master)}
      noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      const sh=ac.createWaveShaper(),cv=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/512-1;cv[i]=Math.tanh(x*7)}sh.curve=cv;sh.oversample='2x';
      const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3400;const g=ac.createGain();g.gain.value=.2;sh.connect(lp).connect(g).connect(bus.guitar);bus.drive=sh}
    try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){} // play even with the iPad's silent switch on
    if(ac.state!=='running')ac.resume().catch(()=>{});
  }
  const hz=m=>440*2**((m-69)/12);
  function osc(out,type,f,t,d,v,slide,det=0){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+Math.min(d,.12));o.detune.value=det;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.setValueAtTime(v,t+Math.max(.007,d-.05));g.gain.exponentialRampToValueAtTime(.0008,t+d+.05);o.connect(g).connect(out);o.start(t);o.stop(t+d+.08);return[o,g]}
  function hiss(t,d,v,type,f,out=bus.drums){const n=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();n.buffer=noise;q.type=type;q.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);n.connect(q).connect(g).connect(out);n.start(t,Math.random()*.4);n.stop(t+d)}
  const PLAY={
    drums(n,t){if(n.lane===0){const[,g]=osc(bus.drums,'sine',150,t,.16,.95,46);g.gain.exponentialRampToValueAtTime(.001,t+.24);hiss(t,.02,.3,'highpass',2500)}
      else if(n.lane===1){hiss(t,.17,.6,'bandpass',1900);osc(bus.drums,'triangle',220,t,.06,.4,150)}
      else if(n.lane===2)hiss(t,.055,.22,'highpass',8000);else{hiss(t,.75,.32,'highpass',5200);hiss(t,.2,.2,'bandpass',3200)}},
    guitar(n,t){for(const m of n.m){osc(bus.drive,'sawtooth',hz(m),t,n.d,n.m.length>1?.15:.3,0,-5);osc(bus.drive,'sawtooth',hz(m),t,n.d,n.m.length>1?.12:.22,0,6)}},
    bass(n,t){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(1300,t);f.frequency.exponentialRampToValueAtTime(320,t+.25);f.connect(bus.bass);osc(f,'sawtooth',hz(n.m),t,n.d,.34);osc(f,'sine',hz(n.m),t,n.d,.36)},
    vocals(n,t){for(const[ty,v,d]of[['triangle',.17,0],['sine',.12,4]]){const[o]=osc(bus.vocals,ty,hz(n.m),t,n.d*.93,v,0,d),l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=5.5;lg.gain.value=n.d>.4?hz(n.m)*.008:0;l.connect(lg).connect(o.frequency);l.start(t+.15);l.stop(t+n.d+.2)}},
    pad(n,t){for(const m of n.m)osc(bus.pad,'triangle',hz(m),t,n.d*.95,.035)}
  };
  function schedule(){
    if(phase!=='play'||paused)return;const now=ac.currentTime-start;
    for(const k in PLAY){const L=k==='pad'?S.pads:S.parts[k];while(ptr[k]<L.length&&L[ptr[k]].t<now+.3){const n=L[ptr[k]++];if(n.t>now-.05)PLAY[k](n,Math.max(ac.currentTime,start+n.t))}}
    while(ptr.click<4&&ptr.click*S.q<now+.3){const c=ptr.click++;osc(master,'square',c?1100:1600,Math.max(ac.currentTime,start+c*S.q),.03,.12)}
    for(const k of KEYS){const p=stats[k],mute=p&&p.last===0,v=k==='vocals'&&p?(mute?.12:.5):mute?.1:1;bus[k].gain.setTargetAtTime(v,ac.currentTime,.03)}
  }
  const lat=()=>(ac.outputLatency||ac.baseLatency||0)+delay/1000;
  const songT=()=>phase==='play'?ac.currentTime-start-lat():0;

  // ---- players
  function publish(){net.set({phase,si,seats,t0,paused,pt:paused?songT():0,pong:pongs,n:crowdN,res:phase==='results'?result():null})}
  function onList(l){
    const before=JSON.stringify([seats,crowdN]);let pinged=false;list=l.filter(p=>p.s.role==='player');
    const ids=new Set(list.map(p=>p.id));for(const id in pongs)if(!ids.has(id))delete pongs[id];
    for(const k of KEYS)if(seats[k]&&!list.some(p=>p.id===seats[k].id&&p.s.want===k))delete seats[k];
    crowdN=0;
    for(const {id,s} of list){
      if(Array.isArray(s.ping)&&(!pongs[id]||pongs[id][0]!==s.ping[0])){pongs[id]=[num(s.ping[0],0,1e9),performance.now()];pinged=true}
      if(s.want==='crowd'){crowdN++;const c=num(s.ch,0,1e7),o=cheers.get(id)??c;if(c>o)cheer=Math.min(1,cheer+.12*Math.min(5,c-o));cheers.set(id,c)}
      else if(KEYS.includes(s.want)&&(!seats[s.want]||seats[s.want].id===id))seats[s.want]={id,name:clean(s.name),diff:num(s.diff,0,2)|0};
      if(Array.isArray(s.cmd)){const o=cmds.get(id)??0;if(num(s.cmd[0],0,1e9)>o){cmds.set(id,s.cmd[0]);command(s.cmd[1],s.cmd[2])}}
      for(const k of KEYS)if(seats[k]&&seats[k].id===id&&phase==='play')take(k,s.st);
    }
    const now=JSON.stringify([seats,crowdN]);if(now!==before){lobby();if(phase==='play')rechart()}
    if(now!==before||pinged)publish();
  }
  function command(c,a){if(c==='start'&&phase!=='play')begin();else if(c==='song'&&phase!=='play'){si=num(a,0,SONGS.length-1)|0;phase='lobby';lobby();publish()}}
  function rechart(){for(const k of KEYS){const p=seats[k],key=p?p.id+p.diff:'auto';if(!charts[k]||charts[k].key!==key){charts[k]={key,notes:chart(si,k,p?p.diff:1),i:0};const t=songT();for(const n of charts[k].notes)if(n.t<t)n.q=-1;if(p)stats[k]={name:p.name,s:0,k:0,h:0,x:0,m:1,e:0,p:0,ln:0,best:0,last:1,id:p.id};else delete stats[k]}}}
  function take(k,st){ // a phone's report on its own playing: treat as untrusted numbers
    const o=stats[k];if(!st||typeof st!=='object'||!o||st.run!==t0run)return;
    o.s=num(st.s,0,9e6);o.k=num(st.k,0,9999);o.h=num(st.h,0,9999);o.x=num(st.x,0,9999);o.m=num(st.m,1,8,1);o.e=num(st.e,0,1);o.p=st.p?1:0;o.ln=num(st.ln,0,15)|0;o.best=num(st.best,0,9999);o.y=typeof st.y==='number'?num(st.y,20,110):null;
    if(Array.isArray(st.l))for(const r of st.l.slice(-16)){if(!Array.isArray(r))continue;const n=charts[k].notes[r[0]|0],q=num(r[1],0,2)|0;if(n&&(n.q===undefined)){n.q=q;n.at=songT();if(n.d&&q&&k!=='vocals')n.hold=true;o.last=q;if(q){fx[k]=performance.now();mood+=(1-mood)*.05}else mood+=(.12-mood)*.07}}
  }
  let t0run=0;
  function begin(){
    if(!ac||ac.state!=='running'){audio();if(ac.state!=='running'){say('Tap this screen once so it can play sound, then start.');}}
    S=buildSong(SONGS[si]);phase='play';paused=false;stats={};charts={};mood=.5;ptr={drums:0,guitar:0,bass:0,vocals:0,pad:0,click:0};
    start=ac.currentTime+2;t0run=Math.floor(Math.random()*1e6)+1;t0=performance.now()-songT()*1000;rechart();
    $('lobby').hidden=$('over').hidden=true;$('hud').hidden=false;$('bPause').textContent='Pause';clearInterval(timer);timer=setInterval(schedule,40);
    net.set({run:t0run});publish();
  }
  function result(){
    const P=KEYS.filter(k=>stats[k]).map(k=>{const o=stats[k],n=o.h+o.x;return{k,name:o.name,s:Math.round(o.s),acc:n?Math.round(o.h/n*100):0,best:o.best}}),acc=P.length?P.reduce((a,p)=>a+p.acc,0)/P.length:0;
    return{P,total:P.reduce((a,p)=>a+p.s,0),stars:P.length?Math.max(1,Math.min(5,Math.round((acc-15)/16))):0};
  }
  function finish(){
    phase='results';paused=false;clearInterval(timer);const r=result(),o=$('over');o.replaceChildren();
    const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e},card=el('div',null,'card'),st=el('div',null,'stars');
    card.append(el('h2',r.P.length?['','Tough crowd','Garage band','Solid set','Encore!','Legends!'][r.stars]:'The house band played on'));
    if(r.P.length){for(let i=0;i<5;i++)st.insertAdjacentHTML('beforeend',`<svg viewBox="-12 -12 24 24"><path d="M0-11 3-3.6 10.5-3.4 4.7 1.3 6.5 8.9 0 4.8-6.5 8.9-4.7 1.3-10.5-3.4-3-3.6z" fill="${i<r.stars?'#e8391f':'#e2cfb3'}"/></svg>`);card.append(st,el('p',r.total.toLocaleString()+' points together'))}
    const g=el('div',null,'res');for(const p of r.P){const d=el('div');d.style.background=ROLES[p.k].c;d.append(el('b',p.name),el('span',`${ROLES[p.k].name}, ${p.acc}% hit`),el('br'),el('span','Best streak '+p.best));g.append(d)}card.append(g);
    const b=el('button','Pick the next song','go');b.onclick=()=>{phase='lobby';lobby();publish()};card.append(b);o.append(card);o.hidden=false;$('hud').hidden=true;b.focus();publish();
  }

  // ---- lobby
  function lobby(){
    if(phase!=='lobby')return;$('lobby').hidden=false;$('over').hidden=true;$('hud').hidden=true;
    const n=Object.keys(seats).length;$('who').textContent=n?`${n} of 4 instruments taken${crowdN?`, ${crowdN} in the crowd`:''}. Empty spots play themselves.`:'Scan to grab an instrument. Empty spots play themselves.';
    songButtons($('songs'),si,i=>{si=i;lobby();publish()});$('lag').textContent=delay+' ms';
  }
  function ticket(){
    const u=baseUrl(),full=u+'#join-'+code.toLowerCase();$('big').textContent=code;
    if(!u||location.protocol==='file:'){$('url').textContent='Put this game online to get a scannable link.';$('qr').hidden=true;return}
    $('url').textContent=u.replace(/^https?:\/\//,'')+' and enter code';
    const draw=()=>{const q=qrcode(0,'M');q.addData(full);q.make();$('qr').innerHTML=q.createSvgTag({scalable:true,margin:4})};
    script('https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js').then(draw,()=>{$('qr').textContent='Type the link instead'});
  }

  // ---- drawing
  function frame(){
    raf=requestAnimationFrame(frame);const[g,W,H]=fit($('c')),now=performance.now(),T=songT();cheer*=.985;
    if(phase==='play'){
      if(!paused&&ac.state==='running'){const e=now-T*1000;if(Math.abs(e-t0)>25){t0=e;publish()}}
      for(const k of KEYS)if(!stats[k]&&charts[k])for(const c=charts[k];c.i<c.notes.length&&c.notes[c.i].t<=T;c.i++){const n=c.notes[c.i];if(n.q===undefined){n.q=1;n.at=T;if(n.d&&k!=='vocals')n.hold=true;fx[k]=now}}
      for(const k of KEYS)for(const n of charts[k].notes)if(n.hold&&T>n.t+n.d)n.hold=false;
      if(T>S.dur){finish()}
    }
    const beat=phase==='play'?Math.max(0,T/S.q):now/1000*1.6;
    const V={hit:k=>Math.max(0,1-(now-(fx[k]||-1e4))/180),on:k=>!!seats[k],power:KEYS.some(k=>stats[k]&&stats[k].p)};
    const wide=W>760,play=phase!=='lobby',narrow=W<H;
    const vh=Math.max(84,H*.135),vy=Math.max(58,H*.07),floor=play?H*.53:H*(H<560?.6:.68),x1=play||!wide?W:W-Math.min(424,Math.max(250,W*.29+24));
    const A=stage(g,W,H,floor,0,x1,beat,V,play?vy+vh+6:0);
    if(!play){if(!wide)return;KEYS.forEach(k=>{const x=A.x[k],y=k==='drums'?floor-2*A.s:floor+42*A.s,p=seats[k],fs=Math.max(14,20*A.s);g.font=fs+'px '+DISP;const s=p?p.name:ROLES[k].name,w=g.measureText(s).width+24;box(g,x-w/2,y-fs*.8,w,fs*1.6,8,p?ROLES[k].c:INK);text(g,s,x,y+1,fs,p?INK:BONE)});return}
    crowd(g,W,floor+66*A.s,Math.max(.6,A.s),beat,mood,cheer);
    if(phase!=='play')return;
    g.fillStyle=INK;g.fillRect(0,H*.88,W,H*.12);
    // vocal line across the top, highways along the bottom
    const vw=Math.min(W-24,1180),vx=(W-vw)/2;
    singLine(g,S,T,vx,vy,vw,vh,charts.vocals.notes,stats.vocals?stats.vocals.y:null,false);
    tag('vocals',vx+vw-8,vy+vh+20,'right');
    const cols=['guitar','drums','bass'],cw=Math.min(W/3,430);
    cols.forEach((k,i)=>{const x=W/2+(i-1)*cw,o=stats[k];highway(g,{x,w:cw*.8,top:H*.575,hit:H*.885,bot:H+6,notes:charts[k].notes,T,lead:2,c:o&&o.p?BONE:ROLES[k].c,held:o?o.ln:0,q:S.q});tag(k,x,H*.965,'center')});
    // header
    const tot=KEYS.reduce((a,k)=>a+(stats[k]?stats[k].s:0),0),hs=Math.max(17,Math.min(30,W*.024));
    text(g,narrow?'':SONGS[si].title,16,32,hs,BONE,'left');const ts=Math.round(tot).toLocaleString();g.font=hs*1.1+'px '+DISP;const tw=g.measureText(ts).width+32;box(g,W/2-tw/2,12,tw,40,8,INK);text(g,ts,W/2,33,hs*1.1,SUN);
    g.fillStyle=SUN;g.fillRect(0,0,W*Math.max(0,Math.min(1,T/S.dur)),6);
    if(T<4*S.q){const n=Math.floor(T/S.q);text(g,n<0?'Get ready':String(n+1),W/2,H*.4,Math.min(130,W*.12),INK);text(g,n<0?'Get ready':String(n+1),W/2-5,H*.4-5,Math.min(130,W*.12),BONE)}
    function tag(k,x,y,al){const o=stats[k],fs=Math.max(13,Math.min(20,W*.017)),s=o?`${o.name}  ${o.m}x  ${o.k}`:`${ROLES[k].name} (house band)`;g.font=fs+'px '+DISP;const w=g.measureText(s).width+20,l=al==='right'?x-w:x-w/2;box(g,l,y-fs*.8,w,fs*1.6,7,o?ROLES[k].c:'#3a2823');text(g,s,l+w/2,y+1,fs,o?INK:BONE)}
  }
  async function open(c){
    $('home').hidden=true;audio();code=c;phase='lobby';lobby();ticket();$('hud').hidden=true;frame();
    $('bStart').disabled=true;
    for(let i=0;;i++){try{net=await openNet('host',code,onList,say);break}catch(e){if(e.type==='unavailable-id'&&i<4){code=newCode();ticket();continue}say(e.message||'Could not go live.');break}}
    if(!net)net={set(){},id(){return null}};$('bStart').disabled=false;remember({mode:'host',code});publish();
    $('bStart').onclick=()=>{audio();begin()};
    const lag=d=>{delay=Math.max(-100,Math.min(400,delay+d));try{localStorage.setItem('lrl.delay',delay)}catch(e){}lobby()};$('lagD').onclick=()=>lag(-20);$('lagU').onclick=()=>lag(20);
    $('bPause').onclick=async()=>{if(paused){await ac.resume();paused=false;t0=performance.now()-songT()*1000}else{await ac.suspend();paused=true}$('bPause').textContent=paused?'Resume':'Pause';publish()};
    $('bQuit').onclick=()=>{ac.resume();finish()};
    $('bFull').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())?.catch?.(()=>say('Full screen is not available here.'))};
    document.addEventListener('pointerdown',()=>{if(!paused)audio()});
    try{navigator.wakeLock?.request('screen').catch(()=>{})}catch(e){}
  }
  return{open,_:()=>({phase,seats,stats,T:songT(),charts,delay})};
})();
