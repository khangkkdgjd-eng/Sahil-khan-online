'use strict';
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let me=null,cat=null,view='home',homeTab='Party',room=null,events=null,game=null,gameTimer=null,lang=localStorage.getItem('sk_lang')||'en';
const L={en:{home:'Home',games:'Games',wallet:'Wallet',profile:'Profile',create:'Create my room',join:'Join',send:'Send',gift:'Gift',leave:'Leave'},
ur:{home:'ہوم',games:'گیمز',wallet:'والٹ',profile:'پروفائل',create:'میرا روم بنائیں',join:'شامل ہوں',send:'بھیجیں',gift:'تحفہ',leave:'چھوڑیں'},
ar:{home:'الرئيسية',games:'الألعاب',wallet:'المحفظة',profile:'الملف',create:'إنشاء غرفتي',join:'انضم',send:'إرسال',gift:'هدية',leave:'مغادرة'},
hi:{home:'होम',games:'गेम्स',wallet:'वॉलेट',profile:'प्रोफ़ाइल',create:'मेरा रूम बनाएं',join:'जॉइन',send:'भेजें',gift:'गिफ्ट',leave:'छोड़ें'}};
const t=k=>(L[lang]||L.en)[k]||L.en[k];
function toast(x){const e=$('toast');e.textContent=x;e.hidden=false;setTimeout(()=>e.hidden=true,3400);}
async function api(p,o={}){const r=await fetch(p,{headers:{'Content-Type':'application/json',...(o.headers||{})},...o});
 const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Error '+r.status);return d;}
const post=(p,b,h)=>api(p,{method:'POST',body:JSON.stringify(b||{}),headers:h});
const coins=()=>me?(me.coins==='∞'?'∞':Number(me.coins).toLocaleString()):'0';
function badges(u){return `${u.role==='owner'?'<span class="badge">👑 OWNER</span> ':''}${u.vip?`<span class="badge">VIP${u.vip}</span> `:''}${u.svip?`<span class="badge">SVIP${u.svip}</span>`:''}`;}
function nav(){return `<nav class="bottomnav">${[['home','🏠 '+t('home')],['games','🎮 '+t('games')],['wallet','🪙 '+t('wallet')],['profile','👤 '+t('profile')]]
 .map(x=>`<button class="${view===x[0]?'on':''}" onclick="go('${x[0]}')">${x[1]}</button>`).join('')}</nav>`;}
window.go=v=>{view=v;room=null;if(events)events.close();clearInterval(gameTimer);render();};
function header(){return `<div class="hero"><h1>👑 Sahil Khan</h1><p>Voice Club • Live Rooms</p>
 ${me?`<p><b>${esc(me.name)}</b> <span class="gold-id">ID ${esc(me.displayId)}</span> ${badges(me)}<br>🪙 ${coins()} • 💎 ${me.diamonds||0} • Lv${me.level}</p>`:''}</div>`;}
async function render(){const a=$('app');
 if(!me){a.innerHTML=`<div class="wrap">${header()}<section class="card"><h2>Welcome</h2>
  <input id="name" placeholder="Your name"><input id="email" type="email" placeholder="Email (for account)">
  <input id="password" type="password" placeholder="Password (6+ chars)">
  <select id="country">${['Pakistan','India','Bangladesh','Saudi Arabia','UAE','Egypt','Turkey','Indonesia','UK','USA'].map(c=>`<option>${c}</option>`).join('')}</select>
  <div class="row"><button class="gold" onclick="auth('register')">Create account</button>
  <button onclick="auth('login')">Login</button><button onclick="auth('guest')">Continue as Guest</button></div>
  <p class="hint">Facebook / Google / X login: add developer keys in Owner panel (OAuth phase).</p>
  <select onchange="setLang(this.value)">${[['en','English'],['ur','اردو'],['ar','العربية'],['hi','हिन्दी']].map(x=>`<option value="${x[0]}" ${lang===x[0]?'selected':''}>${x[1]}</option>`).join('')}</select>
  </section></div>`;return;}
 if(room)return renderRoom();
 if(view==='games')return renderGames();
 if(view==='wallet')return renderWallet();
 if(view==='profile')return renderProfile();
 return renderHome();}
window.setLang=v=>{lang=v;localStorage.setItem('sk_lang',v);document.dir=(v==='ur'||v==='ar')?'rtl':'ltr';render();};
window.auth=async(kind)=>{try{const b={name:$('name').value,email:$('email').value,password:$('password').value,country:$('country').value};
 me=(await post('/api/auth/'+kind,b)).user;render();}catch(e){toast(e.message)}};
async function renderHome(){const {rooms}=await api('/api/rooms');const s=cat.settings;
 $('app').innerHTML=`<div class="wrap">${header()}
 <div class="banner">🎉 ${esc(s.banner)}</div><p class="center hint">${esc(s.announcement)}</p>
 <div class="tabs">${['Me','Party','Discover'].map(x=>`<button class="${homeTab===x?'on':''}" onclick="homeTab='${x}';render()">${x}</button>`).join('')}</div>
 ${homeTab==='Me'?`<section class="card"><div class="row noflex"><div class="avatar">👑</div>
   <div><h2 style="margin:0">${esc(me.name)}</h2><span class="gold-id">ID ${esc(me.displayId)}</span> ${badges(me)}
   <div class="hint">Welcome to voice chat • 🪙 ${coins()} • 💎 ${me.diamonds||0}</div></div></div>
   <div class="row"><button class="gold" onclick="go('wallet')">Wallet / Recharge</button>
   <button onclick="openVip()">VIP / SVIP Center</button><button onclick="openMall()">🛍️ Mall</button></div></section>`:''}
 <section class="card"><h2>${t('create')}</h2><input id="room-name" placeholder="Room name">
  <div class="row"><select id="room-type">
   <option value="big">Big Room (1–20 seats)</option><option value="chat">Chat Room (10)</option>
   <option value="youtube">YouTube Room (10)</option><option value="couple">Couple Room (2)</option>
   <option value="meeting">Meeting (4)</option><option value="family">Family (10)</option>
   <option value="sweet">Sweet (10)</option><option value="party">Party (15)</option><option value="singing">Singing (10)</option></select>
  <select id="room-seats">${Array.from({length:20},(_,i)=>`<option ${i===19?'selected':''}>${i+1}</option>`).join('')}</select></div>
  <div class="row"><input id="room-country" value="${esc(me.country||'Pakistan')}">
  <button class="gold" onclick="createRoom()">Create Room</button></div></section>
 <h2 class="shine">${homeTab==='Discover'?'Discover Rooms':'🔥 Live Rooms — most gifted on top'}</h2>
 <div class="rooms">${rooms.length?rooms.map((r,i)=>`<div class="room-card">
   ${i<3?`<span class="badge">TOP ${i+1}</span>`:''} <span class="badge">${esc(r.type)}</span>
   <div class="avatar" style="margin:10px 0">🎙️</div><h3 style="margin:4px 0">${esc(r.name)}</h3>
   <div class="hint">🌍 ${esc(r.country)} • host ${esc(r.ownerName)}<br>👥 ${r.members.length} • 🔥 🎁 ${r.giftTotal.toLocaleString()}</div>
   <button class="gold" style="margin-top:8px" onclick="joinRoom('${r.id}')">${t('join')}</button></div>`).join('')
  :'<p class="hint">No rooms yet — create the first one. Only real members appear.</p>'}</div>
 </div>${nav()}`;}
window.createRoom=async()=>{try{const {room:r}=await post('/api/rooms',{name:$('room-name').value,type:$('room-type').value,
 seats:+$('room-seats').value,country:$('room-country').value});joinRoom(r.id);}catch(e){toast(e.message)}};
window.joinRoom=async(id)=>{try{room=(await post(`/api/rooms/${id}/join`)).room;view='room';
 if(events)events.close();events=new EventSource(`/api/rooms/${id}/events`);
 events.addEventListener('room',e=>{room=JSON.parse(e.data);if(view==='room')renderRoom(true);});
 events.addEventListener('chat',e=>addChat(JSON.parse(e.data)));
 events.addEventListener('gift',e=>{const g=JSON.parse(e.data);const b=$('gift-banner');
  if(b){b.hidden=false;b.textContent=`${g.emoji} ${g.fromName} sent ${g.gift} ×${g.qty} to ${g.toName}! 🎉`;
  setTimeout(()=>b.hidden=true,4500);}});
 events.addEventListener('entry',e=>{const d=JSON.parse(e.data);toast(`✨ ${d.name} entered with ${d.item}`);});
 renderRoom();const {messages}=await api(`/api/rooms/${id}/messages`);messages.forEach(addChat);
 }catch(e){toast(e.message)}};
function renderRoom(keepChat){if(!room)return;const old=keepChat&&$('chat')?$('chat').innerHTML:'';
 const theme=cat.themes.find(x=>x.id===room.theme);
 $('app').innerHTML=`<div class="wrap">${header()}
 <section class="card"><div class="row noflex" style="justify-content:space-between">
  <div><h2 style="margin:0">${esc(room.name)}</h2><span class="hint">${esc(room.type)} • 🌍 ${esc(room.country)} •
  host ${esc(room.ownerName)} • 🎁 ${room.giftTotal.toLocaleString()} • theme ${esc(theme?theme.name:'')}</span></div>
  <button onclick="leaveRoom()">${t('leave')}</button></div>
  <div class="hint">👥 ${room.members.map(m=>`${m.role==='owner'?'👑 ':''}${esc(m.name)} <span class="gold-id">${esc(m.displayId)}</span>`).join(' • ')||'—'}</div>
  <div id="gift-banner" class="banner" hidden></div>
  ${room.type==='youtube'?`<div>${room.yt&&room.yt.videoId?`<iframe class="yt" src="https://www.youtube.com/embed/${esc(room.yt.videoId)}?autoplay=${room.yt.playing?1:0}" allow="autoplay; encrypted-media" allowfullscreen></iframe>`:''}
   <div class="row"><input id="yt-input" placeholder="Paste YouTube link or video ID">
   <button class="gold" onclick="ytPlay(true)">▶ Play</button><button onclick="ytPlay(false)">⏹ Stop</button></div></div>`:''}
  <div class="seats">${room.seats.map(s=>`<div class="seat ${s.userId?'taken':''} ${s.userId&&s.mic?'micon':''}" onclick="seatTap(${s.n})">
    <div class="face">${s.userId?'🎙️':(s.locked?'🔒':'＋')}</div><div>${s.name?esc(s.name):'Seat '+s.n}</div>
    ${s.userId?`<div class="${s.mic?'mic-on':'mic-off'}">${s.mic?'● MIC ON':'MIC OFF'}</div>`:''}</div>`).join('')}</div>
  <div class="row"><button class="gold" onclick="openGifts()">🎁 ${t('gift')}</button>
   <button onclick="openStickers()">🐱 Stickers</button><button onclick="openThemes()">🎨 Theme</button>
   <button onclick="go('games')">🎮 Games</button></div>
  <div id="chat" class="chat">${old}</div>
  <div class="row"><input id="chat-input" placeholder="Type a message…" maxlength="500"
    onkeydown="if(event.key==='Enter')sendChat()"><button class="gold" onclick="sendChat()">${t('send')}</button></div>
  <p class="hint">Mic seat state is live for everyone. Real voice streaming needs RTC server (next phase).</p>
 </section></div>${nav()}`;}
window.leaveRoom=async()=>{if(room)await post(`/api/rooms/${room.id}/leave`).catch(()=>{});
 if(events)events.close();room=null;view='home';render();};
window.seatTap=async(n)=>{const s=room.seats.find(x=>x.n===n);
 const action=s.userId===me.id?'mic':'take';
 try{room=(await post(`/api/rooms/${room.id}/seat`,{seat:n,action})).room;renderRoom(true);}catch(e){toast(e.message)}};
function addChat(m){const c=$('chat');if(!c)return;const d=document.createElement('div');
 d.innerHTML=`<b>${m.role==='owner'?'👑 ':''}${esc(m.name)}</b> <span class="gold-id">${esc(m.displayId)}</span>: ${esc(m.text)}`;
 c.appendChild(d);c.scrollTop=c.scrollHeight;}
window.sendChat=async()=>{const v=$('chat-input').value.trim();if(!v)return;$('chat-input').value='';
 try{await post(`/api/rooms/${room.id}/chat`,{text:v});}catch(e){toast(e.message)}};
window.ytPlay=async(play)=>{let v=($('yt-input')||{}).value||(room.yt&&room.yt.videoId)||'';
 const m=String(v).match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{6,})/);const vid=m?m[1]:String(v).trim();
 try{room=(await post(`/api/rooms/${room.id}/youtube`,{videoId:vid,playing:play})).room;renderRoom(true);}catch(e){toast(e.message)}};
