let sayT=null;
function say(t,ms){const m=document.getElementById('msg');clearTimeout(sayT);m.textContent=t;m.hidden=!t;if(t&&ms!==0)sayT=setTimeout(()=>m.hidden=true,ms||7000)}
const newCode=()=>Array.from({length:4},()=>'BCDFGHJKLMNPRSTVWXZ'[Math.floor(Math.random()*19)]).join('');
const remember=o=>{try{sessionStorage.setItem('lrl',JSON.stringify(o))}catch(e){}};
function songButtons(box_,on,pick){
  if(!box_.childElementCount)SONGS.forEach(s=>{const b=document.createElement('button'),m=document.createElement('small');b.append(s.title,m);m.textContent=s.by;box_.append(b)});
  [...box_.children].forEach((b,i)=>{b.className=i===on?'on':'';b.onclick=()=>pick(i)});
}
{
  const $=id=>document.getElementById(id);let saved=null;try{saved=JSON.parse(sessionStorage.getItem('lrl')||'null')}catch(e){}
  let gone=false;const go=f=>{if(!gone){gone=true;f()}};
  const fromHash=()=>{const m=/^#join-([a-z]{4})$/i.exec(location.hash);if(m)go(()=>Phone.open(m[1],saved))};
  $('bHost').onclick=()=>go(()=>Host.open(saved&&saved.mode==='host'?saved.code:newCode()));
  $('fJoin').onsubmit=e=>{e.preventDefault();const c=$('code').value.trim();if(!/^[a-z]{4}$/i.test(c)){say('The band code is the four letters on the big screen.');return}go(()=>Phone.open(c,saved))};
  addEventListener('hashchange',fromHash);fromHash();
  if(!gone&&saved&&saved.mode==='phone')go(()=>Phone.open(saved.code,saved));
  const idle=()=>{if(gone)return;const c=$('c'),[g,W,H]=fit(c);stage(g,W,H,H*.56,W>900?W*.3:0,W,performance.now()/620,{hit:()=>0,on:()=>true,power:false});requestAnimationFrame(idle)};
  if(!gone)idle();
}
