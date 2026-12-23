// Everyone publishes one small "current state" object; nothing depends on every message arriving.
// On claude.ai this uses the page's live room. Anywhere else it uses PeerJS (phone-to-screen WebRTC).
const IN_CLAUDE=!!(window.claude&&window.claude.use)||(window.self!==window.top&&/claude/.test(location.hostname));
const PAGE_URL='https://claude.ai/artifact/NiDSgKXSV5sCfNwbrnT3Wp'; // used for the QR code when running on claude.ai
const baseUrl=()=>IN_CLAUDE?PAGE_URL:location.href.split('#')[0];
const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('Could not load '+src));document.head.append(s)});
async function openNet(role,code,onList,onLost){
  const me={app:'lrl',role,code};
  if(IN_CLAUDE){
    const room=await window.claude.use('room');
    if(!room)throw new Error('Live play is not available here. Open the link in a browser, signed in to Claude.');
    let id=null;
    const feed=ps=>{const m=ps.find(p=>p.sameTab);if(m)id=m.peer;onList(ps.filter(p=>!p.sameTab&&p.presence.app==='lrl'&&p.presence.code===code).map(p=>({id:p.peer,s:p.presence})))};
    room.onPeers(c=>feed(c.peers),e=>onLost('The live connection closed ('+e.code+').'));
    room.presence(me).catch(()=>{});
    return{id:()=>id,set:p=>room.presence(p).catch(()=>{})};
  }
  if(!window.Peer)await script('https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js');
  const opts=window.LRL_PEER||{},hid='living-room-legends-'+code.toLowerCase();
  let timer=null;
  if(role==='host'){
    const conns=new Map(),emit=()=>onList([...conns].map(([id,c])=>({id,s:c.s})));
    const peer=await new Promise((ok,no)=>{const p=new Peer(hid,opts);p.on('open',()=>ok(p));p.on('error',no)});
    const push=()=>{timer=null;for(const c of conns.values())if(c.c.open)c.c.send(me)};
    peer.on('connection',c=>{const r={c,s:{}};c.on('open',()=>{conns.set(c.peer,r);c.send(me)});c.on('data',d=>{if(d&&typeof d==='object'&&d.role==='player'){r.s=d;emit()}});const bye=()=>{if(conns.get(c.peer)===r){conns.delete(c.peer);emit()}};c.on('close',bye);c.on('error',bye);c.on('iceStateChanged',s=>{if(s==='failed'||s==='closed')bye()})});
    peer.on('disconnected',()=>setTimeout(()=>{if(!peer.destroyed)peer.reconnect()},1500));
    return{id:()=>hid,set:p=>{Object.assign(me,p);timer=timer||setTimeout(push,25)}};
  }
  const peer=await new Promise((ok,no)=>{const p=new Peer(opts);p.on('open',()=>ok(p));p.on('error',no)});
  let conn=null,retry=null;
  const push=()=>{timer=null;if(conn&&conn.open)conn.send(me)};
  const again=()=>{if(retry)return;onList([]);retry=setTimeout(()=>{retry=null;if(peer.disconnected&&!peer.destroyed)peer.reconnect();dial()},1500)};
  const dial=()=>{const c=conn=peer.connect(hid,{serialization:'json',reliable:true});c.on('open',push);c.on('data',d=>{if(c===conn&&d&&d.role==='host')onList([{id:hid,s:d}])});c.on('close',()=>c===conn&&again());c.on('error',()=>c===conn&&again())};
  peer.on('error',e=>{if(e.type==='peer-unavailable')onLost('No band with that code is open yet. Still looking.');again()});
  peer.on('disconnected',()=>setTimeout(()=>{if(peer.disconnected&&!peer.destroyed)peer.reconnect()},1500));
  dial();
  return{id:()=>peer.id,set:p=>{Object.assign(me,p);timer=timer||setTimeout(push,25)}};
}