function sheet(html){const s=$('sheet');s.innerHTML=html+`<button style="width:100%;margin-top:12px" onclick="closeSheet()">Close</button>`;s.hidden=false;}
window.closeSheet=()=>{$('sheet').hidden=true;};
window.openGifts=()=>{const cats=[...new Set(cat.gifts.map(g=>g.cat))];
 sheet(`<h2>🎁 Gifts — 🪙 ${coins()}</h2>${cats.map(c=>`<h3 class="shine">${c}</h3><div class="grid">
 ${cat.gifts.filter(g=>g.cat===c).map(g=>`<button class="item" onclick="sendGift('${g.id}')"><span class="e">${g.emoji}</span>
 ${esc(g.name)}<br>🪙 ${g.price.toLocaleString()}</button>`).join('')}</div>`).join('')}`);};
window.sendGift=async(gid)=>{try{const d=await post(`/api/rooms/${room.id}/gift`,{giftId:gid,qty:1});
 me=d.user;closeSheet();renderRoom(true);toast('🎁 Gift sent!');}catch(e){toast(e.message)}};
window.openStickers=()=>sheet(`<h2>🐱 Stickers</h2><div class="grid">${cat.stickers.map(s=>
 `<button class="item" onclick="sendSticker('${esc(s)}')"><span class="e">🐱</span>${esc(s)}</button>`).join('')}</div>`);
