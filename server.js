'use strict';
/* Sahil Khan Online — zero-dependency Node >=18.
   Auth, rooms/seats/chat(SSE), gifts, wallet manual recharge (Easypaisa/
   JazzCash/bank, owner-approved), owner panel+PIN, Mall, themes, stickers,
   YouTube room, VIP/SVIP, Greedy/Supercar/Bounty Football (server-side
   results/payouts = anti-cheat), moderation, reports, leaderboard.
   Limits: live voice needs RTC (Agora/LiveKit); social OAuth needs dev keys;
   JSON file persistence (DATA_FILE) — use Postgres + paid disk at scale. */
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||3000,SECRET=process.env.SESSION_SECRET||'dev-secret-change-me';
const OWNER_EMAIL=(process.env.OWNER_EMAIL||'').toLowerCase();
const DATA_FILE=process.env.DATA_FILE||path.join(__dirname,'data.json');
const PUBLIC_DIR=path.join(__dirname,'public');
let db={users:[],rooms:[],messages:[],gifts:[],recharges:[],reports:[],gameHistory:[],seq:1000,ownerPin:null,
 settings:{announcement:'Welcome to Sahil Khan Voice Club 👑',banner:'Sahil Khan Celebration 🎉',
  coinPacks:[{id:'p1',coins:1000,price:100,bonus:0},{id:'p2',coins:5500,price:500,bonus:500},{id:'p3',coins:12000,price:1000,bonus:2000},{id:'p4',coins:65000,price:5000,bonus:15000}],
  payments:{easypaisa:{number:'',title:''},jazzcash:{number:'',title:''},bank:{name:'',title:'',iban:''}},
  diamond:{enabled:false,ratio:1,min:100},loginKeys:{facebook:'',google:'',x:''}}};
