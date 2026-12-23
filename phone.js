// A phone: builds the same chart as the big screen, keeps its clock in step, and judges its own taps.
const Phone=(()=>{
  const $=id=>document.getElementById(id);
  let net,code,H=null,want=null,diff=0,name='',in_=false,off=null,rtts=[],pingN=0,pingAt={},cal=0,run=0,notes=[],S=null,st=null,held={},mic=null,pitch=null,finger=null,cmdN=0,cheerN=0,lastT=0,view='setup',cmdStamp=Date.now()%1e8;
  const role=()=>{if(!H||!in_)return null;const s=H.seats&&H.seats[want];return s&&s.id===net.id()?want:null};
  const T=()=>H.paused?H.pt-cal:(performance.now()+off-H.t0)/1000-cal;
  const show=v=>{view=v;for(const k of['setup','wait','play'])$(k).hidden=k!==v};

  function onList(l){
    const h=l.find(p=>p.s.role==='host');
    if(!h){if(H){H=null;say('Looking for the big screen...');if(in_)waiting()}return}
    if(!H)say('');H=h.s;
    const p=H.pong&&H.pong[net.id()];
    if(p&&pingAt[p[0]]){const now=performance.now(),rtt=now-pingAt[p[0]];delete pingAt[p[0]];rtts.push({rtt,o:p[1]+rtt/2-now});if(rtts.length>14)rtts.shift();off=rtts.reduce((a,b)=>b.rtt<a.rtt?b:a).o}
    route();
  }
  function ping(){if(net&&H){pingAt[++pingN]=performance.now();for(const k in pingAt)if(k<pingN-20)delete pingAt[k];net.set({ping:[pingN]})}setTimeout(ping,rtts.length<12?170:2500)}
  function route(){
    if(!in_){roles();return}
    if(H.phase==='play'&&H.run&&want==='crowd'){show('play');$('cheer').hidden=false;$('power').hidden=true;return}
    if(H.phase==='play'&&H.run&&off!==null&&role()){if(run!==H.run){run=H.run;begin()}if(view!=='play')show('play');$('cheer').hidden=true;return}
    waiting();
  }
  function begin(){
    S=buildSong(SONGS[H.si]);notes=chart(H.si,want,diff);held={};finger=null;lastT=T();
    st={run,s:0,k:0,h:0,x:0,m:1,e:0,p:0,ln:0,best:0,y:null,l:[]};notes.forEach(n=>{if(n.t<lastT-.1)n.q=-1});send();
  }
  const send=()=>net.set({st:{...st,s:Math.round(st.s),e:+st.e.toFixed(2)}});

  // ---- judging
  function judge(n,q){
    n.q=q;st.l.push([notes.indexOf(n),q]);if(st.l.length>16)st.l.shift();
    if(q){st.h++;st.k++;st.best=Math.max(st.best,st.k);st.m=Math.min(4,1+Math.floor(st.k/10))*(st.p?2:1);st.s+=(q===2?100:60)*st.m*(want==='vocals'?1+n.d:1);if(!st.p&&st.k>4)st.e=Math.min(1,st.e+(want==='vocals'?.035:.022));st.fx={q,at:performance.now()}}
    else{st.x++;st.k=0;st.m=st.p?2:1;st.fx={q,at:performance.now()}}
    st.l=st.l.slice();send();
  }
  const WIN=.16;
  function press(l,id){
    if(!st||H.paused)return;held[id]=l;lanes();const t=T();let b=null;
    for(const n of notes){if(n.t>t+WIN)break;if(n.q===undefined&&n.lane===l&&n.t>t-WIN&&(!b||Math.abs(n.t-t)<Math.abs(b.t-t)))b=n}
    if(b){const d=t-b.t;cal=Math.max(-.2,Math.min(.2,cal+d*.07));b.at=t;if(b.d)b.hold=true;judge(b,Math.abs(d)<.065?2:1);try{navigator.vibrate?.(12)}catch(e){}}
    else if(diff===2&&st.k){st.k=0;st.m=st.p?2:1;send()}
  }
  function release(id){const l=held[id];if(l===undefined)return;delete held[id];lanes();for(const n of notes)if(n.hold&&n.lane===l)n.hold=false}
  function lanes(){let b=0;for(const k in held)b|=1<<held[k];if(st&&b!==st.ln){st.ln=b;send()}}
  function tick(t){
    const dt=Math.max(0,Math.min(.1,t-lastT));lastT=t;
    if(st.p){st.e-=dt/9;if(st.e<=0){st.e=0;st.p=0;st.m=Math.min(4,1+Math.floor(st.k/10));send()}}
    if(want==='vocals'){sing(t,dt);return}
    for(const n of notes){if(n.t>t+.2)break;if(n.q===undefined&&t>n.t+WIN)judge(n,0);if(n.hold){if(t>n.t+n.d)n.hold=false;else st.s+=dt*110*st.m}}
  }
  function sing(t,dt){
    const tol=[2.7,1.9,1.3][diff],lag=mic?.09:0,tt=t-lag,n=notes.find(n=>tt>=n.t&&tt<=n.t+n.d);let y=null;
    const v=mic?hear():finger;
    if(v!=null){const ref=n?n.m:notes.reduce((a,b)=>Math.abs(b.t-tt)<Math.abs(a.t-tt)?b:a).m;const d=mic?((v-ref+6)%12+12)%12-6:v-ref;y=ref+d;if(n&&Math.abs(d)<=tol)n.got+=dt}
    pitch=y==null?null:pitch==null?y:pitch+(y-pitch)*.45;const r=pitch==null?null:Math.round(pitch*4)/4;if(r!==st.y){st.y=r;send()}
    for(const m of notes){if(m.t>tt)break;if(m.q===undefined&&tt>m.t+m.d){const f=m.got/m.d;judge(m,f>.55?2:f>.22?1:0)}}
  }

  // ---- microphone: finds the note being sung; the sound itself never leaves the phone
  async function micOn(){
    $('bMic').disabled=true;
    try{const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}});const a=new(window.AudioContext||window.webkitAudioContext)();await a.resume();const n=a.createAnalyser();n.fftSize=2048;a.createMediaStreamSource(s).connect(n);
      mic={a,n,buf:new Float32Array(2048),floor:.004,at:0,v:null};s.getTracks()[0].onended=()=>{mic=null;waiting()};say('Microphone is on. Hold the phone close and sing.',3500)}
    catch(e){say('No microphone here, so slide a finger up and down to sing.',5000);$('bMic').hidden=true}
    $('bMic').disabled=false;waiting();
  }
  function hear(){
    const now=performance.now();if(now-mic.at<35)return mic.v;mic.at=now;mic.n.getFloatTimeDomainData(mic.buf);mic.v=findPitch(mic.buf,mic.a.sampleRate);return mic.v}
  function findPitch(b,sr){
    let e=0;for(let i=0;i<b.length;i++)e+=b[i]*b[i];if(Math.sqrt(e/b.length)<.012)return null;
    const lo=Math.floor(sr/900),hi=Math.min(Math.floor(sr/75),1000),N=b.length-hi,d=new Float32Array(hi+1);let sum=0;
    for(let k=1;k<=hi;k++){let s=0;for(let i=0;i<N;i+=2){const x=b[i]-b[i+k];s+=x*x}sum+=s;d[k]=sum?s*k/sum:1}
    for(let k=lo;k<hi;k++)if(d[k]<.18){while(k+1<hi&&d[k+1]<d[k])k++;const p=d[k-1],q=d[k],r=d[k+1],z=p+r-2*q,x=k+(z?(p-r)/(2*z):0);return 69+12*Math.log2(sr/x/440)}
    return null}

  // ---- screens
  function roles(){
    const box_=$('roles');if(!box_.childElementCount){for(const k of[...Object.keys(ROLES),'crowd']){const b=document.createElement('button'),s=document.createElement('small');b.dataset.k=k;b.style.setProperty('--c',k==='crowd'?'#fff1dc':ROLES[k].c);b.append(k==='crowd'?'Crowd':ROLES[k].name,s);b.onclick=()=>{want=k;roles()};box_.append(b)}
      ['Easy','Medium','Hard'].forEach((t,i)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{diff=i;roles()};$('diffs').append(b)})}
    for(const b of box_.children){const k=b.dataset.k,s=H&&H.seats&&H.seats[k],tk=s&&s.id!==net?.id();b.disabled=!!tk;if(tk&&want===k)want=null;b.className=want===k?'on':'';b.lastChild.textContent=k==='crowd'?'Cheer the band on':tk?s.name+' has it':ROLES[k].tip}
    [...$('diffs').children].forEach((b,i)=>b.className=i===diff?'on':'');$('bReady').disabled=!want||!H;$('bReady').textContent=H?want?"I'm in":'Pick an instrument':'Connecting...';
  }
  function join(){name=$('name').value.trim()||'Player';in_=true;net.set({name,want,diff,cmd:null,ch:cheerN,st:null});remember({mode:'phone',code,name,want,diff});document.documentElement.style.setProperty('--me',want==='crowd'?'#fff1dc':ROLES[want].c);waiting()}
  const cmd=(c,a)=>net.set({cmd:[cmdStamp+ ++cmdN,c,a]});
  function waiting(){
    if(view!=='wait')show('wait');const seat=role(),taken=H&&H.seats&&H.seats[want]&&!seat&&want!=='crowd';
    $('wT').textContent=!H?'Looking for the band':taken?'Someone beat you to it':want==='crowd'?'You are the crowd':'You are on '+ROLES[want].name.toLowerCase();
    let p='Eyes on the big screen. Start whenever everyone is ready.';
    if(!H)p='Keep the big screen open. This reconnects by itself.';else if(taken)p='Pick another instrument.';else if(H.phase==='play')p='Joining the song...';
    else if(H.phase==='results'&&H.res){const me=(H.res.P||[]).find(x=>x.k===want);p=me?`${Number(me.s).toLocaleString()} points, ${me.acc}% hit. Best streak ${me.best}.`:'What a show.'}
    else if(want==='vocals')p=mic?'Microphone is on. Sing in any octave.':'Use the microphone, or slide a finger up and down to hit the notes.';
    else if(want!=='crowd')p='Tap each lane as its note reaches the ring.'+(want==='guitar'?' Hold the long ones.':'');
    $('wP').textContent=p;$('bMic').hidden=want!=='vocals'||!!mic||!navigator.mediaDevices;
    const idle=H&&H.phase!=='play'&&!taken;$('wGo').hidden=$('wS').hidden=!idle;if(idle)songButtons($('wS'),H.si,i=>cmd('song',i));
  }
  const headTop=()=>Math.max(8,parseFloat(getComputedStyle($('setup')).paddingTop)-10);
  function frame(){
    requestAnimationFrame(frame);if(view!=='play'||!H||!st||want==='crowd'||H.phase!=='play'||run!==H.run)return;
    const[g,W,h]=fit($('pc')),t=T();if(!H.paused)tick(t);const c=ROLES[want].c;
    g.fillStyle=st.p?DEEP:'#2a1a16';g.fillRect(0,0,W,h);
    const top=headTop();
    if(want==='vocals'){singLine(g,S,t,8,top+64,W-16,h-top-84,notes,pitch,true);if(!mic&&finger==null&&t<S.lines[0][0].t+3)text(g,'Slide a finger up and down',W/2,top+64+(h-top)*.3,Math.min(20,W/19),BONE)}
    else{const portrait=h>W,hit=h*(portrait?.83:.8),w=Math.min(W-26,portrait?620:760);highway(g,{x:W/2,w,top:top+62,hit,bot:h+4,notes,T:t,lead:[2.2,1.9,1.6][diff],c,held:st.ln,q:S.q,phone:1});
      ROLES[want].lanes.forEach((s,i)=>text(g,s,W/2+(i/4-.375)*w,hit+1,want==='drums'?Math.min(17,w/21):22,st.ln>>i&1?INK:LANEC[i]))}
    box(g,8,top,W-16,48,10,c);text(g,Math.round(st.s).toLocaleString(),20,top+25,22,INK,'left');text(g,st.m+'x',W-20,top+25,26,INK,'right');text(g,st.k>1?st.k+' in a row':'',W/2+10,top+25,16,INK,'center',DISP,W*.38);
    g.fillStyle=INK;g.fillRect(8,top+50,W-16,7);g.fillStyle=st.e>=.5||st.p?SUN:BONE;g.fillRect(8,top+50,(W-16)*st.e,7);
    $('power').hidden=!!st.p||st.e<.5;
    if(st.fx){const a=(performance.now()-st.fx.at)/450;if(a<1){g.globalAlpha=1-a;text(g,['Miss','Good','Perfect!'][st.fx.q],W/2,h*.42-a*20,30,st.fx.q?BONE:'#b89f90');g.globalAlpha=1}}
    if(t<4*S.q){const n=Math.floor(t/S.q);text(g,n<0?'Get ready':n+1,W/2,h*.4,Math.min(90,W*.14),BONE)}
    if(H.paused)text(g,'Paused',W/2,h*.4,50,BONE);
  }
  function input(){
    const pc=$('pc'),lane=e=>{const w=Math.min(innerWidth-26,innerHeight>innerWidth?620:760);return Math.max(0,Math.min(3,Math.floor((e.clientX-(innerWidth-w)/2)/w*4)))};
    const slide=e=>{const y=headTop()+64,h=innerHeight-headTop()-84,top=y+10,ph=h*.73-14;finger=S.lo+(1-Math.max(0,Math.min(1,(e.clientY-top)/ph)))*(S.hi-S.lo)};
    pc.addEventListener('pointerdown',e=>{e.preventDefault();try{pc.setPointerCapture(e.pointerId)}catch(x){}if(want==='vocals')slide(e);else press(lane(e),e.pointerId)});
    pc.addEventListener('pointermove',e=>{if(want==='vocals'&&finger!=null)slide(e)});
    for(const v of['pointerup','pointercancel'])pc.addEventListener(v,e=>{finger=null;release(e.pointerId)});
    $('play').addEventListener('touchstart',e=>{if(e.target===pc)e.preventDefault()},{passive:false});
    addEventListener('keydown',e=>{const i='dfjk'.indexOf(e.key.toLowerCase());if(view==='play'&&i>=0&&e.key.length===1&&!e.repeat&&want!=='vocals')press(i,'k'+i)});addEventListener('keyup',e=>{const i='dfjk'.indexOf(e.key.toLowerCase());if(i>=0)release('k'+i)});
    addEventListener('blur',()=>{for(const k in held)release(k)});
    $('power').onclick=()=>{if(st&&st.e>=.5&&!st.p){st.p=1;st.m*=2;send()}};
    $('cheer').onclick=()=>net.set({ch:++cheerN});
  }
  async function open(c,saved){
    $('home').hidden=true;$('c').hidden=true;code=c.toUpperCase();show('setup');if(saved&&saved.code===code){name=saved.name||'';want=saved.want||null;diff=saved.diff|0;$('name').value=name}
    roles();input();$('bReady').onclick=join;$('bMic').onclick=micOn;$('wGo').onclick=()=>cmd('start');$('wB').onclick=()=>{in_=false;net.set({want:null});show('setup');roles()};
    try{net=await openNet('player',code,onList,say)}catch(e){say(e.message||'Could not connect.');return}
    if(saved&&saved.code===code&&want&&ROLES[want])join();ping();frame();try{navigator.wakeLock?.request('screen').catch(()=>{})}catch(e){}
  }
  return{open,findPitch,_:()=>({H,st,notes,off,cal,T:H&&off!=null?T():null,view})};
})();