window.sendSticker=async(s)=>{try{await post(`/api/rooms/${room.id}/sticker`,{sticker:s});closeSheet();}catch(e){toast(e.message)}};
window.openThemes=()=>sheet(`<h2>🎨 Room Themes</h2><div class="grid">${cat.themes.map(th=>
 `<button class="item" onclick="setTheme('${th.id}')"><span class="e">🖼️</span>${esc(th.name)}<br>
 ${th.price?th.price+' '+(th.currency==='diamond'?'💎':'🪙'):'FREE'}</button>`).join('')}</div>`);
window.setTheme=async(id)=>{try{const d=await post(`/api/rooms/${room.id}/theme`,{themeId:id});
 room=d.room;me=d.user;closeSheet();renderRoom(true);}catch(e){toast(e.message)}};
window.openMall=()=>{const cats=[...new Set(cat.mall.map(x=>x.cat))];
 sheet(`<h2>🛍️ Mall — 🪙 ${coins()}</h2>${cats.map(c=>`<h3 class="shine">${c}</h3><div class="grid">
 ${cat.mall.filter(x=>x.cat===c).map(x=>`<button class="item" onclick="buyMall('${x.id}')"><span class="e">${x.emoji}</span>
 ${esc(x.name)}<br>🪙 ${x.price.toLocaleString()}<br>${(me.inventory||[]).includes(x.id)?'Equip':'Buy & wear'}</button>`).join('')}</div>`).join('')}`);};