try{const d=JSON.parse(fs.readFileSync(DATA_FILE,'utf8'));db=Object.assign(db,d);db.settings=Object.assign(db.settings,d.settings||{});}catch(_){}
let st=null;function save(){clearTimeout(st);st=setTimeout(()=>{try{fs.mkdirSync(path.dirname(DATA_FILE),{recursive:true});fs.writeFileSync(DATA_FILE,JSON.stringify(db));}catch(e){console.error(e.message)}},100);}
const id=()=>crypto.randomBytes(8).toString('hex'),now=()=>Date.now(),clean=(s,n)=>String(s||'').trim().slice(0,n);
function hashPw(pw){const s=crypto.randomBytes(16).toString('hex');return s+':'+crypto.scryptSync(pw,s,64).toString('hex');}
function checkPw(pw,stored){const[s,h]=String(stored||'').split(':');if(!s||!h)return false;try{return crypto.timingSafeEqual(Buffer.from(h,'hex'),crypto.scryptSync(pw,s,64));}catch(_){return false;}}
const sign=v=>crypto.createHmac('sha256',SECRET).update(v).digest('hex');
const cookie=uid=>`sk_session=${uid}.${sign(uid)}; HttpOnly; Path=/; Max-Age=${2592000}; SameSite=Lax`;
function currentUser(req){const m=/(?:^|;\s*)sk_session=([^;]+)/.exec(req.headers.cookie||'');if(!m)return null;const[uid,sig]=decodeURIComponent(m[1]).split('.');if(!uid||sig!==sign(uid))return null;return db.users.find(u=>u.id===uid)||null;}
function send(res,code,body,type){res.writeHead(code,{'Content-Type':type||'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(type?body:JSON.stringify(body));}
function readBody(req){return new Promise(r=>{let s='';req.on('data',c=>{s+=c;if(s.length>2e6)req.destroy();});req.on('end',()=>{try{r(JSON.parse(s||'{}'))}catch(_){r({})}});});}
// VIP/SVIP by points (recharge+gifting)
const VIP_T=[0,1000,5000,15000,40000,100000,250000,600000]; // index=vip level
const SVIP_T=[0,400000,900000,2000000,6000000,12000000,20000000,30000000,40000000];
const SVIP_NAMES=['','Cobra','Falcon','Silver Wolf','Giant Elephant','Brown Bear','White Tiger','Lion King','Emperor Dragon'];
function levels(u){if(u.role==='owner'){u.vip=7;u.svip=8;return;}
 u.vip=VIP_T.reduce((a,t,i)=>u.points>=t?i:a,0);u.svip=SVIP_T.reduce((a,t,i)=>u.points>=t?i:a,0);
 u.level=1+Math.floor(Math.sqrt((u.xp||0)/100));}
function pub(u){if(!u)return null;levels(u);return{id:u.id,displayId:u.displayId,name:u.name,coins:u.role==='owner'?'∞':u.coins,
 diamonds:u.diamonds||0,role:u.role,vip:u.vip,svip:u.svip,level:u.level,guest:!!u.guest,points:u.points||0,
 inventory:u.inventory||[],equipped:u.equipped||{},following:u.following||[],blocked:!!u.blocked,country:u.country||'Pakistan'};}
const subs=new Map();
function broadcast(roomId,ev,data){const s=subs.get(roomId);if(!s)return;const p=`event: ${ev}\ndata: ${JSON.stringify(data)}\n\n`;for(const r of s){try{r.write(p)}catch(_){}}}
const G=(id,name,price,emoji,cat)=>({id,name,price,emoji,cat});
const GIFTS=[G('rose','Rose',10,'🌹','Recommend'),G('heart','Heart',66,'❤️','Recommend'),G('crown','Crown',500,'👑','Recommend'),
 G('lion','Golden Lion',6000,'🦁','Recommend'),G('eagle','Eagle',9000,'🦅','Recommend'),G('dragon','Pink Dragon',5000,'🐉','Recommend'),
 G('car','Supercar & Beauty',12000,'🏎️','Recommend'),G('vault','Billion-Dollar Vault',10000,'💰','Recommend'),
 G('tiger','Golden Tiger',20000,'🐯','Recommend'),G('card','Black Gold Card',70000,'💳','Recommend'),
 G('falcon','Master Falconer',8000,'🦅','Recommend'),G('camel','Handsome Camel',4500,'🐪','Recommend'),
 G('wedding','Grand Wedding',10000,'💍','Relation'),G('proposal','Marriage Proposal',9000,'💎','Relation'),
 G('kiss','Kiss You',500,'💋','Relation'),G('love','Love You',999,'💖','Relation'),G('ring','Diamond Ring',2500,'💍','Relation'),
 G('picnic','Romantic Picnic',3000,'🧺','Relation'),G('cake','Strawberry Cake',70,'🍰','Relation'),
 G('kunafa','Kunafa',200,'🍮','Country'),G('baklava','Baklava',200,'🍯','Country'),G('chai','Teel ke Laddu',100,'🍡','Country'),
 G('morning','Good Morning',100,'🌅','Fun'),G('night','Good Night',100,'🌙','Fun'),G('bomb','Bomb',300,'💣','Fun'),
 G('hammer','Hammer',100,'🔨','Fun'),G('clap','Clap',80,'👏','Fun'),G('hug','Hug',100,'🤗','Fun'),
 ...SVIP_NAMES.slice(1).map((n,i)=>G('svip'+(i+1),n+' S'+(i+1),[10000,20000,30000,40000,60000,80000,100000,160000][i],['🐍','🦅','🐺','🐘','🐻','🐯','🦁','🐉'][i],'SVIP'))];
const MALL=[...[['Golden Frame',12000,'🖼️'],['Knight Frame',8000,'⚔️'],['Fantasy Elf Frame',20000,'🧝'],['Golden Wolf Frame',10000,'🐺'],['Rose Frame',6000,'🌹'],['Diamond Frame',10000,'💎'],['Phoenix Frame',7200,'🔥'],['Ocean Heart Frame',12000,'🌊']].map((x,i)=>({id:'frame'+i,name:x[0],price:x[1],emoji:x[2],cat:'Frame'})),
 ...[['Blue Supercar',12000,'🏎️'],['Red Supercar',20000,'🚗'],['Pink Car',20000,'🚙'],['Golden Supercar',15552,'✨'],['Plane',14000,'✈️'],['Tiger Ride',31108,'🐯'],['King Throne',22220,'👑'],['Angel Wings',22220,'👼'],['E-Bike',8000,'🏍️'],['Camel Ride',15000,'🐪'],['Love Spaceship',12000,'🚀']].map((x,i)=>({id:'car'+i,name:x[0],price:x[1],emoji:x[2],cat:'Car / Entrance'})),
 ...[['Love Bubble',6000,'💬'],['Cat Ears Bubble',6800,'🐱'],['Rainbow Bubble',6000,'🌈'],['Birthday Bubble',4000,'🎂']].map((x,i)=>({id:'bub'+i,name:x[0],price:x[1],emoji:x[2],cat:'Chat Bubbles'})),
 ...[['Disco Profile',6800,'🪩'],['Love Planet',20000,'🪐'],['Guardian Wings',14000,'🪽'],['Snow Profile',6000,'❄️']].map((x,i)=>({id:'prof'+i,name:x[0],price:x[1],emoji:x[2],cat:'Profile Effects'})),
 ...[['CP Rings',31996,'💍'],['Close Friend',4800,'🤝'],['Brother & Sister',23996,'👫'],['Forever Friend',15996,'♾️']].map((x,i)=>({id:'rel'+i,name:x[0],price:x[1],emoji:x[2],cat:'Relationship'}))];
const THEMES=[['Original Purple',0,'free'],['Blue Butterfly',0,'free'],['Sunset Lighthouse',0,'free'],['Red Heart Hands',0,'free'],
 ['Blue Lantern Mosque',0,'free'],['Golden Sunset',0,'free'],['Night City',0,'free'],['Mountain Sunset',0,'free'],
 ['Blue Supercar',5,'diamond'],['Fire Supercar',6,'diamond'],['Tiger',8,'diamond'],['Couple Taj Mahal',10,'diamond'],
 ['Roaring Lion',10,'diamond'],['Angel Statue',15,'diamond'],['Couple Heart Sky',12,'diamond'],
 ['Neon Dancing Couple GIF',2000,'coins'],['Happy Birthday GIF',1200,'coins'],['Fire Horse GIF',1200,'coins'],
 ['Magic Lamp GIF',1600,'coins'],['Underwater Coral GIF',1600,'coins'],['Custom Photo (3 days)',2800,'coins']]
 .map((x,i)=>({id:'theme'+i,name:x[0],price:x[1],currency:x[2]}));
const STICKERS=['Welcome','Half for You','Too Hot','Panic','Break','Hammer','Goodbye','Celebrate','No','Victory','Red Card','Come On','Laugh','Startle','Funny Face','Guitar','Bass','Fitness','Oud','Tambourine','Hug','Burger','Sway','Drink','Run','Ouch','Be Touched','Like','High-five','Cool','Got You','Clap','Angry','Dance','Shisha','Right Kiss','Left Kiss','Laugh Cry','Trick','Speechless','Heart','Ignore','Dizzy','Let Down','Yeah','Sob','Whimper'];
const ROOM_TYPES={big:20,chat:10,youtube:10,meeting:4,couple:2,family:10,sweet:10,party:15,singing:10};
function makeUser({name,email,password,guest,country}){const isOwner=email&&OWNER_EMAIL&&email===OWNER_EMAIL;
 const u={id:id(),displayId:isOwner?'1111':String(++db.seq),name:clean(name,40)||'Guest',email:email||null,
 pw:password?hashPw(password):null,guest:!!guest,coins:isOwner?999999999:1000,diamonds:0,xp:0,points:isOwner?99999999:0,
 role:isOwner?'owner':'member',vip:isOwner?7:0,svip:isOwner?8:0,level:1,inventory:[],equipped:{},following:[],country:country||'Pakistan',createdAt:now()};
 db.users.push(u);save();return u;}
function roomView(r){return{id:r.id,name:r.name,type:r.type,country:r.country,ownerId:r.ownerId,ownerName:r.ownerName,
 seats:r.seats,members:r.members,giftTotal:r.giftTotal,theme:r.theme||'theme0',yt:r.yt||null,createdAt:r.createdAt};}
// ---- games (server decides result; bets locked before result) ----
const GAMES={greedy:{name:'Greedy — Lucky Fruits',options:[['apple','🍎 Apple',3],['banana','🍌 Banana',6],['lemon','🍋 Lemon',8],['watermelon','🍉 Watermelon',12],['bar','⭐ BAR',30]]},
 supercar:{name:'Supercar',options:[2,5,8,18,20,30,50,66,88,100].map(m=>['x'+m,'🏎️ x'+m,m])},
 football:{name:'Bounty Football',options:[2,5,8,18,20,30,50,66,88,100].map(m=>['x'+m,'⚽ x'+m,m])}};
let rounds={};
function newRound(g){rounds[g]={id:id(),game:g,endsAt:now()+30000,bets:[],result:null};return rounds[g];}
function settle(g){const r=rounds[g];if(!r||r.result)return r;const opts=GAMES[g].options;
 const win=opts[crypto.randomInt(opts.length)];r.result={key:win[0],label:win[1],mult:win[2],at:now()};
 r.payouts=r.bets.map(b=>{const won=b.choice===win[0];const pay=won?b.amount*win[2]:0;
  const u=db.users.find(x=>x.id===b.userId);if(u&&pay&&u.role!=='owner')u.coins+=pay;if(u&&pay)u.xp=(u.xp||0)+pay;
  return{name:b.name,choice:b.choice,amount:b.amount,won,pay};});
 db.gameHistory.unshift({game:g,result:r.result,payouts:r.payouts,at:now()});db.gameHistory=db.gameHistory.slice(0,100);save();
 setTimeout(()=>newRound(g),5000);return r;}
function roundView(g){let r=rounds[g]||newRound(g);if(!r.result&&now()>=r.endsAt)r=settle(g);
 return{game:g,name:GAMES[g].name,options:GAMES[g].options.map(o=>({key:o[0],label:o[1],mult:o[2]})),
 endsAt:r.endsAt,result:r.result,payouts:r.payouts||[],bets:r.bets.map(b=>({name:b.name,choice:b.choice,amount:b.amount})),
 history:db.gameHistory.filter(h=>h.game===g).slice(0,10)};}
function ownerOk(req,u){if(!u||u.role!=='owner')return false;if(!db.ownerPin)return true;
 return req.headers['x-owner-token']===sign('owner:'+db.ownerPin);}
const server=http.createServer(async(req,res)=>{const url=new URL(req.url,'http://x'),p=url.pathname;
 try{
  if(p==='/api/health')return send(res,200,{ok:true,app:'sahil-khan-online',time:now()});
  if(p==='/api/catalog')return send(res,200,{gifts:GIFTS,mall:MALL,themes:THEMES,stickers:STICKERS,
    settings:{announcement:db.settings.announcement,banner:db.settings.banner,coinPacks:db.settings.coinPacks,
    payments:db.settings.payments,diamond:db.settings.diamond},vipT:VIP_T,svipT:SVIP_T,svipNames:SVIP_NAMES});
  if(p==='/api/leaderboard'){const top=[...db.users].sort((a,b)=>(b.points||0)-(a.points||0)).slice(0,20).map(pub);
   const rooms=[...db.rooms].sort((a,b)=>b.giftTotal-a.giftTotal).slice(0,10).map(roomView);return send(res,200,{top,rooms});}
  if(p.startsWith('/api/auth/')&&req.method==='POST'){const b=await readBody(req);
   if(p.endsWith('/guest')){const u=makeUser({name:b.name||'Guest '+Math.floor(1000+Math.random()*9000),guest:true,country:b.country});
    res.setHeader('Set-Cookie',cookie(u.id));return send(res,200,{user:pub(u)});}
   if(p.endsWith('/register')){const email=clean(b.email,120).toLowerCase();
    if(!email.includes('@')||String(b.password||'').length<6)return send(res,400,{error:'Valid email + password 6+ chars'});
    if(db.users.some(u=>u.email===email))return send(res,409,{error:'Email already registered'});
    const u=makeUser({name:b.name||email.split('@')[0],email,password:b.password,country:b.country});
    res.setHeader('Set-Cookie',cookie(u.id));return send(res,200,{user:pub(u)});}
   if(p.endsWith('/login')){const email=clean(b.email,120).toLowerCase();const u=db.users.find(x=>x.email===email);
    if(!u||!checkPw(String(b.password||''),u.pw))return send(res,401,{error:'Wrong email or password'});
    if(u.blocked)return send(res,403,{error:'Account blocked by Owner'});
    res.setHeader('Set-Cookie',cookie(u.id));return send(res,200,{user:pub(u)});}
   if(p.endsWith('/logout')){res.setHeader('Set-Cookie','sk_session=; HttpOnly; Path=/; Max-Age=0');return send(res,200,{ok:true});}}
  if(p==='/api/me')return send(res,200,{user:pub(currentUser(req))});
  const u=currentUser(req);
  if(p==='/api/profile/update'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   if(b.name)u.name=clean(b.name,40);if(b.country)u.country=clean(b.country,40);save();return send(res,200,{user:pub(u)});}
  if(p==='/api/follow'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   u.following=u.following||[];const i=u.following.indexOf(b.userId);
   if(i>=0)u.following.splice(i,1);else if(b.userId&&b.userId!==u.id)u.following.push(b.userId);
   save();return send(res,200,{user:pub(u)});}
  if(p==='/api/moments')return send(res,200,{gifts:db.gifts.slice(-100).reverse()});
  if(p==='/api/rooms'&&req.method==='GET')return send(res,200,{rooms:[...db.rooms].sort((a,b)=>b.giftTotal-a.giftTotal).map(roomView)});
  if(p==='/api/rooms'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});
   if(u.blocked)return send(res,403,{error:'Blocked by Owner'});const b=await readBody(req);
   const type=ROOM_TYPES[b.type]?b.type:'big';
   const seatCount=type==='big'?Math.min(20,Math.max(1,parseInt(b.seats,10)||20)):ROOM_TYPES[type];
   const room={id:id(),name:clean(b.name,60)||u.name+"'s Room",type,country:clean(b.country,40)||u.country||'Pakistan',
    ownerId:u.id,ownerName:u.name,theme:'theme0',yt:null,
    seats:Array.from({length:seatCount},(_,i)=>({n:i+1,userId:null,name:null,mic:false,locked:false})),
    members:[],giftTotal:0,createdAt:now()};
   db.rooms.push(room);save();return send(res,200,{room:roomView(room)});}
  const rm=/^\/api\/rooms\/([a-z0-9]+)(\/(join|leave|seat|chat|gift|events|messages|theme|youtube|sticker|kick))?$/.exec(p);
  if(rm){const room=db.rooms.find(r=>r.id===rm[1]);if(!room)return send(res,404,{error:'Room not found'});
   const action=rm[3];
   if(!action)return send(res,200,{room:roomView(room)});
   if(action==='events'){res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache',Connection:'keep-alive'});
    res.write(`event: room\ndata: ${JSON.stringify(roomView(room))}\n\n`);
    if(!subs.has(room.id))subs.set(room.id,new Set());subs.get(room.id).add(res);
    const ping=setInterval(()=>{try{res.write(': ping\n\n')}catch(_){}},25000);
    req.on('close',()=>{clearInterval(ping);subs.get(room.id)?.delete(res);});return;}
   if(action==='messages'){const since=parseInt(url.searchParams.get('since')||'0',10);
    return send(res,200,{messages:db.messages.filter(m=>m.roomId===room.id&&m.at>since).slice(-100)});}
   if(!u)return send(res,401,{error:'Login required'});if(u.blocked)return send(res,403,{error:'Blocked by Owner'});
   const b=req.method==='POST'?await readBody(req):{};
   if(action==='join'){if(!room.members.some(m=>m.userId===u.id))
     room.members.push({userId:u.id,name:u.name,displayId:u.displayId,role:u.role,vip:u.vip,svip:u.svip,equipped:u.equipped||{}});
    save();broadcast(room.id,'room',roomView(room));
    if(u.equipped&&u.equipped.car)broadcast(room.id,'entry',{name:u.name,item:u.equipped.car});
    return send(res,200,{room:roomView(room)});}
   if(action==='leave'){room.members=room.members.filter(m=>m.userId!==u.id);
    room.seats.forEach(s=>{if(s.userId===u.id){s.userId=null;s.name=null;s.mic=false;}});
    save();broadcast(room.id,'room',roomView(room));return send(res,200,{ok:true});}
   if(action==='kick'){if(room.ownerId!==u.id&&u.role!=='owner')return send(res,403,{error:'Room owner only'});
    room.members=room.members.filter(m=>m.userId!==b.userId);
    room.seats.forEach(s=>{if(s.userId===b.userId){s.userId=null;s.name=null;s.mic=false;}});
    save();broadcast(room.id,'room',roomView(room));broadcast(room.id,'kicked',{userId:b.userId});
    return send(res,200,{room:roomView(room)});}
   if(action==='seat'){const seat=room.seats.find(s=>s.n===parseInt(b.seat,10));
    if(!seat)return send(res,400,{error:'No such seat'});
    if(b.action==='take'){if(seat.userId&&seat.userId!==u.id)return send(res,409,{error:'Seat taken'});
     room.seats.forEach(s=>{if(s.userId===u.id){s.userId=null;s.name=null;s.mic=false;}});
     seat.userId=u.id;seat.name=u.name;seat.mic=true;seat.locked=false;}
    else if(b.action==='leave'){if(seat.userId===u.id){seat.userId=null;seat.name=null;seat.mic=false;}}
    else if(b.action==='mic'){if(seat.userId!==u.id)return send(res,403,{error:'Not your seat'});seat.mic=!seat.mic;}
    else if(b.action==='lock'){if(room.ownerId!==u.id&&u.role!=='owner')return send(res,403,{error:'Room owner only'});seat.locked=!seat.locked;}
    save();broadcast(room.id,'room',roomView(room));return send(res,200,{room:roomView(room)});}
   if(action==='chat'||action==='sticker'){const text=action==='sticker'?'🐱 '+clean(b.sticker,40):clean(b.text,500);
    if(!text)return send(res,400,{error:'Empty'});
    const msg={id:id(),roomId:room.id,userId:u.id,name:u.name,displayId:u.displayId,role:u.role,text,
     sticker:action==='sticker'?clean(b.sticker,40):null,seat:(room.seats.find(s=>s.userId===u.id)||{}).n||null,at:now()};
    db.messages.push(msg);if(db.messages.length>5000)db.messages=db.messages.slice(-5000);
    save();broadcast(room.id,'chat',msg);return send(res,200,{message:msg});}
   if(action==='theme'){const t=THEMES.find(x=>x.id===b.themeId);if(!t)return send(res,400,{error:'Unknown theme'});
    u.inventory=u.inventory||[];
    if(t.price>0&&!u.inventory.includes(t.id)&&u.role!=='owner'){
     if(t.currency==='diamond'){if((u.diamonds||0)<t.price)return send(res,402,{error:'Not enough diamonds'});u.diamonds-=t.price;}
     else{if(u.coins<t.price)return send(res,402,{error:'Not enough coins'});u.coins-=t.price;}
     u.inventory.push(t.id);}
    room.theme=t.id;save();broadcast(room.id,'room',roomView(room));
    return send(res,200,{room:roomView(room),user:pub(u)});}
   if(action==='youtube'){if(room.type!=='youtube')return send(res,400,{error:'YouTube room only'});
    const vid=clean(b.videoId,20).replace(/[^A-Za-z0-9_-]/g,'');
    room.yt={videoId:vid,playing:!!b.playing,by:u.name,at:now()};
    save();broadcast(room.id,'room',roomView(room));return send(res,200,{room:roomView(room)});}
   if(action==='gift'){const gift=GIFTS.find(g=>g.id===b.giftId);if(!gift)return send(res,400,{error:'Unknown gift'});
    const qty=Math.min(99,Math.max(1,parseInt(b.qty,10)||1)),cost=gift.price*qty;
    if(u.role!=='owner'&&u.coins<cost)return send(res,402,{error:'Not enough coins — recharge in Wallet'});
    if(u.role!=='owner')u.coins-=cost;u.xp=(u.xp||0)+cost;u.points=(u.points||0)+cost;levels(u);
    const recv=db.users.find(x=>x.id===b.toUserId)||db.users.find(x=>x.id===room.ownerId);
    if(recv&&recv.id!==u.id)recv.diamonds=(recv.diamonds||0)+cost;
    room.giftTotal+=cost;
    const rec={id:id(),roomId:room.id,fromId:u.id,fromName:u.name,toName:recv?recv.name:room.ownerName,
     gift:gift.name,emoji:gift.emoji,qty,cost,at:now()};
    db.gifts.push(rec);save();broadcast(room.id,'gift',rec);broadcast(room.id,'room',roomView(room));
    return send(res,200,{gift:rec,user:pub(u)});}}
  // wallet / recharge (manual, owner approves)
  if(p==='/api/recharge'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   const pack=db.settings.coinPacks.find(x=>x.id===b.packId);if(!pack)return send(res,400,{error:'Choose a coin pack'});
   if(!['easypaisa','jazzcash','bank'].includes(b.method))return send(res,400,{error:'Choose Easypaisa / JazzCash / Bank'});
   if(!clean(b.txn,60))return send(res,400,{error:'Enter transaction ID after paying'});
   const r={id:id(),userId:u.id,name:u.name,packId:pack.id,coins:pack.coins+(pack.bonus||0),price:pack.price,
    method:b.method,sender:clean(b.sender,40),txn:clean(b.txn,60),status:'pending',at:now()};
   db.recharges.push(r);save();return send(res,200,{recharge:r});}
  if(p==='/api/recharge/mine')return send(res,200,{recharges:u?db.recharges.filter(r=>r.userId===u.id).slice(-20).reverse():[]});
  if(p==='/api/diamond/exchange'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});
   const d=db.settings.diamond;if(!d.enabled)return send(res,403,{error:'Diamond exchange is OFF — Owner decides'});
   const b=await readBody(req),amt=parseInt(b.amount,10)||0;
   if(amt<d.min)return send(res,400,{error:'Minimum '+d.min});
   if((u.diamonds||0)<amt)return send(res,402,{error:'Not enough diamonds'});
   u.diamonds-=amt;u.coins+=Math.floor(amt*d.ratio);save();return send(res,200,{user:pub(u)});}
  // mall
  if(p==='/api/mall/buy'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   const item=MALL.find(x=>x.id===b.itemId);if(!item)return send(res,400,{error:'Unknown item'});
   u.inventory=u.inventory||[];
   if(!u.inventory.includes(item.id)){if(u.role!=='owner'&&u.coins<item.price)return send(res,402,{error:'Not enough coins'});
    if(u.role!=='owner')u.coins-=item.price;u.inventory.push(item.id);}
   u.equipped=u.equipped||{};u.equipped[item.cat]=item.id;save();return send(res,200,{user:pub(u),item});}
  // games
  const gm=/^\/api\/games\/(greedy|supercar|football)(\/bet)?$/.exec(p);
  if(gm){const g=gm[1];
   if(!gm[2])return send(res,200,roundView(g));
   if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   let r=rounds[g]||newRound(g);if(r.result||now()>=r.endsAt-1000)return send(res,409,{error:'Round closing — wait for next round'});
   const opt=GAMES[g].options.find(o=>o[0]===b.choice);if(!opt)return send(res,400,{error:'Choose an option'});
   const amount=Math.floor(Number(b.amount)||0);if(amount<10)return send(res,400,{error:'Minimum bet 10 coins'});
   if(u.role!=='owner'&&u.coins<amount)return send(res,402,{error:'Not enough coins'});
   if(u.role!=='owner')u.coins-=amount;
   r.bets.push({userId:u.id,name:u.name,choice:b.choice,amount,at:now()});save();
   return send(res,200,{ok:true,user:pub(u),round:roundView(g)});}
  if(p==='/api/report'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   db.reports.push({id:id(),userId:u.id,name:u.name,text:clean(b.text,500),status:'open',at:now()});save();
   return send(res,200,{ok:true});}
  // owner
  if(p==='/api/owner/claim'&&req.method==='POST'){if(!u||u.guest)return send(res,403,{error:'Create an email account first'});
   if(db.users.some(x=>x.role==='owner'))return send(res,409,{error:'Owner already claimed'});
   const b=await readBody(req);if(String(b.pin||'').length<4)return send(res,400,{error:'Set Owner PIN 4+ digits'});
   u.role='owner';u.displayId='1111';u.coins=999999999;u.points=99999999;db.ownerPin=hashPw(String(b.pin));save();
   return send(res,200,{user:pub(u),token:sign('owner:'+db.ownerPin)});}
  if(p==='/api/owner/pin'&&req.method==='POST'){if(!u||u.role!=='owner')return send(res,403,{error:'Owner only'});
   const b=await readBody(req);
   if(!db.ownerPin){if(String(b.pin||'').length<4)return send(res,400,{error:'PIN 4+ digits'});
    db.ownerPin=hashPw(String(b.pin));save();return send(res,200,{token:sign('owner:'+db.ownerPin)});}
   if(!checkPw(String(b.pin||''),db.ownerPin))return send(res,401,{error:'Wrong Owner PIN'});
   return send(res,200,{token:sign('owner:'+db.ownerPin)});}
  if(p.startsWith('/api/owner/')){if(!ownerOk(req,u))return send(res,403,{error:'Owner + PIN required'});
   if(p==='/api/owner/stats')return send(res,200,{users:db.users.length,rooms:db.rooms.length,gifts:db.gifts.length,
    giftCoins:db.gifts.reduce((s,g)=>s+g.cost,0),pendingRecharges:db.recharges.filter(r=>r.status==='pending').length,
    openReports:db.reports.filter(r=>r.status==='open').length});
   if(p==='/api/owner/data')return send(res,200,{settings:db.settings,recharges:db.recharges.slice(-50).reverse(),
    reports:db.reports.slice(-50).reverse(),users:db.users.map(pub),rooms:db.rooms.map(roomView),
    gameHistory:db.gameHistory.slice(0,30)});
   const b=req.method==='POST'?await readBody(req):{};
   if(p==='/api/owner/settings'){db.settings=Object.assign(db.settings,b.settings||{});save();
    return send(res,200,{settings:db.settings});}
   if(p==='/api/owner/recharge/decide'){const r=db.recharges.find(x=>x.id===b.id);
    if(!r||r.status!=='pending')return send(res,404,{error:'Not pending'});
    r.status=b.approve?'approved':'rejected';
    if(b.approve){const t=db.users.find(x=>x.id===r.userId);if(t){t.coins+=r.coins;t.points=(t.points||0)+r.coins;levels(t);}}
    save();return send(res,200,{recharge:r});}
   if(p==='/api/owner/user'){const t=db.users.find(x=>x.id===b.userId);if(!t)return send(res,404,{error:'No user'});
    if(b.action==='block')t.blocked=true;if(b.action==='unblock')t.blocked=false;
    if(b.action==='coins')t.coins+=parseInt(b.amount,10)||0;
    if(b.action==='delete'&&t.role!=='owner')db.users=db.users.filter(x=>x.id!==t.id);
    save();return send(res,200,{ok:true});}
   if(p==='/api/owner/room/delete'){db.rooms=db.rooms.filter(r=>r.id!==b.roomId);save();return send(res,200,{ok:true});}
   if(p==='/api/owner/report/resolve'){const r=db.reports.find(x=>x.id===b.id);if(r)r.status='resolved';save();
    return send(res,200,{ok:true});}}
  const file=p==='/'?'index.html':p.replace(/^\//,'');
  const full=path.join(PUBLIC_DIR,file);
  if(full.startsWith(PUBLIC_DIR)&&fs.existsSync(full)&&fs.statSync(full).isFile()){
   const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
   return send(res,200,fs.readFileSync(full),(types[path.extname(full)]||'application/octet-stream')+'; charset=utf-8');}
  return send(res,404,{error:'Not found'});
 }catch(e){console.error(e);return send(res,500,{error:'Server error'});}
});
server.listen(PORT,()=>console.log(`Sahil Khan Online listening on :${PORT}`));
