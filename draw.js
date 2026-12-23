// Shared drawing: the poster stage, the band, note highways and the vocal line.
const INK='#17100e',BONE='#fff1dc',RED='#e8391f',DEEP='#a81f12',SUN='#ffd21f';
const DISP='"Bowlby One",Impact,sans-serif',BODY='Barlow,system-ui,sans-serif';
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
function fit(cv){const w=cv.clientWidth,h=cv.clientHeight,r=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(w*r)||cv.height!==Math.round(h*r)){cv.width=Math.round(w*r);cv.height=Math.round(h*r)}const g=cv.getContext('2d');g.setTransform(r,0,0,r,0,0);return[g,w,h]}
const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const box=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const poly=(g,p,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
const limb=(g,p,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
const text=(g,s,x,y,size,c,al='center',f=DISP,mw)=>{g.font=size+'px '+f;g.textAlign=al;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y,mw)};
function starPath(g,x,y,r,c){g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,k=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}g.closePath();g.fill()}

const LOOK={
  vocals:{skin:'#8a5232',shirt:'#86e08f',pants:'#2b1a16'},guitar:{skin:'#f1c19a',shirt:'#ff86b3',pants:'#22304a'},
  bass:{skin:'#c98d5e',shirt:'#4dbdff',pants:'#2b1a16'},drums:{skin:'#e3ab7d',shirt:'#ffd21f',pants:'#22304a'}};
function head(g,k,y,hit){
  const L=LOOK[k];
  if(k==='vocals'){dot(g,0,y-10,40,INK);dot(g,-26,y+6,20,INK);dot(g,26,y+6,20,INK)}
  if(k==='guitar'){g.fillStyle='#7a2c12';g.beginPath();g.moveTo(-26,y-14);g.quadraticCurveTo(-46,y+36,-34,y+62);g.lineTo(34,y+62);g.quadraticCurveTo(46,y+36,26,y-14);g.fill()}
  box(g,-9,y+16,18,22,6,L.skin);dot(g,0,y,26,L.skin);
  g.save();g.beginPath();g.arc(0,y,26,0,7);g.clip();dot(g,20,y+8,24,'rgba(60,10,0,.16)');g.restore();
  if(k==='vocals'){starPath(g,-11,y-1,11,SUN);starPath(g,11,y-1,11,SUN)}
  else{dot(g,-9,y,3.4,INK);dot(g,9,y,3.4,INK)}
  g.fillStyle='#7a1712';g.beginPath();if(hit>.1)g.ellipse(0,y+13,6,3+6*hit,0,0,7);else g.roundRect(-7,y+11,14,4,2);g.fill();
  if(k==='guitar'){g.fillStyle='#7a2c12';g.beginPath();g.moveTo(-28,y+2);g.quadraticCurveTo(-28,y-32,2,y-32);g.quadraticCurveTo(30,y-30,28,y+2);g.quadraticCurveTo(14,y-16,-28,y+2);g.fill()}
  if(k==='bass'){box(g,-28,y-34,56,26,[22,22,0,0],DEEP);box(g,-31,y-14,62,11,5,BONE);limb(g,[-12,y+21,0,y+27,12,y+21],7,INK)}
  if(k==='drums'){box(g,-27,y-30,54,24,[22,22,0,0],INK);box(g,-44,y-12,44,8,4,INK)}
}
function axe(g,c,bass){ // body at origin, neck to upper right
  g.save();g.rotate(-.42);
  box(g,20,-5,bass?128:104,10,3,'#5b2d17');box(g,bass?142:120,-9,26,18,4,INK);
  dot(g,-14,3,30,INK);dot(g,18,1,23,INK);dot(g,-14,1,26,c);dot(g,18,-1,19,c);box(g,-16,-14,34,30,2,BONE);
  for(let i=0;i<3;i++)box(g,-10+i*9,-9,4,18,1,INK);
  for(const y of[-3,0,3])limb(g,[-22,y,bass?150:128,y],1,'#fff');g.restore()}