window.buyMall=async(id)=>{try{const d=await post('/api/mall/buy',{itemId:id});me=d.user;toast('✨ '+d.item.name+' equipped!');openMall();}
 catch(e){toast(e.message)}};
window.openVip=()=>sheet(`<h2>👑 VIP / SVIP Center</h2><p>Your points: <b>${(me.points||0).toLocaleString()}</b>
 (rise by recharge + gifting) • VIP${me.vip} • SVIP${me.svip}</p>
 <h3 class="shine">VIP 1–7</h3><div class="grid">${cat.vipT.slice(1).map((p,i)=>
 `<div class="card center" style="margin:0"><div class="big">VIP${i+1}</div>${p.toLocaleString()} pts
 ${me.vip>=i+1?'✅':''}</div>`).join('')}</div>
 <h3 class="shine">SVIP 1–8</h3><div class="grid">${cat.svipNames.slice(1).map((n,i)=>
 `<div class="card center" style="margin:0"><div style="font-size:34px">${['🐍','🦅','🐺','🐘','🐻','🐯','🦁','🐉'][i]}</div>
 <b>SVIP${i+1} ${n}</b><br>${cat.svipT[i+1].toLocaleString()} pts ${me.svip>=i+1?'✅':''}</div>`).join('')}</div>`);
