'use strict';
const $ = id => document.getElementById(id);
let me = null, currentRoom = null, events = null;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(t){ const el=$('toast'); el.textContent=t; el.hidden=false; setTimeout(()=>el.hidden=true,3000); }
async function api(path, opts={}){
  const r = await fetch(path,{headers:{'Content-Type':'application/json'},...opts});
  const d = await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(d.error||('Error '+r.status));
  return d;
}
const post = (path,body)=>api(path,{method:'POST',body:JSON.stringify(body||{})});

function renderMe(){
  $('me').innerHTML = me ? `${esc(me.name)}<br><span class="gold-id">ID ${esc(me.displayId)}</span> • 🪙 ${me.coins.toLocaleString()}` : '';
  $('auth').hidden = !!me; $('app').hidden = !me;
  if(me && me.role==='owner'){ $('owner').hidden=false; loadOwner(); }
}
async function loadOwner(){
  try{ const s=await api('/api/owner/stats');
    $('owner-stats').innerHTML=`Users: <b>${s.users}</b> • Rooms: <b>${s.rooms}</b> • Gifts sent: <b>${s.gifts}</b> (${s.giftCoins.toLocaleString()} coins)`;
  }catch(e){ $('owner-stats').textContent=e.message; }
}
async function refreshMe(){ me=(await api('/api/me')).user; renderMe(); }

$('btn-guest').onclick=async()=>{ try{ me=(await post('/api/auth/guest',{name:$('name').value})).user; renderMe(); loadRooms(); }catch(e){toast(e.message)} };
$('btn-register').onclick=async()=>{ try{ me=(await post('/api/auth/register',{name:$('name').value,email:$('email').value,password:$('password').value})).user; renderMe(); loadRooms(); }catch(e){toast(e.message)} };
$('btn-login').onclick=async()=>{ try{ me=(await post('/api/auth/login',{email:$('email').value,password:$('password').value})).user; renderMe(); loadRooms(); }catch(e){toast(e.message)} };

async function loadRooms(){
  const {rooms}=await api('/api/rooms');
  $('rooms').innerHTML = rooms.length ? rooms.map((r,i)=>`
    <div class="room-card"><h3>${i===0?'<span class="badge">TOP 1</span> ':''}${esc(r.name)}</h3>
    <div class="hint">${esc(r.type)} • ${esc(r.country)} • host ${esc(r.ownerName)}</div>
    <div class="hint">👥 ${r.members.length} • 🎁 ${r.giftTotal.toLocaleString()} coins</div>
    <button class="gold" onclick="joinRoom('${r.id}')">Join</button></div>`).join('')
    : '<p class="hint">No rooms yet — create the first one. Rooms start empty; only real members appear.</p>';
}
$('btn-create').onclick=async()=>{ try{
  const {room}=await post('/api/rooms',{name:$('room-name').value,type:$('room-type').value,country:$('room-country').value});
  await loadRooms(); joinRoom(room.id);
}catch(e){toast(e.message)} };

window.joinRoom=async(id)=>{
  try{
    const {room}=await post(`/api/rooms/${id}/join`);
    currentRoom=room; $('room').hidden=false; $('chat').innerHTML='';
    renderRoom(room);
    const {messages}=await api(`/api/rooms/${id}/messages`);
    messages.forEach(addChat);
    if(events) events.close();
    events=new EventSource(`/api/rooms/${id}/events`);
    events.addEventListener('room',e=>{ currentRoom=JSON.parse(e.data); renderRoom(currentRoom); });
    events.addEventListener('chat',e=>addChat(JSON.parse(e.data)));
    events.addEventListener('gift',e=>{ const g=JSON.parse(e.data);
      const b=$('gift-banner'); b.hidden=false;
      b.textContent=`${g.emoji} ${g.fromName} sent ${g.gift} ×${g.qty} to ${g.toName}!`;
      setTimeout(()=>b.hidden=true,4000); });
    $('room').scrollIntoView({behavior:'smooth'});
  }catch(e){toast(e.message)}
};
function renderRoom(r){
  $('room-title').textContent=r.name;
  $('room-meta').textContent=`${r.type} room • ${r.country} • host ${r.ownerName} • 🎁 ${r.giftTotal.toLocaleString()} coins`;
  $('members').innerHTML=r.members.map(m=>`<span class="member">${m.role==='owner'?'👑 ':''}${esc(m.name)} <span class="gold-id">${esc(m.displayId)}</span></span>`).join('');
  $('seats').innerHTML=r.seats.map(s=>`
    <div class="seat ${s.userId?'taken':''}" onclick="seatTap(${s.n})" title="Seat ${s.n}">
      <div>${s.userId?'🎙️':(s.locked?'🔒':'＋')}</div>
      <div>${s.name?esc(s.name):'Seat '+s.n}</div>
      ${s.userId?`<div class="${s.mic?'mic-on':'mic-off'}">${s.mic?'MIC ON':'MIC OFF'}</div>`:''}
    </div>`).join('');
}
window.seatTap=async(n)=>{
  if(!currentRoom) return;
  const seat=currentRoom.seats.find(s=>s.n===n);
  const action = seat.userId===me.id ? 'mic' : 'take';
  try{ const {room}=await post(`/api/rooms/${currentRoom.id}/seat`,{seat:n,action});
    currentRoom=room; renderRoom(room);
    if(action==='take') toast('You are on mic seat '+n+' (voice streaming: RTC phase)');
  }catch(e){toast(e.message)}
};
$('btn-leave').onclick=async()=>{ if(!currentRoom)return;
  await post(`/api/rooms/${currentRoom.id}/leave`).catch(()=>{});
  if(events)events.close(); currentRoom=null; $('room').hidden=true; loadRooms(); };
function addChat(m){ const d=document.createElement('div');
  d.innerHTML=`<b>${m.role==='owner'?'👑 ':''}${esc(m.name)}</b> <span class="gold-id">${esc(m.displayId)}</span>: ${esc(m.text)}`;
  $('chat').appendChild(d); $('chat').scrollTop=$('chat').scrollHeight; }
$('btn-send').onclick=sendChat;
$('chat-input').addEventListener('keydown',e=>{ if(e.key==='Enter') sendChat(); });
async function sendChat(){ const t=$('chat-input').value.trim(); if(!t||!currentRoom)return;
  $('chat-input').value=''; try{ await post(`/api/rooms/${currentRoom.id}/chat`,{text:t}); }catch(e){toast(e.message)} }

async function loadGifts(){
  const {gifts}=await api('/api/gifts');
  $('gifts').innerHTML=gifts.map(g=>`<button class="gift" onclick="sendGift('${g.id}')">
    <span class="e">${g.emoji}</span>${esc(g.name)}<br>🪙 ${g.price.toLocaleString()}</button>`).join('');
}
window.sendGift=async(giftId)=>{ if(!currentRoom)return toast('Join a room first');
  try{ const d=await post(`/api/rooms/${currentRoom.id}/gift`,{giftId,qty:1});
    me.coins=d.coins; renderMe(); }catch(e){toast(e.message)} };

refreshMe().then(()=>{ if(me) loadRooms(); loadGifts(); });
setInterval(()=>{ if(me && !currentRoom) loadRooms(); }, 15000);