function member(g,k,x,y,s,beat,hit,on){
  const L=LOOK[k],sw=still?0:Math.sin(beat*Math.PI),bob=still?0:Math.abs(Math.sin(beat*Math.PI))*7+hit*8;
  g.save();g.translate(x,y);g.scale(s,s);
  if(k==='drums'){
    g.save();g.translate(0,-62-bob*.6);box(g,-30,-92,60,96,18,L.shirt);head(g,k,-122,hit);
    const a=hit*44;limb(g,[-26,-76,-58,-50-a,-62,-92-a+sw*10],14,L.skin);limb(g,[26,-76,58,-50-(a*.6),64,-88+sw*14],14,L.skin);
    limb(g,[-62,-92-a+sw*10,-38,-116-a],5,'#e9c98f');limb(g,[64,-88+sw*14,40,-116+sw*14],5,'#e9c98f');g.restore();
    for(const [cx,cy,r] of[[-104,-128,38],[104,-122,38]]){limb(g,[cx,cy,cx*.92,0],5,INK);g.save();g.translate(cx,cy);g.rotate((cx<0?-.18:.18)+hit*.16*Math.sin(beat*20));g.fillStyle='#c58a12';g.beginPath();g.ellipse(0,3,r,8,0,0,7);g.fill();g.fillStyle=SUN;g.beginPath();g.ellipse(0,0,r,8,0,0,7);g.fill();g.restore()}
    for(const tx of[-38,38]){box(g,tx-30,-112,60,36,8,INK);box(g,tx-27,-108,54,28,4,RED);g.fillStyle=BONE;g.beginPath();g.ellipse(tx,-110,29,8,0,0,7);g.fill()}
    box(g,-108,-66,54,34,6,BONE);box(g,54,-70,56,64,6,INK);box(g,58,-64,48,52,4,RED);limb(g,[-98,-32,-106,0],5,INK);limb(g,[-64,-32,-58,0],5,INK);
    const r=52+hit*4;dot(g,0,-52,r+7,INK);dot(g,0,-52,r,BONE);starPath(g,0,-52,34,on?L.shirt:'#c9b69c');g.restore();return}
  g.fillStyle='rgba(23,16,14,.35)';g.beginPath();g.ellipse(0,2,58,10,0,0,7);g.fill();
  limb(g,[-12,-86-bob,-20,-44,-24,-6],23,L.pants);limb(g,[12,-86-bob,24,-44,26+hit*8,-6],23,L.pants);
  box(g,-46,-12,34,14,[8,8,3,3],BONE);box(g,16+hit*8,-12,34,14,[8,8,3,3],BONE);
  g.translate(sw*4,-bob);g.rotate(sw*.035);
  g.fillStyle=L.shirt;g.beginPath();g.moveTo(-34,-156);g.quadraticCurveTo(0,-166,34,-156);g.lineTo(27,-76);g.lineTo(-27,-76);g.closePath();g.fill();
  g.fillStyle='rgba(60,10,0,.16)';g.beginPath();g.moveTo(12,-161);g.lineTo(34,-156);g.lineTo(27,-76);g.lineTo(8,-76);g.closePath();g.fill();
  head(g,k,-188,hit);
  if(k==='vocals'){limb(g,[32,-148,64,-176-hit*30,58,-222-hit*26],15,L.skin);limb(g,[-32,-148,-46,-122,-14,-152],15,L.skin);limb(g,[-6,-158,-14,-140],8,INK);dot(g,-4,-164,10,'#5a4a44');limb(g,[-46,-2,-46,-116],5,INK);box(g,-66,-6,40,7,3,INK)}
  else{limb(g,[-28,-154,14,-92],7,INK);g.save();g.translate(-4,-98);axe(g,k==='bass'?BONE:RED,k==='bass');g.restore();
    limb(g,[32,-148,66,-118,k==='bass'?84:70,-138],15,L.skin);limb(g,[-32,-148,-54,-112,-14,-96+hit*20-6],15,L.skin)}
  g.restore();
}
// x0..x1 is the part of the screen the band stands in
function stage(g,W,H,floor,x0,x1,beat,S,top=0){
  g.fillStyle=RED;g.fillRect(0,0,W,H);
  const cx=(x0+x1)/2,cy=floor*.72,R=Math.hypot(W,H),rot=still?0:beat*.02;
  g.fillStyle='#d42e17';g.beginPath();for(let i=0;i<16;i++){const a=rot+i*Math.PI/8;g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);g.lineTo(cx+Math.cos(a+.196)*R,cy+Math.sin(a+.196)*R)}g.fill();
  const s=Math.min(top?(floor-top)/262:floor/330,(x1-x0)/800),sp=(x1-x0)*.245;
  dot(g,cx,top?floor-150*s:cy-20*s,205*s,S.power?BONE:SUN);
  // amps
  for(const d of[-1,1])for(let i=0;i<2;i++){const ax=cx+d*sp*(.72+i*.86),aw=118*s,ah=(150-i*34)*s;box(g,ax-aw/2,floor-ah-20*s,aw,ah+20*s,6*s,INK);dot(g,ax,floor-ah*.45,40*s,'#3a2823');dot(g,ax,floor-ah*.45,15*s,DEEP);box(g,ax-aw*.4,floor-ah-10*s,aw*.8,9*s,2,BONE)}
  g.fillStyle=DEEP;g.fillRect(0,floor-14*s,W,H);g.fillStyle='#7d150b';g.fillRect(0,floor+34*s,W,H);
  box(g,cx-150*s,floor-42*s,300*s,34*s,4,'#7d150b');
  const h=k=>S.hit(k),on=k=>S.on(k);
  member(g,'drums',cx,floor-40*s,s*.98,beat,h('drums'),on('drums'));
  member(g,'guitar',cx-sp*1.45,floor+14*s,s*1.1,beat,h('guitar'),on('guitar'));
  member(g,'bass',cx+sp*1.3,floor+14*s,s*1.1,beat+.5,h('bass'),on('bass'));
  member(g,'vocals',cx-sp*.62,floor+26*s,s*1.16,beat,h('vocals'),on('vocals'));
  return{s,x:{drums:cx+sp*.12,guitar:cx-sp*1.45,bass:cx+sp*1.3,vocals:cx-sp*.62}};
}
function crowd(g,W,y,s,beat,mood,cheer){
  const n=Math.ceil(W/(46*s))+1;
  for(let i=0;i<n;i++){const r=(i*7919)%13/13,x=i*46*s,j=still?0:Math.abs(Math.sin((beat+r*.35)*Math.PI))*(5+mood*15+cheer*14)*s,yy=y-j+r*10*s;
    if(r<mood*.95||r<cheer){limb(g,[x-16*s,yy+14*s,x-20*s,yy-34*s],9*s,INK);limb(g,[x+16*s,yy+14*s,x+22*s,yy-32*s],9*s,INK)}
    dot(g,x,yy,17*s,INK);box(g,x-25*s,yy+13*s,50*s,130*s,16*s,INK)}
}
// Perspective highway. notes need t, lane, d and optional q (0 miss, 1 good, 2 perfect)
function highway(g,o){
  const{x,w,top,hit,bot,notes,T,lead,c,held=0,phone}=o,Z=2.1,van=(top-hit/(1+Z))/(1-1/(1+Z));
  const at=p=>{const s=1/(1+Math.max(-.32,p)*Z);return[van+(hit-van)*s,s]},lx=(l,s)=>x+(l/4-.5)*w*s;
  const [yt,st]=at(1),pb=((hit-van)/(bot-van)-1)/Z,[yb,sb]=at(Math.max(-.31,pb));
  poly(g,[lx(0,st)-4,yt,lx(4,st)+4,yt,lx(4,sb)+9,yb,lx(0,sb)-9,yb],c);
  poly(g,[lx(0,st),yt,lx(4,st),yt,lx(4,sb),yb,lx(0,sb),yb],INK);
  for(let i=0;i<4;i++)if(held>>i&1)poly(g,[lx(i,st),yt,lx(i+1,st),yt,lx(i+1,sb),yb,lx(i,sb),yb],LANEC[i]+'33');
  g.strokeStyle='rgba(255,241,220,.2)';g.lineWidth=1.5;g.beginPath();
  for(let b=Math.ceil(T/o.q);b*o.q<T+lead;b++){const [y,s]=at((b*o.q-T)/lead);g.moveTo(lx(0,s),y);g.lineTo(lx(4,s),y)}
  for(let i=1;i<4;i++){g.moveTo(lx(i,st),yt);g.lineTo(lx(i,sb),yb)}g.stroke();
  const [,s0]=at(0),R=w/8*.86;
  for(let i=0;i<4;i++){const cx=lx(i+.5,s0),dn=held>>i&1;g.strokeStyle=LANEC[i];g.lineWidth=phone?6:4;g.fillStyle=dn?LANEC[i]:'#3a2823';g.beginPath();g.ellipse(cx,hit,R,R*(phone?.5:.42),0,0,7);g.fill();g.stroke()}
  for(let i=notes.length-1;i>=0;i--){const n=notes[i],p=(n.t-T)/lead,e=(n.t+n.d-T)/lead;if(p>1||e<-.25)continue;
    if(n.q>0&&!(n.d&&n.hold)){const a=(T-(n.at??n.t))/.28;if(a>=0&&a<1&&!still){const cx=lx(n.lane+.5,1);g.globalAlpha=1-a;g.strokeStyle=n.q===2?BONE:LANEC[n.lane];g.lineWidth=5;g.beginPath();g.ellipse(cx,hit-a*18,R*(1+a),R*(1+a)*.5,0,0,7);g.stroke();g.globalAlpha=1}continue}
    const dead=n.q===0,col=dead?'#6b5a52':LANEC[n.lane];
    if(n.d){const a=at(n.hold?0:Math.max(p,-.2)),b=at(Math.min(1,Math.max(0,e)));const m=n.lane+.5;poly(g,[lx(m-.13,a[1]),a[0],lx(m+.13,a[1]),a[0],lx(m+.13,b[1]),b[0],lx(m-.13,b[1]),b[0]],col);if(n.hold)continue}
    if(p<-.2)continue;
    const [y,s]=at(p),cx=lx(n.lane+.5,s),r=R*s*.95;g.globalAlpha=dead?.5:Math.min(1,(1-p)*6);
    g.fillStyle=INK;g.beginPath();g.ellipse(cx,y+r*.2,r*1.08,r*.6,0,0,7);g.fill();g.fillStyle=col;g.beginPath();g.ellipse(cx,y,r,r*.52,0,0,7);g.fill();g.fillStyle=BONE;g.beginPath();g.ellipse(cx,y-r*.1,r*.45,r*.2,0,0,7);g.fill();g.globalAlpha=1}
}
function singLine(g,S,T,x,y,w,h,notes,cur,big){
  box(g,x,y,w,h,12,INK);const pps=w/(big?3:6),nx=x+w*.2,lh=big?h*.27:h*.36,ph=h-lh-14,py=m=>y+10+ph*(1-(m-S.lo)/(S.hi-S.lo)),nh=Math.max(9,Math.min(24,ph*.12));
  g.save();g.beginPath();g.roundRect(x,y,w,h,12);g.clip();
  notes.forEach(n=>{const a=nx+(n.t-T)*pps,b=a+n.d*pps;if(b<x||a>x+w)return;const live=T>=n.t&&T<=n.t+n.d;box(g,a,py(n.m)-nh/2,Math.max(nh,b-a),nh,nh/2,n.q===0?'#6b5a52':n.q>0?'#86e08f':live?BONE:'#4f9a58')});
  g.fillStyle=BONE;g.fillRect(nx-1.5,y+6,3,ph+6);
  if(cur!=null)dot(g,nx,Math.max(y+10,Math.min(y+10+ph,py(cur))),nh*.95,SUN);
  let li=S.lines.findIndex(l=>{const e=l[l.length-1];return T<e.t+e.d+.25});if(li>=0){
    const l=S.lines[li];let sz=big?Math.min(30,w/15):Math.min(34,lh*.72);const font=z=>{g.font=z+'px '+DISP};font(sz);
    const join=l.map((n,i)=>n.syl+(i<l.length-1&&wordEnd(S,n)?' ':'')),tot=()=>join.reduce((a,j)=>a+g.measureText(j).width,0);
    if(tot()>w-28){sz*=(w-28)/tot();font(sz)}let tx=x+w/2-tot()/2;g.textAlign='left';g.textBaseline='middle';
    l.forEach((n,i)=>{g.fillStyle=T>=n.t?(T<n.t+n.d?SUN:'#86e08f'):BONE;g.fillText(join[i],tx,y+h-lh/2-3);tx+=g.measureText(join[i]).width})}
  g.restore();
}
// Syllables that run into the next one, so lyrics read as whole words.
const PAIR=new Set("Dash+ing o+pen laugh+ing bob+tails mak+ing spir+its sleigh+ing to+night Jin+gle jin+gle hol+ly sea+son jol+ly ap+par par+el an+cient Yule+tide car+ol blaz+ing be+fore chor+us Fol+low mer+ry meas+ure treas+ure march+ing num+ber slid+ing kitch+en un+til sleep+ing Liv+ing leg+ends loud+er thun+der a+gain Gui+tar loud+est".split(' '));
function wordEnd(S,n){const v=S.parts.vocals,i=v.indexOf(n);return !(v[i+1]&&PAIR.has(n.syl+'+'+v[i+1].syl))}