async function renderWallet(){const s=cat.settings;const mine=await api('/api/recharge/mine').catch(()=>({recharges:[]}));
 $('app').innerHTML=`<div class="wrap">${header()}<section class="card"><h2>🪙 Wallet</h2>
 <p class="big">🪙 ${coins()} &nbsp; 💎 ${me.diamonds||0}</p>
 <p class="hint">Diamond exchange: ${s.diamond.enabled?`ON • ratio ${s.diamond.ratio} • min ${s.diamond.min}`:'OFF (Owner decides)'}</p>
 ${s.diamond.enabled?`<div class="row"><input id="dia-amt" type="number" placeholder="Diamonds">
 <button class="gold" onclick="diaExchange()">Exchange</button></div>`:''}
 <h3 class="shine">Recharge — choose pack</h3><div class="grid">${s.coinPacks.map(p=>
 `<button class="item pack" data-id="${p.id}" onclick="selPack('${p.id}',this)"><span class="e">🪙</span>
 ${p.coins.toLocaleString()} coins${p.bonus?`<br>+${p.bonus.toLocaleString()} bonus 🎁`:''}<br><b>Rs ${p.price.toLocaleString()}</b></button>`).join('')}</div>
 <h3 class="shine">Pay to Owner account, then submit</h3>
 <p>📱 <b>Easypaisa:</b> ${esc(s.payments.easypaisa.number||'Owner will add')} ${esc(s.payments.easypaisa.title||'')}<br>
 📱 <b>JazzCash:</b> ${esc(s.payments.jazzcash.number||'Owner will add')} ${esc(s.payments.jazzcash.title||'')}<br>
 🏦 <b>Bank:</b> ${esc(s.payments.bank.name||'')} ${esc(s.payments.bank.title||'')} ${esc(s.payments.bank.iban||'Owner will add')}</p>
 <select id="pay-method"><option value="easypaisa">Easypaisa</option><option value="jazzcash">JazzCash</option><option value="bank">Bank</option></select>
 <input id="pay-sender" placeholder="Your sender number"><input id="pay-txn" placeholder="Transaction ID">
 <button class="gold" style="width:100%" onclick="submitRecharge()">Submit recharge</button>
 <h3>My recharges</h3>${mine.recharges.map(r=>`<p class="hint">${esc(r.method)} • 🪙 ${r.coins.toLocaleString()} • Rs ${r.price} • <b>${esc(r.status)}</b></p>`).join('')||'<p class="hint">None yet</p>'}
 </section></div>${nav()}`;}
let selPackId=null;window.selPack=(id,el)=>{selPackId=id;document.querySelectorAll('.pack').forEach(x=>x.style.outline='');
 el.style.outline='3px solid #7dff9a';};
window.submitRecharge=async()=>{if(!selPackId)return toast('Choose a coin pack first');
 try{await post('/api/recharge',{packId:selPackId,method:$('pay-method').value,sender:$('pay-sender').value,txn:$('pay-txn').value});
 toast('✅ Submitted — Owner will approve');renderWallet();}catch(e){toast(e.message)}};
window.diaExchange=async()=>{try{me=(await post('/api/diamond/exchange',{amount:+$('dia-amt').value})).user;renderWallet();}
 catch(e){toast(e.message)}};
