// Songs and note charts. Traditional songs are public domain; the title track is original.
// Melody tokens: "midi beats syllable", 0 = rest, "/" on its own ends a lyric line.
// Everything here is deterministic, so the big screen and the phones build identical charts.
const ROLES={
  drums:{name:'Drums',c:'#ffd21f',tip:'Hit four pads',lanes:['Kick','Snare','Hat','Crash']},
  guitar:{name:'Guitar',c:'#ff86b3',tip:'Tap and hold the strings',lanes:['1','2','3','4']},
  bass:{name:'Bass',c:'#4dbdff',tip:'Keep the low end moving',lanes:['E','A','D','G']},
  vocals:{name:'Vocals',c:'#86e08f',tip:'Sing, or slide a finger'}
};
const LANEC=['#ffd21f','#ff86b3','#4dbdff','#86e08f'];
const JB_V=`67 1 Dash,76 1 ing,74 1 through,72 1 the,67 3 snow,67 .5 in,67 .5 a,/,67 1 one,76 1 horse,74 1 o,72 1 pen,69 4 sleigh,/,69 1 o'er,77 1 the,76 1 fields,74 1 we,71 4 go,/,79 1 laugh,79 1 ing,77 1 all,74 1 the,76 4 way,/,
67 1 Bells,76 1 on,74 1 bob,72 1 tails,67 4 ring,/,67 1 mak,76 1 ing,74 1 spir,72 1 its,69 3 bright,69 1 what,/,69 1 fun,77 1 it,76 1 is,74 1 to,79 1 ride,79 1 and,79 1 sing,79 1 a,/,81 1 sleigh,79 1 ing,77 1 song,74 1 to,72 2 night,0 2,/`;
const JB_C=`76 1 Jin,76 1 gle,76 2 bells,76 1 jin,76 1 gle,76 2 bells,/,76 1 jin,79 1 gle,72 1.5 all,74 .5 the,76 4 way,/,77 1 Oh,77 1 what,77 1.5 fun,77 .5 it,77 1 is,76 1 to,76 1 ride,76 .5 in,76 .5 a,/,76 1 one,74 1 horse,74 1 o,76 1 pen,74 2 sleigh,79 2 hey!,/,
76 1 Jin,76 1 gle,76 2 bells,76 1 jin,76 1 gle,76 2 bells,/,76 1 jin,79 1 gle,72 1.5 all,74 .5 the,76 4 way,/,77 1 Oh,77 1 what,77 1.5 fun,77 .5 it,77 1 is,76 1 to,76 1 ride,76 .5 in,76 .5 a,/,79 1 one,79 1 horse,77 1 o,74 1 pen,72 4 sleigh,/`;
const dth=w=>{const p=w.split('|').map(x=>x.trim().split(' '));const A=(l,hi)=>`79 1.5 ${l[0]},77 .5 ${l[1]},76 1 ${l[2]},74 1 ${l[3]},72 1 ${l[4]},74 1 ${l[5]},76 1 ${l[6]},72 1 ${l[7]},/,`+(hi?'81 .5 fa,81 .5 la,81 .5 la,81 .5 la,79 1.5 la,77 .5 la,76 1 la,74 1 la,72 2 la,/':'74 .5 fa,76 .5 la,77 .5 la,74 .5 la,76 1.5 la,74 .5 la,72 1 la,71 1 la,72 2 la,/');
  const l=p[2];return[A(p[0]),A(p[1]),`74 1.5 ${l[0]},76 .5 ${l[1]},77 1 ${l[2]},74 1 ${l[3]},76 1.5 ${l[4]},77 .5 ${l[5]},79 1 ${l[6]},74 1 ${l[7]},/,76 .5 fa,78 .5 la,79 1 la,81 .5 la,83 .5 la,84 1 la,83 1 la,81 1 la,79 2 la,/`,A(p[3],1)].join(',')};
