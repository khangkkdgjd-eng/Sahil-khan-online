'use strict';
/* Sahil Khan Online — zero-dependency Node >=18.
   Auth, rooms/seats/chat(SSE), gifts, wallet manual recharge (Easypaisa/
   JazzCash/UPaisa, owner-approved), owner panel+PIN, Mall, themes, stickers,
   YouTube room, VIP/SVIP, Greedy/Supercar/Bounty Football (server-side
   results/payouts = anti-cheat), moderation, reports, leaderboard.
   Live voice: WebRTC mesh (STUN; optional TURN via TURN_URL/TURN_USERNAME/
   TURN_CREDENTIAL env) with signaling over SSE. Social OAuth needs dev keys;
   JSON file persistence (DATA_FILE) — use Postgres + paid disk at scale. */
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),zlib=require('zlib');
const PORT=process.env.PORT||3000,SECRET=process.env.SESSION_SECRET||'dev-secret-change-me';
const OWNER_EMAIL=(process.env.OWNER_EMAIL||'').toLowerCase();
const DATA_FILE=process.env.DATA_FILE||path.join(__dirname,'data.json');
const PUBLIC_DIR=path.join(__dirname,'public');
const BUILD_VERSION=479; /* v479 Khan OK: app naam Khanzaada->Talkiva, cartoon cat logo fix centre, Owner DP purani logo.png hi (Khan ne sirf app logo bola) */ /* v477 Khan OK saari Greedy 50% pattern: 1-5 chhote 2x random alag-alag bag-shuffle adjacent repeat nahi, phir bada pichhle bade/result se alag, saare multiplier BAR kabhi-kabhi, 90% hata kar sab 50 ek dafa */ /* v473 Khan approved demo v2: sab 21 video gifts bright pura solid, kata/blur khatam, bbox-fit peeche room mic, object-fit contain zoom kata nahi */ /* v472 Khan approved bright saaf Welcome/Moon/Rose/Cherry CP, bada subject peeche room mic; v471 Rose Castle CP tab pehle 25000 */ /* v470 Khan Welcome 2027 car entry + Moon Couple CP gift transparent peeche room, Owner Welcome equip */ /* v469 Khan sab gift/entry/CP/car transparent peeche room mic, video alpha WebM */ /* v468 Khan sab gifts/entries transparent blue shade khatam peeche room */ /* v467 Khan Red board BADA full, REPEAT side neeche, history/chips pure */ /* v466 Khan approved red Supercar Greedy demo v11: Fruit Greedy hata kar usi jagah red board, purple Supercar untouched, winning side +0 centre, har X alag colour bet + sound, podium centre 1st/2nd/3rd, red circle centre, start/stop/win voice */ /* v465 Khan Greedy timer box chaaron side bulb lighting + laal-sona shadow glow centre pyara, left/top gayab lighting fix */ /* v464 Khan Greedy bottom medal/list/cup CENTRE pure: button padding reset + flex centre (global padding se icon kinare kat raha tha), history tile kata nahi */ /* v463 Khan Greedy screen bada full, header ek line, chips/Bet/bottombar pure ek screen */ /* v462 Khan Football TOTAL 0 hatao sirf bet pill chota centre */ /* v455 Khan Supercar chips/balance fit */ /* v454 Khan approved Supercar demo install, purani wheel khatam */ /* v453 Khan bet buttons saaf, winner podium upar centre, neeche wala khatam */ /* v452 Khan game screen scroll lock fix, bet buttons thode neeche */ /* v451 Bunty history tiles bade saaf reference jaise */ /* v450 Bunty history/chips overlap fix: generic history margin/tile size override, history chips se pehle khatam */ /* v449 Bunty NO/Total invest overlap fix: invest bar taller, font/line-height chota */ /* v448 Bunty board/crest asset path fix: flat /assets/bunty-*.webp (v445 bunty/ folder upload miss, board galat jagah, crests upload hi nahi hue) */ /* v445 Khan approved Bunty Football demo v4 install, purani Football khatam, pattern/podium/payout same */ /* v444 Khan approved Liveyra 6 original-sound: Golden Clover/Lipstick/Lucky Money Bag/Sky Angel Dragon gifts Recommend + VIP1 Lion King Car/VIP4 Fighter Jet entries Mall Car, original file/awaaz clean full-screen, prices Owner editable, Owner dono entries inventory ek dafa (equip Super Bike hi rakha) */ /* v443 Khan: purani faltu Lion Throne/Dragon Queen(no sound)/Forest Train(no sound) khatam; Liveyra original-sound 5 SVGA saaf install Lion Roar gift+Super Bike entry+Couple/Green/Yellow original file/awaaz, Owner Super Bike equip ek dafa */ /* v442 Khan Liveyra free test 5 SVGA: Dragon Queen/Couple Dragon/Forest Train gifts + Green/Yellow car entries, optimized, full-screen clean, Owner Yellow equip ek dafa */ /* v441 Khan paid Lion King Golden Throne entry SVGA (Rs664 test): optimized 5.6MB->3.8MB, watermark/notice sprite hata, full-screen clean apni awaaz, Mall Car 30000 + Owner 1111 default ek dafa */ /* v440 Khan: app naam Baaz -> Khanzaada, naya K crown mic DP/logo/splash/download/Owner DP, APK v1.9 code10 same package/signing, data/URL same */ /* v439 Khan: winners 1st/2nd/3rd podium sab games board ke neeche; pattern aage-peeche unpredictable (2-6 chhote phir bada), sab games ek dafa 50% pattern set, saare 2x track na hon */ /* v437 Khan: Room Options Theme Change + Mic Change tiles (5 Games/Mall/Deals ke saath) */ /* v436 Khan approved 2027 theme: crystal globe seats, premium lock, crown, fireworks city background movement, default+selectable Free */ /* v435 Khan: room level (room gifting se) aur ID level (sirf apni sending se) alag alag, receiver level nahi badhta, Room Lv room top par */ /* v434 Khan order: ID 1018 permanent VIP7+SVIP8 upgrade */ /* v433 Khan simple recharge: pack tap -> Payment Instructions (Owner Panel Easypaisa/JazzCash/UPaisa number) -> screenshot -> Submit request; sender/txn/tick hata, screenshot lazmi */ /* v432 Khan pattern 50%: sab games 50% set, 3-6 chhote 2x phir ek bada, BAR ghante mein 1-2, multiple unpredictable */ /* v431 Khan sakht 10% rule: panel Winning 10% par sab games sirf chhote 2x result, bade bilkul nahi (Greedy sirf chhota x2 tile, BAR/Lucky/bada tile nahi; Fruit sirf x2, 77 nahi; Supercar/Football sirf x2) */ /* v430 Khan payout: bada Apple x3/chhota x2, bada Watermelon x12/Lemon x8/Banana x6 aur chhota sab x2, BAR x30; chhota Lucky kul 2 spin, bada Lucky kul 3 spin */ /* v429 Khan: Greedy winning profile centre/upar nahi, video tarah bilkul neeche */ /* v428 Khan: Greedy ke neeche last 3 second bettors profile hata di, board size chhota na ho */ /* v426 Khan realistic premium 3D Lucky Fruits same screenshot layout Balance/Batting gold purple glossy, Apple x2 rakha */ /* v425 Khan sakht winning: panel kam = 2x/Apple chhote dominant, bade bahut rare; Apple x2, bada Apple x2 tile = x4 double */ /* v424 Khan Room Options cleanup: sirf 5 Games + Mall/App Store + Deals/Events bade Play Store type button, baaki fazool tiles khatam */ /* v423 Khan Apple x3 hisaab: payout = jeet wali bet x likha multiplier (30,000 x3 = 90,000), result card par pura hisaab + total/net saaf, frame naam/coins na dhake — sab games */ /* v422 Khan: three-dot menu sirf Share/Keep/Exit bade peele button + Lag Fix, baaki hata */ /* v421 Khan: purane multiplier restore sab games; Anti-Cheat panel Winning kam = sakhti se chhote 2x/Apple type result, bade BAR/77/88x type bahut kam; default 50 */ /* v420 Khan approved multiplier kam: Greedy BAR x15/Watermelon x4/Lemon x2.5/Banana x1.8/Apple x1.2, Fruit x1.2/77 x3.5/x1.2, Supercar/Football x1.3-x65 — curve 50% par k=1.20, simulation asal ~50/50 return sab games, board naye number, purana round bet refund-safe */ /* v419 Khan: 50% par bhi winning bahut zyada/bade bet bar-bar — curve MUCH sakht, bade result rare, x2/Lucky bhi Winning% ke square se kam, bade result ke baad agle rounds mein bade aur dabaye (anti-repeat), anti-cheat locked result same */ /* v418 Khan: sab games Winning 50% (50 unka 50 hamara), panel Normal 50, purani saved setting ek dafa 50 migrate, owner baad mein badal sakta hai */ /* v417 Khan: 5 tabs (Room+Greedy/Fruit/Supercar/Football) har game alag Winning% Owner Panel, kam%=chhote result zyada/bade kam, zyada%=bade result zyada, 80% par purani perfect setting same, anti-cheat locked */ /* v416 mic menu icon buttons, notepad khatam */ /* v413 Welcome 2027 + Happy New Year 2027 frames Mall 20000 laalpan approved, seat thumb */ /* v411 Royal Fire Dragon gift delete (Khan image match), naya Happy New Year 2027 gift purane ki jagah Event 10000 */ /* v410 VIP7 Phoenix frame Mall 45000 real movement chamak, seat thumb LagFix */ /* v409 host glitch frame contained + Lag Fix three-dot menu */ /* v408 direct install: bada Install button, auto-download, Khanzaada.apk naam, Install->Open steps */ /* v407 buttons dead asal fix: index #sheet/#toast wapas + auto-create, fx-overlay :has pointer fix, APK v1.8 */ /* v406 tap fix overlay watchdog */ /* v405 room LagFix pill + aggressive light mobile, force ON once */ /* v404 freeze fix: observer batch/idle, LagFix mobile default ON, update check defer */ /* v403 Lag Fix booster: home+room button, cache saaf, Light Mode, slow device auto-on */ /* v402 lag halka + chat clear fix */ /* v401 app naam Baaz: APK label Baaz v1.7, Sahil Khan app-name hata */ /* v400 Update Now button fix: bada button, seedha /apk download, toast, sheet beech mein */ /* v399 Baaz eagle logo: cartoon DP hata, har jagah Baaz logo + APK v1.6 */ /* v398 maintenance polish: home/profile/room helper kachra saaf, Discover tab fit, halki gold shine; Greedy/approved look untouched */ /* v397 Open My Room ke neeche note hata, home saaf real */ /* v396 My Room saved orange card hata diya, Open My Room button same */ /* v395 splash: SAHIL KHAN hata, Online Voice Club Greedy Room shining bada */ /* v394 Owner personal DP hata di: har jagah cartoon app DP logo.png */ /* v393 splash: SAHIL KHAN shining + Online Voice Club Greedy Room tagline */ /* v392 auto-update: /api/app-version + APK update sheet, DP khud */ /* v391 VIP parda visible: Owner+Muskan default SVIP8 parda equip, profile frame chhota buttons saaf */ /* v390 VIP send sirf Owner 1111 — doosre ko VIP gift/send server par 403, self purchase/renew same */ /* v389 code lag only: preconnect, mall frame lazy, dead fx-preload band, img decoding, mobile backdrop halka — look/feature/Greedy/gift bilkul same */ /* v388 double-frame fix: frame laga ho to seat design/mic theme/ring band, sirf wahi frame + Wear/Remove buttons */ /* v111 auto-update: har release par ye + index cache + client BUILD_VERSION ek saath badhao */
let db={users:[],rooms:[],messages:[],privateMessages:[],gifts:[],recharges:[],exchangeRequests:[],reports:[],gameHistory:[],seq:1000,ownerPin:null,
 settings:{announcement:'Welcome to Sahil Khan Voice Club 👑',banner:'Sahil Khan Celebration 🎉',
  coinPacks:[{id:'p1',coins:1000,price:100,bonus:0},{id:'p2',coins:5500,price:500,bonus:500},{id:'p3',coins:12000,price:1000,bonus:2000},{id:'p4',coins:25000,price:2500,bonus:5000},{id:'p5',coins:40000,price:4000,bonus:10000},{id:'p6',coins:65000,price:6500,bonus:15000},{id:'p7',coins:100000,price:10000,bonus:25000},{id:'p8',coins:150000,price:15000,bonus:40000},{id:'p9',coins:250000,price:25000,bonus:75000},{id:'p10',coins:500000,price:50000,bonus:150000},{id:'p11',coins:1000000,price:100000,bonus:350000},{id:'p12',coins:2000000,price:200000,bonus:800000}],coinPacksVersion:116,
  payments:{easypaisa:{number:'',title:''},jazzcash:{number:'',title:''},upaisa:{number:'',title:''},bank:{name:'',title:'',iban:''}},
  diamond:{enabled:false,ratio:1,min:100,target:100000,targets:[{diamonds:25000,amount:0},{diamonds:50000,amount:0}]},loginKeys:{facebook:'',google:'728172840219-nodk2tuq93quff38jqjcg2va2l261lnk.apps.googleusercontent.com',x:'VlQyYlZSVlIybkhwUjVkbnRtQWg6MTpjaQ'},loginSecrets:{google:'',x:'',facebook:'',agora:''},agoraAppId:'c3f800baf0394c39b2cfb403c6ff93c7',
 targets:{dailyGift:10000,weeklyGift:100000,host:500000,admin:2000000,game:50000},
 maintenance:false,featuredRoom:'',giftPrices:{},mallPrices:{},
 games:{greedy:true,redcar:true,supercar:true,football:true,minBet:10,maxBet:1000000,controls:{greedy:{winPercent:50,barMaxBet:60000,maxWin:600000,roundSeconds:35,resultSeconds:5,lockSeconds:1,winnerShowSeconds:7,luckyChancePercent:8,bigLuckyPercent:50,smallLuckySpins:2,bigLuckySpins:3,x2ChancePercent:15,startTime:'00:00',endTime:'00:00'},redcar:{winPercent:50,roundSeconds:30,resultSeconds:5,lockSeconds:1,winnerShowSeconds:7,startTime:'00:00',endTime:'00:00'},supercar:{winPercent:50,roundSeconds:30,resultSeconds:5,lockSeconds:1,startTime:'00:00',endTime:'00:00'},football:{winPercent:50,roundSeconds:30,resultSeconds:5,lockSeconds:1,startTime:'00:00',endTime:'00:00'}}},
 vipDaily:[0,150,500,2000,5000,10000,15000,20000]},audit:[],devices:[],celebrity:[],tribes:[],relationships:[],posts:[],cpBonds:[],cpRequests:[]};
try{const d=JSON.parse(fs.readFileSync(DATA_FILE,'utf8'));const defKeys=db.settings.loginKeys;db=Object.assign(db,d);db.settings=Object.assign(db.settings,d.settings||{});db.settings.loginKeys=Object.assign({},defKeys,(d.settings||{}).loginKeys||{});if(!db.settings.loginKeys.google)db.settings.loginKeys.google=defKeys.google;if(!db.settings.loginKeys.x)db.settings.loginKeys.x=defKeys.x;db.settings.loginSecrets=Object.assign({google:'',x:'',facebook:'',agora:''},db.settings.loginSecrets||{});db.audit=db.audit||[];db.devices=db.devices||[];db.celebrity=db.celebrity||[];db.tribes=db.tribes||[];db.relationships=db.relationships||[];db.posts=db.posts||[];db.cpBonds=db.cpBonds||[];db.cpRequests=db.cpRequests||[];db.privateMessages=db.privateMessages||[];db.exchangeRequests=db.exchangeRequests||[];db.settings.diamond=Object.assign({enabled:false,ratio:1,min:100,targets:[{diamonds:25000,amount:0},{diamonds:50000,amount:0}]},db.settings.diamond||{});if(!Array.isArray(db.settings.diamond.targets)||!db.settings.diamond.targets.length)db.settings.diamond.targets=[{diamonds:25000,amount:0},{diamonds:50000,amount:0}];}catch(_){}
const GAME_KEYS=['greedy','redcar','supercar','football']; /* v466 Fruit hata, redcar usi jagah */
const clampNum=(v,lo,hi,def)=>{const n=Number(v);return Number.isFinite(n)?Math.min(hi,Math.max(lo,n)):def;};
const cleanTime=v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(String(v||''))?String(v):'00:00';
function normalizeGameSettings(){const g=db.settings.games=db.settings.games||{};g.controls=g.controls||{};if(g.redcar===undefined)g.redcar=true; /* v466 purani settings mein redcar naya, default ON */
 for(const k of GAME_KEYS){const c=g.controls[k]=g.controls[k]||{};
  c.winPercent=Math.round(clampNum(c.winPercent,10,100,50));
  if(db.settings.gamesWin50Version!==418)c.winPercent=50;
  if(db.settings.gamesPattern50Version!==432)c.winPercent=50;
  if(db.settings.gamesPattern439Version!==439)c.winPercent=50;
  if(db.settings.gamesPattern477Version!==477)c.winPercent=50; /* v477 Khan OK: saari games 90% hata kar 50% pattern ek dafa, baad panel chalega */ /* v439 Khan order pattern set: ek dafa sab 50, baad panel chalega */ /* v432 Khan: pattern wala hisaab 50% par set — ek dafa sab games 50, baad mein Owner panel chalega */ /* v418 Khan 50/50: purani 80 setting ek dafa sab games 50, flag ke baad Owner panel se badalna chalega */
  c.roundSeconds=Math.round(clampNum(c.roundSeconds,10,180,k==='greedy'?35:30));
  c.resultSeconds=Math.round(clampNum(c.resultSeconds,3,20,5));
  c.lockSeconds=Math.round(clampNum(c.lockSeconds,1,10,1));
  c.winnerShowSeconds=Math.round(clampNum(c.winnerShowSeconds,3,15,7));
  if(k==='greedy'){c.luckyChancePercent=Math.round(clampNum(c.luckyChancePercent,0,50,8));
   c.bigLuckyPercent=Math.round(clampNum(c.bigLuckyPercent,0,100,50));
   c.smallLuckySpins=Math.round(clampNum(c.smallLuckySpins,2,5,2));
   c.bigLuckySpins=Math.round(clampNum(c.bigLuckySpins,3,6,3));
   if(db.settings.greedyPayoutVersion!==430){c.smallLuckySpins=2;c.bigLuckySpins=3;} /* v430 Khan: chhota Lucky kul 2, bada Lucky kul 3 — ek dafa exact set, baad mein Owner panel chalega */
   if(c.bigLuckySpins<c.smallLuckySpins)c.bigLuckySpins=c.smallLuckySpins;
   c.x2ChancePercent=Math.round(clampNum(c.x2ChancePercent,0,100,15));
   /* v370 Koni correction: SIRF BAR pad par bet zyada se zyada 60,000 —
      baaki sab pads (Watermelon/Lemon/Banana/Apple) par jitni bet
      lagaye allow hai, koi final/total limit nahi. Panel se BAR limit
      kam ho sakti hai, 60,000 se zyada nahi. Purana maxBet migrate. */
   c.barMaxBet=Math.round(clampNum(c.barMaxBet!=null?c.barMaxBet:c.maxBet,100,60000,60000));delete c.maxBet;
   /* v369 Koni: ek banday ki ek round ki kul winning zyada se zyada
      6,00,000 — 60,000 bet par BAR x30 aaye tab bhi 6 lakh hi milega,
      is se upar kabhi nahi. Owner panel se kam kar sakta hai, zyada nahi. */
   c.maxWin=Math.round(clampNum(c.maxWin,1000,600000,600000));}
  if(c.lockSeconds>=c.roundSeconds)c.lockSeconds=Math.max(1,c.roundSeconds-1);
  c.startTime=cleanTime(c.startTime);c.endTime=cleanTime(c.endTime);}
 if(db.settings.gamesWin50Version!==418)db.settings.gamesWin50Version=418;
 if(db.settings.gamesPattern50Version!==432)db.settings.gamesPattern50Version=432;
 if(db.settings.gamesPattern439Version!==439)db.settings.gamesPattern439Version=439;
 if(db.settings.gamesPattern477Version!==477)db.settings.gamesPattern477Version=477;
 if(db.settings.greedyPayoutVersion!==430)db.settings.greedyPayoutVersion=430;
 g.minBet=Math.max(1,Math.round(clampNum(g.minBet,1,1000000,10)));
 g.maxBet=Math.max(g.minBet,Math.round(clampNum(g.maxBet,g.minBet,100000000,1000000)));return g;}
db.settings.payments=db.settings.payments||{};for(const k of['easypaisa','jazzcash','upaisa'])db.settings.payments[k]=Object.assign({number:'',title:''},db.settings.payments[k]||{});db.settings.payments.bank=Object.assign({name:'',title:'',iban:''},db.settings.payments.bank||{});
normalizeGameSettings();
/* v116: Koni ke screenshot wale exact 12 coin packs — purane packs ek dafa migrate, uske baad Owner panel se editable */
if(db.settings.coinPacksVersion!==116){db.settings.coinPacks=[{id:'p1',coins:1000,price:100,bonus:0},{id:'p2',coins:5500,price:500,bonus:500},{id:'p3',coins:12000,price:1000,bonus:2000},{id:'p4',coins:25000,price:2500,bonus:5000},{id:'p5',coins:40000,price:4000,bonus:10000},{id:'p6',coins:65000,price:6500,bonus:15000},{id:'p7',coins:100000,price:10000,bonus:25000},{id:'p8',coins:150000,price:15000,bonus:40000},{id:'p9',coins:250000,price:25000,bonus:75000},{id:'p10',coins:500000,price:50000,bonus:150000},{id:'p11',coins:1000000,price:100000,bonus:350000},{id:'p12',coins:2000000,price:200000,bonus:800000}];db.settings.coinPacksVersion=116;}
/* v148: saare video gifts (Pyara Song 1-15 + 20 style) price 2000 — production saved giftPrices ek dafa migrate, uske baad Owner panel se editable */
if(db.settings.videoGiftPriceVersion!==148){db.settings.giftPrices=db.settings.giftPrices||{};for(const id of['pyara-song',...Array.from({length:14},(_,i)=>'pyara-song-'+(i+2)),...Array.from({length:20},(_,i)=>'style-'+String(i+1).padStart(2,'0'))])db.settings.giftPrices[id]=2000;db.settings.videoGiftPriceVersion=148;}
db.settings.loginKeys=db.settings.loginKeys||{};if(!db.settings.loginKeys.x)db.settings.loginKeys.x='VlQyYlZSVlIybkhwUjVkbnRtQWg6MTpjaQ';db.settings.loginSecrets=Object.assign({google:'',x:'',facebook:'',agora:''},db.settings.loginSecrets||{});
/* v128 Agora voice (Koni): App ID public hai, App Certificate SECRET hai —
   Owner panel mein masked field, server par hi rehta hai, catalog/client ko
   kabhi nahi jata. Certificate na ho to client purani voice par fallback. */
const AGORA_APP_ID_DEFAULT='c3f800baf0394c39b2cfb403c6ff93c7';
if(!/^[0-9a-fA-F]{32}$/.test(String(db.settings.agoraAppId||'')))db.settings.agoraAppId=AGORA_APP_ID_DEFAULT;
const agoraAppId=()=>/^[0-9a-fA-F]{32}$/.test(String(db.settings.agoraAppId||''))?db.settings.agoraAppId:AGORA_APP_ID_DEFAULT;
const agoraCertificate=()=>String(process.env.AGORA_APP_CERTIFICATE||(db.settings.loginSecrets||{}).agora||'').trim();
/* v266 LiveKit PRIMARY voice sab rooms mein (Koni: "sab mein yahi laga
   do") — har room ka apna LiveKit room sk-<roomId>, identity=displayId.
   LiveKit gir jaye / key na ho to Agora backup, phir purani WebRTC+relay.
   Free tier hi hai, Koni ki permission bina koi paid plan nahi. Secret
   sirf server par (Render env LIVEKIT_URL/API_KEY/API_SECRET), client
   ya catalog ko kabhi nahi jata. v264 test room waisa hi rehta hai. */
const livekitCfg=()=>({url:String(process.env.LIVEKIT_URL||'').trim(),key:String(process.env.LIVEKIT_API_KEY||'').trim(),secret:String(process.env.LIVEKIT_API_SECRET||'').trim()});
const livekitReady=()=>{const c=livekitCfg();return /^wss:\/\//.test(c.url)&&!!c.key&&!!c.secret;};
const LIVEKIT_TEST_ROOM='sahil-khan-livekit-test';
/* LiveKit access token = HS256 JWT (zero-dependency): iss=API key,
   sub=identity (displayId), video grant roomJoin + publish/subscribe
   sirf usi ek room ke liye jiska token manga gaya. */
function livekitToken(u,roomName){
 const c=livekitCfg();if(!livekitReady())return '';
 const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
 const nowS=Math.floor(now()/1000);
 const head=b64({alg:'HS256',typ:'JWT'});
 const body=b64({iss:c.key,sub:String(u.displayId||u.id),name:String(u.name||'Member').slice(0,60),nbf:nowS-10,exp:nowS+3600,
  video:{room:roomName||LIVEKIT_TEST_ROOM,roomJoin:true,canPublish:true,canSubscribe:true,canPublishData:true}});
 const sig=crypto.createHmac('sha256',c.secret).update(head+'.'+body).digest('base64url');
 return head+'.'+body+'.'+sig;}
/* Agora AccessToken2 (007) — zero-dependency implementation (agora-token
   reference algorithm): signing key = HMAC(HMAC(cert, issueTs), salt)
   packed little-endian; RTC service type 1, privileges 1 join / 2 audio /
   3 video / 4 data, expiry seconds-from-now; zlib deflate + base64. */
function agoraRtcToken(channel,uid,expireSec){
 const appId=agoraAppId(),cert=agoraCertificate();
 if(!/^[0-9a-fA-F]{32}$/.test(cert))return '';
 const issueTs=Math.floor(now()/1000),expire=Math.max(60,Math.min(86400,expireSec||3600));
 const salt=1+Math.floor(Math.random()*99999998);
 const u16=v=>{const b=Buffer.alloc(2);b.writeUInt16LE(v&0xffff);return b;};
 const u32=v=>{const b=Buffer.alloc(4);b.writeUInt32LE(v>>>0);return b;};
 const str=v=>{const b=Buffer.isBuffer(v)?v:Buffer.from(String(v),'utf8');return Buffer.concat([u16(b.length),b]);};
 const hmac=(key,msg)=>crypto.createHmac('sha256',key).update(msg).digest();
 let signing=hmac(u32(issueTs),cert);signing=hmac(u32(salt),signing);
 const privs=[[1,expire],[2,expire],[3,expire],[4,expire]];
 const service=Buffer.concat([u16(1),u16(privs.length),
  ...privs.flatMap(([k,v])=>[u16(k),u32(v)]),str(channel),str(uid)]);
 const info=Buffer.concat([str(appId),u32(issueTs),u32(expire),u32(salt),u16(1),service]);
 const signature=hmac(signing,info);
 const content=Buffer.concat([str(signature),info]);
 return '007'+zlib.deflateSync(content).toString('base64');}
/* v162 direct login: sirf configured yes/no public hai, secret kabhi nahi */
const _trim=v=>String(v||'').trim();
const loginKeysPublic=()=>{const lk=db.settings.loginKeys||{};return{facebook:_trim(process.env.FACEBOOK_APP_ID)||_trim(lk.facebook),google:_trim(process.env.GOOGLE_CLIENT_ID)||_trim(lk.google),x:_trim(process.env.X_CLIENT_ID)||_trim(lk.x)};};
const loginConfigured=()=>{const lk=db.settings.loginKeys||{},ls=db.settings.loginSecrets||{};return{google:!!((_trim(process.env.GOOGLE_CLIENT_ID)||_trim(lk.google))&&(_trim(process.env.GOOGLE_CLIENT_SECRET)||_trim(ls.google)||_trim(lk.googleSecret))),x:!!((_trim(process.env.X_CLIENT_ID)||_trim(lk.x))&&(_trim(process.env.X_CLIENT_SECRET)||_trim(ls.x))),facebook:!!((_trim(process.env.FACEBOOK_APP_ID)||_trim(lk.facebook))&&(_trim(process.env.FACEBOOK_APP_SECRET)||_trim(ls.facebook)))};};
/* Owner ko secrets kabhi wapas nahi bhejte — sirf 'saved' placeholder.
   v342: server env (Render) par set secret bhi 'saved' gina jayega, warna
   Owner Panel Google/Facebook OFF dikhata tha jabke login asal mein ON tha.
   loginKeys env se merge karke bhejte hain taake Facebook App ID khaali na dikhe. */
const maskedSettings=()=>{const ls=db.settings.loginSecrets||{},lk=db.settings.loginKeys||{};return{...db.settings,loginKeys:loginKeysPublic(),loginConfigured:loginConfigured(),loginSecrets:{google:(_trim(process.env.GOOGLE_CLIENT_SECRET)||ls.google||lk.googleSecret)?'saved':'',x:(_trim(process.env.X_CLIENT_SECRET)||ls.x)?'saved':'',facebook:(_trim(process.env.FACEBOOK_APP_SECRET)||ls.facebook)?'saved':'',agora:(_trim(process.env.AGORA_APP_CERTIFICATE)||ls.agora)?'saved':''}};};
/* v129 data/perf (Koni: data ek hi server par, Android/iPhone sab smooth):
   - save() debounce 700ms + max-wait 3s (lagatar activity mein save kabhi
     starve nahi hoga) aur ASYNC atomic write (tmp+fsync+rename) — poori
     JSON file likhne se event loop/voice/chat block nahi hota.
   - saveNow() critical jagah (recharge approve, logout) synchronous atomic
     + fsync, pehle jaisa pakka. Dono ke tmp alag hain, takrao nahi.
   - Serialize se pehle halki pruning: audit/reports/recharges unbounded
     barh kar file/RAM phula dete the. Pending records kabhi nahi hatte,
     gifts/users/rooms/coins bilkul nahi chhede jate. */
let _dbVersion=0; /* catalog cache invalidation ke liye */
function pruneDbLight(){
 if((db.audit||[]).length>2000)db.audit=db.audit.slice(0,2000);
 if((db.reports||[]).length>300){const open=db.reports.filter(r=>r.status==='open');
  const done=db.reports.filter(r=>r.status!=='open').slice(-150);db.reports=[...done,...open];}
 if((db.recharges||[]).length>1500){const pend=db.recharges.filter(r=>r.status==='pending');
  const done=db.recharges.filter(r=>r.status!=='pending').slice(-1000);db.recharges=[...done,...pend];}
 if((db.exchangeRequests||[]).length>800){const pend=(db.exchangeRequests||[]).filter(r=>r.status==='pending');
  const done=(db.exchangeRequests||[]).filter(r=>r.status!=='pending').slice(-500);db.exchangeRequests=[...done,...pend];}}
let st=null,_saveDirty=false,_saveFirstAt=0,_saveWriting=false;
function _writeAtomicSync(){fs.mkdirSync(path.dirname(DATA_FILE),{recursive:true});
 const tmp=DATA_FILE+'.tmp.'+process.pid;const fd=fs.openSync(tmp,'w');
 try{fs.writeSync(fd,JSON.stringify(db));fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
 fs.renameSync(tmp,DATA_FILE);
 try{const dfd=fs.openSync(path.dirname(DATA_FILE),'r');fs.fsyncSync(dfd);fs.closeSync(dfd);}catch(_){}}
function saveNow(){clearTimeout(st);st=null;_saveDirty=false;_saveFirstAt=0;_dbVersion++;
 try{pruneDbLight();_writeAtomicSync();}catch(e){console.error(e.message)}}
function _saveAsync(){st=null;if(!_saveDirty||_saveWriting)return;
 _saveDirty=false;_saveFirstAt=0;_saveWriting=true;_dbVersion++;
 let raw;try{pruneDbLight();raw=JSON.stringify(db);}catch(e){_saveWriting=false;console.error(e.message);return;}
 const tmp=DATA_FILE+'.atmp.'+process.pid;
 fs.mkdir(path.dirname(DATA_FILE),{recursive:true},()=>{
  fs.writeFile(tmp,raw,e1=>{if(e1){_saveWriting=false;console.error(e1.message);return;}
   fs.open(tmp,'r+',(e2,fd)=>{const done=()=>{if(fd!=null)try{fs.closeSync(fd);}catch(_){}
     fs.rename(tmp,DATA_FILE,e3=>{_saveWriting=false;if(e3)console.error(e3.message);
      if(_saveDirty)save();});};
    if(e2)return done();fs.fsync(fd,()=>done());});});});}
function save(){_dbVersion++;if(!_saveFirstAt)_saveFirstAt=Date.now();_saveDirty=true;
 if(_saveWriting)return;
 const wait=Math.max(0,Math.min(700,3000-(Date.now()-_saveFirstAt)));
 clearTimeout(st);st=setTimeout(_saveAsync,wait);if(st.unref)st.unref();}
process.on('SIGTERM',()=>{saveNow();process.exit(0);});process.on('SIGINT',()=>{saveNow();process.exit(0);});
/* v171 crash-guard: koi async galti poora server na giraye (502 ki jad) — log + data save, server chalta rahe */
process.on('unhandledRejection',e=>{console.error('unhandledRejection',e&&e.message||e);try{save();}catch(_){}});
process.on('uncaughtException',e=>{console.error('uncaughtException',e&&e.stack||e);try{saveNow();}catch(_){}});
const id=()=>crypto.randomBytes(8).toString('hex'),now=()=>Date.now(),clean=(s,n)=>String(s||'').trim().slice(0,n);
function hashPw(pw){const s=crypto.randomBytes(16).toString('hex');return s+':'+crypto.scryptSync(pw,s,64).toString('hex');}
function checkPw(pw,stored){const[s,h]=String(stored||'').split(':');if(!s||!h)return false;try{return crypto.timingSafeEqual(Buffer.from(h,'hex'),crypto.scryptSync(pw,s,64));}catch(_){return false;}}
const sign=v=>crypto.createHmac('sha256',SECRET).update(v).digest('hex');
const cookie=uid=>`sk_session=${uid}.${sign(uid)}; HttpOnly; Path=/; Max-Age=${2592000}; SameSite=Lax${process.env.RENDER||process.env.NODE_ENV==='production'?'; Secure':''}`;
const sessionToken=uid=>uid+'.'+sign(uid);
/* v129 in-memory indexes: har request par db.users/db.rooms linear scan
   khatam. Size badle ya lookup miss ho to ek dafa rebuild (naya user/room,
   email/displayId change sab cover). Object references wahi hain, is liye
   mutations seedha db par asar karti hain. */
const _idx={usersById:new Map(),usersByDisplay:new Map(),usersByEmail:new Map(),roomsById:new Map(),uLen:-1,rLen:-1};
function _rebuildUserIdx(){_idx.usersById.clear();_idx.usersByDisplay.clear();_idx.usersByEmail.clear();
 for(const x of db.users||[]){if(!x)continue;if(x.id)_idx.usersById.set(x.id,x);
  if(x.displayId!=null)_idx.usersByDisplay.set(String(x.displayId),x);
  if(x.email)_idx.usersByEmail.set(String(x.email).toLowerCase(),x);}
 _idx.uLen=(db.users||[]).length;}
function _rebuildRoomIdx(){_idx.roomsById.clear();
 for(const r of db.rooms||[])if(r&&r.id)_idx.roomsById.set(r.id,r);
 _idx.rLen=(db.rooms||[]).length;}
function userById(id){if(!id)return null;
 if(_idx.uLen!==(db.users||[]).length)_rebuildUserIdx();
 let u=_idx.usersById.get(id);if(!u){_rebuildUserIdx();u=_idx.usersById.get(id);}
 return u||null;}
function userByDisplay(d){if(d==null||d==='')return null;const k=String(d);
 if(_idx.uLen!==(db.users||[]).length)_rebuildUserIdx();
 let u=_idx.usersByDisplay.get(k);if(!u){_rebuildUserIdx();u=_idx.usersByDisplay.get(k);}
 return u||null;}
function userByEmail(e){if(!e)return null;const k=String(e).toLowerCase();
 if(_idx.uLen!==(db.users||[]).length)_rebuildUserIdx();
 let u=_idx.usersByEmail.get(k);if(!u){_rebuildUserIdx();u=_idx.usersByEmail.get(k);}
 return u||null;}
function roomById(id){if(!id)return null;
 if(_idx.rLen!==(db.rooms||[]).length)_rebuildRoomIdx();
 let r=_idx.roomsById.get(id);if(!r){_rebuildRoomIdx();r=_idx.roomsById.get(id);}
 return r||null;}
function currentUser(req){const auth=String(req.headers.authorization||'');const bearer=auth.startsWith('Bearer ')?auth.slice(7):'';const m=/(?:^|;\s*)sk_session=([^;]+)/.exec(req.headers.cookie||'');const raw=bearer||(m?decodeURIComponent(m[1]):'');if(!raw)return null;const[uid,sig]=raw.split('.');if(!uid||sig!==sign(uid))return null;return userById(uid);}
const presence=new Map(); // userId -> last heartbeat (ms)
const lastMicEmojiAt=new Map(); // userId -> last mic-emoji/sticker ms (spam rokne ke liye)
const welcomeAt=new Map(); /* v204 welcome notification throttle: userId:roomId -> last ms (reconnect spam nahi) */
/* GRACE PERIOD (Koni): zara sa idhar-udhar (WhatsApp/call/minimize) ho jaye to
   banda foran offline/room-leave nahi hota — 5 minute tak online dikhta hai,
   room mein baitha nazar aata hai, mic seat bhi usi ki rehti hai. Wapas aaye
   to wahi room/seat milta hai. v122 (Koni): grace 30 minute — WhatsApp/
   minimize par ID seat par hi padi rehti hai; 30 minute se zyada gayab
   rahe tab hi offline + room se leave (ghost cleanup). Exit/Logout foran. */
const ONLINE_GRACE_MS=5*60*1000; /* v283 Koni: Keep/Back par ID mic par room me hi, jab tak Room Exit na kare left NAHI — magar banda OFFLINE ho jaye (heartbeat ~5 minute band) to ID offline, room + mic seat se nikal jaye. App zinda ho to heartbeat har 20s aata hai, is liye Keep/minimize me ID nahi nikalti */
const SERVER_BOOT_AT=now(); /* v283: deploy/restart ke baad reconnect ka waqt bhi wahi ~5 minute offline grace — us se zyada gayab ID room se nikal jayegi */
const presenceAway=new Map(); // userId -> away since (minimize/WhatsApp, seat phir bhi usi ki)
const explicitOffline=new Set(); /* Exit/Logout = foran offline, grace nahi */
/* v144 presence sach: ONLINE sirf fresh heartbeat (75s, client har 20s bhejta
   hai) — 30min seat-grace online NAHI banata, band app fake online nahi
   dikhega. Inside = room members (away seated grace mein inside, label alag).
   Ek user ke kai session/device = count phir bhi EK; ek session band ho to
   dusra fresh session online/seat bachata hai. */
const ONLINE_FRESH_MS=75*1000;
const presenceSessions=new Map(); /* userId -> Map(sessId->{ts,away}) */
function sessKey(req){const h=req&&req.headers&&req.headers['x-sk-session'];const k=String(h||'legacy').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40);return k||'legacy';}
function freshSessions(uid){const m=presenceSessions.get(uid);if(!m)return[];
 const t=now();for(const[k,v]of m)if(t-v.ts>ONLINE_FRESH_MS)m.delete(k);
 if(!m.size)presenceSessions.delete(uid);return[...m.values()];}
function touchPresence(u,persist,req,away){if(!u)return;const t=now();explicitOffline.delete(u.id);
 presence.set(u.id,t);u.lastSeen=t;
 if(!presenceSessions.has(u.id))presenceSessions.set(u.id,new Map());
 const m=presenceSessions.get(u.id),k=sessKey(req),old=m.get(k);
 m.set(k,{ts:t,away:away!=null?!!away:!!(old&&old.away)});
 if(persist)save();}
function dropSession(u,req){if(!u)return 0;const m=presenceSessions.get(u.id);
 if(m)m.delete(sessKey(req));const left=freshSessions(u.id).length;
 if(!left){presence.delete(u.id);presenceAway.delete(u.id);explicitOffline.add(u.id);u.lastSeen=now();}
 return left;}
function isOnline(u){if(!u||explicitOffline.has(u.id))return false;
 if(freshSessions(u.id).length)return true;
 const ts=presence.get(u.id)||0;return !!ts&&now()-ts<ONLINE_FRESH_MS;}
function isAwayId(uid){const f=freshSessions(uid);
 if(f.length)return f.every(x=>x.away);
 return presenceAway.has(uid)&&now()-(presence.get(uid)||0)<ONLINE_GRACE_MS;}
function send(res,code,body,type){const raw=type?body:JSON.stringify(body);
 /* v120 lag: bade JSON (catalog/rooms/profile) gzip — slow net par 5-8x halka */
 if(!type&&raw.length>2048&&/gzip/.test((res.req&&res.req.headers['accept-encoding'])||'')){
  try{const gz=require('zlib').gzipSync(raw,{level:4});
   res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Content-Encoding':'gzip','Vary':'Accept-Encoding'});return res.end(gz);}catch(_){}}
 res.writeHead(code,{'Content-Type':type||'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(raw);}
function readBody(req,limit){limit=limit||3e6;return new Promise(r=>{let s='',big=false;req.on('data',c=>{if(big)return;s+=c;if(s.length>limit){big=true;s='';}});req.on('end',()=>{if(big)return r({__tooBig:true});try{r(JSON.parse(s||'{}'))}catch(_){r({})}});req.on('error',()=>r({}));});}
// VIP/SVIP by points (recharge+gifting)
/* VIP exact screenshot prices (golds/30 days): VIP2 100000, VIP3 300000,
   VIP4 750000 (renew 600000), VIP5 1350000 (renew 1080000),
   VIP6 2100000 (renew 1640000). VIP1/VIP7 bottom bars were cut off in
   Koni's screenshots — 30000/3000000 are placeholders until he sends them. */
const VIP_PRICE=[0,30000,100000,300000,750000,1350000,2100000,3000000];
const VIP_RENEW=[0,24000,80000,240000,600000,1080000,1640000,2400000];
const VIP_DAILY=[0,150,500,2000,5000,10000,15000,20000];
const VIP_T=VIP_PRICE; // points tier = same golds
const SVIP_T=[0,400000,900000,2000000,6000000,12000000,20000000,30000000,40000000];
const SVIP_NAMES=['','Cobra','Falcon','Silver Wolf','Giant Elephant','Brown Bear','White Tiger','Lion King','Emperor Dragon'];
/* PERMANENT LEVEL (Koni): max Lv100. Lv20 tak ASAAN (25*L^2 XP:
   Lv1=25, Lv5=625, Lv10=2,500, Lv20=10,000 coins gifting), uske baad
   MUSHKIL (10,000 + 1,000*(L-20)^2: Lv30=110,000, Lv50=910,000,
   Lv80=3,610,000, Lv100=6,410,000). Level kabhi kam nahi hota —
   offline/online, logout/login, server restart, kuch bhi ho. XP/points
   sirf badhte hain; purane data mein xp kho gaya ho to lifetime giftSent
   aur stored level se restore ho jata hai (stored level 100 par cap). */
const LEVEL_MAX=100;
function xpForLevel(L){L=Math.max(0,Math.min(LEVEL_MAX,Math.floor(L)||0));
 return L<=20?25*L*L:10000+1000*(L-20)*(L-20);}
function levelFromXp(xp){let lo=0,hi=LEVEL_MAX;
 while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(xpForLevel(mid)<=xp)lo=mid;else hi=mid-1;}return lo;}
/* Gift totals hamesha online server ke gift records se derive hote hain —
   profile par level/gifted/received kabhi zero nahi atke ga, chahe purane
   data mein giftSent/giftReceived/xp fields kho gaye hon ya gift kisi aur
   raaste se aaya ho. Cache sirf tab banta hai jab naya gift record jude. */
let _giftTotalsCache={key:'',map:null};
function giftTotals(){const gs=db.gifts||[];const key=gs.length+'/'+(gs.length?gs[gs.length-1].id:'');
 if(_giftTotalsCache.map&&_giftTotalsCache.key===key)return _giftTotalsCache.map;
 const map={};const add=(k,field,cost)=>{if(!k)return;const e=map[k]=map[k]||{sent:0,received:0};e[field]+=cost;};
 for(const g of gs){const cost=Math.max(0,Number(g.cost)||0);if(!cost)continue;
  add(g.fromId,'sent',cost);if(g.fromDisplayId&&g.fromDisplayId!==g.fromId)add(g.fromDisplayId,'sent',cost);
  add(g.toId,'received',cost);if(g.toDisplayId&&g.toDisplayId!==g.toId)add(g.toDisplayId,'received',cost);}
 _giftTotalsCache={key,map};return map;}
/* FREE VIP/SVIP GRANT (Koni): Owner kisi ID ko free VIP/SVIP de sakta hai —
   permanent (expiry nahi) ya dinon ke liye, coins nahi katte. Grant alag
   fields mein hai (vipGrant/svipGrant), points inflate nahi hote taake
   Owner remove kare to level sach mein utar jaye aur leaderboard sach rahe.
   ID 1003 (MuSkAn Malik) ko Koni ne VIP7 + SVIP8 free permanent diya hai —
   startup/data-load aur nayi registration dono par idempotent apply hota hai.
   Owner panel se remove karne par freeGrantRevoked lag jata hai taake
   restart par grant zabardasti wapas na aaye. */
const FREE_VIP_GRANTS=[{displayId:'1003',vip:7,svip:8},{displayId:'1014',vip:7,svip:8,frame:'frame-golden-winged-crown'},{displayId:'1118',vip:7,svip:8,frame:'golden-winged-crown',coins:20000,nameMatch:'ayaan'},{displayId:'1018',vip:7,svip:8}]; /* v306 Pathan 1014; v389 Ayaan 1118 VIP7+SVIP8 permanent + pyara frame + 20,000 coins Owner ki taraf se (Koni) — nameMatch guard: naam Ayaan na ho to grant nahi */
/* v231 CO-OWNER (Koni): Muskan 1003 ko har authority, sirf Owner 1111 se
   thodi kam — Super Admin se upar. Gifting/Mall/entry/frame/theme/games
   sab free unlimited (coins nahi katte), room settings/theme/mode/mic
   lock/mute/kick/admin banana sab. Owner panel/PIN/payment numbers aur
   Owner ko kick/mute/ban NAHI — woh sirf Owner 1111 ka hai. */
const CO_OWNER_ID='1003';
const isCoOwner=u=>!!u&&u.displayId===CO_OWNER_ID;
const freeAll=u=>!!u&&(u.role==='owner'||isCoOwner(u)); /* coins kabhi nahi katte */
function grantLevel(g,max){if(!g)return 0;const lv=Math.max(0,Math.min(max,Math.floor(Number(g.level)||0)));
 return (g.permanent||(g.until&&g.until>now()))?lv:0;}
function applyVipGrant(u,{vip=0,svip=0,permanent=true,days=0,by='owner',source='owner-panel'}={}){
 if(!u||u.role==='owner')return false;let changed=false;
 const mk=(lv,max)=>({level:Math.max(0,Math.min(max,Math.floor(Number(lv)||0))),
  permanent:!!permanent,until:permanent?0:now()+Math.max(1,Math.floor(Number(days)||30))*864e5,
  free:true,by,source,at:now()});
 if(vip>0){const g=mk(vip,7);const cur=grantLevel(u.vipGrant,7);
  if(g.level>cur||(g.permanent&&!(u.vipGrant&&u.vipGrant.permanent))){u.vipGrant=g;changed=true;}}
 if(svip>0){const g=mk(svip,8);const cur=grantLevel(u.svipGrant,8);
  if(g.level>cur||(g.permanent&&!(u.svipGrant&&u.svipGrant.permanent))){u.svipGrant=g;changed=true;}}
 if(changed){/* Frame pehli baar lagta hai; baad mein user khud frameOff se
    utaare to grant dobara apply hone par frame zabardasti wapas nahi aata. */
  u.equipped=u.equipped||{};
  u.equipped['VIP Frame']=svip>0?'SVIP'+Math.min(8,svip):'VIP'+Math.min(7,vip);
  delete u.equipped.frameOff;delete u.freeGrantRevoked;}
 return changed;}
function applyFreeVipGrants(){let changed=false;
 for(const fg of FREE_VIP_GRANTS){const u=db.users.find(x=>x.displayId===fg.displayId&&(!fg.nameMatch||String(x.name||'').toLowerCase().includes(fg.nameMatch)));
  if(u&&!u.freeGrantRevoked&&applyVipGrant(u,{vip:fg.vip,svip:fg.svip,permanent:true,by:'1111',source:'koni-free-grant'}))changed=true;
  /* v389 coins gift ek baar hi (flag), dobara restart par nahi */
  if(u&&fg.coins&&!u.freeCoinsGrantV389){u.coins=(u.coins||0)+fg.coins;u.freeCoinsGrantV389=fg.coins;changed=true;}
  /* v306 premium frame ek baar equip; baad mein user khud badle/utaare to zabardasti wapas nahi */
  if(u&&fg.frame&&!u.freeFrameGrantV306){u.inventory=u.inventory||[];if(!u.inventory.includes(fg.frame))u.inventory.push(fg.frame);
   u.equipped=u.equipped||{};u.equipped.Frame=fg.frame;delete u.equipped.frameOff;u.freeFrameGrantV306=fg.frame;changed=true;}}
 /* v391: Owner 1111 + Muskan 1003 ko SVIP8 parda default equip (ek baar,
    agar koi Profile Effect equipped nahi) — baad mein khud badlein to waisa rahe */
 for(const u of db.users){if((u.role==='owner'||u.displayId==='1111'||u.displayId==='1003')&&!u.pardaDefaultV391){u.equipped=u.equipped||{};if(!u.equipped['Profile Effects'])u.equipped['Profile Effects']='pbg-svip8-dragon-throne';u.inventory=u.inventory||[];if(!u.inventory.includes('pbg-svip8-dragon-throne'))u.inventory.push('pbg-svip8-dragon-throne');u.pardaDefaultV391=1;changed=true;}}
 for(const u of db.users){if((u.role==='owner'||u.displayId==='1111')&&(u.picture!=='/assets/logo.png'||u.customDp)){u.picture='/assets/logo.png';u.customDp=false;changed=true;}} /* v394 Koni: meri wali DP hata do */
 if(changed)saveNow();return changed;}
function levels(u){const gt=giftTotals();const mine=gt[u.id]||gt[u.displayId]||{sent:0,received:0};
 u.giftSent=Math.max(0,Number(u.giftSent)||0,mine.sent);
 u.giftReceived=Math.max(0,Number(u.giftReceived)||0,mine.received);
 if(u.role==='owner'){u.vip=7;u.svip=8;u.level=LEVEL_MAX;
  u.xp=Math.max(Number(u.xp)||0,u.giftSent,xpForLevel(LEVEL_MAX));return;}
 const storedLv=Math.min(LEVEL_MAX,Math.max(0,Math.floor(Number(u.level)||0)));
 /* LEVEL RULE (Koni v87): level SIRF bhejne wale ka badhta hai — jisko
    gift mile usko diamonds/gift-wall/received milta hai, level nahi.
    Purana level FREEZE hai, kabhi kam nahi hota (permanent promise):
    pehli baar purana XP (sent+received wala) xpFrozen mein snapshot,
    uske baad XP = frozen + sirf nayi sending. Gift handlers receiver
    par pehle levels() chalate hain taake naya gift freeze mein na ghuse. */
 if(u.xpFrozen==null){u.xpFrozen=Math.max(0,Number(u.xp)||0,u.giftSent+u.giftReceived,xpForLevel(storedLv));u.xpSentBase=u.giftSent;}
 const senderXp=(Number(u.xpFrozen)||0)+Math.max(0,u.giftSent-(Number(u.xpSentBase)||0));
 u.xp=Math.max(0,Number(u.xp)||0,senderXp,xpForLevel(storedLv));
 u.points=Math.max(0,Number(u.points)||0,Number(u.giftSent)||0);
 const bought=(u.vipUntil&&u.vipUntil>now())?(u.vipBought||0):0;
 u.vip=Math.max(bought,grantLevel(u.vipGrant,7),VIP_T.reduce((a,t,i)=>(u.points||0)>=t?i:a,0));
 u.svip=Math.max(grantLevel(u.svipGrant,8),SVIP_T.reduce((a,t,i)=>(u.points||0)>=t?i:a,0));
 u.level=Math.min(LEVEL_MAX,Math.max(storedLv,levelFromXp(u.xp)));}

applyFreeVipGrants(); /* ID 1003 VIP7+SVIP8 free permanent — data load par */
/* ===== CP (Couple Partner) — poora process (Koni 2026-12-21) =====
   Proposal -> partner Accept/Reject -> bond. Ek banda, ek hi CP.
   CP level: Lv1 se shuru, CP gifts (poore coins points) + partner ko
   koi bhi gift (coins/10 intimacy) se badhta hai. Threshold HARD (Koni): Lv2=2,000 Lv3=6,000 Lv4=15,000 Lv5=35,000
   Lv6=75,000 Lv7=150,000 Lv8=300,000 Lv9=600,000 Lv10=1,200,000 MAX.
   Level bada = dil bada, rang rich, shining zyada, upar wings (par). Bond/level/intimacy
   persistent disk par rehte hain, logout/restart se nahi jate. */
const CP_MAX_LEVEL=10; /* Koni: CP Lv10 full max, upar ke level HARD */
const CP_LEVEL_POINTS=[0,0,2000,6000,15000,35000,75000,150000,300000,600000,1200000];
const cpPointsForLevel=L=>CP_LEVEL_POINTS[Math.max(1,Math.min(CP_MAX_LEVEL,L))]||0;
function cpLevelFromPoints(p){let L=1;while(L<CP_MAX_LEVEL&&cpPointsForLevel(L+1)<=p)L++;return L;}
function cpBondOf(userId){return (db.cpBonds||[]).find(b=>b.aId===userId||b.bId===userId)||null;}
function cpPartnerId(bond,userId){return bond?(bond.aId===userId?bond.bId:bond.aId):null;}
function cpLite(userId){const bond=cpBondOf(userId);if(!bond)return null;
 return{partnerId:cpPartnerId(bond,userId),level:cpLevelFromPoints(bond.points||0),points:bond.points||0};}
function cpViewFor(userId){const bond=cpBondOf(userId);if(!bond)return null;
 const pid=cpPartnerId(bond,userId),p=userById(pid);if(p)levels(p);
 const pts=bond.points||0,lv=cpLevelFromPoints(pts);
 const lo=cpPointsForLevel(lv),hi=lv>=CP_MAX_LEVEL?lo:cpPointsForLevel(lv+1);
 return{id:bond.id,level:lv,points:pts,intimacy:pts,since:bond.at,
  days:Math.max(1,Math.floor((now()-bond.at)/86400000)+1),
  levelPoints:lo,nextLevelPoints:hi,
  progress:lv>=CP_MAX_LEVEL?100:Math.max(0,Math.min(100,Math.round((pts-lo)/Math.max(1,hi-lo)*100))),
  partner:p?{id:p.id,displayId:p.displayId,name:p.name,picture:dpUrl(p),customDp:!!p.customDp,
   role:p.role,vip:p.vip||0,svip:p.svip||0,level:p.level||0,online:isOnline(p)}:null};}
function cpRequestView(r){const from=userById(r.fromId),to=userById(r.toId);
 const lite=x=>x?{id:x.id,displayId:x.displayId,name:x.name,picture:dpUrl(x),customDp:!!x.customDp,level:(levels(x),x.level),online:isOnline(x)}:null;
 return{id:r.id,status:r.status,at:r.at,from:lite(from),to:lite(to)};}
function cpStateFor(u){if(!u)return{cp:null,incoming:[],outgoing:[]};
 return{cp:cpViewFor(u.id),
  incoming:(db.cpRequests||[]).filter(r=>r.toId===u.id&&r.status==='pending').map(cpRequestView),
  outgoing:(db.cpRequests||[]).filter(r=>r.fromId===u.id&&r.status==='pending').map(cpRequestView)};}
/* CP proposal PM (Koni): proposal partner ke Private Message mein jata hai —
   Chat tab -> sender ka naam -> card par Accept/Reject. Friend hona zaroori
   nahi, warna partner proposal dekh hi nahi sakta. Purane pending proposals
   (v81 se pehle bheje hue) bhi PM mein backfill ho jate hain. */
function pushCpPm(fromId,toId,request,kind,text,at){
 db.privateMessages=db.privateMessages||[];
 const msg={id:id(),cid:null,fromId,toId,type:'cp',cpKind:kind,
  cpRequestId:request?request.id:null,text,at:at||now(),readAt:null};
 db.privateMessages.push(msg);
 if(db.privateMessages.length>5000)db.privateMessages=db.privateMessages.slice(-5000);
 return msg;}
function ensureCpProposalPms(){let changed=false;
 const have=new Set();for(const m of db.privateMessages||[])
  if(m.type==='cp'&&m.cpKind==='proposal'&&m.cpRequestId)have.add(m.cpRequestId);
 for(const r of db.cpRequests||[]){if(r.status!=='pending')continue;
  if(!have.has(r.id)){const from=userById(r.fromId);
   /* Backfill PM ka time NOW rakho — purana r.at hota to inbox mein row
      neeche dab jati thi aur partner ko proposal nazar hi nahi aata tha. */
   pushCpPm(r.fromId,r.toId,r,'proposal',
    '💞 CP Proposal — '+(from?from.name:'Member')+' aapko CP partner banana chahta hai');
   changed=true;}}
 if(changed)save();return changed;}
function cpPmView(m){if(!m||m.type!=='cp')return m;
 const r=(db.cpRequests||[]).find(x=>x.id===m.cpRequestId);
 return{...m,cpStatus:r?r.status:(m.cpKind==='proposal'?'pending':m.cpKind)};}
/* DIRECT CP (Koni order): Sahil Khan 1111 <-> MuSkAn Malik 1003 CP seedha
   FULL Lv10 MAX lagta hai — Muskan ko Accept ki mehnat nahi. Idempotent:
   bond pehle se ho to level/intimacy rehta hai (Lv10 se kam ho to MAX tak
   badh jata hai, Koni ki marzi). Koi ek kisi aur ke saath CP mein ho to
   woh bond chup-chaap nahi tootta — conflict report hota hai. Break CP /
   Owner remove par revoked flag lagta hai, restart par seed wapas nahi aata;
   Owner panel se dobara direct CP lag sakta hai. */
const DIRECT_CP_SEEDS=[{a:'1111',b:'1003',level:10}];
const cpPairKey=(a,b)=>[String(a),String(b)].sort().join(':');
function cpExistingIntimacy(aId,bId){let pts=0;
 for(const g of db.gifts||[]){if(!((g.fromId===aId&&g.toId===bId)||(g.fromId===bId&&g.toId===aId)))continue;
  const cat=(typeof GIFTS!=='undefined'?GIFTS:[]).find(x=>x.name===g.gift||x.id===g.giftId);
  pts+=(cat&&cat.cat==='CP')?(Number(g.cost)||0):Math.floor((Number(g.cost)||0)/10);}
 for(const r of db.relationships||[])if((r.fromId===aId&&r.toId===bId)||(r.fromId===bId&&r.toId===aId))pts+=Number(r.points)||0;
 return pts;}
function setDirectCp(a,b,level,source){
 if(!a||!b||a.id===b.id)return{ok:false,error:'Do alag member chunein'};
 const lv=Math.max(1,Math.min(CP_MAX_LEVEL,Math.floor(Number(level)||1)));
 const bondA=cpBondOf(a.id),bondB=cpBondOf(b.id);
 if(bondA&&bondA===bondB){let changed=false;const need=cpPointsForLevel(lv);
  if((bondA.points||0)<need){bondA.points=need;changed=true;}
  if(!bondA.direct){bondA.direct=true;changed=true;}
  for(const x of db.cpRequests||[])if(x.status==='pending'&&((x.fromId===a.id&&x.toId===b.id)||(x.fromId===b.id&&x.toId===a.id))){x.status='accepted';x.respondedAt=now();changed=true;}
  if(changed){pushCpPm(a.id,b.id,null,'accepted','💞 CP lag gaya — '+a.name+' ❤️ '+b.name+', CP Lv'+cpLevelFromPoints(bondA.points)+(cpLevelFromPoints(bondA.points)>=10?' MAX 👑':''));
   saveNow();broadcastCpRooms([a.id,b.id],null);}
  return{ok:true,bond:bondA,existing:true,level:cpLevelFromPoints(bondA.points)};}
 if(bondA||bondB)return{ok:false,conflict:true,
  error:(bondA?a.name:b.name)+' ka CP pehle se kisi aur ke saath hai — woh bond nahi toda gaya'};
 const bond={id:id(),aId:a.id,bId:b.id,points:Math.max(cpExistingIntimacy(a.id,b.id),cpPointsForLevel(lv)),at:now(),direct:true,source:source||'direct'};
 db.cpBonds=db.cpBonds||[];db.cpBonds.push(bond);
 let acceptedReq=null;
 for(const x of db.cpRequests||[]){if(x.status!=='pending')continue;
  if((x.fromId===a.id&&x.toId===b.id)||(x.fromId===b.id&&x.toId===a.id)){x.status='accepted';x.respondedAt=now();acceptedReq=x;}
  else if(x.fromId===a.id||x.toId===a.id||x.fromId===b.id||x.toId===b.id)x.status='cancelled';}
 const lvl=cpLevelFromPoints(bond.points);
 pushCpPm(a.id,b.id,acceptedReq,'accepted','💞 CP lag gaya — '+a.name+' ❤️ '+b.name+', CP Lv'+lvl+(lvl>=10?' MAX 👑':''));
 saveNow();broadcastCpRooms([a.id,b.id],'💞 '+a.name+' aur '+b.name+' ab CP partners hain! CP Lv'+lvl+(lvl>=10?' MAX 👑':''));
 return{ok:true,bond,created:true,level:lvl};}
function ensureDirectCpSeeds(){const out=[];
 for(const seed of DIRECT_CP_SEEDS){const key=cpPairKey(seed.a,seed.b);
  if((db.cpDirectRevoked||[]).includes(key)){out.push({key,revoked:true});continue;}
  const a=userByDisplay(seed.a),b=userByDisplay(seed.b);
  if(!a||!b){out.push({key,waiting:true});continue;}
  out.push({key,...setDirectCp(a,b,seed.level,'koni-direct-seed')});}
 return out;}
/* Proposal visibility repair: har relevant fetch (me/presence/inbox/cp)
   par direct seed + pending proposal PM backfill — proposal kahin atke na. */
/* v132: repair har presence/me/inbox par poora scan karta tha — ab 30s
   mein ek dafa (startup par force). Proposal PM waise bhi bhejte waqt
   seedha push hota hai, ye sirf purane pending ka backfill hai. */
let _repairAt=0;
function repairCpVisibility(force){const t=now();
 if(!force&&t-_repairAt<30000)return;_repairAt=t;
 try{ensureDirectCpSeeds();}catch(e){console.error('direct cp',e.message);}
 try{ensureCpProposalPms();}catch(e){console.error('cp pm',e.message);}}
function broadcastCpRooms(userIds,text){for(const room of db.rooms||[]){
  if(!(room.members||[]).some(m=>userIds.includes(m.userId)))continue;
  try{pairCpSeats(room,null,true);broadcast(room.id,'room',roomView(room));if(text)broadcast(room.id,'party',{tool:'CP',text,by:'Sahil Khan'});}catch(_){}}}
/* CP gift partner ko = poore coins CP points; partner ko koi bhi gift =
   coins/10 intimacy. CP gift ghair-partner ko bhi ja sakta hai (gift
   wall/effect waisa hi), magar CP level sirf partner gifts se badhta hai. */
function applyCpGift(sender,recv,gift,cost){if(!sender||!recv||sender.id===recv.id)return null;
 const bond=cpBondOf(sender.id);const isCpGift=gift.cat==='CP'||/^pyara-song/.test(gift.id||''); /* v169 CP gifts khatam — Pyara Song partner ko full CP points */
 if(!bond||cpPartnerId(bond,sender.id)!==recv.id)
  return isCpGift?{cpGift:true,partner:false}:null;
 const before=cpLevelFromPoints(bond.points||0);
 bond.points=(bond.points||0)+(isCpGift?cost:Math.floor(cost/10));
 bond.lastGiftAt=now();const after=cpLevelFromPoints(bond.points);
 return{cpGift:isCpGift,partner:true,level:after,points:bond.points,
  levelUp:after>before?{from:before,to:after}:null};}
/* v132 follow index: followers/following Sets ek dafa bante hain, sirf
   jab users ki tadaad ya total following badle tab rebuild. Pehle har
   5s par poora scan + har pub() mein friends ke liye includes() scan tha
   — inbox ke 80 bande = 80 bhaari pub() = Loading friends atka hua. */
let _followIdx={key:'',followers:new Map(),following:new Map(),counts:new Map()};
function followIndex(){let total=0;for(const x of db.users||[])total+=(x.following||[]).length;
 const key=(db.users||[]).length+'/'+total;
 if(_followIdx.key===key)return _followIdx;
 const followers=new Map(),following=new Map(),counts=new Map();
 for(const x of db.users||[]){const set=new Set(x.following||[]);following.set(x.id,set);
  for(const f of set){if(!followers.has(f))followers.set(f,new Set());followers.get(f).add(x.id);
   counts.set(f,(counts.get(f)||0)+1);}}
 _followIdx={key,followers,following,counts};return _followIdx;}
function followerCounts(){return followIndex().counts;}
const SEAT_PACK=['diamond-mic','red-diamond','gold-diamond','purple-diamond','black-diamond']; /* v291 Koni FINAL diamond seat designs: Diamond Mic barqarar + Red/Gold/Purple/Black Diamond (white diamond upar), baaki 5 premium khatm */
const SEAT_REMOVED_V291=['royal-golden-crown','golden-wings','lion-king','vip-elite','phoenix'];
const SEAT_STYLES=['royal','golden','emerald','sapphire','rose',...SEAT_PACK];
/* v203 Koni correction: YouTube wali Royal Red seat default FREE
   hai, uske ilawa 4 premium seats LOCKED — coins se unlock hongi. Owner (1111) ke liye sab FREE, baaki sab ke
   liye coins katega, ek dafa unlock = hamesha ki. Prices Owner
   Panel se badal sakta hai (settings.seatStylePrices). */
const SEAT_STYLE_PRICES={royal:0,golden:10000,emerald:6000,sapphire:8000,rose:6000,'diamond-mic':35000,'red-diamond':38000,'gold-diamond':45000,'purple-diamond':40000,'black-diamond':42000}; /* v291: 5 simple lock + 5 diamond premium, starting prices Owner Panel se, Owner/Muskan free */
function seatStylePrice(k){const o=(db.settings&&db.settings.seatStylePrices)||{};
 const v=o[k]!=null?parseInt(o[k],10):SEAT_STYLE_PRICES[k];
 return Number.isFinite(v)&&v>=0?v:(SEAT_STYLE_PRICES[k]||0);}
function seatStylePrices(){const o={};for(const k of SEAT_STYLES)o[k]=seatStylePrice(k);return o;}
function seatStyleOwned(u,k){if(!u)return k==='royal'||!seatStylePrice(k);
 return k==='royal'||!seatStylePrice(k)||freeAll(u)||(u.inventory||[]).includes('seat-'+k)||(u.inventory||[]).includes('mic-'+k)||(k==='diamond-mic'&&SEAT_REMOVED_V291.some(x=>(u.inventory||[]).includes('seat-'+x)||(u.inventory||[]).includes('mic-'+x)));} /* v291 hataye design ka unlock Diamond Mic par migration, dobara coins nahi */
function seatStylesOwned(u){return SEAT_STYLES.filter(k=>seatStyleOwned(u,k));}
function seatStyleOf(u){if(!u)return'royal';if(SEAT_REMOVED_V291.includes(u.seatStyle))return'diamond-mic';if(SEAT_STYLES.includes(u.seatStyle)&&seatStyleOwned(u,u.seatStyle))return u.seatStyle;
 return'royal';} /* v291: hataya premium design lagaya tha to Diamond Mic par migration */
/* v221 Koni Premium Mic Themes: 4 selectable mic-seat themes, DP centre
   saaf, frame+glow DP ke gird, bolne par sound-wave (client). Neon FREE
   sab ke liye, baaki premium coins-unlock ek dafa permanent, Owner free.
   Prices Owner Panel se (settings.micThemePrices). Room theme se alag. */
const MIC_THEMES=[
 {key:'golden-vip',name:'Golden VIP',img:'assets/mic-themes/mic-golden-vip.webp',price:15000,color:'#f5c542',premium:1},
 {key:'diamond',name:'Diamond',img:'assets/mic-themes/mic-diamond.webp',price:20000,color:'#bfe3ff',premium:1},
 {key:'royal-fire',name:'Royal Fire',img:'assets/mic-themes/mic-royal-fire.webp',price:25000,color:'#fb923c',premium:1},
 {key:'emperor-crown',name:'Emperor Crown',img:'assets/mic-themes/mic-emperor-crown.webp',price:30000,color:'#f59e0b',premium:1},
 {key:'diamond-royal',name:'Diamond Royal',img:'assets/mic-themes/mic-diamond-royal.webp',price:28000,color:'#60a5fa',premium:1},]; /* v292 Koni: 20 FREE Professional mic themes kachra khatm, sirf neeche wale 5 VIP premium. Free theme lagaya tha to micThemeOf '' = none/default, koi charge nahi */
function micThemePrice(k){const t=MIC_THEMES.find(x=>x.key===k);if(!t)return 0;
 const o=(db.settings&&db.settings.micThemePrices)||{};
 const v=o[k]!=null?parseInt(o[k],10):t.price;
 return Number.isFinite(v)&&v>=0?v:t.price;}
function micThemePrices(){const o={};for(const t of MIC_THEMES)o[t.key]=micThemePrice(t.key);return o;}
function micThemeOwned(u,k){const t=MIC_THEMES.find(x=>x.key===k);if(!t)return false;
 return !micThemePrice(k)||(u&&(freeAll(u)||(u.inventory||[]).includes('mic-'+k)));}
function micThemesOwned(u){return MIC_THEMES.filter(t=>micThemeOwned(u,t.key)).map(t=>t.key);}
function micThemeOf(u){return u&&MIC_THEMES.some(t=>t.key===u.micTheme)&&micThemeOwned(u,u.micTheme)?u.micTheme:'';} /* v202: 5 pyari seat types, banda khud change kare, har room mein wahi; locked premium bina unlock kabhi nahi dikhegi */

/* v337 Tribe shining agency identity (Koni): jo Tribe/agency design
   purchase karega, uske har member par shining Tribe badge chamkega —
   profile, mic seat, chat, leaderboard — saaf pehchan kis agency ka
   banda hai. Owner 1111 ke liye khususi Sahil Royal colour (deep
   purple + magenta + gold), sirf Owner ki Tribe ke liye, koi aur
   purchase nahi kar sakta. Prices starting hain, Owner Panel
   settings.tribeDesignPrices se badal sakte hain. */
const TRIBE_DESIGNS=[
 {key:'sahil-royal',name:'Sahil Royal',price:0,exclusive:'owner',colors:['#2e1065','#a21caf','#f59e0b'],glow:'rgba(232,121,249,.95)',text:'#fff7cc'},
 {key:'royal-gold',name:'Royal Gold',price:5000,colors:['#92400e','#f59e0b','#fff7cc'],glow:'rgba(255,190,0,.95)',text:'#451a03'},
 {key:'emerald-shine',name:'Emerald Shine',price:8000,colors:['#064e3b','#10b981','#a7f3d0'],glow:'rgba(52,211,153,.95)',text:'#ecfdf5'},
 {key:'sapphire-shine',name:'Sapphire Shine',price:10000,colors:['#172554','#2563eb','#7dd3fc'],glow:'rgba(56,189,248,.95)',text:'#eff6ff'},
 {key:'ruby-shine',name:'Ruby Shine',price:12000,colors:['#4c0519','#e11d48','#fda4af'],glow:'rgba(251,113,133,.95)',text:'#fff1f2'},
 {key:'violet-shine',name:'Violet Shine',price:15000,colors:['#3b0764','#7c3aed','#e9d5ff'],glow:'rgba(167,139,250,.95)',text:'#faf5ff'},
 {key:'rose-diamond',name:'Rose Diamond',price:20000,colors:['#500724','#ec4899','#fbcfe8'],glow:'rgba(244,114,182,.95)',text:'#fdf2f8'}];
function tribeDesignPrice(k){const d=TRIBE_DESIGNS.find(x=>x.key===k);if(!d)return 0;
 const o=(db.settings&&db.settings.tribeDesignPrices)||{};
 const v=o[k]!=null?parseInt(o[k],10):d.price;
 return Number.isFinite(v)&&v>=0?v:d.price;}
function tribeDesignView(k){const d=TRIBE_DESIGNS.find(x=>x.key===k);if(!d)return null;
 return{key:d.key,name:d.name,price:tribeDesignPrice(k),exclusive:d.exclusive||'',colors:d.colors,glow:d.glow,text:d.text};}
function tribeDesignsView(){return TRIBE_DESIGNS.map(d=>tribeDesignView(d.key));}
function tribeOwnerIsAppOwner(tr){const o=tr&&userById(tr.ownerId);return !!(o&&(o.role==='owner'||o.displayId==='1111'));}
function tribeDesignKey(tr){if(!tr)return '';
 if(tribeOwnerIsAppOwner(tr))return 'sahil-royal'; /* Owner ki Tribe hamesha khususi colour */
 return TRIBE_DESIGNS.some(d=>d.key===tr.design&&!d.exclusive)?tr.design:'';}

/* v338/v339 Tribe level + rewards (Koni): har Tribe Lv1 se shuru.
   Members join/sign-up aur roz ke member check-in se XP badhta hai;
   host/agency owner ka daily check-in zyada XP deta hai. Har level par
   pyara FREE gift (Bag credit, bhejne par coins nahi) + FREE entry
   reward milta hai. v340 (Koni): sab Tribe Lv1 se shuru, MAX level
   Lv100 show hoga; Owner ki Tribe hamesha Lv100 MAX FULL. */
const TRIBE_LEVEL_XP=[0,30,80,160,300,500,800,1200,1800,2600];
const TRIBE_LEVEL_MAX=100;
function xpForTribeLevel(lv){lv=Math.max(1,Math.min(TRIBE_LEVEL_MAX,Math.floor(lv)||1));
 if(lv<=TRIBE_LEVEL_XP.length)return TRIBE_LEVEL_XP[lv-1];
 const n=lv-10;return 2600+n*400+n*n*25;}
const TRIBE_REWARDS=[
 {level:1,giftId:'rose',giftQty:5,entryId:'entry-crystal-carriage'},
 {level:2,giftId:'pyara-song',giftQty:1,entryId:'entry-royal-swan'},
 {level:3,giftId:'gift-crystal-diamond-ring',giftQty:1,entryId:'entry-unicorn'},
 {level:4,giftId:'gift-golden-fireworks',giftQty:1,entryId:'entry-golden-deer'},
 {level:5,giftId:'pyara-song-2',giftQty:1,entryId:'entry-pegasus-wings'},
 {level:6,giftId:'gift-crystal-diamond-ring',giftQty:1,entryId:'entry-celestial-cloud'},
 {level:7,giftId:'gift-ruby-diamond-ring',giftQty:1,entryId:'entry-royal-crown'},
 {level:8,giftId:'gift-royal-lion-roar',giftQty:1,entryId:'entry-thunder-tiger'},
 {level:9,giftId:'gift-golden-fireworks',giftQty:1,entryId:'entry-twin-dragon'},
 {level:10,giftId:'gift-royal-lion-roar',giftQty:2,entryId:'svga-flaming-supercar'}];
function tribeXp(tr){if(!tr)return 0;if(tribeOwnerIsAppOwner(tr))return xpForTribeLevel(TRIBE_LEVEL_MAX);
 return Math.max(0,Math.floor(Number(tr.xp)||0),Math.max(0,((tr.members||[]).length-1)*20));}
function tribeLevel(tr){if(tribeOwnerIsAppOwner(tr))return TRIBE_LEVEL_MAX;const xp=tribeXp(tr);let lv=1;for(let i=2;i<=TRIBE_LEVEL_MAX;i++){if(xp>=xpForTribeLevel(i))lv=i;else break;}return lv;}
function tribeRewardView(r,viewer,tr){const gift=(typeof GIFTS!=='undefined'?GIFTS:[]).find(g=>g.id===r.giftId);
 const entry=(typeof MALL!=='undefined'?MALL:[]).find(x=>x.id===r.entryId);
 const claimed=!!(viewer&&tr&&(viewer.tribeRewardsClaimed||[]).includes(tr.id+':'+r.level));
 return{level:r.level,giftId:r.giftId,giftName:gift?gift.name:r.giftId,giftQty:r.giftQty,
  entryId:r.entryId,entryName:entry?entry.name:r.entryId,claimed,
  unlocked:tribeLevel(tr)>=r.level};}
function tribeLevelView(tr,viewer){const xp=tribeXp(tr),level=tribeLevel(tr);
 const nextXp=xpForTribeLevel(Math.min(TRIBE_LEVEL_MAX,level+1));
 const curXp=xpForTribeLevel(level);
 return{level,levelStart:1,levelMax:TRIBE_LEVEL_MAX,xp,nextXp,levelFull:level>=TRIBE_LEVEL_MAX,
  progress:level>=TRIBE_LEVEL_MAX?100:Math.max(0,Math.min(100,Math.round((xp-curXp)*100/Math.max(1,nextXp-curXp)))),
  rewards:TRIBE_REWARDS.map(r=>tribeRewardView(r,viewer,tr))};}
function tribeAddXp(tr,amount){if(!tr||tribeOwnerIsAppOwner(tr))return tribeLevel(tr);
 tr.xp=tribeXp(tr)+Math.max(0,Math.floor(amount)||0);return tribeLevel(tr);}
function tribeGiftFreeQty(u,giftId,qty){const credits=(u&&u.tribeGiftCredits)||{};
 return Math.max(0,Math.min(qty,Math.floor(Number(credits[giftId])||0)));}
function tribeConsumeGiftCredits(u,giftId,qty){if(!qty)return;u.tribeGiftCredits=u.tribeGiftCredits||{};
 u.tribeGiftCredits[giftId]=Math.max(0,(Math.floor(Number(u.tribeGiftCredits[giftId])||0)-qty));
 if(!u.tribeGiftCredits[giftId])delete u.tribeGiftCredits[giftId];}
function tribeView(tr,viewer){if(!tr)return null;const dk=tribeDesignKey(tr);
 return{id:tr.id,name:tr.name,ownerId:tr.ownerId,ownerName:tr.ownerName,
  members:tr.members||[],memberCount:(tr.members||[]).length,at:tr.at||0,
  designKey:dk,design:dk?tribeDesignView(dk):null,...tribeLevelView(tr,viewer),
  ownedDesigns:tr.ownedDesigns||[],ownerSpecial:dk==='sahil-royal',
  mine:!!(viewer&&(tr.members||[]).includes(viewer.id)),
  isOwner:!!(viewer&&tr.ownerId===viewer.id),
  active:!!(viewer&&viewer.tribeId===tr.id)};}
function tribeOf(u){if(!u)return null;const tribes=db.tribes||[];
 if(u.role==='owner'||u.displayId==='1111'){
  const own=tribes.find(t=>t.ownerId===u.id);
  if(own)return own;
  /* Owner ki pehchan hamesha: apni Tribe banane se pehle bhi khususi
     Sahil Royal badge profile/seat par chamkega. */
  return{id:'',name:'Sahil Khan Tribe',ownerId:u.id,ownerName:u.name,members:[u.id],design:'sahil-royal',virtual:true};}
 if(u.tribeId){const act=tribes.find(t=>t.id===u.tribeId&&(t.members||[]).includes(u.id));if(act)return act;}
 return tribes.find(t=>(t.members||[]).includes(u.id))||null;}
function tribeBadgeOf(u){const tr=tribeOf(u);if(!tr)return null;const dk=tribeDesignKey(tr);
 if(!dk)return{id:tr.id,name:tr.name,ownerId:tr.ownerId,ownerName:tr.ownerName,memberCount:(tr.members||[]).length,designKey:'',design:null,ownerSpecial:false,level:tribeLevel(tr),levelMax:TRIBE_LEVEL_MAX,levelFull:tribeLevel(tr)>=TRIBE_LEVEL_MAX};
 return{id:tr.id,name:tr.name,ownerId:tr.ownerId,ownerName:tr.ownerName,
  memberCount:(tr.members||[]).length,designKey:dk,design:tribeDesignView(dk),
  ownerSpecial:dk==='sahil-royal',level:tribeLevel(tr),levelMax:TRIBE_LEVEL_MAX,levelFull:tribeLevel(tr)>=TRIBE_LEVEL_MAX};}
function broadcastTribeRooms(tr){const ids=new Set((tr&&tr.members)||[]);
 for(const r of db.rooms||[])if((r.members||[]).some(m=>ids.has(m.userId)))
  try{broadcast(r.id,'room',roomView(r));}catch(_){}}
function pub(u){if(!u)return null;levels(u);const _fc=followerCounts();return{id:u.id,displayId:u.displayId,name:u.name,coins:u.role==='owner'?'∞':u.coins,
 diamonds:u.diamonds||0,role:u.role,coOwner:isCoOwner(u),vip:u.vip,svip:u.svip,level:u.level,guest:!!u.guest,points:u.points||0,vipUntil:u.vipUntil||0,vipBought:u.vipBought||0,vipGrant:u.vipGrant||null,svipGrant:u.svipGrant||null,
 picture:(u.role==='owner'||u.displayId==='1111')?'/assets/logo.png':(u.picture||''),seatStyle:seatStyleOf(u),seatStylesOwned:seatStylesOwned(u),seatStylePrices:seatStylePrices(),micTheme:micThemeOf(u),micThemesOwned:micThemesOwned(u),micThemePrices:micThemePrices(),inventory:u.inventory||[],tribeGiftCredits:u.tribeGiftCredits||{},equipped:u.equipped||{},following:u.following||[],online:isOnline(u),away:isAwayId(u.id),lastSeen:presence.get(u.id)||u.lastSeen||0,followersCount:_fc.get(u.id)||0,followingCount:(u.following||[]).length,friendsCount:(()=>{const fi=followIndex(),fol=fi.followers.get(u.id);if(!fol)return 0;let n=0;for(const id of (u.following||[]))if(fol.has(id))n++;return n;})(),blocked:!!u.blocked,roomMuteUntil:u.roomMuteUntil||0,roomBanPermanent:!!u.roomBanPermanent,modStrikes:u.modStrikes||0,country:u.country||'Pakistan',silver:u.silver||0,title:u.title||'',xp:u.xp||0,levelMax:LEVEL_MAX,levelXp:xpForLevel(u.level),nextLevelXp:u.level>=LEVEL_MAX?xpForLevel(LEVEL_MAX):xpForLevel(u.level+1),provider:u.provider||'',giftSent:u.giftSent||0,giftReceived:u.giftReceived||0,lastDaily:u.lastDaily||0,customDp:!(u.role==='owner'||u.displayId==='1111')&&!!u.customDp,bio:u.bio||'',profilePhotos:(u.profilePhotos||[]).slice(0,3),profileBg:u.profileBg||'royal',ownedBgs:u.ownedBgs||['royal'],customThemeUntil:u.customThemeUntil||0,cp:cpViewFor(u.id),tribe:tribeBadgeOf(u),visitorsCount:(u.visitors||[]).length,likesCount:(u.profileLikes||[]).length};}
/* v132 lite user: inbox/leaderboard/chat-head ke liye sirf dikhne wali
   cheezein. Poora pub() profilePhotos (3x data-URL), inventory, following
   waghera bhejta tha — 80 bandon par payload MBs mein chala jata tha. */
/* v132 DP URL: custom DP data-URL (512px jpeg ~40-80KB) har inbox/room/
   leaderboard payload mein inline jaati thi — 26 bande = ~1MB, slow net
   par Loading atka lagta tha. Ab picture ek chhota cached URL hai
   (/api/dp/:id?v=hash), browser DP ek dafa la kar cache kar leta hai.
   Hash badle (nayi DP) to URL badal jata hai, purani cache nahi atkegi. */
const _dpHashCache=new Map();
function dpUrl(u){if(u&&(u.role==='owner'||String(u.displayId)==='1111'))return '/assets/logo.png';if(!u||!u.picture)return '';
 const pic=String(u.picture);
 if(!pic.startsWith('data:image/'))return pic; /* OAuth photo URL waisa hi */
 const key=pic.length+':'+pic.slice(0,48)+':'+pic.slice(-48);
 const hit=_dpHashCache.get(u.id);
 if(hit&&hit.key===key)return hit.url;
 const url='/api/dp/'+u.id+'?v='+crypto.createHash('sha1').update(pic).digest('hex').slice(0,10);
 _dpHashCache.set(u.id,{key,url});return url;}
function pubLite(u){if(!u)return null;levels(u);
 return{id:u.id,displayId:u.displayId,name:u.name,picture:dpUrl(u),customDp:!(u.role==='owner'||String(u.displayId)==='1111')&&!!u.customDp,
  role:u.role,coOwner:isCoOwner(u),vip:u.vip||0,svip:u.svip||0,level:u.level||0,points:u.points||0,
  equipped:u.equipped||{},seatStyle:seatStyleOf(u),micTheme:micThemeOf(u),online:isOnline(u),away:isAwayId(u.id),
  lastSeen:presence.get(u.id)||u.lastSeen||0,cp:cpLite(u.id),tribe:tribeBadgeOf(u)};}
function giftView(g){const from=userById(g.fromId),to=userById(g.toId);
 const cat=(typeof GIFTS!=='undefined'?GIFTS:[]).find(x=>x.name===g.gift);
 return{...g,giftId:g.giftId||(cat?cat.id:''),source:g.roomId?'room':'moments',
  fromPicture:from?dpUrl(from):(String(g.fromPicture||'').startsWith('data:')?'':(g.fromPicture||'')),fromDisplayId:from?from.displayId:(g.fromDisplayId||''),
  fromRole:from?from.role:'member',fromVip:from?from.vip||0:0,fromSvip:from?from.svip||0:0,
  fromEquipped:from?from.equipped||{}:{},fromCustomDp:!!(from&&from.customDp),fromLevel:from?(levels(from),from.level):0,
  toPicture:to?dpUrl(to):(String(g.toPicture||'').startsWith('data:')?'':(g.toPicture||'')),toDisplayId:to?to.displayId:(g.toDisplayId||''),
  toRole:to?to.role:'member',toVip:to?to.vip||0:0,toSvip:to?to.svip||0:0,
  toEquipped:to?to.equipped||{}:{},toCustomDp:!!(to&&to.customDp),toLevel:to?(levels(to),to.level):0,
  fromCp:from?cpLite(from.id):null,toCp:to?cpLite(to.id):null};}
const subs=new Map();
function broadcast(roomId,ev,data){const s=subs.get(roomId);if(!s)return;const p=`event: ${ev}\ndata: ${JSON.stringify(data)}\n\n`;for(const r of[...s]){if(r.writableEnded||r.destroyed){s.delete(r);continue;}try{r.write(p)}catch(_){s.delete(r);}}}
/* Room members ki safai — count hamesha sach (Koni glitch: 2 bande, count 3).
   Duplicate entry (ek hi userId dobara), unknown user, explicit offline
   (Exit/Logout) aur grace (5 minute) se purana ghost — sab hat jata hai,
   uski seat bhi khaali. Minimize wala banda grace ke andar rehta hai. */
function pruneRoomMembers(room){if(!room)return false;
 const seen=new Set(),kept=[];let changed=false;
 for(const m of room.members||[]){
  if(!m||!m.userId||seen.has(m.userId)){changed=true;continue;}
  const usr=userById(m.userId);
  if(!usr){changed=true;continue;}
  if(m.userId!==room.ownerId&&explicitOffline.has(m.userId)){changed=true;continue;} /* v201 Koni: room owner offline ho tab bhi uski ek ID mic seat par rahe */
  const ts=Math.max(presence.get(m.userId)||0,m.seenAt||0,usr.lastSeen||0,SERVER_BOOT_AT-ONLINE_GRACE_MS+5*60*1000); /* v283 boot floor: restart ke 5 minute baad purani ghost ID bhi saaf */
  if(m.userId!==room.ownerId&&now()-ts>ONLINE_GRACE_MS){changed=true;continue;} /* v201 owner seat hamesha */
  seen.add(m.userId);kept.push(m);}
 if(kept.length!==(room.members||[]).length)changed=true;
 room.members=kept;
 const seatSeen=new Set();
 for(const st of room.seats||[]){if(!st.userId)continue;
  if(!seen.has(st.userId)||seatSeen.has(st.userId)){st.userId=null;st.name=null;st.mic=false;changed=true;}
  else seatSeen.add(st.userId);}
 return changed;}
/* Ghost cleanup: grace period (5 minute) se zyada heartbeat na aaye to hi
   room se leave + seat khaali + offline. Us se pehle banda room mein baitha
   online nazar aata hai. Room khud saved rehta hai. */
const _onlineSig=new Map();
setInterval(()=>{let changed=false;for(const room of db.rooms||[]){
  const pruned=pruneRoomMembers(room);
  const sig=(room.members||[]).map(m=>m.userId+':'+(isOnline(userById(m.userId))?1:0)+(isAwayId(m.userId)?'a':'')).sort().join(',');
  if(pruned||_onlineSig.get(room.id)!==sig){_onlineSig.set(room.id,sig);
   if(pruned)changed=true;try{broadcast(room.id,'room',roomView(room));}catch(_){}}}
 if(changed)save();},15000);
const rtcSignals=new Map(); // roomId -> recent voice signals, replayed when a member's SSE (re)connects so an offer sent before they were listening is never lost
function storeRtcSignal(roomId,sig){const arr=rtcSignals.get(roomId)||[];arr.push(sig);
 const cut=now()-120000;rtcSignals.set(roomId,arr.filter(x=>x.at>cut).slice(-300));}
const G=(id,name,price,emoji,cat)=>({id,name,price,emoji,cat});
/* v169 Koni: Muse ke apni taraf se daale video gifts SAARE khatam (style 20,
   attitude, bade stock gifts, CP/SVIP video gifts) — sirf Koni ke Pyara Song
   1-20 + free Rose + chhote normal gifts (93 -> 32). Entry/car effects
   alag system hai, wo rakhe warna entry tootegi. Purane gift records/wall
   waise hi rahenge, removed gift dobara send nahi hoga. */
/* v349 Koni: 2 naye REAL video gifts (cartoon nahi) — Royal Lion Roar (Pexels 5448310 real lion close-up + real lion roar recording) aur Golden Fireworks Finale (Pexels 855431 real golden fireworks + usi ki asal awaaz). Pexels licence: free commercial use, attribution lazmi nahi. 8s full-screen, apni real voice, shining. */
/* v351 Koni: naye 8 video gifts bhi kachra keh kar hata diye. Ab sirf Pyara Song 1-20 (Koni ki apni videos), Diamond Ring (Crystal + Ruby), Royal Lion Roar, Golden Fireworks Finale, free Rose. Purane gift records/wall waise hi rahenge, removed gift dobara send nahi hoga. */
/* v376 Koni approved 2026-12-26: uski bheji videos (eagle Koni ne chhod diya, hataya) full-screen clear slow-motion alag gifts — Royal Fire Dragon (Recommend 30000, deep dragon roar), CP Royal Love Car (CP 25000), CP Royal Couple (CP 15000), CP Neon Heart Couple (CP 15000), teeno romantic apni awaaz. Prices starting, Owner Panel editable. Videos public/assets/fx/, Cloudflare load. Room Greedy untouched. */
/* v375 Koni approved 2026-12-26: uski apni bheji videos se 3 alag gifts — Royal Lion Roar ab slow-motion daudta sher + moti bhaari dahad (purani Pexels lion video ki jagah, wahi id/price 15000, double lion nahi), Blue Sports Car (Recommend, 20000) aur Heart Gate Sports Car (CP, 25000), dono slow-motion + matching sports engine voice. Prices starting hain, Owner Panel se editable. Videos public/assets/fx/ mein, Cloudflare se load. */
/* v380 Koni approved 2026-12-26 White Thunder Tiger 20000 (original voice retained) after Fire Lion King, full-screen clear Recommend starting, Owner Panel editable. */
/* v382 Koni 2026-12-26: plate sab gifts se khatam (no-plate videos, cars full-screen), Happy New Year 2027 Event 10000 own voice, purani gifting khatam — sirf naye + CP + Pyara Song 1-4, catalog 17. */
/* v381 Koni 2026-12-26 Golden Dragon Emperor 30000 (original voice retained, NO name plate clean screen) after White Thunder Tiger, full-screen clear Recommend, Owner Panel editable. */
/* v379 Koni approved 2026-12-26 Purple Thunder Dragon 30000 + Fire Lion King 20000 (original voice retained), full-screen clear slow-motion Recommend starting, Owner Panel editable. Videos public/assets/fx/, Cloudflare load. Gift banner removed v378. Room Greedy untouched. */
const GIFTS=[{"id":"gift-cherry-couple","name":"Cherry Couple","price":25000,"emoji":"🍒","cat":"CP","video":1,"thumb":"assets/svga/thumbs/gift-cherry-couple.webp","sound":1},{"id":"gift-rose-castle-couple","name":"Rose Castle Couple","price":25000,"emoji":"🌹","cat":"CP","video":1,"thumb":"assets/svga/thumbs/gift-rose-castle-couple.webp","sound":1},{"id":"gift-moon-couple","name":"Moon Couple","price":25000,"emoji":"🌙","cat":"CP","video":1,"thumb":"assets/svga/thumbs/gift-moon-couple.webp","sound":1},{"id":"gift-sky-angel-dragon","name":"Sky Angel and Dragon","price":30000,"emoji":"🐉","cat":"Recommend","svga":"assets/svga/gift-sky-angel-dragon.svga","thumb":"assets/svga/thumbs/gift-sky-angel-dragon.webp","sound":1},{"id":"gift-lucky-money-bag","name":"Lucky Money Bag","price":20000,"emoji":"💰","cat":"Recommend","svga":"assets/svga/gift-lucky-money-bag.svga","thumb":"assets/svga/thumbs/gift-lucky-money-bag.webp","sound":1},{"id":"gift-golden-clover","name":"Golden Clover","price":10000,"emoji":"🍀","cat":"Recommend","svga":"assets/svga/gift-golden-clover.svga","thumb":"assets/svga/thumbs/gift-golden-clover.webp","sound":1},{"id":"gift-golden-lipstick","name":"Golden Lipstick","price":10000,"emoji":"💄","cat":"Recommend","svga":"assets/svga/gift-golden-lipstick.svga","thumb":"assets/svga/thumbs/gift-golden-lipstick.webp","sound":1},{"id":"gift-lion-roar","name":"Lion Roar","price":30000,"emoji":"🦁","cat":"Recommend","svga":"assets/svga/gift-lion-roar.svga","thumb":"assets/svga/thumbs/gift-lion-roar.webp","sound":1},{"id":"gift-couple-dragon","name":"Couple with Dragon","price":25000,"emoji":"💑","cat":"CP","svga":"assets/svga/gift-couple-dragon.svga","thumb":"assets/svga/thumbs/gift-couple-dragon.webp","sound":1},{"id":"gift-royal-lion-roar","name":"Royal Lion Roar","price":15000,"emoji":"🦁","cat":"Recommend","video":1,"thumb":"assets/svga/thumbs/gift-royal-lion-roar.webp","sound":1},{"id":"gift-blue-sports-car","name":"Blue Sports Car","price":20000,"emoji":"🏎️","cat":"Recommend","video":1,"thumb":"assets/svga/thumbs/gift-blue-sports-car.webp","sound":1},{"id":"gift-golden-thunder-lion","name":"Golden Thunder Lion","price":25000,"emoji":"⚡","cat":"Recommend","video":1,"thumb":"assets/svga/thumbs/gift-golden-thunder-lion.webp","sound":1},{"id":"gift-purple-thunder-dragon","name":"Purple Thunder Dragon","price":30000,"emoji":"🐉","cat":"Recommend","video":1,"thumb":"assets/svga/thumbs/gift-purple-thunder-dragon.webp","sound":1},{"id":"gift-fire-lion-king","name":"Fire Lion King","price":20000,"emoji":"🔥","cat":"Recommend","video":1,"thumb":"assets/svga/thumbs/gift-fire-lion-king.webp","sound":1},{"id":"gift-white-thunder-tiger","name":"White Thunder Tiger","price":20000,"emoji":"🐯","cat":"Recommend","video":1,"thumb":"assets/svga/thumbs/gift-white-thunder-tiger.webp","sound":1},{"id":"gift-golden-dragon-emperor","name":"Golden Dragon Emperor","price":30000,"emoji":"🐉","cat":"Recommend","video":1,"thumb":"assets/svga/thumbs/gift-golden-dragon-emperor.webp","sound":1},{"id":"gift-new-year-2027","name":"Happy New Year 2027","price":10000,"emoji":"🎆","cat":"Event","video":1,"thumb":"assets/svga/thumbs/gift-new-year-2027.webp","sound":1},{"id":"gift-heart-gate-car","name":"Heart Gate Sports Car","price":25000,"emoji":"💖","cat":"CP","video":1,"thumb":"assets/svga/thumbs/gift-heart-gate-car.webp","sound":1},{"id":"gift-cp-royal-love-car","name":"CP Royal Love Car","price":25000,"emoji":"💖","cat":"CP","video":1,"thumb":"assets/svga/thumbs/gift-cp-royal-love-car.webp","sound":1},{"id":"gift-cp-royal-couple","name":"CP Royal Couple","price":15000,"emoji":"💑","cat":"CP","video":1,"thumb":"assets/svga/thumbs/gift-cp-royal-couple.webp","sound":1},{"id":"gift-cp-neon-heart-couple","name":"CP Neon Heart Couple","price":15000,"emoji":"💜","cat":"CP","video":1,"thumb":"assets/svga/thumbs/gift-cp-neon-heart-couple.webp","sound":1},{"id":"cp-unicorn-couple","name":"CP Unicorn Couple","price":20000,"emoji":"🦄","cat":"CP","video":1,"thumb":"assets/svga/thumbs/gift-cp-unicorn-couple.webp","sound":1},G('pyara-song',"Pyara Song",2000,'🎁','Recommend'),G('pyara-song-2',"Pyara Song 2",2000,'🎁','Recommend'),G('pyara-song-3',"Pyara Song 3",2000,'🎁','Recommend'),G('pyara-song-4',"Pyara Song 4",2000,'🎁','Recommend')];
/* v383 Koni approved CEO + OFFICIAL animated frames (Mall Frame 50000/40000, Owner free equip via freeAll). Hole chhota (CEO ~33%, OFFICIAL ~27%) — client per-frame big wrap vfr-big-ceo/official, baaki frames waisay hi. */
/* v386 COUNTRY MANAGER frame approved Good (Mall Frame head 45000, Owner free, big-frame scale profile 270% seat 230%). v385 SVIP8 parda VIP7-style approved swap + VIP7 Phoenix parda approved as-is (Mall Profile Effects 50000, Owner free; center top). v384 Koni approved SVIP8 Dragon Throne profile parda (animated WebP bg, static thumb, Mall Profile Effects 60000, Owner/Co-Owner free via freeAll; client background-position center top sirf is item par taake dragon sir DP ke upar dikhe). */
const MALL=[{"id":"entry-welcome-2027-car","name":"Welcome 2027 Car Entry","price":30000,"emoji":"🏎️","cat":"Car","days":0,"levelReq":0,"color":"#f59e0b","premium":1,"video":1,"thumb":"assets/svga/thumbs/entry-welcome-2027-car.webp","sound":1},{"id":"entry-vip4-fighter-jet","name":"VIP 4 Fighter Jet Entry","price":40000,"emoji":"✈️","cat":"Car","days":0,"levelReq":0,"color":"#38bdf8","premium":1,"svga":"assets/svga/entry-vip4-fighter-jet.svga","thumb":"assets/svga/thumbs/entry-vip4-fighter-jet.webp","sound":1},{"id":"entry-vip1-lion-king-car","name":"VIP 1 Lion King Car Entry","price":30000,"emoji":"🦁","cat":"Car","days":0,"levelReq":0,"color":"#f59e0b","premium":1,"svga":"assets/svga/entry-vip1-lion-king-car.svga","thumb":"assets/svga/thumbs/entry-vip1-lion-king-car.webp","sound":1},{"id":"entry-super-bike","name":"Super Bike Entry","price":25000,"emoji":"🏍️","cat":"Car","days":0,"levelReq":0,"color":"#f97316","premium":1,"svga":"assets/svga/entry-super-bike.svga","thumb":"assets/svga/thumbs/entry-super-bike.webp","sound":1},{"id":"entry-yellow-racing-car","name":"Yellow Racing Car Entry","price":30000,"emoji":"🏎️","cat":"Car","days":0,"levelReq":0,"color":"#facc15","premium":1,"svga":"assets/svga/entry-yellow-racing-car.svga","thumb":"assets/svga/thumbs/entry-yellow-racing-car.webp","sound":1},{"id":"entry-green-supercar","name":"Green Supercar Entry","price":20000,"emoji":"🏎️","cat":"Car","days":0,"levelReq":0,"color":"#22c55e","premium":1,"svga":"assets/svga/entry-green-supercar.svga","thumb":"assets/svga/thumbs/entry-green-supercar.webp","sound":1},{"id":"pbg-svip8-dragon-throne","name":"SVIP8 Dragon Throne","price":60000,"emoji":"🐉","cat":"Profile Effects","days":0,"levelReq":0,"color":"#f59e0b","premium":1,"img":"assets/profile-bg/pbg-svip8-dragon-throne-anim.webp","thumb":"assets/profile-bg/pbg-svip8-dragon-throne.webp","sound":0},{"id":"pbg-vip7-phoenix","name":"VIP7 Phoenix","price":50000,"emoji":"🔥","cat":"Profile Effects","days":0,"levelReq":0,"color":"#f97316","premium":1,"img":"assets/profile-bg/pbg-vip7-phoenix-anim.webp","thumb":"assets/profile-bg/pbg-vip7-phoenix.webp","sound":0},{"id":"frame-vip7-phoenix","name":"VIP7 Phoenix Frame","price":45000,"emoji":"🔥","cat":"Frame","days":0,"levelReq":0,"color":"#dc2626","premium":1,"img":"assets/frames/frame-vip7-phoenix.webp","thumb":"assets/svga/thumbs/frame-vip7-phoenix.webp","sound":0},{"id":"frame-welcome-2027","name":"Welcome 2027 Frame","price":20000,"emoji":"🦁","cat":"Frame","days":0,"levelReq":0,"color":"#dc2626","premium":1,"img":"assets/frames/frame-welcome-2027.webp","thumb":"assets/svga/thumbs/frame-welcome-2027.webp","sound":0},{"id":"frame-happy-new-year-2027","name":"Happy New Year 2027 Frame","price":20000,"emoji":"🐉","cat":"Frame","days":0,"levelReq":0,"color":"#b91c1c","premium":1,"img":"assets/frames/frame-happy-new-year-2027.webp","thumb":"assets/svga/thumbs/frame-happy-new-year-2027.webp","sound":0},{"id":"frame-country-manager","name":"Country Manager Frame","price":45000,"emoji":"👑","cat":"Frame","days":0,"levelReq":0,"color":"#0d9488","premium":1,"img":"assets/frames/frame-country-manager.webp","thumb":"assets/svga/thumbs/frame-country-manager.webp","sound":0},{"id":"frame-ceo-royal","name":"CEO Royal Frame","price":50000,"emoji":"👑","cat":"Frame","days":0,"levelReq":0,"color":"#f59e0b","premium":1,"img":"assets/frames/frame-ceo-royal.webp","thumb":"assets/svga/thumbs/frame-ceo-royal.webp","sound":0},{"id":"frame-official-royal","name":"OFFICIAL Royal Frame","price":40000,"emoji":"👑","cat":"Frame","days":0,"levelReq":0,"color":"#38bdf8","premium":1,"img":"assets/frames/frame-official-royal.webp","thumb":"assets/svga/thumbs/frame-official-royal.webp","sound":0},{"id":"frame-admin-royal","name":"ADMIN Royal Frame","price":40000,"emoji":"👑","cat":"Frame","days":0,"levelReq":0,"color":"#dc2626","premium":1,"img":"assets/frames/frame-admin-royal.webp","thumb":"assets/svga/thumbs/frame-admin-royal.webp","sound":0},{"id":"frame-top-agency","name":"TOP AGENCY Frame","price":45000,"emoji":"👑","cat":"Frame","days":0,"levelReq":0,"color":"#059669","premium":1,"img":"assets/frames/frame-top-agency.webp","thumb":"assets/svga/thumbs/frame-top-agency.webp","sound":0},{"id": "frame-golden-winged-crown", "name": "Golden Winged Crown Premium Frame", "price": 45000, "emoji": "\ud83d\udc51", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#f59e0b", "premium": 1, "img": "assets/frames/frame-golden-winged-crown.webp", "thumb": "assets/frames/frame-golden-winged-crown.webp", "sound": 0},{"id": "pbg-cherry-portal", "name": "Cherry Blossom Portal Profile Background", "price": 18000, "emoji": "🖼️", "cat": "Profile Effects", "days": 0, "levelReq": 0, "color": "#f9a8d4", "premium": 1, "img": "assets/profile-bg/pbg-cherry-portal.webp", "thumb": "assets/profile-bg/pbg-cherry-portal.webp", "sound": 0},{"id": "pbg-nebula-portal", "name": "Nebula Portal Profile Background", "price": 18000, "emoji": "🖼️", "cat": "Profile Effects", "days": 0, "levelReq": 0, "color": "#818cf8", "premium": 1, "img": "assets/profile-bg/pbg-nebula-portal.webp", "thumb": "assets/profile-bg/pbg-nebula-portal.webp", "sound": 0},{"id": "pbg-purple-vortex", "name": "Purple Vortex Profile Background", "price": 16000, "emoji": "🖼️", "cat": "Profile Effects", "days": 0, "levelReq": 0, "color": "#a855f7", "premium": 1, "img": "assets/profile-bg/pbg-purple-vortex.webp", "thumb": "assets/profile-bg/pbg-purple-vortex.webp", "sound": 0},{"id": "pbg-golden-doorway", "name": "Golden Doorway Profile Background", "price": 20000, "emoji": "🖼️", "cat": "Profile Effects", "days": 0, "levelReq": 0, "color": "#f59e0b", "premium": 1, "img": "assets/profile-bg/pbg-golden-doorway.webp", "thumb": "assets/profile-bg/pbg-golden-doorway.webp", "sound": 0},{"id": "pbg-floral-frame", "name": "Floral Garden Profile Background", "price": 15000, "emoji": "🖼️", "cat": "Profile Effects", "days": 0, "levelReq": 0, "color": "#ec4899", "premium": 1, "img": "assets/profile-bg/pbg-floral-frame.webp", "thumb": "assets/profile-bg/pbg-floral-frame.webp", "sound": 0},{"id": "pbg-rose-wreath", "name": "Rose Wreath Profile Background", "price": 15000, "emoji": "🖼️", "cat": "Profile Effects", "days": 0, "levelReq": 0, "color": "#f43f5e", "premium": 1, "img": "assets/profile-bg/pbg-rose-wreath.webp", "thumb": "assets/profile-bg/pbg-rose-wreath.webp", "sound": 0},{"id": "pbg-flower-shop", "name": "Flower Shop Profile Background", "price": 12000, "emoji": "🖼️", "cat": "Profile Effects", "days": 0, "levelReq": 0, "color": "#fb7185", "premium": 1, "img": "assets/profile-bg/pbg-flower-shop.webp", "thumb": "assets/profile-bg/pbg-flower-shop.webp", "sound": 0},{"id": "pbg-gaming-room", "name": "Gaming Room Profile Background", "price": 12000, "emoji": "🖼️", "cat": "Profile Effects", "days": 0, "levelReq": 0, "color": "#38bdf8", "premium": 1, "img": "assets/profile-bg/pbg-gaming-room.webp", "thumb": "assets/profile-bg/pbg-gaming-room.webp", "sound": 0},{"id": "frame-pretty-flame-ring", "name": "Flame Ring Premium Frame", "price": 38000, "emoji": "👑", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#f97316", "premium": 1, "img": "assets/frames/frame-pretty-flame-ring.webp", "thumb": "assets/frames/frame-pretty-flame-ring.webp", "sound": 0},{"id": "frame-pretty-red-gold-royal", "name": "Red Gold Royal Premium Frame", "price": 32000, "emoji": "👑", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#dc2626", "premium": 1, "img": "assets/frames/frame-pretty-red-gold-royal.webp", "thumb": "assets/frames/frame-pretty-red-gold-royal.webp", "sound": 0},{"id": "frame-pretty-starry-purple-gem", "name": "Starry Purple Gem Premium Frame", "price": 30000, "emoji": "👑", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#7c3aed", "premium": 1, "img": "assets/frames/frame-pretty-starry-purple-gem.webp", "thumb": "assets/frames/frame-pretty-starry-purple-gem.webp", "sound": 0},{"id": "entry-obsidian-gate", "name": "Obsidian Lava Gate Entry", "price": 22000, "emoji": "🔥", "cat": "Car", "days": 0, "levelReq": 0, "color": "#ea580c", "premium": 1, "static": 1, "img": "assets/gifts/entry-obsidian-gate.webp", "thumb": "assets/svga/thumbs/entry-obsidian-gate.webp", "sound": 1, "audio": "assets/audio/entry-obsidian-gate.mp3"},{"id": "frame-pretty-golden-dragon-ring", "name": "Golden Dragon Ring Premium Frame", "price": 42000, "emoji": "👑", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#f59e0b", "premium": 1, "img": "assets/frames/frame-pretty-golden-dragon-ring.webp", "thumb": "assets/frames/frame-pretty-golden-dragon-ring.webp", "sound": 0},{"id": "frame-pretty-white-gold-carved", "name": "White Gold Carved Premium Frame", "price": 30000, "emoji": "👑", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#e7e5e4", "premium": 1, "img": "assets/frames/frame-pretty-white-gold-carved.webp", "thumb": "assets/frames/frame-pretty-white-gold-carved.webp", "sound": 0},{"id": "frame-pretty-floral-garden", "name": "Floral Garden Premium Frame", "price": 24000, "emoji": "🌸", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#ec4899", "premium": 1, "img": "assets/frames/frame-pretty-floral-garden.webp", "thumb": "assets/frames/frame-pretty-floral-garden.webp", "sound": 0},{"id": "entry-crystal-carriage", "name": "Crystal Carriage Entry", "price": 20000, "emoji": "✨", "cat": "Car", "days": 0, "levelReq": 0, "color": "#fbbf24", "premium": 1, "static": 1, "img": "assets/gifts/entry-crystal-carriage.webp", "thumb": "assets/svga/thumbs/entry-crystal-carriage.webp", "sound": 1, "audio": "assets/audio/entry-crystal-carriage.mp3"},{"id": "entry-red-sports-car", "name": "Red Sports Car Entry", "price": 18000, "emoji": "🏎️", "cat": "Car", "days": 0, "levelReq": 0, "color": "#dc2626", "premium": 1, "static": 1, "img": "assets/gifts/entry-red-sports-car.webp", "thumb": "assets/svga/thumbs/entry-red-sports-car.webp", "sound": 1, "audio": "assets/audio/entry-red-sports-car.mp3"},{"id":"frame-pretty-gold-winged","name":"Gold Winged Crown Premium Frame","price":38000,"emoji":"👑","cat":"Frame","days":0,"levelReq":0,"color":"#f59e0b","premium":1,"img":"assets/frames/frame-pretty-gold-winged.webp","thumb":"assets/frames/frame-pretty-gold-winged.webp","sound":0},{"id":"frame-pretty-neon-heart","name":"Neon Heart Premium Frame","price":20000,"emoji":"👑","cat":"Frame","days":0,"levelReq":0,"color":"#ec4899","premium":1,"img":"assets/frames/frame-pretty-neon-heart.webp","thumb":"assets/frames/frame-pretty-neon-heart.webp","sound":0},{"id":"frame-pretty-cyber-neon","name":"Cyber Neon Hexagon Premium Frame","price":22000,"emoji":"👑","cat":"Frame","days":0,"levelReq":0,"color":"#22d3ee","premium":1,"img":"assets/frames/frame-pretty-cyber-neon.webp","thumb":"assets/frames/frame-pretty-cyber-neon.webp","sound":0},{"id":"frame-pretty-neon-purple-ring","name":"Neon Purple Ring Premium Frame","price":18000,"emoji":"👑","cat":"Frame","days":0,"levelReq":0,"color":"#a855f7","premium":1,"img":"assets/frames/frame-pretty-neon-purple-ring.webp","thumb":"assets/frames/frame-pretty-neon-purple-ring.webp","sound":0},{"id":"frame-pretty-vine-wood","name":"Vine Wood Premium Frame","price":16000,"emoji":"👑","cat":"Frame","days":0,"levelReq":0,"color":"#65a30d","premium":1,"img":"assets/frames/frame-pretty-vine-wood.webp","thumb":"assets/frames/frame-pretty-vine-wood.webp","sound":0},{"id":"badge-golden-wolf-vip-card","name":"Golden Wolf VIP Card","price":30000,"emoji":"🐺","cat":"Profile Effects","days":0,"levelReq":0,"color":"#f59e0b","premium":1,"img":"assets/frames/anim-badge-golden-wolf-vip-card.webp","thumb":"assets/svga/thumbs/badge-golden-wolf-vip-card.webp","sound":0},{"id":"badge-wolf-data-card","name":"Animated Wolf Data Card","price":25000,"emoji":"🐺","cat":"Profile Effects","days":0,"levelReq":0,"color":"#38bdf8","premium":1,"img":"assets/frames/anim-badge-wolf-data-card.webp","thumb":"assets/svga/thumbs/badge-wolf-data-card.webp","sound":0},{"id":"badge-dollar-shield","name":"Dollar Shield Agent Plate","price":12000,"emoji":"🛡️","cat":"Profile Effects","days":0,"levelReq":0,"color":"#f59e0b","premium":1,"img":"assets/frames/anim-dollar-shield-agent-plate.webp","thumb":"assets/svga/thumbs/dollar-shield-agent-plate.webp","sound":0},{"id":"frame-vip7-neon-music","name":"VIP7 Neon Music Premium Frame","price":45000,"emoji":"👑","cat":"Frame","days":0,"levelReq":0,"color":"#e879f9","premium":1,"img":"assets/frames/anim-vip7-neon-music-frame.webp","thumb":"assets/svga/thumbs/vip7-neon-music-frame.webp","sound":0},{"id":"frame-vip6-lava-ring","name":"VIP6 Lava Ring Premium Frame","price":40000,"emoji":"👑","cat":"Frame","days":0,"levelReq":0,"color":"#ef4444","premium":1,"img":"assets/frames/anim-vip6-lava-ring-frame.webp","thumb":"assets/svga/thumbs/vip6-lava-ring-frame.webp","sound":0},{"id":"frame-vip5-water-pearl","name":"VIP5 Water Pearl Premium Frame","price":36000,"emoji":"👑","cat":"Frame","days":0,"levelReq":0,"color":"#38bdf8","premium":1,"img":"assets/frames/anim-vip5-water-pearl-frame.webp","thumb":"assets/svga/thumbs/vip5-water-pearl-frame.webp","sound":0},{"id":"frame-vip4-phoenix-fire","name":"VIP4 Phoenix Fire Premium Frame","price":32000,"emoji":"👑","cat":"Frame","days":0,"levelReq":0,"color":"#f97316","premium":1,"img":"assets/frames/anim-vip4-phoenix-fire-frame.webp","thumb":"assets/svga/thumbs/vip4-phoenix-fire-frame.webp","sound":0},{"id":"frame-vip3-ice-crystal","name":"VIP3 Ice Crystal Premium Frame","price":28000,"emoji":"👑","cat":"Frame","days":0,"levelReq":0,"color":"#7dd3fc","premium":1,"img":"assets/frames/anim-vip3-ice-crystal-frame.webp","thumb":"assets/svga/thumbs/vip3-ice-crystal-frame.webp","sound":0},{"id":"frame-vip2-neon-crystal","name":"VIP2 Neon Crystal Premium Frame","price":24000,"emoji":"👑","cat":"Frame","days":0,"levelReq":0,"color":"#22d3ee","premium":1,"img":"assets/frames/anim-vip2-neon-crystal-frame.webp","thumb":"assets/svga/thumbs/vip2-neon-crystal-frame.webp","sound":0},{"id":"frame-vip1-wing","name":"VIP1 Wing Premium Frame","price":20000,"emoji":"👑","cat":"Frame","days":0,"levelReq":0,"color":"#a78bfa","premium":1,"img":"assets/frames/anim-vip1-wing-frame.webp","thumb":"assets/svga/thumbs/vip1-wing-frame.webp","sound":0},{"id": "svga-gold-flame-vip-ring", "name": "Gold Flame VIP Ring Premium Frame", "price": 30000, "emoji": "\ud83d\udc51", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#f59e0b", "premium": 1, "img": "assets/frames/anim-gold-flame-vip-ring.webp", "thumb": "assets/svga/thumbs/gold-flame-vip-ring.webp", "sound": 0}, {"id": "frame-pretty-cherry-blossom", "name": "Cherry Blossom Premium Frame", "price": 18000, "emoji": "👑", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#f9a8d4", "premium": 1, "img": "assets/frames/frame-pretty-cherry-blossom.webp", "thumb": "assets/frames/frame-pretty-cherry-blossom.webp", "sound": 0}, {"id": "frame-pretty-royal-flame", "name": "Royal Flame Premium Frame", "price": 22000, "emoji": "👑", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#f97316", "premium": 1, "img": "assets/frames/frame-pretty-royal-flame.webp", "thumb": "assets/frames/frame-pretty-royal-flame.webp", "sound": 0}, {"id": "frame-pretty-golden-dragon", "name": "Golden Dragon Premium Frame", "price": 35000, "emoji": "👑", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#f59e0b", "premium": 1, "img": "assets/frames/frame-pretty-golden-dragon.webp", "thumb": "assets/frames/frame-pretty-golden-dragon.webp", "sound": 0}, {"id": "frame-pretty-ice-crystal", "name": "Ice Crystal Premium Frame", "price": 24000, "emoji": "👑", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#7dd3fc", "premium": 1, "img": "assets/frames/frame-pretty-ice-crystal.webp", "thumb": "assets/frames/frame-pretty-ice-crystal.webp", "sound": 0}, {"id": "frame-pretty-royal-red-gold", "name": "Royal Red Gold Premium Frame", "price": 26000, "emoji": "👑", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#dc2626", "premium": 1, "img": "assets/frames/frame-pretty-royal-red-gold.webp", "thumb": "assets/frames/frame-pretty-royal-red-gold.webp", "sound": 0}, {"id": "frame-pretty-starry-moon", "name": "Starry Moon Premium Frame", "price": 28000, "emoji": "👑", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#a78bfa", "premium": 1, "img": "assets/frames/frame-pretty-starry-moon.webp", "thumb": "assets/frames/frame-pretty-starry-moon.webp", "sound": 0}, {"id": "frame-pretty-diamond-crystal", "name": "Diamond Crystal Premium Frame", "price": 32000, "emoji": "👑", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#93c5fd", "premium": 1, "img": "assets/frames/frame-pretty-diamond-crystal.webp", "thumb": "assets/frames/frame-pretty-diamond-crystal.webp", "sound": 0}, {"id": "frame-pretty-neon-ring", "name": "Neon Glow Ring Premium Frame", "price": 16000, "emoji": "👑", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#e879f9", "premium": 1, "img": "assets/frames/frame-pretty-neon-ring.webp", "thumb": "assets/frames/frame-pretty-neon-ring.webp", "sound": 0}, {"id": "frame-vip8-gold", "name": "VIP8 Gold Premium Frame", "price": 60000, "emoji": "\ud83d\udc51", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#ffd700", "premium": 1, "img": "assets/frames/anim-vip8-gold-frame.webp", "thumb": "assets/svga/thumbs/vip8-gold-frame.webp", "sound": 0}, {"id": "frame-animated-floral", "name": "Animated Floral Premium Frame", "price": 25000, "emoji": "\ud83d\udc51", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#f472b6", "premium": 1, "img": "assets/frames/anim-frame-animated-floral.webp", "thumb": "assets/svga/thumbs/frame-animated-floral.webp", "sound": 0}, {"id": "frame-crystal-rose", "name": "Crystal Rose Premium Frame", "price": 22000, "emoji": "\ud83d\udc51", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#fb7185", "premium": 1, "img": "assets/frames/anim-frame-crystal-rose.webp", "thumb": "assets/svga/thumbs/frame-crystal-rose.webp", "sound": 0}, {"id": "frame-gold-snake", "name": "Gold Snake Premium Frame", "price": 28000, "emoji": "\ud83d\udc51", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#eab308", "premium": 1, "img": "assets/frames/anim-frame-gold-snake.webp", "thumb": "assets/svga/thumbs/frame-gold-snake.webp", "sound": 0}, {"id": "frame-crystal-aurora", "name": "Crystal Aurora Frame", "price": 15000, "emoji": "\ud83d\udc51", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#38bdf8", "premium": 1, "img": "assets/svga/thumbs/frame-crystal-aurora.webp", "thumb": "assets/svga/thumbs/frame-crystal-aurora.webp", "sound": 0}, {"id": "frame-solar-phoenix", "name": "Solar Phoenix Frame", "price": 18000, "emoji": "\ud83d\udc51", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#f97316", "premium": 1, "img": "assets/svga/thumbs/frame-solar-phoenix.webp", "thumb": "assets/svga/thumbs/frame-solar-phoenix.webp", "sound": 0}, {"id": "frame-celestial-sovereign", "name": "Celestial Sovereign Frame", "price": 20000, "emoji": "\ud83d\udc51", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#a78bfa", "premium": 1, "img": "assets/svga/thumbs/frame-celestial-sovereign.webp", "thumb": "assets/svga/thumbs/frame-celestial-sovereign.webp", "sound": 0}, {"id": "frame-cyber-cat", "name": "Cyber Cat Frame", "price": 12000, "emoji": "\ud83d\udc51", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#22d3ee", "premium": 1, "img": "assets/svga/thumbs/frame-cyber-cat.webp", "thumb": "assets/svga/thumbs/frame-cyber-cat.webp", "sound": 0}, {"id": "frame-neon-orbit", "name": "Neon Orbit Frame", "price": 12000, "emoji": "\ud83d\udc51", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#e879f9", "premium": 1, "img": "assets/svga/thumbs/frame-neon-orbit.webp", "thumb": "assets/svga/thumbs/frame-neon-orbit.webp", "sound": 0}, {"id": "frame-glacial-serpent", "name": "Glacial Serpent Frame", "price": 16000, "emoji": "\ud83d\udc51", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#7dd3fc", "premium": 1, "img": "assets/svga/thumbs/frame-glacial-serpent.webp", "thumb": "assets/svga/thumbs/frame-glacial-serpent.webp", "sound": 0}, {"id": "frame-obsidian-inferno", "name": "Obsidian Inferno Frame", "price": 16000, "emoji": "\ud83d\udc51", "cat": "Frame", "days": 0, "levelReq": 0, "color": "#ef4444", "premium": 1, "img": "assets/svga/thumbs/frame-obsidian-inferno.webp", "thumb": "assets/svga/thumbs/frame-obsidian-inferno.webp", "sound": 0}, {"id": "svga-flaming-supercar", "name": "Flaming Supercar Arrival", "price": 12000, "emoji": "\ud83c\udfce\ufe0f", "cat": "Car", "days": 0, "levelReq": 0, "color": "#f97316", "premium": 1, "svga": "assets/svga/flaming-supercar-arrival.svga", "thumb": "assets/svga/thumbs/flaming-supercar-arrival.webp", "sound": 0}, {"id": "entry-royal-crown", "name": "Royal Crown Entry", "price": 15000, "emoji": "\u2728", "cat": "Car", "days": 0, "levelReq": 0, "color": "#ffd700", "premium": 1, "svga": "assets/svga/entry-royal-crown.svga", "thumb": "assets/svga/thumbs/entry-royal-crown.webp", "sound": 0}, {"id": "entry-pegasus-wings", "name": "Pegasus Wings Entry", "price": 18000, "emoji": "\u2728", "cat": "Car", "days": 0, "levelReq": 0, "color": "#e0f2fe", "premium": 1, "svga": "assets/svga/entry-pegasus-wings.svga", "thumb": "assets/svga/thumbs/entry-pegasus-wings.webp", "sound": 0}, {"id": "entry-celestial-cloud", "name": "Celestial Cloud Entry", "price": 16000, "emoji": "\u2728", "cat": "Car", "days": 0, "levelReq": 0, "color": "#c4b5fd", "premium": 1, "svga": "assets/svga/entry-celestial-cloud.svga", "thumb": "assets/svga/thumbs/entry-celestial-cloud.webp", "sound": 0}, {"id": "entry-royal-swan", "name": "Royal Swan Entry", "price": 16000, "emoji": "\u2728", "cat": "Car", "days": 0, "levelReq": 0, "color": "#fbcfe8", "premium": 1, "svga": "assets/svga/entry-royal-swan.svga", "thumb": "assets/svga/thumbs/entry-royal-swan.webp", "sound": 0}, {"id": "entry-unicorn", "name": "Unicorn Premium Entry", "price": 18000, "emoji": "\u2728", "cat": "Car", "days": 0, "levelReq": 0, "color": "#f0abfc", "premium": 1, "svga": "assets/svga/entry-unicorn.svga", "thumb": "assets/svga/thumbs/entry-unicorn.webp", "sound": 0}, {"id": "entry-golden-deer", "name": "Golden Deer Entry", "price": 14000, "emoji": "\u2728", "cat": "Car", "days": 0, "levelReq": 0, "color": "#fbbf24", "premium": 1, "svga": "assets/svga/entry-golden-deer.svga", "thumb": "assets/svga/thumbs/entry-golden-deer.webp", "sound": 0}, {"id": "entry-thunder-tiger", "name": "Thunder Tiger King Entry", "price": 25000, "emoji": "\u2728", "cat": "Car", "days": 0, "levelReq": 0, "color": "#f59e0b", "premium": 1, "svga": "assets/svga/entry-thunder-tiger.svga", "thumb": "assets/svga/thumbs/entry-thunder-tiger.webp", "sound": 0}, {"id": "entry-twin-dragon", "name": "Twin Dragon Battle Entry", "price": 30000, "emoji": "\u2728", "cat": "Car", "days": 0, "levelReq": 0, "color": "#ef4444", "premium": 1, "svga": "assets/svga/entry-twin-dragon.svga", "thumb": "assets/svga/thumbs/entry-twin-dragon.webp", "sound": 0}, {"id": "entry-monkey-king", "name": "Monkey King Entry", "price": 25000, "emoji": "\u2728", "cat": "Car", "days": 0, "levelReq": 0, "color": "#fb923c", "premium": 1, "svga": "assets/svga/entry-monkey-king.svga", "thumb": "assets/svga/thumbs/entry-monkey-king.webp", "sound": 0}, {"id": "entry-pegasus-diving", "name": "Pegasus Diving Entry", "price": 20000, "emoji": "\u2728", "cat": "Car", "days": 0, "levelReq": 0, "color": "#93c5fd", "premium": 1, "svga": "assets/svga/entry-pegasus-diving.svga", "thumb": "assets/svga/thumbs/entry-pegasus-diving.webp", "sound": 0}, {"id": "entry-santa-grand", "name": "Santa Grand Entry", "price": 12000, "emoji": "\u2728", "cat": "Car", "days": 0, "levelReq": 0, "color": "#dc2626", "premium": 1, "svga": "assets/svga/entry-santa-grand.svga", "thumb": "assets/svga/thumbs/entry-santa-grand.webp", "sound": 0}, {"id": "entry-festive-reindeer", "name": "Festive Reindeer Entry", "price": 12000, "emoji": "\u2728", "cat": "Car", "days": 0, "levelReq": 0, "color": "#16a34a", "premium": 1, "svga": "assets/svga/entry-festive-reindeer.svga", "thumb": "assets/svga/thumbs/entry-festive-reindeer.webp", "sound": 0}, {"id": "badge-prism-butterfly", "name": "Prism Butterfly Badge", "price": 8000, "emoji": "\ud83e\udd8b", "cat": "Profile Effects", "days": 0, "levelReq": 0, "color": "#e879f9", "premium": 1, "img": "assets/badges/badge-prism-butterfly.webp", "thumb": "assets/badges/badge-prism-butterfly.webp"}, {"id": "badge-eclipse-crest", "name": "Eclipse Crest Badge", "price": 10000, "emoji": "\ud83c\udf11", "cat": "Profile Effects", "days": 0, "levelReq": 0, "color": "#f59e0b", "premium": 1, "img": "assets/badges/badge-eclipse-crest.webp", "thumb": "assets/badges/badge-eclipse-crest.webp"}, {"id": "water-gun-bubble", "name": "Water Gun", "price": 3000, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 0, "color": "#06b6d4"}, {"id": "radio-bubble", "name": "Radio", "price": 3500, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 0, "color": "#0284c7"}, {"id": "game-console-bubble", "name": "Game Console", "price": 4000, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 0, "color": "#2563eb"}, {"id": "envelope-bubble", "name": "Envelope", "price": 4000, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 0, "color": "#f472b6"}, {"id": "birthday-bubble", "name": "Birthday party", "price": 4000, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 0, "color": "#f97316"}, {"id": "skateboard-bubble", "name": "Skateboard", "price": 3000, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 0, "color": "#4f46e5"}, {"id": "sleepy-bear-bubble", "name": "Sleepy Bear", "price": 3500, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 0, "color": "#a21caf"}, {"id": "flower-love-bubble", "name": "Flower love", "price": 6000, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 0, "color": "#6366f1"}, {"id": "cowboy-bubble", "name": "Cowboy", "price": 3000, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 0, "color": "#b45309"}, {"id": "lipstick-bubble", "name": "Lipstick", "price": 3000, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 0, "color": "#c026d3"}, {"id": "cat-ears-bubble", "name": "Cat ears", "price": 6800, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 0, "color": "#0891b2"}, {"id": "astronaut-bubble", "name": "Astronaut", "price": 6000, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 5, "color": "#2563eb"}, {"id": "rainbow-bubble2", "name": "Rainbow", "price": 6000, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 5, "color": "#6366f1"}, {"id": "cool-bubble", "name": "Cool", "price": 6000, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 7, "color": "#0284c7"}, {"id": "balloon-bubble", "name": "Balloon", "price": 4000, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 0, "color": "#9333ea"}, {"id": "disco-profile", "name": "Disco", "price": 6800, "emoji": "\ud83c\udf81", "cat": "Profile Effects", "days": 0, "levelReq": 0, "color": "#7c3aed"}, {"id": "love-profile", "name": "Love", "price": 6000, "emoji": "\ud83c\udf81", "cat": "Profile Effects", "days": 0, "levelReq": 0, "color": "#ec4899"}, {"id": "rabbit-profile", "name": "Rabbit", "price": 4800, "emoji": "\ud83c\udf81", "cat": "Profile Effects", "days": 0, "levelReq": 0, "color": "#22c55e"}, {"id": "candy-rain-profile", "name": "Candy rain", "price": 8000, "emoji": "\ud83c\udf81", "cat": "Profile Effects", "days": 0, "levelReq": 0, "color": "#06b6d4"}, {"id": "gift-balloons-profile", "name": "Gift Balloons", "price": 8000, "emoji": "\ud83c\udf81", "cat": "Profile Effects", "days": 0, "levelReq": 0, "color": "#8b5cf6"}, {"id": "love-planet-profile", "name": "Love planet", "price": 20000, "emoji": "\ud83c\udf81", "cat": "Profile Effects", "days": 0, "levelReq": 0, "color": "#db2777"}, {"id": "guardian-wings-profile", "name": "Guardian Wings", "price": 14000, "emoji": "\ud83c\udf81", "cat": "Profile Effects", "days": 0, "levelReq": 0, "color": "#1e3a8a", "vipReq": 1}, {"id": "holiday-profile", "name": "Holiday", "price": 14000, "emoji": "\ud83c\udf81", "cat": "Profile Effects", "days": 0, "levelReq": 0, "color": "#0d9488"}, {"id": "snow-profile", "name": "Snow", "price": 6000, "emoji": "\ud83c\udf81", "cat": "Profile Effects", "days": 0, "levelReq": 0, "color": "#3b82f6"}, {"id": "golden-bubble", "name": "Golden Bubble", "price": 3000, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 0, "color": "#f59e0b"}, {"id": "pink-heart-bubble", "name": "Pink Heart Bubble", "price": 2000, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 0, "color": "#ec4899"}, {"id": "ocean-bubble", "name": "Ocean Bubble", "price": 2500, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 0, "color": "#0284c7"}, {"id": "royal-purple-bubble", "name": "Royal Purple Bubble", "price": 4000, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 0, "color": "#7c3aed"}, {"id": "fire-bubble", "name": "Fire Bubble", "price": 3500, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 0, "color": "#ea580c"}, {"id": "rainbow-bubble", "name": "Rainbow Bubble", "price": 5000, "emoji": "\ud83c\udf81", "cat": "Chat Bubbles", "days": 0, "levelReq": 0, "color": "#db2777"}, {"id": "brother", "name": "Brother", "price": 19996, "emoji": "\ud83c\udf81", "cat": "Relationship", "days": 0, "levelReq": 0, "color": "#2563eb"}, {"id": "sister", "name": "Sister", "price": 19996, "emoji": "\ud83c\udf81", "cat": "Relationship", "days": 0, "levelReq": 0, "color": "#f43f5e"}, {"id": "brother-sister", "name": "Brother and Sister", "price": 23996, "emoji": "\ud83c\udf81", "cat": "Relationship", "days": 0, "levelReq": 0, "color": "#0d9488"}, {"id": "close-friend", "name": "Close Friend", "price": 4800, "emoji": "\ud83c\udf81", "cat": "Relationship", "days": 0, "levelReq": 0, "color": "#06b6d4"}, {"id": "confidant", "name": "Confidant", "price": 8000, "emoji": "\ud83c\udf81", "cat": "Relationship", "days": 0, "levelReq": 0, "color": "#a855f7"}, {"id": "forever-friend", "name": "Forever Friend", "price": 15996, "emoji": "\ud83c\udf81", "cat": "Relationship", "days": 0, "levelReq": 0, "color": "#f97316"}, {"id": "cp-rings", "name": "CP Rings", "price": 31996, "emoji": "\ud83c\udf81", "cat": "Relationship", "days": 0, "levelReq": 0, "color": "#ec4899"}, {"id": "expandable-card", "name": "Expandable Card", "price": 12000, "emoji": "\ud83c\udf81", "cat": "Relationship", "days": 0, "levelReq": 0, "color": "#16a34a"}, {"id": "recovery-card", "name": "Recovery Card", "price": 39996, "emoji": "\ud83c\udf81", "cat": "Relationship", "days": 0, "levelReq": 0, "color": "#6366f1"}, {"id": "golden-ring-seat", "name": "Golden Ring", "price": 6000, "emoji": "\ud83c\udf81", "cat": "Mic Seat Effects", "days": 0, "levelReq": 0, "color": "#f59e0b"}, {"id": "fire-ring-seat", "name": "Fire Ring", "price": 8000, "emoji": "\ud83c\udf81", "cat": "Mic Seat Effects", "days": 0, "levelReq": 0, "color": "#ea580c"}, {"id": "ice-ring-seat", "name": "Ice Ring", "price": 8000, "emoji": "\ud83c\udf81", "cat": "Mic Seat Effects", "days": 0, "levelReq": 0, "color": "#38bdf8"}, {"id": "rainbow-ring-seat", "name": "Rainbow Ring", "price": 10000, "emoji": "\ud83c\udf81", "cat": "Mic Seat Effects", "days": 0, "levelReq": 0, "color": "#db2777"}, {"id": "dragon-ring-seat", "name": "Dragon Ring", "price": 20000, "emoji": "\ud83c\udf81", "cat": "Mic Seat Effects", "days": 0, "levelReq": 0, "color": "#dc2626"}, {"id": "flower-ring-seat", "name": "Flower Ring", "price": 6000, "emoji": "\ud83c\udf81", "cat": "Mic Seat Effects", "days": 0, "levelReq": 0, "color": "#f472b6"}];
/* v280 Koni: 15 animal tasveerein alag-alag + 10 photos, sab HD room backgrounds sabse upar (5 FREE + 20 Pay, starting prices, Owner/Muskan free) */
const THEMES=[{"id":"theme-2027","name":"2027 Celebration","img":"assets/themes/2027-celebration.webp","price":0,"currency":"free","tab":"Free"},{"id":"theme-blue-fox-queen","name":"Blue Fox Queen","img":"assets/themes/blue-fox-queen.webp","price":6000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-white-cat-queen","name":"White Cat Queen","img":"assets/themes/white-cat-queen.webp","price":0,"currency":"free","tab":"Free"},{"id":"theme-lion-king-royal","name":"Lion King Royal","img":"assets/themes/lion-king-royal.webp","price":8000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-white-tiger-queen","name":"White Tiger Queen","img":"assets/themes/white-tiger-queen.webp","price":6000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-golden-deer","name":"Golden Deer","img":"assets/themes/golden-deer.webp","price":5000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-black-panther","name":"Black Panther","img":"assets/themes/black-panther.webp","price":6000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-red-white-wolf","name":"Red White Wolf","img":"assets/themes/red-white-wolf.webp","price":6000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-golden-phoenix-sun","name":"Golden Phoenix","img":"assets/themes/golden-phoenix-sun.webp","price":0,"currency":"free","tab":"Free"},{"id":"theme-purple-unicorn","name":"Purple Unicorn","img":"assets/themes/purple-unicorn.webp","price":5000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-royal-panda","name":"Royal Panda","img":"assets/themes/royal-panda.webp","price":5000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-snow-leopard","name":"Snow Leopard","img":"assets/themes/snow-leopard.webp","price":6000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-golden-eagle-king","name":"Golden Eagle King","img":"assets/themes/golden-eagle-king.webp","price":7000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-pink-blossom-deer","name":"Pink Blossom Deer","img":"assets/themes/pink-blossom-deer.webp","price":5000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-blue-owl-king","name":"Blue Owl King","img":"assets/themes/blue-owl-king.webp","price":6000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-pink-rose-rabbit","name":"Pink Rose Rabbit","img":"assets/themes/pink-rose-rabbit.webp","price":0,"currency":"free","tab":"Free"},{"id":"theme-purple-princess","name":"Purple Princess","img":"assets/themes/purple-princess.webp","price":0,"currency":"free","tab":"Free"},{"id":"theme-golden-princess","name":"Golden Princess","img":"assets/themes/golden-princess.webp","price":8000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-red-ruby-princess","name":"Red Ruby Princess","img":"assets/themes/red-ruby-princess.webp","price":7000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-emerald-princess","name":"Emerald Princess","img":"assets/themes/emerald-princess.webp","price":7000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-ice-blue-princess","name":"Ice Blue Princess","img":"assets/themes/ice-blue-princess.webp","price":7000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-violet-princess","name":"Violet Princess","img":"assets/themes/violet-princess.webp","price":7000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-silver-wolf-moon","name":"Silver Wolf Moon","img":"assets/themes/silver-wolf-moon.webp","price":6000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-emerald-heart-moon","name":"Emerald Heart Moon","img":"assets/themes/emerald-heart-moon.webp","price":5000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-pink-angel-wings","name":"Pink Angel Wings","img":"assets/themes/pink-angel-wings.webp","price":0,"currency":"free","tab":"Free"},{"id":"theme-red-moon-heart","name":"Red Moon Heart","img":"assets/themes/red-moon-heart.webp","price":5000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-golden-city","name":"Golden City Luxury","img":"assets/themes/golden-city.webp","price":6000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-purple-city","name":"Purple City Luxury","img":"assets/themes/purple-city.webp","price":6000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-emerald-night","name":"Emerald Night Luxury","img":"assets/themes/emerald-night.webp","price":5000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-gold-streak","name":"Gold Streak Royal","img":"assets/themes/gold-streak.webp","price":5000,"currency":"coins","tab":"Pay","premium":1},{"id": "theme-volcanic-fortress", "name": "Volcanic Fortress Luxury", "img": "assets/themes/volcanic-fortress-luxury.webp", "price": 6000, "currency": "coins", "tab": "Pay", "premium": 1},{"id": "theme-magma-geyser", "name": "Magma Geyser Fire", "img": "assets/themes/magma-geyser-fire.webp", "price": 5000, "currency": "coins", "tab": "Pay", "premium": 1},{"id": "theme-lava-crystal", "name": "Lava Crystal Luxury", "img": "assets/themes/lava-crystal-luxury.webp", "price": 6000, "currency": "coins", "tab": "Pay", "premium": 1},{"id": "theme-neon-gaming-room", "name": "Neon Gaming Room", "img": "assets/themes/neon-gaming-room.webp", "price": 5000, "currency": "coins", "tab": "Pay", "premium": 1},{"id": "theme-cozy-bedroom", "name": "Cozy Bedroom Luxury", "img": "assets/themes/cozy-bedroom-luxury.webp", "price": 4000, "currency": "coins", "tab": "Pay", "premium": 1},{"id": "theme-royal-living", "name": "Royal Living Room", "img": "assets/themes/royal-living-room.webp", "price": 4000, "currency": "coins", "tab": "Pay", "premium": 1},{"id":"theme-obsidian-knight","name":"Obsidian Sapphire Knight","img":"assets/themes/obsidian-sapphire-knight.webp","price":6000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-nebula-fox","name":"Nebula Fox Luxury","img":"assets/themes/nebula-fox-luxury.webp","price":6000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-lava-guardian","name":"Lava Guardian Fire","img":"assets/themes/lava-guardian-fire.webp","price":6000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-neon-waves","name":"Neon Waves Luxury","img":"assets/themes/neon-waves-luxury.webp","price":5000,"currency":"coins","tab":"Pay","premium":1},{"id":"theme-amethyst-gold","name":"Amethyst Gold Luxury","img":"assets/themes/amethyst-gold-luxury.webp","price":7000,"currency":"coins","tab":"Pay","premium":1},{"id": "theme-black-gold-vip", "name": "Black & Gold VIP", "img": "assets/themes/black-gold-vip.webp", "price": 5000, "currency": "coins", "tab": "Pay", "premium": 1}, {"id": "theme-purple-diamond", "name": "Purple Diamond Luxury", "img": "assets/themes/purple-diamond-luxury.webp", "price": 5000, "currency": "coins", "tab": "Pay", "premium": 1}, {"id": "theme-blue-purple-neon", "name": "Blue & Purple Neon", "img": "assets/themes/blue-purple-neon.webp", "price": 0, "currency": "free", "tab": "Free"}, {"id": "theme-royal-golden", "name": "Royal Golden Luxury", "img": "assets/themes/royal-golden-luxury.webp", "price": 8000, "currency": "coins", "tab": "Pay", "premium": 1}, {"id": "theme-default", "name": "Golden Palace", "img": "assets/themes/golden-palace.webp", "price": 0, "currency": "free", "tab": "Free"}, {"id": "theme-dream-castle", "name": "Rose Gold Dream Castle", "img": "assets/themes/dream-castle.webp", "price": 0, "currency": "free", "tab": "Free"}, {"id": "theme-obsidian-portal", "name": "Obsidian Portal", "img": "assets/themes/obsidian-portal.webp", "price": 3000, "currency": "coins", "tab": "Pay"}, {"id": "theme-fire-ice-palace", "name": "Fire & Ice Palace", "img": "assets/themes/fire-ice-palace.webp", "price": 3000, "currency": "coins", "tab": "Pay"}, {"id": "theme37", "name": "Custom Photo (3 days)", "img": "", "price": 2800, "currency": "coins", "tab": "Custom"}];
/* v219 VoltKit free collection: purane frames/entries/gifts/themes catalog
   se khatam, naye real SVGA items unki jagah. VIP1-8 animated badge frames
   free SVGA se (mehngi file nahi kharidi). Licence: apni app commercial
   use + edit allowed, original file share/resell mana. */
const VIP_FRAMES={"1": {"img": "assets/frames/anim-vip1-wing-frame.webp", "thumb": "assets/svga/thumbs/vip1-wing-frame.webp"}, "2": {"img": "assets/frames/anim-vip2-neon-crystal-frame.webp", "thumb": "assets/svga/thumbs/vip2-neon-crystal-frame.webp"}, "3": {"img": "assets/frames/anim-vip3-ice-crystal-frame.webp", "thumb": "assets/svga/thumbs/vip3-ice-crystal-frame.webp"}, "4": {"img": "assets/frames/anim-vip4-phoenix-fire-frame.webp", "thumb": "assets/svga/thumbs/vip4-phoenix-fire-frame.webp"}, "5": {"img": "assets/frames/anim-vip5-water-pearl-frame.webp", "thumb": "assets/svga/thumbs/vip5-water-pearl-frame.webp"}, "6": {"img": "assets/frames/anim-vip6-lava-ring-frame.webp", "thumb": "assets/svga/thumbs/vip6-lava-ring-frame.webp"}, "7": {"img": "assets/frames/anim-vip7-neon-music-frame.webp", "thumb": "assets/svga/thumbs/vip7-neon-music-frame.webp"}, "8": {"img": "assets/frames/anim-vip8-gold-frame.webp", "thumb": "assets/svga/thumbs/vip8-gold-frame.webp"}};
/* v219 migration: purana equipped frame/entry/theme naye qareebi item par,
   inventory record rehta hai, coins dobara nahi katte. Owner 1111 aur
   Muskan 1003 (SVIP8) ko VIP8 gold animated frame milega, worn premium
   frame us par override karega. */
(function migrateV219(){let changed=false;
 const frameIds=new Set(MALL.filter(x=>x.cat==='Frame').map(x=>x.id));
 const carIds=new Set(MALL.filter(x=>x.cat==='Car').map(x=>x.id));
 const themeIds=new Set(THEMES.map(x=>x.id));
 for(const u of db.users||[]){u.equipped=u.equipped||{};u.inventory=u.inventory||[];
  const ef=u.equipped.Frame;
  if(ef&&!frameIds.has(ef)){const map=/^premium-|lion|emperor|golden|king/i.test(ef)?'svga-gold-flame-vip-ring':'frame-crystal-aurora';
   u.equipped.Frame=map;if(!u.inventory.includes(map))u.inventory.push(map);changed=true;}
  for(const k of ['Car','Entrance']){const ec=u.equipped[k];
   if(ec&&!carIds.has(ec)){const map=ec==='sahil-entry-2'?'entry-pegasus-wings':ec==='sahil-entry-3'?'entry-royal-swan':'entry-royal-crown';
    u.equipped.Car=map;if(k==='Entrance')delete u.equipped.Entrance;
    if(!u.inventory.includes(map))u.inventory.push(map);changed=true;}}}
 for(const r of db.rooms||[]){if(r.theme&&!themeIds.has(r.theme)){
   r.theme=r.theme==='theme27'?'theme-dream-castle':r.theme==='theme35'?'theme-obsidian-portal':'theme-default';changed=true;}}
 if(changed)saveNow();})();

/* v441 Lion King entry: Owner 1111 ko ek dafa default equip + inventory.
   Flag ke baad Khan Mall se khud badal sakta hai, restart par force nahi. */
(function migrateV441Lion(){try{if(db._lionEntryV441)return;db._lionEntryV441=1;
 for(const u of db.users||[]){if(String(u.displayId)==='1111'){u.inventory=u.inventory||[];
  if(!u.inventory.includes('entry-lion-king-throne'))u.inventory.push('entry-lion-king-throne');
  u.equipped=u.equipped||{};u.equipped.Car='entry-lion-king-throne';delete u.equipped.Entrance;}}
 saveNow();}catch(_){}})();

(function migrateV442Liveyra(){try{if(db._liveyraV442)return;db._liveyraV442=1;for(const u of db.users||[]){if(String(u.displayId)==='1111'){u.inventory=u.inventory||[];for(const id of ['entry-yellow-racing-car','entry-green-supercar'])if(!u.inventory.includes(id))u.inventory.push(id);u.equipped=u.equipped||{};u.equipped.Car='entry-yellow-racing-car';delete u.equipped.Entrance;}}saveNow();}catch(_){}})();
(function migrateV443Sound(){try{if(db._liveyraV443)return;db._liveyraV443=1;const gone=['entry-lion-king-throne','gift-dragon-queen','gift-forest-dream-train'];for(const u of db.users||[]){if(Array.isArray(u.inventory))u.inventory=u.inventory.filter(id=>!gone.includes(id));if(u.equipped)for(const k of Object.keys(u.equipped))if(gone.includes(u.equipped[k]))delete u.equipped[k];if(String(u.displayId)==='1111'){u.inventory=u.inventory||[];for(const id of ['entry-super-bike','entry-yellow-racing-car','entry-green-supercar'])if(!u.inventory.includes(id))u.inventory.push(id);u.equipped=u.equipped||{};u.equipped.Car='entry-super-bike';delete u.equipped.Entrance;}}saveNow();}catch(_){}})();
(function migrateV444Liveyra6(){try{if(db._liveyraV444)return;db._liveyraV444=1;for(const u of db.users||[]){if(String(u.displayId)==='1111'){u.inventory=u.inventory||[];for(const id of ['entry-vip4-fighter-jet','entry-vip1-lion-king-car'])if(!u.inventory.includes(id))u.inventory.push(id);}}saveNow();}catch(_){}})();
(function migrateV470WelcomeMoon(){try{if(db._welcomeMoonV470)return;db._welcomeMoonV470=1;for(const u of db.users||[]){if(String(u.displayId)==='1111'){u.inventory=u.inventory||[];if(!u.inventory.includes('entry-welcome-2027-car'))u.inventory.push('entry-welcome-2027-car');u.equipped=u.equipped||{};u.equipped.Car='entry-welcome-2027-car';delete u.equipped.Entrance;}}saveNow();}catch(_){}})();
const BG_ACTS=['Dance','Laugh','Kiss','Clap','Wave','Sing','Like','Heart','Surprise','Angry','Shy','Celebrate','Cool','LaughCry','Hug','Sleep'];
const BG_STICKERS=[...BG_ACTS.map(x=>'Boy '+x),...BG_ACTS.map(x=>'Girl '+x)];
const STICKERS=[...BG_STICKERS,'Welcome','Half for you','Too hot','Panic','Break the phone','Hammer','Goodbye','Celebrate','No','Victory','Red Card','Come on','Laugh','Startle','Funny Face','Shy','Masked Man','Press light','Shaking','Cheering','Good night','I don\'t know','BiuBiu','Disco','Sing songs','Guitar','Bass','Fitness','Oud','Tambourine','Hug','Burger','Sway','Drink','Run','Ouch!','Be touched','Like','High-five','Cool','Got you','Clap','Angry','Dance','Shisha','RightKiss','LeftKiss','LaughCry','Trick','Speechless','Heart','Ignore','Dizzy'];
const STICKER_ALIAS={'Half for You':'Half for you','Too Hot':'Too hot','Break':'Break the phone','Come On':'Come on','Ouch':'Ouch!','Be Touched':'Be touched','Got You':'Got you','Right Kiss':'RightKiss','Left Kiss':'LeftKiss','Laugh Cry':'LaughCry','Let Down':'Ignore','Yeah':'Victory','Sob':'LaughCry','Whimper':'Shy'};
/* v220 Animated Emoji mic effect — Google Noto Animated Emoji (CC BY 4.0),
   Lottie JSON public/assets/emoji/<id>.json, credit app Credits screen mein.
   Client 'anim:<id>' bhejta hai, target mic ke upar animation chalti hai. */
const ANIM_EMOJIS=['joy','rofl','heart-face','heart-eyes','kissing-heart','partying-face','angry','cry','loudly-crying','beating-heart','fire','clap','wave','thumbs-up','dancer-woman','heart-hands'];
const ROOM_TYPES={room:10,chat:8,youtube:8,meeting:4,couple:2,family:8,sweet:10,party:15,singing:10,poetry:10,video:8,game:10,big:20};
/* One simple room: mode is changed later inside Room Settings, not at creation. */
const ROOM_MODES={room:10,family:8,sweet:10,couple:2,youtube:8,chat:8,meeting:4};
/* v145 mic seats 2-20 har mode mein: mode ka default count sirf shuruaat
   hai, Owner/Super Room Settings se 20 tak badha sakta hai aur woh count
   restart par bhi waisa hi rahega (purana fixed-count reset khatam, warna
   Sweet/Family/Chat/YouTube mein 20 restart par wapas 8/10 ho jata).
   Sirf hadd se bahar wala purana data 2-20 mein clamp hota hai. */
const MIC_SEATS_MIN=2,MIC_SEATS_MAX=20;
(function normalizeSeatCounts(){for(const r of db.rooms||[]){
 r.seats=Array.isArray(r.seats)?r.seats.slice(0,MIC_SEATS_MAX):[];
 const want=r.seats.length>=MIC_SEATS_MIN?r.seats.length:(ROOM_MODES[r.type]||ROOM_TYPES[r.type]||10);
 while(r.seats.length<want)r.seats.push({n:r.seats.length+1,userId:null,name:null,mic:false,locked:false});
 r.seats.forEach((x,i)=>x.n=i+1);}})();
/* Generous ranking: who sent how many coins in THIS room — Daily/Weekly/Monthly (Pakistan time). */
/* Room heat self-heal: giftTotal gift records (roomId) ke sum se derive,
   stored zyada ho to wohi (heat kabhi peeche nahi). Rank asal hai:
   sab rooms giftTotal sort, NO.1 sab se zyada gifting wala room (Koni v87). */
let _roomTotalsCache={key:'',map:null};
function roomGiftTotals(){const gs=db.gifts||[];const key=gs.length+'/'+(gs.length?gs[gs.length-1].id:'');
 if(_roomTotalsCache.map&&_roomTotalsCache.key===key)return _roomTotalsCache.map;
 const map={};for(const g of gs){if(!g.roomId)continue;map[g.roomId]=(map[g.roomId]||0)+Math.max(0,Number(g.cost)||0);}
 _roomTotalsCache={key,map};return map;}
function roomHeat(r){const derived=roomGiftTotals()[r.id]||0;
 r.giftTotal=Math.max(0,Number(r.giftTotal)||0,derived);return r.giftTotal;}
/* v435 Khan: ROOM LEVEL aur ID LEVEL bilkul alag alag.
   Room level: is room mein kul gifting (jo bhi bheje) se badhta hai —
   alag counter roomXp, gift records se self-heal, kabhi peeche nahi.
   ID level: sirf bande ki apni sending se (levels() sender-only rule),
   receiving se kabhi nahi. Dono ek doosre ko feed nahi karte.
   Thresholds wahi permanent wale (max Lv100). */
function roomXpOf(r){r.roomXp=Math.max(0,Number(r.roomXp)||0,roomHeat(r));return r.roomXp;}
function roomLevelOf(r){return Math.max(1,Math.min(LEVEL_MAX,levelFromXp(roomXpOf(r))));}
function roomLevelView(r){const xp=roomXpOf(r),level=roomLevelOf(r);
 return{roomLevel:level,roomXp:xp,roomNextXp:level>=LEVEL_MAX?xpForLevel(LEVEL_MAX):xpForLevel(level+1)};}
function creditRoomGift(r,cost){if(!r)return;const xp=roomXpOf(r);r.giftTotal=roomHeat(r)+cost;r.roomXp=xp+cost;}
function roomsByHeat(){return [...(db.rooms||[])].sort((a,b)=>roomHeat(b)-roomHeat(a)||(a.createdAt||0)-(b.createdAt||0));}
let _rankCache={key:'',map:null};
function roomRank(r){if(roomHeat(r)<=0)return null;
 const key=(db.rooms||[]).length+'/'+(db.gifts||[]).length+'/'+((db.gifts||[]).length?db.gifts[db.gifts.length-1].id:'');
 if(!_rankCache.map||_rankCache.key!==key){const m=new Map();
  roomsByHeat().forEach((x,i)=>{if(roomHeat(x)>0)m.set(x.id,i+1);});
  _rankCache={key,map:m};}
 return _rankCache.map.get(r.id)||null;}
/* Direct/DM gift room credit: sender jis room mein hai (member hai)
   usi room ko heat milti hai; member na ho to koi room credit nahi. */
function creditRoomFor(u,roomId){if(!u||!roomId)return null;
 const r=roomById(roomId);
 if(!r||!(r.members||[]).some(m=>m.userId===u.id))return null;return r;}
const generousCache=new Map(); // roomId -> {at,giftCount,val} 30s cache
function generousFor(roomId){const t=Date.now(),gc=(db.gifts||[]).length;
 const hit=generousCache.get(roomId);
 if(hit&&t-hit.at<30000&&hit.giftCount===gc)return hit.val;
 const PKT=5*3600e3,d=new Date(t+PKT);
 const dayStart=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-PKT;
 const dow=(d.getUTCDay()+6)%7,weekStart=dayStart-dow*86400e3;
 const monthStart=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1)-PKT;
 const starts={daily:dayStart,weekly:weekStart,monthly:monthStart};
 const maps={daily:new Map(),weekly:new Map(),monthly:new Map()};
 const userById=new Map((db.users||[]).map(x=>[x.id,x]));
 for(const g of db.gifts||[]){ /* ek hi scan teeno period ke liye (pehle 3x tha) */
  if(g.roomId!==roomId)continue;
  for(const k of Object.keys(starts)){if((g.at||0)<starts[k])continue;
   const map=maps[k],key=g.fromId||g.fromName;let e=map.get(key);
   if(!e){const u=userById.get(g.fromId);if(u)levels(u);
    e={userId:g.fromId||'',name:(u&&u.name)||g.fromName,displayId:(u&&u.displayId)||g.fromDisplayId||'',picture:(u&&u.picture)||g.fromPicture||'',customDp:!!(u&&u.customDp),role:(u&&u.role)||'member',vip:(u&&u.vip)||0,svip:(u&&u.svip)||0,level:(u&&u.level)||0,equipped:(u&&u.equipped)||{},coins:0,gifts:0};map.set(key,e);}
   e.coins+=g.cost||0;e.gifts+=g.qty||1;}}
 const out={};for(const k of Object.keys(maps))out[k]=[...maps[k].values()].sort((a,b)=>b.coins-a.coins).slice(0,20);
 out.refreshedAt=t;generousCache.set(roomId,{at:t,giftCount:gc,val:out});return out;}
function makeUser({name,email,password,guest,country}){const isOwner=email&&OWNER_EMAIL&&email===OWNER_EMAIL;
 const u={id:id(),displayId:isOwner?'1111':String(++db.seq),name:clean(name,40)||'Guest',email:email||null,
 pw:password?hashPw(password):null,guest:!!guest,coins:isOwner?999999999:1000,diamonds:0,xp:0,giftSent:0,giftReceived:0,points:isOwner?99999999:0,
 role:isOwner?'owner':'member',vip:isOwner?7:0,svip:isOwner?8:0,level:isOwner?100:0,inventory:[],equipped:{},seatStyle:'royal',following:[],country:country||'Pakistan',createdAt:now(),lastSeen:now()};
 db.users.push(u);applyFreeVipGrants();save();return u;}

/* v101 ONE ACCOUNT PER DEVICE (Koni): pehla account device se bandh jata
   hai; doosra NAYA account usi device par register nahi hoga — device new
   registrations ke liye ban flag ho jata hai, lekin pehla (bound) account
   hamesha login kar sakta hai. Existing accounts grandfathered hain: unka
   login kabhi block nahi, sirf nayi registration rukti hai. Owner 1111 aur
   Muskan 1003 exempt hain — unhe kabhi lock nahi kiya jata. Owner panel se
   device/account unban ho sakta hai (ban + binding dono hat-te hain).
   Device id client par persistent hai (localStorage + cookie backup) aur
   fingerprint ke saath aata hai; server sirf hash rakhta hai. */
const DEVICE_MSG='Only one account per device';
const deviceExempt=u=>!!u&&(u.role==='owner'||u.displayId==='1111'||u.displayId==='1003');
/* v346: Owner/Muskan har login path par exempt. Device Owner/Muskan se bound
   ho ya kabhi unka login us device par hua ho to naya account/guest/OAuth
   device-limit se kabhi block nahi, ban flag saaf. Identity pehchan email
   (case-insensitive) / provider id / X username se, OWNER_EMAIL env na ho
   tab bhi 1111/1003 ke saved identity se. */
const exemptIdentityOf=(email,providerId,username)=>{const e=String(email||'').trim().toLowerCase(),pid=String(providerId||''),un=String(username||'').trim().toLowerCase();
 if(e&&OWNER_EMAIL&&e===OWNER_EMAIL)return true;
 return db.users.filter(deviceExempt).some(u=>(e&&String(u.email||'').toLowerCase()===e)||(pid&&(String(u.googleId||'')===pid||String(u.facebookId||'')===pid||String(u.xId||'')===pid))||(un&&String(u.xUsername||'').toLowerCase()===un));};
const deviceHasExempt=d=>!!d&&([d.userId,...(d.userIds||[])].some(id=>deviceExempt(db.users.find(x=>x.id===id))));
function deviceKeyOf(raw){const v=clean(raw,200);if(!v||v.length<8)return'';
 return crypto.createHash('sha256').update(SECRET+':device:'+v).digest('hex').slice(0,32);}
function deviceFromReq(req,b){return deviceKeyOf((b&&(b.deviceId||b.device))||req.headers['x-device-id']||'');}
function deviceFromState(state){const m=/~([A-Za-z0-9_-]{8,80})$/.exec(String(state||''));return m?deviceKeyOf(m[1]):'';}
function findDevice(key){return key?(db.devices||[]).find(d=>d.key===key)||null:null;}
function deviceBoundUser(d){return d?db.users.find(x=>x.id===d.userId)||null:null;}
function auditDevice(action,extra){db.audit=db.audit||[];db.audit.unshift({action,at:now(),kind:'device',...(extra||{})});}
/* Login (existing account): device ko us account se jod do (additional
   device bhi bind hota hai taake wahan naya account na bane). Device kisi
   aur ka ho to primary nahi badalta, bas userIds mein grandfather entry. */
function bindDeviceLogin(key,u,provider){if(!key||!u)return null;db.devices=db.devices||[];
 let d=findDevice(key);
 if(!d){d={key,userId:u.id,displayId:u.displayId,name:u.name,userIds:[u.id],banned:false,attempts:0,firstAt:now(),lastAt:now(),providers:[provider||'login']};db.devices.push(d);}
 else{d.lastAt=now();d.userIds=d.userIds||[d.userId];if(!d.userIds.includes(u.id))d.userIds.push(u.id);if(deviceExempt(u)){d.banned=false;delete d.banAt;}
  if(provider&&!(d.providers||[]).includes(provider)){d.providers=d.providers||[];d.providers.push(provider);}
  if(!deviceBoundUser(d)){d.userId=u.id;d.displayId=u.displayId;d.name=u.name;}}
 save();return d;}
/* Nayi registration se pehle check. Return: {ok:true} ya
   {ok:false} (block) ya {upgrade:user} (bound guest ko hi email/OAuth
   account bana do — wahi banda hai, doosra account nahi). */
function checkDeviceRegister(key,provider,label,exemptIdentity){
 if(exemptIdentity||!key)return{ok:true};
 const d=findDevice(key);if(!d)return{ok:true};
 const bound=deviceBoundUser(d);
 if(deviceHasExempt(d)){if(d.banned){d.banned=false;delete d.banAt;save();}return{ok:true};} /* v346 Owner/Muskan device kabhi block nahi */
 if(!bound){/* bound account delete ho gaya — device free hai */db.devices=db.devices.filter(x=>x.key!==key);return{ok:true};}
 if(bound.guest)return{ok:true,upgrade:bound};
 d.banned=true;d.banAt=now();d.attempts=(d.attempts||0)+1;d.lastAt=now();
 auditDevice('device-ban new-account attempt via '+provider+' ('+(label||'')+') bound ID '+bound.displayId+' '+bound.name,{device:key.slice(0,8),boundDisplayId:bound.displayId,provider});
 saveNow();return{ok:false,device:d,bound};}
function bindDeviceRegister(key,u,provider){const d=bindDeviceLogin(key,u,provider);
 if(d&&d.userId!==u.id&&!deviceExempt(deviceBoundUser(d))){/* naya account primary banega sirf free device par */}
 return d;}

/* v101 ROOM MODERATION ANTI-CHEAT (Koni): room chat mein gaali, doosri
   app ka naam/promo (Ahlan, Bigo, Yalla, Hawa, Poppo, Chamet, Tango,
   Azar waghera), link ya phone-number promo = message BLOCK + warning +
   account rooms se 30 minute mute/ban. Repeat par time badhta hai
   (30 -> 60 -> 120 ... max 8 ghante). Owner 1111 / Muskan 1003 exempt.
   Admin/Super/Owner unban kar sakta hai. Har violation owner audit mein.
   DM private hai — filter sirf room chat (public) par hai.
   Room image: caption/link par wahi filter; saaf image ja sakti hai lekin
   har message par Report hai — report par message hold (chat se hat jata
   hai) aur Owner review karta hai, auto-ban report se nahi hota. */
const MOD_APPS_STRONG=['ahlan','bigo','bigolive','yalla','poppo','chamet','liveme','uplive','mico','starmaker','weplay','nimbuzz','partystar','honeycam','tancent','soulchill','yoho','hiyaa','topTop'.toLowerCase()];
const MOD_APPS_CONTEXT=['hawa','tango','azar','soul','party'];
const MOD_ABUSE=['fuck','fucking','motherfucker','bitch','bastard','asshole','chutiya','madarchod','bhenchod','behnchod','randi','haramzada','haramzadi','bakchod','lund','choot','gaand','kamina','kameena'];
function modNormalize(text){let t=String(text||'').toLowerCase()
  .normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
  .replace(/0/g,'o').replace(/1/g,'i').replace(/3/g,'e').replace(/4/g,'a').replace(/5/g,'s').replace(/7/g,'t').replace(/@/g,'a').replace(/\$/g,'s');
 return t;}
function moderateText(text){const raw=String(text||'');const t=modNormalize(raw);
 const squashed=t.replace(/[^a-z]/g,'');
 for(const app of MOD_APPS_STRONG)if(squashed.includes(app))return{bad:true,reason:'other-app',hit:app};
 for(const app of MOD_APPS_CONTEXT){const re=new RegExp('\\b'+app+'\\b[^.]{0,24}\\b(app|live|voice|download|join|id|room|chat)\\b|\\b(app|download|join)\\b[^.]{0,24}\\b'+app+'\\b');
  if(re.test(t))return{bad:true,reason:'other-app',hit:app};}
 for(const w of MOD_ABUSE){if(new RegExp('\\b'+w).test(t)||squashed.includes(w))return{bad:true,reason:'abuse',hit:w};}
 if(/https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|me|pk|in|app|live|tv|co|link|site|online)\b|t\.me\/|wa\.me\/|bit\.ly|tinyurl/.test(t))
  return{bad:true,reason:'link',hit:'link'};
 const digits=raw.replace(/[^\d+]/g,'');
 if(/(?:\+?\d[\s\-()]*){10,}/.test(raw)&&digits.replace(/\D/g,'').length>=10)
  return{bad:true,reason:'phone',hit:'phone'};
 if(/\b(whatsapp|telegram|imo|viber)\b/.test(t)&&/\d/.test(raw))return{bad:true,reason:'phone',hit:'messenger-number'};
 return{bad:false};}
function roomMuteLeft(u){if(!u||u.role==='owner'||u.displayId==='1111')return 0;if((u.ownerReportBanUntil||0)>now())return u.ownerReportBanUntil-now();if(deviceExempt(u))return 0;if(u.roomBanPermanent)return Infinity;return Math.max(0,(u.roomMuteUntil||0)-now());}
function roomMuteMsg(u){if(u&&u.roomBanPermanent)return '🚫 Permanent ID ban — teesri violation. Owner hi Owner panel se unban kar sakta hai.';
 const m=Math.ceil(roomMuteLeft(u)/60000);
 if((u.ownerReportBanUntil||0)>now())return '🚫 Owner ID 1111 report karne par aapki ID '+m+' minute band hai.';
 return '🚫 Room ban — '+m+' minute baaki. Gaali / doosri app / link / number promo mana hai.';}
function punishModeration(u,room,hit,text){if(deviceExempt(u))return 0;
 u.modStrikes=(u.modStrikes||0)+1;
 /* Escalation (Koni): 1st 30min, 2nd 1 hour, 3rd PERMANENT ID ban —
    sirf Owner Owner panel se manually unban karega. */
 const permanent=u.modStrikes>=3;
 const mins=permanent?0:(u.modStrikes===2?60:30);
 if(permanent){u.roomBanPermanent=true;u.roomMuteUntil=0;}
 else u.roomMuteUntil=Math.max(now(),u.roomMuteUntil||0)+mins*60000;
 /* room se bahar + seat khaali */
 for(const r of db.rooms||[]){let changed=false;
  if((r.members||[]).some(m=>m.userId===u.id)){r.members=r.members.filter(m=>m.userId!==u.id);changed=true;}
  (r.seats||[]).forEach(x=>{if(x.userId===u.id){x.userId=null;x.name=null;x.mic=false;changed=true;}});
  if(changed)try{broadcast(r.id,'room',roomView(r));}catch(_){}}
 db.audit=db.audit||[];db.audit.unshift({action:'moderation-ban ID '+u.displayId+' '+u.name+' '+hit.reason+' ('+hit.hit+') '+(permanent?'PERMANENT':mins+'min')+' strike '+u.modStrikes+' room '+(room?room.name:''),at:now(),kind:'moderation',to:u.displayId,reason:hit.reason,hit:hit.hit,mins,permanent,text:String(text||'').slice(0,200)});
 saveNow();return permanent?-1:mins;}

/* v153 REPORT ANTI-CHEAT escalation (Koni): Owner report Accept kare to
   1st = sirf WARNING (ban nahi), 2nd = ID 30 minute band, 3rd = ID
   PERMANENT block (sirf Owner unban karega). Report strikes alag hain
   room-chat moderation strikes se. Warning/ban ka PM anti-cheat (Owner)
   ki taraf se user ke chat mein jata hai. Reject fake = koi strike nahi. */
function punishReport(u,report){
 if(deviceExempt(u))return{action:'exempt',mins:0,strikes:0,permanent:false};
 u.reportStrikes=(u.reportStrikes||0)+1;
 const strikes=u.reportStrikes;
 let action,mins=0,permanent=false;
 if(strikes===1){action='warning';}
 else if(strikes===2){action='ban30';mins=30;
  u.roomMuteUntil=Math.max(now(),u.roomMuteUntil||0)+30*60000;}
 else{action='permanent';permanent=true;u.roomBanPermanent=true;u.roomMuteUntil=0;}
 if(action!=='warning'){ /* ban par room/seat se bahar */
  for(const r of db.rooms||[]){let changed=false;
   if((r.members||[]).some(m=>m.userId===u.id)){r.members=r.members.filter(m=>m.userId!==u.id);changed=true;}
   (r.seats||[]).forEach(x=>{if(x.userId===u.id){x.userId=null;x.name=null;x.mic=false;changed=true;}});
   if(changed)try{broadcast(r.id,'room',roomView(r));}catch(_){}}}
 const owner=db.users.find(x=>x.role==='owner');
 const msgText=action==='warning'
  ?'⚠️ Anti-Cheat Warning — aapki ID par report proof ke saath sahi payi gayi. Ye pehli warning hai, ban nahi laga. Dobara report sahi hui to ID 30 minute band hogi, teesri baar permanent block.'
  :action==='ban30'
  ?'🚫 Anti-Cheat — doosri report sahi payi gayi, aapki ID 30 minute ke liye band hai. Agli baar permanent block hoga.'
  :'🚫 Anti-Cheat — teesri report sahi payi gayi, aapki ID PERMANENT block ho gayi hai. Sirf Owner unban kar sakta hai.';
 u.antiCheatNotice={action,strikes,at:now(),text:msgText};
 if(owner&&owner.id!==u.id){db.privateMessages=db.privateMessages||[];
  db.privateMessages.push({id:id(),cid:null,fromId:owner.id,toId:u.id,type:'text',text:msgText,at:now(),readAt:null,antiCheat:true});
  if(db.privateMessages.length>5000)db.privateMessages=db.privateMessages.slice(-5000);}
 db.audit=db.audit||[];db.audit.unshift({action:'report-punish ID '+u.displayId+' '+u.name+' '+action+' report-strike '+strikes,at:now(),kind:'report-punish',to:u.displayId,reportId:report?report.id:''});
 return{action,mins,strikes,permanent};}

/* v299 OWNER REPORT PROTECTION (Koni): Owner ID 1111 report nahi hoti —
   profile / room message / DM kahin se bhi nahi. Jo report karne ki
   koshish kare, usi ki ID ulta 30 minute band (Muskan samet sab par
   rule; sirf Owner khud exempt). Owner ke khilaf koi report banti hi
   nahi, purani open report auto reject/close. */
const isOwnerTarget=u=>!!u&&(u.role==='owner'||String(u.displayId)==='1111');
function closeOwnerReports(){let changed=0;const owner=db.users.find(isOwnerTarget);
 for(const r of db.reports||[]){if(r.status!=='open')continue;
  if(String(r.targetDisplayId||'')==='1111'||(owner&&r.targetId===owner.id)){
   r.status='rejected';r.decision='auto-owner-protection';r.decidedAt=now();changed++;}}
 for(const m of db.messages||[])if(m.held&&(String(m.displayId)==='1111'||(owner&&m.userId===owner.id))){m.held=false;delete m.heldBy;delete m.heldAt;changed++;}
 if(changed){db.audit=db.audit||[];db.audit.unshift({action:'owner-reports-auto-closed '+changed,at:now(),kind:'owner-protection',to:'1111'});saveNow();}
 return changed;}
function punishOwnerReportAttempt(reporter,via){
 const until=Math.max(now()+30*60000,reporter.ownerReportBanUntil||0);
 reporter.ownerReportBanUntil=until;reporter.roomMuteUntil=Math.max(reporter.roomMuteUntil||0,until);
 reporter.ownerReportAttempts=(reporter.ownerReportAttempts||0)+1;
 for(const r of db.rooms||[]){let changed=false;
  if((r.members||[]).some(m=>m.userId===reporter.id)){r.members=r.members.filter(m=>m.userId!==reporter.id);changed=true;}
  (r.seats||[]).forEach(x=>{if(x.userId===reporter.id){x.userId=null;x.name=null;x.mic=false;changed=true;}});
  if(changed)try{broadcast(r.id,'room',roomView(r));}catch(_){}}
 const owner=db.users.find(isOwnerTarget);
 const msgText='🚫 Owner ID 1111 report nahi hoti. Aap ne Owner ko report karne ki koshish ki, is liye aapki ID ulta 30 minute ke liye band ho gayi hai.';
 reporter.antiCheatNotice={action:'owner-report-ban',strikes:reporter.ownerReportAttempts,at:now(),text:msgText};
 if(owner&&owner.id!==reporter.id){db.privateMessages=db.privateMessages||[];
  db.privateMessages.push({id:id(),cid:null,fromId:owner.id,toId:reporter.id,type:'text',text:msgText,at:now(),readAt:null,antiCheat:true});
  if(db.privateMessages.length>5000)db.privateMessages=db.privateMessages.slice(-5000);}
 db.audit=db.audit||[];db.audit.unshift({action:'owner-report-attempt ID '+reporter.displayId+' '+reporter.name+' via '+via+' reverse-ban 30min',at:now(),kind:'owner-protection',to:reporter.displayId,mins:30});
 closeOwnerReports();saveNow();
 return{error:msgText,code:'owner-report-ban',mins:30,banUntil:until};}
closeOwnerReports();
function moderationBlock(res,u,room,text){const hit=moderateText(text);if(!hit.bad||deviceExempt(u))return false;
 const mins=punishModeration(u,room,hit,text);
 send(res,403,{error:mins<0?'⚠️ Warning! Message blocked — teesri violation par PERMANENT ID ban lag gaya hai. Sirf Owner unban kar sakta hai.':'⚠️ Warning! Message blocked — gaali, doosri app ka naam, link ya number promo mana hai. Aap rooms se '+mins+' minute ke liye ban hain.'+(u.modStrikes===2?' Agli violation par permanent ban hoga.':''),code:'moderation',mins,permanent:mins<0,reason:hit.reason});
 return true;}
function deviceView(d){const bound=deviceBoundUser(d);return{key:d.key,short:d.key.slice(0,8),
 displayId:bound?bound.displayId:(d.displayId||''),name:bound?bound.name:(d.name||''),
 userId:d.userId,accounts:(d.userIds||[d.userId]).length,banned:!!d.banned,attempts:d.attempts||0,
 firstAt:d.firstAt||0,lastAt:d.lastAt||0,banAt:d.banAt||0,providers:d.providers||[]};}
/* Room roles: Owner > Super Admin (sirf ek) > Admin > Member.
   Admin = mic open/lock/mute/invite. Super Admin = Admin + YouTube,
   room mode/settings, theme, notice, kick. Role sirf room Owner deta hai. */
function roomRoleOf(room,user){if(!room||!user)return null;
 if(user.role==='owner'||room.ownerId===user.id)return'owner';
 if(isCoOwner(user))return'coowner'; /* v231: har room mein Super Admin se upar */
 const a=(room.admins||{})[user.id];return a==='super'||a==='admin'?a:null;}
function roomRankOf(room,user){const r=roomRoleOf(room,user);return r==='owner'?3:r==='coowner'?2.5:r==='super'?2:r==='admin'?1:0;}
function roomRankById(room,userId){if(!userId)return 0;if(room.ownerId===userId)return 3;
 const u=db.users.find(x=>x.id===userId);if(u&&u.role==='owner')return 3;
 if(u&&isCoOwner(u))return 2.5;
 const a=(room.admins||{})[userId];return a==='super'?2:a==='admin'?1:0;}
/* v85 CP partners PAAS-PAAS baithte hain (Koni: door-door nahi, ek hi
   mic ke paas, dil beech mein). Dono seated door hon to adjacent kar do;
   doosra partner join/seat le to partner ke neighbour seat par; neighbour
   bhara ho to dono ko khaali adjacent pair par; teesre ko kabhi seat se
   nahi hataya jata; locked seat sirf Owner/Super rank par use hoti hai;
   mic on/off move par waisa hi rehta hai. */
function cpSeatRows(room){const n=(room.seats||[]).length;
 if(room.type==='sweet'&&n===10)return[[1,2],[3,4,5,6],[7,8,9,10]];
 const cols=(room.type==='couple'&&n<=2)?2:(n>8?5:4),rows=[]; /* v145: 9-20 seats har mode mein 5-col grid, CP paas-paas bhi usi hisaab se */
 for(let i=1;i<=n;i+=cols)rows.push(Array.from({length:Math.min(cols,n-i+1)},(_,k)=>i+k));
 return rows;}
function cpAdjacent(room,a,b){return cpSeatRows(room).some(r=>{const i=r.indexOf(a),j=r.indexOf(b);return i>=0&&j>=0&&Math.abs(i-j)===1;});}
function cpNeighbourSeats(room,n){const out=[];for(const r of cpSeatRows(room)){const i=r.indexOf(n);if(i<0)continue;
 if(i>0)out.push(r[i-1]);if(i<r.length-1)out.push(r[i+1]);}return out;}
function pairCpSeats(room,focusId,seatAudience){
 if(!room||!Array.isArray(room.seats))return false;let changed=false;
 const seatOf=id=>room.seats.find(x=>x.userId===id)||null;
 const byN=n=>room.seats.find(x=>x.n===n)||null;
 const member=id=>(room.members||[]).some(m=>m.userId===id);
 const moveTo=(userId,dest,micDefault)=>{const from=seatOf(userId);
   const mic=from?!!from.mic:!!micDefault,om=from?!!from.ownerMuted:false;
   const u=db.users.find(x=>x.id===userId);
   if(from){from.userId=null;from.name=null;from.mic=false;from.ownerMuted=false;}
   dest.userId=userId;dest.name=u?u.name:dest.name;dest.mic=mic;dest.ownerMuted=om;dest.locked=false;changed=true;};
 for(const bond of db.cpBonds||[]){
  let A=bond.aId,B=bond.bId;
  if(!member(A)||!member(B))continue;
  /* focus wala banda move hoga, partner apni seat par rahega pehle */
  if(focusId===A){const t=A;A=B;B=t;}
  const canLocked=Math.max(roomRankById(room,A),roomRankById(room,B))>=2;
  const usable=st=>st&&!st.userId&&(!st.locked||canLocked);
  let sa=seatOf(A),sb=seatOf(B);
  if(sa&&sb)continue; /* v217: dono mic par baithe hon to CP pairing kisi ko shift nahi karegi — manual mic change waisa hi rahega */
  if(!sa&&!sb)continue;
  if(sa&&!sb&&!seatAudience)continue;
  if(!sa&&sb&&!seatAudience)continue;
  /* 1) B ko A ke neighbour par (ya A ko B ke neighbour par) */
  let done=false;
  if(sa){for(const n of cpNeighbourSeats(room,sa.n)){const d=byN(n);
    if(usable(d)){moveTo(B,d,false);done=true;break;}}}
  if(!done&&sb){for(const n of cpNeighbourSeats(room,sb.n)){const d=byN(n);
    if(usable(d)){moveTo(A,d,false);done=true;break;}}}
  if(done)continue;
  /* 2) khaali adjacent pair par dono ko (teesra koi nahi hatta) */
  sa=seatOf(A);sb=seatOf(B);
  for(const row of cpSeatRows(room)){let placed=false;
   for(let i=0;i<row.length-1;i++){const d1=byN(row[i]),d2=byN(row[i+1]);
    const free1=usable(d1)||(sa&&d1===sa),free2=usable(d2)||(sb&&d2===sb);
    if(free1&&free2&&(d1!==sa||d2!==sb)){
     const micA=sa?!!sa.mic:false,micB=sb?!!sb.mic:false;
     if(sa&&sa!==d1&&sa!==d2){sa.userId=null;sa.name=null;sa.mic=false;}
     if(sb&&sb!==d1&&sb!==d2){sb.userId=null;sb.name=null;sb.mic=false;}
     moveTo(A,d1,micA);moveTo(B,d2,micB);placed=true;break;}}
   if(placed)break;}
 }
 if(changed)save();
 return changed;}
/* v152 All Mic Lock: flag on ho to har khaali mic locked rehta hai
   (baithe hue ki voice band nahi hoti); seat khaali hote hi dobara lock.
   Normal member locked mic par nahi baith sakta, Owner/Admin baith sakta hai. */
function applyAllMicLock(r){if(r&&r.allMicLocked)for(const x of r.seats||[])if(!x.userId)x.locked=true;}
/* v201 Koni glitch fix: ek ID = ek hi mic. Room owner hamesha upar
   wali pehli mic (seat 1) par — online ho ya offline, dobara online
   aaye tab bhi wahi ek seat. Duplicate seat par wahi ID kabhi nahi. */
function ensureHostSeat(r){if(!r||!r.ownerId||!(r.seats||[]).length)return false;
 let changed=false;const owner=userById(r.ownerId);if(!owner)return false;
 if(!(r.members||[]).some(m=>m.userId===r.ownerId)){r.members=r.members||[];r.members.unshift({userId:r.ownerId,seenAt:owner.lastSeen||0});changed=true;}
 const seen=new Set();
 for(const st of r.seats){if(!st.userId)continue;
  if(seen.has(st.userId)){st.userId=null;st.name=null;st.mic=false;changed=true;}else seen.add(st.userId);}
 /* v217 Koni: mic change shift hona chahiye. Owner/host ki seat
    default Mic 1 (upar, online/offline ek hi ID) hai, lekin host
    khud jis mic par change kare wahi uski seat ban jati hai
    (ownerSeatN) — roomView use wapas Mic 1 par nahi kheenchega. */
 let wantN=parseInt(r.ownerSeatN,10);if(!(wantN>=1&&wantN<=r.seats.length))wantN=1;
 const first=r.seats[wantN-1],cur=r.seats.find(st=>st.userId===r.ownerId);
 if(cur!==first){
  const mic=cur?!!cur.mic:false,om=cur?!!cur.ownerMuted:false;
  if(first.userId&&first.userId!==r.ownerId){
   const occ={userId:first.userId,name:first.name,mic:!!first.mic};
   const empty=r.seats.find(st=>st!==first&&st!==cur&&!st.userId);
   if(empty){empty.userId=occ.userId;empty.name=occ.name;empty.mic=occ.mic;empty.locked=false;}
  }
  if(cur){cur.userId=null;cur.name=null;cur.mic=false;cur.ownerMuted=false;}
  first.userId=r.ownerId;first.name=owner.name;first.mic=mic;first.ownerMuted=om;first.locked=false;changed=true;
 }
 return changed;}
function roomView(r){applyAllMicLock(r);const _pr=pruneRoomMembers(r),_hs=ensureHostSeat(r);if(_pr||_hs)save();applyAllMicLock(r);try{pairCpSeats(r,null,false);}catch(_){} if(ensureHostSeat(r))save(); /* v201 CP pairing bhi owner ko pehli mic se na hataye */
 const seatOf={};for(const st of r.seats||[])if(st.userId&&seatOf[st.userId]==null)seatOf[st.userId]=st.n;
 const members=(r.members||[]).map(m=>{const u=userById(m.userId);
  const roomRole=r.ownerId===m.userId?'owner':(u&&isCoOwner(u)?'coowner':(((r.admins||{})[m.userId])||null));
  if(!u)return{...m,roomRole,online:false};levels(u);return{...m,roomRole,coOwner:isCoOwner(u),name:u.name,displayId:u.displayId,role:u.role,vip:u.vip,svip:u.svip,level:u.level,giftSent:u.giftSent||0,xp:u.xp||0,picture:dpUrl(u),customDp:!!u.customDp,equipped:u.equipped||{},seatStyle:seatStyleOf(u),micTheme:micThemeOf(u),cp:cpLite(u.id),tribe:tribeBadgeOf(u),online:isOnline(u),away:isAwayId(u.id),seat:seatOf[u.id]||null,audience:!seatOf[u.id],lastSeen:presence.get(u.id)||u.lastSeen||0};});
 const onlineMembers=members.filter(m=>m.online);
 /* v247 Koni: jo offline ho wo room mein NA dikhe, offline hi dikhe.
    Seat data delete nahi hota — wapas online aaye to wahi seat wapas. */
 const _visIds=new Set(onlineMembers.map(m=>m.userId));
 const visMembers=onlineMembers;
 const visSeats=(r.seats||[]).map(st=>st.userId&&!_visIds.has(st.userId)?{...st,userId:null,name:null,mic:false,ownerMuted:false}:st);
 /* v154 room member ranking (Koni): upar step-by-step NO.1,2,3...
    Owner/Host pehle, phir badi purchasing ID (SVIP>VIP), phir bada
    level, phir zyada gift bhejna (spend). Sirf asal room members,
    duplicate ID ek hi baar. */
 const _seenRank=new Set();
 const rankedMembers=visMembers.filter(m=>m&&m.userId&&m.displayId&&!_seenRank.has(m.userId)&&_seenRank.add(m.userId)).slice().sort((a,b)=>
  ((b.role==='owner'?1:0)-(a.role==='owner'?1:0))||
  ((b.userId===r.ownerId?1:0)-(a.userId===r.ownerId?1:0))||
  ((b.svip||0)-(a.svip||0))||((b.vip||0)-(a.vip||0))||
  ((b.level||0)-(a.level||0))||((b.giftSent||0)-(a.giftSent||0))||
  ((b.xp||0)-(a.xp||0))||((b.online?1:0)-(a.online?1:0))||
  String(a.displayId).localeCompare(String(b.displayId),undefined,{numeric:true})
 ).map((m,i)=>({userId:m.userId,name:m.name,displayId:m.displayId,role:m.role,coOwner:!!m.coOwner,roomRole:m.roomRole,vip:m.vip||0,svip:m.svip||0,level:m.level||0,giftSent:m.giftSent||0,picture:m.picture,customDp:!!m.customDp,equipped:m.equipped||{},tribe:m.tribe||null,online:!!m.online,away:!!m.away,seat:m.seat||null,rankNo:i+1}));
 return{id:r.id,name:r.name,type:r.type,country:r.country,ownerId:r.ownerId,ownerName:r.ownerName,
 memberCount:visMembers.length,insideCount:visMembers.length,onlineCount:onlineMembers.length,awayCount:visMembers.filter(m=>m.away).length,admins:r.admins||{},ownerLevel:(()=>{const o=userById(r.ownerId);return o?(levels(o),o.level):0;})(),ownerRole:(()=>{const o=userById(r.ownerId);return o?o.role:'member';})(),ownerVip:(()=>{const o=userById(r.ownerId);return o?o.vip||0:0;})(),ownerSvip:(()=>{const o=userById(r.ownerId);return o?o.svip||0:0;})(),ownerDisplayId:(()=>{const o=userById(r.ownerId);return o?o.displayId:'';})(),ownerPicture:(()=>{const o=userById(r.ownerId);return o?(dpUrl(o)):'';})(),ownerCustomDp:false,ownerSeatStyle:seatStyleOf(userById(r.ownerId)),ownerMicTheme:micThemeOf(userById(r.ownerId)),
 seatedCount:new Set(visSeats.filter(s=>s.userId).map(s=>s.userId)).size,audienceCount:visMembers.filter(m=>m.audience).length,micOnCount:visSeats.filter(s=>s.userId&&s.mic).length,
 seats:visSeats,seatCount:(r.seats||[]).length,locked:!!r.locked,allMicLocked:!!r.allMicLocked,members:visMembers,rankedMembers,giftTotal:roomHeat(r),...roomLevelView(r),rank:roomRank(r),theme:r.theme||'theme0',yt:r.yt||null,music:(r.music&&r.music.playing&&now()-r.music.at<45000)?{userId:r.music.userId,name:r.music.name,playing:true}:null,createdAt:r.createdAt,notice:r.notice||'Welcome to Sahil Khan Voice Club',customTheme:r.customTheme||null,featured:db.settings.featuredRoom===r.id,topGifters:generousFor(r.id).daily.slice(0,3)};}
/* v129 slim room card (home/leaderboard list): pehle har room ka FULL
   roomView jata tha — saare members, seats, admins, YouTube aur custom
   theme ki poori photo (data URL) har card ke saath. Ab sirf card ko
   chahiye wohi: counts, owner info, 8 member preview (online pehle),
   isMember flag. Full room join par waisa hi milta hai. */
function roomCardView(r,meId){if(pruneRoomMembers(r))save();
 const seatOf={};for(const st of r.seats||[])if(st.userId&&seatOf[st.userId]==null)seatOf[st.userId]=st.n;
 const all=(r.members||[]).map(m=>{const u=userById(m.userId);if(!u)return null;levels(u);
  return{userId:m.userId,name:u.name,displayId:u.displayId,role:u.role,vip:u.vip,svip:u.svip,
   level:u.level,picture:dpUrl(u),customDp:!!u.customDp,equipped:u.equipped||{},tribe:tribeBadgeOf(u),
   online:isOnline(u),away:isAwayId(u.id),seat:seatOf[u.id]||null};}).filter(Boolean);
 const online=all.filter(m=>m.online); /* v247 offline room card par bhi nahi */
 const preview=online.slice(0,8);
 const o=userById(r.ownerId);if(o)levels(o);
 return{id:r.id,name:r.name,type:r.type,country:r.country,ownerId:r.ownerId,ownerName:r.ownerName,
  memberCount:online.length,insideCount:online.length,onlineCount:online.length,awayCount:online.filter(m=>m.away).length,
  seatedCount:new Set(online.filter(m=>m.seat).map(m=>m.userId)).size,
  audienceCount:online.filter(m=>!m.seat).length,
  micOnCount:(r.seats||[]).filter(x=>x.userId&&x.mic&&online.some(m=>m.userId===x.userId)).length,
  seatCount:(r.seats||[]).length,locked:!!r.locked,members:preview,onlineMembers:online.slice(0,8),
  isMember:!!(meId&&(r.ownerId===meId||all.some(m=>m.userId===meId))),
  giftTotal:roomHeat(r),...roomLevelView(r),rank:roomRank(r),theme:r.theme||'theme0',createdAt:r.createdAt,
  featured:db.settings.featuredRoom===r.id,
  ownerLevel:o?o.level:0,ownerRole:o?o.role:'member',ownerVip:o?o.vip||0:0,ownerSvip:o?o.svip||0:0,
  ownerDisplayId:o?o.displayId:'',
  ownerPicture:o?(dpUrl(o)):'',
  ownerCustomDp:false};}
// ---- games (server decides result; bets locked before result) ----
/* v421 Khan: purane multiplier wapas sab games — winning kam nahi dikhegi,
   control chance par sakht hai: panel Winning kam = chhote result, bade rare */
const GAMES={greedy:{name:'Lucky Fruits',options:[['bar','BAR',30],['watermelon','Watermelon',12],['lemon','Lemon',8],['banana','Banana',6],['apple','Apple',3]]}, /* v430: ye BADA tile/pad multiplier hai; chhota x2 tile hamesha sirf x2 dega */
 supercar:{name:'Supercar',options:[2,5,8,18,20,30,50,66,88,100].map(m=>['x'+m,'🏎️ x'+m,m])},
 football:{name:'Bunty Football',options:[2,5,8,18,20,30,50,66,88,100].map(m=>['x'+m,'⚽ x'+m,m])},
 redcar:{name:'Red Supercar Greedy',options:[2,5,8,18,20,30,50,66,88,100].map(m=>['x'+m,'🏎️ x'+m,m])}};
/* v97 Greedy ring — clockwise from top-left, same layout as client TILES.
   Row1: apple lemonx2 BAR lemon apple | right: applex2 Lucky banana |
   bottom R->L: apple watermelonx2 watermelon banana apple |
   left bottom->up: lemon Lucky bananax2 */
const GREEDY_TILES=[['apple',0],['lemon',1],['bar',0],['lemon',0],['apple',0],['apple',1],['lucky',0],['banana',0],['apple',0],['watermelon',1],['watermelon',0],['banana',0],['apple',0],['lemon',0],['lucky',0],['banana',1]];
function greedyFruitTile(winKey){return Math.max(0,GREEDY_TILES.findIndex(x=>x[0]===winKey&&!x[1]));}
/* v359/v430: final tile jeet wale fruit ka hi hoga; x2 badge wala
   CHHOTA tile aaye to payout sirf x2 (bade multiplier ka double nahi),
   bada tile aaye to pad wala multiplier. Lucky par light ruk kar
   dobara ghoomti hai (chhota Lucky kul 2 / bada Lucky kul 3 spin)
   phir final fruit tile par hisaab hota hai. */
function greedyPickTile(winKey,ctl,patternCls){ctl=ctl||gameControl('greedy');
 const normal=GREEDY_TILES.map((x,i)=>[x,i]).filter(([x])=>x[0]===winKey&&!x[1]).map(([,i])=>i);
 const dbl=GREEDY_TILES.map((x,i)=>[x,i]).filter(([x])=>x[0]===winKey&&x[1]).map(([,i])=>i);
 const _wpX=Math.min(100,Math.max(10,ctl.winPercent||50));
 if(_wpX<=10&&dbl.length)return{tileIndex:dbl[0],lucky:false,luckyKind:null,luckySpins:0,fruitTileIndex:dbl[0]};
 if(patternCls==='small'&&dbl.length)return{tileIndex:dbl[0],lucky:false,luckyKind:null,luckySpins:0,fruitTileIndex:dbl[0]}; /* v432 pattern chhota round: sirf chhota x2 tile, Lucky nahi */
 if(patternCls==='big'){const ft=normal[crypto.randomInt(normal.length||1)]??greedyFruitTile(winKey);
  if(crypto.randomInt(1000)<Math.min(25,(ctl.luckyChancePercent||0)*2)*10){const bigL=crypto.randomInt(100)<ctl.bigLuckyPercent;
   return{tileIndex:bigL?6:14,lucky:true,luckyKind:bigL?'big':'small',luckySpins:bigL?ctl.bigLuckySpins:ctl.smallLuckySpins,fruitTileIndex:ft};}
  return{tileIndex:ft,lucky:false,luckyKind:null,luckySpins:0,fruitTileIndex:ft};} /* v432 pattern bada round: bada tile hi, Lucky kabhi kabhi isi par */ /* v431 Khan: 10% par sirf chhota x2 tile — bada tile/Lucky bilkul nahi, payout sirf x2 */
 const _x2Eff=Math.min(100,(ctl.x2ChancePercent||0)*Math.pow(_wpX/80,2)); /* v419 x2 sakht: 50% par set ka ~39% hi double, 80% par set wala, 100% par zyada */
 const fruitTileIndex=(dbl.length&&crypto.randomInt(1000)<_x2Eff*10)?dbl[0]:normal[crypto.randomInt(normal.length||1)]??greedyFruitTile(winKey);
 /* v361 Koni: chhota Lucky kul 2 spin, bada Lucky kul 3 spin
    (Owner panel se badal sakta hai, minimum yahi rahega). */
 if(crypto.randomInt(1000)<(ctl.luckyChancePercent||0)*Math.pow(_wpX/80,2)*10){ /* v419 Lucky bhi 50% par kam */const big=crypto.randomInt(100)<ctl.bigLuckyPercent;
  return{tileIndex:big?6:14,lucky:true,luckyKind:big?'big':'small',luckySpins:big?ctl.bigLuckySpins:ctl.smallLuckySpins,fruitTileIndex};}
 return{tileIndex:fruitTileIndex,lucky:false,luckyKind:null,luckySpins:0,fruitTileIndex};}
/* v352 Koni: Greedy bet gayab / winner nahi — active round (bets samet)
   disk par persist hai. Server restart/deploy/upgrade par bet nahi
   gayab hogi, round wahi chalega aur winner settle hokar dikhega. */
let rounds=(db.gameRounds&&typeof db.gameRounds==='object'&&!Array.isArray(db.gameRounds))?db.gameRounds:{};
db.gameRounds=rounds;
const syncRounds=()=>{db.gameRounds=rounds;};
const gameControl=g=>{normalizeGameSettings();return{...db.settings.games.controls[g]};};
/* v423: payout scaling bilkul nahi — jeet = bet x board par likha
   multiplier (Apple 30,000 x2 = 60,000). Winning% sirf result ke
   chance ko ghumata hai, milne wale coins ko kabhi kam nahi karta. */
function gameOpen(c){if(c.startTime===c.endTime)return true;
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());
 const cur=(+parts.find(x=>x.type==='hour').value%24)*60+(+parts.find(x=>x.type==='minute').value);
 const toMin=t=>{const[a,b]=t.split(':').map(Number);return a*60+b;};const a=toMin(c.startTime),b=toMin(c.endTime);
 return a<b?cur>=a&&cur<b:cur>=a||cur<b;}
const gameHash=(r)=>crypto.createHash('sha256').update(r.id+':'+r.secretKey+':'+(r.secretTile==null?'':r.secretTile)+':'+(r.secretFruitTile==null?'':r.secretFruitTile)+':'+(r.secretLuckyKind||'')+':'+r.salt+':'+r.control.winPercent).digest('hex');
/* v100: public game balance — har player ke total coins scoreboard/last-5 mein dikhte hain (Owner = ∞) */
const gameBalance=(userId,fallback)=>{const u=userById(userId);
 return u?(u.role==='owner'?'∞':u.coins):(fallback!=null?fallback:null);};
const withBalance=x=>({...x,balance:gameBalance(x.userId,x.balance)});
function winningCurveK(g,wp){const base=g==='greedy'?1.85:1.75;
 /* v425 Khan bareeki se sakht: panel Winning kam karte hi chhote 2x/Apple
    result dominant, bade BAR/Watermelon/77/x30+ bahut rare. 30% par
    Apple ~92%, Fruit x2 kul ~99.6%, Car/Football x2 ~89%; 50% par bhi
    Apple ~80%, x2 ~74%, bade kam. 50 se zyada par bade dheere badhte. */
 return Math.max(0.80,Math.min(4.00,base+(50-wp)*(wp<50?0.040:0.014)));}

/* v432 Khan pattern (50% par, sab Greedy/games same rule):
   3-6 chhote 2x result, phir ek bada result, phir dobara naya
   aage-peeche cycle. Chhote kitne aayenge ye har cycle mein badalta
   hai (3 ke baad bada aane ka chance badhta jata hai, 6 ke baad
   pakka bada) — kis ke baad kya marega pehle se samajh nahi aayega,
   aur chhota/bada fruit ya x bhi multiple mix mein ghumta rahega,
   ek hi cheez bar-bar nahi. BAR ghante mein 1-2 dafa: 2 ho jayein
   to ghanta poora hone tak BAR band, aur 55 minute se BAR na aaya
   ho (game chal raha ho) to agle bade round par BAR pakka.
   Streak pichhle asal results se banti hai (result.mult<=2 chhota),
   sirf 50% wale rounds ginay jate hain. Result round shuru par
   locked (Anti-Cheat), bets dekh kar kabhi nahi badalta. Panel
   50% se hataya to purani curve / sakht 10% rule waisi hi chalegi. */
function patternStreak(g){let n=0;for(const h of (db.gameHistory||[])){if(h.game!==g)continue;
 const m=h.result&&h.result.mult;if(m!=null&&m<=2)n++;else break;}return n;}
function weightedChoice(pairs){const tot=pairs.reduce((a,x)=>a+x[1],0);let x=(crypto.randomInt(1000000000)/1000000000)*tot;
 for(const pr of pairs){x-=pr[1];if(x<0)return pr[0];}return pairs[pairs.length-1][0];}
/* v477 Khan OK pattern (50% par, SAARI Greedy/games same rule):
   har cycle mein pehle secret random 1-5 chhote 2x (1:10% 2:25%
   3:30% 4:22% 5:13%, average 3), phir ek bada, phir naya cycle
   nayi ginti ke saath — kabhi 2 chhote phir bada, kabhi 4-5, kabhi
   1, koi judge/track nahi kar payega. Greedy chhote fruit bag-
   shuffle se aate hain (Apple/Banana/Lemon/Watermelon ka bag ghumta
   hai): Lemon chhota aaya to agla chhota Watermelon/Apple/Banana,
   ek hi cheez lagataar do baar kabhi nahi. Bada bhi pichhle bade
   se alag aur pichhle result se bhi alag — bada Apple aaya to
   agla bada Watermelon/Banana/Lemon/BAR, saare multiplier ghumte
   rahenge, BAR kabhi-kabhi (ghante mein zyada se zyada 2, 55 min
   se na aaya ho aur game chal raha ho to agle bade par pakka).
   Supercar/Red/Football mein chhota sirf x2 hai, bada x5-x100
   pichhle bade se alag ghumega. Cycle ki haalat db.gamePattern
   mein save hai, restart/deploy par pattern wahi se chalega.
   Result round shuru par locked (Anti-Cheat), bets dekh kar kabhi
   nahi badalta. Panel 50% se hataya to purani curve / sakht 10%
   rule waisi hi chalegi. */
function patternTarget(){return weightedChoice([[1,10],[2,25],[3,30],[4,22],[5,13]]);}
function patternState(g){db.gamePattern=db.gamePattern||{};let st=db.gamePattern[g];
 if(!st||typeof st!=='object'){st=db.gamePattern[g]={smalls:Math.min(5,patternStreak(g)),target:patternTarget(),bag:[],lastSmall:null,lastBig:null};
  const hb=(db.gameHistory||[]).find(h=>h.game===g&&h.result&&h.result.mult>2);if(hb)st.lastBig=hb.result.key;
  const hs=(db.gameHistory||[]).find(h=>h.game===g&&h.result&&h.result.key);if(hs&&hs.result.mult<=2)st.lastSmall=hs.result.key;}
 if(!Array.isArray(st.bag))st.bag=[];
 if(!(st.target>=1&&st.target<=5))st.target=patternTarget();
 if(!(st.smalls>=0))st.smalls=0;
 return st;}
function patternSmallFruit(st,prevKey){const fruits=['apple','banana','lemon','watermelon'];
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=crypto.randomInt(i+1);const t=a[i];a[i]=a[j];a[j]=t;}return a;};
 if(!st.bag.length){const first=fruits.filter(k=>k!==st.lastSmall&&k!==prevKey);
  const pick=first[crypto.randomInt(first.length)];
  st.bag=[pick,...shuffle(fruits.filter(k=>k!==pick))];}
 let key=st.bag.shift();
 if(key===st.lastSmall||key===prevKey){const ok=st.bag.filter(k=>k!==st.lastSmall&&k!==prevKey);
  if(ok.length){const t=ok[crypto.randomInt(ok.length)];st.bag[st.bag.indexOf(t)]=key;key=t;}
  else{st.bag=[key];const rest=fruits.filter(k=>k!==key&&k!==prevKey&&k!==st.lastSmall);key=rest[crypto.randomInt(rest.length)];}}
 st.lastSmall=key;return key;}
function patternPick(g){const opts=GAMES[g].options,byKey=k=>opts.find(o=>o[0]===k);
 const st=patternState(g);
 const prev=(db.gameHistory||[]).find(h=>h.game===g&&h.result&&h.result.key);
 const prevKey=prev?prev.result.key:null;
 if(st.smalls<st.target){st.smalls++;
  if(g==='greedy')return{opt:byKey(patternSmallFruit(st,prevKey)),cls:'small'};
  st.lastSmall='x2';return{opt:byKey('x2'),cls:'small'};}
 /* bada round: naya cycle, nayi secret ginti */
 st.smalls=0;st.target=patternTarget();
 if(g==='greedy'){
  const hourAgo=now()-3600000;
  const barTimes=(db.gameHistory||[]).filter(h=>h.game==='greedy'&&h.result&&h.result.key==='bar'&&h.at>hourAgo);
  const lastBar=(db.gameHistory||[]).find(h=>h.game==='greedy'&&h.result&&h.result.key==='bar');
  const gameRunning=prev&&now()-prev.at<15*60000;
  if(barTimes.length<2&&gameRunning&&st.lastBig!=='bar'&&prevKey!=='bar'&&(!lastBar||now()-lastBar.at>55*60000)){st.lastBig='bar';return{opt:byKey('bar'),cls:'big'};}
  const pool=[['apple',36],['banana',23],['lemon',18],['watermelon',11],['bar',barTimes.length>=2?0:12]]
   .filter(([k,w])=>w>0&&k!==st.lastBig&&k!==prevKey);
  const key=weightedChoice(pool);st.lastBig=key;return{opt:byKey(key),cls:'big'};}
 const pool=[['x5',30],['x8',24],['x18',16],['x20',12],['x30',8],['x50',5],['x66',2.5],['x88',1.5],['x100',1]]
  .filter(([k])=>k!==st.lastBig&&k!==prevKey);
 const key=weightedChoice(pool);st.lastBig=key;return{opt:byKey(key),cls:'big'};}
function pickWeighted(g){const opts=GAMES[g].options;let weights=opts.map(o=>1/o[2]);
 if(Math.min(100,Math.max(10,gameControl(g).winPercent||50))===50)return patternPick(g); /* v432 pattern sirf 50% par */
 /* v431 Khan sakht 10% rule (sab Greedy/games): panel Winning 10%
    par SIRF chhote 2x result — bade bilkul nahi. Greedy: BAR nahi,
    sirf woh fruit jinka chhota x2 tile hai (Apple/Banana/Lemon/
    Watermelon, tile greedyPickTile mein zabardasti chhota x2, Lucky
    bhi nahi) payout sirf x2. Fruit: Watermelon/Plum x2, 77 nahi.
    Supercar/Football: sirf x2, x5+ nahi. Chhote options barabar mix
    mein aayenge taaki ek hi fruit/x par sab bet karke har round
    double na lein. 11% se upar purani curve waisi hi. Result round
    shuru par locked (Anti-Cheat), bets dekh kar nahi badalta. */
 {const _wpStrict=Math.min(100,Math.max(10,gameControl(g).winPercent||50));
  if(_wpStrict<=10){const small=g==='greedy'?opts.filter(o=>GREEDY_TILES.some(t=>t[0]===o[0]&&t[1])):opts.filter(o=>o[2]<=2);
   return{opt:small[crypto.randomInt(small.length)],cls:'small'};}}
 if(g==='supercar'||g==='football'||g==='redcar'){
  /* v372 Koni: wheel par likha x hi pura milega (x1.3/x2.4/.../x65,
     decimal scaling khatam). Panel Winning % ab chance ghumata hai:
     % zyada = bade x zyada aayenge, % kam = chhote x zyada, bade x
     kam (Owner saving). Saath mix: pichhla result dobara kam, jo
     kuch rounds se nahi aaya uska chance thoda zyada — aage-peeche
     chalta rahega, koi ek x samajh kar loss nahi karayega. Result
     round shuru hote hi locked (Anti-Cheat ON), bets dekh kar
     kabhi nahi badalta. */
  const wp=Math.min(100,Math.max(10,gameControl(g).winPercent||50));
  const k2=winningCurveK(g,wp); /* v421: 50% par x88/x100 ~0.5% kul, 30% par ~0.06% — winning kam to sirf chhote x2/x5 type zyada */
  weights=opts.map(o=>Math.pow(o[2],-k2));
  /* v421 sakhti: repeat/drought mix adjustments hata diye — woh chhote result dabaa kar bade x ko wapas upar le aate thay. Ab sirf Winning% curve + neeche anti-repeat big suppression. */}
 else if(g==='greedy'){
  /* v366 Koni: sirf Apple hi jeet raha tha — purana formula exponent ko
     max par dhakel kar Apple ~99% kar deta tha. Ab MIX winning:
     Apple sab se zyada, phir Banana, Lemon, Watermelon, BAR sab se kam
     — lekin har fruit aage-peeche aata rahega. Owner winPercent zyada
     = bade multiplier zyada, kam = chhote fruit zyada. Result round
     shuru hote hi server par locked (Anti-Cheat ON, commit hash) aur
     current bets dekh kar kabhi nahi badalta — mix sirf pichhle
     results se banta hai, taake ek hi fruit baar-baar na aaye. */
  const wp=Math.min(100,Math.max(10,gameControl(g).winPercent||50));
  const k=winningCurveK(g,wp); /* v421: 50% Greedy BAR ~1.2%, Watermelon ~5.9%, Apple ~62%; Fruit 77 ~4.5%. 30% par BAR ~0.4%, 77 ~2% */
  weights=opts.map(o=>Math.pow(o[2],-k));
  /* v421 sakhti: repeat/drought mix hata — Apple/x2 dabne se BAR/77 upar aata tha. Sirf curve + anti-repeat. */}
 /* v419 bade result bar-bar nahi: pichhle 2 rounds mein bada result
    (Greedy Watermelon/BAR, Fruit 77, Car/Football x24+) aaya ho to agle round
    bade options ka weight aur 75% dab jata hai — result phir bhi
    round shuru hote hi locked (Anti-Cheat), bets dekh kar nahi badalta. */
 {const _wpNow=Math.min(100,Math.max(10,gameControl(g).winPercent||50));
  const _bigMult=g==='greedy'?12:30;
  if(_wpNow<50)opts.forEach((o,i)=>{if(o[2]>=_bigMult)weights[i]*=Math.pow(_wpNow/50,2);}); /* v425: 30% par bade weight aur 64% dab, 10% par 96% dab */
  const _recentBig2=null; /* v421 purane multiplier: bada = Greedy Watermelon/BAR, Fruit 77, Car/Football x30+ (88x samet) */
  const _recentBig=(db.gameHistory||[]).filter(h=>h.game===g&&h.result&&h.result.key).slice(0,2)
   .some(h=>{const o=opts.find(x=>x[0]===h.result.key);return o&&o[2]>=_bigMult;});
  if(_recentBig)opts.forEach((o,i)=>{if(o[2]>=_bigMult)weights[i]*=0.10; /* v421 bada aaya to agle rounds aur sakht dabao */});}
 const total=weights.reduce((a,b)=>a+b,0);
 let x=(crypto.randomInt(1000000000)/1000000000)*total;
 for(let i=0;i<opts.length;i++){x-=weights[i];if(x<0)return{opt:opts[i],cls:opts[i][2]<=2?'small':'big'};}return{opt:opts[opts.length-1],cls:'big'};}
function newRound(g){const control=gameControl(g),_pickW=pickWeighted(g),win=_pickW.opt;
 db.gameRoundSeq=db.gameRoundSeq||{};db.gameRoundSeq[g]=(db.gameRoundSeq[g]||0)+1;
 const pick=g==='greedy'?greedyPickTile(win[0],control,_pickW.cls):null;
 const _greedyTile=g==='greedy'?GREEDY_TILES[pick.fruitTileIndex]:null;
 rounds[g]={id:id(),game:g,roundNo:db.gameRoundSeq[g],startedAt:now(),endsAt:now()+control.roundSeconds*1000,bets:[],result:null,secretKey:win[0],
  payoutMult:g==='greedy'?(_greedyTile&&_greedyTile[1]?2:win[2]):win[2], /* v430 round shuru par lock: chhota x2, bada pad wala */
  secretTile:pick?pick.tileIndex:null,secretLucky:pick?pick.lucky:false,
  secretLuckyKind:pick?pick.luckyKind:null,secretLuckySpins:pick?pick.luckySpins:0,
  secretFruitTile:pick?pick.fruitTileIndex:null,salt:crypto.randomBytes(16).toString('hex'),control};
 rounds[g].commit=gameHash(rounds[g]);syncRounds();save();
 const _r=rounds[g];setTimeout(()=>{if(rounds[g]===_r&&!_r.result)settle(g);},Math.max(0,_r.endsAt-now()));
 return rounds[g];}
function settle(g){const r=rounds[g];if(!r||r.result)return r;const win=GAMES[g].options.find(o=>o[0]===r.secretKey);
 /* v430 Khan payout hisaab: BADA Apple x3, bada Banana x6, bada
    Lemon x8, bada Watermelon x12, BAR x30. CHHOTA x2 badge wala
    Apple/Banana/Lemon/Watermelon aaye to har ek par sirf x2 milega
    (bade ka double nahi — Lemon x16/Banana x12/Watermelon x24 nahi).
    Lucky ke baad final fruit tile hi hisaab deta hai: chhota Lucky
    kul 2 spin, bada Lucky kul 3 spin. Winning% sirf chance hai,
    payout multiplier ko kam/zyada nahi karta. */
 const fruitTileIdx=g==='greedy'?(r.secretFruitTile!=null?r.secretFruitTile:r.secretTile):null;
 const tile=g==='greedy'?GREEDY_TILES[fruitTileIdx]:null;
 /* v372/v420: Supercar/Football bilkul likha hua x pura —
    x100 par jeet = bet x100, board wala number hi milega. */
 const _legacyGreedyBase={bar:30,watermelon:12,lemon:8,banana:6,apple:2}[win[0]];
 const eff=g==='greedy'?(Number.isFinite(r.payoutMult)?r.payoutMult:(_legacyGreedyBase!=null?_legacyGreedyBase*(tile&&tile[1]?2:1):win[2])):win[2]; /* v430 se pehle ka adhoora round purane hisaab par settle, naya round snapshot wala */
 /* v190 Koni: TEENO games mein same tabdeeli — result stage itna
    lamba ke SLOW smooth ghoomna (Greedy Lucky par chhota 2 baar /
    bada 3 baar extra, wheel 7.2s) + centre result pure 7 second
    dikh sake; Owner ka resultSeconds isse bada ho to wahi chalega. */
 const minResultSec=(g==='greedy'?17:16)+Math.max(0,(r.control.winnerShowSeconds||7)-7);
 r.nextAt=now()+Math.max(r.control.resultSeconds+4,minResultSec)*1000;
 r.result={key:win[0],label:win[1],mult:eff,baseMult:win[2],roundNo:r.roundNo||null,
  tileIndex:g==='greedy'?r.secretTile:null,tileKey:tile?tile[0]:null,x2:!!(tile&&tile[1]),lucky:!!r.secretLucky,
  luckyKind:g==='greedy'?(r.secretLuckyKind||null):null,luckySpins:g==='greedy'?(r.secretLuckySpins||0):0,
  fruitTileIndex:g==='greedy'?(r.secretFruitTile!=null?r.secretFruitTile:r.secretTile):null,
  winPercent:r.control.winPercent,at:now(),commit:r.commit,reveal:r.salt,verified:gameHash(r)===r.commit};
 const _paidByUser={};const _winCap=g==='greedy'?Math.min(600000,(r.control&&r.control.maxWin)||600000):Infinity;
 r.payouts=r.bets.map(b=>{const won=b.choice===win[0];const rawPay=won?Math.floor(b.amount*eff):0;
  /* v369: per-user per-round win cap (Lucky Fruits 6 lakh hard cap) */
  const _already=_paidByUser[b.userId]||0;const pay=Math.max(0,Math.min(rawPay,_winCap-_already));_paidByUser[b.userId]=_already+pay;
  const u=db.users.find(x=>x.id===b.userId);if(u&&pay&&u.role!=='owner')u.coins+=pay;if(u&&pay)u.xp=(u.xp||0)+pay;
  if(u)levels(u);
  return{userId:b.userId,name:b.name,displayId:b.displayId||(u&&u.displayId)||'',picture:b.picture||(u&&u.picture)||'',role:b.role||(u&&u.role)||'member',level:u?u.level:0,vip:u?u.vip:0,svip:u?u.svip:0,equipped:(u&&u.equipped)||b.equipped||{},customDp:!!(u&&u.customDp),choice:b.choice,amount:b.amount,won,mult:eff,pay,rawPay,capped:pay<rawPay,at:b.at};});
 for(const x of r.payouts)x.balance=gameBalance(x.userId);
 const agg={};for(const x of r.payouts){const a=agg[x.userId]||(agg[x.userId]={...x,bet:0,pay:0,net:0});a.bet+=x.amount;a.pay+=x.pay;a.net=a.pay-a.bet;}
 r.allWinners=Object.values(agg).filter(x=>x.pay>0).sort((a,b)=>b.pay-a.pay||b.net-a.net).map((x,i)=>({...x,rank:i+1}));
 r.winners=r.allWinners.slice(0,3);
 r.losers=Object.values(agg).filter(x=>x.pay===0).sort((a,b)=>b.bet-a.bet);
 db.gameHistory.unshift({roundId:r.id,game:g,commit:r.commit,result:r.result,payouts:r.payouts,winners:r.winners,allWinners:r.allWinners,
  startedAt:r.startedAt||null,endsAt:r.endsAt,at:now(),winPercent:r.control.winPercent,totalBet:r.payouts.reduce((a,x)=>a+x.amount,0),totalPay:r.payouts.reduce((a,x)=>a+x.pay,0),players:Object.keys(agg).length});
 db.gameHistory=db.gameHistory.slice(0,300);syncRounds();saveNow();
 setTimeout(()=>newRound(g),Math.max(0,r.nextAt-now()));return r;}
/* v352: restart ke baad purane round ke timer dobara lagao — result
   wala round nextAt par naya round, bina-result wala endsAt par settle
   (bets/winner dono mehfooz, payout sirf ek dafa kyunke settle r.result
   check karta hai). */
for(const _g of GAME_KEYS){const _r=rounds[_g];if(!_r||typeof _r!=='object'){delete rounds[_g];continue;}
 /* v421 multiplier restore: purane number wala adhoora round ho to bet wapas (coin jaya nahi), naya round purane number se */
 if(!_r.result&&_r.secretKey&&!GAMES[_g].options.some(o=>o[0]===_r.secretKey)){for(const _b of(_r.bets||[])){const _u=db.users.find(x=>x.id===_b.userId);if(_u&&!freeAll(_u))_u.coins+=_b.amount;}delete rounds[_g];continue;}
 if(_r.result){if(_r.nextAt&&_r.nextAt>now())setTimeout(()=>{if(rounds[_g]===_r)newRound(_g);},_r.nextAt-now());else delete rounds[_g];}
 else if(_r.endsAt)setTimeout(()=>{if(rounds[_g]===_r&&!_r.result)settle(_g);},Math.max(0,_r.endsAt-now()));}
syncRounds();
const pkFmt=(ts,opts)=>{try{return new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',...opts}).format(new Date(ts));}catch(_){return '';}};
function scoreboardFor(g){return db.gameHistory.filter(h=>h.game===g).slice(0,30).map(h=>{
  let wins=h.allWinners;
  if(!wins){const agg={};for(const x of (h.payouts||[])){const a=agg[x.userId||x.name]||(agg[x.userId||x.name]={...x,bet:0,pay:0,net:0});a.bet+=x.amount||0;a.pay+=x.pay||0;a.net=a.pay-a.bet;}
   wins=Object.values(agg).filter(x=>x.pay>0).sort((a,b)=>b.pay-a.pay||b.net-a.net).map((x,i)=>({...x,rank:i+1}));}
   wins=[...wins].sort((a,b)=>(b.pay||0)-(a.pay||0)||(b.net||0)-(a.net||0)).map((x,i)=>({...withBalance(x),rank:i+1,bet:x.bet!=null?x.bet:(x.amount||0),net:x.net!=null?x.net:(x.pay||0)-(x.bet!=null?x.bet:(x.amount||0))}));
   return{game:g,gameName:GAMES[g].name,roundId:h.roundId,at:h.at,
    datePk:pkFmt(h.at,{day:'2-digit',month:'short',year:'numeric'}),
    timePk:pkFmt(h.at,{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true}),
    startedAt:h.startedAt||null,endsAt:h.endsAt||null,result:h.result,winners:wins,
   players:h.players||new Set((h.payouts||[]).map(x=>x.userId||x.name)).size,
   totalBet:h.totalBet!=null?h.totalBet:(h.payouts||[]).reduce((a,x)=>a+(x.amount||0),0),
   totalPay:h.totalPay!=null?h.totalPay:(h.payouts||[]).reduce((a,x)=>a+(x.pay||0),0)};});}

/* v214 Koni video: Ranking (This week / Last week) + Participation
   record (last 1 hour) — dono server gameHistory se REAL-TIME bante
   hain (har poll par fresh), anti-cheat commit/verified har record
   ke saath jata hai. Week Pakistan time Monday se. */
const pktWeekStart=ts=>{const p=new Date(ts+5*3600e3);p.setUTCHours(0,0,0,0);
 const dow=(p.getUTCDay()+6)%7;return p.getTime()-dow*86400e3-5*3600e3;};
const fmtCoinsShort=v=>v>=1e6?(Math.round(v/1e5)/10)+'m':v>=1e3?(Math.round(v/100)/10)+'k':''+v;
function gameRanking(g,viewer){
 const ws=pktWeekStart(now());
 const aggWeek=(from,to)=>{const agg={};
  for(const h of db.gameHistory){if(h.game!==g||h.at<from||h.at>=to)continue;
   for(const x of h.payouts||[]){const a=agg[x.userId]||(agg[x.userId]={userId:x.userId,name:x.name,displayId:x.displayId||'',picture:x.picture||'',role:x.role||'member',level:x.level||0,vip:x.vip||0,svip:x.svip||0,equipped:x.equipped||{},customDp:!!x.customDp,coins:0,bet:0,rounds:0});
    a.coins+=x.pay||0;a.bet+=x.amount||0;}}
  return Object.values(agg).filter(a=>a.coins>0).sort((a,b)=>b.coins-a.coins||b.bet-a.bet)
   .map((a,i)=>({...a,rank:i+1,coinsShort:fmtCoinsShort(a.coins)}));};
 const pack=list=>{const top=list.slice(0,20);
  const mine=viewer?list.find(a=>a.userId===viewer.id):null;
  return{top,me:mine||(viewer?{userId:viewer.id,name:viewer.name,displayId:viewer.displayId,picture:viewer.picture||'',role:viewer.role,level:viewer.level||0,vip:viewer.vip||0,svip:viewer.svip||0,equipped:viewer.equipped||{},customDp:!!viewer.customDp,coins:0,bet:0,rank:null,coinsShort:'0'}:null)};};
 return{thisWeek:pack(aggWeek(ws,ws+7*86400e3)),lastWeek:pack(aggWeek(ws-7*86400e3,ws)),updatedAt:now()};}
function participationRecord(g,viewer){
 if(!viewer)return[];
 const from=now()-3600e3,out=[];
 for(const h of db.gameHistory){if(h.game!==g||h.at<from)continue;
  const mine=(h.payouts||[]).filter(x=>x.userId===viewer.id);if(!mine.length)continue;
  const bet=mine.reduce((a,x)=>a+(x.amount||0),0),pay=mine.reduce((a,x)=>a+(x.pay||0),0);
  out.push({at:h.at,roundNo:h.result&&h.result.roundNo||null,
   choice:[...new Set(mine.map(x=>x.choice))].join(', '),
   resultLabel:h.result&&h.result.label||'',mult:h.result&&h.result.mult||0,
   x2:!!(h.result&&h.result.x2),lucky:!!(h.result&&h.result.lucky),
   bet,pay,net:pay-bet,commit:String(h.commit||'').slice(0,8),
   verified:!!(h.result&&h.result.verified)});}
 return out.slice(0,30);}
function roundView(g,viewer){let r=rounds[g]||newRound(g);if(!r.result&&now()>=r.endsAt)r=settle(g);
 const ctl=r.control||gameControl(g);
 return{game:g,roundId:r.id,roundNo:r.roundNo||null,nextAt:r.nextAt||null,serverNow:now(),lockAt:r.endsAt-(ctl.lockSeconds||1)*1000,antiCheat:{on:true,commit:r.commit,verified:r.result?!!r.result.verified:null},name:GAMES[g].name,
 control:{winPercent:ctl.winPercent,barMaxBet:g==='greedy'?Math.min(60000,ctl.barMaxBet||60000):undefined,maxWin:g==='greedy'?Math.min(600000,ctl.maxWin||600000):undefined,ownerSavingPercent:100-ctl.winPercent,roundSeconds:ctl.roundSeconds,resultSeconds:ctl.resultSeconds,lockSeconds:ctl.lockSeconds,winnerShowSeconds:ctl.winnerShowSeconds||7,luckyChancePercent:ctl.luckyChancePercent,bigLuckyPercent:ctl.bigLuckyPercent,smallLuckySpins:ctl.smallLuckySpins,bigLuckySpins:ctl.bigLuckySpins,x2ChancePercent:ctl.x2ChancePercent,startTime:ctl.startTime,endTime:ctl.endTime,open:gameOpen(ctl)},
 options:GAMES[g].options.map(o=>({key:o[0],label:o[1],mult:o[2],baseMult:o[2]})), /* v372: likha x = milne wala x, sab games */
 startedAt:r.startedAt||null,endsAt:r.endsAt,totalBet:r.bets.reduce((a,b)=>a+(+b.amount||0),0),walletCoins:viewer?(viewer.coins!=null?viewer.coins:gameBalance(viewer.id)):null /* v367 Koni: Owner ka bhi asal Total Amount number dikhe, sirf ∞ nahi */,myBetTotal:viewer?r.bets.filter(b=>b.userId===viewer.id).reduce((a,b)=>a+(+b.amount||0),0):0,result:r.result,payouts:(r.payouts||[]).map(withBalance),winners:(r.winners||[]).map(withBalance),allWinners:(r.allWinners||r.winners||[]).map(withBalance),losers:(r.losers||[]).map(withBalance),
 bets:r.bets.map(b=>({userId:b.userId,name:b.name,displayId:b.displayId||'',picture:b.picture||'',role:b.role||'member',level:b.level||0,vip:b.vip||0,svip:b.svip||0,equipped:b.equipped||{},customDp:!!b.customDp,choice:b.choice,amount:b.amount,balance:gameBalance(b.userId,b.balance),at:b.at||null})),
 history:db.gameHistory.filter(h=>h.game===g).slice(0,10).map(h=>({...h,payouts:(h.payouts||[]).map(withBalance),winners:(h.winners||[]).map(withBalance),allWinners:(h.allWinners||h.winners||[]).map(withBalance)})),
 scoreboard:scoreboardFor(g),ranking:gameRanking(g,viewer),participation:participationRecord(g,viewer)};}
function ownerOk(req,u){if(!u||u.role!=='owner')return false;if(!db.ownerPin)return true;
 return req.headers['x-owner-token']===sign('owner:'+db.ownerPin);}
// ---- private chat (mutual follow = friends) ----
function relationOf(u,t){const fi=followIndex();
 const following=!!(fi.following.get(u.id)&&fi.following.get(u.id).has(t.id));
 const follower=!!(fi.following.get(t.id)&&fi.following.get(t.id).has(u.id));
 return{following,follower,friend:following&&follower};}
function dmBetween(a,b){return (db.privateMessages||[]).filter(m=>(m.fromId===a&&m.toId===b)||(m.fromId===b&&m.toId===a));}
/* v132 intimacy ek pass mein (pehle privateMessages 2 dafa scan hota tha) */
function dmIntimacy(a,b){let msgs=0,giftCoins=0,relPts=0;
 for(const m of db.privateMessages||[])if((m.fromId===a&&m.toId===b)||(m.fromId===b&&m.toId===a))msgs++;
 for(const g of db.gifts||[])if((g.fromId===a&&g.toId===b)||(g.fromId===b&&g.toId===a))giftCoins+=g.cost||0;
 for(const r of db.relationships||[])if((r.fromId===a&&r.toId===b)||(r.fromId===b&&r.toId===a))relPts+=r.points||0;
 return msgs+Math.floor(giftCoins/100)+relPts;}
/* v145 DM instant-open (Koni: Chat "Loading chat..." par atka, andar nahi
   ja sakta tha). Root cause: thread GET mein last 120 messages ke saath
   har photo/voice ka poora base64 data-URL (har ek 900KB tak) + me:pub()
   (raw DP data-URL + 3 profilePhotos) ek hi payload mein jata tha —
   slow net par multi-MB download 7s timeout par abort, phir wahi bhaari
   payload 3 dafa retry, chat kabhi khulti hi nahi thi. Ab: message mein
   data ki jagah chhota signed media URL (photo/voice tap/play par alag
   se, browser cache ke saath), me ki jagah halka lite, initial 60 msgs. */
function dmMsgView(m){const v=cpPmView(m);if(!v||!v.data)return v;
 const{data:_d,...rest}=v;
 return{...rest,data:'/api/dm-media/'+v.id+'?t='+sign('dm-media:'+v.id).slice(0,24)};}
function dmMeLite(u){return{...pubLite(u),coins:u.role==='owner'?'\u221e':u.coins,
 diamonds:u.diamonds||0,cp:cpViewFor(u.id)};}
/* Intimacy cache: poll har 3s par privateMessages+gifts+relationships
   poora scan karta tha (gifts kabhi prune nahi hote). Counts/last-id
   badle tab hi dobara ginna — naya message/gift/relationship sab
   length badal dete hain, is liye value purani nahi rehti. */
const _dmIntCache=new Map();
function dmIntimacyCached(a,b){const pm=db.privateMessages||[],gf=db.gifts||[],rl=db.relationships||[];
 const key=[a,b].sort().join('|')+'/'+pm.length+'/'+(pm.length?pm[pm.length-1].id:'')
  +'/'+gf.length+'/'+(gf.length?gf[gf.length-1].id:'')+'/'+rl.length;
 const hit=_dmIntCache.get(key);if(hit!=null)return hit;
 const v=dmIntimacy(a,b);if(_dmIntCache.size>200)_dmIntCache.clear();
 _dmIntCache.set(key,v);return v;}
function dmLastView(last){return last?{type:last.type,
 text:last.type==='room-invite'?('🏠 Room invite — '+(last.roomName||'Room')):last.type==='cp'?(last.text||'💞 CP Proposal'):last.type==='text'?String(last.text||'').slice(0,120):last.type==='voice'?'🎤 Voice message':last.type==='image'?'📷 Photo':'🎁 '+(last.giftName||'Gift'),
 fromId:last.fromId,at:last.at}:null;}
/* v132 INBOX single-pass (Koni: Loading friends atka hua tha).
   Pehle: har bande (60 people + 20 suggestions) ke liye dmPerson ->
   privateMessages poora filter (voice/photo data-URLs samet), intimacy
   ke liye messages+gifts+relationships dobara filter, aur pub() ka
   bhaari payload. Ab: messages/gifts/relationships/followers har ek
   sirf EK pass, bande pubLite se. */
function dmInboxData(u){
 const stats=new Map(); /* otherId -> {count,last,unread,giftCoins,relPts} */
 const st=id=>{let x=stats.get(id);if(!x){x={count:0,last:null,unread:0,giftCoins:0,relPts:0};stats.set(id,x);}return x;};
 for(const m of db.privateMessages||[]){
  if(m.fromId!==u.id&&m.toId!==u.id)continue;
  const x=st(m.fromId===u.id?m.toId:m.fromId);x.count++;
  if(!x.last||m.at>=x.last.at)x.last=m;
  if(m.toId===u.id&&!m.readAt)x.unread++;}
 for(const g of db.gifts||[]){
  if(g.fromId!==u.id&&g.toId!==u.id)continue;
  st(g.fromId===u.id?g.toId:g.fromId).giftCoins+=g.cost||0;}
 for(const r of db.relationships||[]){
  if(r.fromId!==u.id&&r.toId!==u.id)continue;
  st(r.fromId===u.id?r.toId:r.fromId).relPts+=r.points||0;}
 const fi=followIndex();
 const myFollowing=fi.following.get(u.id)||new Set();
 const myFollowers=fi.followers.get(u.id)||new Set();
 const cpFrom=new Map();
 for(const r of db.cpRequests||[])if(r.toId===u.id&&r.status==='pending')cpFrom.set(r.fromId,r.id);
 const ids=new Set([...myFollowing,...myFollowers,...stats.keys()]);
 const person=t=>{const x=stats.get(t.id)||{count:0,last:null,unread:0,giftCoins:0,relPts:0};
  const following=myFollowing.has(t.id),follower=myFollowers.has(t.id);
  return{user:pubLite(t),relation:{following,follower,friend:following&&follower},
   intimacy:x.count+Math.floor(x.giftCoins/100)+x.relPts,
   cpProposal:cpFrom.has(t.id),cpRequestId:cpFrom.get(t.id)||null,
   unread:x.unread,lastMessage:dmLastView(x.last)};};
 const people=[...ids].map(id=>userById(id)).filter(t=>t&&t.id!==u.id).map(person);
 people.sort((a,b)=>((b.cpProposal?1:0)-(a.cpProposal?1:0))||((b.lastMessage||{}).at||0)-((a.lastMessage||{}).at||0)||((b.user.online?1:0)-(a.user.online?1:0)));
 const known=new Set(people.map(x=>x.user.id));
 const suggestions=[...db.users].filter(x=>x.id!==u.id&&!known.has(x.id)&&!x.blocked)
  .sort((a,b)=>(b.points||0)-(a.points||0)).slice(0,20).map(person);
 let unread=0;for(const x of stats.values())unread+=x.unread;
 return{people:people.slice(0,60),suggestions,unread};}

const staticCache=new Map();let _staticCacheBytes=0; /* v129 cap 48MB */
const server=http.createServer(async(req,res)=>{const url=new URL(req.url,'http://x'),p=url.pathname;
 try{
  if(p==='/api/health')return send(res,200,{ok:true,app:'sahil-khan-online',build:BUILD_VERSION,version:'v'+BUILD_VERSION,time:now()});
  if(p==='/api/app-version'&&req.method==='GET')return send(res,200,{ok:true,apkVersion:'2.0',code:11,download:'/download',apk:'/apk',build:BUILD_VERSION});
  if(p==='/api/version'&&req.method==='GET')return send(res,200,{ok:true,build:BUILD_VERSION,version:'v'+BUILD_VERSION,time:now()}); /* v111 auto-update check, no auth */
  if(p==='/api/livekit/token'&&req.method==='POST'){ /* v264 LiveKit test room token — login zaroori, room fixed test wala */
   const u=currentUser(req);if(!u)return send(res,401,{error:'Login karein pehle'});
   if(!livekitReady())return send(res,200,{enabled:false,room:LIVEKIT_TEST_ROOM,message:'LiveKit abhi setup nahi hua — free account ki API key server par lagte hi ye test room ON ho jayega. Agora voice waise hi chal rahi hai.'});
   return send(res,200,{enabled:true,url:livekitCfg().url,room:LIVEKIT_TEST_ROOM,identity:String(u.displayId||u.id),token:livekitToken(u,LIVEKIT_TEST_ROOM),expiresAt:now()+3600000});}
  if(p==='/auth/google/callback'&&req.method==='GET'){
   const fail=msg=>{res.writeHead(302,{Location:'/?auth='+encodeURIComponent(msg)});res.end();};
   if(url.searchParams.get('error'))return fail('google-denied');
   const code=url.searchParams.get('code');if(!code)return fail('google-no-code');
   const lk=db.settings.loginKeys||{},ls=db.settings.loginSecrets||{};
   const clientId=process.env.GOOGLE_CLIENT_ID||lk.google;
   const clientSecret=process.env.GOOGLE_CLIENT_SECRET||ls.google||lk.googleSecret;
   if(!clientId||!clientSecret)return fail('google-not-configured');
   const proto=req.headers['x-forwarded-proto']||'https';
   const redirectUri=proto+'://'+req.headers.host+'/auth/google/callback';
   try{
    const tr=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},
     body:new URLSearchParams({code,client_id:clientId,client_secret:clientSecret,redirect_uri:redirectUri,grant_type:'authorization_code'})});
    const tok=await tr.json().catch(()=>({}));if(!tr.ok||!tok.access_token){console.error('google token',tr.status,tok.error||'');return fail('google-token-failed');}
    const ur=await fetch('https://openidconnect.googleapis.com/v1/userinfo',{headers:{Authorization:'Bearer '+tok.access_token}});
    const prof=await ur.json().catch(()=>({}));if(!ur.ok||!prof.email){console.error('google profile',ur.status);return fail('google-profile-failed');}
    const email=String(prof.email).toLowerCase();
    let gu=db.users.find(x=>x.googleId===prof.sub)||db.users.find(x=>String(x.email||'').toLowerCase()===email);
    if(gu&&gu.blocked&&!deviceExempt(gu))return fail('blocked');
    const gDev=deviceFromState(url.searchParams.get('state'))||deviceFromReq(req,null);
    if(!gu){const chk=checkDeviceRegister(gDev,'google',email,exemptIdentityOf(email,prof.sub));
     if(!chk.ok)return fail('device-limit');
     gu=chk.upgrade||makeUser({name:prof.name||email.split('@')[0],email});
     if(chk.upgrade&&!gu.email)gu.email=email;}
    gu.googleId=prof.sub;gu.provider='google';gu.guest=false;if(prof.picture)gu.picture=prof.picture;
    bindDeviceLogin(gDev,gu,'google');saveNow(); /* v162 ID pakka save, phir direct entry; token fragment mein (server log mein nahi) taake APK WebView cookie miss ho to bhi session persist */
    res.writeHead(302,{Location:'/?auth=ok-google#auth_token='+encodeURIComponent(sessionToken(gu.id)), 'Set-Cookie':cookie(gu.id)});return res.end();
   }catch(e){console.error('google oauth',e.message);return fail('google-error');}}
  if(p==='/auth/x/callback'&&req.method==='GET'){ /* v93 X/Twitter OAuth 2.0 + PKCE plain (code_challenge=state) */
   const fail=msg=>{res.writeHead(302,{Location:'/?auth='+encodeURIComponent(msg)});res.end();};
   if(url.searchParams.get('error'))return fail('x-denied');
   const code=url.searchParams.get('code'),state=url.searchParams.get('state');
   if(!code)return fail('x-no-code');
   if(!state)return fail('x-no-state');
   const lk=db.settings.loginKeys||{},ls=db.settings.loginSecrets||{};
   const clientId=process.env.X_CLIENT_ID||lk.x;
   const clientSecret=process.env.X_CLIENT_SECRET||ls.x;
   if(!clientId||!clientSecret)return fail('x-not-configured');
   const proto=req.headers['x-forwarded-proto']||'https';
   const redirectUri=proto+'://'+req.headers.host+'/auth/x/callback';
   try{
    const tr=await fetch('https://api.twitter.com/2/oauth2/token',{method:'POST',
     headers:{'Content-Type':'application/x-www-form-urlencoded',
      Authorization:'Basic '+Buffer.from(clientId+':'+clientSecret).toString('base64')},
     body:new URLSearchParams({code,grant_type:'authorization_code',client_id:clientId,redirect_uri:redirectUri,code_verifier:state})});
    const tok=await tr.json().catch(()=>({}));if(!tr.ok||!tok.access_token){console.error('x token',tr.status,(tok&&tok.error)||'');return fail('x-token-failed');}
    const ur=await fetch('https://api.twitter.com/2/users/me?user.fields=profile_image_url,username,name',
     {headers:{Authorization:'Bearer '+tok.access_token}});
    const prof=await ur.json().catch(()=>({}));const xd=prof&&prof.data;
    if(!ur.ok||!xd||!xd.id){console.error('x profile',ur.status);return fail('x-profile-failed');}
    const username=String(xd.username||'').toLowerCase();
    let xu=db.users.find(x=>x.xId===String(xd.id))||(username?db.users.find(x=>String(x.xUsername||'').toLowerCase()===username):null);
    if(xu&&xu.blocked&&!deviceExempt(xu))return fail('blocked');
    const xDev=deviceFromState(state)||deviceFromReq(req,null);
    const isNew=!xu;
    if(!xu){const chk=checkDeviceRegister(xDev,'x',username,exemptIdentityOf('',xd.id,username));
     if(!chk.ok)return fail('device-limit');
     xu=chk.upgrade||makeUser({name:xd.name||xd.username||'X Member'});}
    xu.xId=String(xd.id);if(xd.username)xu.xUsername=xd.username;xu.provider='x';xu.guest=false;
    bindDeviceLogin(xDev,xu,'x');
    if(isNew&&xd.name)xu.name=clean(xd.name,40)||xu.name;
    if(xd.profile_image_url)xu.picture=String(xd.profile_image_url).replace('_normal.','_400x400.');
    saveNow(); /* v162 ID pakka save + fragment token session persist */
    res.writeHead(302,{Location:'/?auth=ok-x#auth_token='+encodeURIComponent(sessionToken(xu.id)), 'Set-Cookie':cookie(xu.id)});return res.end();
   }catch(e){console.error('x oauth',e.message);return fail('x-error');}}

  if(p==='/auth/facebook/callback'&&req.method==='GET'){const _fc=url.searchParams.get('code')||'';global.__fbSeen=global.__fbSeen||new Map();if(_fc&&global.__fbSeen.has(_fc)){for(let i=0;i<50&&!global.__fbSeen.get(_fc);i++)await new Promise(r=>setTimeout(r,200));const _loc=global.__fbSeen.get(_fc)||'/';console.warn('facebook oauth duplicate-callback replay');res.writeHead(302,{Location:_loc});return res.end();}if(_fc){global.__fbSeen.set(_fc,'');const _wh=res.writeHead.bind(res);res.writeHead=(s,h)=>{try{if(h&&h.Location)global.__fbSeen.set(_fc,h.Location);}catch(e){}return _wh(s,h);};setTimeout(()=>global.__fbSeen.delete(_fc),600000);} /* v101 Facebook OAuth + device rule; v301 robust exchange + safe error codes */
   const fail=(msg,fbCode)=>{const c=/^\d{1,10}$/.test(String(fbCode||''))?String(fbCode):'';
    res.writeHead(302,{Location:'/?auth='+encodeURIComponent(msg)+(c?'&fbcode='+c:'')});res.end();};
   /* FB error param (denied / app not active waghera): sirf error naam log,
      secret/code/state kabhi log nahi */
   const fbErr=String(url.searchParams.get('error')||'').replace(/[^a-z_]/gi,'').slice(0,40);
   if(fbErr){console.error('facebook oauth denied',fbErr);return fail('facebook-denied');}
   const code=url.searchParams.get('code');if(!code)return fail('facebook-no-code');
   const lk=db.settings.loginKeys||{},ls=db.settings.loginSecrets||{};
   const clientId=_trim(process.env.FACEBOOK_APP_ID)||_trim(lk.facebook);
   const clientSecret=_trim(process.env.FACEBOOK_APP_SECRET)||_trim(ls.facebook);
   if(!clientId||!clientSecret)return fail('facebook-not-configured');
   /* redirect_uri bilkul wahi jo dialog mein gaya tha (location.origin +
      /auth/facebook/callback). PUBLIC_URL/APP_URL set ho to wahi canonical;
      warna forwarded proto ka pehla hissa, non-localhost par https pakka
      (Render proxy kabhi 'https,https' bhejta hai — woh mismatch token
      exchange fail kar deta tha). */
   const pubBase=_trim(process.env.PUBLIC_URL||process.env.APP_URL).replace(/\/+$/,'');
   const host=String(req.headers.host||'').trim();
   const isLocal=/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
   const proto=isLocal?String(req.headers['x-forwarded-proto']||'http').split(',')[0].trim():'https';
   const redirectUri=(pubBase||(proto+'://'+host))+'/auth/facebook/callback';
   /* test-only graph override; production hamesha graph.facebook.com */
   const graph=(process.env.NODE_ENV==='test'&&_trim(process.env.FACEBOOK_GRAPH_BASE))?_trim(process.env.FACEBOOK_GRAPH_BASE).replace(/\/+$/,''):'https://graph.facebook.com';
   const fbLog=(stage,status,err)=>{const e=err&&typeof err==='object'?err:{};
    console.error('facebook oauth',stage,'msg',(e.message||''),'redirect',redirectUri,'status',status||0,'code',e.code||'','subcode',e.error_subcode||'');};
   try{
    /* token exchange POST body mein (secret URL/query/log mein nahi) */
    const tr=await fetch(graph+'/v19.0/oauth/access_token',{method:'POST',
     headers:{'Content-Type':'application/x-www-form-urlencoded'},
     body:new URLSearchParams({client_id:clientId,client_secret:clientSecret,redirect_uri:redirectUri,code}),
     signal:AbortSignal.timeout(10000)});
    const tok=await tr.json().catch(()=>({}));
    if(!tr.ok||!tok.access_token){fbLog('token-failed',tr.status,tok.error);return fail('facebook-token-failed',tok.error&&tok.error.code);}
    /* profile versioned /v19.0/me, Bearer header; email permission na mile
       to email khaali rehta hai (login phir bhi hota hai, facebookId se) */
    const fetchProfile=async fields=>{
     const ur=await fetch(graph+'/v19.0/me?'+new URLSearchParams({fields}),
      {headers:{Authorization:'Bearer '+tok.access_token},signal:AbortSignal.timeout(10000)});
     const body=await ur.json().catch(()=>({}));return{ur,body};};
    let{ur,body:prof}=await fetchProfile('id,name,email,picture.type(large)');
    if((!ur.ok||!prof.id)&&prof.error&&prof.error.code===100){
     /* field/permission masla: sirf id,name se dobara (email optional hai) */
     fbLog('profile-retry',ur.status,prof.error);
     ({ur,body:prof}=await fetchProfile('id,name'));}
    if(!ur.ok||!prof.id){fbLog('profile-failed',ur.status,prof.error);return fail('facebook-profile-failed',prof.error&&prof.error.code);}
    const email=_trim(prof.email).toLowerCase();
    let fu=db.users.find(x=>x.facebookId===String(prof.id))||(email?db.users.find(x=>String(x.email||'').toLowerCase()===email):null);
    if(fu&&fu.blocked&&!deviceExempt(fu))return fail('blocked');
    const fDev=deviceFromState(url.searchParams.get('state'))||deviceFromReq(req,null);
    if(!fu){const chk=checkDeviceRegister(fDev,'facebook',email||String(prof.id),exemptIdentityOf(email,prof.id));
     if(!chk.ok)return fail('device-limit');
     fu=chk.upgrade||makeUser({name:prof.name||'Facebook Member',email:email||undefined});
     if(chk.upgrade&&email&&!fu.email)fu.email=email;}
    fu.facebookId=String(prof.id);fu.provider='facebook';fu.guest=false;if(email&&!fu.email)fu.email=email;
    const picUrl=(prof.picture&&prof.picture.data&&prof.picture.data.url)||(typeof prof.picture==='string'?prof.picture:'');
    if(picUrl)fu.picture=picUrl;
    bindDeviceLogin(fDev,fu,'facebook');saveNow();
    res.writeHead(302,{Location:'/?auth=ok-facebook#auth_token='+encodeURIComponent(sessionToken(fu.id)), 'Set-Cookie':cookie(fu.id)});return res.end();
   }catch(e){console.error('facebook oauth error',e&&e.name||'Error',(e&&e.code)||'');return fail('facebook-error');}}
  if(p==='/api/youtube/search'){const q=clean(url.searchParams.get('q'),120);
   if(!q)return send(res,400,{error:'Write a song name'});
   try{const r=await fetch('https://www.youtube.com/results?search_query='+encodeURIComponent(q),
     {signal:AbortSignal.timeout(8000),headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36','Accept-Language':'en-US,en;q=0.9','Cookie':'CONSENT=YES+cb; SOCS=CAI'}});
    const html=await r.text();const seen=new Set(),results=[];
    const re=/"videoRenderer":\{"videoId":"([A-Za-z0-9_-]{11})"[\s\S]{0,1200}?"title":\{"runs":\[\{"text":"((?:[^"\\]|\\.)*)"/g;let m;
    while((m=re.exec(html))&&results.length<10){if(seen.has(m[1]))continue;seen.add(m[1]);
     let title=m[2];try{title=JSON.parse('"'+title.replace(/"/g,'\\"')+'"');}catch(_){}
     results.push({videoId:m[1],title,thumb:'https://i.ytimg.com/vi/'+m[1]+'/hqdefault.jpg'});}
    if(!results.length){const re2=/"videoId":"([A-Za-z0-9_-]{11})"/g;
     while((m=re2.exec(html))&&results.length<10){if(seen.has(m[1]))continue;seen.add(m[1]);
      results.push({videoId:m[1],title:'YouTube video',thumb:'https://i.ytimg.com/vi/'+m[1]+'/hqdefault.jpg'});}}
    return send(res,200,{results});}
   catch(e){return send(res,502,{error:'YouTube search failed'});}}
  if(p==='/api/ping'&&req.method==='GET'){return send(res,200,{ok:true,t:Date.now()});} /* v90 signal ping: tiny, no auth, no-store */
  const dpm=/^\/api\/dp\/([a-z0-9]+)$/.exec(p);
  if(dpm&&req.method==='GET'){const du=userById(dpm[1]);
   const m=du&&/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(du.picture||''));
   if(!m){res.writeHead(404,{'Cache-Control':'no-store'});return res.end();}
   const buf=Buffer.from(m[2],'base64');
   const etag='"dp-'+crypto.createHash('sha1').update(buf).digest('hex').slice(0,16)+'"';
   const hd={'Content-Type':m[1],'Cache-Control':'public, max-age=86400, immutable','ETag':etag,'Content-Length':buf.length};
   if(req.headers['if-none-match']===etag){res.writeHead(304,hd);return res.end();}
   res.writeHead(200,hd);return res.end(buf);}
  if(p==='/api/catalog'){
   /* v129: catalog body ek dafa serialize+gzip, phir cache se seedha —
      har phone har load par poora catalog dobara nahi banta/gzip nahi
      hota. ETag se 304 (body hi nahi jata), 30s browser cache.
      Key = data version (save par badhta hai) + Agora cert hai ya nahi. */
   const _st=db.settings;
   const _ck=crypto.createHash('sha1').update(JSON.stringify([_st.announcement,_st.banner,_st.coinPacks,_st.payments,_st.diamond,_st.targets,_st.maintenance,_st.featuredRoom,_st.games&&[_st.games.greedy,_st.games.redcar,_st.games.supercar,_st.games.football,_st.games.minBet,_st.games.maxBet],_st.giftPrices,_st.mallPrices,_st.seatStylePrices,_st.micThemePrices,loginKeysPublic(),loginConfigured(),_st.agoraAppId,db.celebrity||[],/^[0-9a-fA-F]{32}$/.test(agoraCertificate()),livekitReady()])).digest('hex');
   if(!global._catRaw||global._catK!==_ck){
   const gp=db.settings.giftPrices||{},mp=db.settings.mallPrices||{};
   const celeb=(db.celebrity||[]).map(c=>({id:'celeb-'+c.id,name:c.name+' ('+c.displayId+')',price:c.price||2000,emoji:'🎁',cat:'Celebrity'}));
   const _catBody={gifts:[...GIFTS.map(g=>({...g,price:gp[g.id]!=null?gp[g.id]:g.price})),...celeb],
   mall:MALL.map(x=>({...x,price:mp[x.id]!=null?mp[x.id]:x.price})),themes:THEMES,micThemes:MIC_THEMES.map(t=>({...t,price:micThemePrice(t.key)})),seatStyles:SEAT_STYLES,seatPack:SEAT_PACK,vipFrames:VIP_FRAMES,stickers:STICKERS,
   countries:['Pakistan','India','Bangladesh','Saudi Arabia','UAE','Egypt','Morocco','Algeria','Iraq','Jordan','Kuwait','Qatar','Oman','Yemen','Syria','Lebanon','Palestine','Turkey','Indonesia','Malaysia','Philippines','Nepal','Sri Lanka','Afghanistan','Iran','UK','USA'],
   gamesMeta:{popular:['Supercar','Fishing Master','SLOT','Lucky Fruit','Lucky Chicken','TeenPatti','Bounty Racing','Bounty Football','GreedyLion','Luck77','Cleopatra Slot'],
   battle:['Carrom','Chess','Hakam','Jackaroo','Baloot','Ludo','ONO','Domino','Teen Patti','Snake Ladder','Bomb Cat','OKEY'],
   party:['Lucky Winner','PK','Vote','Dare','Lucky Bags','Rank','Dice','Box','Draw Lots']},
   vipPrivileges:['Entrance effect','Colorful username','Aristocrat avatar frame','Exclusive message frame','Daily golds bonus','VIP name card','Ranking priority','Customized inbox theme','VIP identity','Mic ring glow'],
   svipPrivileges:['Emperor crest','Grand entrance','SVIP avatar frame','Colorful name','Exclusive gifts','Daily bonus','Ranking priority','Mic ring','Name card','Inbox theme'],
    settings:{announcement:db.settings.announcement,banner:db.settings.banner,coinPacks:db.settings.coinPacks,
    payments:db.settings.payments,diamond:db.settings.diamond,targets:db.settings.targets,maintenance:db.settings.maintenance,featuredRoom:db.settings.featuredRoom,seatStylePrices:seatStylePrices(),micThemePrices:micThemePrices(),games:{greedy:db.settings.games.greedy,redcar:db.settings.games.redcar,supercar:db.settings.games.supercar,football:db.settings.games.football,minBet:db.settings.games.minBet,maxBet:db.settings.games.maxBet},loginKeys:loginKeysPublic(),loginConfigured:loginConfigured(),agoraAppId:agoraAppId(),agoraVoice:/^[0-9a-fA-F]{32}$/.test(agoraCertificate()),livekitVoice:livekitReady(),livekitPrimary:livekitReady()},vipT:VIP_T,svipT:SVIP_T,svipNames:SVIP_NAMES,vipPrices:VIP_PRICE,vipRenew:VIP_RENEW,vipDaily:VIP_DAILY};
   global._catRaw=Buffer.from(JSON.stringify(_catBody));
   global._catGz=zlib.gzipSync(global._catRaw,{level:6});
   global._catBr=null; /* v170 BLACK SCREEN FIX: brotli band — kuch Android WebView/proxy br decode par atke, gzip har jagah safe */
   global._catEtag='"cat-'+crypto.createHash('sha1').update(global._catRaw).digest('hex').slice(0,16)+'"';
   global._catK=_ck;}
   const _ae=req.headers['accept-encoding']||'';
   const _gz=/gzip/.test(_ae); /* v170: sirf gzip, brotli kabhi nahi */
   const _etag=global._catEtag.slice(0,-1)+(_gz?'-gz':'-id')+'"'; /* v170: encoding-wise ETag, cache poison nahi */
   const _ch={'Content-Type':'application/json; charset=utf-8','Cache-Control':'public, max-age=30, stale-while-revalidate=300','ETag':_etag,'Vary':'Accept-Encoding'};
   if(req.headers['if-none-match']===_etag){res.writeHead(304,_ch);return res.end();}
   if(_gz)_ch['Content-Encoding']='gzip';
   const _out=_gz?global._catGz:global._catRaw;_ch['Content-Length']=_out.length;
   res.writeHead(200,_ch);return res.end(_out);}
if(p==='/api/leaderboard'){const top=[...db.users].sort((a,b)=>(b.points||0)-(a.points||0)).slice(0,20).map(pubLite);
   const rooms=roomsByHeat().slice(0,10).map(r=>roomCardView(r,u&&u.id));return send(res,200,{top,rooms});}
  if(p.startsWith('/api/auth/')&&req.method==='POST'){const b=await readBody(req);
   const devKey=deviceFromReq(req,b);
   if(p.endsWith('/guest')){const chk=checkDeviceRegister(devKey,'guest',clean(b.name,40),false);
    if(!chk.ok)return send(res,403,{error:DEVICE_MSG+' — this device already has an account. Please login with your existing account.',code:'device-limit'});
    const u=chk.upgrade||makeUser({name:b.name||'Guest '+Math.floor(1000+Math.random()*9000),guest:true,country:b.country});
    bindDeviceLogin(devKey,u,'guest');
    touchPresence(u,true,req);res.setHeader('Set-Cookie',cookie(u.id));return send(res,200,{user:pub(u),token:sessionToken(u.id)});}
   if(p.endsWith('/register')){const email=clean(b.email,120).toLowerCase();
    if(!email.includes('@')||String(b.password||'').length<6)return send(res,400,{error:'Valid email + password 6+ chars'});
    if(userByEmail(email))return send(res,409,{error:'Email already registered'});
    const chk=checkDeviceRegister(devKey,'email',email,exemptIdentityOf(email));
    if(!chk.ok)return send(res,403,{error:DEVICE_MSG+' — this device already has an account. Please login with your existing account.',code:'device-limit'});
    let u;
    if(chk.upgrade){u=chk.upgrade;u.email=email;u.pw=hashPw(b.password);u.guest=false;
     if(clean(b.name,40))u.name=clean(b.name,40);if(b.country)u.country=b.country;}
    else u=makeUser({name:clean(b.name,40)||email.split('@')[0],email,password:b.password,country:b.country});
    bindDeviceLogin(devKey,u,'email');
    touchPresence(u,true,req);res.setHeader('Set-Cookie',cookie(u.id));return send(res,200,{user:pub(u),token:sessionToken(u.id)});}
   if(p.endsWith('/login')){const email=clean(b.email,120).toLowerCase();const u=userByEmail(email);
    if(!u||!checkPw(String(b.password||''),u.pw))return send(res,401,{error:'Wrong email or password'});
    if(u.blocked&&!deviceExempt(u))return send(res,403,{error:'Account blocked by Owner'});
    bindDeviceLogin(devKey,u,'email');
    touchPresence(u,true,req);res.setHeader('Set-Cookie',cookie(u.id));return send(res,200,{user:pub(u),token:sessionToken(u.id)});}
   if(p.endsWith('/logout')){const lu=currentUser(req);if(lu&&!dropSession(lu,req)){lu.lastSeen=now();
     for(const r of db.rooms||[]){if((r.members||[]).some(m=>m.userId===lu.id)){r.members=r.members.filter(m=>m.userId!==lu.id);r.seats.forEach(x=>{if(x.userId===lu.id){x.userId=null;x.name=null;x.mic=false;}});try{broadcast(r.id,'room',roomView(r));}catch(_){}}}
     saveNow();}res.setHeader('Set-Cookie','sk_session=; HttpOnly; Path=/; Max-Age=0');return send(res,200,{ok:true});}}
  if(p==='/api/me'){const mu=currentUser(req);if(mu)bindDeviceLogin(deviceFromReq(req,null),mu,'session');touchPresence(mu,false,req);if(mu)repairCpVisibility();return send(res,200,{user:pub(mu),cpState:cpStateFor(mu)});}
  const u=currentUser(req);if(u&&p!=='/api/presence')touchPresence(u,false,req);
  if(p==='/api/presence'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   if(b.online===false){if(!dropSession(u,req)){
     for(const r of db.rooms||[]){if((r.members||[]).some(m=>m.userId===u.id)||(r.seats||[]).some(x=>x.userId===u.id)){
      r.members=(r.members||[]).filter(m=>m.userId!==u.id);
      r.seats.forEach(x=>{if(x.userId===u.id){x.userId=null;x.name=null;x.mic=false;}});
      try{broadcast(r.id,'room',roomView(r));}catch(_){}}}}
     save();}else{const _wasAway=presenceAway.has(u.id);touchPresence(u,false,req,!!b.away); /* v168 lag: heartbeat par poori db disk-write nahi */
     if(b.away&&!_wasAway)presenceAway.set(u.id,now());
     if(!b.away)presenceAway.delete(u.id);
     if(_wasAway!==!!b.away)save();
     /* v183: heartbeat ke saath roomId aaye to member.seenAt disk par yaad
        rakho (5min throttle) — restart/deploy ke baad bhi ID left nahi hogi */
     if(b.roomId){const _rm=roomById(clean(b.roomId,40));const _mb=_rm&&(_rm.members||[]).find(m=>m.userId===u.id);
      if(_mb){if(now()-(_mb.seenAt||0)>5*60*1000){_mb.seenAt=now();save();}else _mb.seenAt=now();}}} /* away:true = minimize/WhatsApp, seat grace mein rehta hai */
   repairCpVisibility();
   const cpPend=(db.cpRequests||[]).filter(r=>r.toId===u.id&&r.status==='pending');
   /* v355 Koni: room invite notification — latest unread invite heartbeat ke saath, taake upar message bar par foran show ho */
   const _invites=(db.privateMessages||[]).filter(m=>m.type==='room-invite'&&m.toId===u.id&&!m.readAt);
   const _inv=_invites.length?_invites[_invites.length-1]:null;const _invFrom=_inv?userById(_inv.fromId):null;
   const _kRoom=b.roomId?roomById(clean(b.roomId,40)):null;
   return send(res,200,{ok:true,online:isOnline(u),inRoom:_kRoom?(_kRoom.members||[]).some(m=>m.userId===u.id):undefined,seat:_kRoom?(((_kRoom.seats||[]).find(x=>x.userId===u.id)||{}).n||null):undefined,unread:(db.privateMessages||[]).filter(m=>m.toId===u.id&&!m.readAt).length,
    inviteUnread:_invites.length,inviteLatest:_inv?{id:_inv.id,roomId:_inv.roomId,roomName:_inv.roomName||'Room',fromId:_inv.fromId,fromName:_inv.fromName||(_invFrom?_invFrom.name:'Member'),fromDisplayId:_inv.fromDisplayId||(_invFrom?_invFrom.displayId:''),at:_inv.at}:null,cpPending:cpPend.length,cpLatest:cpPend.length?cpRequestView(cpPend[cpPend.length-1]):null,cpIncoming:cpPend.map(cpRequestView),cpState:cpStateFor(u)});}
  if(p==='/api/rtc/config'&&req.method==='GET'){if(!u)return send(res,401,{error:'Login required'});
   const iceServers=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:stun2.l.google.com:19302','stun:stun.relay.metered.ca:80']}];
   if(process.env.TURN_URL)iceServers.push({urls:process.env.TURN_URL.split(',').map(x=>x.trim()).filter(Boolean),
    username:process.env.TURN_USERNAME||undefined,credential:process.env.TURN_CREDENTIAL||undefined});
   else{ /* Free TURN fallback — Open Relay Project (metered.ca) static-auth:
      time-limited credential = base64(HMAC-SHA1(secret, expiry:label)).
      Mobile CGNAT par direct voice fail ho to ye relay voice pahuncha deta hai. */
    const expiry=Math.floor(now()/1000)+12*3600,turnUser=expiry+':sahilkhan';
    const turnCred=crypto.createHmac('sha1','openrelayprojectsecret').update(turnUser).digest('base64');
    iceServers.push({urls:['turn:staticauth.openrelay.metered.ca:80','turn:staticauth.openrelay.metered.ca:443',
     'turn:staticauth.openrelay.metered.ca:80?transport=tcp','turns:staticauth.openrelay.metered.ca:443?transport=tcp'],
     username:turnUser,credential:turnCred});}
   return send(res,200,{iceServers,turn:true,turnSource:process.env.TURN_URL?'env':'openrelay-free'});}
  if(p==='/api/profile/update'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   if(b.name&&clean(b.name,40))u.name=clean(b.name,40);if('bio' in b)u.bio=clean(b.bio,160);if(b.country)u.country=clean(b.country,40);save();return send(res,200,{user:pub(u)});}
  if(p==='/api/follow'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   const t=db.users.find(x=>x.id===b.userId);if(!t||t.id===u.id)return send(res,404,{error:'Member not found'});
   u.following=u.following||[];const i=u.following.indexOf(t.id);
   if(i>=0)u.following.splice(i,1);else u.following.push(t.id);
   save();return send(res,200,{user:pub(u),target:pub(t),relation:relationOf(u,t)});}
  if(p==='/api/profile/like'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   const t=db.users.find(x=>x.id===b.userId);if(!t||t.id===u.id)return send(res,404,{error:'Member not found'});
   t.profileLikes=t.profileLikes||[];t.profileLikeAt=t.profileLikeAt||{};const i=t.profileLikes.indexOf(u.id);
   if(i>=0){t.profileLikes.splice(i,1);delete t.profileLikeAt[u.id];}else{t.profileLikes.push(u.id);t.profileLikeAt[u.id]=now();}
   save();return send(res,200,{liked:i<0,likedByMe:i<0,likesCount:t.profileLikes.length,target:pub(t)});} /* v330 profile Like + time */
  const ulm=/^\/api\/users\/([^/]+)\/likes$/.exec(p);
  if(ulm&&req.method==='GET'){if(!u)return send(res,401,{error:'Login required'});
   const t=userById(decodeURIComponent(ulm[1]))||userByDisplay(decodeURIComponent(ulm[1]));
   if(!t)return send(res,404,{error:'Member not found'});
   const likers=(t.profileLikes||[]).map(id=>db.users.find(x=>x.id===id)).filter(Boolean)
    .map(x=>({...pub(x),likedAt:(t.profileLikeAt||{})[x.id]||0}))
    .sort((a,b)=>(b.likedAt||0)-(a.likedAt||0));
   return send(res,200,{user:pub(t),likesCount:likers.length,likedByMe:(t.profileLikes||[]).includes(u.id),isMe:t.id===u.id,likers});} /* v330 who liked list */
  const upm=/^\/api\/users\/([^/]+)\/profile$/.exec(p);
  if(upm&&req.method==='GET'){const key=decodeURIComponent(upm[1]);
   const t=userById(key)||userByDisplay(key);
   if(!t)return send(res,404,{error:'Member not found'});
   if(u&&u.id!==t.id){t.visitors=t.visitors||[];if(!t.visitors.includes(u.id)){t.visitors.push(u.id);save();}} /* v320 real Visitors */
   const gifts=db.gifts.filter(g=>g.toId===t.id||g.fromId===t.id);
   const gwTotals={recCoins:gifts.filter(g=>g.toId===t.id).reduce((a,g)=>a+(g.cost||0),0),sentCoins:gifts.filter(g=>g.fromId===t.id).reduce((a,g)=>a+(g.cost||0),0),recCount:gifts.filter(g=>g.toId===t.id).length,sentCount:gifts.filter(g=>g.fromId===t.id).length};
   return send(res,200,{user:pub(t),isMe:!!(u&&u.id===t.id),likedByMe:!!(u&&(t.profileLikes||[]).includes(u.id)),
    gifts:gifts.slice(-200).reverse().map(giftView),gwTotals,giftTotalTypes:GIFTS.length,
    relation:u&&u.id!==t.id?relationOf(u,t):null,
    cpRel:u&&u.id!==t.id?{isPartner:!!(cpBondOf(u.id)&&cpPartnerId(cpBondOf(u.id),u.id)===t.id),
     iHaveCp:!!cpBondOf(u.id),theyHaveCp:!!cpBondOf(t.id),
     incoming:(()=>{const r=(db.cpRequests||[]).find(x=>x.fromId===t.id&&x.toId===u.id&&x.status==='pending');return r?cpRequestView(r):null;})(),
     outgoing:(()=>{const r=(db.cpRequests||[]).find(x=>x.fromId===u.id&&x.toId===t.id&&x.status==='pending');return r?cpRequestView(r):null;})()}:null});}
  const dmed=/^\/api\/dm-media\/([a-z0-9]+)$/.exec(p);
  if(dmed&&req.method==='GET'){const m=(db.privateMessages||[]).find(x=>x.id===dmed[1]);
   const sigOk=String(url.searchParams.get('t')||'')===sign('dm-media:'+dmed[1]).slice(0,24);
   const partOk=!!(u&&m&&(m.fromId===u.id||m.toId===u.id));
   const mm=m&&/^data:((?:image\/(?:jpeg|png|webp))|(?:audio\/[a-z0-9.+-]+));base64,([A-Za-z0-9+/=]+)$/.exec(String(m.data||''));
   if(!m||!mm||(!sigOk&&!partOk)){res.writeHead(404,{'Cache-Control':'no-store'});return res.end();}
   const buf=Buffer.from(mm[2],'base64');
   const etag='"dm-'+crypto.createHash('sha1').update(buf).digest('hex').slice(0,16)+'"';
   const hd={'Content-Type':mm[1],'Cache-Control':'private, max-age=86400, immutable','ETag':etag,'Content-Length':buf.length};
   if(req.headers['if-none-match']===etag){res.writeHead(304,hd);return res.end();}
   res.writeHead(200,hd);return res.end(buf);}
  if(p==='/api/dm/inbox'&&req.method==='GET'){if(!u)return send(res,401,{error:'Login required'});
   repairCpVisibility();
   const d=dmInboxData(u),cpS=cpStateFor(u);
   return send(res,200,{people:d.people,suggestions:d.suggestions,unread:d.unread,cpIncoming:cpS.incoming,cpState:cpS});}
  const dmm=/^\/api\/dm\/([a-z0-9]+)$/.exec(p);
  if(dmm&&(req.method==='GET'||req.method==='POST')){if(!u)return send(res,401,{error:'Login required'});
   const t=userById(dmm[1]);if(!t||t.id===u.id)return send(res,404,{error:'Member not found'});
   if(req.method==='GET'){const since=parseInt(url.searchParams.get('since')||'0',10);
    /* v145: repairCpVisibility yahan nahi — inbox/presence pehle hi karte
       hain; chat khulte waqt uska scan/saveNow open ko rokta tha. */
    let changed=false;for(const m of db.privateMessages||[])if(m.fromId===t.id&&m.toId===u.id&&!m.readAt){m.readAt=now();changed=true;}
    if(changed)save();
    const msgs=dmBetween(u.id,t.id).filter(m=>m.at>since||m.type==='cp').slice(since?-120:-60).map(dmMsgView);
    const relG=relationOf(u,t);
    relG.cpThread=!!cpBondOf(u.id)&&cpPartnerId(cpBondOf(u.id),u.id)===t.id
     ||(db.cpRequests||[]).some(r=>((r.fromId===u.id&&r.toId===t.id)||(r.fromId===t.id&&r.toId===u.id))&&['pending','accepted'].includes(r.status));
    /* v145: me:pub() (raw DP + profilePhotos data-URLs) chat open se
       hata diya — client ke paas me pehle se hai; sirf halka lite
       (coins/diamonds/cp) merge ke liye. serverTime se khaali thread
       ka poll bhi since-based rehta hai (pehle since=0 par har 3s
       poori thread dobara aati thi). */
    return send(res,200,{user:{...pubLite(t),cp:cpViewFor(t.id)},relation:relG,intimacy:dmIntimacyCached(u.id,t.id),messages:msgs,serverTime:now(),...(since?{}:{me:dmMeLite(u)})});}
   const b=await readBody(req);const rel=relationOf(u,t);
   if(u.blocked||t.blocked)return send(res,403,{error:'Blocked by Owner'});
   const cpThread=!!cpBondOf(u.id)&&cpPartnerId(cpBondOf(u.id),u.id)===t.id
    ||(db.cpRequests||[]).some(r=>((r.fromId===u.id&&r.toId===t.id)||(r.fromId===t.id&&r.toId===u.id))&&['pending','accepted'].includes(r.status));
   if(!rel.friend&&!cpThread)return send(res,403,{error:rel.follower?'Follow back first — phir chat hogi':'Friend banein pehle — dono follow karein, phir chat hogi',relation:rel});
   const type=['text','voice','image','gift'].includes(b.type)?b.type:'text';
   const cid=clean(b.cid,80);
   if(cid){const dup=(db.privateMessages||[]).find(m=>m.cid===cid&&m.fromId===u.id&&m.toId===t.id);
    if(dup)return send(res,200,{message:dmMsgView(dup),user:dmMeLite(u),relation:rel,intimacy:dmIntimacyCached(u.id,t.id)});}
   let giftLevelUp=null;
   const msg={id:id(),cid:cid||null,fromId:u.id,toId:t.id,type,at:now(),readAt:null};
   if(type==='text'){msg.text=clean(b.text,1000);if(!msg.text)return send(res,400,{error:'Write a message first'});}
   if(type==='image'){if(typeof b.data!=='string'||!/^data:image\/(jpeg|png|webp);base64,/.test(b.data)||b.data.length>900000)
     return send(res,400,{error:'Photo too big — chhoti photo bhejein'});msg.data=b.data;}
   if(type==='voice'){if(typeof b.data!=='string'||!/^data:audio\/[a-z0-9.+-]+;base64,/.test(b.data)||b.data.length>900000)
     return send(res,400,{error:'Voice message too big — chhota record karein'});msg.data=b.data;
    msg.duration=Math.min(60,Math.max(1,Math.round(Number(b.duration)||1)));}
   if(type==='gift'){let gift=GIFTS.find(g=>g.id===b.giftId);
    if(!gift&&String(b.giftId).startsWith('celeb-')){const c=(db.celebrity||[]).find(x=>'celeb-'+x.id===b.giftId);
     if(c)gift={id:b.giftId,name:c.name+' ('+c.displayId+')',price:c.price||2000,emoji:'🎁',cat:'Celebrity'};}
    if(!gift)return send(res,400,{error:'Unknown gift'});
    if(db.settings.giftPrices&&db.settings.giftPrices[gift.id]!=null)gift={...gift,price:db.settings.giftPrices[gift.id]};
    const qty=Math.min(99,Math.max(1,parseInt(b.qty,10)||1)),freeQty=tribeGiftFreeQty(u,gift.id,qty),cost=gift.price*(qty-freeQty);
    if(!freeAll(u)&&u.coins<cost)return send(res,402,{error:'Not enough coins — recharge in Wallet'});
    levels(u);levels(t);const lvBefore=u.level; /* receiver freeze pehle — uska level nahi badhega */
    if(!freeAll(u))u.coins-=cost;tribeConsumeGiftCredits(u,gift.id,freeQty);u.giftSent=(u.giftSent||0)+cost;u.xp=(u.xp||0)+cost;u.points=(u.points||0)+cost;levels(u);
    giftLevelUp=u.level>lvBefore?{from:lvBefore,to:u.level}:null;
    t.giftReceived=(t.giftReceived||0)+cost;t.diamonds=(t.diamonds||0)+cost;levels(t);
    const dmRoom=creditRoomFor(u,b.roomId);creditRoomGift(dmRoom,cost);
    const dmRec={id:id(),roomId:dmRoom?dmRoom.id:null,roomName:dmRoom?dmRoom.name:'Private chat',fromId:u.id,fromName:u.name,toId:t.id,toName:t.name,
     giftId:gift.id,gift:gift.name,emoji:gift.emoji,qty,cost,at:now(),
     fromPicture:u.picture||'',toPicture:t.picture||'',fromDisplayId:u.displayId,toDisplayId:t.displayId};
    db.gifts.push(dmRec);
    msg.giftId=gift.id;msg.giftName=gift.name;msg.qty=qty;msg.cost=cost;
    giftLevelUp=giftLevelUp;msg.cp=applyCpGift(u,t,gift,cost);if(msg.cp)dmRec.cp=msg.cp;
    if(dmRoom){broadcast(dmRoom.id,'gift',giftView(dmRec));broadcast(dmRoom.id,'room',roomView(dmRoom));}}
   db.privateMessages=db.privateMessages||[];db.privateMessages.push(msg);
   if(db.privateMessages.length>5000)db.privateMessages=db.privateMessages.slice(-5000);
   if(type==='gift')saveNow();else save(); /* gift XP/level foran disk par — restart par bhi level waisa hi */
   return send(res,200,{message:dmMsgView(msg),user:dmMeLite(u),relation:rel,intimacy:dmIntimacyCached(u.id,t.id),levelUp:giftLevelUp,cp:msg.cp||null,gift:type==='gift'?{fromName:u.name,toName:t.name,fromId:u.id,toId:t.id,qty:msg.qty}:null});}
  if(p==='/api/moments'&&req.method==='GET'){const mine=u?db.gifts.filter(g=>g.fromId===u.id||g.toId===u.id):db.gifts.slice(-200);
   const gwTotals=u?{recCoins:mine.filter(g=>g.toId===u.id).reduce((a,g)=>a+(g.cost||0),0),sentCoins:mine.filter(g=>g.fromId===u.id).reduce((a,g)=>a+(g.cost||0),0),recCount:mine.filter(g=>g.toId===u.id).length,sentCount:mine.filter(g=>g.fromId===u.id).length}:null;
   return send(res,200,{gifts:mine.slice(-200).reverse().map(giftView),gwTotals,giftTotalTypes:GIFTS.length,
   posts:(db.posts||[]).slice(-30).reverse().map(x=>({...x,likes:(x.likedBy||[]).length,likedByMe:!!(u&&(x.likedBy||[]).includes(u.id))})),
   reports:u?db.reports.filter(r=>r.userId===u.id).slice(-10).reverse():[]});}
  if(p==='/api/moments/post'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   const text=clean(b.text,500);if(!text)return send(res,400,{error:'Write something first'});
   levels(u);const post={id:id(),userId:u.id,name:u.name,displayId:u.displayId,picture:dpUrl(u),level:u.level,vip:u.vip,svip:u.svip,role:u.role,text,likedBy:[],at:now()};
   db.posts=db.posts||[];db.posts.push(post);if(db.posts.length>500)db.posts=db.posts.slice(-500);save();
   return send(res,200,{post:{...post,likes:0,likedByMe:false}});}
  if(p==='/api/moments/like'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   const post=(db.posts||[]).find(x=>x.id===b.id);if(!post)return send(res,404,{error:'Moment not found'});
   post.likedBy=post.likedBy||[];const i=post.likedBy.indexOf(u.id);
   if(i>=0)post.likedBy.splice(i,1);else post.likedBy.push(u.id);save();
   return send(res,200,{post:{...post,likes:post.likedBy.length,likedByMe:i<0}});}
  if(p==='/api/profile/title'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   const titles={'Rising Star':0,'Voice Star':5,'Party King':20,'Gift King':50,'Royal Legend':100};
   if(!(b.title in titles))return send(res,400,{error:'Unknown title'});levels(u);
   if(u.level<titles[b.title])return send(res,403,{error:'Locked — Level '+titles[b.title]+' needed'});
   u.title=b.title;save();return send(res,200,{user:pub(u)});}
  if(p==='/api/profile/picture'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   if(!b.picture){u.customDp=false;save();return send(res,200,{user:pub(u)});}
   if(typeof b.picture==='string'&&/^\/assets\/avatars\/[a-z0-9-]+\.webp$/.test(b.picture)){
    u.picture=b.picture;u.customDp=true;save();return send(res,200,{user:pub(u)});} /* v219 free default avatar DP */
   if(typeof b.picture!=='string'||!b.picture.startsWith('data:image/')||b.picture.length>900000)
    return send(res,400,{error:'Photo too big — chhoti photo try karein'});
   u.picture=b.picture;u.customDp=true;save();return send(res,200,{user:pub(u)});}
  if(p==='/api/profile/photos'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   if(b.__tooBig)return send(res,413,{error:'Photo too big — please choose a smaller photo'});
   u.profilePhotos=(Array.isArray(u.profilePhotos)?u.profilePhotos:[]).slice(0,3);
   const okPhoto=v=>typeof v==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)&&v.length<=700000;
   if(b.action==='remove'){const i=parseInt(b.index,10);
    if(!(i>=0&&i<u.profilePhotos.length))return send(res,400,{error:'Photo not found'});
    u.profilePhotos.splice(i,1);save();return send(res,200,{user:pub(u)});}
   if(b.action==='clear'){u.profilePhotos=[];save();return send(res,200,{user:pub(u)});}
   if(Array.isArray(b.photos)){ /* bulk replace: set the 3 profile pictures at once */
    if(b.photos.length>3)return send(res,400,{error:'Maximum 3 profile photos'});
    if(!b.photos.every(okPhoto))return send(res,400,{error:'One photo is not a valid image — please try another'});
    u.profilePhotos=b.photos.slice(0,3);save();return send(res,200,{user:pub(u)});}
   if(!okPhoto(b.photo))return send(res,400,{error:'Photo too big or not an image — please choose another photo'});
   if(b.action==='set'||b.index!=null){const i=parseInt(b.index,10);
    if(!(i>=0&&i<3))return send(res,400,{error:'Choose photo slot 1, 2 or 3'});
    if(i<u.profilePhotos.length)u.profilePhotos[i]=b.photo;
    else if(i===u.profilePhotos.length)u.profilePhotos.push(b.photo);
    else return send(res,400,{error:'Add the earlier photo first'});
    save();return send(res,200,{user:pub(u)});}
   if(u.profilePhotos.length>=3)return send(res,400,{error:'Maximum 3 profile photos — remove one first, or tap a photo to change it'});
   u.profilePhotos.push(b.photo);save();return send(res,200,{user:pub(u)});}
  if(p==='/api/profile/background'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   const BGS={royal:0,ice:5000,purple:3000,rose:3000,emerald:4000,midnight:4000};
   if(!(b.bg in BGS))return send(res,400,{error:'Unknown background'});
   u.ownedBgs=u.ownedBgs||['royal'];let bought=false;
   if(!u.ownedBgs.includes(b.bg)){const price=BGS[b.bg];
    if(!freeAll(u)){if((u.coins||0)<price)return send(res,402,{error:'Coins kam hain — recharge karein ('+price.toLocaleString()+' coins chahiye)'});u.coins-=price;}
    u.ownedBgs.push(b.bg);bought=true;}
   u.profileBg=b.bg;save();return send(res,200,{user:pub(u),bought});}
  if(p==='/api/vip/purchase'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   const lv=parseInt(b.level,10)||0;if(lv<1||lv>7)return send(res,400,{error:'VIP level 1-7'});
   let target=u;if(b.toDisplayId||b.toUserId){target=db.users.find(x=>x.id===b.toUserId||x.displayId===String(b.toDisplayId||''));
    if(!target)return send(res,404,{error:'Member not found — ID check karein'});}
   /* v390 (Koni order): VIP doosre member ko SEND sirf Owner ID 1111 kar sakta
      hai — bada level/ID ya guest bhi nahi. Apne liye purchase/renew sab ke
      liye pehle jaisa hi hai. Server enforce hai, client button chhupana kaafi nahi. */
   if(target.id!==u.id&&!(u.role==='owner'&&String(u.displayId)==='1111'))
    return send(res,403,{error:'VIP send sirf Owner (ID 1111) kar sakta hai — aap apne liye VIP purchase kar sakte hain'});
   levels(target);
   if(target.vipGrant&&target.vipGrant.permanent&&grantLevel(target.vipGrant,7)>=lv)
    return send(res,409,{error:'VIP'+lv+' pehle se permanent active hai — purchase ki zaroorat nahi'});
   const renew=target.vipBought===lv&&target.vipUntil&&target.vipUntil>now();
   const price=renew?VIP_RENEW[lv]:VIP_PRICE[lv];
   if(!freeAll(u)){if((u.coins||0)<price)return send(res,402,{error:'Coins kam hain — VIP'+lv+' ke liye '+price+' golds chahiye, recharge karein'});u.coins-=price;}
   const base=(target.vipUntil&&target.vipUntil>now()&&target.vipBought===lv)?target.vipUntil:now();
   target.vipBought=lv;target.vipUntil=base+30*864e5;
   target.equipped=target.equipped||{};target.equipped['VIP Frame']='VIP'+lv;delete target.equipped.frameOff;
   db.audit=db.audit||[];db.audit.push({at:now(),kind:'vip-purchase',from:u.displayId,to:target.displayId,level:lv,price,renew:!!renew});
   save();return send(res,200,{user:pub(u),target:pub(target),level:lv,price,renew:!!renew,vipUntil:target.vipUntil});}
  if(p==='/api/profile/frame'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   const lv=parseInt(b.level,10)||0;levels(u);
   if(b.kind==='vip'){if(lv<1||lv>7||u.vip<lv)return send(res,403,{error:'VIP frame locked'});}
   else if(b.kind==='svip'){if(lv<1||lv>8||u.svip<lv)return send(res,403,{error:'SVIP frame locked'});}
   else return send(res,400,{error:'Unknown frame'});
   u.equipped=u.equipped||{};u.equipped['VIP Frame']=(b.kind==='vip'?'VIP':'SVIP')+lv;delete u.equipped.frameOff;save();
   return send(res,200,{user:pub(u)});}
  if(p==='/api/profile/frame/remove'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});
   /* Frame utaarna: Mall frame + VIP frame dono hat-te hain aur frameOff auto
      VIP/SVIP/Owner frame ko bhi rokta hai — DP bilkul saaf. Owned frames
      inventory mein rehte hain, kabhi bhi free dobara laga sakte hain. */
   u.equipped=u.equipped||{};delete u.equipped.Frame;delete u.equipped['VIP Frame'];u.equipped.frameOff=true;save();
   return send(res,200,{user:pub(u)});}
  if(p==='/api/profile/seat-style'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   if(!SEAT_STYLES.includes(b.style))return send(res,400,{error:'Unknown seat style'});
   /* v202 premium lock: Royal free; baaki 4 locked — Owner ke liye
      bilkul FREE, baaki sab ke coins katega (ek dafa, hamesha ke
      liye unlock). Coins kam hon to kuch nahi katega, seat bhi
      nahi badlegi. */
   const price=seatStylePrice(b.style);let unlocked=false;
   if(b.style!=='royal'&&!(u.inventory||[]).includes('seat-'+b.style)){
    if(!freeAll(u)&&(u.coins||0)<price)
     return send(res,402,{error:'🔒 Ye premium seat locked hai — unlock ke liye '+price.toLocaleString()+' coins chahiye, aapke paas '+(u.coins||0).toLocaleString()+' hain. Wallet se recharge karein.'});
    if(!freeAll(u))u.coins-=price;
    u.inventory=u.inventory||[];u.inventory.push('seat-'+b.style);unlocked=true;
    db.audit=db.audit||[];db.audit.unshift({action:'seat-unlock '+b.style+' ID '+u.displayId+' '+u.name+' '+(u.role==='owner'?'FREE (Owner)':price+' coins'),at:now(),kind:'seat',to:u.displayId});}
   u.seatStyle=b.style;save();
   for(const r of db.rooms||[])if(r.ownerId===u.id||(r.members||[]).some(m=>m.userId===u.id)){try{broadcast(r.id,'room',roomView(r));}catch(_){}}
   return send(res,200,{user:pub(u),style:u.seatStyle,unlocked,price:unlocked&&!freeAll(u)?price:0});}
  if(p==='/api/profile/mic-theme'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   if(b.theme!=='none'&&!MIC_THEMES.some(t=>t.key===b.theme))return send(res,400,{error:'Unknown mic theme'});
   /* v221: Neon free, premium ek dafa coins-unlock permanent, Owner free,
      coins kam hon to kuch nahi katega. 'none' = theme hatao. */
   const price=b.theme==='none'?0:micThemePrice(b.theme);let unlocked=false;
   if(b.theme!=='none'&&price>0&&!(u.inventory||[]).includes('mic-'+b.theme)){
    if(!freeAll(u)&&(u.coins||0)<price)
     return send(res,402,{error:'🔒 Ye premium mic theme locked hai — unlock ke liye '+price.toLocaleString()+' coins chahiye, aapke paas '+(u.coins||0).toLocaleString()+' hain. Wallet se recharge karein.'});
    if(!freeAll(u))u.coins-=price;
    u.inventory=u.inventory||[];u.inventory.push('mic-'+b.theme);unlocked=true;
    db.audit=db.audit||[];db.audit.unshift({action:'mic-theme-unlock '+b.theme+' ID '+u.displayId+' '+u.name+' '+(u.role==='owner'?'FREE (Owner)':price+' coins'),at:now(),kind:'mic-theme',to:u.displayId});}
   u.micTheme=b.theme==='none'?'':b.theme;save();
   for(const r of db.rooms||[])if(r.ownerId===u.id||(r.members||[]).some(m=>m.userId===u.id)){try{broadcast(r.id,'room',roomView(r));}catch(_){}}
   return send(res,200,{user:pub(u),theme:u.micTheme,unlocked,price:unlocked&&!freeAll(u)?price:0});} /* v202 seat style: khud change, sab rooms mein ek jaisi, sab ko live dikhe; premium coins-unlock, Owner free */
  if(p==='/api/rooms'&&req.method==='GET')return send(res,200,{rooms:roomsByHeat().map(r=>roomCardView(r,u&&u.id))});
  if(p==='/api/rooms'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});
   if(u.blocked)return send(res,403,{error:'Blocked by Owner'});const b=await readBody(req);
   const type='room',seatCount=ROOM_MODES.room;
   const rname=clean(b.name,60)||u.name+"'s Room";
   /* v165 Koni: har banda sirf EK room (guest bhi). Dusra room create block —
      existing pehla room hi wapas milega, data delete nahi hota. Mode
      (Sweet/Family/YouTube...) usi ek room ke andar switch hota hai. */
   const mine=db.rooms.filter(r=>r.ownerId===u.id).sort((a,b)=>(a.createdAt||0)-(b.createdAt||0));
   if(mine.length)return send(res,200,{room:roomView(mine[0]),existed:true,oneRoom:true});
   const room={id:id(),name:rname,type,country:clean(b.country,40)||u.country||'Pakistan',
    ownerId:u.id,ownerName:u.name,admins:{},theme:'theme-default',yt:null,allMicLocked:false,
    seats:Array.from({length:seatCount},(_,i)=>({n:i+1,userId:null,name:null,mic:false,locked:false})),
    members:[],giftTotal:0,createdAt:now()};
   db.rooms.push(room);saveNow();return send(res,200,{room:roomView(room)});}
  const rm=/^\/api\/rooms\/([a-z0-9]+)(\/(join|leave|seat|chat|gift|events|messages|theme|youtube|sticker|clearchat|kick|party|notice|delete|rtc|voice|agora|livekit|mode|role|generous|report|unban|settings|share|music))?$/.exec(p);
  if(rm){const room=roomById(rm[1]);if(!room)return send(res,404,{error:'Room not found'});
   const action=rm[3];
   if(!action)return send(res,200,{room:roomView(room)});
   if(action==='events'){res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform',Connection:'keep-alive','X-Accel-Buffering':'no'});
    try{req.socket.setKeepAlive(true,10000);req.socket.setNoDelay(true);req.socket.setTimeout(0);}catch(_){}
    if(typeof res.flushHeaders==='function')res.flushHeaders();
    res.write('retry: 1000\n\n');
    res.write(`event: room\ndata: ${JSON.stringify(roomView(room))}\n\n`);
    const eu=currentUser(req);
    if(eu)for(const sig of(rtcSignals.get(room.id)||[]))
     if(sig.to===eu.id&&sig.at>now()-30000)res.write(`event: rtc\ndata: ${JSON.stringify(sig)}\n\n`);
    if(!subs.has(room.id))subs.set(room.id,new Set());subs.get(room.id).add(res);
    const eu0=currentUser(req);if(eu0)touchPresence(eu0,false,req);
    const ping=setInterval(()=>{if(res.writableEnded||res.destroyed){clearInterval(ping);subs.get(room.id)?.delete(res);return;}
     if(eu0)touchPresence(eu0,false,req); /* v183: SSE zinda = banda room mein hai, heartbeat timer background mein ruk bhi jaye to ID left nahi */
     try{res.write(`event: ping\ndata: ${JSON.stringify({at:now(),build:BUILD_VERSION,version:'v'+BUILD_VERSION})}\n\n`)}catch(_){clearInterval(ping);subs.get(room.id)?.delete(res);}},10000);
    req.on('close',()=>{clearInterval(ping);subs.get(room.id)?.delete(res);});return;}
   if(action==='generous')return send(res,200,{generous:generousFor(room.id)});
   if(action==='messages'){const since=parseInt(url.searchParams.get('since')||'0',10);
    return send(res,200,{messages:db.messages.filter(m=>m.roomId===room.id&&m.at>since&&!m.held).slice(-60)});}
   if(!u)return send(res,401,{error:'Login required'});if(u.blocked)return send(res,403,{error:'Blocked by Owner'});
   const b=req.method==='POST'?await readBody(req):{};
   if(action==='join'){if(room.locked&&room.ownerId!==u.id&&u.role!=='owner'&&!isCoOwner(u)&&roomRankOf(room,u)<1&&!room.members.some(m=>m.userId===u.id)){if(!b.password||!checkPw(String(b.password),room.passwordHash))return send(res,403,{error:'Room locked hai — password likhein',code:'room-locked'});}if(roomMuteLeft(u)>0)return send(res,403,{error:roomMuteMsg(u),code:'room-ban',mins:Math.ceil(roomMuteLeft(u)/60000)});
    levels(u);pruneRoomMembers(room);
     if(!room.members.some(m=>m.userId===u.id))
      room.members.push({userId:u.id,name:u.name,displayId:u.displayId,role:u.role,vip:u.vip,svip:u.svip,level:u.level,picture:dpUrl(u),equipped:u.equipped||{},seenAt:now()});
     else{const _mb=room.members.find(m=>m.userId===u.id);if(_mb)_mb.seenAt=now();}
    /* v183 silent rejoin (reconnect/Keep/wapas aana): purani mic seat khaali
       ho to wahi seat wapas, entry dobara nahi bajegi */
    if(b.seat){const _st=(room.seats||[]).find(x=>x.n===parseInt(b.seat,10));
     if(_st&&(!_st.userId||_st.userId===u.id)&&(!_st.locked||room.ownerId===u.id||u.role==='owner'||isCoOwner(u)||roomRankOf(room,u)>=1)){
      room.seats.forEach(x=>{if(x.userId===u.id&&x!==_st){x.userId=null;x.name=null;x.mic=false;}});
      _st.userId=u.id;_st.name=u.name;_st.mic=b.mic!==undefined?!!b.mic:true;_st.locked=false;
      if(room.ownerId===u.id)room.ownerSeatN=_st.n;}}
    pairCpSeats(room,u.id,true);save();broadcast(room.id,'room',roomView(room));
    /* v204 Koni: room enter par poora Welcome notification — server
       chat mein bhi aaye aur online sab ko notification bhi jaye.
       Kisi ka bhi room ho: Welcome guest, respect room, misbehave
       nahi, family ki tarah raho. Silent rejoin (reconnect/Keep)
       par dobara nahi, aur 60s throttle taake spam na ho. */
    if(!b.silent){const _wk=u.id+':'+room.id;
     if(now()-(welcomeAt.get(_wk)||0)>60000){welcomeAt.set(_wk,now());
      const _host=userById(room.ownerId);const _hostName=_host?_host.name:(room.name||'Host');
      const _own=room.ownerId===u.id;
      const _wtext=_own
       ?`👋 Welcome ${u.name} to your room! Please respect the room and everyone here — no misbehave, no abuse. Stay together like a family ❤️`
       :`👋 Welcome ${u.name} to ${_hostName}'s room! Please respect the room and everyone here — no misbehave, no abuse. Stay together like a family ❤️`;
      const _wmsg={id:id(),cid:null,roomId:room.id,userId:u.id,name:u.name,displayId:u.displayId,role:u.role,roomRole:roomRoleOf(room,u),picture:dpUrl(u),equipped:u.equipped||{},vip:u.vip,svip:u.svip,level:u.level,tribe:tribeBadgeOf(u),text:_wtext,type:'welcome',welcome:{guest:u.name,guestId:u.displayId,host:_hostName,room:room.name||'',own:_own},at:now()};
      db.messages.push(_wmsg);if(db.messages.length>5000)db.messages=db.messages.slice(-5000);
      save();broadcast(room.id,'chat',_wmsg);broadcast(room.id,'welcome',_wmsg);}}
    const eid=(u.equipped&&(u.equipped.Entrance||u.equipped.Car));const ei=MALL.find(x=>x.id===eid);const entry=(!b.silent&&ei)?{id:'entry-'+room.id+'-'+u.id+'-'+Date.now(),roomId:room.id,userId:u.id,name:u.name,item:ei.name,itemId:ei.id,cat:ei.cat,color:ei.color||'',picture:dpUrl(u),customDp:!!u.customDp,displayId:u.displayId,role:u.role,vip:u.vip||0,svip:u.svip||0,tribe:tribeBadgeOf(u),equipped:u.equipped||{}}:null; /* v166 entry: purchaser ka apna naam + DP sab ko */if(entry)broadcast(room.id,'entry',entry);
    return send(res,200,{room:roomView(room),entry});}
   if(action==='share'){ /* v144 room share dost ko PM invite — seat/mic chhode baghair */
    if(!room.members.some(m=>m.userId===u.id))return send(res,403,{error:'Room join karein pehle'});
    const t=userById(clean(b.userId,40));
    if(!t||t.id===u.id)return send(res,404,{error:'Member not found'});
    if(t.blocked||u.blocked)return send(res,403,{error:'Blocked by Owner'});
    /* v355 Koni: Owner 1111 ke liye invite ki KOI limit nahi — kitni bhi baar, har baar invite jayegi (follow/dup/already-in-room rok nahi) */
    const _isOwner=u.role==='owner'||u.displayId==='1111';
    const rel=relationOf(u,t);
    if(!_isOwner&&!rel.friend&&!rel.following&&!rel.follower)
     return send(res,403,{error:'Pehle follow karein — phir room share hoga'});
    if(!_isOwner&&room.members.some(m=>m.userId===t.id))
     return send(res,200,{ok:true,already:true,message:'Woh pehle se room mein hai'});
    const dup=_isOwner?null:(db.privateMessages||[]).find(m=>m.type==='room-invite'&&m.fromId===u.id&&m.toId===t.id&&m.roomId===room.id&&now()-m.at<60000);
    if(dup)return send(res,200,{ok:true,duplicate:true,message:'Invite bhej diya hai'});
    const msg={id:id(),cid:null,fromId:u.id,toId:t.id,type:'room-invite',at:now(),readAt:null,
     roomId:room.id,roomName:room.name,roomOwnerName:room.ownerName||'',fromName:u.name,fromDisplayId:u.displayId,
     text:'🏠 Mere room mein aao — '+room.name};
    db.privateMessages=db.privateMessages||[];db.privateMessages.push(msg);
    if(db.privateMessages.length>5000)db.privateMessages=db.privateMessages.slice(-5000);
    save();return send(res,200,{ok:true,message:'Room invite bhej diya 💌'});}
   if(action==='music'){ /* v248 Koni: gaana pure room baje, mute par bhi band na ho */
    if(!room.members.some(m=>m.userId===u.id))return send(res,403,{error:'Room join karein pehle'});
    if(b.playing)room.music={userId:u.id,name:u.name,playing:true,at:now()};
    else if(room.music&&room.music.userId===u.id)room.music={userId:u.id,name:u.name,playing:false,at:now()};
    broadcast(room.id,'room',roomView(room));
    return send(res,200,{ok:true,music:room.music||null});}
   if(action==='agora'){ /* v128: Agora RTC token — sirf room member ko,
      channel = room, uid = displayId. Certificate na ho to enabled:false,
      client purani WebRTC+relay voice par hi chalta rahega (fallback). */
    if(!room.members.some(m=>m.userId===u.id))return send(res,403,{error:'Room join karein pehle'});
    const cert=agoraCertificate();
    if(!/^[0-9a-fA-F]{32}$/.test(cert))return send(res,200,{enabled:false,appId:agoraAppId()});
    const channel='sk-'+room.id;
    let uid=parseInt(u.displayId,10);
    if(!uid||uid<1)uid=parseInt(crypto.createHash('sha256').update(u.id).digest('hex').slice(0,8),16)%2000000000+1;
    const expireSec=3600,token=agoraRtcToken(channel,uid,expireSec);
    if(!token)return send(res,200,{enabled:false,appId:agoraAppId()});
    return send(res,200,{enabled:true,appId:agoraAppId(),channel,uid,token,expiresAt:now()+expireSec*1000});}
   if(action==='livekit'){ /* v266 LiveKit PRIMARY: sirf room member ko
      token, LiveKit room = sk-<roomId>, identity = displayId. Key na ho
      to enabled:false — client Agora backup par chala jayega. */
    if(!room.members.some(m=>m.userId===u.id))return send(res,403,{error:'Room join karein pehle'});
    if(!livekitReady())return send(res,200,{enabled:false});
    const lkRoom='sk-'+room.id;
    return send(res,200,{enabled:true,url:livekitCfg().url,room:lkRoom,
     identity:String(u.displayId||u.id),token:livekitToken(u,lkRoom),expiresAt:now()+3600000});}
   if(action==='rtc'){ /* WebRTC signaling: offer/answer/ice/bye to one member, via SSE */
    const kind=clean(b.kind,10),to=clean(b.to,40);
    if(!['offer','answer','ice','bye','hello','heard'].includes(kind))return send(res,400,{error:'Unknown rtc kind'});
    if(!room.members.some(m=>m.userId===u.id))return send(res,403,{error:'Join the room first'});
    if(!to||to===u.id||!room.members.some(m=>m.userId===to))return send(res,400,{error:'Member is not in this room'});
    const data=b.data==null?null:b.data;
    if(data!=null&&JSON.stringify(data).length>60000)return send(res,413,{error:'Signal too big'});
    const sig={from:u.id,fromName:u.name,to,kind,data,at:now()};
    if(!['bye','hello','heard'].includes(kind))storeRtcSignal(room.id,sig);
    broadcast(room.id,'rtc',sig);
    return send(res,200,{ok:true});}
   if(action==='voice'){ /* Server-relay voice fallback: mic audio chunks via HTTPS+SSE.
      WebRTC direct na jude (mobile CGNAT / TURN fail) to bhi voice isi server se jati hai. */
    if(!room.members.some(m=>m.userId===u.id))return send(res,403,{error:'Join the room first'});
    const seat=room.seats.find(x=>x.userId===u.id);
    if(!seat||!seat.mic)return send(res,403,{error:'Mic seat par mic on karein'});
    const data=typeof b.data==='string'?b.data:'';
    if(!data||data.length>40000)return send(res,400,{error:'Bad voice chunk'});
    const codec=b.codec==='adpcm'?'adpcm':'mulaw';
    const rate=[8000,12000,16000].includes(b.rate)?b.rate:16000; /* v127 12k ladder */
    const n=Math.max(0,Math.min(32000,parseInt(b.n,10)||0));
    broadcast(room.id,'voice',{from:u.id,seq:parseInt(b.seq,10)||0,sid:clean(b.sid,16),codec,rate,n,data,at:now()});
    return send(res,200,{ok:true});}
   if(action==='delete'){if(room.ownerId!==u.id&&u.role!=='owner')return send(res,403,{error:'Room owner only'});
    db.rooms=db.rooms.filter(r=>r.id!==room.id);save();broadcast(room.id,'room',roomView(room));
    return send(res,200,{ok:true});}
   if(action==='leave'){room.members=room.members.filter(m=>m.userId!==u.id);
    room.seats.forEach(s=>{if(s.userId===u.id){s.userId=null;s.name=null;s.mic=false;}});
    if(b.offline){dropSession(u,req);} /* explicit offline (grace khatam / purana client) */
    saveNow();broadcast(room.id,'room',roomView(room));return send(res,200,{ok:true,kept:true});}
   if(action==='role'){/* room Owner / app Owner / Co-Owner Admin/Super Admin bana sakta hai */
    if(room.ownerId!==u.id&&u.role!=='owner'&&!isCoOwner(u))return send(res,403,{error:'Sirf room Owner Admin bana sakta hai'});
    const role=clean(b.role,10);if(!['admin','super','none'].includes(role))return send(res,400,{error:'Role admin, super ya none ho'});
    const target=db.users.find(x=>x.id===b.userId);
    if(!target)return send(res,404,{error:'Member not found'});
    if(target.id===room.ownerId||target.role==='owner')return send(res,400,{error:'Owner ka role change nahi hota'});
    if(!room.members.some(m=>m.userId===target.id))return send(res,400,{error:'Member pehle room join kare, phir Admin bane'});
    room.admins=room.admins||{};
    if(role==='super'){/* Super Admin sirf ek — purana super hat jayega */
     for(const k of Object.keys(room.admins))if(room.admins[k]==='super')delete room.admins[k];}
    if(role==='none')delete room.admins[target.id];else room.admins[target.id]=role;
    db.audit=db.audit||[];db.audit.push({at:now(),kind:'room-role',roomId:room.id,by:u.displayId,to:target.displayId,role});
    saveNow();broadcast(room.id,'room',roomView(room));
    broadcast(room.id,'party',{tool:'Room role',text:target.name+(role==='super'?' ab Super Admin hai ⭐':role==='admin'?' ab Admin hai 🛡️':' ka Admin role hat gaya'),by:u.name});
    return send(res,200,{room:roomView(room),role:role==='none'?null:role});}
   if(action==='report'){/* message report: hold + owner review, auto-ban nahi */
    const msg=db.messages.find(m=>m.id===b.messageId&&m.roomId===room.id);
    if(!msg)return send(res,404,{error:'Message not found'});
    if(msg.userId===u.id)return send(res,400,{error:'Apna message report nahi kar sakte'});
    if(String(msg.displayId)==='1111'||isOwnerTarget(db.users.find(x=>x.id===msg.userId)))return send(res,403,punishOwnerReportAttempt(u,'room-message'));
    msg.held=true;msg.heldBy=u.id;msg.heldAt=now();
    db.reports.push({id:id(),userId:u.id,name:u.name,text:'Room message report: '+msg.name+' ID '+msg.displayId+' — '+(msg.type==='image'?'[image] ':'')+String(msg.text||'').slice(0,200),status:'open',at:now(),kind:'room-message',roomId:room.id,messageId:msg.id,targetId:msg.userId,targetDisplayId:msg.displayId});
    db.audit=db.audit||[];db.audit.unshift({action:'message-report ID '+msg.displayId+' '+msg.name+' by ID '+u.displayId+' room '+room.name,at:now(),kind:'moderation-report',to:msg.displayId});
    saveNow();broadcast(room.id,'held',{messageId:msg.id});
    return send(res,200,{ok:true,held:true});}
   if(action==='unban'){/* Admin/Super/Owner room ban hata sakta hai */
    if(roomRankOf(room,u)<1)return send(res,403,{error:'Unban sirf Admin/Super Admin/Owner kar sakta hai'});
    const target=db.users.find(x=>x.id===b.userId||x.displayId===String(b.displayId||''));
    if(!target)return send(res,404,{error:'Member not found'});
    if(target.roomBanPermanent&&u.role!=='owner')return send(res,403,{error:'Permanent ban sirf Owner Owner panel se hata sakta hai'});
    target.roomMuteUntil=0;target.roomBanPermanent=false;
    db.audit=db.audit||[];db.audit.unshift({action:'moderation-unban ID '+target.displayId+' '+target.name+' by ID '+u.displayId,at:now(),kind:'moderation-unban',to:target.displayId});
    saveNow();return send(res,200,{ok:true,target:pub(target)});}
   if(action==='kick'){const rank=roomRankOf(room,u);
    if(rank<2)return send(res,403,{error:'Kick sirf Owner ya Super Admin kar sakta hai'});
    if(b.userId===u.id)return send(res,400,{error:'Apne aap ko kick nahi kar sakte'});
    if(u.role!=='owner'&&roomRankById(room,b.userId)>=rank)return send(res,403,{error:'Owner/Super Admin ko kick nahi kar sakte — wo aap se upar hai'});
    room.members=room.members.filter(m=>m.userId!==b.userId);
    room.seats.forEach(s=>{if(s.userId===b.userId){s.userId=null;s.name=null;s.mic=false;}});
    save();broadcast(room.id,'room',roomView(room));broadcast(room.id,'kicked',{userId:b.userId});
    return send(res,200,{room:roomView(room)});}
   if(action==='seat'){const seat=room.seats.find(s=>s.n===parseInt(b.seat,10));
    if(!seat)return send(res,400,{error:'No such seat'});
    const rank=roomRankOf(room,u),isHost=rank>=1; /* Admin+ mic control */
    const canTouch=targetId=>targetId===u.id||u.role==='owner'||roomRankById(room,targetId)<rank;
    if(b.action==='take'){if(roomMuteLeft(u)>0)return send(res,403,{error:roomMuteMsg(u),code:'room-ban'});if(seat.locked&&!isHost)return send(res,403,{error:'Seat locked by host'});if(seat.userId&&seat.userId!==u.id)return send(res,409,{error:'Seat taken'});
     const prevSeat=room.seats.find(s=>s.userId===u.id),prevMic=prevSeat?!!prevSeat.mic:true,prevMuted=prevSeat?!!prevSeat.ownerMuted:false; /* v133 Change Mic: mic on/off waisa hi rahe */
     room.seats.forEach(s=>{if(s.userId===u.id){s.userId=null;s.name=null;s.mic=false;}});
     pruneRoomMembers(room);
     if(!room.members.some(m=>m.userId===u.id)){levels(u);
      room.members.push({userId:u.id,name:u.name,displayId:u.displayId,role:u.role,vip:u.vip,svip:u.svip,level:u.level,picture:dpUrl(u),equipped:u.equipped||{},seenAt:now()});}
     seat.userId=u.id;seat.name=u.name;seat.mic=prevMic;seat.locked=false;seat.ownerMuted=prevMuted;
     if(room.ownerId===u.id)room.ownerSeatN=seat.n; /* v217 host manual mic change yahi seat rahegi */
     if(prevSeat)room._micChangedSeat=seat.n;}
    else if(b.action==='leave'||b.action==='down'){
     if(seat.userId!==u.id&&!isHost)return send(res,403,{error:'Down sirf Admin/Super Admin/Owner kar sakta hai'});
     if(seat.userId&&!canTouch(seat.userId))return send(res,403,{error:'Owner/Super Admin ko down nahi kar sakte'});
     seat.userId=null;seat.name=null;seat.mic=false;seat.ownerMuted=false;}
    else if(b.action==='mic'){if(seat.userId!==u.id)return send(res,403,{error:'Not your seat'});if((seat.locked||seat.ownerMuted)&&!seat.mic&&!isHost)return send(res,403,{error:'Owner ne mute kiya hai — song bhi band rahega'});seat.mic=!seat.mic;if(seat.mic){seat.ownerMuted=false;if(isHost)seat.locked=false;}} /* v226 Owner apna mic hamesha unmute kar sake */
    else if(b.action==='mute'){
     if(!seat.userId)return send(res,400,{error:'Seat is empty'});
     if(seat.userId!==u.id&&!isHost)return send(res,403,{error:'Mute sirf Admin/Super Admin/Owner kar sakta hai'});
     if(!canTouch(seat.userId))return send(res,403,{error:'Owner/Super Admin ko mute nahi kar sakte'});
     const nextMic=b.mic===undefined?false:!!b.mic;
     if(nextMic&&seat.locked&&!isHost)return send(res,403,{error:'Mic locked by host'});
     seat.mic=nextMic;seat.ownerMuted=!nextMic&&seat.userId!==u.id&&isHost;}
    else if(b.action==='lock'){if(!isHost)return send(res,403,{error:'Mic lock sirf Admin/Super Admin/Owner kar sakta hai'});
     seat.locked=b.locked===undefined?!seat.locked:!!b.locked;if(seat.locked){seat.mic=false;if(seat.userId)seat.ownerMuted=true;}else seat.ownerMuted=false;}
    else if(b.action==='lockall'){if(!isHost)return send(res,403,{error:'All Mic Lock sirf Owner/Admin kar sakta hai'});
     /* v152: All Mic Lock = khaali mic lock (normal member nahi baith sakta,
        Owner/Admin baith sakta hai); baithe hue member ki voice band nahi hoti.
        All Mic Unlock = saare mic khul jate hain. */
     const locked=!!b.locked;room.allMicLocked=locked;
     room.seats.forEach(s=>{if(locked){if(!s.userId)s.locked=true;}
      else{s.locked=false;if(s.userId)s.ownerMuted=false;}});}
    else if(b.action==='invite'){if(!isHost)return send(res,403,{error:'Mic invite sirf Admin/Super Admin/Owner kar sakta hai'});
     if(seat.userId)return send(res,409,{error:'Seat taken'});
     const member=room.members.find(m=>m.userId===b.userId);
     if(!member)return send(res,400,{error:'Member is not in this room'});
     room.seats.forEach(s=>{if(s.userId===member.userId){s.userId=null;s.name=null;s.mic=false;}});
     seat.userId=member.userId;seat.name=member.name;seat.mic=true;seat.locked=false;seat.ownerMuted=false;
     if(room.ownerId===member.userId)room.ownerSeatN=seat.n;
     broadcast(room.id,'party',{tool:'Invite to mic',text:member.name+' invited to mic '+seat.n,by:u.name});}
    else return send(res,400,{error:'Unknown seat action'});
    if(b.action==='take'&&!room._micChangedSeat)pairCpSeats(room,u.id,true);delete room._micChangedSeat; /* v217 change par CP shift nahi */
    if(b.action==='invite')pairCpSeats(room,b.userId,true);
    save();broadcast(room.id,'room',roomView(room));return send(res,200,{room:roomView(room)});}
   if(action==='settings'){if(roomRankOf(room,u)<2)return send(res,403,{error:'Room Settings sirf Owner ya Super Admin badal sakta hai'});
    if(b.name!==undefined)room.name=clean(b.name,60)||room.name;
    if(b.notice!==undefined)room.notice=clean(b.notice,200);
    if(b.seatCount!==undefined){const want=Math.max(MIC_SEATS_MIN,Math.min(MIC_SEATS_MAX,parseInt(b.seatCount,10)||room.seats.length)); /* v145: 2-20 */
     /* v438: mic kam ho to baithe members pehli khaali jagah par compact
        safe rahen (seat 15 wala 8 mic mein bhi bache), zyada hon to baqi
        audience mein — kick kabhi nahi. Lock state bhi preserve. */
     const seated=(room.seats||[]).filter(x=>x.userId);
     const kept=seated.slice(0,want);
     if(room.ownerSeatN>want){const oi=kept.findIndex(x=>x.userId===room.ownerId);room.ownerSeatN=oi>=0?oi+1:1;}
     room.seats=Array.from({length:want},(_,i)=>{const keep=kept[i]||null;const old=(room.seats||[])[i];
      return{n:i+1,userId:keep?keep.userId:null,name:keep?keep.name:null,mic:keep?!!keep.mic:false,locked:keep?!!keep.locked:(old?!!old.locked:!!room.allMicLocked),ownerMuted:keep?!!keep.ownerMuted:false};});}
    if(b.locked!==undefined){room.locked=!!b.locked;
     if(room.locked){const pw=clean(b.password,40);if(pw.length<4&&!room.passwordHash)return send(res,400,{error:'Lock ke liye 4+ character password likhein'});if(pw)room.passwordHash=hashPw(pw);}
     else room.passwordHash=null;}
    else if(b.password){room.passwordHash=hashPw(clean(b.password,40));room.locked=true;}
    saveNow();broadcast(room.id,'room',roomView(room));
    broadcast(room.id,'party',{tool:'Room Settings',text:'Room settings update ho gayi ⚙️',by:u.name});
    return send(res,200,{room:roomView(room)});}
   if(action==='mode'){if(roomRankOf(room,u)<2)return send(res,403,{error:'Room mode sirf Owner ya Super Admin badal sakta hai'});
    const mode=clean(b.mode,20);if(!ROOM_MODES[mode])return send(res,400,{error:'Unknown room mode'});
    const want=ROOM_MODES[mode],seated=(room.seats||[]).filter(x=>x.userId);
    room.type=mode;if(room.ownerSeatN>want)room.ownerSeatN=1;room.seats=Array.from({length:want},(_,i)=>{const old=seated[i];
     return{n:i+1,userId:old?old.userId:null,name:old?old.name:null,mic:old?!!old.mic:false,locked:old?false:!!room.allMicLocked,ownerMuted:old?!!old.ownerMuted:false};});
    if(mode!=='youtube')room.yt=null;
    saveNow();broadcast(room.id,'room',roomView(room));
    broadcast(room.id,'party',{tool:'Room mode',text:'Room mode: '+mode+' ('+want+' mic seats)',by:u.name});
    return send(res,200,{room:roomView(room)});}
   if(action==='notice'){if(roomRankOf(room,u)<2)return send(res,403,{error:'Notice sirf Owner ya Super Admin badal sakta hai'});
    room.notice=clean(b.text,200);save();broadcast(room.id,'room',roomView(room));return send(res,200,{room:roomView(room)});}
   if(action==='party'){if(roomMuteLeft(u)>0)return send(res,403,{error:roomMuteMsg(u),code:'room-ban'});
    const tool=clean(b.tool,40);let text='';
    const members=room.members;
    if(tool==='Dice')text='Dice rolled: '+(1+crypto.randomInt(6));
    else if(tool==='Lucky Winner')text='Lucky Winner: '+(members.length?members[crypto.randomInt(members.length)].name:'—');
    else if(tool==='Draw Lots')text='Draw Lots winner: '+(members.length?members[crypto.randomInt(members.length)].name:'—');
    else if(tool==='Box')text='Treasure Box opened: +'+(100*crypto.randomInt(1,20))+' luck points for '+u.name;
    else if(tool==='Lucky Bags')text='Lucky Bag sent by '+u.name+' — grab it in chat!';
    else{text=tool+': '+clean(b.text,300);if(moderationBlock(res,u,room,b.text))return;}
    const msg={id:id(),roomId:room.id,userId:u.id,name:u.name,displayId:u.displayId,role:u.role,text,at:now()};
    db.messages.push(msg);save();broadcast(room.id,'chat',msg);broadcast(room.id,'party',{tool,text,by:u.name});
    return send(res,200,{message:msg});}
   if(action==='clearchat'){ /* v183 Koni: brush se room chat clear — Owner/Super/Admin sab ke liye */
    if(room.ownerId!==u.id&&u.role!=='owner'&&roomRankOf(room,u)<1)return send(res,403,{error:'Chat clear sirf Owner/Admin kar sakta hai'});
    db.messages=(db.messages||[]).filter(m=>m.roomId!==room.id);saveNow();
    broadcast(room.id,'clearchat',{by:u.name,at:now()});return send(res,200,{ok:true});}
   if(action==='chat'||action==='sticker'){
    if(roomMuteLeft(u)>0)return send(res,403,{error:roomMuteMsg(u),code:'room-ban',mins:Math.ceil(roomMuteLeft(u)/60000)});
    /* v80 MIC EMOJI (Koni): typing emoji nahi — mic seat par shining emoji.
       Sender room member ho, target (khud ya doosra) mic seat par baitha ho,
       emoji poore room ko live dikhta hai. Cat stickers bhi isi raaste target
       seat par ja sakte hain; bina target ke purana behaviour (apni seat). */
    const isSticker=action==='sticker';
    const stickerVal=isSticker?(STICKER_ALIAS[clean(b.sticker,40)]||clean(b.sticker,40)):null;
    const micEmoji=isSticker&&!!b.micEmoji;
    let target=null,targetSeat=null;
    if(isSticker){
     if(!stickerVal)return send(res,400,{error:'Empty'});
     const animEmoji=stickerVal.startsWith('anim:')?stickerVal.slice(5):null;
     if(animEmoji&&!ANIM_EMOJIS.includes(animEmoji))return send(res,400,{error:'Unknown emoji'});
     if(animEmoji&&!micEmoji)return send(res,400,{error:'Emoji mic seat par bhejein 🎤'});
     const isEmoji=/^\p{Extended_Pictographic}/u.test(stickerVal);
     if(!animEmoji&&!isEmoji&&!STICKERS.includes(stickerVal))return send(res,400,{error:'Unknown sticker'});
     if(!room.members.some(m=>m.userId===u.id))return send(res,403,{error:'Join the room first'});
     const last=lastMicEmojiAt.get(u.id)||0;
     /* v220 spam guard: animated emoji ek waqt ek, 2.5s cooldown; sticker 0.9s */
     if(now()-last<(animEmoji?2500:900))return send(res,429,{error:'Ek pal rukein — emoji ja raha hai 😊'});
     const toId=clean(b.toUserId,40)||u.id;
     target=db.users.find(x=>x.id===toId);
     if(!target||!room.members.some(m=>m.userId===target.id))
      return send(res,400,{error:'Ye member is room mein nahi hai'});
     targetSeat=room.seats.find(x=>x.userId===target.id)||null;
     if(micEmoji&&!targetSeat)
      return send(res,400,{error:target.id===u.id?'Pehle mic seat par baitho, phir sticker chamkega 🎤':target.name+' mic seat par nahi hai — seat wale ko sticker bhejein'});
     lastMicEmojiAt.set(u.id,now());}
    const isImage=!isSticker&&b.type==='image';
    const text=isSticker?(micEmoji?stickerVal:'🐱 '+stickerVal):clean(b.text,500);
    if(!text&&!isImage)return send(res,400,{error:'Empty'});
    if(!isSticker&&moderationBlock(res,u,room,text))return;
    let imageData=null;
    if(isImage){if(typeof b.data!=='string'||!/^data:image\/(jpeg|png|webp);base64,/.test(b.data)||b.data.length>900000)
     return send(res,400,{error:'Photo too big — chhoti photo bhejein'});imageData=b.data;}
    const cid=clean(b.cid,40);
    if(cid){const dup=db.messages.find(m=>m.cid===cid&&m.roomId===room.id&&m.userId===u.id);
     if(dup)return send(res,200,{message:dup});}
    const msg={id:id(),cid:cid||null,roomId:room.id,userId:u.id,name:u.name,displayId:u.displayId,role:u.role,roomRole:roomRoleOf(room,u),picture:dpUrl(u),equipped:u.equipped||{},vip:u.vip,svip:u.svip,level:(levels(u),u.level),text,
     cp:cpLite(u.id),tribe:tribeBadgeOf(u),sticker:stickerVal,micEmoji:micEmoji||null,type:isImage?'image':'text',data:imageData,
     toUserId:isSticker&&target?target.id:null,toName:isSticker&&target?target.name:null,
     seat:isSticker?(targetSeat?targetSeat.n:null):((room.seats.find(s=>s.userId===u.id)||{}).n||null),at:now()};
    db.messages.push(msg);if(db.messages.length>5000)db.messages=db.messages.slice(-5000);
    save();broadcast(room.id,'chat',msg);return send(res,200,{message:msg});}
   if(action==='theme'){if(roomRankOf(room,u)<2)return send(res,403,{error:'Theme sirf Owner ya Super Admin badal sakta hai'});
    const t=THEMES.find(x=>x.id===b.themeId);if(!t)return send(res,400,{error:'Unknown theme'});
    u.inventory=u.inventory||[];
    const isCustom=t.id==='theme37';
    let photo=isCustom&&typeof b.photo==='string'?b.photo:'';
    if(isCustom){
     /* Photo ke baghair purchase NAHI — pehle coins kat jate the aur
        background blank reh jata tha (owner free tha, is liye usko pata nahi chala). */
     const validPhoto=/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photo)&&photo.length<700000;
     if(photo&&!validPhoto)return send(res,400,{error:'Photo sahi nahi aayi — gallery se dobara chunein, coins nahi kate'});
     if(!photo){
      if(u.customThemeUntil&&u.customThemeUntil>now()&&u.customThemePhoto)photo=u.customThemePhoto;
      else if(room.customTheme&&u.inventory.includes(t.id))photo=room.customTheme;
      else return send(res,400,{error:'Pehle gallery se apni photo chunein — photo ke baghair coins nahi katega'});}}
    const customActive=isCustom&&u.customThemeUntil&&u.customThemeUntil>now();
    const legacyCustom=isCustom&&!customActive&&u.inventory.includes(t.id);
    if(t.price>0&&!freeAll(u)&&!customActive&&!legacyCustom&&!(!isCustom&&u.inventory.includes(t.id))){
     if(t.currency==='diamond'){if((u.diamonds||0)<t.price)return send(res,402,{error:'Diamonds kam hain — '+t.price+' diamonds chahiye'});u.diamonds-=t.price;}
     else{if(u.coins<t.price)return send(res,402,{error:'Coins kam hain — '+t.price.toLocaleString()+' coins chahiye, balance '+u.coins.toLocaleString()+' hai'});u.coins-=t.price;}}
    if(t.price>0&&!u.inventory.includes(t.id))u.inventory.push(t.id);
    room.theme=t.id;
    if(isCustom){room.customTheme=photo;u.customThemePhoto=photo;
     if(!freeAll(u)&&!customActive)u.customThemeUntil=now()+3*24*3600e3;}
    saveNow();broadcast(room.id,'room',roomView(room));
    return send(res,200,{room:roomView(room),user:pub(u),customThemeUntil:u.customThemeUntil||0});}
   if(action==='youtube'){if(roomRankOf(room,u)<2)return send(res,403,{error:'YouTube sirf Owner ya Super Admin change kar sakta hai'});
    if(room.type!=='youtube')return send(res,400,{error:'YouTube room only'});
    const vid=clean(b.videoId,20).replace(/[^A-Za-z0-9_-]/g,'');
    room.yt={videoId:vid,playing:!!b.playing,title:clean(b.title,140),by:u.name,at:now()};
    save();broadcast(room.id,'room',roomView(room));return send(res,200,{room:roomView(room)});}
   if(action==='gift'){if(roomMuteLeft(u)>0)return send(res,403,{error:roomMuteMsg(u),code:'room-ban'});
    let gift=GIFTS.find(g=>g.id===b.giftId);
    if(!gift&&String(b.giftId).startsWith('celeb-')){const c=(db.celebrity||[]).find(x=>'celeb-'+x.id===b.giftId);
     if(c)gift={id:b.giftId,name:c.name+' ('+c.displayId+')',price:c.price||2000,emoji:'🎁',cat:'Celebrity'};}
    if(!gift)return send(res,400,{error:'Unknown gift'});
    if(db.settings.giftPrices&&db.settings.giftPrices[gift.id]!=null)gift={...gift,price:db.settings.giftPrices[gift.id]};
    const qty=Math.min(99,Math.max(1,parseInt(b.qty,10)||1)),freeQty=tribeGiftFreeQty(u,gift.id,qty),cost=gift.price*(qty-freeQty);
    if(!freeAll(u)&&u.coins<cost)return send(res,402,{error:'Not enough coins — recharge in Wallet'});
    const recv=db.users.find(x=>x.id===b.toUserId)||db.users.find(x=>x.id===room.ownerId);
    levels(u);if(recv)levels(recv);const lvBefore=u.level; /* receiver freeze pehle */
    if(!freeAll(u))u.coins-=cost;tribeConsumeGiftCredits(u,gift.id,freeQty);u.giftSent=(u.giftSent||0)+cost;u.xp=(u.xp||0)+cost;u.points=(u.points||0)+cost;levels(u);
    const levelUp=u.level>lvBefore?{from:lvBefore,to:u.level}:null;
    if(recv){recv.giftReceived=(recv.giftReceived||0)+cost;if(recv.id!==u.id)recv.diamonds=(recv.diamonds||0)+cost;levels(recv);}
    creditRoomGift(room,cost);
    const rec={id:id(),roomId:room.id,roomName:room.name,fromId:u.id,fromName:u.name,toId:recv?recv.id:null,toName:recv?recv.name:room.ownerName,
     giftId:gift.id,gift:gift.name,emoji:gift.emoji,qty,cost,at:now(),
     fromPicture:u.picture||'',toPicture:recv?recv.picture||'':'',fromDisplayId:u.displayId,toDisplayId:recv?recv.displayId:''};
    const cpRes=applyCpGift(u,recv,gift,cost);if(cpRes)rec.cp=cpRes;
    db.gifts.push(rec);saveNow();broadcast(room.id,'gift',giftView(rec));broadcast(room.id,'room',roomView(room));
    return send(res,200,{gift:giftView(rec),user:pub(u),levelUp,cp:cpRes});}}
  if(p==='/api/gift/direct'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   let gift=GIFTS.find(g=>g.id===b.giftId);
   if(!gift&&String(b.giftId).startsWith('celeb-')){const c=(db.celebrity||[]).find(x=>'celeb-'+x.id===b.giftId);
    if(c)gift={id:b.giftId,name:c.name+' ('+c.displayId+')',price:c.price||2000,emoji:'🎁',cat:'Celebrity'};}
   if(!gift)return send(res,400,{error:'Unknown gift'});
   if(db.settings.giftPrices&&db.settings.giftPrices[gift.id]!=null)gift={...gift,price:db.settings.giftPrices[gift.id]};
   const recv=db.users.find(x=>x.id===b.toUserId);
   if(!recv)return send(res,404,{error:'Member not found'});
   if(recv.id===u.id)return send(res,400,{error:'Apne aap ko gift nahi bhej sakte'});
   const qty=Math.min(99,Math.max(1,parseInt(b.qty,10)||1)),freeQty=tribeGiftFreeQty(u,gift.id,qty),cost=gift.price*(qty-freeQty);
   if(!freeAll(u)&&u.coins<cost)return send(res,402,{error:'Not enough coins — recharge in Wallet'});
   levels(u);levels(recv);const lvBefore=u.level; /* receiver freeze pehle — level sirf sender ka */
   if(!freeAll(u))u.coins-=cost;tribeConsumeGiftCredits(u,gift.id,freeQty);u.giftSent=(u.giftSent||0)+cost;u.xp=(u.xp||0)+cost;u.points=(u.points||0)+cost;levels(u);
   const levelUp=u.level>lvBefore?{from:lvBefore,to:u.level}:null;
   recv.giftReceived=(recv.giftReceived||0)+cost;recv.diamonds=(recv.diamonds||0)+cost;levels(recv);
   const creditRoom=creditRoomFor(u,b.roomId);creditRoomGift(creditRoom,cost);
   const rec={id:id(),roomId:creditRoom?creditRoom.id:null,roomName:creditRoom?creditRoom.name:'Profile',fromId:u.id,fromName:u.name,toId:recv.id,toName:recv.name,
    giftId:gift.id,gift:gift.name,emoji:gift.emoji,qty,cost,at:now(),
    fromPicture:u.picture||'',toPicture:recv.picture||'',fromDisplayId:u.displayId,toDisplayId:recv.displayId};
   const cpRes=applyCpGift(u,recv,gift,cost);if(cpRes)rec.cp=cpRes;
   db.gifts.push(rec);saveNow();
   if(creditRoom){broadcast(creditRoom.id,'gift',giftView(rec));broadcast(creditRoom.id,'room',roomView(creditRoom));}
   return send(res,200,{gift:giftView(rec),user:pub(u),levelUp,cp:cpRes});}
  // wallet / recharge (manual, owner approves)
  if(p==='/api/recharge'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req,2e6);
   if(b.__tooBig)return send(res,413,{error:'Screenshot boht bada hai — chhoti photo chunein'});
   const pack=db.settings.coinPacks.find(x=>String(x.id)===String(b.packId));if(!pack)return send(res,400,{error:'Choose a coin pack'});
   if(!['easypaisa','jazzcash','upaisa'].includes(b.method))return send(res,400,{error:'Choose Easypaisa / JazzCash / UPaisa'});
   const shot=typeof b.screenshot==='string'&&b.screenshot?b.screenshot:'';
   if(shot&&(!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(shot)||shot.length>900000))
    return send(res,400,{error:'Screenshot sahi photo nahi hai'});
   if(!shot)return send(res,400,{error:'Payment screenshot dein'});
   const r={id:id(),userId:u.id,displayId:u.displayId,name:u.name,packId:pack.id,packCoins:pack.coins,packBonus:pack.bonus||0,coins:pack.coins+(pack.bonus||0),price:pack.price,
    method:b.method,sender:'',txn:'',screenshot:shot,status:'pending',at:now()};
   db.recharges.push(r);db.audit=db.audit||[];db.audit.unshift({action:'recharge-request ID '+u.displayId+' '+u.name+' Rs '+r.price+' '+r.method+'',at:now(),kind:'recharge',to:u.displayId});
   saveNow();return send(res,200,{ok:true,recharge:{...r,screenshot:undefined,hasScreenshot:!!r.screenshot},message:'Recharge request Owner ko gaya — approval par coins milenge'});}
  if(p==='/api/recharge/mine')return send(res,200,{recharges:u?db.recharges.filter(r=>r.userId===u.id).slice(-20).reverse().map(r=>({...r,screenshot:undefined,hasScreenshot:!!r.screenshot})):[]});
  if(p==='/api/diamond/exchange'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});
   const d=db.settings.diamond;if(!d.enabled)return send(res,403,{error:'Diamond exchange is OFF — Owner decides'});
   const b=await readBody(req),amt=parseInt(b.amount,10)||0;
   if(amt<d.min)return send(res,400,{error:'Minimum '+d.min});
   if((u.diamonds||0)<amt)return send(res,402,{error:'Not enough diamonds'});
   u.diamonds-=amt;u.coins+=Math.floor(amt*d.ratio);save();return send(res,200,{user:pub(u)});}
  if(p==='/api/diamond/mine')return send(res,200,{requests:u?(db.exchangeRequests||[]).filter(r=>r.userId===u.id).slice(-20).reverse():[]});
  if(p==='/api/diamond/request'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   const targets=(db.settings.diamond&&db.settings.diamond.targets)||[];
   const t=targets[parseInt(b.targetIndex,10)];if(!t)return send(res,400,{error:'Choose a target'});
   const need=parseInt(t.diamonds,10)||0;
   if((db.exchangeRequests||[]).some(r=>r.userId===u.id&&r.status==='pending'))
    return send(res,409,{error:'Your previous exchange request is pending — Owner will decide first'});
   if((u.diamonds||0)<need)return send(res,402,{error:'Target complete nahi — '+need.toLocaleString()+' diamonds chahiye, aapke paas '+(u.diamonds||0).toLocaleString()+' hain'});
   const method=['easypaisa','jazzcash','upaisa'].includes(b.method)?b.method:'easypaisa';
   const title=clean(b.accountTitle,60),number=clean(b.accountNumber,40);
   if(!title||!number)return send(res,400,{error:'Account title aur number likhein — paisay wahi bheje jayenge'});
   u.diamonds-=need; // hold diamonds so they cannot be spent twice while pending
   const r={id:id(),userId:u.id,name:u.name,displayId:u.displayId,diamonds:need,amount:parseInt(t.amount,10)||0,
    method,accountTitle:title,accountNumber:number,status:'pending',at:now()};
   db.exchangeRequests=db.exchangeRequests||[];db.exchangeRequests.push(r);save();
   return send(res,200,{request:r,user:pub(u)});}
  // mall
  if(p==='/api/mall/buy'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   let item=MALL.find(x=>x.id===b.itemId);if(!item)return send(res,400,{error:'Unknown item'});if(db.settings.mallPrices&&db.settings.mallPrices[item.id]!=null)item={...item,price:db.settings.mallPrices[item.id]};
   u.inventory=u.inventory||[];
   if(!u.inventory.includes(item.id)){if(!freeAll(u)&&u.coins<item.price)return send(res,402,{error:'Not enough coins'});
    if(!freeAll(u))u.coins-=item.price;u.inventory.push(item.id);}
   u.equipped=u.equipped||{};u.equipped[item.cat]=item.id;if(item.cat==='Frame')delete u.equipped.frameOff;save();return send(res,200,{user:pub(u),item});}
  // games
  const gm=/^\/api\/games\/(greedy|redcar|supercar|football)(\/bet|\/scoreboard)?$/.exec(p);
  if(gm){const g=gm[1];
   if(gm[2]==='/scoreboard')return send(res,200,{game:g,name:GAMES[g].name,scoreboard:scoreboardFor(g)});
   if(!gm[2])return send(res,200,roundView(g,u));
   if(!u)return send(res,401,{error:'Login required'});if(u.blocked)return send(res,403,{error:'Blocked by Owner'});const b=await readBody(req);
   if(db.settings.games&&db.settings.games[g]===false)return send(res,403,{error:'Game disabled by Owner'});
   let r=rounds[g]||newRound(g);const ctl=r.control||gameControl(g);
   if(!gameOpen(ctl))return send(res,403,{error:'Game band hai — Owner time: '+ctl.startTime+' se '+ctl.endTime+' (Pakistan)'});
   if(r.result||now()>=r.endsAt-ctl.lockSeconds*1000)return send(res,409,{error:'Bet lock ho gayi — next round ka wait karein'});
   const opt=GAMES[g].options.find(o=>o[0]===b.choice);if(!opt)return send(res,400,{error:'Choose an option'});
   const amount=Number(b.amount);const mn=(db.settings.games||{}).minBet||10;let mx=(db.settings.games||{}).maxBet||1000000;
   /* v370 Koni correction: Lucky Fruits mein SIRF BAR par 60,000 ki rok
      hai. Baaki sab pads par jitni bet lagaye allow hai — na final/total
      limit, na global maxBet rok (wallet coins ki rok waisi hi hai). */
   const _barMax=g==='greedy'?Math.min(60000,ctl.barMaxBet||60000):0;
   if(g==='greedy'&&b.choice!=='bar')mx=Number.MAX_SAFE_INTEGER;
   if(!Number.isSafeInteger(amount)||amount<mn||amount>mx)return send(res,400,{error:'Bet '+mn+'–'+mx+' coins'});
   const cid=clean(b.cid,80);if(cid&&r.bets.some(x=>x.userId===u.id&&x.cid===cid))return send(res,200,{ok:true,duplicate:true,user:pub(u),round:roundView(g,u)});
   if(g==='greedy'&&b.choice==='bar'){const _mineBar=r.bets.filter(x=>x.userId===u.id&&x.choice==='bar').reduce((a,x)=>a+(+x.amount||0),0);
    if(_mineBar+amount>_barMax)return send(res,400,{error:'BAR par bet zyada se zyada '+_barMax.toLocaleString()+' coins hai — aapki BAR bet pehle hi '+_mineBar.toLocaleString()+' hai. Baaki sab pads par jitni chaaho bet allow hai'});}
   if(!freeAll(u)&&u.coins<amount)return send(res,402,{error:'Not enough coins'});
   if(!freeAll(u))u.coins-=amount;
   levels(u);r.bets.push({id:id(),cid:cid||null,userId:u.id,name:u.name,displayId:u.displayId,picture:dpUrl(u),role:u.role,level:u.level||0,vip:u.vip||0,svip:u.svip||0,equipped:u.equipped||{},customDp:!!u.customDp,choice:b.choice,amount,balance:u.role==='owner'?'∞':u.coins,at:now()});syncRounds();saveNow();
   return send(res,200,{ok:true,user:pub(u),round:roundView(g,u)});}
  if(p==='/api/minigame'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   const amount=Math.min(100000,Math.max(10,Math.floor(Number(b.amount)||100)));
   if(!freeAll(u)&&u.coins<amount)return send(res,402,{error:'Not enough coins'});
   if(!freeAll(u))u.coins-=amount;
   const roll=crypto.randomInt(100);const mult=roll>=95?10:roll>=80?3:roll>=55?2:0;const pay=amount*mult;
   if(pay&&!freeAll(u))u.coins+=pay;u.xp=(u.xp||0)+amount;save();
   return send(res,200,{game:clean(b.game,40),roll,mult,pay,user:pub(u)});}
  if(p==='/api/tasks/claim'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});
   const today=new Date().toISOString().slice(0,10);
   if(u.lastDaily===today)return send(res,409,{error:'Daily bonus already claimed'});
   u.lastDaily=today;levels(u);const bonus=VIP_DAILY[u.vip||0]||100;
   if(u.role!=='owner')u.coins+=bonus;save();return send(res,200,{bonus,user:pub(u)});}
  if(p==='/api/celebrity'&&req.method==='POST'){if(!u||u.guest)return send(res,403,{error:'Email account required'});
   const c={id:id(),userId:u.id,name:u.name,displayId:u.displayId,price:2000,at:now()};
   db.celebrity=db.celebrity.filter(x=>x.userId!==u.id);db.celebrity.push(c);save();return send(res,200,{celebrity:c});}

  /* ===== CP process: propose / accept / reject / cancel / break ===== */
  if(p==='/api/cp/mine'&&req.method==='GET'){if(!u)return send(res,401,{error:'Login required'});
   repairCpVisibility();return send(res,200,cpStateFor(u));}
  if(p==='/api/cp/propose'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});
   const b=await readBody(req);
   const t=db.users.find(x=>x.id===b.userId||x.displayId===String(b.displayId||''));
   if(!t)return send(res,404,{error:'Member not found'});
   if(t.id===u.id)return send(res,400,{error:'Apne aap ko CP proposal nahi bhej sakte'});
   if(u.blocked||t.blocked)return send(res,403,{error:'Blocked by Owner'});
   if(cpBondOf(u.id))return send(res,409,{error:'Aapka CP pehle se hai — pehle woh break karein'});
   if(cpBondOf(t.id))return send(res,409,{error:t.name+' ka CP pehle se hai'});
   const dup=(db.cpRequests||[]).find(r=>r.fromId===u.id&&r.toId===t.id&&r.status==='pending');
   if(dup){/* Dobara bhejna = nudge: partner ko PM phir se unread show hoga */
    if(dup.nudgedAt&&now()-dup.nudgedAt<60000)return send(res,429,{error:'Proposal pehle se bheja hai — partner ke PM mein hai, thodi der wait karein',request:cpRequestView(dup)});
    dup.nudgedAt=now();
    pushCpPm(u.id,t.id,dup,'proposal','💞 CP Proposal — '+u.name+' aapko CP partner banana chahta hai');
    saveNow();return send(res,200,{request:cpRequestView(dup),resent:true,cpState:cpStateFor(u)});}
   const rev=(db.cpRequests||[]).find(r=>r.fromId===t.id&&r.toId===u.id&&r.status==='pending');
   if(rev)return send(res,409,{error:t.name+' ne aapko pehle hi CP proposal bheja hai — Chat (PM) mein Accept karein',request:cpRequestView(rev)});
   const r={id:id(),fromId:u.id,toId:t.id,status:'pending',at:now()};
   db.cpRequests=db.cpRequests||[];db.cpRequests.push(r);
   pushCpPm(u.id,t.id,r,'proposal','💞 CP Proposal — '+u.name+' aapko CP partner banana chahta hai');
   saveNow();
   return send(res,200,{request:cpRequestView(r),cpState:cpStateFor(u)});}
  if(p==='/api/cp/resend'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});
   const b=await readBody(req);
   let r=(db.cpRequests||[]).find(x=>x.id===b.id&&x.fromId===u.id&&x.status==='pending');
   if(!r){const t=db.users.find(x=>x.id===b.userId||x.displayId===String(b.displayId||''));
    if(t)r=(db.cpRequests||[]).find(x=>x.fromId===u.id&&x.toId===t.id&&x.status==='pending');
    if(!r&&t){/* purana proposal cancel/reject ho gaya tha — naya bhej do */
     if(cpBondOf(u.id)||cpBondOf(t.id))return send(res,409,{error:'CP pehle se hai'});
     r={id:id(),fromId:u.id,toId:t.id,status:'pending',at:now()};
     db.cpRequests=db.cpRequests||[];db.cpRequests.push(r);
     pushCpPm(u.id,t.id,r,'proposal','💞 CP Proposal — '+u.name+' aapko CP partner banana chahta hai');
     saveNow();return send(res,200,{request:cpRequestView(r),resent:true,cpState:cpStateFor(u)});}}
   if(!r)return send(res,404,{error:'Pending proposal nahi mila'});
   if(r.nudgedAt&&now()-r.nudgedAt<60000)return send(res,429,{error:'Abhi abhi bheja hai — thodi der wait karein',request:cpRequestView(r)});
   r.nudgedAt=now();
   pushCpPm(u.id,r.toId,r,'proposal','💞 CP Proposal — '+u.name+' aapko CP partner banana chahta hai');
   saveNow();return send(res,200,{request:cpRequestView(r),resent:true,cpState:cpStateFor(u)});}
  if(p==='/api/cp/respond'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});
   const b=await readBody(req);
   const r=(db.cpRequests||[]).find(x=>x.id===b.id);
   if(!r||r.status!=='pending')return send(res,404,{error:'Proposal nahi mila ya khatam ho gaya'});
   if(r.toId!==u.id)return send(res,403,{error:'Sirf jisko proposal mila hai wohi jawab de sakta hai'});
   const from=db.users.find(x=>x.id===r.fromId);
   if(!b.accept){r.status='rejected';r.respondedAt=now();
    pushCpPm(u.id,r.fromId,r,'rejected','💔 CP Proposal reject ho gaya — '+u.name+' ne mana kar diya');
    saveNow();
    return send(res,200,{ok:true,rejected:true,cpState:cpStateFor(u)});}
   if(cpBondOf(u.id))return send(res,409,{error:'Aapka CP pehle se hai'});
   if(cpBondOf(r.fromId))return send(res,409,{error:(from?from.name:'Member')+' ka CP pehle se ban gaya hai'});
   r.status='accepted';r.respondedAt=now();
   const bond={id:id(),aId:r.fromId,bId:u.id,points:0,at:now()};
   db.cpBonds=db.cpBonds||[];db.cpBonds.push(bond);
   /* baaki pending proposals dono ke khatam — ek CP rule */
   for(const x of db.cpRequests)if(x.status==='pending'&&(x.fromId===u.id||x.toId===u.id||x.fromId===r.fromId||x.toId===r.fromId))x.status='cancelled';
   pushCpPm(u.id,r.fromId,r,'accepted','💞 CP Accepted! '+((from&&from.name)||'Member')+' aur '+u.name+' ab CP partners hain — CP Lv1 💞');
   saveNow();
   broadcastCpRooms([u.id,r.fromId],'💞 '+((from&&from.name)||'Member')+' aur '+u.name+' ab CP partners hain! CP Lv1 💞');
   return send(res,200,{ok:true,cp:cpViewFor(u.id),cpState:cpStateFor(u),user:pub(u)});}
  if(p==='/api/cp/cancel'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});
   const b=await readBody(req);
   const r=(db.cpRequests||[]).find(x=>x.id===b.id&&x.status==='pending');
   if(!r)return send(res,404,{error:'Proposal nahi mila'});
   if(r.fromId!==u.id)return send(res,403,{error:'Sirf bhejne wala proposal cancel kar sakta hai'});
   r.status='cancelled';
   pushCpPm(u.id,r.toId,r,'cancelled','💞 CP Proposal cancel ho gaya — '+u.name+' ne wapas le liya');
   saveNow();return send(res,200,{ok:true,cpState:cpStateFor(u)});}
  if(p==='/api/cp/break'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});
   const bond=cpBondOf(u.id);if(!bond)return send(res,404,{error:'Aapka koi CP nahi hai'});
   const pid=cpPartnerId(bond,u.id),partner=db.users.find(x=>x.id===pid);
   db.cpBonds=db.cpBonds.filter(x=>x.id!==bond.id);
   /* Direct seed wala CP break ho to restart par zabardasti wapas na aaye */
   if(partner&&DIRECT_CP_SEEDS.some(sd=>cpPairKey(sd.a,sd.b)===cpPairKey(u.displayId,partner.displayId))){
    db.cpDirectRevoked=db.cpDirectRevoked||[];
    const k=cpPairKey(u.displayId,partner.displayId);
    if(!db.cpDirectRevoked.includes(k))db.cpDirectRevoked.push(k);}
   if(partner)pushCpPm(u.id,pid,null,'cancelled','💔 CP break ho gaya — '+u.name+' ne CP khatam kar diya');
   saveNow();
   broadcastCpRooms([u.id,pid],null);
   return send(res,200,{ok:true,cpState:cpStateFor(u),user:pub(u),
    message:'CP break ho gaya'+(partner?' — '+partner.name+' ke saath':'' )});}
  if(p==='/api/relationship'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   const t=db.users.find(x=>x.id===b.userId||x.displayId===String(b.displayId||''));
   if(!t)return send(res,404,{error:'Member not found'});
   const r={id:id(),fromId:u.id,fromName:u.name,toId:t.id,toName:t.name,kind:clean(b.kind,40)||'CP Rings',status:'pending',points:0,at:now()};
   db.relationships.push(r);save();return send(res,200,{relationship:r});}
  if(p==='/api/relationship/mine')return send(res,200,{relationships:u?(db.relationships||[]).filter(r=>r.fromId===u.id||r.toId===u.id):[]});
  if(p==='/api/tribe'&&req.method==='GET'){const viewer=currentUser(req);
   return send(res,200,{tribes:(db.tribes||[]).map(t=>tribeView(t,viewer)),
    designs:tribeDesignsView(),mine:viewer?tribeBadgeOf(viewer):null});}
  if(p==='/api/tribe'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req);
   db.tribes=db.tribes||[];
   const buyDesign=(tr,key)=>{ /* design purchase: coins sirf ek dafa, phir hamesha owned */
    const d=TRIBE_DESIGNS.find(x=>x.key===key);
    if(!d)return{error:'Design nahi mila',code:404};
    if(d.exclusive==='owner'&&u.role!=='owner')return{error:'Sahil Royal sirf Owner ki khususi Tribe colour hai',code:403};
    if(u.role==='owner'&&key!=='sahil-royal')return{error:'Owner ki Tribe par sirf khususi Sahil Royal colour lagega',code:403};
    tr.ownedDesigns=tr.ownedDesigns||[];
    const price=tribeDesignPrice(key);let charged=0;
    if(!tr.ownedDesigns.includes(key)&&price>0&&!freeAll(u)){
     if((u.coins||0)<price)return{error:'Coins kam hain — '+d.name+' design ke liye '+price.toLocaleString()+' coins chahiye, Wallet se recharge karein',code:402};
     u.coins-=price;charged=price;}
    if(!tr.ownedDesigns.includes(key))tr.ownedDesigns.push(key);
    tr.design=key;return{price:charged};};
   if(b.action==='join'){const tr=db.tribes.find(x=>x.id===b.id);if(!tr)return send(res,404,{error:'No tribe'});
    tr.members=tr.members||[];const wasMember=tr.members.includes(u.id);if(!wasMember){tr.members.push(u.id);tribeAddXp(tr,20);}
    u.tribeId=tr.id;saveNow();broadcastTribeRooms(tr);
    return send(res,200,{tribe:tribeView(tr,u),user:pub(u)});}
   if(b.action==='checkin'){const tr=db.tribes.find(x=>x.id===b.id);
    if(!tr||!(tr.members||[]).includes(u.id))return send(res,404,{error:'Pehle Tribe join karein'});
    const day=new Date(now()+5*3600e3).toISOString().slice(0,10); /* Pakistan din */
    tr.checkins=tr.checkins||{};
    if(tr.checkins[u.id]===day)return send(res,200,{tribe:tribeView(tr,u),user:pub(u),already:true,xpAdded:0});
    tr.checkins[u.id]=day;const xpAdded=tr.ownerId===u.id?10:5;tribeAddXp(tr,xpAdded);
    saveNow();broadcastTribeRooms(tr);
    return send(res,200,{tribe:tribeView(tr,u),user:pub(u),already:false,xpAdded});}
   if(b.action==='claim'){const tr=db.tribes.find(x=>x.id===b.id);
    if(!tr||!(tr.members||[]).includes(u.id))return send(res,404,{error:'Pehle Tribe join karein'});
    const lv=parseInt(b.level,10),r=TRIBE_REWARDS.find(x=>x.level===lv);
    if(!r)return send(res,400,{error:'Reward level sahi chunein'});
    if(tribeLevel(tr)<lv)return send(res,403,{error:'Tribe abhi Lv'+tribeLevel(tr)+' hai — Lv'+lv+' par ye reward khulega'});
    u.tribeRewardsClaimed=u.tribeRewardsClaimed||[];
    const claimKey=tr.id+':'+lv;
    if(u.tribeRewardsClaimed.includes(claimKey))return send(res,409,{error:'Ye level reward pehle claim ho chuka hai'});
    u.tribeRewardsClaimed.push(claimKey);
    u.tribeGiftCredits=u.tribeGiftCredits||{};
    u.tribeGiftCredits[r.giftId]=(Math.floor(Number(u.tribeGiftCredits[r.giftId])||0)+r.giftQty);
    u.inventory=u.inventory||[];if(!u.inventory.includes(r.entryId))u.inventory.push(r.entryId);
    u.equipped=u.equipped||{};u.equipped.Car=r.entryId;
    saveNow();broadcastTribeRooms(tr);
    return send(res,200,{tribe:tribeView(tr,u),user:pub(u),reward:tribeRewardView(r,u,tr)});}
   if(b.action==='leave'){const tr=db.tribes.find(x=>x.id===b.id);if(!tr)return send(res,404,{error:'No tribe'});
    if(tr.ownerId===u.id)return send(res,403,{error:'Agency Owner apni Tribe nahi chhod sakta'});
    tr.members=(tr.members||[]).filter(x=>x!==u.id);
    if(u.tribeId===tr.id)u.tribeId='';saveNow();broadcastTribeRooms(tr);
    return send(res,200,{tribe:tribeView(tr,u),user:pub(u)});}
   if(b.action==='equip'){const tr=db.tribes.find(x=>x.id===b.id);
    if(!tr||!(tr.members||[]).includes(u.id))return send(res,404,{error:'Pehle Tribe join karein'});
    u.tribeId=tr.id;saveNow();broadcastTribeRooms(tr);
    return send(res,200,{tribe:tribeView(tr,u),user:pub(u)});}
   if(b.action==='design'){const tr=db.tribes.find(x=>x.id===b.id);
    if(!tr)return send(res,404,{error:'No tribe'});
    if(tr.ownerId!==u.id)return send(res,403,{error:'Sirf Tribe / agency Owner design purchase karke laga sakta hai'});
    const r=buyDesign(tr,String(b.design||''));
    if(r.error)return send(res,r.code||400,{error:r.error});
    u.tribeId=tr.id;saveNow();broadcastTribeRooms(tr);
    db.audit=db.audit||[];db.audit.unshift({action:'tribe-design '+tr.design+' tribe '+tr.name+' ID '+u.displayId+' '+(freeAll(u)?'FREE':r.price+' coins'),at:now(),kind:'tribe',to:u.displayId});
    return send(res,200,{tribe:tribeView(tr,u),user:pub(u),price:r.price});}
   /* create: design saath purchase ho to pehle coins check, phir Tribe banti hai */
   const wantDesign=u.role==='owner'?'sahil-royal':String(b.design||'');
   if(wantDesign){const d=TRIBE_DESIGNS.find(x=>x.key===wantDesign);
    if(!d||(d.exclusive&&u.role!=='owner'))return send(res,400,{error:'Sahi shining design chunein'});
    const price=tribeDesignPrice(wantDesign);
    if(price>0&&!freeAll(u)&&(u.coins||0)<price)
     return send(res,402,{error:'Coins kam hain — '+d.name+' design ke liye '+price.toLocaleString()+' coins chahiye, Wallet se recharge karein'});}
   const tr={id:id(),name:clean(b.name,60)||u.name+' Tribe',ownerId:u.id,ownerName:u.name,members:[u.id],design:'',ownedDesigns:[],xp:0,checkins:{},at:now()};
   let paid=0;
   if(wantDesign){const r=buyDesign(tr,wantDesign);if(r.error)return send(res,r.code||400,{error:r.error});paid=r.price;}
   db.tribes.push(tr);u.tribeId=tr.id;saveNow();broadcastTribeRooms(tr);
   return send(res,200,{tribe:tribeView(tr,u),user:pub(u),price:paid});}
  if(p==='/api/report'&&req.method==='POST'){if(!u)return send(res,401,{error:'Login required'});const b=await readBody(req,14e6);
   if(b.__tooBig)return send(res,413,{error:'Proof too big — photos compress karo, video 30 second / chhoti rakho'});
   /* v102 Report ID with proof: 3 photos + 30s video + voice + reason.
      No auto-ban — Owner proof dekh kar Accept (strike ban) / Reject fake. */
   const target=b.targetId?db.users.find(x=>x.id===b.targetId||x.displayId===String(b.targetId)):null;
   if(b.targetId&&!target)return send(res,404,{error:'Reported member not found'});
   if(target&&target.id===u.id)return send(res,400,{error:'Apni ID report nahi kar sakte'});
   if(isOwnerTarget(target))return send(res,403,punishOwnerReportAttempt(u,'profile'));
   const photos=Array.isArray(b.photos)?b.photos.slice(0,3):[];
   for(const ph of photos)if(typeof ph!=='string'||!/^data:image\/(jpeg|png|webp);base64,/.test(ph)||ph.length>900000)
    return send(res,400,{error:'Photo proof invalid ya boht bada hai (max 3 photos)'});
   let video=null;
   if(b.video&&b.video.data){const d=String(b.video.data),dur=Number(b.video.duration)||0;
    if(!/^data:video\/(mp4|webm|quicktime);base64,/.test(d))return send(res,400,{error:'Video proof invalid hai'});
    if(dur>31)return send(res,400,{error:'Video sirf 30 second tak — chhoti clip bhejein'});
    if(d.length>8500000)return send(res,413,{error:'Video boht bada hai — 30 second ki chhoti/compressed clip bhejein'});
    video={data:d,duration:Math.round(dur*10)/10};}
   let voice=null;
   if(b.voice&&b.voice.data){const d=String(b.voice.data),dur=Number(b.voice.duration)||0;
    if(!/^data:audio\//.test(d)||d.length>1600000||dur>65)return send(res,400,{error:'Voice proof invalid/bada hai (max 60 second)'});
    voice={data:d,duration:Math.round(dur*10)/10};}
   const text=clean(b.text,1000);
   if(target&&!text&&!photos.length&&!video&&!voice)return send(res,400,{error:'Reason likhein ya proof (photo/video/voice) lagayein'});
   const rep={id:id(),userId:u.id,name:u.name,displayId:u.displayId,text,
    reason:clean(b.reason,60)||(target?'abuse':'issue'),status:'open',at:now(),
    kind:target?'user-report':'issue',targetId:target?target.id:null,
    targetName:target?target.name:'',targetDisplayId:target?target.displayId:'',
    roomId:clean(b.roomId,40),photos,video,voice};
   db.reports.push(rep);db.audit=db.audit||[];
   db.audit.unshift({action:'report-proof '+(target?'ID '+target.displayId+' '+target.name:'issue')+' by ID '+u.displayId+' photos '+photos.length+(video?' video '+video.duration+'s':'')+(voice?' voice':''),at:now(),kind:'report',to:target?target.displayId:''});
   saveNow();return send(res,200,{ok:true,reportId:rep.id,message:'Report proof ke saath Anti-Cheat (Owner) ko gaya — check karke faisla hoga'});}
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
   if(p==='/api/owner/data'){const gameStats={};for(const k of GAME_KEYS){const hs=db.gameHistory.filter(h=>h.game===k);
     const totalBet=hs.reduce((a,h)=>a+(h.totalBet||0),0),totalPay=hs.reduce((a,h)=>a+(h.totalPay||0),0);
     gameStats[k]={rounds:hs.length,totalBet,totalPay,ownerSaved:totalBet-totalPay,actualWinPercent:totalBet?Math.round(totalPay/totalBet*1000)/10:0,liveWinPercent:(rounds[k]&&rounds[k].control)?rounds[k].control.winPercent:db.settings.games.controls[k].winPercent,nextWinPercent:db.settings.games.controls[k].winPercent,liveRoundNo:(rounds[k]&&rounds[k].roundNo)||null,antiCheatOn:true};}
    const rechargeView=r=>{const bu=db.users.find(x=>x.id===r.userId);return{...r,displayId:r.displayId||(bu?bu.displayId:''),name:r.name||(bu?bu.name:'')};};
    const allRecharges=[...db.recharges].reverse().map(rechargeView);
    const sortedRecharges=[...allRecharges.filter(r=>r.status==='pending'),...allRecharges.filter(r=>r.status!=='pending')].slice(0,100);
    return send(res,200,{settings:maskedSettings(),gameStats,recharges:sortedRecharges,pendingRecharges:db.recharges.filter(r=>r.status==='pending').length,
    reports:db.reports.slice(-50).reverse().map(r=>{const tg=r.targetId?db.users.find(x=>x.id===r.targetId):null;return{...r,targetReportStrikes:tg?(tg.reportStrikes||0):0};}),users:db.users.map(pub),rooms:db.rooms.map(r=>roomCardView(r,null)),
    gameHistory:db.gameHistory.slice(0,30),moderation:db.users.filter(x=>x.roomBanPermanent||(x.roomMuteUntil||0)>now()||(x.modStrikes||0)>0||(x.reportStrikes||0)>0).map(x=>({id:x.id,displayId:x.displayId,name:x.name,roomMuteUntil:x.roomMuteUntil||0,roomBanPermanent:!!x.roomBanPermanent,modStrikes:x.modStrikes||0,reportStrikes:x.reportStrikes||0})),devices:(db.devices||[]).map(deviceView).sort((a,b)=>(b.banned-a.banned)||(b.lastAt-a.lastAt)),audit:(db.audit||[]).slice(0,30),celebrity:db.celebrity||[],exchangeRequests:(db.exchangeRequests||[]).slice(-50).reverse()});}
   const b=req.method==='POST'?await readBody(req):{};
   if(p==='/api/owner/settings'){const inc=b.settings||{};const prevSecrets={...(db.settings.loginSecrets||{})},prevKeys={...(db.settings.loginKeys||{})};
    db.settings=Object.assign(db.settings,inc);delete db.settings.loginConfigured; /* v342: ye sirf display status hai, save nahi hota */
    /* Secrets: khaali ya 'saved' placeholder aaye to purana secret hi rahega;
       naya likha ho tabhi badlega. Catalog mein secrets kabhi nahi jaate. */
    const incSecrets=inc.loginSecrets||{};db.settings.loginSecrets={google:prevSecrets.google||'',x:prevSecrets.x||'',facebook:prevSecrets.facebook||'',agora:prevSecrets.agora||''};
    for(const k of['google','x','facebook','agora']){const v=String(incSecrets[k]||'').trim();if(v&&v!=='saved')db.settings.loginSecrets[k]=v;}
    db.settings.loginKeys=Object.assign({},prevKeys,inc.loginKeys||{});
    if(!db.settings.loginKeys.x)db.settings.loginKeys.x=prevKeys.x||'VlQyYlZSVlIybkhwUjVkbnRtQWg6MTpjaQ';
    if(!db.settings.loginKeys.google)db.settings.loginKeys.google=prevKeys.google||'';
    if(!/^[0-9a-fA-F]{32}$/.test(String(db.settings.agoraAppId||'')))db.settings.agoraAppId=AGORA_APP_ID_DEFAULT;
    db.settings.gamesWin50Version=418;db.settings.gamesPattern50Version=432;normalizeGameSettings(); /* v432 owner save ke baad pattern-50 migration dobara nahi */db.settings.coinPacksVersion=116; /* v418 owner save ke baad 50 migration dobara nahi */db.settings.videoGiftPriceVersion=148; /* owner edits ke baad packs/video-gift prices dobara migrate nahi honge */
    for(const k of GAME_KEYS){const r=rounds[k];if(r&&!r.result&&!r.bets.length)newRound(k);}
    db.audit.unshift({action:'settings games '+GAME_KEYS.map(k=>k+' win '+db.settings.games.controls[k].winPercent+'% round '+db.settings.games.controls[k].roundSeconds+'s').join(', '),at:now()});saveNow();
    return send(res,200,{settings:maskedSettings()});}
   if(p==='/api/owner/recharge/decide'){const r=db.recharges.find(x=>x.id===b.id);
    if(!r)return send(res,404,{error:'Recharge request nahi mili'});
    if(r.status!=='pending')return send(res,409,{error:'Ye request pehle hi '+r.status+' hai'});
    const t=db.users.find(x=>x.id===r.userId);if(b.approve&&!t)return send(res,404,{error:'Buyer account nahi mila'});
    r.status=b.approve?'approved':'rejected';r.decidedAt=now();r.displayId=r.displayId||(t?t.displayId:'');
    if(b.approve){t.coins=(t.coins||0)+r.coins;t.points=(t.points||0)+r.coins;levels(t);}
    db.audit=db.audit||[];db.audit.unshift({action:'recharge-'+r.status+' ID '+(r.displayId||'')+' Rs '+r.price+' coins '+r.coins+' txn '+r.txn,at:now(),kind:'recharge',to:r.displayId||''});
    saveNow();return send(res,200,{ok:true,recharge:r,buyerCoins:t?t.coins:null});}
   if(p==='/api/owner/exchange/decide'){const r=(db.exchangeRequests||[]).find(x=>x.id===b.id);
    if(!r||r.status!=='pending')return send(res,404,{error:'Not pending'});
    r.status=b.approve?'approved':'rejected';r.decidedAt=now();
    if(!b.approve){const t=db.users.find(x=>x.id===r.userId);if(t)t.diamonds=(t.diamonds||0)+r.diamonds;}
    db.audit.unshift({action:'diamond-exchange-'+r.status+' '+r.displayId+' '+r.diamonds,at:now()});save();
    return send(res,200,{request:r});}
   if(p==='/api/owner/user'){const t=db.users.find(x=>x.id===b.userId);if(!t)return send(res,404,{error:'No user'});
    if(b.action==='block')t.blocked=true;if(b.action==='unblock')t.blocked=false;
    if(b.action==='coins')t.coins+=parseInt(b.amount,10)||0;
    if(b.action==='delete'&&t.role!=='owner')db.users=db.users.filter(x=>x.id!==t.id);
    save();return send(res,200,{ok:true});}
   if(p==='/api/owner/vip-grant'){const t=db.users.find(x=>x.id===b.userId||x.displayId===String(b.displayId||''));
    if(!t)return send(res,404,{error:'Member not found — ID check karein'});
    if(t.role==='owner')return send(res,400,{error:'Owner ke paas pehle se VIP7 + SVIP8 hai'});
    db.audit=db.audit||[];
    if(b.action==='remove'){delete t.vipGrant;delete t.svipGrant;
     if(FREE_VIP_GRANTS.some(fg=>fg.displayId===t.displayId))t.freeGrantRevoked=true;
     if(t.equipped)delete t.equipped['VIP Frame'];
     db.audit.unshift({action:'vip-grant remove ID '+t.displayId+' ('+t.name+')',at:now(),kind:'vip-grant-remove',to:t.displayId});}
    else{const vip=Math.max(0,Math.min(7,parseInt(b.vip,10)||0)),svip=Math.max(0,Math.min(8,parseInt(b.svip,10)||0));
     if(!vip&&!svip)return send(res,400,{error:'VIP ya SVIP level chunein'});
     const permanent=b.permanent!==false,days=Math.max(1,Math.min(3650,parseInt(b.days,10)||30));
     /* Owner ka naya grant purane se kam ho to bhi wahi lagega (Owner ki marzi) */
     delete t.vipGrant;delete t.svipGrant;delete t.freeGrantRevoked;
     applyVipGrant(t,{vip,svip,permanent,days,by:u.displayId,source:'owner-panel'});
     db.audit.unshift({action:'vip-grant free ID '+t.displayId+' ('+t.name+') VIP'+vip+' SVIP'+svip+' '+(permanent?'permanent':days+' days'),at:now(),kind:'vip-grant',to:t.displayId,vip,svip,permanent});}
    levels(t);saveNow();
    for(const r of db.rooms||[])if((r.members||[]).some(m=>m.userId===t.id)){try{broadcast(r.id,'room',roomView(r));}catch(_){}}
    return send(res,200,{ok:true,target:pub(t)});}
   if(p==='/api/owner/cp-direct'){const a=db.users.find(x=>x.id===b.aUserId||x.displayId===String(b.aDisplayId||''));
    const t=db.users.find(x=>x.id===b.bUserId||x.displayId===String(b.bDisplayId||''));
    if(!a||!t)return send(res,404,{error:'Member not found — dono ID check karein'});
    db.audit=db.audit||[];
    if(b.action==='remove'){const bond=cpBondOf(a.id);
     if(!bond||cpPartnerId(bond,a.id)!==t.id)return send(res,404,{error:'In dono ka CP nahi hai'});
     db.cpBonds=db.cpBonds.filter(x=>x.id!==bond.id);
     db.cpDirectRevoked=db.cpDirectRevoked||[];const k=cpPairKey(a.displayId,t.displayId);
     if(!db.cpDirectRevoked.includes(k))db.cpDirectRevoked.push(k);
     pushCpPm(u.id,t.id,null,'cancelled','💔 CP Owner ne khatam kar diya');
     db.audit.unshift({action:'cp-direct remove '+a.displayId+' x '+t.displayId,at:now(),kind:'cp-direct-remove'});
     saveNow();broadcastCpRooms([a.id,t.id],null);
     return send(res,200,{ok:true,removed:true});}
    const level=Math.max(1,Math.min(10,parseInt(b.level,10)||10));
    db.cpDirectRevoked=(db.cpDirectRevoked||[]).filter(k=>k!==cpPairKey(a.displayId,t.displayId));
    const out=setDirectCp(a,t,level,'owner-panel');
    if(!out.ok)return send(res,409,{error:out.error||'CP nahi lag saka',conflict:!!out.conflict});
    db.audit.unshift({action:'cp-direct set '+a.displayId+' x '+t.displayId+' Lv'+out.level,at:now(),kind:'cp-direct'});
    saveNow();
    return send(res,200,{ok:true,level:out.level,created:!!out.created,cp:cpViewFor(a.id)});}
   if(p==='/api/owner/moderation'){const t=db.users.find(x=>x.id===b.userId||x.displayId===String(b.displayId||''));
    if(!t)return send(res,404,{error:'Member not found'});
    if(b.action==='unban'){t.roomMuteUntil=0;t.roomBanPermanent=false;db.audit.unshift({action:'moderation-unban ID '+t.displayId+' by Owner',at:now(),kind:'moderation-unban',to:t.displayId});}
    else if(b.action==='ban'){if(deviceExempt(t))return send(res,400,{error:'Owner/Muskan exempt hain'});
     const mins=punishModeration(t,null,{reason:'owner-review',hit:'report'},'');db.audit.unshift({action:'moderation-ban ID '+t.displayId+' owner-review '+mins+'min',at:now(),kind:'moderation',to:t.displayId});}
    else if(b.action==='reset-strikes'){t.modStrikes=0;t.reportStrikes=0;t.roomMuteUntil=0;t.roomBanPermanent=false;}
    saveNow();return send(res,200,{ok:true,target:pub(t)});}
   if(p==='/api/owner/device'){ /* v101 unban by device key or account ID */
    let targets=[];
    if(b.deviceKey)targets=(db.devices||[]).filter(d=>d.key===b.deviceKey||d.key.startsWith(String(b.deviceKey)));
    else if(b.displayId||b.userId){const t=db.users.find(x=>x.id===b.userId||x.displayId===String(b.displayId||''));
     if(!t)return send(res,404,{error:'Member not found — ID check karein'});
     targets=(db.devices||[]).filter(d=>d.userId===t.id||(d.userIds||[]).includes(t.id));}
    if(!targets.length)return send(res,404,{error:'Device not found'});
    for(const d of targets){auditDevice('device-unban '+(d.displayId||'')+' '+(d.name||'')+' device '+d.key.slice(0,8),{device:d.key.slice(0,8)});}
    db.devices=(db.devices||[]).filter(d=>!targets.includes(d));saveNow();
    return send(res,200,{ok:true,unbanned:targets.length});}
   if(p==='/api/owner/room/delete'){db.rooms=db.rooms.filter(r=>r.id!==b.roomId);db.audit.unshift({action:'room delete '+b.roomId,at:now()});save();return send(res,200,{ok:true});}
   if(p==='/api/owner/room/feature'){db.settings.featuredRoom=b.roomId||'';db.audit.unshift({action:'feature room',at:now()});save();return send(res,200,{ok:true});}
   if(p==='/api/owner/celebrity'){const c=(db.celebrity||[]).find(x=>x.id===b.id);
    if(b.action==='delete')db.celebrity=db.celebrity.filter(x=>x.id!==b.id);
    else if(c&&b.price)c.price=parseInt(b.price,10)||2000;save();return send(res,200,{ok:true});}
   if(p==='/api/owner/report/decide'){/* v102 Accept=strike ban, Reject fake=no ban */
    const r=db.reports.find(x=>x.id===b.id);if(!r)return send(res,404,{error:'Report not found'});
    if(r.status!=='open')return send(res,409,{error:'Report pehle decide ho chuka hai: '+r.status});
    if(String(r.targetDisplayId||'')==='1111'){closeOwnerReports();return send(res,200,{ok:true,status:'rejected',autoOwnerProtection:true});}
    db.audit=db.audit||[];
    if(b.decision==='accept'){const t=r.targetId?db.users.find(x=>x.id===r.targetId):null;
     if(!t)return send(res,400,{error:'Is report mein target ID nahi — Resolve karein'});
     if(deviceExempt(t))return send(res,400,{error:'Owner/Muskan exempt hain — ban nahi lagega'});
     const out=punishReport(t,r);
     r.status='accepted';r.decidedAt=now();r.banMins=out.mins;r.action=out.action;r.reportStrikes=out.strikes;
     db.audit.unshift({action:'report-accepted ID '+t.displayId+' '+t.name+' '+out.action+' report-strike '+out.strikes,at:now(),kind:'report-accept',to:t.displayId});
     saveNow();return send(res,200,{ok:true,status:r.status,action:out.action,mins:out.mins,permanent:out.permanent,strikes:out.strikes});}
    if(b.decision==='reject'){const reporter=db.users.find(x=>x.id===r.userId);
     if(reporter)reporter.fakeReports=(reporter.fakeReports||0)+1;
     r.status='rejected-fake';r.decidedAt=now();
     db.audit.unshift({action:'report-rejected-fake '+(r.targetDisplayId?'ID '+r.targetDisplayId:'')+' reporter ID '+(r.displayId||'')+' fake-count '+(reporter?reporter.fakeReports:0),at:now(),kind:'report-reject',to:r.targetDisplayId||''});
     saveNow();return send(res,200,{ok:true,status:r.status,fakeReports:reporter?reporter.fakeReports:0});}
    return send(res,400,{error:'Decision accept ya reject ho'});}
   if(p==='/api/owner/report/resolve'){const r=db.reports.find(x=>x.id===b.id);if(r)r.status='resolved';save();
    return send(res,200,{ok:true});}}
  const file=p==='/'?'index.html':(p==='/download'||p==='/app')?'download.html':(p==='/privacy'||p==='/privacy/')?'privacy.html':p==='/apk'?'sahil-khan.apk':p.replace(/^\//,'');
  const full=path.join(PUBLIC_DIR,file);
  if(full.startsWith(PUBLIC_DIR)&&fs.existsSync(full)&&fs.statSync(full).isFile()){
   const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif','.svg':'image/svg+xml','.webp':'image/webp','.mp4':'video/mp4','.webm':'video/webm','.mp3':'audio/mpeg','.ico':'image/x-icon','.apk':'application/vnd.android.package-archive'};
   const ct=types[path.extname(full).toLowerCase()]||'application/octet-stream';
   const stat=fs.statSync(full);
   const _isTxt=(ct.startsWith('text')||ct.includes('javascript')||ct.includes('svg'))&&stat.size>1024;
   const _wantGz=_isTxt&&/gzip/.test(req.headers['accept-encoding']||'');
   const etag='"'+stat.size+'-'+Math.floor(stat.mtimeMs)+(_wantGz?'-gz':'-id')+'"'; /* v170 encoding ETag */
   /* v129 cache headers: ?v=BUILD wali app.js/style.css immutable (naya
      build = naya URL), assets 30 din, index/download hamesha revalidate
      (auto-update kabhi atke nahi), APK no-cache. */
   const versioned=(file==='app.js'||file==='style.css')&&url.searchParams.get('v')===String(BUILD_VERSION);
   const cache=versioned?'public, max-age=31536000, immutable'
    :file.startsWith('assets/')?'public, max-age=2592000, immutable'
    :'no-store'; /* v170: index kabhi cache nahi — purani/poisoned index black screen ki jad thi */
   const baseHeaders={'Content-Type':ct.startsWith('text')||ct.includes('javascript')?ct+'; charset=utf-8':ct,
    'Cache-Control':cache,'ETag':etag,'Last-Modified':stat.mtime.toUTCString(),
    'Vary':'Accept-Encoding','Accept-Ranges':'bytes'};
   if(file.endsWith('.apk'))baseHeaders['Content-Disposition']='attachment; filename="Talkiva.apk"';baseHeaders['X-Content-Type-Options']='nosniff';
   if(req.headers['if-none-match']===etag){res.writeHead(304,baseHeaders);return res.end();}
   const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'');
   /* v129: badi file (video/APK) RAM mein poori load nahi — disk se stream,
      Range par sirf wohi hissa. Static cache cap 48MB, sirf chhoti files. */
   if(range&&(range[1]||range[2])){
    const total=stat.size;let start=range[1]?parseInt(range[1],10):0;
    let end=range[2]?parseInt(range[2],10):total-1;
    if(!range[1]){start=Math.max(0,total-parseInt(range[2],10));end=total-1;}
    if(start>end||start>=total){res.writeHead(416,{'Content-Range':'bytes */'+total});return res.end();}
    end=Math.min(end,total-1);
    res.writeHead(206,{...baseHeaders,'Content-Range':'bytes '+start+'-'+end+'/'+total,'Content-Length':end-start+1});
    if(req.method==='HEAD')return res.end();
    return fs.createReadStream(full,{start,end}).pipe(res);}
   if(stat.size>1536*1024){ /* badi file: stream, gzip nahi, cache nahi */
    res.writeHead(200,{...baseHeaders,'Content-Length':stat.size});
    if(req.method==='HEAD')return res.end();
    return fs.createReadStream(full).pipe(res);}
   let body=staticCache.get(full);
   if(!body||body.mtime!==stat.mtimeMs||body.size!==stat.size){
    const raw=fs.readFileSync(full);
    const _txt=(ct.startsWith('text')||ct.includes('javascript')||ct.includes('svg'))&&raw.length>1024;
    const gz=_txt?zlib.gzipSync(raw,{level:6}):null;
    body={mtime:stat.mtimeMs,size:stat.size,raw,gz,br:null}; /* v170 brotli band, sirf gzip */
    staticCache.set(full,body);_staticCacheBytes+=raw.length+(gz?gz.length:0);
    while(_staticCacheBytes>48*1024*1024&&staticCache.size>1){
     const k=staticCache.keys().next().value;if(k===full)break;
     const old=staticCache.get(k);_staticCacheBytes-=old.raw.length+(old.gz?old.gz.length:0);
     staticCache.delete(k);}}
   const useGz=body.gz&&_wantGz;
   const headers={...baseHeaders};if(useGz)headers['Content-Encoding']='gzip';
   const out=useGz?body.gz:body.raw;headers['Content-Length']=out.length;
   res.writeHead(200,headers);return res.end(req.method==='HEAD'?undefined:out);}
  return send(res,404,{error:'Not found'});
 }catch(e){console.error(e);return send(res,500,{error:'Server error'});}
});
/* v235 MUSKAN STATIC PYARA FRAME (Koni 15:51 PKT): Sahil ka static dragon
   centre ho gaya, Muskan ka SVGA Animated Floral centre nahi hua — is liye
   Muskan 1003 ko static Cherry Blossom Premium Frame (gulabi phool, img
   frame, centre pakka, bada working shine client CSS se), free permanent
   equip. Naya flag v235 taake purani v231 migration ke baad bhi equip ho.
   Sirf EK dafa, baad mein woh khud badle to restart par wapas nahi aayega.
   Animated Floral inventory mein rehta hai. */
(function ensureMuskanFrame(){try{const u=db.users.find(x=>x.displayId===CO_OWNER_ID);
 if(!u||u.muskanFrameV235)return;u.muskanFrameV235=true;
 u.inventory=u.inventory||[];for(const id of ['frame-pretty-cherry-blossom','frame-animated-floral'])if(!u.inventory.includes(id))u.inventory.push(id);
 u.equipped=u.equipped||{};u.equipped.Frame='frame-pretty-cherry-blossom';delete u.equipped.frameOff;
 saveNow();console.log('v235 Muskan frame: Cherry Blossom static equip');}catch(e){console.error('muskan frame',e.message);}})();
repairCpVisibility(true); /* direct CP Lv10 seed + proposal PM backfill — startup par */
server.requestTimeout=0;server.headersTimeout=60000;server.keepAliveTimeout=75000;server.timeout=0;
server.listen(PORT,()=>console.log(`Sahil Khan Online listening on :${PORT}`));