async function renderGames(){const g=game||'greedy';game=g;
 $('app').innerHTML=`<div class="wrap">${header()}
 <div class="tabs">${[['greedy','🍎 Greedy'],['supercar','🏎️ Supercar'],['football','⚽ Bounty Football']]
 .map(x=>`<button class="${g===x[0]?'on':''}" onclick="game='${x[0]}';renderGames()">${x[1]}</button>`).join('')}</div>
 <section class="card center"><h2 id="g-name">Loading…</h2><div id="g-wheel" class="wheel">🎡</div>
 <p class="big" id="g-timer"></p><div id="g-result"></div><div id="g-opts" class="fruitgrid"></div>
 <div class="row">${[100,500,1000,3000,5000].map(c=>`<button onclick="document.getElementById('g-amt').value=${c}">${c>=1000?c/1000+'k':c}</button>`).join('')}</div>
 <input id="g-amt" type="number" value="100" placeholder="Bet coins">
 <p class="hint">Server decides result & payout (anti-cheat). Balance 🪙 ${coins()}</p>
 <div id="g-history" style="text-align:left"></div></section></div>${nav()}`;
 let choice=null;window._choice=null;
 async function load(){try{const d=await api('/api/games/'+g);if(view!=='games')return;
  $('g-name').textContent=d.name;
  const left=Math.max(0,Math.ceil((d.endsAt-Date.now())/1000));
  $('g-timer').textContent=d.result?'Result! Next round soon…':'⏱ '+left+'s';
  $('g-wheel').style.background=g==='football'
   ?'conic-gradient(#16a34a,#facc15,#16a34a,#2563eb,#16a34a,#dc2626,#16a34a,#facc15)'
   :'conic-gradient(#7c3aed,#f59e0b,#db2777,#2563eb,#7c3aed,#f59e0b,#16a34a,#db2777)';
  $('g-wheel').textContent=d.result?d.result.label:'🎡';
  $('g-result').innerHTML=d.result?`<div class="banner">${esc(d.result.label)} wins x${d.result.mult}!<br>
   ${d.payouts.map(p=>`${esc(p.name)}: ${p.won?'WIN +'+p.pay.toLocaleString():'LOSE -'+p.amount.toLocaleString()}`).join('<br>')||'No bets'}</div>`:'';
  $('g-opts').innerHTML=d.options.map(o=>`<button class="fruit ${window._choice===o.key?'on':''}"
   onclick="window._choice='${o.key}';loadGame()">${esc(o.label)}<br><small>x${o.mult}</small></button>`).join('')
   +`<button class="gold" style="grid-column:span 5" onclick="betGame('${g}')">🎲 BET</button>`;
  $('g-history').innerHTML='<h3>Latest results</h3>'+d.history.map(h=>
   `<p class="hint">${esc(h.result.label)} x${h.result.mult} • ${new Date(h.at).toLocaleTimeString()}</p>`).join('');
 }catch(e){}}
 window.loadGame=load;load();clearInterval(gameTimer);gameTimer=setInterval(load,1000);}
window.renderGames=renderGames;
window.betGame=async(g)=>{if(!window._choice)return toast('Choose an option first');
 try{const d=await post('/api/games/'+g+'/bet',{choice:window._choice,amount:+$('g-amt').value});
 me=d.user;toast('✅ Bet placed');}catch(e){toast(e.message)}};