const snt=w=>{const l=w.split(' ');const n=[[0,1],[72,1],[76,1],[77,1],[79,4],'/',[0,1],[72,1],[76,1],[77,1],[79,4],'/',[0,1],[72,1],[76,1],[77,1],[79,2],[76,2],[72,2],[76,2],[74,4],'/',[0,1],[76,1],[76,1],[74,1],[72,3],[72,1],[76,2],[79,2],[79,1],[77,3],'/',[0,2],[76,1],[77,1],[79,2],[76,2],[72,2],[74,2],[72,4],'/'];let i=0;return n.map(x=>x==='/'?x:x[0]?`${x[0]} ${x[1]} ${l[i++]}`:`0 ${x[1]}`).join(',')};
const CH_JB='C C C C F C D G C C C C F C G C',CH_D='C C G C C C G C G C G G C C F C',CH_S='C C C C C C C G G C C F F C G C';
const LRL_C=`77 1 Liv,76 .5 ing,74 .5 room,72 2 leg,74 3 ends,0 1,/,76 1 loud,74 .5 er,72 .5 than,72 2 thun,76 3 der,0 1,/,77 1 One,76 .5 more,74 .5 song,72 1 be,74 1 fore,79 3 bed,0 1,/,76 1 play,74 .5 it,72 .5 a,71 1 gain,72 .5 and,71 .5 a,69 4 gain,/`;
const SONGS=[
 {title:'Living Room Legends',by:'Original',bpm:132,minor:1,riff:[0,0,12,0,10,7,0,7],secs:[
  ['intro','Am F C G'],
  ['verse','Am F C G Am F C G',`69 .5 Sock,69 .5 feet,72 .5 slid,72 .5 ing,74 .5 on,72 .5 the,71 .5 kitch,69 .5 en,69 3 floor,0 1,/,72 .5 turn,72 .5 it,76 .5 up,76 .5 un,74 .5 til,72 .5 we,71 .5 shake,72 .5 the,71 3 door,0 1,/,69 .5 No,69 .5 one's,72 .5 sleep,72 .5 ing,74 .5 and,72 .5 we,71 .5 don't,69 .5 care,72 3 why,0 1,/,76 .5 hands,76 1 up,74 .5 light,74 1 up,72 .5 touch,72 .5 the,74 3 sky,0 1,/`],
  ['chorus','F G C Am F G Am Am',LRL_C],['solo','Am F C G'],
  ['verse','Am F C G Am F C G',`69 .5 Drums,69 .5 so,72 .5 loud,72 .5 that,74 .5 the,72 .5 lamp,71 1 fell,69 3 down,0 1,/,72 1 bass,72 .5 so,76 .5 low,76 .5 it,74 .5 can,72 .5 wake,72 .5 the,71 3 town,0 1,/,69 .5 Gui,69 .5 tar,72 .5 screams,72 .5 and,74 .5 the,72 .5 dog,71 1 sings,72 3 too,0 1,/,76 .5 save,76 1 the,74 .5 loud,74 1 est,72 .5 note,72 .5 for,74 3 you,0 1,/`],
  ['chorus','F G C Am F G Am Am',LRL_C],['end','Am']]},
 {title:'Jingle Bells',by:'Traditional, played loud',bpm:164,riff:[0,0,7,0,9,0,7,0],secs:[['intro','C C G C'],['verse','C C C F F G G C C C C F F G G C',JB_V],['chorus',CH_JB,JB_C],['solo','C F G C'],['chorus',CH_JB,JB_C],['end','C']]},
 {title:'Deck the Halls',by:'Traditional, played loud',bpm:138,riff:[0,7,12,7,9,7,5,7],secs:[['intro','C F G C'],['verse',CH_D,dth("Deck the halls with boughs of hol ly|'tis the sea son to be jol ly|Don we now our gay ap par el|troll the an cient Yule tide car ol")],['solo','C F G C'],['chorus',CH_D,dth('See the blaz ing Yule be fore us|strike the harp and join the chor us|Fol low me in mer ry meas ure|while I tell of Yule tide treas ure')],['end','C']]},
 {title:'When the Saints',by:'Traditional, played loud',bpm:176,riff:[0,0,4,0,7,0,9,7],secs:[['intro','C F G C'],['verse',CH_S,snt("Oh when the saints go march ing in oh when the saints go march ing in Lord I want to be in that num ber when the saints go march ing in")],['solo','C C F F C G C C'],['chorus',CH_S,snt("Oh when the band turns up the sound oh when the band turns up the sound Lord I want to be in that num ber when the band turns up the sound")],['end','C']]}
];
const ROOT={C:48,D:50,E:40,F:41,G:43,A:45};
const DRUM={intro:[[0,4],[2,6],[0,2,4,6]],verse:[[0,4,5],[2,6],[0,1,2,3,4,5,6,7]],chorus:[[0,3,4,7],[2,6],[0,2,4,6]],solo:[[0,3,4],[2,6],[0,1,2,3,4,5,6,7]]};
const GTR={verse:[[0,1.5],[3,.5],[4,1.5],[7,.5]],chorus:[[0,1],[2,.5],[3,1],[5,.5],[6,1]]};
const LEAD=[[0,1,2,3,4,3,2,3],[4,-1,5,4,3,2,3,-1],[2,3,4,5,6,5,4,5],[7,-1,6,5,4,3,2,0]];
const BASS={intro:[0,0,0,0,0,0,7,7],verse:[0,-1,0,0,0,-1,7,0],chorus:[0,0,7,0,12,0,7,7],solo:[0,0,0,7,0,0,12,7]};
function buildSong(S){
  if(S.parts)return S;
  const P={drums:[],guitar:[],bass:[],vocals:[]},pads=[],lines=[];let bar=1;            // one bar of count-in
  const D=(b,l)=>P.drums.push({b,lane:l,len:0});
  for(const [k,chs,mel] of S.secs){
    const ch=chs.split(' '),b0=bar*4;
    ch.forEach((c,i)=>{
      const b=(bar+i)*4,maj=!c.endsWith('m'),r=ROOT[c[0]],rank=[40,41,43,45,48,50].indexOf(r),low={F:1,D:1,G:2}[c[0]]||0;
      pads.push({b,len:k==='end'?5:4,m:[r+12,r+12+(maj?4:3),r+19]});
      if(k==='end'){D(b,0);D(b,3);P.guitar.push({b,len:4,m:[r,r+7,r+12],lane:0});P.bass.push({b,len:4,m:r-12,lane:0});return}
      const fill=i===ch.length-1||i%8===7,dp=DRUM[k];
      for(let l=0;l<3;l++)for(const s of dp[l]){if(fill&&s>=4)continue;if(i===0&&s===0&&l===2){D(b,3);continue}D(b+s/2,l)}
      if(fill)[1,3,1,3].forEach((l,j)=>D(b+2+j/2,l));
      if(k==='intro')S.riff.forEach((n,s)=>P.guitar.push({b:b+s/2,len:.45,m:[r+12+n],lane:n===0?0:n<8?1+(s>>1)%2:3}));
      else if(k==='solo'){const sc=S.minor?[0,3,5,7,10,12,15,17]:[0,2,4,7,9,12,14,16],R=S.minor?69:72;LEAD[i%4].forEach((n,s)=>n>=0&&P.guitar.push({b:b+s/2,len:LEAD[i%4][s+1]===-1?.95:.45,m:[R+sc[n]],lane:n>>1}))}
      else GTR[k].forEach(([s,len],j)=>P.guitar.push({b:b+s/2,len:len*.95,m:[r,r+7,r+12],lane:(rank+[0,1,0,2,1][j])%4}));
      BASS[k].forEach((n,s)=>n>=0&&P.bass.push({b:b+s/2,len:.45,m:r-12+n,lane:n===0?low:n===7?low+1:3}));
    });
    if(mel){let b=b0,ln=null;for(const tk of mel.split(',')){const x=tk.trim();if(x==='/'){ln=null;continue}const [m,d,...y]=x.split(' ');if(+m){if(!ln)lines.push(ln=[]);const n={b,len:+d,m:+m,syl:y.join(' ')};ln.push(n);P.vocals.push(n)}b+=+d}}
    bar+=ch.length;
  }
  const q=60/S.bpm;S.q=q;
  for(const k in P){P[k].sort((a,b)=>a.b-b.b||a.lane-b.lane);for(const n of P[k]){n.t=n.b*q;n.d=n.len*q}}
  for(const p of pads){p.t=p.b*q;p.d=p.len*q}
  S.parts=P;S.pads=pads;S.lines=lines;S.dur=(bar+.6)*4*q;
  const ms=P.vocals.map(n=>n.m);S.lo=Math.min(...ms)-2;S.hi=Math.max(...ms)+2;
  return S;
}
// Difficulty keeps the strongest beats first and enforces a minimum gap between taps.
function chart(si,role,diff){
  const S=buildSong(SONGS[si]);
  if(role==='vocals')return S.parts.vocals.map(n=>({t:n.t,d:n.d*.95,m:n.m,got:0}));
  const gap=[.62,.33,role==='drums'?.2:.165][diff],str=n=>{const s=Math.round(n.b*2)%8;if(role==='drums'&&diff<2){const odd=Math.round(n.b*2)>>3&1,L=n.lane;if(diff===0)return odd?(L===1?4:L===3?3:0):s===0?(L===3?5:L===0?4:1):s===4?(L===2||L===3?4:1):0;return s%2?0:s===4&&odd&&L===2?5:L===3?5:4-L*.1}return s===0?4:s===4?3:s%2===0?2:1};
  const kept=[];
  for(const n of [...S.parts[role]].map((n,i)=>({n,i})).sort((a,b)=>str(b.n)-str(a.n)||a.n.lane-b.n.lane||a.i-b.i)){
    if(kept.every(k=>{const d=Math.abs(k.n.t-n.n.t);return d>=gap-.01||(d<.01&&diff===2&&k.n.lane!==n.n.lane&&kept.filter(z=>Math.abs(z.n.t-n.n.t)<.01).length<2)}))kept.push(n);
  }
  kept.sort((a,b)=>a.n.t-b.n.t||a.n.lane-b.n.lane);
  const out=kept.map(({n})=>({t:n.t,lane:n.lane,d:role==='guitar'&&n.len>=1.4?n.d:0}));
  for(let i=0;i<out.length;i++)if(out[i].d){const nx=out.slice(i+1).find(z=>z.t>out[i].t);if(nx)out[i].d=Math.min(out[i].d,nx.t-out[i].t-.15);if(out[i].d<.35)out[i].d=0}
  return out;
}