async function renderProfile(){const [lb,mom]=await Promise.all([api('/api/leaderboard'),api('/api/moments')]);
 $('app').innerHTML=`<div class="wrap">${header()}<section class="card center">
 <div class="avatar" style="margin:auto;width:92px;height:92px;font-size:44px">👑</div>
 <h2>${esc(me.name)}</h2><span class="gold-id">ID ${esc(me.displayId)}</span> ${badges(me)}
 <p>🪙 ${coins()} • 💎 ${me.diamonds||0} • Lv${me.level} • ${(me.points||0).toLocaleString()} pts</p>
 <div class="row"><button class="gold" onclick="openVip()">VIP / SVIP</button>
 <button onclick="openMall()">🛍️ Mall</button><button onclick="go('wallet')">Wallet</button></div>
 <div class="row"><input id="p-name" value="${esc(me.name)}"><button onclick="saveProfile()">Save name</button></div>
 <select onchange="setLang(this.value)">${[['en','English'],['ur','اردو'],['ar','العربية'],['hi','हिन्दी']]
 .map(x=>`<option value="${x[0]}" ${lang===x[0]?'selected':''}>Language: ${x[1]}</option>`).join('')}</select>
 ${me.role==='owner'?`<button class="gold" style="width:100%" onclick="openOwner()">👑 Owner Page — only for Sahil Khan 🔒</button>`
 :`<button style="width:100%" onclick="claimOwner()">👑 Owner claim (first time only)</button>`}
 <button style="width:100%;margin-top:8px" onclick="logout()">Logout</button></section>
 <section class="card"><h2>🏆 Leaderboard</h2>${lb.top.map((u,i)=>`<p>${i+1}. ${esc(u.name)}
 <span class="gold-id">${esc(u.displayId)}</span> ${badges(u)} — ${(u.points||0).toLocaleString()} pts
 ${u.id!==me.id?`<button class="small" onclick="followUser('${u.id}')">${(me.following||[]).includes(u.id)?'Following':'Follow'}</button>`:''}</p>`).join('')}</section>
 <section class="card"><h2>🎁 Moments — Gift Wall</h2><div class="grid">${mom.gifts.slice(0,24).map(g=>
 `<div class="card center" style="margin:0"><div style="font-size:36px">${g.emoji}</div><b>${esc(g.gift)} ×${g.qty}</b>
 <div class="hint">${esc(g.fromName)} → ${esc(g.toName)}<br>🪙 ${g.cost.toLocaleString()}</div></div>`).join('')||'<p class="hint">No gifts yet</p>'}</div></section>
 </div>${nav()}`;}
window.saveProfile=async()=>{me=(await post('/api/profile/update',{name:$('p-name').value})).user;render();};
window.followUser=async(id)=>{me=(await post('/api/follow',{userId:id})).user;renderProfile();};
window.logout=async()=>{await post('/api/auth/logout');me=null;room=null;render();};
window.claimOwner=async()=>{const pin=prompt('Create your Owner PIN (4+ digits). Only if you are Sahil Khan and no owner exists yet.');
 if(!pin)return;try{const d=await post('/api/owner/claim',{pin});me=d.user;localStorage.setItem('sk_owner',d.token);
 toast('👑 You are Owner — ID 1111');render();}catch(e){toast(e.message)}};
window.openOwner=async()=>{let token=localStorage.getItem('sk_owner');
 if(!token){const pin=prompt('Enter Owner PIN (first time: create it)');if(!pin)return;
  try{token=(await post('/api/owner/pin',{pin})).token;localStorage.setItem('sk_owner',token);}catch(e){return toast(e.message);}}
 const h={'x-owner-token':token};window._oh=h;
 try{const d=await api('/api/owner/data',{headers:h});const s=d.settings;window._osettings=s;
 sheet(`<h2>👑 Owner Panel — ID 1111</h2>
 <p class="hint">Pending recharges: ${d.recharges.filter(r=>r.status==='pending').length} • Users ${d.users.length} • Rooms ${d.rooms.length}</p>
 <h3 class="shine">Announcement / Banner</h3><input id="o-ann" value="${esc(s.announcement)}"><input id="o-banner" value="${esc(s.banner)}">
 <h3 class="shine">🪙 Coin packs — your prices</h3>${s.coinPacks.map((p,i)=>`<div class="row">
  <input id="pk-c${i}" type="number" value="${p.coins}" title="coins"><input id="pk-p${i}" type="number" value="${p.price}" title="Rs">
  <input id="pk-b${i}" type="number" value="${p.bonus||0}" title="bonus"></div>`).join('')}
 <h3 class="shine">Payment accounts — your numbers</h3>
 <input id="o-ep-n" placeholder="Easypaisa number" value="${esc(s.payments.easypaisa.number)}">
 <input id="o-ep-t" placeholder="Easypaisa account name" value="${esc(s.payments.easypaisa.title)}">
 <input id="o-jc-n" placeholder="JazzCash number" value="${esc(s.payments.jazzcash.number)}">
 <input id="o-jc-t" placeholder="JazzCash account name" value="${esc(s.payments.jazzcash.title)}">
 <input id="o-bk-n" placeholder="Bank name" value="${esc(s.payments.bank.name)}">
 <input id="o-bk-t" placeholder="Bank account name" value="${esc(s.payments.bank.title)}">
 <input id="o-bk-i" placeholder="IBAN / account number" value="${esc(s.payments.bank.iban)}">
 <h3 class="shine">Diamond exchange (your decision)</h3>
 <label><input type="checkbox" id="o-dia-on" style="width:auto" ${s.diamond.enabled?'checked':''}> ON</label>
 <div class="row"><input id="o-dia-r" type="number" step="0.1" value="${s.diamond.ratio}" title="ratio">
 <input id="o-dia-m" type="number" value="${s.diamond.min}" title="min"></div>
 <button class="gold" style="width:100%" onclick="saveOwner()">Save all settings — apply in the app</button>
 <h3 class="shine">Recharge approvals</h3>${d.recharges.map(r=>`<p class="hint">${esc(r.name)} • ${esc(r.method)} •
  🪙 ${r.coins.toLocaleString()} • Rs ${r.price} • txn ${esc(r.txn)} • <b>${esc(r.status)}</b>
  ${r.status==='pending'?`<button class="small gold" onclick="decideRecharge('${r.id}',true)">Approve</button>
  <button class="small" onclick="decideRecharge('${r.id}',false)">Reject</button>`:''}</p>`).join('')||'<p class="hint">None</p>'}
 <h3 class="shine">Users (block / coins)</h3>${d.users.map(u=>`<p class="hint">${esc(u.name)} <span class="gold-id">${esc(u.displayId)}</span>
  ${u.blocked?'🚫':''} <button class="small" onclick="ownerUser('${u.id}','${u.blocked?'unblock':'block'}')">${u.blocked?'Unblock':'Block'}</button>
  <button class="small" onclick="ownerUser('${u.id}','coins')">+10k coins</button></p>`).join('')}
 <h3 class="shine">Reports</h3>${d.reports.map(r=>`<p class="hint">${esc(r.name)}: ${esc(r.text)} • ${esc(r.status)}
  ${r.status==='open'?`<button class="small" onclick="resolveReport('${r.id}')">Resolve</button>`:''}</p>`).join('')||'<p class="hint">None</p>'}`);
 }catch(e){localStorage.removeItem('sk_owner');toast(e.message);}};
window.saveOwner=async()=>{const s=window._osettings;
 s.announcement=$('o-ann').value;s.banner=$('o-banner').value;
 s.coinPacks=s.coinPacks.map((p,i)=>({...p,coins:+$('pk-c'+i).value,price:+$('pk-p'+i).value,bonus:+$('pk-b'+i).value}));
 s.payments={easypaisa:{number:$('o-ep-n').value,title:$('o-ep-t').value},
  jazzcash:{number:$('o-jc-n').value,title:$('o-jc-t').value},
  bank:{name:$('o-bk-n').value,title:$('o-bk-t').value,iban:$('o-bk-i').value}};
 s.diamond={enabled:$('o-dia-on').checked,ratio:+$('o-dia-r').value||1,min:+$('o-dia-m').value||100};
 try{await post('/api/owner/settings',{settings:s},window._oh);cat=await api('/api/catalog');
 toast('✅ Settings saved — applied in the app!');closeSheet();render();}catch(e){toast(e.message)}};
window.decideRecharge=async(id,ok)=>{await post('/api/owner/recharge/decide',{id,approve:ok},window._oh);openOwner();};
window.ownerUser=async(id,action)=>{await post('/api/owner/user',{userId:id,action,amount:10000},window._oh);openOwner();};
window.resolveReport=async(id)=>{await post('/api/owner/report/resolve',{id},window._oh);openOwner();};
(async()=>{document.dir=(lang==='ur'||lang==='ar')?'rtl':'ltr';
 cat=await api('/api/catalog');me=(await api('/api/me')).user;render();})();
