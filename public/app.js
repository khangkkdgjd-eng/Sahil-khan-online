'use strict';
/* v157 BLACK SCREEN FIX (Koni: APK black screen): boot se pehle koi JS
   error / app.js load fail ho to khaali kaali screen kabhi nahi —
   saaf retry screen. Boot ho jane ke baad (__skBooted) ye haath nahi
   lagata, chalti app error par overwrite nahi hogi. */
window.__skBootFail=function(msg){if(window.__skBooted)return;window.__skBooted=true;
 /* v170: JS error par bhi khud cache-bust reload (max 2), phir retry screen */
 try{const _r=parseInt(sessionStorage.getItem('sk_boot_retries')||'0',10)||0;
  if(_r<2){sessionStorage.setItem('sk_boot_retries',String(_r+1));
   setTimeout(()=>{try{location.replace(location.pathname+'?skr='+Date.now());}catch(_){location.reload();}},5000);}}catch(_){}
 var a=document.getElementById('app');if(!a)return;
 a.innerHTML='<div style="max-width:520px;margin:12vh auto;padding:24px;text-align:center;color:#fff;font-family:system-ui,sans-serif">'
 +'<div style="font-size:52px">📶</div><h2>Talkiva load nahi hua</h2>'
 +'<p style="color:#e9d5ff">Internet slow hai ya app update ho rahi hai. Dobara try karein.</p>'
 +'<button onclick="try{location.replace(location.pathname+\'?skr=\'+Date.now())}catch(e){location.reload()}" style="width:100%;padding:14px;border:none;border-radius:12px;background:linear-gradient(90deg,#ffb300,#ffe27a);color:#3a2400;font-weight:800;font-size:16px">↻ Dobara try karein</button></div>';};
window.addEventListener('error',function(e){if(!window.__skBooted)window.__skBootFail(e&&e.message);});
window.addEventListener('unhandledrejection',function(e){if(!window.__skBooted)window.__skBootFail(e&&e.reason&&e.reason.message);});
/* v129 iOS Safari/private mode: localStorage/sessionStorage access par
   throw kar sakta hai (poori app blank). Test karke na chale to in-memory
   shim — app chalti rahegi, sirf is session tak yaad rahega. */
for(const _sn of['localStorage','sessionStorage']){try{const _s=window[_sn];
 const _k='__sk_test__';_s.setItem(_k,'1');_s.removeItem(_k);}
 catch(_){const _m=new Map();try{Object.defineProperty(window,_sn,{configurable:true,value:{
  getItem:k=>_m.has(k)?_m.get(k):null,setItem:(k,v)=>{_m.set(k,String(v));},
  removeItem:k=>{_m.delete(k);},clear:()=>_m.clear(),
  key:i=>[..._m.keys()][i]||null,get length(){return _m.size;}}});}catch(__){}}}
const SK_SESSION=(()=>{try{let v=sessionStorage.getItem('sk_sess');if(!v){v='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,9);sessionStorage.setItem('sk_sess',v);}return v;}catch(_){return 's'+Math.random().toString(36).slice(2,10);}})();
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let me=null,cat=null,cpIncoming=[],view='home',homeTab='Party',room=null,events=null,game=null,gameTimer=null,lang=localStorage.getItem('sk_lang')||'en';
/* v109 room speaker off (sirf apne liye, session bhar yaad) — mic par asar nahi */
let roomSpeakerOff=false;try{roomSpeakerOff=sessionStorage.getItem('sk_room_speaker_off')==='1';}catch(_){}
const L={en:{home:'Home',games:'Games',wallet:'Wallet',profile:'Profile',create:'Create my room',join:'Join',send:'Send',gift:'Gift',leave:'Leave'},
ur:{home:'ہوم',games:'گیمز',wallet:'والٹ',profile:'پروفائل',create:'میرا روم بنائیں',join:'شامل ہوں',send:'بھیجیں',gift:'تحفہ',leave:'چھوڑیں'},
ar:{home:'الرئيسية',games:'الألعاب',wallet:'المحفظة',profile:'الملف',create:'إنشاء غرفتي',join:'انضم',send:'إرسال',gift:'هدية',leave:'مغادرة'},
hi:{home:'होम',games:'गेम्स',wallet:'वॉलेट',profile:'प्रोफ़ाइल',create:'मेरा रूम बनाएं',join:'जॉइन',send:'भेजें',gift:'गिफ्ट',leave:'छोड़ें'},
bn:{home:'হোম',games:'গেমস',wallet:'ওয়ালেট',profile:'প্রোফাইল',create:'আমার রুম তৈরি করুন',join:'যোগ দিন',send:'পাঠান',gift:'উপহার',leave:'ছাড়ুন'},
tr:{home:'Ana Sayfa',games:'Oyunlar',wallet:'Cüzdan',profile:'Profil',create:'Odamı oluştur',join:'Katıl',send:'Gönder',gift:'Hediye',leave:'Ayrıl'},
id:{home:'Beranda',games:'Game',wallet:'Dompet',profile:'Profil',create:'Buat ruang saya',join:'Gabung',send:'Kirim',gift:'Hadiah',leave:'Keluar'},
es:{home:'Inicio',games:'Juegos',wallet:'Cartera',profile:'Perfil',create:'Crear mi sala',join:'Unirse',send:'Enviar',gift:'Regalo',leave:'Salir'},
fr:{home:'Accueil',games:'Jeux',wallet:'Portefeuille',profile:'Profil',create:'Créer ma salle',join:'Rejoindre',send:'Envoyer',gift:'Cadeau',leave:'Quitter'}};
const t=k=>(L[lang]||L.en)[k]||L.en[k];
function toast(x){let e=$('toast');if(!e){e=document.createElement('p');e.id='toast';e.className='toast';e.hidden=true;document.body.appendChild(e);}let m=String(x==null?'':x);
 /* v171: raw "Error 502" kabhi na dikhe — saaf simple baat */
 if(/^Error \d+$/.test(m.trim())||/\b(502|503|504)\b/.test(m))m='⏳ Server update ho raha hai — thodi der wait karein, app khud try karegi';
 else if(/Failed to fetch|NetworkError|Load failed/i.test(m))m='📶 Internet slow hai — thodi der mein dobara try karein';
 e.textContent=m;e.hidden=false;clearTimeout(window._toastT);window._toastT=setTimeout(()=>e.hidden=true,3400);}

/* ===== v403 LAG FIX booster (Koni: lag ke liye antivirus jaisa
   activate wala system) — ⚡ Lag Fix button home header + Room
   Options mein. ON: CacheStorage saaf, decorative animation band,
   Light Mode (backdrop blur off, frame shine/spark pause — speaking
   glow aur gift full-screen waisa hi). OFF: normal look wapas.
   Setting persist (sk_lag_fix), slow device par khud ON. ===== */
function lagFixOn(){try{return localStorage.getItem('sk_lag_fix')==='1';}catch(_){return false;}}
/* v405 aggressive light: mobile par Lag Fix ON ho to room ke chhote
   avatar (seat/ranked/top/host/chat) par animated frame WebP ki jagah
   static thumb — animated WebP CSS se pause nahi hota, wahi asal bojh
   tha (Country frame 827KB animated vs 34KB thumb, room mein 3 jagah).
   Profile/preview par animated frame waisa hi rahega. */
function lagLightMobile(){try{return lagFixOn()&&window.innerWidth<=820;}catch(_){return false;}}
function lagFixLabel(){return lagFixOn()?'⚡ Lag Fix ON':'⚡ Lag Fix';}
function lagFixBtnHtml(cls){return `<button type="button" class="lagfix-btn${lagFixOn()?' on':''} ${cls||''}" data-lagfix-btn onclick="toggleLagFix()" title="Lag Fix — app halka karo"><span data-lagfix-label>${lagFixLabel()}</span></button>`;}
function applyLagFix(on){
 try{document.body.classList.toggle('sk-lagfix',!!on);}catch(_){}
 document.querySelectorAll('[data-lagfix-label]').forEach(el=>{el.textContent=on?'⚡ Lag Fix ON':'⚡ Lag Fix';});
 document.querySelectorAll('[data-lagfix-btn]').forEach(el=>{el.classList.toggle('on',!!on);});
}
async function clearAppCaches(){
 /* CacheStorage (service-worker caches) saaf — login/token localStorage
    ko haath nahi, warna user bahar ho jayega */
 try{if(window.caches&&caches.keys){const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)));}}catch(_){}
 try{if(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations){
  const rs=await navigator.serviceWorker.getRegistrations();
  await Promise.all(rs.map(r=>r.unregister()));}}catch(_){}
 /* purane fx preload nodes hatao — memory halki */
 try{document.querySelectorAll('link[rel="preload"][as="video"],link[rel="prefetch"]').forEach(el=>el.remove());}catch(_){}
}
window.toggleLagFix=async()=>{
 const on=!lagFixOn();
 try{localStorage.setItem('sk_lag_fix',on?'1':'0');localStorage.setItem('sk_lag_fix_v405','1');}catch(_){}
 applyLagFix(on);
 /* v405: static/animated frame swap foran dikhe — room/home dobara paint */
 try{if(view==='room'&&room)renderRoom(true);else if(typeof render==='function')render();}catch(_){}
 if(on){await clearAppCaches();toast('⚡ Lag Fix ON — app halka ho gaya');}
 else toast('⚡ Lag Fix OFF — normal look wapas');
};
(function initLagFix(){
 /* v405 Koni: hara button nahi dikha, lag waisa hi — purani OFF setting
    ek dafa reset, mobile par Lag Fix khud ON. Is ke baad Koni OFF kare
    to uski marzi persist (sk_lag_fix_v405 flag dobara force nahi karega). */
 try{if(window.innerWidth<=820&&localStorage.getItem('sk_lag_fix_v405')!=='1'){
  localStorage.setItem('sk_lag_fix','1');localStorage.setItem('sk_lag_fix_v405','1');}}catch(_){}
 let saved=null;try{saved=localStorage.getItem('sk_lag_fix');}catch(_){}
 if(saved===null){
  /* slow device khud pehchano: kam cores/memory ya slow net/save-data */
  const n=navigator||{},c=n.connection||{};
  const slow=(n.hardwareConcurrency&&n.hardwareConcurrency<=4)||(n.deviceMemory&&n.deviceMemory<=2)
   ||c.saveData||/^(slow-)?2g$/.test(c.effectiveType||'')
   ||(window.innerWidth&&window.innerWidth<=820); /* v404 Koni freeze: mobile par pehli baar khud ON, OFF kare to marzi persist */
  if(slow){try{localStorage.setItem('sk_lag_fix','1');}catch(_){}}
 }
 const go=()=>applyLagFix(lagFixOn());
 if(document.body)go();else document.addEventListener('DOMContentLoaded',go);
})();

/* v282 Koni: mic permission wala bada toast bar bar aa raha tha (watchdog har 2s retry par) — ab 60s mein sirf ek baar, chhota sa */
function micPermToast(){const n=Date.now();if(n-(window._micPermToastAt||0)<60000)return;window._micPermToastAt=n;toast('🎤 Mic permission dein — phir voice sab ko jayegi');}

/* ===== v111 AUTO-UPDATE sab ke liye (Koni) =====
   Server par naya build aate hi har khuli app khud refresh ho jaye —
   kisi ko batana na pade ke voice/update nahi aaya. Check: har 60s,
   window focus / tab visible hone par, aur room SSE ping (har 10s)
   mein aane wale build number se. Naya build mile to "Updating…"
   toast + ek hi baar reload. Login localStorage token se bacha rehta
   hai; room mein ho to room id sessionStorage mein rakh kar reload ke
   baad seedha usi room mein wapas join (seat server par grace mein
   rehti hai). Loop rok: jis build ke liye ek baar reload ho gaya,
   usi ke liye dobara reload nahi (stale cache phir bhi loop nahi). */
const BUILD_VERSION=479; /* v479 Talkiva naam + cat logo fix centre, Owner DP purani */ /* v473 Khan approved demo v2 sab 21 gifts bright pura peeche room mic */ /* v472 Khan approved bright saaf Welcome/Moon/Rose/Cherry CP peeche room mic */ /* v470 Khan Welcome 2027 car entry + Moon Couple CP gift transparent peeche room */ /* v469 Khan sab gift/entry/CP/car transparent peeche room mic, video gifts alpha WebM (car arch/floor gayab), SVGA/static pehle se transparent */ /* v468 Khan sab gifts/entries transparent blue shade khatam peeche room */ /* v467 Khan Red board BADA full, REPEAT side neeche, history/chips pure */ /* v466 Khan red Supercar Greedy Fruit ki jagah, purple untouched */ /* v465 Khan Greedy timer box chaaron side bulb lighting + laal-sona shadow glow centre pyara, left/top gayab lighting fix */ /* v464 Khan Greedy bottom medal/list/cup CENTRE pure: button padding reset + flex centre (global padding se icon kinare kat raha tha), history tile kata nahi */ /* v463 Khan Greedy screen bada full, header ek line, chips/Bet/bottombar pure ek screen */ /* v462 Khan Football TOTAL 0 sab hatao, sirf bet pill chota x centre */ /* v455 Khan Supercar chips/balance fit: board ek screen pura, chips/history kate nahi, balance pill andar */ /* v454 Khan approved Supercar demo: purani wheel hata kar exact purple board, red centre ring, chips 100/500/2K/10K, Repeat, podium upar centre */ /* v453 Khan bet buttons saaf, winner podium upar centre, neeche wala khatam */ /* v452 Khan game screen scroll lock fix, bet buttons thode neeche */ /* v451 Bunty history tiles bade saaf: crest centre crop, tile 6.4->8.55cqw */ /* v445 Khan approved Bunty Football demo v4: purani Football hata kar exact approved look, red centre spin, bet/total centre, REPEAT, pattern+podium same */
/* v285 Cloudflare Pages free assets: tasveerein/gift/entry/sound Cloudflare se
   (unlimited free bandwidth), Render ki 5GB limit bachegi. CDN fail ho to
   khud Render /assets par fallback — feature band nahi hoga. */
const ASSET_CDN='https://sahil-khan-assets.pages.dev';
function assetUrl(u){u=String(u==null?'':u);if(/^\/?assets\//.test(u))return ASSET_CDN+'/'+u.replace(/^\//,'');return u;}
function _cdnLocal(u){return String(u||'').startsWith(ASSET_CDN+'/assets/')?String(u).slice(ASSET_CDN.length):'';}
document.addEventListener('error',function(ev){const el=ev.target;if(!el||!el.getAttribute||el.dataset&&el.dataset.cdnFb)return;
 const attr=el.getAttribute('src')?'src':(el.getAttribute('href')?'href':'');if(!attr)return;
 const local=_cdnLocal(el.getAttribute(attr));if(!local)return;
 el.dataset.cdnFb='1';ev.stopPropagation();el.setAttribute(attr,local);
 if(el.load)try{el.load();}catch(_){
}},true);
(function(){const fix=el=>{if(!el||el.nodeType!==1)return;
  const nodes=[el,...(el.querySelectorAll?el.querySelectorAll('[src],[href],[data-anim],[data-still]'):[])];
  for(const n of nodes){for(const a of['src','href','data-anim','data-still']){const v=n.getAttribute&&n.getAttribute(a);
    if(v&&/^\/?assets\//.test(v))n.setAttribute(a,assetUrl(v));}}};
 /* v404 freeze fix: pehle har DOM mutation par foran poora subtree scan
    hota tha (style attribute samet) — low phone par main thread ruk
    jata tha, tap kaam nahi karte thay. Ab batch + idle time mein,
    style attribute observer se bahar, ek batch mein max 40 nodes. */
 const queue=new Set();let scheduled=false;
 const flush=()=>{scheduled=false;const batch=[...queue].slice(0,40);
  batch.forEach(n=>queue.delete(n));batch.forEach(fix);
  if(queue.size)schedule();};
 const schedule=()=>{if(scheduled)return;scheduled=true;
  if(window.requestIdleCallback)requestIdleCallback(flush,{timeout:300});
  else setTimeout(flush,60);};
 try{new MutationObserver(ms=>{for(const m of ms){
   if(m.type==='attributes'){const v=m.target.getAttribute&&m.target.getAttribute(m.attributeName);
    if(v&&/^\/?assets\//.test(v))queue.add(m.target);}
   else for(const n of m.addedNodes)if(n.nodeType===1)queue.add(n);}
  if(queue.size)schedule();})
  .observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src','href','data-anim','data-still']});}catch(_){
}})();

let _updateBusy=false,_updateChecking=false;
function _buildNum(v){const n=parseInt(String(v==null?'':v).replace(/[^0-9]/g,''),10);return Number.isFinite(n)?n:0;}
function maybeAutoUpdate(serverBuild){
 const nb=_buildNum(serverBuild);
 if(!nb||nb<=BUILD_VERSION||_updateBusy)return false;
 let doneFor=0;try{doneFor=_buildNum(sessionStorage.getItem('sk_update_reloaded_for'));}catch(_){}
 if(doneFor>=nb)return false; /* is build ke liye pehle hi reload ho chuka — loop nahi */
 _updateBusy=true;
 try{sessionStorage.setItem('sk_update_reloaded_for',String(nb));
  if(room&&room.id&&(view==='room'||window._roomKept))sessionStorage.setItem('sk_update_room',room.id);
  else sessionStorage.removeItem('sk_update_room');}catch(_){}
 toast('🔄 Updating… naya version aa gaya hai, app khud refresh hogi');
 setTimeout(()=>{try{location.reload();}catch(_){location.href=location.pathname;}},900);
 return true;}
async function checkForUpdate(){
 if(_updateBusy||_updateChecking||navigator.onLine===false)return;_updateChecking=true;
 try{const ctl=('AbortController' in window)?new AbortController():null;
  const to=ctl?setTimeout(()=>ctl.abort(),5000):null;
  const r=await fetch('/api/version?t='+Date.now(),{cache:'no-store',credentials:'same-origin',signal:ctl?ctl.signal:undefined});
  if(to)clearTimeout(to);
  if(r.ok){const d=await r.json().catch(()=>({}));maybeAutoUpdate(d.build!=null?d.build:d.version);}
 }catch(_){}
 _updateChecking=false;}
setInterval(checkForUpdate,120000); /* v168 lag: 60s->120s, room SSE ping/focus check waisa hi */
window.addEventListener('focus',checkForUpdate);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkForUpdate();});
window.addEventListener('online',checkForUpdate);
setTimeout(checkForUpdate,15000); /* v404 home pehle interactive */
/* v392 APK auto-update: installed version UA (SahilKhanApp/1.4 code5) ya localStorage fallback
   v400 Koni: Update button dab nahi raha tha. Wajah: purana <a href="/apk">
   WebView mein chup-chaap fail ho sakta hai (download listener/intent
   na chale to kuch nazar nahi aata), aur tap par sk_apk_code save ho
   jata tha — download fail ho to bhi sheet kabhi dobara nahi aati thi.
   Fix: bada asal <button>, tap par toast + seedha location.href='/apk',
   code save NAHI (naya APK UA se khud pehchana jayega), sheet screen
   ke beech mein (bottom nav/gesture area se door), pointer-events saaf,
   do sheet ek saath kabhi nahi, download na chale to button dobara
   dabane ke liye wapas taiyaar + download page wala doosra rasta. */
let _apkSheetOpen=false;
async function checkApkUpdate(){try{
 if(_apkSheetOpen||document.getElementById('skUpdSheet'))return;
 const m=/SahilKhanApp\/(\d+\.\d+)(?:\s+code(\d+))?/i.exec(navigator.userAgent||'');
 const isApk=!!m||/wv\)/i.test(navigator.userAgent||'');
 if(!isApk)return;
 const installed=m&&m[2]?parseInt(m[2],10):parseInt(localStorage.getItem('sk_apk_code')||'0',10);
 const r=await fetch('/api/app-version?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;
 const d=await r.json();if(!d.code||installed>=d.code)return;
 const today=new Date().toDateString();
 if(localStorage.getItem('sk_apk_update_shown')===today+':'+d.code)return;
 if(_apkSheetOpen||document.getElementById('skUpdSheet'))return;
 localStorage.setItem('sk_apk_update_shown',today+':'+d.code);
 _apkSheetOpen=true;
 const ov=document.createElement('div');
 ov.id='skUpdSheet';
 ov.style.cssText='position:fixed;inset:0;z-index:2147483000;background:rgba(10,4,24,.72);display:flex;align-items:center;justify-content:center;padding:16px;pointer-events:auto;touch-action:manipulation';
 ov.innerHTML='<div style="position:relative;z-index:1;width:min(440px,94vw);background:linear-gradient(160deg,#2a1450,#160a30);border:1px solid #d4af37;border-radius:22px;padding:22px;text-align:center;color:#fff;box-shadow:0 18px 50px rgba(0,0,0,.55);pointer-events:auto"><img src="/assets/talkiva-logo.png?v=479" style="width:76px;height:76px;border-radius:18px;pointer-events:none"><h3 style="margin:12px 0 6px;font-size:21px">✨ New Update Available</h3><p style="margin:0 0 16px;opacity:.85">Talkiva v'+d.apkVersion+' aa gaya hai — nayi DP aur tez app.</p><button type="button" id="skUpdNow" style="display:block;width:100%;min-height:62px;background:linear-gradient(90deg,#d4af37,#f6d365);color:#241300;font-weight:900;font-size:19px;padding:16px;border:0;border-radius:14px;cursor:pointer;pointer-events:auto;touch-action:manipulation;-webkit-tap-highlight-color:rgba(212,175,55,.45)">⬇ Update Now</button><button type="button" id="skUpdPage" style="display:none;width:100%;min-height:52px;margin-top:10px;background:rgba(212,175,55,.14);border:1px solid #d4af37;color:#f6d365;font-weight:800;font-size:16px;padding:12px;border-radius:14px;cursor:pointer;pointer-events:auto;touch-action:manipulation">Download page kholein</button><button type="button" id="skUpdLater" style="display:block;width:100%;min-height:52px;margin-top:6px;background:none;border:0;color:#cfc4ee;padding:14px 18px;font-size:16px;cursor:pointer;pointer-events:auto;touch-action:manipulation">Later</button></div>';
 ov._shownAt=Date.now();document.body.appendChild(ov);
 const nowBtn=ov.querySelector('#skUpdNow'),pageBtn=ov.querySelector('#skUpdPage'),laterBtn=ov.querySelector('#skUpdLater');
 const closeSheet=()=>{_apkSheetOpen=false;try{ov.remove();}catch(_){}};
 setTimeout(()=>{if(document.body.contains(ov))closeSheet();},90000); /* v404 sheet atki rahe to taps band na hon */
 laterBtn.addEventListener('click',closeSheet);
 pageBtn.addEventListener('click',()=>{toast('⬇ Download page khul raha hai…');try{window.location.href='/download';}catch(_){}});
 let _updTapBusy=false;
 const doUpdate=()=>{
  if(_updTapBusy)return;_updTapBusy=true;
  nowBtn.textContent='⬇ Downloading update…';
  toast('⬇ Downloading update… thoda wait karein');
  /* asal download: WebView ka download listener / browser dono isi se chalte hain */
  setTimeout(()=>{try{window.location.href='/apk?t='+Date.now();}catch(_){try{window.location.assign('/apk');}catch(__){}}},60);
  /* download shuru ho gaya ho to page peeche chala jayega/installer khulega;
     yahin reh gaye matlab download nahi chala — button wapas taiyaar karo,
     doosra rasta (download page) dikhao, taaki Koni phir daba sake */
  setTimeout(()=>{if(!document.body.contains(ov))return;
   _updTapBusy=false;
   nowBtn.textContent='⬇ Update Now — phir dabayein';
   pageBtn.style.display='block';
   toast('⬇ Download nahi chala to Update Now phir dabayein');},3500);
 };
 nowBtn.addEventListener('click',doUpdate);
}catch(_){_apkSheetOpen=false;}}
setTimeout(checkApkUpdate,20000); /* v404 sheet home freeze na kare */
/* v406 Koni: neeche button/chat press nahi ho raha — invisible overlay
   taps kha raha tha. Watchdog: atka hua overlay khud saaf. */
setInterval(()=>{try{
 const fx=document.getElementById('fx-overlay');
 if(fx&&!fx.hidden){const empty=!fx.innerHTML.trim();
  if(empty||(fx._shownAt&&Date.now()-fx._shownAt>35000)){fx.hidden=true;fx.innerHTML='';document.body.classList.remove('fx-open');_fxBusy=false;}}
 document.querySelectorAll('.greedy-sheet-backdrop').forEach(b=>{if(!b.querySelector('.greedy-sheet'))b.remove();});
 const sh=document.getElementById('sheet');
 if(sh&&!sh.hidden&&!sh.innerHTML.trim())sh.hidden=true;
 const up=document.getElementById('skUpdSheet');
 if(up&&up._shownAt&&Date.now()-up._shownAt>90000)up.remove();
}catch(_){}},2000);

document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkApkUpdate();});


/* ===== v174 SCREEN ON (Koni: screen light khud off ho jati hai) =====
   App khula + screen par visible ho (home/room/chat sab) to screen
   on rahe — phone ki auto-off light app ke andar nahi lagegi.
   1) Wake Lock API (asal tareeqa, Android Chrome/WebView).
   2) Jahan Wake Lock na mile/fail ho, wahan halka fallback: 1px
      muted loop video (NoSleep tareeqa, sirf ~1.5KB data, awaaz nahi).
   Visibility wapas aane / focus / pehle tap par dobara lock; sentinel
   release ho to visible rehte hue khud dobara. User khud power button
   dabaye ya app band/minimize kare to hum zabardasti nahi karte.
   BATTERY NOTE: screen har time on rehne se battery zyada lagegi —
   ye Koni ka order hai; app band karte hi lock khatam. */
let _wakeSentinel=null,_wakeBusy=false,_wakeVideo=null;
window.__skWakeLock={on:false,method:'none'};
function _wakeFallback(){
 try{
  if(!_wakeVideo){
   _wakeVideo=document.createElement('video');
   _wakeVideo.muted=true;_wakeVideo.loop=true;_wakeVideo.playsInline=true;
   _wakeVideo.setAttribute('playsinline','');_wakeVideo.setAttribute('muted','');
   _wakeVideo.setAttribute('aria-hidden','true');
   _wakeVideo.style.cssText='position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:.01;pointer-events:none;z-index:-1';
   _wakeVideo.src='data:video/mp4;base64,'+
 'AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAMrbW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAB9AAAQAAAQAA'+
 'AAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAA'+
 'AlV0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAB9AAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAA'+
 'AAAAAAAAAAAAAABAAAAAABAAAAAQAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAfQAAAAAAABAAAAAAHNbWRpYQAAACBtZGhk'+
 'AAAAAAAAAAAAAAAAAABAAAAAgABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABeG1p'+
 'bmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAThzdGJsAAAAuHN0c2QA'+
 'AAAAAAAAAQAAAKhhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAABAAEABIAAAASAAAAAAAAAABFUxhdmM2My4yNC4xMDAgbGli'+
 'eDI2NAAAAAAAAAAAAAAAGP//AAAALmF2Y0MBQsAe/+EAFmdCwB7ZHsBEAAADAAQAAAMACDxYuSABAAVoy4PLIAAAABBwYXNwAAAA'+
 'AQAAAAEAAAAUYnRydAAAAAAAAApAAAAAAAAAABhzdHRzAAAAAAAAAAEAAAACAABAAAAAABRzdHNzAAAAAAAAAAEAAAABAAAAHHN0'+
 'c2MAAAAAAAAAAQAAAAEAAAACAAAAAQAAABxzdHN6AAAAAAAAAAAAAAACAAAChgAAAAoAAAAUc3RjbwAAAAAAAAABAAADWwAAAGJ1'+
 'ZHRhAAAAWm1ldGEAAAAAAAAAIWhkbHIAAAAAAAAAAG1kaXJhcHBsAAAAAAAAAAAAAAAALWlsc3QAAAAlqXRvbwAAAB1kYXRhAAAA'+
 'AQAAAABMYXZmNjMuMTYuMTAwAAAACGZyZWUAAAKYbWRhdAAAAnAGBf//bNxF6b3m2Ui3lizYINkj7u94MjY0IC0gY29yZSAxNjQg'+
 'cjMxMDggMzFlMTlmOSAtIEguMjY0L01QRUctNCBBVkMgY29kZWMgLSBDb3B5bGVmdCAyMDAzLTIwMjMgLSBodHRwOi8vd3d3LnZp'+
 'ZGVvbGFuLm9yZy94MjY0Lmh0bWwgLSBvcHRpb25zOiBjYWJhYz0wIHJlZj0zIGRlYmxvY2s9MTowOjAgYW5hbHlzZT0weDE6MHgx'+
 'MTEgbWU9aGV4IHN1Ym1lPTcgcHN5PTEgcHN5X3JkPTEuMDA6MC4wMCBtaXhlZF9yZWY9MSBtZV9yYW5nZT0xNiBjaHJvbWFfbWU9'+
 'MSB0cmVsbGlzPTEgOHg4ZGN0PTAgY3FtPTAgZGVhZHpvbmU9MjEsMTEgZmFzdF9wc2tpcD0xIGNocm9tYV9xcF9vZmZzZXQ9LTIg'+
 'dGhyZWFkcz0xIGxvb2thaGVhZF90aHJlYWRzPTEgc2xpY2VkX3RocmVhZHM9MCBucj0wIGRlY2ltYXRlPTEgaW50ZXJsYWNlZD0w'+
 'IGJsdXJheV9jb21wYXQ9MCBjb25zdHJhaW5lZF9pbnRyYT0wIGJmcmFtZXM9MCB3ZWlnaHRwPTAga2V5aW50PTI1MCBrZXlpbnRf'+
 'bWluPTEgc2NlbmVjdXQ9NDAgaW50cmFfcmVmcmVzaD0wIHJjX2xvb2thaGVhZD00MCByYz1jcmYgbWJ0cmVlPTEgY3JmPTIzLjAg'+
 'cWNvbXA9MC42MCBxcG1pbj0wIHFwbWF4PTY5IHFwc3RlcD00IGlwX3JhdGlvPTEuNDAgYXE9MToxLjAwAIAAAAAOZYiEBb///w9F'+
 'AAFPf4AAAAAGQZo4CvqA';
   (document.body||document.documentElement).appendChild(_wakeVideo);
  }
  const p=_wakeVideo.play();
  if(p&&p.catch)p.catch(()=>{});
  if(!_wakeVideo.paused){window.__skWakeLock={on:true,method:'video'};}
 }catch(_){}}
async function keepScreenOn(){
 if(document.hidden||_wakeBusy)return;
 if(_wakeSentinel&&!_wakeSentinel.released)return;
 _wakeBusy=true;
 try{
  if('wakeLock' in navigator&&navigator.wakeLock&&navigator.wakeLock.request){
   _wakeSentinel=await navigator.wakeLock.request('screen');
   window.__skWakeLock={on:true,method:'wakeLock'};
   try{if(_wakeVideo&&!_wakeVideo.paused)_wakeVideo.pause();}catch(_){}
   _wakeSentinel.addEventListener('release',()=>{
    window.__skWakeLock={on:false,method:'none'};_wakeSentinel=null;
    if(!document.hidden)setTimeout(keepScreenOn,600);});
  }else _wakeFallback();
 }catch(_){_wakeSentinel=null;_wakeFallback();}
 _wakeBusy=false;}
window.keepScreenOn=keepScreenOn;
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){try{if(_wakeVideo)_wakeVideo.pause();}catch(_){}}
 else keepScreenOn();});
window.addEventListener('focus',keepScreenOn);
window.addEventListener('pageshow',keepScreenOn);
document.addEventListener('pointerdown',keepScreenOn,{passive:true});
document.addEventListener('touchstart',keepScreenOn,{passive:true});
document.addEventListener('keydown',keepScreenOn);
setInterval(()=>{if(!document.hidden&&!window.__skWakeLock.on)keepScreenOn();},30000);
keepScreenOn();

/* ===== v90: room top REAL signal indicator (Koni 2026-12-22) =====
   Honest limit: browser/APK WebView exact SIM signal (dBm) nahi de sakta.
   Ye bars FAKE/random nahi hain — asal measured connection quality se bante
   hain: navigator.connection (type wifi/cellular, effectiveType, downlink,
   rtt) + server /api/ping ka live RTT + online/offline. WiFi ho to wifi fan,
   SIM/cellular ho to mobile bars + 4G/3G label, type maloom na ho to sirf bars. */
let _sig={bars:0,kind:'unknown',label:'',down:null,ping:null,eff:'',online:navigator.onLine!==false};
function sigCompute(){
 const c=navigator.connection||navigator.mozConnection||navigator.webkitConnection||null;
 const online=navigator.onLine!==false;
 const type=c&&c.type?String(c.type):'';
 const eff=c&&c.effectiveType?String(c.effectiveType):'';
 const down=c&&typeof c.downlink==='number'?c.downlink:null;
 const crtt=c&&typeof c.rtt==='number'?c.rtt:null;
 const kind=(type==='wifi'||type==='ethernet')?'wifi':type==='cellular'?'cellular':'unknown';
 let score=0;
 if(online){
  score={'slow-2g':0.7,'2g':1.2,'3g':2.3,'4g':3.3}[eff]||2.4;
  if(down!=null)score+=down>=10?0.7:down>=5?0.45:down>=2?0.2:down>=0.7?0:down>=0.3?-0.5:-0.9;
  const r=_sig.ping!=null?_sig.ping:crtt;
  if(r!=null)score+=r<=120?0.6:r<=250?0.3:r<=450?0:r<=800?-0.6:-1.1;
  if(kind==='wifi'&&down==null&&eff==='')score=Math.max(score,3);
 }
 const bars=online?Math.max(1,Math.min(4,Math.round(score))):0;
 const label=!online?'Off':kind==='wifi'?'WiFi':kind==='cellular'?(eff?eff.toUpperCase().replace('SLOW-',''):'SIM'):eff?eff.toUpperCase().replace('SLOW-',''):'';
 _sig={bars,kind,label,down,ping:_sig.ping,eff,online};
 return _sig;}
function sigHtml(){
 const g=_sig,cls=g.bars>=3?'sig-good':g.bars===2?'sig-weak':'sig-bad';
 const fan=g.kind==='wifi'
  ?`<svg class="sig-fan" viewBox="0 0 24 18" aria-hidden="true">${[0,1,2].map(i=>`<path d="M${3+i*3.4} ${7+i*3.2} Q12 ${-1+i*3.4} ${21-i*3.4} ${7+i*3.2}" fill="none" stroke-width="2.6" stroke-linecap="round" class="${g.bars>i+1?'on':''}"/>`).join('')}<circle cx="12" cy="15.5" r="1.9" class="${g.bars>0?'on':''}"/></svg>`
  :`<span class="sig-bars" aria-hidden="true">${[1,2,3,4].map(i=>`<i style="height:${4+i*3}px" class="${g.bars>=i?'on':''}"></i>`).join('')}</span>`;
 return `<span class="sig-indicator ${cls}" role="button" aria-label="Signal ${g.label||''} ${g.bars} of 4" title="Signal" onclick="event.stopPropagation();sigToast()">${fan}${g.label?`<b class="sig-label">${esc(g.label)}</b>`:''}</span>`;}
function sigPaint(){sigCompute();document.querySelectorAll('.sig-slot').forEach(el=>{const h=sigHtml();if(el.innerHTML!==h)el.innerHTML=h;});}
window.sigToast=()=>{const g=sigCompute();
 const type=g.kind==='wifi'?'WiFi':g.kind==='cellular'?'SIM '+(g.eff?g.eff.toUpperCase():''):'Internet'+(g.eff?' '+g.eff.toUpperCase():'');
 toast(!g.online?'📶 Offline — internet nahi hai'
  :`📶 ${type} • Signal ${g.bars}/4${g.down!=null?' • Speed ~'+g.down+' Mbps':''}${g.ping!=null?' • Ping '+Math.round(g.ping)+'ms':''}`);};
let _sigBusy=false;
async function sigTick(){
 if(document.hidden||!document.querySelector('.sig-slot'))return;
 sigPaint();
 if(_sigBusy||navigator.onLine===false)return;_sigBusy=true;
 const t0=performance.now();
 try{const ctl=('AbortController' in window)?new AbortController():null;
  const to=ctl?setTimeout(()=>ctl.abort(),4000):null;
  const r=await fetch('/api/ping?t='+Date.now(),{cache:'no-store',credentials:'same-origin',signal:ctl?ctl.signal:undefined});
  if(to)clearTimeout(to);
  if(r.ok)_sig.ping=performance.now()-t0;else _sig.ping=null;
 }catch(_){_sig.ping=null;}
 _sigBusy=false;sigPaint();}
setInterval(()=>{if(!document.hidden)sigTick();},30000); /* v402 lag */ /* v168 lag: ping 6s->15s */
window.addEventListener('online',()=>{_sig.ping=null;sigTick();});
window.addEventListener('offline',()=>{_sig.ping=null;sigPaint();});
try{const _c=navigator.connection;if(_c&&_c.addEventListener)_c.addEventListener('change',sigTick);}catch(_){}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sigTick();});
/* v101 one account per device: persistent device id (localStorage +
   cookie backup) + halka fingerprint. Server isi se pehla account bandhta
   hai; doosra naya account isi device par nahi banta. */
function deviceId(){let v='';try{v=localStorage.getItem('sk_device_id')||'';}catch(_){}
 if(!v){const m=/(?:^|;\s*)sk_device=([^;]+)/.exec(document.cookie||'');if(m)v=decodeURIComponent(m[1]);}
 if(!v){v=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():('dev-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2));}
 try{localStorage.setItem('sk_device_id',v);}catch(_){}
 try{document.cookie='sk_device='+encodeURIComponent(v)+'; Path=/; Max-Age=31536000; SameSite=Lax';}catch(_){}
 return v;}
function deviceFp(){try{const n=navigator,s=screen||{};
 const raw=[n.userAgent||'',n.language||'',n.platform||'',n.hardwareConcurrency||'',s.width+'x'+s.height,s.colorDepth||'',Intl.DateTimeFormat().resolvedOptions().timeZone||''].join('|');
 let h=5381;for(let i=0;i<raw.length;i++)h=((h<<5)+h+raw.charCodeAt(i))>>>0;return h.toString(36);}catch(_){return'';}}
const DEVICE_ID=deviceId();
/* v132 LOADING ATKA FIX (Koni: Messages "Loading friends…" par ruk gaya).
   Pehle fetch par KOI timeout nahi tha — server deploy/restart ya slow
   net par connection latak jaye to promise kabhi khatam nahi hota tha
   aur loading hamesha ke liye atki rehti thi. GET retry bhi 6 dafa tha.
   Ab: har attempt par timeout (GET 7s / POST 15s, o.timeout se badal
   sakta hai), GET kul 3 attempts chhoti backoff ke saath, aur ek hi
   GET doosri dafa manga jaye to wahi chalti hui request share hoti
   hai (poll overlap se server par bojh nahi padta). */
const _apiInflight=new Map();
async function api(p,o={}){const method=(o.method||'GET').toUpperCase();
 if(method==='GET'&&!o.noDedupe&&_apiInflight.has(p))return _apiInflight.get(p);
 const run=(async()=>{const tok=localStorage.getItem('sk_token');
  const canRetry=method==='GET'||o.retry;
  const attempts=o.attempts||(canRetry?4:1); /* v171 deploy 502 par zyada try */
  const timeoutMs=o.timeout||(method==='GET'?7000:15000);
  let lastErr;
  for(let i=0;i<attempts;i++){
   const ctl=('AbortController' in window)?new AbortController():null;
   const to=ctl?setTimeout(()=>ctl.abort(),timeoutMs):null;
   try{const{timeout:_t,retry:_r,noDedupe:_n,attempts:_a,onRetry:_or,...fetchOpts}=o;
    const r=await fetch(p,{credentials:'same-origin',...fetchOpts,
     signal:ctl?ctl.signal:undefined,
     headers:{'Content-Type':'application/json','x-device-id':DEVICE_ID,'x-sk-session':SK_SESSION,
      ...(tok?{Authorization:'Bearer '+tok}:{}),...(o.headers||{})}});
    const d=await r.json().catch(()=>({}));
    if(r.ok)return d;
    const _busy=[502,503,504].includes(r.status);
    const e=new Error(_busy?'⏳ Server update ho raha hai — thodi der wait karein, app khud try karegi':(d.error||'Kuch masla ho gaya — dobara try karein'));
    e.status=r.status;e.code=_busy?'server-busy':d.code;
    if(!canRetry||![502,503,504].includes(r.status))throw e;lastErr=e;
   }catch(e){
    if(e&&e.name==='AbortError'){const te=new Error('Network slow hai — dobara try karein');te.code='timeout';lastErr=te;}
    else if(e&&e.status&&![502,503,504].includes(e.status))throw e;
    else if(!canRetry)throw e;
    else{lastErr=e;if(e&&/Failed to fetch|NetworkError|Load failed/i.test(e.message||'')){const ne=new Error('📶 Internet slow hai — thodi der mein dobara try karein');ne.code='offline';lastErr=ne;}}}
   finally{if(to)clearTimeout(to);}
   if(i<attempts-1){if(o.onRetry)try{o.onRetry(i+1,lastErr);}catch(_){}
    const _busy=lastErr&&[502,503,504].includes(lastErr.status);
    await new Promise(r=>setTimeout(r,_busy?Math.min(8000,1500*Math.pow(2,i)):600*(i+1)));}}
  throw lastErr||new Error('Network error — dobara try karein');})();
 if(method==='GET'&&!o.noDedupe){_apiInflight.set(p,run);
  run.then(()=>_apiInflight.delete(p),()=>_apiInflight.delete(p));}
 return run;}
const post=(p,b,h)=>api(p,{method:'POST',body:JSON.stringify(b||{}),headers:h});
/* v171: join/mic jaisi idempotent POST deploy-502 par khud retry (kul ~30s) */
const postRetry=(p,b,waitMsg)=>{let _said=false;return api(p,{method:'POST',body:JSON.stringify(b||{}),retry:true,attempts:6,timeout:10000,
 onRetry:()=>{if(waitMsg&&!_said){_said=true;toast(waitMsg);}}});};
/* v120 lag: debounce — har keystroke par full re-render/API nahi */
const _debT={};function debounce(k,fn,ms){clearTimeout(_debT[k]);_debT[k]=setTimeout(fn,ms||220);}
window._homeSearch=v=>{roomFilter.q=v;roomFilter._searchFocus=true;debounce('hs',()=>renderHome(),240);};
window._dmSearch=v=>{dmSearch=v;debounce('dms',()=>{const l=document.getElementById('dm-list');if(l)l.innerHTML=dmInboxListHtml();},200);};

/* In-app pretty input sheet — replaces browser dialogs */
let _askResolve=null;
function askSheet(o={}){return new Promise(resolve=>{
 if(_askResolve)_askResolve(null);
 _askResolve=resolve;
 const field=o.noField?'':o.multiline
  ?`<textarea id="ask-input" rows="4" placeholder="${esc(o.placeholder||'')}">${esc(o.value||'')}</textarea>`
  :o.type==='password'
  ?`<span class="pw-wrap"><input id="ask-input" type="password" ${o.inputmode?`inputmode="${esc(o.inputmode)}"`:''} value="${esc(o.value||'')}" placeholder="${esc(o.placeholder||'')}" autocomplete="off" onkeydown="if(event.key==='Enter')askOk()"><button type="button" class="pw-eye" onclick="togglePw('ask-input',this)" aria-label="Show password" title="Show password">👁️</button></span>`
  :`<input id="ask-input" type="${esc(o.type||'text')}" ${o.inputmode?`inputmode="${esc(o.inputmode)}"`:''} value="${esc(o.value||'')}" placeholder="${esc(o.placeholder||'')}" autocomplete="off" onkeydown="if(event.key==='Enter')askOk()">`;
 sheet(`<div class="ask-sheet"><h2>${o.icon?icon(o.icon,'ic gold-ic')+' ':''}${esc(o.title||'Sahil Khan')}</h2>
 ${o.hint?`<p class="hint">${esc(o.hint)}</p>`:''}
 ${o.label?`<label class="ask-label" for="ask-input">${esc(o.label)}</label>`:''}
 ${field}
 <div class="ask-row"><button onclick="askCancel()">Cancel</button>
 <button class="gold" onclick="askOk()">${esc(o.okText||'OK')}</button></div></div>`,true);
 setTimeout(()=>{const i=$('ask-input');if(i){i.focus();if(i.select)i.select();}},60);
});}
window.togglePw=(id,btn)=>{const i=$(id);if(!i)return;const show=i.type==='password';i.type=show?'text':'password';
 if(btn){btn.textContent=show?'🙈':'👁️';btn.title=show?'Hide password':'Show password';btn.setAttribute('aria-label',btn.title);}i.focus();};
window.askOk=()=>{const i=$('ask-input');const v=i?i.value:true;
 const r=_askResolve;_askResolve=null;const _sh=$('sheet');if(_sh)_sh.hidden=true;if(r)r(v);};
window.askCancel=()=>{const r=_askResolve;_askResolve=null;const _sh=$('sheet');if(_sh)_sh.hidden=true;if(r)r(null);};

document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('sk-hidden',document.hidden);}); /* v402 lag: background mein decorative animation band */
const OWNER_DP='https://sahil-khan-assets.pages.dev/assets/logo.png?v=478'; /* Owner DP purani, Khan ne sirf app logo badla */
const APP_LOGO='https://sahil-khan-assets.pages.dev/assets/talkiva-logo.png?v=479'; /* v479 Talkiva cat logo fix centre */
const ICONS={
search:'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm4.5 10.5L21 21',
crown:'M3 18h18M4 18l-1-9 5 4 4-7 4 7 5-4-1 9z',
gem:'M7 3h10l4 6-9 12L3 9zM3 9h18M12 21L8 9l2.5-6M12 21l4-12-2.5-6',
coin:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v10M15 7.5c-.7-1-4.3-1-5 0-.8 1.2.5 2 2 2.5s2.8 1.3 2 2.5c-.7 1-4.3 1-5 0',
home:'M4 11l8-7 8 7v9h-6v-6H10v6H4z',
game:'M7 8h10a5 5 0 0 1 5 5c0 2-1.5 3.5-3.5 3.5-1.2 0-2-.6-2.8-1.5H8.3C7.5 15.9 6.7 16.5 5.5 16.5 3.5 16.5 2 15 2 13a5 5 0 0 1 5-5zM8 11v4M6 13h4M16.5 11h.01M19 13.5h.01',
wallet:'M4 7a2 2 0 0 1 2-2h13v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1H6M16.5 15h.01',
user:'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM4 21c1-4 4-6 8-6s7 2 8 6',
mic:'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
speaker:'M4 9v6h4l5 4V5L8 9H4zM16 9.5a3.5 3.5 0 0 1 0 5M18.5 7a7 7 0 0 1 0 10',
lock:'M6 11h12v10H6zM9 11V8a3 3 0 0 1 6 0v3M12 15v2',
chair:'M7 4v8M17 4v8M7 8h10M5 12h14v3H5zM7 15v5M17 15v5M5 12a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2',
camera:'M3 8h13v9H3zM16 11l5-3v9l-5-3M7 5h5M8 12.5l4-2v5z',
gift:'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7a3 3 0 1 1 3-3c0 2-3 3-3 3zm0 0a3 3 0 1 0-3-3c0 2 3 3 3 3z',
bag:'M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2',
share:'M9 15l6-6M11 5l1.5-1.5a4 4 0 0 1 6 6L17 11M13 19l-1.5 1.5a4 4 0 0 1-6-6L7 13',expand:'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5M4 4l6 6M20 4l-6 6M4 20l6-6M20 20l-6-6',power:'M12 3v8M6.3 6.5a8 8 0 1 0 11.4 0',trophy:'M7 4h10v5a5 5 0 0 1-10 0zM7 5H4a3 3 0 0 0 3 4M17 5h3a3 3 0 0 1-3 4M12 14v4M8 21h8M10 18h4v3h-4z',
star:'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6L12 16.8 6.6 19.6l1.1-6L3.2 9.4l6.1-.8z',
heart:'M12 20S4 15 4 9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15 12 20 12 20z',
car:'M4 16l2-6a2 2 0 0 1 2-1.4h8A2 2 0 0 1 18 10l2 6M4 16h16v4h-2.5M4 20h2.5M7 20a1.8 1.8 0 1 0 0-.01M17 20a1.8 1.8 0 1 0 0-.01M4 16v2h2M20 16v2h-2',
plane:'M3 12l18-7-5 16-4-6-6 3 2-5z',
rocket:'M12 3c3 2 5 6 5 10l-5 3-5-3c0-4 2-8 5-10zM7 13l-3 5 4-2M17 13l3 5-4-2M12 16v5M12 8h.01',
shield:'M12 3l7 3v6c0 5-3 8-7 9-4-1-7-4-7-9V6z',
sword:'M5 19L17 7M14 4l6 6M17 7l3-3M5 19l-2 2M8 16l-3 3 2 2 3-3',
flame:'M12 3c1 4-4 6-4 10a4.5 4.5 0 0 0 9 0c0-2-1-3.5-2-5 2.5 1.5 4 4 4 7a7 7 0 0 1-14 0c0-6 6-8 7-12z',
wave:'M2 14c3-4 6-4 10 0s7 4 10 0M2 19c3-4 6-4 10 0s7 4 10 0M15 4a4 4 0 0 1 4 4c-3 0-5-1-6-3',
bubble:'M4 5h16v11H9l-5 4z',
planet:'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM3 16c6 3 12 3 18-3M4 13c5-2 11-2 16 1',
wings:'M12 12C9 7 5 5 2 6c1 4 4 7 8 7M12 12c3-5 7-7 10-6-1 4-4 7-8 7M12 12v8',
snow:'M12 3v18M5 7l14 10M19 7L5 17M12 3l-2 3M12 3l2 3M12 21l-2-3M12 21l2-3',
ring:'M12 13a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM9 8l3-5 3 5-3 3z',
users:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c.8-3.4 3-5 6-5s5.2 1.6 6 5M16 5a3.5 3.5 0 0 1 0 7M18 15c1.7.6 2.7 2.2 3.2 5',
paw:'M7 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 12c3.5 0 6 2.6 6 5.2 0 2-1.6 3-3.6 2.6-1.5-.3-3.3-.3-4.8 0C7.6 20.2 6 19.2 6 17.2 6 14.6 8.5 12 12 12z',
palette:'M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.4-2.2-.5-1.2.4-2.8 1.9-2.8H18a3.5 3.5 0 0 0 3.5-3.5C21.5 7.6 17.2 3 12 3zM7.5 10h.01M12 7.5h.01M16.5 10h.01',
globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z',
phone:'M8 3h8v18H8zM11 18h2',
bank:'M4 9l8-6 8 6M5 9v9M10 9v9M14 9v9M19 9v9M3 21h18M3 18h18',
spark:'M12 3l1.8 6.2L20 11l-6.2 1.8L12 19l-1.8-6.2L4 11l6.2-1.8z',
rose:'M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 13v8M12 17c-3 0-5-1.5-5-4 3 0 5 1.5 5 4zM12 15c3 0 5-1.5 5-4-3 0-5 1.5-5 4z',
wolf:'M5 4l4 3h6l4-3-1 7-3 6h-6L6 11zM9 11h.01M15 11h.01M10 17h4',
check:'M5 12l5 5 9-11',
flag:'M5 21V4h11l-2 4 2 4H5',
lion:'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2M9.5 11h.01M14.5 11h.01M10 15c.7.6 3.3.6 4 0'};
const PALETTES=[['#f59e0b','#7c2d12'],['#38bdf8','#1e3a8a'],['#f472b6','#831843'],['#a78bfa','#4c1d95'],['#34d399','#064e3b'],['#facc15','#713f12'],['#fb7185','#7f1d1d'],['#22d3ee','#164e63']];
function icon(name,cls='ic'){return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[name]||ICONS.star}"/></svg>`;}
function artKind(n){n=String(n||'').toLowerCase();
 if(/throne|king|queen|crown|owner/.test(n))return'crown';
 if(/diamond|gem|jewel|crystal/.test(n))return'gem';
 if(/rose|flower|love|heart|kiss|wedding|couple|cp |dating|marriage/.test(n))return /rose|flower/.test(n)?'rose':'heart';
 if(/wolf|tiger|lion|dragon|falcon|eagle|snake|cobra|bear|elephant|animal/.test(n))return /lion|tiger/.test(n)?'lion':'wolf';
 if(/phoenix|fire|flame|bomb|boom/.test(n))return'flame';
 if(/ocean|wave|sea|dolphin/.test(n))return'wave';
 if(/car|supercar|bike|jeep|camel|ride/.test(n))return'car';
 if(/plane|jet|angel|wing/.test(n))return /angel|wing/.test(n)?'wings':'plane';
 if(/rocket|spaceship|planet|space/.test(n))return /planet/.test(n)?'planet':'rocket';
 if(/bubble|chat|message/.test(n))return'bubble';
 if(/disco|party|celebrat/.test(n))return'spark';
 if(/snow|ice/.test(n))return'snow';
 if(/ring/.test(n))return'ring';
 if(/friend|brother|sister|confidant/.test(n))return'users';
 if(/knight|sword|battle|war|shield|armor/.test(n))return'shield';
 if(/cat|paw/.test(n))return'paw';
 if(/gift|bag|vault|money|gold|coin|tycoon/.test(n))return'gift';
 if(/frame/.test(n))return'gem';
 return'star';}
const GIFT_THEME_IMG={'CP Couple':'couple-taj','CP Wedding Suits':'couple-heart-sky','Bride & Groom Suits':'couple-taj','Royal Couple Suit':'couple-heart-sky','Pink Couple':'purple-forest-couple','Couple Heart Sky':'couple-heart-sky','Dancing Couple':'neon-dancing-couple','CP Royal Wedding':'couple-heart-sky','CP Rose Rain':'purple-forest-couple'};
const GIFT_IMG={'CP Love Heart':'heart','CP Rose Rain':'love-flowers','CP Diamond Heart':'diamond','CP Royal Wedding':'grand-wedding','Golden CP Rings':'diamond-ring','Rose':'rose','Pink Dragon Pet':'pink-dragon-pet','Pink Dragon in Flight':'pink-dragon-flight','Call of the Dragon':'call-of-dragon','Wild Speed':'wild-speed','Confession Magic':'confession-magic','Emerald Jewelry':'emerald-jewelry','Golden Lion':'golden-lion','Billion-Dollar Vault':'vault',"I'm a Tycoon":'tycoon','Supercar and Beauty':'supercar-beauty','Gold Fountain':'gold-fountain','Handsome Camel':'camel','Ud Player':'oud','Master Falconer':'falconer','Magic Carpet':'magic-carpet','Palace':'palace','Rocket':'rocket','Emperor Dragon S8':'emperor-dragon','Lion King S7':'lion-king','White Tiger S6':'white-tiger','Brown Bear S5':'brown-bear','Giant Elephant S4':'giant-elephant','Silver Wolf S3':'silver-wolf','Falcon S2':'falcon','Cobra S1':'cobra','Grand Wedding':'grand-wedding','Meet':'meet','Dating':'dating-hearts','Passionate Love':'passionate-love','Banquet':'banquet','Marriage Proposal':'proposal','Marriage':'marriage','White Wedding Dress':'wedding-dress','Pure White Suit':'white-suit','Romantic Date':'romantic-date','Diamond Ring':'diamond-ring','Love Flowers':'love-flowers','Money Storm':'money-storm','Sahil Bubu':'bunny','Golden Tiger':'golden-tiger','Golden Rose':'golden-rose','Heart':'heart','Cake':'cake','Strawberry Cake':'cake','Diamond':'diamond','Crown':'crown','Hammer':'hammer','Boxing':'boxing','Surprise':'surprise','Bomb':'bomb','Eagle':'eagle','Golden Sahil Bubu':'bunny','CP Bear':'brown-bear','Power Battle':'golden-tiger','Best Blessing':'gold-fountain',
'Prince and Princess':'grand-wedding','Patang':'surprise','Teel ke Laddu':'cake','Makar Sankranti':'surprise',
'Good Morning':'gold-fountain','Good Night':'palace','Black Gold Card':'vault','Full of Love':'love-flowers',
'Queen':'crown','Modern War':'golden-tiger','King of Beasts':'lion-king','Cleopatra':'emerald-jewelry',
'Lucky Star':'diamond','Lucky Bag Gift':'gold-fountain','Golden Egg':'gold-fountain','Fortune Wheel':'gold-fountain',
'Lucky Clover':'emerald-jewelry','Treasure Chest':'vault','Sahil Khan Celebration':'palace','Hall of Glory':'palace',
'Birthday Cake':'cake','Fireworks':'surprise','Ramadan Lantern':'palace','Eid Mubarak':'palace',
'Dating Date':'dating-hearts','Plush Hat':'bunny','Love Chocolate':'cake','Plush Slippers':'bunny',
'Gem Pendant':'diamond','Rose Diamond Ring':'diamond-ring','Love You':'dating-hearts','Pure Love':'dating-hearts',
'Plush Gloves':'bunny','Gorgeous Concert':'oud','Friendship Card':'love-flowers','Love Candy':'cake',
'Billiard Club':'tycoon','Suit':'white-suit','Happy Journey':'magic-carpet','Wedding Dress':'wedding-dress',
'Romantic Bike':'wild-speed',"Cupid's Arrow":'passionate-love','Crystal Shoes':'diamond','Diamond Love':'diamond',
'Rose Lover':'rose','Romantic Picnic':'romantic-date','Kiss You':'heart','Love You 999':'dating-hearts',
'Star Earrings':'diamond','Love Rain':'dating-hearts','Lipstick':'rose','Sweet Lollipop':'cake','Love 66':'heart',
'Bear Doll':'brown-bear','Love Gem':'diamond','Kiss':'heart','Diamond Ring Small':'diamond-ring','Handbag':'emerald-jewelry',
'Watermelon':'cake','Chocolate':'cake','Love Promise':'grand-wedding','Baba Ghanoush':'banquet',
'Halawet el Jibn':'cake','Grilled Kibbeh':'banquet','Kunafa':'cake','Shaabiyat':'cake','Baklava':'cake',
'Holiday Snacks':'banquet','Holiday Candy':'cake','Lamb Chops Rice':'banquet','Roast Chicken Rice':'banquet',
'Gold Pot':'vault','Biu Biu':'bunny','Love at First Sight':'dating-hearts','Love You Fun':'dating-hearts',
'Hug':'heart','Well Done':'crown','Colorful Flowers':'love-flowers','Clap':'surprise','Claw Lollipop':'cake',
'Beauty':'rose','Handsome':'tycoon','Lucky':'gold-fountain','Kiss Fun':'heart','Celebrity Gift':'crown',
'Gold Coins':'gold-fountain','Tribe':'palace','Prop Bag':'vault','Task Reward':'crown','Title Medal':'crown',
'Invitation':'love-flowers','Relationship':'dating-hearts','Report':'palace','Theme':'palace','Decoration':'love-flowers',
'Mic Ring':'diamond-ring','Music':'oud','Pyara Song':'pyara-song','Pyara Song 2':'pyara-song-2','Pyara Song 3':'pyara-song-3','Pyara Song 4':'pyara-song-4','Pyara Song 5':'pyara-song-5','Pyara Song 6':'pyara-song-6','Pyara Song 7':'pyara-song-7','Pyara Song 8':'pyara-song-8','Pyara Song 9':'pyara-song-9','Pyara Song 10':'pyara-song-10','Pyara Song 11':'pyara-song-11','Pyara Song 12':'pyara-song-12','Pyara Song 13':'pyara-song-13','Pyara Song 14':'pyara-song-14','Pyara Song 15':'pyara-song-15','Pyara Song 16':'pyara-song-16','Pyara Song 17':'pyara-song-17','Pyara Song 18':'pyara-song-18','Pyara Song 19':'pyara-song-19','Pyara Song 20':'pyara-song-20','Calc':'gold-fountain','Share':'love-flowers'};
const ENTRY_IMG={'E-bike':'e-bike','King':'king-throne','Angel':'angel','Pink car':'pink-car','TIGER':'tiger','Lion':'lion','plane':'plane','Sahil Bugatti':'blue-supercar','Red sportcar':'red-supercar','Love spaceship':'love-spaceship'};

/* Every Mall item shows a real demo picture (entryArt mapping from demo). */
const MALL_IMG={'sahil-entry-1':'gifts/supercar-beauty','sahil-entry-2':'entry/blue-supercar','sahil-entry-3':'entry/pink-car','e-bike':'entry/e-bike','king-throne':'entry/king-throne','angel-ride':'entry/angel',
'pink-car':'entry/pink-car','pink-convertible':'entry/pink-car','tiger-ride':'entry/tiger','lion-ride':'entry/lion',
'eagle-ride':'gifts/eagle','plane':'entry/plane','fighter-jet':'entry/plane','blue-supercar':'entry/blue-supercar',
'red-supercar':'entry/red-supercar','yellow-supercar':'gifts/wild-speed','golden-supercar':'gifts/supercar-beauty',
'love-spaceship':'entry/love-spaceship','space-battleship':'entry/love-spaceship','rocket':'gifts/rocket','dream-sportcar':'entry/pink-car','guitar-motorbike':'entry/e-bike','bicycle':'entry/e-bike','bugatti-veyron':'gifts/supercar-beauty','mclaren':'entry/blue-supercar',
'rocket-car':'gifts/rocket','dragon-car':'gifts/emperor-dragon','dragon-entrance':'gifts/emperor-dragon',
'royal-carriage':'themes/fire-horse','camel':'gifts/camel','crown-entrance':'gifts/crown',
'blue-diamond-crown-entry':'gifts/crown','fireworks':'gifts/palace','flower-rain':'entry/angel',
'lightning':'themes/fire-supercar','star-shower':'entry/love-spaceship','cat-entry':'gifts/golden-lion',
'dino-entry':'gifts/emperor-dragon','thunder-motorcycle':'entry/e-bike','strong-wind':'entry/e-bike',
'sahil-tricycle':'entry/e-bike','jeep':'gifts/wild-speed','police-car':'entry/blue-supercar',
'limousine':'gifts/supercar-beauty','tribe-vehicle':'gifts/wild-speed','tribe-airship':'entry/plane',
'planet-entry':'entry/love-spaceship','boom-entry':'gifts/rocket','cool-drinks-entry':'entry/pink-car',
'lipstick-entry':'entry/pink-car',
'water-gun-bubble':'gifts/surprise','radio-bubble':'gifts/oud','envelope-bubble':'gifts/love-flowers',
'game-console-bubble':'gifts/tycoon','birthday-bubble':'gifts/cake','skateboard-bubble':'gifts/wild-speed',
'sleepy-bear-bubble':'gifts/brown-bear','flower-love-bubble':'gifts/love-flowers','cowboy-bubble':'gifts/camel',
'golden-bubble':'gifts/gold-fountain','pink-heart-bubble':'gifts/heart','ocean-bubble':'themes/blue-wave',
'royal-purple-bubble':'gifts/palace','fire-bubble':'themes/fire-supercar','rainbow-bubble':'gifts/dating-hearts',
'lipstick-bubble':'gifts/rose','cat-ears-bubble':'gifts/golden-lion','astronaut-bubble':'entry/love-spaceship',
'rainbow-bubble2':'gifts/dating-hearts','cool-bubble':'gifts/tycoon','balloon-bubble':'gifts/surprise',
'disco-profile':'themes/blue-stage','love-profile':'gifts/heart','rabbit-profile':'gifts/bunny',
'candy-rain-profile':'gifts/cake','gift-balloons-profile':'gifts/surprise','love-planet-profile':'themes/couple-heart-sky',
'guardian-wings-profile':'entry/angel','holiday-profile':'themes/golden-palace','snow-profile':'themes/ice-blue',
'brother':'gifts/tycoon','sister':'gifts/rose','brother-sister':'gifts/meet','close-friend':'gifts/meet',
'confidant':'gifts/heart','forever-friend':'gifts/love-flowers','cp-rings':'gifts/diamond-ring',
'expandable-card':'gifts/vault','recovery-card':'gifts/heart',
'golden-ring-seat':'gifts/diamond-ring','fire-ring-seat':'themes/fire-supercar','ice-ring-seat':'themes/ice-blue',
'rainbow-ring-seat':'gifts/dating-hearts','dragon-ring-seat':'gifts/emperor-dragon','flower-ring-seat':'gifts/love-flowers'};
function keywordImg(name){const n=String(name||'').toLowerCase();
 const map=[[/lion/,'gifts/golden-lion'],[/tiger/,'gifts/golden-tiger'],[/dragon/,'gifts/emperor-dragon'],
 [/eagle|falcon|bird|phoenix/,'gifts/eagle'],[/wolf/,'gifts/silver-wolf'],[/bear/,'gifts/brown-bear'],
 [/elephant/,'gifts/giant-elephant'],[/cobra|snake/,'gifts/cobra'],[/camel/,'gifts/camel'],
 [/car|bike|jeep|speed|ride|vehicle/,'gifts/wild-speed'],[/plane|jet|airship/,'entry/plane'],
 [/rocket|space|planet/,'gifts/rocket'],[/angel|wing/,'entry/angel'],[/throne|king|queen|crown|royal/,'entry/king-throne'],
 [/rose|flower/,'gifts/rose'],[/heart|love|kiss|couple|wedding|marriage|dating|cp/,'gifts/dating-hearts'],
 [/diamond|gem|jewel|crystal|ring/,'gifts/diamond'],[/cake|candy|chocolate|food|kunafa|baklava/,'gifts/cake'],
 [/money|gold|vault|coin|tycoon|lucky|treasure/,'gifts/gold-fountain'],[/palace|hall|celebrat/,'gifts/palace'],
 [/cat|bunny|rabbit|duck|chicken|crab/,'gifts/bunny'],[/ocean|sea|wave|dolphin/,'themes/blue-wave'],
 [/fire|flame|bomb|boom/,'themes/fire-supercar'],[/snow|ice/,'themes/ice-blue'],[/music|oud|guitar|dj|concert/,'gifts/oud'],[/fish|ocean|sea/,'themes/blue-wave'],[/slot|lucky|fruit|chicken|egg/,'gifts/gold-fountain'],[/card|teen|patti|poker|baloot|hakam|okey|domino/,'gifts/diamond'],[/ludo|carrom|chess|snake|ladder|bomb|cat/,'gifts/surprise'],[/football|racing|bounty/,'gifts/wild-speed'],[/entrance|frame|ring|seat/,'gifts/diamond-ring'],[/name|identity|colorful|inbox|ranking|priority|daily|bonus/,'gifts/crown']];
 for(const[r,k]of map)if(r.test(n))return k;return'gifts/palace';}

/* Original ornate moving frames (screenshot style, no copied artwork). */
function frameMotif(id,name){const n=(id+' '+name).toLowerCase();
 if(/game|console|player|dj|cool/.test(n))return'game';if(/duck|chicken|cat|rabbit|bunny|crab/.test(n))return'cute';
 if(/butterfly|flower|rose|jasmine|elf|bride|lady|girl|veil/.test(n))return'floral';
 if(/turban|headpiece|knight|magician|masked|mask|hero|captain|armor|thunder/.test(n))return'hat';
 if(/wolf|phoenix|bird|dolphin|angel|wing/.test(n))return'gem'; /* v76: leaf/wing frame khatam — Koni ko fake lage */
 if(/carriage|carousel/.test(n))return'carousel';if(/heart|love/.test(n))return'heart';
 if(/diamond|star|magic|lucky/.test(n))return'gem';if(/christmas|summer|ocean|sea|peace/.test(n))return'nature';
 return'royal';}
function frameArt(id,name,color,worn=false){const c=color||'#a855f7',m=frameMotif(id,name),uid=(id||name||'frame').replace(/[^a-z0-9]/gi,'');
 const petals=Array.from({length:16},(_,i)=>{const a=i*Math.PI/8,x=60+Math.cos(a)*45,y=60+Math.sin(a)*45;return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i%2?3.2:4.6}" fill="${i%2?'#fbbf24':c}" stroke="#fff7cc" stroke-width="1"/>`}).join('');
 const decor={
 royal:`<path d="M38 25l7-13 9 10 6-15 6 15 9-10 7 13-5 8H43z" fill="#f59e0b" stroke="#fff3c4" stroke-width="2"/><circle cx="60" cy="23" r="5" fill="${c}" stroke="#fff"/><path d="M25 88q35 18 70 0l-6 13H31z" fill="${c}" stroke="#fbbf24" stroke-width="2"/>`,
 game:`<path d="M28 34l-8-18 22 10M92 34l8-18-22 10" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/><rect x="34" y="88" width="52" height="22" rx="11" fill="${c}" stroke="#fff" stroke-width="2"/><circle cx="48" cy="99" r="4" fill="#fff"/><path d="M70 93v12M64 99h12" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
 cute:`<circle cx="31" cy="91" r="13" fill="#fde68a" stroke="${c}" stroke-width="3"/><circle cx="89" cy="91" r="13" fill="#fde68a" stroke="${c}" stroke-width="3"/><circle cx="27" cy="89" r="2" fill="#111"/><circle cx="85" cy="89" r="2" fill="#111"/><path d="M34 94q-5 4 0 7M86 94q5 4 0 7" fill="none" stroke="#f97316" stroke-width="3"/>`,
 floral:`<g fill="${c}" stroke="#fff"><circle cx="31" cy="34" r="9"/><circle cx="89" cy="82" r="10"/><circle cx="91" cy="35" r="7"/></g><g fill="#fbbf24"><circle cx="31" cy="34" r="3"/><circle cx="89" cy="82" r="3.5"/><circle cx="91" cy="35" r="2.5"/></g><path d="M60 12l3.5 7 7.5 1-5.5 5 1.5 7.5L60 29l-7 3.5L54.5 25 49 20l7.5-1z" fill="#fbbf24" stroke="#fff3c4"/>`,
 hat:`<path d="M27 38q33-34 66 0l-8 13q-25-13-50 0z" fill="${c}" stroke="#fbbf24" stroke-width="3"/><circle cx="88" cy="24" r="5" fill="#f59e0b" stroke="#fff"/><circle cx="60" cy="31" r="7" fill="#38bdf8" stroke="#fff" stroke-width="2"/><path d="M31 91q29 15 58 0" fill="none" stroke="#fbbf24" stroke-width="6" stroke-linecap="round"/>`,
 carousel:`<path d="M22 38q38-34 76 0l-10 8q-28-16-56 0z" fill="${c}" stroke="#fbbf24" stroke-width="3"/><circle cx="60" cy="18" r="6" fill="#f59e0b" stroke="#fff"/><circle cx="34" cy="94" r="10" fill="none" stroke="#f59e0b" stroke-width="5"/><circle cx="86" cy="94" r="10" fill="none" stroke="#f59e0b" stroke-width="5"/>`,
 heart:`<path d="M60 104C35 84 25 70 31 56c5-12 23-11 29 2 6-13 24-14 29-2 6 14-4 28-29 48z" fill="${c}" opacity=".92" stroke="#fff" stroke-width="2"/><circle cx="60" cy="20" r="7" fill="#f472b6" stroke="#fff"/>`,
 gem:`<path d="M60 8l5 10 11 1.5-8 7.5 2 11-10-5.5L50 38l2-11-8-7.5L55 18z" fill="url(#fg${uid})" stroke="#fff3c4" stroke-width="1.6"/><path d="M47 92h26l-13 15z" fill="${c}" stroke="#fff3c4" stroke-width="1.6"/>`,
 nature:`<path d="M18 88q14-14 28 0t28 0 28 0" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/><circle cx="91" cy="28" r="11" fill="#fbbf24" stroke="#fff"/><path d="M28 24l3 6.5 7 1-5 4.8 1.2 7L28 40l-6.2 3.3L23 36.3 18 31.5l7-1z" fill="#fbbf24" stroke="#fff3c4"/>`}[m];
 return `<svg class="frame-svg${worn?' worn-frame-svg':''}" viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="fg${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff7cc"/><stop offset=".35" stop-color="#f59e0b"/><stop offset=".65" stop-color="${c}"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><g class="frame-orbit">${petals}</g><circle cx="60" cy="60" r="43" fill="none" stroke="url(#fg${uid})" stroke-width="7"/><circle class="frame-shine-ring" cx="60" cy="60" r="43" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="18 58" stroke-linecap="round"/><circle cx="60" cy="60" r="37" fill="none" stroke="${c}" stroke-width="2" opacity=".75"/>${decor}<path class="frame-spark-path" d="M18 58l3 7 7 3-7 3-3 7-3-7-7-3 7-3zM102 48l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill="#fff"/></svg>`;}
const BUBBLE_ICON={'Water Gun':'💦','Radio':'📻','Game Console':'🎮','Envelope':'💌','Birthday party':'🎂','Skateboard':'🛹','Sleepy Bear':'🧸','Flower love':'🌸','Cowboy':'🤠','Lipstick':'💄','Cat ears':'🐱','Astronaut':'🚀','Rainbow':'🌈','Cool':'😎','Balloon':'🎈','Golden Bubble':'👑','Pink Heart Bubble':'💗','Ocean Bubble':'🌊','Royal Purple Bubble':'🔮','Fire Bubble':'🔥','Rainbow Bubble':'🌈'};
/* v166: bubble preview par kharidne wale ka APNA naam — hardcode 'Sahil Khan' khatam.
   Owner khud dekhe to uska naam, doosra banda dekhe to uska apna naam. */
function myDisplayName(){try{return (me&&displayUser(me).name)||'Your Name';}catch(_){return (me&&me.name)||'Your Name';}}
function bubbleArt(name,color,who){return `<span class="bubble-plaque" style="--bc:${color||'#2563eb'}"><i class="bubble-motif">${BUBBLE_ICON[name]||'✨'}</i><b>${esc(who||myDisplayName())}</b><i class="bubble-shine"></i></span>`;}
const ENTRY_ICON={'Golden Cat Parade':'🐱','Crystal Soda Splash':'🍹','Dino Royal Walk':'🦖','Velvet Lipstick Glow':'💄','Blue Diamond Crown':'💎','Golden Boom Blast':'💥','Planet Orbit':'🪐','Fireworks Sky Show':'🎆','Emperor Dragon Entry':'🐲','Rose Petal Rain':'🌹','Lightning Storm Entry':'⚡','Royal Crown Entry':'👑','Star Shower Entry':'🌟'};
/* v172: entry preview par sirf purchaser ka apna naam, koi cartoon motif nahi */
function entryBannerArt(name,color,who){return `<span class="entry-banner" style="--bc:${color||'#2563eb'}"><b><span>${esc(who||myDisplayName())}</span><small>${esc(name)}</small></b><i class="entry-banner-shine"></i></span>`;}

/* ===== v218 SVGA real animated items (SVGAStore free pack, licence:
   apni app mein use allowed, file resell/share nahi). Player library
   local vendor hai (public/assets/vendor/, CDN nahi) aur sirf pehli
   zaroorat par lazy-load hoti hai — app start halka rehta hai.
   Grid/list mein static thumb, sirf badi jagah (profile DP, mic seat,
   Mall preview) aur full-screen fx mein animated canvas. ===== */
const SVGA_BY_ID={
 'heart-balloon-sky':{svga:'https://sahil-khan-assets.pages.dev/assets/svga/heart-balloon-sky.svga',thumb:'https://sahil-khan-assets.pages.dev/assets/svga/thumbs/heart-balloon-sky.webp'},
 'blue-crystal-rose':{svga:'https://sahil-khan-assets.pages.dev/assets/svga/blue-crystal-rose.svga',thumb:'https://sahil-khan-assets.pages.dev/assets/svga/thumbs/blue-crystal-rose.webp'},
 'svga-flaming-supercar':{svga:'https://sahil-khan-assets.pages.dev/assets/svga/flaming-supercar-arrival.svga',thumb:'https://sahil-khan-assets.pages.dev/assets/svga/thumbs/flaming-supercar-arrival.webp'},
 'svga-gold-flame-vip-ring':{img:'https://sahil-khan-assets.pages.dev/assets/frames/anim-gold-flame-vip-ring.webp',thumb:'https://sahil-khan-assets.pages.dev/assets/svga/thumbs/gold-flame-vip-ring.webp'}};
const SVGA_BY_NAME={'Heart Balloon Sky':SVGA_BY_ID['heart-balloon-sky'],'Blue Crystal Rose':SVGA_BY_ID['blue-crystal-rose'],
 'Flaming Supercar Arrival':SVGA_BY_ID['svga-flaming-supercar'],'Gold Flame VIP Ring Premium Frame':SVGA_BY_ID['svga-gold-flame-vip-ring']};
function svgaOf(id,name){const it=id&&cat?((cat.mall||[]).find(x=>x.id===id)||(cat.gifts||[]).find(x=>x.id===id)):null;
 if(it&&(it.svga||it.img||it.thumb))return{svga:it.svga||'',thumb:it.thumb||it.img||'',img:it.img||'',audio:it.audio||''};
 return (id&&SVGA_BY_ID[id])||(name&&SVGA_BY_NAME[name])||null;}
let _svgaLibP=null;
function loadSvgaLib(){if(window.SVGA)return Promise.resolve(window.SVGA);
 if(_svgaLibP)return _svgaLibP;
 const one=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.async=true;
  s.onload=()=>res();s.onerror=()=>rej(new Error('svga lib load fail'));document.head.appendChild(s);});
 /* Howler pehle — SVGA embedded audio (aane wali VoltKit files) isi se chalega */
 _svgaLibP=one('https://sahil-khan-assets.pages.dev/assets/vendor/howler.core.min.js?v=254').catch(()=>{})
  .then(()=>one('https://sahil-khan-assets.pages.dev/assets/vendor/svga.min.js?v=254'))
  .then(()=>{if(!window.SVGA)throw new Error('SVGA global missing');return window.SVGA;})
  .catch(e=>{_svgaLibP=null;throw e;});
 return _svgaLibP;}
/* v222: pehle tap par audio unlock — entry/gift ki embedded voice
   bina ruke chale (Android WebView autoplay rokta hai). */
let _skAudioCtx=null,_skSharedAudio=null,_skAudioUnlocked=false;
function _skUnlockAudio(){try{if(window.Howler&&Howler.ctx&&Howler.ctx.state==='suspended')Howler.ctx.resume();}catch(_){}
 try{const AC=window.AudioContext||window.webkitAudioContext;if(AC){if(!_skAudioCtx)_skAudioCtx=new AC();if(_skAudioCtx.state==='suspended')_skAudioCtx.resume();}}catch(_){}
 /* v224: HTMLAudio element ko asal user tap par unlock karo (khamosh wav
    play/pause) — gift send ke async roundtrip ke baad autoplay block hota
    tha, unlocked element par baad mein src badal kar voice chalti hai. */
 if(_skAudioUnlocked)return;
 try{if(!_skSharedAudio)_skSharedAudio=new Audio();
  const au=_skSharedAudio;au.muted=true;
  au.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
  const p=au.play();const done=()=>{try{au.pause();au.removeAttribute('src');au.load();}catch(_){}au.muted=false;_skAudioUnlocked=true;};
  if(p)p.then(done).catch(()=>{au.muted=false;});else done();
 }catch(_){}}
document.addEventListener('pointerdown',_skUnlockAudio,{passive:true});
document.addEventListener('touchend',_skUnlockAudio,{passive:true});
const _svgaItemCache={};
function loadSvgaItem(url){if(_svgaItemCache[url])return _svgaItemCache[url];
 _svgaItemCache[url]=loadSvgaLib().then(SVGA=>new Promise((res,rej)=>{
  const parser=new SVGA.Parser();
  parser.load(assetUrl(url)+'?v='+(String(url).match(/lion-roar|super-bike|couple-dragon|green-supercar|yellow-racing/)?'443':'254'),vi=>res(vi),err=>{try{new SVGA.Parser().load('/'+String(url).replace(/^\//,'')+'?v='+(String(url).match(/lion-roar|super-bike|couple-dragon|green-supercar|yellow-racing/)?'443':'254'),vi=>res(vi),e2=>rej(e2||err||new Error('svga parse fail')));}catch(_){rej(err||new Error('svga parse fail'));}});}))
  .catch(e=>{delete _svgaItemCache[url];throw e;});
 return _svgaItemCache[url];}
const _svgaFramePlayers=new Set();
let _svgaFrameObs=null;
function _svgaDestroyFrame(host){if(!host)return;const pl=host._svgaPlayer;
 try{if(pl)pl.stopAnimation(true);}catch(_){}
 try{if(host._svgaRO){host._svgaRO.disconnect();host._svgaRO=null;}}catch(_){}
 try{host.querySelectorAll('canvas').forEach(c=>{try{if(c._svgaObs)c._svgaObs.disconnect();}catch(_){}c.remove();});}catch(_){}
 const img=host.parentNode&&host.parentNode.querySelector('.svga-frame-thumb');
 if(img)img.style.opacity='';
 host._svgaPlayer=null;host._svgaOn=0;_svgaFramePlayers.delete(host);}
/* v239 FRAME CENTRE ASAL WAJAH (Koni 16:21 PKT: movement par side):
   svgaplayerweb 2.3.2 ka _resize() HAR frame (_update se) canvas.width=
   videoW set karke canvas par inline matrix(scale,0,0,scale,tx,ty)
   transform likhta hai — yehi uska centre hisaab hai. Hamari purani
   CSS/JS transform:none!important + width/height:100% us matrix ko
   maar deti thi, aur canvas par object-fit:contain Android WebView
   mein bharosay wala nahi — kai frame videoSize square bhi nahi
   (VIP8 360x298, VIP5 294x265, floral 342x309), to art square box
   mein phans kar side ghisa dikhta tha, khaas kar movement shuru
   hote hi (thumb centre, canvas side).
   Hal: player ke matrix par bharosa hi nahi. Canvas ka CSS box hum
   khud videoSize ke AspectFit hisaab se px mein set karte hain —
   fitted width/height + left/top=(host-fitted)/2 — transform none.
   Buffer native videoSize rehta hai, art na stretch hota hai na
   side: canvas centre == host centre == DP centre, hamesha.
   Thumb (img, object-fit contain) bhi wohi fitted rect deta hai,
   is liye thumb se canvas par jump bhi nahi. */
/* v240 FRAME BHAAGNA BAND (Koni 16:27 PKT: abhi bhi side bhaag raha).
   Naap saboot (voltkit-src/v240/measure_frames.py, asal SVGA frames
   render karke): Lava VIP6 art hole bilkul centre hai (149.5,149.5 /
   300x300) — art off-centre NAHI. Asal wajah player hai: _resize()
   HAR frame canvas.style.transform=matrix(...) likhta hai, jo hamari
   transform:none!important ko replace kar deta hai; woh matrix
   video-size box + top-left origin ke liye bana hai, hamaray fitted
   centre box par lagte hi art side shift ho jata hai — movement
   shuru = frame bhaaga. Guard 1.2s baad theek karta tha, player
   aglay frame phir bigaad deta tha.
   Hal pakka: MutationObserver canvas style par — player jaisay hi
   transform likhe, paint se pehle (microtask) hum centre wapas
   enforce kar dein. Saath rAF enforce bhi jab tak mounted.
   Kuch files ka ring hole asal mein centre se hata hai (naapa hua,
   teeno sample frames mein consistent) — unka per-file offset
   compensation: canvas itna ulta shift ke hole DP centre par aaye.
   Offset = (holeCentre-videoCentre)/videoSize, fraction mein. */
const _SVGA_HOLE_OFFSET={
 'vip3-ice-crystal-frame':[0,-0.0717],
 'vip4-phoenix-fire-frame':[0,-0.0333],
 'vip7-neon-music-frame':[0,-0.0386],
 'vip8-gold-frame':[-0.01,0],
 'frame-crystal-rose':[0.0717,-0.055],
 'frame-gold-snake':[-0.03,0],
 'vip1-wing-frame':[-0.0067,-0.01]};
function _svgaHoleOffset(host){const u=(host&&host.dataset&&host.dataset.svga)||'';
 const base=u.split('/').pop().replace(/\.svga$/,'');
 return _SVGA_HOLE_OFFSET[base]||[0,0];}
function _svgaEnforceCanvas(host,c){
 const want=host._svgaWant;if(!want)return;
 const st=c.style;
 if(st.getPropertyValue('transform')==='none'&&st.getPropertyPriority('transform')==='important'
   &&st.getPropertyValue('left')===want.left&&st.getPropertyValue('top')===want.top
   &&st.getPropertyValue('width')===want.width&&st.getPropertyValue('height')===want.height)return;
 st.setProperty('position','absolute','important');
 st.setProperty('left',want.left,'important');st.setProperty('top',want.top,'important');
 st.setProperty('right','auto','important');st.setProperty('bottom','auto','important');
 st.setProperty('width',want.width,'important');st.setProperty('height',want.height,'important');
 st.setProperty('margin','0','important');st.setProperty('display','block','important');
 st.setProperty('object-fit','fill','important');
 st.setProperty('transform','none','important');
 st.setProperty('-webkit-transform','none','important');
 st.setProperty('transform-origin','50% 50%','important');}
function _svgaCentreCanvas(host){try{
 const r=host.getBoundingClientRect(),hw=r.width,hh=r.height;
 const vs=host._svgaVideoSize;
 const off=_svgaHoleOffset(host);
 host.querySelectorAll('canvas').forEach(c=>{
  c.classList.add('svga-frame-canvas');
  let cw=hw,ch=hh,l=0,t=0;
  if(vs&&vs.width>0&&vs.height>0&&hw>=8&&hh>=8){
   const s=Math.min(hw/vs.width,hh/vs.height);
   cw=vs.width*s;ch=vs.height*s;l=(hw-cw)/2-off[0]*cw;t=(hh-ch)/2-off[1]*ch;}
  /* % mein set: host size baad mein badle (sheet animation/seat
     patch) to bhi canvas centre host centre par hi rehta hai. */
  const pc=(v,of)=>(Math.round((of>0?v/of*100:0)*1000)/1000)+'%';
  c.style.setProperty('position','absolute','important');
  c.style.setProperty('left',pc(l,hw),'important');c.style.setProperty('top',pc(t,hh),'important');
  c.style.setProperty('right','auto','important');c.style.setProperty('bottom','auto','important');
  c.style.setProperty('width',pc(cw,hw),'important');c.style.setProperty('height',pc(ch,hh),'important');
  c.style.setProperty('margin','0','important');c.style.setProperty('display','block','important');
  c.style.setProperty('object-fit','fill','important');
  c.style.setProperty('transform','none','important');
  c.style.setProperty('-webkit-transform','none','important');
  c.style.setProperty('transform-origin','50% 50%','important');
  host._svgaWant={left:pc(l,hw),top:pc(t,hh),width:pc(cw,hw),height:pc(ch,hh)};
  /* v240: player har frame transform overwrite karta hai — observer
     paint se pehle centre wapas pakka kare, frame bhaag hi nahi sakta */
  if(window.MutationObserver&&!c._svgaObs){
   c._svgaObs=new MutationObserver(()=>_svgaEnforceCanvas(host,c));
   c._svgaObs.observe(c,{attributes:true,attributeFilter:['style']});}
  _svgaEnforceCanvas(host,c);});}catch(_){}}
/* v240 rAF enforce: jab tak koi frame mounted hai, har paint se pehle
   canvas centre check — observer ke saath double pakka, halka kaam */
let _svgaRafOn=0;
function _svgaRafEnforce(){if(_svgaRafOn)return;_svgaRafOn=1;
 const step=()=>{let any=0;
  _svgaFramePlayers.forEach(h=>{if(h.isConnected&&h._svgaPlayer){any=1;
   h.querySelectorAll('canvas').forEach(c=>_svgaEnforceCanvas(h,c));}});
  if(any)requestAnimationFrame(step);else _svgaRafOn=0;};
 requestAnimationFrame(step);}
function _svgaResizeFrame(host){const pl=host&&host._svgaPlayer;if(!pl||!host.isConnected)return;
 _svgaCentreCanvas(host);try{if(pl.resize)pl.resize();}catch(_){}_svgaCentreCanvas(host);}
function _svgaMountFrame(host){
 if(!host||host._svgaOn||!host.isConnected)return;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 if(_svgaFramePlayers.size>=12)return; /* cap: phone lag na ho */
 /* v232: host ka asal size mile baghair mount nahi — size 0 par bana
    canvas baad mein side chipka rehta tha. Size aate hi mount. */
 if(host.clientWidth<8||host.clientHeight<8){
  if(window.ResizeObserver&&!host._svgaWaitRO){
   host._svgaWaitRO=new ResizeObserver(()=>{if(host.clientWidth>=8&&host.clientHeight>=8){
    try{host._svgaWaitRO.disconnect();}catch(_){}host._svgaWaitRO=null;_svgaMountFrame(host);}});
   host._svgaWaitRO.observe(host);}
  else setTimeout(()=>_svgaMountFrame(host),150);
  return;}
 host._svgaOn=1;_svgaFramePlayers.add(host);
 const url=host.dataset.svga;
 loadSvgaItem(url).then(vi=>{
  if(!host.isConnected||!host._svgaOn){_svgaDestroyFrame(host);return;}
  if(vi._skAudios===undefined)vi._skAudios=(vi.audios||[]).slice();
  vi.audios=[]; /* v222 frame hamesha khamosh — loop mein voice nahi */
  host._svgaVideoSize=vi.videoSize||null; /* v239 px-fit centre hisaab */
  const player=new window.SVGA.Player(host);
  player.loops=0;player.clearsAfterStop=false;
  try{player.setContentMode('AspectFit');}catch(_){}
  player.setVideoItem(vi);player.startAnimation();
  host._svgaPlayer=player;
  /* v232 centre pakka: canvas inset:0 (CSS+JS dono), layout ke baad
     resize, aur host size badle (seat patch/re-render/keyboard) to
     ResizeObserver se foran resize — frame side nahi bhagega. */
  _svgaCentreCanvas(host);_svgaRafEnforce();
  requestAnimationFrame(()=>_svgaResizeFrame(host));
  setTimeout(()=>_svgaResizeFrame(host),80);setTimeout(()=>_svgaResizeFrame(host),350);setTimeout(()=>_svgaResizeFrame(host),750); /* v239 layout settle par px-fit centre dobara pakka */
  setTimeout(()=>_svgaResizeFrame(host),1100);
  if(window.ResizeObserver&&!host._svgaRO){
   let _roT=0;
   host._svgaRO=new ResizeObserver(()=>{clearTimeout(_roT);
    _roT=setTimeout(()=>_svgaResizeFrame(host),60);});
   host._svgaRO.observe(host);}
  const img=host.parentNode&&host.parentNode.querySelector('.svga-frame-thumb');
  if(img)img.style.opacity='0';
 }).catch(()=>{host._svgaOn=0;_svgaFramePlayers.delete(host);/* thumb waisa hi dikhta rahega */});}
function scanSvgaFrames(){return;/* v242 audit: frame player khatam, sab animated WebP/static img centre */const hosts=document.querySelectorAll('.svga-frame-host[data-svga]');
 if(!hosts.length)return;
 if(!_svgaFrameObs&&window.IntersectionObserver){
  _svgaFrameObs=new IntersectionObserver(es=>{for(const en of es){
   if(en.isIntersecting)_svgaMountFrame(en.target);
   else if(en.target._svgaPlayer)_svgaDestroyFrame(en.target); /* screen se bahar = band, CPU bacha */
  }},{rootMargin:'80px'});}
 hosts.forEach(h=>{if(h._svgaSeen)return;h._svgaSeen=1;
  if(_svgaFrameObs)_svgaFrameObs.observe(h);else _svgaMountFrame(h);});
 /* re-render par purane disconnected players saaf */
 _svgaFramePlayers.forEach(h=>{if(!h.isConnected)_svgaDestroyFrame(h);});
 _svgaFrameGuardStart();}
/* v232 centre guard: thodi der baad frame side chala jata tha (Koni).
   Har 1.2s mounted frame ko resize/centre karo, aur jo frame screen par
   hai lekin player atka/gayab hai use dobara mount karo. Halka kaam hai,
   sirf mounted hosts (cap 12) par chalta hai. */
let _svgaGuardTimer=null;
function _svgaFrameGuardStart(){if(_svgaGuardTimer)return;
 _svgaGuardTimer=setInterval(()=>{
  _svgaFramePlayers.forEach(h=>{
   if(!h.isConnected){_svgaDestroyFrame(h);return;}
   if(h._svgaPlayer)_svgaResizeFrame(h);});
  document.querySelectorAll('.svga-frame-host[data-svga]').forEach(h=>{
   if(h._svgaOn||h._svgaPlayer)return;
   const r=h.getBoundingClientRect();
   if(r.width>=8&&r.bottom>-80&&r.top<innerHeight+80)_svgaMountFrame(h);});
 },1200);}

/* v233 frame sway BAND (Koni 15:40: hila to side bhag gaya): frame static
   centre, sirf shining glow + dragon fire flicker. Purana v230 working note:
   Golden Dragon ke munh se chhoti aag nikle. Flame original SVG hai,
   munh frame ke upar-right (x~61%, y~14%) par hai, aag left ki taraf. */
const DRAGON_FIRE_IDS=['frame-pretty-golden-dragon'];
function frameFireHtml(fr){
 if(!fr||DRAGON_FIRE_IDS.indexOf(fr.id)<0)return '';
 return `<i class="vfr-fire" aria-hidden="true"><svg viewBox="0 0 64 32" preserveAspectRatio="none"><defs><linearGradient id="vfrFireG" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff7cc"/><stop offset=".35" stop-color="#fbbf24"/><stop offset=".7" stop-color="#f97316"/><stop offset="1" stop-color="#dc2626" stop-opacity=".15"/></linearGradient></defs><path class="vfr-flame f-out" fill="url(#vfrFireG)" d="M63 16 C50 8 38 6 26 10 C16 13 7 12 1 7 C6 14 5 18 1 25 C9 21 17 23 27 21 C40 19 52 22 63 16 Z"/><path class="vfr-flame f-mid" fill="#fb923c" opacity=".9" d="M62 16 C52 11 42 10 33 13 C25 15 17 15 10 12 C14 16 14 18 10 21 C18 19 26 20 35 19 C46 18 55 19 62 16 Z"/><path class="vfr-flame f-core" fill="#fef3c7" d="M61 16 C54 13 46 13 39 15 C33 16 27 16 22 14 C25 16 25 17 22 19 C29 18 36 18 44 18 C51 18 57 17 61 16 Z"/></svg><i class="vfr-ember e1"></i><i class="vfr-ember e2"></i><i class="vfr-ember e3"></i></i>`;}
const BIG_FRAME_CLS={'frame-vip7-phoenix':' vfr-big vfr-big-vip7phoenix','frame-welcome-2027':' vfr-big vfr-big-welcome2027','frame-happy-new-year-2027':' vfr-big vfr-big-happy2027','frame-admin-royal':' vfr-big vfr-big-admin','frame-top-agency':' vfr-big vfr-big-topagency','frame-country-manager':' vfr-big vfr-big-country','frame-ceo-royal':' vfr-big vfr-big-ceo','frame-official-royal':' vfr-big vfr-big-official'}; /* v383/v386 hole chhota frame — per-frame big wrap, sirf ye teen */
function frameWrapCls(fr){return 'vip-frame-real premium-frame vfr-working'+(fr&&DRAGON_FIRE_IDS.indexOf(fr.id)>=0?' vfr-dragon':'')+((fr&&BIG_FRAME_CLS[fr.id])||'');}

function svgaFrameHtml(fr,big){
 /* v241 RADICAL: frame player khatam. Animated WebP img, movement
    tasveer ke andar, position static centre (Cherry Blossom/Dragon
    wala pakka system) — frame side bhaag hi nahi sakta. */
 const src=fr.img||fr.thumb;
 return `<span class="${frameWrapCls(fr)} pf-12 svga-frame-wrap" aria-hidden="true"><img class="svga-frame-thumb anim-frame-img" src="${assetUrl(src)}?v=254" alt="" loading="lazy" decoding="async" onerror="this.parentNode.style.display='none'"><i class="vfr-shine"></i>${frameFireHtml(fr)}</span>`;
}
const SEAT_ICON={'Golden Ring':'🟡','Fire Ring':'🔥','Ice Ring':'❄️','Rainbow Ring':'🌈','Dragon Ring':'🐲','Flower Ring':'🌸'};
function seatRingArt(name,color){return `<span class="seat-ring-art" style="--bc:${color||'#f59e0b'}"><i class="seat-ring-spin"></i><b>${SEAT_ICON[name]||'🎤'}</b></span>`;}
function art(name,cat='',id='',color=''){const _sv=svgaOf(id,name);if(_sv&&_sv.thumb)return `<span class="art art-img art-svga"><img src="${assetUrl(_sv.thumb)}?v=254" alt="" loading="lazy" decoding="async"></span>`;const gi=GIFT_IMG[name],ei=ENTRY_IMG[name];if(GIFT_THEME_IMG[name])return `<span class="art art-img"><img src="https://sahil-khan-assets.pages.dev/assets/themes/${GIFT_THEME_IMG[name]}.webp" alt="${esc(name)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='https://sahil-khan-assets.pages.dev/assets/gifts/grand-wedding.webp'"></span>`;
 if(cat==='Mic Seat Effects')return seatRingArt(name,color);
 if(cat==='Chat Bubbles')return bubbleArt(name,color);
 if(cat==='Entrance')return entryBannerArt(name,color);
 if(cat==='Frame'){const pf=PREMIUM_FRAMES.indexOf(id);return `<span class="art art-frame-hd${pf>=0?' premium-art pf-'+(pf+1):''}"><img loading="lazy" decoding="async" src="https://sahil-khan-assets.pages.dev/assets/frames/frame-mall-${esc(id)}.webp?v=254" alt="" onerror="if(!this.dataset.r){this.dataset.r=1;this.src='https://sahil-khan-assets.pages.dev/assets/frames/frame-mall-${esc(id)}.webp?v=254r'+Date.now()}"></span>`;}
 if(id&&MALL_IMG[id])return `<span class="art art-img"><img src="https://sahil-khan-assets.pages.dev/assets/${MALL_IMG[id]}.webp" alt="${esc(name)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='https://sahil-khan-assets.pages.dev/assets/gifts/palace.webp'"></span>`;
 if(gi)return `<span class="art art-img"><img src="https://sahil-khan-assets.pages.dev/assets/gifts/${gi}.webp" alt="${esc(name)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='https://sahil-khan-assets.pages.dev/assets/gifts/palace.webp'"></span>`;
 if(ei&&(cat==='Car'||cat==='Entrance'||cat==='entry'))return `<span class="art art-img"><img decoding="async" src="https://sahil-khan-assets.pages.dev/assets/entry/${ei}.webp" alt="" loading="lazy"></span>`;
 if(cat==='cat')return `<span class="art art-img"><img decoding="async" src="https://sahil-khan-assets.pages.dev/assets/gifts/bunny.webp" alt="" loading="lazy"></span>`;
 if(cat)return `<span class="art art-img"><img src="https://sahil-khan-assets.pages.dev/assets/${keywordImg(name)}.webp" alt="${esc(name)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='https://sahil-khan-assets.pages.dev/assets/gifts/palace.webp'"></span>`;
 const k=artKind(name+' '+cat);let h=0;for(const c of String(name))h=(h*31+c.charCodeAt(0))%997;
 const pal=PALETTES[h%PALETTES.length];
 return `<span class="art" style="--a1:${pal[0]};--a2:${pal[1]}"><span class="art-ring"></span>${icon(k,'art-ic')}<i class="art-spark s1"></i><i class="art-spark s2"></i></span>`;}
/* v139 Koni: double/triple same-DP gifts panel mein kabhi na dikhen —
   server catalog dedupe ho chuka, ye render guard bhi hai (purana cached
   catalog / Recently Used / Bag mein bhi ek DP = ek gift). Pyara Song 1-4
   alag video gifts hain aur Celebrity har bande ka apna gift hai — in par
   DP-dedupe nahi, sirf id/name dedupe. */
function giftDpKey(g){const n=(g&&g.name)||'';if(g&&g.thumb)return g.thumb;if(SVGA_BY_NAME[n])return SVGA_BY_NAME[n].thumb;
 if(GIFT_THEME_IMG[n])return'themes/'+GIFT_THEME_IMG[n];
 if(GIFT_IMG[n])return'gifts/'+GIFT_IMG[n];
 return keywordImg(n);}
function dedupeGifts(list){const ids=new Set(),names=new Set(),dps=new Set(),out=[];
 for(const g of list||[]){if(!g)continue;
  const id=String(g.id||''),nm=String(g.name||'').toLowerCase(),dp=giftDpKey(g);
  const dpExempt=/^pyara-song/.test(id)||g.cat==='Celebrity'; /* v169 style gifts khatam */
  if((id&&ids.has(id))||(nm&&names.has(nm))||(!dpExempt&&dps.has(dp)))continue;
  if(id)ids.add(id);if(nm)names.add(nm);if(!dpExempt)dps.add(dp);out.push(g);}
 return out;}
function crest(tier,label){const cols=[,'#94a3b8','#34d399','#cbd5e1','#f59e0b','#a78bfa','#e2e8f0','#facc15','#38bdf8'];
 const c=cols[tier]||'#facc15';
 return `<span class="crest" style="--cc:${c}"><svg viewBox="0 0 64 64" aria-hidden="true">
 <path d="M10 18l2.2 5 5.3.8-3.9 3.7 1 5.2L10 30.2l-4.6 2.5 1-5.2-3.9-3.7 5.3-.8zM54 18l2.2 5 5.3.8-3.9 3.7 1 5.2L54 30.2l-4.6 2.5 1-5.2-3.9-3.7 5.3-.8z" fill="${c}"/>
 <path d="M32 6l16 6v16c0 13-7 22-16 27C23 50 16 41 16 28V12z" fill="url(#cg${tier})" stroke="${c}" stroke-width="2.5"/>
 <defs><linearGradient id="cg${tier}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b0764"/><stop offset="1" stop-color="#12081f"/></linearGradient></defs>
 <path d="M32 15l3 7 7 1-5 5 1.2 7L32 31.5 25.8 35 27 28l-5-5 7-1z" fill="${c}"/>
 <text x="32" y="50" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">${label}</text></svg></span>`;}
const coinIc=()=>icon('coin','ic gold-ic'),gemIc=()=>icon('gem','ic gem-ic');
function displayUser(u){if(!u)return u;const uid=u.userId||u.id;
 /* Owner identity lives on the claimed email account. Free-tier resets / Guest
    sessions lose it server-side, so on the owner's own device (sk_owner token
    saved at claim) his seat still shows his DP + OWNER/VIP7/SVIP8 instead of
    a bare Guest initial. Visual only; server permissions unchanged. */
 /* Sirf asal Owner account (server role) ko Owner identity — kisi aur ID par
    Owner ka naam/DP/VIP7/SVIP8 kabhi nahi, chahe device par purana token ho. */
 if(me&&uid===me.id&&me.role==='owner')
  return {...u,role:'owner',vip:7,svip:8,name:'Sahil Khan',displayId:'1111',equipped:{...(me.equipped||{}),...(u.equipped||{})},picture:OWNER_DP,customDp:false};
 return u;}
const DEFAULT_DP='data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset=".55" stop-color="#f59e0b"/><stop offset="1" stop-color="#b45309"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/><circle cx="100" cy="78" r="36" fill="#fff7e0"/><path d="M28 200c8-44 38-64 72-64s64 20 72 64Z" fill="#fff7e0"/><text x="100" y="192" text-anchor="middle" font-size="17" font-weight="800" fill="#92400e">YOUR DP</text></svg>`);
const ownDpSrc=()=>!me?DEFAULT_DP:(displayUser(me).role==='owner'?OWNER_DP:(me.picture||DEFAULT_DP));
const VIP_FRAME_COLS=['#d97706','#38bdf8','#f59e0b','#c084fc','#60a5fa','#22c55e','#ffd700'];
const SVIP_FRAME_COLS=['#94a3b8','#22c55e','#cbd5e1','#f59e0b','#a78bfa','#e2e8f0','#facc15','#38bdf8'];
const PREMIUM_FRAMES=['svga-gold-flame-vip-ring','frame-pretty-cherry-blossom','frame-pretty-royal-flame','frame-pretty-golden-dragon','frame-pretty-ice-crystal','frame-pretty-royal-red-gold','frame-pretty-starry-moon','frame-pretty-diamond-crystal','frame-pretty-neon-ring','frame-vip8-gold','frame-animated-floral','frame-crystal-rose','frame-gold-snake','frame-crystal-aurora','frame-solar-phoenix','frame-celestial-sovereign','frame-cyber-cat','frame-neon-orbit','frame-glacial-serpent','frame-obsidian-inferno'];
/* v219 VIP1-8 animated badge frames — free SVGA, har level alag rang/design.
   Profile + mic seat animated, chat/list static thumb (avatarHtml decide karta hai).
   Note: VIP1 frame par SVIP1 plate, VIP3/VIP4 par 2027 text baked hai — Koni confirm karega. */
const VIP_BADGE_FRAMES={1:{slug:'vip1-wing-frame',color:'#38bdf8'},2:{slug:'vip2-neon-crystal-frame',color:'#a78bfa'},
3:{slug:'vip3-ice-crystal-frame',color:'#7dd3fc'},4:{slug:'vip4-phoenix-fire-frame',color:'#f97316'},
5:{slug:'vip5-water-pearl-frame',color:'#f9a8d4'},6:{slug:'vip6-lava-ring-frame',color:'#ef4444'},
7:{slug:'vip7-neon-music-frame',color:'#e879f9'},8:{slug:'vip8-gold-frame',color:'#ffd700'}};
function vipBadgeFrame(lv){const b=VIP_BADGE_FRAMES[Math.max(1,Math.min(8,lv))];if(!b)return null;
 const fromCat=cat&&cat.vipFrames&&cat.vipFrames[String(Math.max(1,Math.min(8,lv)))];
 return{color:b.color,name:'VIP'+Math.max(1,Math.min(8,lv))+' Frame',bought:false,kind:'VIP',lv:Math.max(1,Math.min(8,lv)),
  img:(fromCat&&fromCat.img)||('https://sahil-khan-assets.pages.dev/assets/frames/anim-'+b.slug+'.webp'),thumb:(fromCat&&fromCat.thumb)||('https://sahil-khan-assets.pages.dev/assets/svga/thumbs/'+b.slug+'.webp')};}
function frameInfo(u){if(!u)return null;const eq=u.equipped||{};if(eq.frameOff)return null;
 /* Worn premium Mall frame sab se upar — VIP badge frame usay nahi dabayega */
 if(eq.Frame){const item=cat&&cat.mall?cat.mall.find(x=>x.id===eq.Frame&&x.cat==='Frame'):null;
  if(item){const _s=svgaOf(eq.Frame,item.name);
   return{color:item.color||'#ffd700',name:item.name,id:eq.Frame,bought:true,premium:PREMIUM_FRAMES.indexOf(eq.Frame)+1||1,
    thumb:_s&&_s.thumb,img:item.img||(_s&&_s.img)||''};}
  /* purana equipped frame catalog se gaya (cached user) — gold flame fallback, app toote nahi */
  return{color:'#f59e0b',name:'Gold Flame VIP Ring Premium Frame',id:'svga-gold-flame-vip-ring',bought:true,premium:1,
   img:'https://sahil-khan-assets.pages.dev/assets/frames/anim-gold-flame-vip-ring.webp',thumb:'https://sahil-khan-assets.pages.dev/assets/svga/thumbs/gold-flame-vip-ring.webp'};}
 /* Auto VIP/SVIP badge: level = max(VIP,SVIP) cap 8. Owner/Muskan SVIP8 = VIP8 gold frame. */
 const vf=String(eq['VIP Frame']||'');const m=/^(VIP|SVIP)([1-8])$/.exec(vf);
 const lv=Math.max(u.vip||0,u.svip||0,m?+m[2]:0);
 if(lv>0)return vipBadgeFrame(lv);
 if(u.role==='owner')return vipBadgeFrame(8);
 return null;}

/* v79 REAL frame asset — photographic crown + beveled metallic gold ring,
   faceted gems, engraved banner (public/assets/frames/frame-vipN/svipN.webp,
   transparent centre). Flat SVG frame Koni ne reject kiya: fake lagta tha.
   CSS sparkles + glow pulse se movement/shine aata hai. */
function vipFrameArt(kind,lv,color){return svgaFrameHtml(vipBadgeFrame(lv),true);}
/* v331 VIP page: sirf usi level ka apna shining frame — VIP7 par sirf
   anim-vip7-neon-music-frame, koi equipped/Mall/SVIP frame nahi, centre lock. */
function ownVipFrameArt(lv){const L=Math.max(1,Math.min(7,lv)),b=VIP_BADGE_FRAMES[L];
 return `<span class="vip-frame-real premium-frame vfr-working pf-12 svga-frame-wrap vip331-own-frame" data-vip-frame="${L}" aria-hidden="true"><img class="svga-frame-thumb anim-frame-img" src="${assetUrl('assets/frames/anim-'+b.slug+'.webp')}?v=333" alt="" loading="lazy" decoding="async" onerror="this.parentNode.style.display='none'"><i class="vfr-shine"></i></span>`;}
function avatarHtml(u0,cls='avatar'){const u=displayUser(u0);let fr=frameInfo(u);
 /* v405: light mobile par room/chhote avatar static thumb, profile animated */
 if(fr&&lagLightMobile()&&!/user-profile-av|frame-preview-av|frame-sheet-av|pro-host-av/.test(cls) /* v408 host frame animated transparent, static thumb DP cover na kare */){
  if(fr.thumb&&fr.thumb!==fr.img)fr={...fr,img:fr.thumb};}
 const fc=fr?` worn-frame${fr.bought?' bought-frame':''}${fr.kind?' vip-frame-live':''}" style="--fc:${fr.color}" title="${esc(fr.name)}`:'';
 const deco=fr?((fr.img||fr.svga)?svgaFrameHtml(fr,true):fr.bought?`<span class="${frameWrapCls(fr)}${fr.premium?' pf-'+fr.premium:''}" aria-hidden="true"><img src="https://sahil-khan-assets.pages.dev/assets/frames/frame-mall-${esc(fr.id)}.webp?v=254" alt="" loading="lazy" decoding="async" onerror="this.parentNode.style.display='none'"><i class="vfr-shine"></i>${frameFireHtml(fr)}<i class="vfr-spark s1"></i><i class="vfr-spark s2"></i><i class="vfr-spark s3"></i></span>`
  :fr.kind?vipFrameArt(fr.kind,fr.lv,fr.color)
  :'<i class="frame-gem-live"></i><i class="frame-spark-live s1"></i><i class="frame-spark-live s2"></i>'):'';
 const _uid=esc(String((u&&(u.id||u.userId))||''));
 if(u&&u.role==='owner')return `<span class="${cls} dp-frame${fc}" data-av-uid="${_uid}"><img src="${OWNER_DP}" alt="Sahil Khan" loading="lazy" decoding="async">${deco}</span>`;
 if(u&&u.picture)return `<span class="${cls} dp-frame${fc}" data-av-uid="${_uid}"><img src="${esc(u.picture)}" alt="" loading="lazy" decoding="async">${deco}</span>`;
 const ch=esc(String((u&&u.name)||'S').trim().charAt(0).toUpperCase()||'S');
 return `<span class="${cls} initial-av${fc}" data-av-uid="${_uid}">${ch}${deco}</span>`;}

const coins=()=>me?(me.coins==='∞'?'∞':Number(me.coins).toLocaleString()):'0';
function lvBadge(u0){const u=displayUser(u0)||{};return `<span class="badge lv-badge" title="Level">Lv${u.level||0}</span> `;}

/* v337 Tribe shining agency badge: design purchase wali Tribe ke har
   member par chamakta badge — pehchan kis agency ka banda hai.
   Owner = khususi Sahil Royal colour. */
const TRIBE_DESIGN_FALLBACK={'sahil-royal':{name:'Sahil Royal',colors:['#2e1065','#a21caf','#f59e0b'],glow:'rgba(232,121,249,.95)',text:'#fff7cc'},
'royal-gold':{name:'Royal Gold',colors:['#92400e','#f59e0b','#fff7cc'],glow:'rgba(255,190,0,.95)',text:'#451a03'},
'emerald-shine':{name:'Emerald Shine',colors:['#064e3b','#10b981','#a7f3d0'],glow:'rgba(52,211,153,.95)',text:'#ecfdf5'},
'sapphire-shine':{name:'Sapphire Shine',colors:['#172554','#2563eb','#7dd3fc'],glow:'rgba(56,189,248,.95)',text:'#eff6ff'},
'ruby-shine':{name:'Ruby Shine',colors:['#4c0519','#e11d48','#fda4af'],glow:'rgba(251,113,133,.95)',text:'#fff1f2'},
'violet-shine':{name:'Violet Shine',colors:['#3b0764','#7c3aed','#e9d5ff'],glow:'rgba(167,139,250,.95)',text:'#faf5ff'},
'rose-diamond':{name:'Rose Diamond',colors:['#500724','#ec4899','#fbcfe8'],glow:'rgba(244,114,182,.95)',text:'#fdf2f8'}};
function tribeDesignOf(t){if(!t)return null;return t.design||TRIBE_DESIGN_FALLBACK[t.designKey]||null;}
function tribeVars(d){const cs=(d&&d.colors)||['#3b0764','#7c3aed','#f59e0b'];
 return `--t1:${cs[0]};--t2:${cs[1]||cs[0]};--t3:${cs[2]||cs[1]||cs[0]};--tg:${(d&&d.glow)||'rgba(255,190,0,.9)'};--tt:${(d&&d.text)||'#fff'}`;}
const TRIBE_SHIELD='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5l8-3zm0 3.2L6.5 7.3V11c0 3.9 2.4 7.3 5.5 8.7 3.1-1.4 5.5-4.8 5.5-8.7V7.3L12 5.2z"/><path d="M12 7l1.6 3.2 3.5.5-2.5 2.5.6 3.5L12 15l-3.2 1.7.6-3.5-2.5-2.5 3.5-.5L12 7z"/></svg>';
function tribeBadgeHtml(u0,cls){const u=displayUser(u0)||{};const t=u.tribe||(u.role==='owner'?{name:'Sahil Khan Tribe',designKey:'sahil-royal',ownerSpecial:true,level:100,levelMax:100,levelFull:true}:null);
 const d=tribeDesignOf(t);if(!t||!d)return'';
 return `<span class="tribe337-badge${t.ownerSpecial?' tribe337-owner':''}${cls?' '+cls:''}" style="${tribeVars(d)}" title="Tribe / Agency: ${esc(t.name)} • ${esc(d.name||'')} • Tribe Lv${t.level||1}/${t.levelMax||100}${t.levelFull?' MAX':''}">${TRIBE_SHIELD}<b>${esc(t.name)}</b><em class="tribe339-lv${t.levelFull?' tribe340-max':''}">Lv${t.level||1}${t.levelFull?' MAX':'/'+(t.levelMax||100)}</em></span>`;}
/* v341 har bande ki profile ke neeche uski Tribe pehchan: wahi design
   colour jo Tribe par laga hai, pretty shining strip mein. */
function tribeProfileStrip(u0){const u=displayUser(u0)||{};const t=u.tribe||(u.role==='owner'?{name:'Sahil Khan Tribe',designKey:'sahil-royal',ownerSpecial:true,level:100,levelMax:100,levelFull:true}:null);
 const d=tribeDesignOf(t);if(!t||!d)return'';
 return `<button type="button" class="tribe341-under${t.ownerSpecial?' tribe341-owner':''}" style="${tribeVars(d)}" onclick="openTribe()" title="Tribe / Agency pehchan: ${esc(t.name)}"><span class="tribe341-label">TRIBE / AGENCY</span>${tribeBadgeHtml(u,'tribe341-badge')}<span class="tribe341-design">${esc(d.name||'Shining Design')}</span></button>`;}
function badges(u0){const u=displayUser(u0)||{};return `${lvBadge(u)}${u.role==='owner'?`<span class="badge owner-badge">${icon('crown','ic sm')} OWNER</span> `:''}${u.coOwner||u.displayId==='1003'?'<span class="badge coowner-badge">💎 CO-OWNER</span> ':''}${u.vip?`<span class="badge">VIP${u.vip}</span> `:''}${u.svip?`<span class="badge">SVIP${u.svip}</span>`:''}${cpBadge(u.cp)}`;}

/* ===== CP (Couple Partner) — dil level ke saath evolve hota hai (Koni) =====
   Lv1 chhota pink dil -> Lv3 red shining -> Lv5 gold kinari ->
   Lv7 par (wings) wala dil -> Lv10 royal diamond/gold winged heart MAX.
   Ye winged HEART hai, DP wala patta frame nahi (woh v76 mein khatam). */
const CP_HEART_SIZES=[0,34,38,42,46,52,56,62,68,76,86];
/* v85 REAL winged heart (Koni: cartoon dil khatam): glossy 3D heart asset +
   alag left/right feathered wings jo sach mein flap karte hain, crown Lv10,
   shine sweep + sparkles. Lv<5 wings nahi, Lv5+ wings, Lv9 gem, Lv10 crown. */
function cpHeartSvg(lv,px){lv=Math.max(1,Math.min(10,lv||1));
 const size=px||CP_HEART_SIZES[lv];
 const wings=lv>=5?`<img loading="lazy" decoding="async" class="cp-wing wl" src="https://sahil-khan-assets.pages.dev/assets/cp-wing-left.webp?v=85" alt=""><img loading="lazy" decoding="async" class="cp-wing wr" src="https://sahil-khan-assets.pages.dev/assets/cp-wing-right.webp?v=85" alt="">`:'';
 const crown=lv>=10?`<img loading="lazy" decoding="async" class="cp-crown" src="https://sahil-khan-assets.pages.dev/assets/cp-crown.webp?v=85" alt="">`:'';
 const gem=lv>=9?`<i class="cp-gem"></i>`:'';
 return `<span class="cp-heart lv${lv}" style="width:${size}px;height:${Math.round(size*.96)}px" title="CP Lv${lv}${lv>=10?' MAX':''}">${wings}<img loading="lazy" decoding="async" class="cp-heart-img" src="https://sahil-khan-assets.pages.dev/assets/cp-heart.webp?v=85" alt="">${crown}${gem}<i class="cp-shine"></i><i class="cp-heart-spark s1"></i><i class="cp-heart-spark s2"></i><i class="cp-heart-spark s3"></i></span>`;}
function cpBadge(cp){if(!cp)return'';
 return `<span class="badge cp-badge" title="CP partner hai">💞 CP Lv${cp.level||1}${cp.level>=10?' MAX':''}</span> `;}
function cpToast(d){const cp=d&&d.cp;if(!cp)return;
 if(cp.partner&&cp.levelUp)setTimeout(()=>toast('💞 CP Level Up! Lv'+cp.levelUp.from+' → Lv'+cp.levelUp.to+(cp.levelUp.to>=10?' MAX 👑':'')+' — dil aur bada, aur shining!'),600);
 else if(cp.partner)setTimeout(()=>toast('💞 CP intimacy badhi — CP Lv'+cp.level+' • '+Number(cp.points||0).toLocaleString()+' pts'),600);
 else if(cp.cpGift)setTimeout(()=>toast('💞 CP gift gaya — CP level sirf apne CP partner ko gift karne se badhta hai'),600);}
/* v83 bottom nav: real premium 3D gold icons (original SVG, glossy bevel look) */
function navIcon(kind){
 const g='nvg-'+kind;
 const defs=`<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#fff7d6"/><stop offset=".32" stop-color="#ffe27a"/>
  <stop offset=".58" stop-color="#f5b301"/><stop offset=".82" stop-color="#b45309"/>
  <stop offset="1" stop-color="#fbbf24"/></linearGradient>
  <linearGradient id="${g}d" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#7c2d12"/><stop offset="1" stop-color="#451a03"/></linearGradient>
  <radialGradient id="${g}r" cx=".35" cy=".3" r=".85">
  <stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#fde68a"/>
  <stop offset="1" stop-color="#d97706"/></radialGradient></defs>`;
 const gloss=`<ellipse cx="17" cy="10" rx="11" ry="5.5" fill="#ffffff" opacity=".38" transform="rotate(-14 17 10)"/>`;
 const spark=`<path d="M40 6l1.4 3.6L45 11l-3.6 1.4L40 16l-1.4-3.6L35 11l3.6-1.4z" fill="#fffbe6"/>`;
 let body='';
 if(kind==='home')body=`<path d="M24 5l17 15h-5.5V42a2.5 2.5 0 0 1-2.5 2.5H15A2.5 2.5 0 0 1 12.5 42V20H7z" fill="url(#${g})" stroke="#7c2d12" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M24 5l17 15h-5.5L24 10.5 12.5 20H7z" fill="#fff3c4" opacity=".65"/>
  <rect x="20" y="30" width="8" height="14.5" rx="3.5" fill="url(#${g}d)"/>
  <circle cx="26.2" cy="37.5" r="1.3" fill="#ffe27a"/><rect x="31" y="11" width="5" height="8" rx="1.2" fill="url(#${g})" stroke="#7c2d12" stroke-width="1.2"/>`;
 else if(kind==='games')body=`<path d="M13 14h22a11 11 0 0 1 10.8 13.1c-.7 4.4-3.7 7.4-7.4 7.4-2.6 0-4.5-1.2-6.3-3.4H15.9c-1.8 2.2-3.7 3.4-6.3 3.4-3.7 0-6.7-3-7.4-7.4A11 11 0 0 1 13 14z" fill="url(#${g})" stroke="#7c2d12" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M15 19v9M10.5 23.5h9" stroke="#451a03" stroke-width="3.4" stroke-linecap="round"/>
  <circle cx="33.5" cy="20.5" r="2.7" fill="#e11d48" stroke="#fff7d6" stroke-width="1"/><circle cx="38.5" cy="25.5" r="2.7" fill="#0284c7" stroke="#fff7d6" stroke-width="1"/>
  <circle cx="28.5" cy="25.5" r="2.7" fill="#059669" stroke="#fff7d6" stroke-width="1"/>`;
 else if(kind==='messages')body=`<path d="M9 8h30a4 4 0 0 1 4 4v17a4 4 0 0 1-4 4H20l-9.5 8v-8H9a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z" fill="url(#${g})" stroke="#7c2d12" stroke-width="1.6" stroke-linejoin="round"/>
  <circle cx="15" cy="20.5" r="3" fill="#451a03"/><circle cx="24" cy="20.5" r="3" fill="#7c2d12"/><circle cx="33" cy="20.5" r="3" fill="#451a03"/>`;
 else if(kind==='wallet')body=`<rect x="5" y="13" width="38" height="27" rx="5" fill="url(#${g})" stroke="#7c2d12" stroke-width="1.6"/>
  <path d="M5 18a5 5 0 0 1 5-5h27v6H10a5 5 0 0 0-5 5z" fill="#fff3c4" opacity=".55"/>
  <path d="M30 24h13v10H30a5 5 0 0 1 0-10z" fill="url(#${g}d)"/>
  <circle cx="34.5" cy="29" r="2.6" fill="url(#${g}r)" stroke="#ffe27a" stroke-width="1"/>
  <circle cx="14" cy="29" r="4.6" fill="url(#${g}r)" stroke="#92400e" stroke-width="1.2"/>
  <path d="M14 26.2v5.6M15.8 27.4c-.5-.7-3-.7-3.5 0-.6.9.3 1.4 1.7 1.8 1.4.4 2.3.9 1.7 1.8-.5.7-3 .7-3.5 0" fill="none" stroke="#92400e" stroke-width="1.2" stroke-linecap="round"/>`;
 else body=`<circle cx="24" cy="16.5" r="9.5" fill="url(#${g}r)" stroke="#7c2d12" stroke-width="1.6"/>
  <path d="M6.5 43c1.8-9 8.6-13.5 17.5-13.5S40.7 34 42.5 43a2.5 2.5 0 0 1-2.5 3H9a2.5 2.5 0 0 1-2.5-3z" fill="url(#${g})" stroke="#7c2d12" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M19 31.5l5 5 5-5-1.8-2.4h-6.4z" fill="url(#${g}d)"/>`;
 return `<svg class="nav-svg" viewBox="0 0 48 48" aria-hidden="true">${defs}${body}${gloss}${spark}</svg>`;}
function nav(){return `<nav class="bottomnav">${[['home',t('home')],['games',t('games')],['messages','Chat'],['wallet',t('wallet')],['profile',t('profile')]]
 .map(x=>`<button class="${view===x[0]?'on':''}" onclick="go('${x[0]}')" aria-label="${x[1]}"><span class="nav-ic">${navIcon(x[0])}</span><span class="nav-lb">${x[1]}</span>${x[0]==='messages'?dmBadgeHtml():''}</button>`).join('')}</nav>`;}

/* ---- Back option har jagah: room / chat / profile / pages / sheet ---- */
let navStack=[];
function pushNav(){const cur=room&&!window._roomKept?'room':view;if(navStack[navStack.length-1]!==cur)navStack.push(cur);if(navStack.length>24)navStack.shift();}
function syncBackBtn(){armBackTrap();let b=$('global-back');if(!b){b=document.createElement('button');b.id='global-back';b.className='global-back';
  b.innerHTML='‹ <span>Back</span>';b.setAttribute('aria-label','Back');b.onclick=()=>goBack();document.body.appendChild(b);}
 const sheetOpen=$('sheet')&&!$('sheet').hidden;
 /* v196 Koni: room ke top par Back button bilkul nahi — host profile/
    frame ke upar aa raha tha. Room se bahar three-dot menu ka Exit hai;
    baaki pages/sheet par Back waisa hi rahega. */
 const inRoom=!!(room&&(view==='room'||view==='games'||window._roomKept)); /* v311: room games sheet par bhi Back host card par nahi aayega */
 b.classList.toggle('in-room',inRoom);
 b.hidden=inRoom||!(me&&(sheetOpen||!['home','messages','chat','room'].includes(view)));}
/* v210 Koni: back par haath lag jaye to ID room/mic se LEFT nahi hogi.
   Phone/APK back ke liye history sentinel: WebView canGoBack sach hota
   hai, back app band/leave nahi karta, popstate yahan aata hai aur hum
   dobara sentinel laga dete hain. Room mein back = Keep (screen home,
   ID wahi mic seat par, voice/SSE zinda, upar wale button se wapas).
   Left sirf three-dot menu ke Exit se hoga. */
let _backTrapArmed=false;
function armBackTrap(){if(_backTrapArmed||!me)return;try{history.pushState({skBack:1},'',location.href);_backTrapArmed=true;}catch(_){}}
window.addEventListener('popstate',()=>{_backTrapArmed=false;
 const sh=$('sheet');
 if(me&&(room||window._keptRoomId||window._emojiPanelOpen||(sh&&!sh.hidden)||view!=='home'))armBackTrap();
 goBack();});
window.goBack=async()=>{if(window._emojiPanelOpen){closeEmojiPanel();return;}const sh=$('sheet');if(sh&&!sh.hidden){closeSheet();syncBackBtn();return;}
 if(document.querySelector('.room-menu-backdrop')){closeRoomMenu();return;}
 if(window._seatMenu!=null){window.chatExpandTap=()=>{const c=$('chat');if(!c)return;const on=c.classList.toggle('chat-expanded');if(on)chatScrollBottom(c,false);};
window._seatMenu=null;window._seatInvite=false;refreshSeatMenu();return;}
 if(room&&!window._roomKept){window._roomKept=true;view='home';render();syncBackBtn();
  if(room){window._keptRoomId=room.id;try{localStorage.setItem('sk_kept_room',room.id);}catch(_){}}toast('🎤 Keep Room hai — galti se Back dab gaya, ID mic par room mein hi hai, left nahi hui');return;} /* v283 Koni: Back = Keep, Exit sirf three-dot Room Exit se */
 let prev=navStack.pop();while(prev&&(prev===view||prev==='room'||prev==='chat'))prev=navStack.pop();
 view=prev||'home';window._seatMenu=null;window._seatInvite=false;
 if(window._keptRoomId)window._roomKept=true;else{room=null;if(events)events.close();}
 clearInterval(gameTimer);clearInterval(dmTimer);window.scrollTo(0,0);render();syncBackBtn();};
document.addEventListener('keydown',e=>{if(e.key==='Escape')goBack();});
window.go=v=>{if(window._emojiPanelOpen)closeEmojiPanel();pushNav();view=v;window._seatMenu=null;window._seatInvite=false;closeSheet();clearInterval(gameTimer);clearInterval(dmTimer);
 /* v183: room enter hai to Exit tak left nahi — nav/Keep par room+SSE zinda */
 if(window._keptRoomId){window._roomKept=true;}else{room=null;if(events)events.close();}
 window.scrollTo(0,0);render();};
function header(){return `<div class="hero"><h1><span class="logo-dp"><img loading="lazy" decoding="async" src="${APP_LOGO}" alt="Talkiva"></span>Talkiva</h1><p>Online Voice Club • Greedy Room</p>${lagFixBtnHtml('lagfix-home')}
 ${me?`<p><b>${esc(me.name)}</b> <span class="gold-id">ID ${esc(me.displayId)}</span> ${badges(me)}<br>${coinIc()} ${coins()} • ${gemIc()} ${me.diamonds||0} • Lv${me.level}</p>`:''}</div>`;}

// ---- parity extras: themes, overlays, sounds, filters ----
let roomFilter={q:'',country:'All',fav:false},momFilter='all',giftQty=1,giftTo='',chatFilter='All';
const THEME_BG=['linear-gradient(160deg,#4c1d95,#7c3aed 55%,#1e1b4b)','linear-gradient(160deg,#0ea5e9,#1d4ed8 60%,#172554)',
'linear-gradient(160deg,#f59e0b,#dc2626 60%,#450a0a)','linear-gradient(160deg,#be123c,#881337 60%,#2a0a1a)',
'linear-gradient(160deg,#164e63,#0f766e 55%,#042f2e)','linear-gradient(160deg,#facc15,#ea580c 60%,#451a03)',
'linear-gradient(160deg,#0f172a,#334155 60%,#020617)','linear-gradient(160deg,#7c2d12,#581c87 60%,#160a2e)',
'linear-gradient(160deg,#2563eb,#0ea5e9 55%,#111827)','linear-gradient(160deg,#dc2626,#7f1d1d 60%,#1c0707)',
'linear-gradient(160deg,#f59e0b,#92400e 60%,#291002)','linear-gradient(160deg,#f9a8d4,#db2777 60%,#500724)',
'linear-gradient(160deg,#b45309,#78350f 60%,#200f02)','linear-gradient(160deg,#e0f2fe,#38bdf8 55%,#082f49)',
'linear-gradient(160deg,#fda4af,#be185d 60%,#2a0a1a)','linear-gradient(160deg,#a855f7,#ec4899 60%,#2e1065)',
'linear-gradient(160deg,#fda4af,#f59e0b 60%,#451a03)','linear-gradient(160deg,#ef4444,#991b1b 60%,#200505)',
'linear-gradient(160deg,#facc15,#b45309 60%,#291002)','linear-gradient(160deg,#06b6d4,#155e75 60%,#082f2e)',
'linear-gradient(160deg,#581c87,#db2777 60%,#160a2e)'];
function themeStyle(th){if(room&&room.customTheme&&th&&/custom/i.test(th.name))
 return `background-image:url(${room.customTheme});background-size:cover;background-position:center;`;
 if(th&&th.img)return `background-image:url(${assetUrl(th.img)});background-size:cover;background-position:center;`;
 const i=cat.themes.indexOf(th);return `background:${THEME_BG[i<0?0:i%THEME_BG.length]};`;}
const DEFAULT_ROOM_BG='https://sahil-khan-assets.pages.dev/assets/themes/2027-celebration.webp?v=436';
function isNy2027(){return !room||!room.theme||['theme-2027','theme-default','theme0'].includes(room.theme);} /* v436 Khan approved 2027 theme default + selectable */
function themeSrc(th){let src=(room&&room.customTheme&&th&&/custom/i.test(th.name))?room.customTheme:(th&&th.img);
 /* Default/Original theme is a flat purple abstract = the 'structure' look.
    Show a real picture behind the seats instead. */
 if(isNy2027())src=DEFAULT_ROOM_BG;else if(!src||!th)src=room&&room.type==='sweet'?'https://sahil-khan-assets.pages.dev/assets/themes/dream-castle.webp':room&&room.type==='family'?'https://sahil-khan-assets.pages.dev/assets/themes/obsidian-portal.webp':DEFAULT_ROOM_BG;
 if(/^\/?assets\//.test(src)&&!src.includes('?'))src+='?v=254';
 return assetUrl(src);}
function themeImgTag(th){return `<img loading="eager" fetchpriority="high" decoding="async" class="room-bg" src="${themeSrc(th)}" alt="" aria-hidden="true" onerror="this.onerror=null;this.src='https://sahil-khan-assets.pages.dev/assets/palace-bg.webp'">`;}
/* Theme sirf background patch karta hai — poora room re-render nahi,
   warna YouTube iframe dobara banta aur song band/restart ho jata tha. */
function patchThemeDom(){if(!room||view!=='room')return false;const stage=document.querySelector('.room-stage');if(stage&&stage.classList.contains('ny2027-room')!==isNy2027())return false;const img=document.querySelector('.room-stage .room-bg');if(!img)return false;
 const th=cat&&cat.themes?cat.themes.find(x=>x.id===room.theme):null;const src=themeSrc(th);
 if(img.getAttribute('src')!==src)img.setAttribute('src',src);return true;}
function fmtTrophy(n){n=+n||0;if(n<10000)return n.toLocaleString();let u=n<1e6?['K',1e3]:n<1e9?['M',1e6]:['B',1e9];let v=n/u[1];if(v>=999.5&&u[0]!=='B'){u=u[0]==='K'?['M',1e6]:['B',1e9];v=n/u[1];}return (v>=100?Math.round(v):(Math.round(v*10)/10).toString().replace(/\.0$/,''))+u[0];}
function patchRoomMeta(){if(!room)return;const set=(id,v)=>{const e=$(id);if(e)e.textContent=v;};
 set('room-trophy-count',fmtTrophy(room.giftTotal));
 const heat=$('room-heat');if(heat)heat.innerHTML=icon('flame','ic sm')+' '+(room.giftTotal||0).toLocaleString();
 set('room-lv','Room Lv'+(room.roomLevel||1));
 set('room-no',room.rank?'NO.'+room.rank:'NO.30+');
 set('room-online-num',String(roomOnline(room).online));
 }
let audioCtx=null;
function playFx(kind){if(localStorage.getItem('sk_sound')==='off')return;
 try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
 const t=audioCtx.currentTime,notes={lion:[90,70,55],wolf:[180,140,110],car:[70,110,160,220],plane:[300,420,560],
 heart:[523,659,784],rose:[659,784,988],gem:[880,1175,1568],flame:[140,90,60],crown:[392,523,659,784],
 gift:[523,784,1047],rocket:[200,400,800],wave:[330,415,494]}[kind]||[523,659,784];
 notes.forEach((f,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();
  o.type=kind==='lion'||kind==='car'?'sawtooth':'sine';o.frequency.setValueAtTime(f,t+i*.16);
  o.frequency.exponentialRampToValueAtTime(Math.max(40,f*.8),t+i*.16+.22);
  g.gain.setValueAtTime(.0001,t+i*.16);g.gain.exponentialRampToValueAtTime(.16,t+i*.16+.04);
  g.gain.exponentialRampToValueAtTime(.0001,t+i*.16+.3);o.connect(g).connect(audioCtx.destination);
  o.start(t+i*.16);o.stop(t+i*.16+.32);});}catch(_){}}
function gameVoice(g,msg){if(localStorage.getItem('sk_sound')==='off')return;
 try{playFx(g==='football'?'crown':'car');}catch(_){}
 try{const u=new SpeechSynthesisUtterance(msg);u.lang='en-US';u.rate=1.02;u.pitch=g==='football'?1:.9;u.volume=.9;
  speechSynthesis.cancel();speechSynthesis.speak(u);}catch(_){}}
/* v100 game sounds — coin / tick / spin whoosh / win fanfare / soft lose / countdown */
function gameSnd(kind,arg){if(localStorage.getItem('sk_sound')==='off')return;
 try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended')audioCtx.resume();
  const ctx=audioCtx,t=ctx.currentTime;
  const tone=(f,at,dur,type,vol,slide)=>{const o=ctx.createOscillator(),g=ctx.createGain();
   o.type=type||'sine';o.frequency.setValueAtTime(f,t+at);
   if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,slide),t+at+dur);
   g.gain.setValueAtTime(.0001,t+at);g.gain.exponentialRampToValueAtTime(vol||.14,t+at+.015);
   g.gain.exponentialRampToValueAtTime(.0001,t+at+dur);
   o.connect(g).connect(ctx.destination);o.start(t+at);o.stop(t+at+dur+.03);};
  if(kind==='coin'){tone(1568,0,.09,'square',.07);tone(2093,.055,.16,'square',.07);tone(2637,.11,.12,'sine',.05);}
  else if(kind==='tick'){tone(1350,0,.035,'square',.05,900);}
  else if(kind==='land'){tone(880,0,.12,'sine',.16,660);tone(1760,.02,.2,'sine',.1);}
  else if(kind==='count'){const left=arg||5;tone(left===1?1568:880+(5-left)*110,0,left===1?.32:.14,'sine',.15);}
  else if(kind==='spin'){const len=ctx.sampleRate*.7,buf=ctx.createBuffer(1,len,ctx.sampleRate),ch=buf.getChannelData(0);
   for(let i=0;i<len;i++)ch[i]=(Math.random()*2-1)*(1-i/len);
   const src=ctx.createBufferSource();src.buffer=buf;
   const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.4;
   bp.frequency.setValueAtTime(300,t);bp.frequency.exponentialRampToValueAtTime(2400,t+.55);
   const g=ctx.createGain();g.gain.setValueAtTime(.0001,t);
   g.gain.exponentialRampToValueAtTime(.2,t+.12);g.gain.exponentialRampToValueAtTime(.0001,t+.7);
   src.connect(bp).connect(g).connect(ctx.destination);src.start(t);
   tone(220,0,.5,'sawtooth',.045,660);}
  else if(kind==='win'){[523,659,784,1047].forEach((f,i)=>tone(f,i*.13,.34,'triangle',.17));
   [1568,2093,2637].forEach((f,i)=>tone(f,.5+i*.09,.22,'sine',.08));
   tone(262,0,.6,'sine',.08);tone(392,.13,.55,'sine',.07);}
  else if(kind==='lose'){tone(392,0,.28,'sine',.09,330);tone(330,.2,.42,'sine',.08,262);}
 }catch(_){}}
function tickSnd(final){gameSnd(final?'land':'tick');}
/* v169: attitude/style video gifts khatam — sirf Koni ke Pyara Song video gifts */
/* v166: har entry item ka apna alag real-video effect — ek clip do item par nahi */
const ENTRY_FX_BY_ID={}; /* v219 purani 3 car entries khatam — ab real SVGA entries catalog se */
function fxKey(name,itemId){if(itemId&&ENTRY_FX_BY_ID[itemId])return ENTRY_FX_BY_ID[itemId][0];const n=String(name).toLowerCase();
 const map=[[/cherry couple/,'cherry-couple-slow'],[/welcome 2027 car|welcome 2027/,'welcome-2027-car-slow'],[/rose castle couple|rose castle/,'rose-castle-couple-slow'],[/moon couple/,'moon-couple-slow'],[/cp unicorn couple|unicorn couple/,'cp-unicorn-couple-slow'],[/happy new year|new year 2027/,'new-year-2027-slow'],[/golden dragon emperor/,'golden-dragon-emperor-slow'],[/white thunder tiger/,'white-thunder-tiger-slow'],[/purple thunder dragon/,'purple-thunder-dragon-slow'],[/fire lion king/,'fire-lion-king-slow'],[/golden thunder lion/,'golden-thunder-lion-slow'],[/cp royal love car/,'cp-royal-love-car-slow'],[/cp neon heart couple/,'cp-neon-heart-couple-slow'],[/cp royal couple/,'cp-royal-couple-slow'],[/royal lion roar/,'royal-lion-slow'],[/blue sports car/,'blue-sports-car-slow'],[/heart gate sports car|heart gate car/,'heart-gate-car-slow'],[/pyara song 20|sahil song 20/,'sahil-song-20'],[/pyara song 19|sahil song 19/,'sahil-song-19'],[/pyara song 18|sahil song 18/,'sahil-song-18'],[/pyara song 17|sahil song 17/,'sahil-song-17'],[/pyara song 16|sahil song 16/,'sahil-song-16'],[/pyara song 15|sahil song 15/,'sahil-song-15'],[/pyara song 14|sahil song 14/,'sahil-song-14'],[/pyara song 13|sahil song 13/,'sahil-song-13'],[/pyara song 12|sahil song 12/,'sahil-song-12'],[/pyara song 11|sahil song 11/,'sahil-song-11'],[/pyara song 10|sahil song 10/,'sahil-song-10'],[/pyara song 9|sahil song 9/,'sahil-song-9'],[/pyara song 8|sahil song 8/,'sahil-song-8'],[/pyara song 7|sahil song 7/,'sahil-song-7'],[/pyara song 6|sahil song 6/,'sahil-song-6'],[/pyara song 5|sahil song 5/,'sahil-song-5'],[/pyara song 4|sahil song 4/,'sahil-song-4'],[/pyara song 3|sahil song 3/,'sahil-song-3'],[/pyara song 2|sahil song 2/,'sahil-song-2'],[/pyara song|sahil song/,'sahil-song'],[/cp rose rain|rose rain/,'petals'],[/cp diamond heart|diamond heart/,'diamond'],[/cp love heart|love heart|couple heart sky|dancing couple|pink couple|cp couple/,'couple'],[/golden cp rings|cp rings/,'ring'],[/cp bear/,'bear'],[/cp wedding suits|cp royal wedding|royal wedding|royal couple suit|bride|groom/,'wedding'],[/lion|king of beasts/,'lion'],[/tiger/,'tiger'],[/eagle/,'eagle'],[/falcon/,'falcon'],[/dragon/,'dragon'],
 [/bear/,'bear'],[/elephant/,'elephant'],[/wolf/,'wolf'],[/cobra/,'cobra'],[/camel/,'camel'],[/horse|carriage/,'horse'],
 [/bubu|bunny|rabbit/,'bunny'],[/cat|biu/,'cat'],[/bomb|boom/,'bomb'],[/hammer/,'hammer'],[/boxing/,'boxing'],
 [/space battleship|battleship/,'nebula'],[/war|battle/,'war'],[/rocket|spaceship/,'rocket'],[/plane/,'plane'],[/jet/,'jet'],[/thunder.*motorcycle/,'bike'],
 [/guitar motorbike|motorcycle|bike/,'bike2'],[/bike/,'bike'],[/tricycle/,'bicycle'],[/e-bike|scooter/,'scooter'],[/blue supercar/,'supercar-blue'],
 [/red supercar|wild speed/,'supercar-red'],[/yellow supercar/,'supercar-yellow'],[/golden supercar/,'supercar-gold'],
 [/dream sportcar|pink car|pink convertible/,'pink-car'],[/bugatti|mclaren/,'supercar-blue'],[/golden ferrari|ferrari/,'supercar-gold'],[/red sportcar/,'supercar-red'],[/bicycle/,'bicycle'],[/fighter/,'jet'],[/convertible/,'convertible'],[/jeep/,'jeep'],[/police/,'police'],[/limousine/,'limo'],
 [/supercar|speed|car/,'supercar-gold'],[/patang|kite/,'kite'],[/sankranti|firework|surprise|celebrat/,'fireworks'],
 [/cake|birthday/,'cake'],[/lipstick/,'lipstick'],[/kiss/,'kiss'],[/proposal|ring/,'ring'],
 [/suit|wedding|marriage|dress|prince|princess|queen|cleopatra/,'wedding'],[/cp|couple/,'couple'],
 [/banquet|picnic|dating|date|meet|journey|love|heart|cupid|confession|chocolate|candy|hug|promise/,'couple'],
 [/rose/,'rose'],[/flower|petal/,'petals'],[/diamond|gem|jewel|emerald|crystal/,'diamond'],
 [/throne|^king$/,'throne'],[/money rain|money|vault|tycoon/,'money'],[/storm|fountain|gold|pot|card|blessing|lucky/,'coins'],[/palace/,'palace'],[/crown/,'crown'],
 [/angel|cloud/,'clouds'],[/planet/,'planet'],[/nebula|battleship/,'nebula'],[/space|galaxy|universe/,'space'],[/airship|balloon/,'balloon'],
 [/tribe/,'tribe'],[/lightning/,'lightning'],[/oud|guitar|concert|music/,'guitar'],[/food|kunafa|baklava|rice|snack/,'food'],
 [/cool drinks|soda/,'soda'],[/dinosaur|lizard/,'lizard'],[/clap|stage|well done/,'stage']];
 for(const[r,k]of map)if(r.test(n))return k;return'magic';}
/* v72: gift/entry effect poore room background par — real shining video,
   gold sparkles + rays, sender → receiver banner. Chhoti boxy card khatam. */
/* v102 trending-style ORIGINAL music bed per gift category (no copied songs):
   romantic soft piano-ish arpeggio, party beat, luxury bells, power drums.
   WebAudio synth loop under the real gift video sound; stops on close. */
/* v211 synth voice/music effect sab khatam */
function stopFxMusic(){}
let _fxPreloaded=false;
function preloadFx(){return; /* v389 lag: purana warm sahil-song-13..20 tha jo catalog se v382 mein hat chuke — har room entry par ~192KB dead download slow net par; gift Range-stream se waise hi foran chalta hai */ if(_fxPreloaded)return;_fxPreloaded=true;
 /* v168 LAG FIX: pehle 26 video x 256KB = 6.6MB ek saath burst — slow net
    par poora net jam, room/chat/voice sab atakta tha. Ab: connection dekh
    kar, ek-ek karke (sequential), kul ~1MB max. Save-Data/2G par bilkul
    nahi. Gift phir bhi Range stream se foran chalta hai. */
 const conn=navigator.connection||{};
 if(conn.saveData||/slow-2g|2g/.test(conn.effectiveType||''))return;
 const slow=/3g/.test(conn.effectiveType||'');
 const keys=['sahil-song-20','sahil-song-19','sahil-song-18','sahil-song-17','sahil-song-16','sahil-song-15','sahil-song-14','sahil-song-13'] /* v169 preload sirf Pyara Song */
  .slice(0,slow?2:3); /* v252 lag: 8->3 video warm */
 const bytes=65535; /* v252 lag: 128KB->64KB har video */
 const warm=async()=>{for(const k of keys){
   if(document.hidden||document.body.classList.contains('fx-open'))return;
   try{await fetch('https://sahil-khan-assets.pages.dev/assets/fx/'+k+'.mp4?v=254',{headers:{Range:'bytes=0-'+bytes}});}catch(_){return;}}};
 if(window.requestIdleCallback)requestIdleCallback(()=>setTimeout(warm,6000),{timeout:12000}) /* v252: room join/voice pehle settle */;
 else setTimeout(warm,4000);}
/* v139 Koni: free Rose full-screen NAHI — chhota pyara phool sender ki
   seat se ud kar receiver ki seat DP par land kare, wahin thahre. Baaki
   gifts bilkul waise hi full-screen. Golden Rose alag gift hai, unchanged. */
function roseTargetRect(toId){
 const centre=r=>r?{x:r.left+r.width/2,y:r.top+r.height/2}:null;
 if(room&&toId){const seat=(room.seats||[]).find(x=>x.userId===toId);
  if(seat){const el=document.querySelector(`[data-seat="${seat.n}"] .face`);if(el)return centre(el.getBoundingClientRect());}
  if(toId===room.ownerId){const el=document.querySelector('.pro-host-dp');if(el)return centre(el.getBoundingClientRect());}
  const aud=document.querySelector('.pro-audience');if(aud)return centre(aud.getBoundingClientRect());}
 const dm=document.querySelector('.dm-head-av,.user-profile-dp');
 if(dm)return centre(dm.getBoundingClientRect());
 return{x:innerWidth/2,y:innerHeight*0.38};}
function roseStartRect(fromId){
 if(room&&fromId){const seat=(room.seats||[]).find(x=>x.userId===fromId);
  if(seat){const el=document.querySelector(`[data-seat="${seat.n}"] .face`);if(el){const r=el.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2};}}}
 return{x:innerWidth/2,y:innerHeight*0.86};}
function showRoseFly(opts,sub){
 const o=opts||{};let from=o.from||'',to=o.to||'',qty=o.qty||1;
 if(!from){const m=String(sub||'').match(/^(.+?)\s*→\s*(.+?)(?:\s*×(\d+))?$/);if(m){from=m[1];to=m[2];qty=+m[3]||qty;}}
 const start=roseStartRect(o.fromId),end=roseTargetRect(o.toId);
 const n=Math.min(Math.max(1,qty),5),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(localStorage.getItem('sk_giftsound')!=='off')playFx('rose');
 const offs=[[0,0],[-30,14],[30,14],[-18,-24],[18,-24]];
 for(let i=0;i<n;i++){const[ox,oy]=offs[i];
  const el=document.createElement('div');el.className='rose-fly';
  el.innerHTML=`<span class="rose-fly-ring"></span><img decoding="async" src="https://sahil-khan-assets.pages.dev/assets/gifts/rose.webp" alt="Rose">`;
  el.style.left=start.x+'px';el.style.top=start.y+'px';document.body.appendChild(el);
  const tx=end.x+ox-start.x,ty=end.y+oy-start.y;
  const land=()=>{el.classList.add('landed');setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),450);},1900);};
  if(reduced||!el.animate){el.style.transform=`translate(calc(-50% + ${tx}px),calc(-50% + ${ty}px))`;land();}
  else{const midX=tx/2,midY=Math.min(ty/2-90,-40);
   const anim=el.animate([
    {transform:'translate(-50%,-50%) scale(.55) rotate(-24deg)',opacity:0},
    {transform:`translate(calc(-50% + ${midX*.4}px),calc(-50% + ${midY*.7}px)) scale(1.05) rotate(14deg)`,opacity:1,offset:.35},
    {transform:`translate(calc(-50% + ${midX}px),calc(-50% + ${midY}px)) scale(1.15) rotate(-10deg)`,opacity:1,offset:.62},
    {transform:`translate(calc(-50% + ${tx}px),calc(-50% + ${ty}px)) scale(1) rotate(0deg)`,opacity:1}],
    {duration:1350,delay:i*170,easing:'cubic-bezier(.25,.8,.35,1)',fill:'forwards'});
   anim.onfinish=land;setTimeout(()=>{if(!el.classList.contains('landed'))land();},1350+i*170+350);}}
 /* v378 Koni: Rose par bhi naam pill khatam, screen saaf */}
/* v173 real club jaisi gifting: gift/entry ek-ek karke queue mein —
   doosra gift pehle wale ko beech mein kaat-ta nahi, uske baad aata hai.
   Free Rose chhota hai, queue se bahar foran udta hai. */
let _fxQueue=[],_fxBusy=false;

/* v242 CP gift voice: khamosh CP gifts ke liye apni banayi soft romantic
   piano dhun (har gift alag), direct loud, ting-ding nahi. */
function playGiftAudioFile(src,store){
 if(!src)return null;
 try{_skUnlockAudio();
  const au=(_skSharedAudio&&(!store||store.indexOf(_skSharedAudio)<0))?_skSharedAudio:new Audio();
  au.muted=false;au.volume=1;au.preload='auto';au.playsInline=true;
  au.src=assetUrl(src)+'?v=254';au.onerror=()=>{if(!au.dataset.cdnFb){au.dataset.cdnFb='1';au.src='/'+String(src).replace(/^\//,'')+'?v=254';au.play().catch(()=>{});}};
  if(store&&store.indexOf(au)<0)store.push(au);
  const p=au.play();if(p)p.catch(()=>{});
  return au;
 }catch(_){return null;}}
const _fxSeen=new Map();
function showFx(title,sub,ms,opts){
 if(localStorage.getItem('sk_giftanim')==='off')return;
 const _eid=(opts&&opts.eventId)||((opts&&opts.entryKey&&!opts.preview)?'entry:'+opts.entryKey:''); /* v287 gift + v288 entry EK baar — local+SSE echo dedupe */
 if(_eid){const _now=Date.now();for(const[k,t]of _fxSeen)if(_now-t>60000)_fxSeen.delete(k);
  if(_fxSeen.has(_eid))return;_fxSeen.set(_eid,_now);}
 if(String(title).trim().toLowerCase()==='rose')return showFxNow(title,sub,ms,opts);
 if(_fxBusy){if(_fxQueue.length<5)_fxQueue.push([title,sub,ms,opts]);return;}
 _fxBusy=true;showFxNow(title,sub,ms,opts);}
function showFxNow(title,sub,ms,opts){if(localStorage.getItem('sk_giftanim')==='off'){_fxBusy=false;return;}
 if(String(title).trim().toLowerCase()==='rose')return showRoseFly(opts,sub); /* v139 sirf free Rose chhota, baaki sab full-screen */
 let e=$('fx-overlay');if(!e){e=document.createElement('div');e.id='fx-overlay';document.body.appendChild(e);}
 const isEntryFx=/entered the room|entry/i.test(String(sub||''));const snd=localStorage.getItem('sk_sound')!=='off'&&localStorage.getItem('sk_giftsound')!=='off'; /* v222 Koni: entry mein bhi voice lazmi — embedded audio full volume (sirf Sound/Gift Sound setting off ho to band) */
 const isEntry=/entered the room|entry/i.test(String(sub||''));
 const song=fxKey(title).startsWith('sahil-song'); /* v169 sirf Pyara Song video gift, apni awaaz, synth bed nahi */
 /* v135: neeche beech mein chhota pyara sender -> receiver naam (sab gifts) */
 let fxFrom=(opts&&opts.from)||'',fxTo=(opts&&opts.to)||'',fxQty=(opts&&opts.qty)||0;
 if(!fxFrom&&!isEntry){const m=String(sub||'').match(/^(.+?)\s*→\s*(.+?)(?:\s*×(\d+))?$/);if(m){fxFrom=m[1];fxTo=m[2];fxQty=+m[3]||fxQty;}}
 const _fxDp=(pic,name)=>pic?`<img class="fx-names-dp" src="${esc(pic)}" alt="" loading="eager" fetchpriority="high" decoding="sync">`:`<span class="fx-names-dp fx-names-dp-fb">${esc(String(name||'?').slice(0,1))}</span>`;
 const fxNames=''; /* v378 Koni: gift ke neeche bada naam/sender box khatam, bilkul full screen — sirf chhota Skip/progress */
 const giftBoxIntro=(!isEntry&&fxFrom&&fxTo)?`<div class="fx-giftbox-intro" aria-hidden="true"><span class="fx-gb-glow"></span><div class="giftbox fx-giftbox"><i class="gb-spark s1"></i><i class="gb-spark s2"></i><i class="gb-spark s3"></i><span class="gb-lid"></span><span class="gb-body"></span><span class="gb-ribbon"></span><span class="gb-bow"></span></div></div>`:''; /* v289 Koni: gift send par shining gift box khulta hai, phir gift full screen */
 const _efx=(opts&&opts.itemId&&ENTRY_FX_BY_ID[opts.itemId])||null;
 const entryWho=isEntry?((opts&&opts.entryName)||String(sub||'').replace(/ entered the room.*$/,'').trim()):'';
 const _lionClean=['entry-welcome-2027-car','entry-super-bike','entry-yellow-racing-car','entry-green-supercar','gift-lion-roar','gift-couple-dragon'].includes((opts&&opts.itemId)||(opts&&opts.giftId));const entryCard=isEntry&&entryWho&&!_lionClean?`<span class="fx-entry-card" style="--fxc:${esc((opts&&opts.color)||'#f59e0b')}">${avatarHtml({name:entryWho,picture:(opts&&opts.entryPicture)||'',customDp:!!(opts&&opts.entryCustomDp),role:(opts&&opts.entryRole)||'member',vip:(opts&&opts.entryVip)||0,svip:(opts&&opts.entrySvip)||0,equipped:(opts&&opts.entryEquipped)||{}},'avatar fx-entry-av')}<span class="fx-entry-txt"><b>${esc(entryWho)}</b><small>${esc(title)} • entered the room${opts&&opts.entryDisplayId?' • ID '+esc(opts.entryDisplayId):''}</small>${tribeBadgeHtml({tribe:opts&&opts.entryTribe,role:(opts&&opts.entryRole)||'member'},'tribe345-entry')}</span></span>`:'';
 /* v172: udne wale cartoon motif SAARE khatam — sirf real video */
 const dur=30000; /* v141 Koni: gift/entry video EK hi baar — loop/repeat khatam; asal duration clip ki apni length (loadedmetadata par progress+close timer set) */
 const sparks=Array.from({length:8} /* v168 lag: 26->12 sparkles, shining waisi hi */,()=>`<span style="left:${(Math.random()*100).toFixed(1)}%;width:${(3+Math.random()*5).toFixed(1)}px;height:${(3+Math.random()*5).toFixed(1)}px;animation-duration:${(2.6+Math.random()*3.2).toFixed(2)}s;animation-delay:${(-Math.random()*4).toFixed(2)}s"></span>`).join('');
 /* v218 SVGA fx: wahi queue/pill/Skip, video ki jagah canvas player.
    Load/parse fail ya 4s timeout = static thumb + pill, saaf close,
    queue kabhi nahi atkegi, black screen nahi. v222 full screen + embedded voice. */
 const _svgaFx=svgaOf((opts&&(opts.itemId||opts.giftId))||'',title);
 if(_svgaFx&&_svgaFx.svga){
  e.innerHTML=`<div class="fx-stage fx-premium fx-svga-stage${isEntry?' fx-entry fx-vip-entry':''}">
   ${_svgaFx.thumb?`<img decoding="async" class="fx-svga-thumb" src="${assetUrl(_svgaFx.thumb)}?v=254" alt="">`:''}
   <div class="svga-fx-host"></div>
   ${_lionClean?'':`<div class="fx-shade"></div><div class="fx-sparkles">${sparks}</div>`}${giftBoxIntro}
   <div class="fx-banner">
    ${entryCard}
    <button type="button" class="fx-sound fx-sound-btn" hidden>🔊 Tap for sound</button>
    <span class="fx-progress"><i style="animation-duration:0ms"></i></span><button class="fx-skip">Skip</button></div></div>`;
  e.hidden=false;e._shownAt=Date.now();e._armed=1;e._closing=0;e.classList.remove('fx-out');
  document.body.classList.add('fx-open');
  let _player=null,_mutedHowler=false;const _fxAudios=[],_fxAudioUrls=[],_fxAudioTimers=[],_fxSources=[];
  const close=()=>{if(e._closing)return;e._closing=1;clearTimeout(e._t);
   _fxAudioTimers.forEach(t=>clearTimeout(t));
   _fxSources.forEach(s=>{try{s.stop();}catch(_){}});
   _fxAudios.forEach(a=>{try{a.pause();a.removeAttribute('src');a.load();}catch(_){}});
   _fxAudioUrls.forEach(u=>{try{URL.revokeObjectURL(u);}catch(_){}});
   window.removeEventListener('resize',_fxResize);
   if(_player){try{_player.stopAnimation(true);}catch(_){}_player=null;}
   if(_mutedHowler&&window.Howler){try{Howler.mute(false);}catch(_){}}
   e.classList.add('fx-out');setTimeout(()=>{e.hidden=true;e.innerHTML='';e.classList.remove('fx-out');e._closing=0;document.body.classList.remove('fx-open');_fxBusy=false;try{updateVoiceStatus();}catch(_){}const _n=_fxQueue.shift();if(_n)showFx(_n[0],_n[1],_n[2],_n[3]);},420);};
  const sk=e.querySelector('.fx-skip');if(sk)sk.onclick=ev=>{ev.stopPropagation();close();};
  const host=e.querySelector('.svga-fx-host');
  const thumbEl=e.querySelector('.fx-svga-thumb');
  const bar=e.querySelector('.fx-progress i');
  const _pill=e.querySelector('.fx-sound');
  /* v224 FULL SCREEN pakka hal: host ko animation ke aspect par exact
     cover size do (portrait = screen bharay, landscape/square = poori
     width fit), centre mein rakho. Player container measurement par
     nirbhar tha — phone par canvas intrinsic size (240px) top-left
     chipak gaya, aadhi screen. Ab host aspect = video aspect, canvas
     CSS width/height 100% + transform none (style.css): backing chahe
     host size ho ya video size, content hamesha host ko poora bharta
     hai, kata nahi. v221 mein kata is liye tha ke host screen-aspect
     tha aur player matrix + CSS force double scale kar rahe thay. */
  let _fxVidW=240,_fxVidH=427,_fxMode='AspectFill';
  const _fxSizeHost=()=>{const vw=innerWidth||360,vh=innerHeight||640;
   const cover=_fxVidW<_fxVidH;
   const sc=cover?Math.max(vw/_fxVidW,vh/_fxVidH):Math.min(vw/_fxVidW,vh/_fxVidH);
   host.style.width=Math.ceil(_fxVidW*sc)+'px';
   host.style.height=Math.ceil(_fxVidH*sc)+'px';
   _fxMode=cover?'AspectFill':'AspectFit';};
  const _fxResize=()=>{if(e._closing)return;_fxSizeHost();
   if(_player)try{_player.setContentMode(_fxMode);}catch(_){}};
  window.addEventListener('resize',_fxResize);
  const fallback=()=>{if(e._closing)return;/* thumb + pill thodi der, phir saaf band */
   clearTimeout(e._t);e._t=setTimeout(close,isEntry?4000:8000);}; /* v247 gift long screen par */
  e._t=setTimeout(fallback,4000); /* 4s mein load na ho to thumb fallback */
  loadSvgaItem(_svgaFx.svga).then(vi=>{
   if(e._closing)return;
   clearTimeout(e._t);
   const durMs=Math.max(1200,Math.round((vi.frames||60)/(vi.FPS||20)*1000));
   const _vs=vi.videoSize||{};
   if(_vs.width&&_vs.height){_fxVidW=_vs.width;_fxVidH=_vs.height;}
   _fxSizeHost();
   /* v224 VOICE: embedded MP3 pehle WebAudio se (tap par resume hua
      ctx autoplay se nahi rukta), fail ho to unlocked Audio element,
      phir bhi na chale to Tap-for-sound pill button lazmi dikhega.
      Purana masla: overlay pointer-events none tha, tap pohonchta hi
      nahi tha; ab svga stage par pointer-events auto hai (style.css). */
   if(vi._skAudios===undefined)vi._skAudios=(vi.audios||[]).slice();
   const _auds=vi._skAudios||[];vi.audios=[];
   if(window.Howler){try{Howler.mute(true);_mutedHowler=true;}catch(_){}}
   const _audioBytes=_auds.map(a=>{
    try{const b64=vi.images&&vi.images[a.audioKey];if(!b64||b64.length<100)return null;
     const bin=atob(b64),bytes=new Uint8Array(bin.length);
     for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
     return{bytes,delayMs:Math.round(((a.startFrame||0)/(vi.FPS||20))*1000),
      startSec:(a.startTime||0)/1000};
    }catch(_){return null;}}).filter(Boolean);
   let _voiceStarted=false;
   const _showPill=()=>{if(_pill&&_audioBytes.length&&!e._closing)_pill.hidden=false;};
   let _voicePlayed=false;
   const _playVoice=()=>{
    if(_voicePlayed||!_audioBytes.length||e._closing)return;_voicePlayed=true; /* v287 tap par dobara nahi */
    _skUnlockAudio();
    _audioBytes.forEach(ab=>{
     const startIn=ab.delayMs/1000;
     const viaElement=()=>{
      try{const url=URL.createObjectURL(new Blob([ab.bytes],{type:'audio/mpeg'}));
       _fxAudioUrls.push(url);
       const au=(_skSharedAudio&&_fxAudios.indexOf(_skSharedAudio)<0)?_skSharedAudio:new Audio();
       au.muted=false;au.volume=1;au.preload='auto';au.playsInline=true;au.src=url;
       if(ab.startSec>0)au.addEventListener('loadedmetadata',()=>{try{au.currentTime=ab.startSec;}catch(_){}},{once:true});
       if(_fxAudios.indexOf(au)<0)_fxAudios.push(au);
       const go=()=>{const p=au.play();
        if(p)p.then(()=>{_voiceStarted=true;if(_pill)_pill.hidden=true;}).catch(_showPill);};
       if(startIn>0.06)_fxAudioTimers.push(setTimeout(go,ab.delayMs));else go();
      }catch(_){_showPill();}};
     const ctx=_skAudioCtx;
     if(ctx&&ctx.state==='suspended')try{ctx.resume();}catch(_){}
     if(ctx&&ctx.decodeAudioData){
      ctx.decodeAudioData(ab.bytes.buffer.slice(0)).then(buf=>{
       if(e._closing)return;
       const src=ctx.createBufferSource();src.buffer=buf;
       const gain=ctx.createGain();gain.gain.value=1;
       src.connect(gain);gain.connect(ctx.destination);
       _fxSources.push(src);
       const when=ctx.currentTime+Math.max(0,startIn);
       try{src.start(when,ab.startSec||0);}catch(_){src.start(when);}
       if(ctx.state==='running'){_voiceStarted=true;if(_pill)_pill.hidden=true;}
       else{try{ctx.resume().then(()=>{if(ctx.state==='running'){_voiceStarted=true;if(_pill)_pill.hidden=true;}}).catch(()=>{});}catch(_){}}
      }).catch(viaElement);
     }else viaElement();
    });
    /* 700ms baad bhi voice shuru nahi to pill pakka dikhao */
    _fxAudioTimers.push(setTimeout(()=>{if(!_voiceStarted)_showPill();},1600)); /* v226 direct voice ko waqt do, pill sirf asal fail par */
   };
   if(_audioBytes.length)_playVoice(); /* v226 Koni: direct voice, speaker tap nahi — pill sirf asal fail par */
   else if(_svgaFx.audio)playGiftAudioFile(_svgaFx.audio,_fxAudios); /* v242 khamosh SVGA CP gift: romantic piano direct loud */
   e.onclick=()=>{_playVoice();};
   if(_pill)_pill.onclick=ev=>{ev.stopPropagation();_playVoice();};
   _player=new window.SVGA.Player(host);
   _player.loops=isEntry?1:Math.max(1,Math.min(3,Math.ceil(8000/Math.max(800,durMs)))); /* v247 gift ~8s screen par */_player.clearsAfterStop=false;
   try{_player.setContentMode(_fxMode);}catch(_){}
   _player.setVideoItem(vi);
   _player.onFinished(()=>setTimeout(close,300));
   _player.startAnimation();
   /* canvas ko host par pakka bithao, player transform jo bhi ho */
   const _cv=host.querySelector('canvas');
   if(_cv){_cv.style.width='100%';_cv.style.height='100%';
    _cv.style.transform='none';_cv.style.webkitTransform='none';}
   if(thumbEl)thumbEl.style.opacity='0';
   if(bar){bar.style.animation='none';void bar.offsetWidth;bar.style.animation='';bar.style.animationDuration=(isEntry?durMs:Math.max(durMs,8000))+'ms';}
   e._t=setTimeout(close,(isEntry?durMs:Math.max(durMs,8000))+1800); /* onFinished na aaye to bhi safety */
  }).catch(fallback);
  e.classList.remove('fx-in');void e.offsetWidth;e.classList.add('fx-in');
  return;}
 /* v219 static PNG gift (WebP): beech mein bada pop + pill, 2.6s, queue waisi hi.
    Sach: ye animated nahi, static real image hai. */
 const _staticGift=(()=>{const gid=opts&&opts.giftId;const g=gid&&cat&&cat.gifts?cat.gifts.find(x=>x.id===gid):null;
  if(g&&g.static&&g.img)return g;
  const iid=opts&&opts.itemId;const m=iid&&cat&&cat.mall?cat.mall.find(x=>x.id===iid):null;
  return m&&m.static&&m.img&&!m.svga?m:null;})(); /* v243 static entry (carriage/car) wahi stage */
 if(_staticGift){
  e.innerHTML=`<div class="fx-stage fx-premium fx-static-stage${isEntry?' fx-vip-entry':''}"><img decoding="async" class="fx-static-img" src="${assetUrl(_staticGift.img)}?v=254" alt="">
   <div class="fx-shade"></div><div class="fx-sparkles">${sparks}</div>${giftBoxIntro}
   <div class="fx-banner">${entryCard}
   <span class="fx-progress"><i style="animation-duration:${isEntry?6000:8000}ms"></i></span><button class="fx-skip">Skip</button></div></div>`;
  e.hidden=false;e._shownAt=Date.now();e._closing=0;e.classList.remove('fx-out');document.body.classList.add('fx-open');
  if(_staticGift.audio)playGiftAudioFile(_staticGift.audio,null); /* v242 CP voice direct loud, ting-ding khatam */
  const closeS=()=>{if(e._closing)return;e._closing=1;clearTimeout(e._t);try{if(_skSharedAudio){_skSharedAudio.pause();_skSharedAudio.removeAttribute('src');_skSharedAudio.load();}}catch(_){}e.classList.add('fx-out');
   setTimeout(()=>{e.hidden=true;e.innerHTML='';e.classList.remove('fx-out');e._closing=0;document.body.classList.remove('fx-open');_fxBusy=false;const _n=_fxQueue.shift();if(_n)showFx(_n[0],_n[1],_n[2],_n[3]);},420);};
  const skS=e.querySelector('.fx-skip');if(skS)skS.onclick=ev=>{ev.stopPropagation();closeS();};
  e._t=setTimeout(closeS,isEntry?6000:8000); /* v247 Koni: gift long dikhe */
  e.classList.remove('fx-in');void e.offsetWidth;e.classList.add('fx-in');
  return;}
 e.innerHTML=`<div class="fx-stage fx-premium fx-video-stage${isEntry?' fx-entry fx-vip-entry':''}">
  <video class="fx-video" src="https://sahil-khan-assets.pages.dev/assets/fx/${fxKey(title,opts&&opts.itemId)}-alpha.webm?v=473" autoplay playsinline preload="auto" fetchpriority="high" disablepictureinpicture></video>
  <div class="fx-shade"></div><div class="fx-rays"></div><div class="fx-sparkles">${sparks}</div>${giftBoxIntro}
  <div class="fx-banner">
   ${entryCard}
   <button type="button" class="fx-sound fx-sound-btn" hidden>🔊 Tap for sound</button>
   <span class="fx-progress"><i style="animation-duration:0ms"></i></span><button class="fx-skip">Skip</button></div></div>`;
 e.hidden=false;e._shownAt=Date.now();e._armed=0;e._closing=0;e.classList.remove('fx-out');const v=e.querySelector('video');
 document.body.classList.add('fx-open'); /* fx video ke dauran peeche ki animations pause — video smooth */
 const close=()=>{if(e._closing)return;e._closing=1;clearTimeout(e._t);stopFxMusic();try{v.pause();}catch(_){}e.classList.add('fx-out');setTimeout(()=>{e.hidden=true;e.innerHTML='';e.classList.remove('fx-out');e._closing=0;document.body.classList.remove('fx-open');_fxBusy=false;try{updateVoiceStatus();}catch(_){}const _n=_fxQueue.shift();if(_n)showFx(_n[0],_n[1],_n[2],_n[3]);},420);}; /* v167 soft fade-out, achanak cut nahi */
 const sk=e.querySelector('.fx-skip');if(sk)sk.onclick=ev=>{ev.stopPropagation();close();};
 /* v144: har fx clip ke andar apni matching awaaz/music hai — upar synth bed nahi (double awaaz khatam) */ /* v134 Pyara Song: video ki apni awaaz, upar music bed nahi */
 if(v){v.volume=1;const pill=e.querySelector('.fx-sound');
  /* v225 Koni: Pyara Song video gift ki voice lazmi. Purana masla:
     overlay pointer-events none tha, tap pohonchta hi nahi tha, pill
     span tha — autoplay block par muted fallback hamesha khamosh raha.
     Ab: loud play pehle, block ho to muted video + Tap-for-sound pill
     button lazmi, tap par unmute volume 1 play. Setting off ho tab
     bhi pill aayega, tap karne par voice chalegi (v224 SVGA jaisa). */
  const _showPill=()=>{if(pill&&!e._closing)pill.hidden=false;};
  const _hidePill=()=>{if(pill)pill.hidden=true;};
  const playLoud=()=>{_skUnlockAudio();v.muted=false;v.volume=1;
   const pr=v.play();
   if(pr)pr.then(_hidePill).catch(()=>{v.muted=true;v.play().catch(()=>{});_showPill();});
   else _hidePill();};
  const tryPlay=()=>{playLoud();}; /* v226 direct voice, speaker tap nahi */
  v.onerror=()=>{if(!v.dataset.fb){v.dataset.fb='1';v.classList.add('fx-video-fallback');v.src='https://sahil-khan-assets.pages.dev/assets/fx/'+fxKey(title,opts&&opts.itemId)+'.mp4?v=473&r='+Date.now();v.load();tryPlay();}else close();}; /* v469 alpha WebM na chale to purana mp4 screen-blend fallback */
  tryPlay();
  setTimeout(()=>{if(!e._closing&&v.muted&&!v.paused)_showPill();},1600); /* v226 pill sirf asal fail par */
  const _unmute=()=>{if(!v.muted){_hidePill();return;}playLoud();};
  e.onclick=_unmute;
  if(pill)pill.onclick=ev=>{ev.stopPropagation();_unmute();};
  v.onvolumechange=()=>{if(!v.muted&&v.volume>0)_hidePill();};
  const bar=e.querySelector('.fx-progress i');
  const arm=()=>{e._armed=1;const cd=v.duration&&isFinite(v.duration)?Math.round(v.duration*1000):0;if(!cd)return;
   if(bar){bar.style.animation='none';void bar.offsetWidth;bar.style.animation='';bar.style.animationDuration=cd+'ms';}
   clearTimeout(e._t);e._t=setTimeout(close,cd+600);}; /* clip khatam = band; ended na aaye to bhi safety */
  v.onloadedmetadata=arm;if(v.readyState>=1)arm();
  v.onended=()=>setTimeout(close,350);}
 e.classList.remove('fx-in');void e.offsetWidth;e.classList.add('fx-in');
 if(!e._armed){clearTimeout(e._t);e._t=setTimeout(close,dur);}e._armed=0;}
window.toggleFav=id=>{let f=JSON.parse(localStorage.getItem('sk_favs')||'[]');
 f=f.includes(id)?f.filter(x=>x!==id):[...f,id];localStorage.setItem('sk_favs',JSON.stringify(f));render();};
window.setRoomFilter=(k,v)=>{roomFilter[k]=v;renderHome();};
window.homeMall=tab=>{openMall(tab);const sh=$('sheet');if(sh)sh.scrollTop=0;toast(tab==='Frame'?'Frames — tap a frame to buy & wear':'Mall open — Frame, Car, Effects');};
window.homeRecharge=()=>{go('wallet');toast('Recharge — choose a coin pack');};
window.openEntertainment=()=>{const tog=(k,label)=>`<label class="setrow">${label} <input type="checkbox" style="width:auto" ${localStorage.getItem(k)!=='off'?'checked':''} onchange="localStorage.setItem('${k}',this.checked?'on':'off')"></label>`;
 const party=['Lucky Winner','PK','Vote','Dare','Lucky Bags','Rank','Dice','Box','Draw Lots'];
 sheet(`<h2>${icon('spark')} Party</h2><div class="grid">${party.map(x=>
 `<button class="item" onclick="partyTool('${x}')">${art(x,'party')}<span class="item-name">${x}</span></button>`).join('')}</div>
 <h3 class="shine">Room Entertainment (7)</h3><div class="grid">
 <button class="item" onclick="openThemes()">${art('Theme','palette')}<span class="item-name">Theme</span></button>
 <button class="item" onclick="partyTool('Decoration')">${art('Decoration','spark')}<span class="item-name">Decoration</span></button>
 <button class="item" onclick="openMall('Mic Seat Effects')">${art('Mic Ring','ring')}<span class="item-name">Mic Ring</span></button>
 <button class="item" onclick="openAudioPlayer()">${art('Music','guitar')}<span class="item-name">Music</span></button>
 <button class="item" onclick="openCalc()">${art('Calc','coin')}<span class="item-name">Calc</span></button>
 <button class="item" onclick="shareRoom()">${art('Share','users')}<span class="item-name">Share</span></button></div>
 ${tog('sk_sound','Sound Effects')}
 <h3 class="shine">Sound Settings (5)</h3>
 ${tog('sk_roomsound','Room Sound')}${tog('sk_giftsound','Gift Sound')}
 ${tog('sk_monitor','Monitor')}${tog('sk_denoise','Denoise')}
 <h3 class="shine">Animation Settings (5)</h3>
 ${tog('sk_anim','Floating')}${tog('sk_giftanim','Gift')}${tog('sk_caranim','Car')}
 ${tog('sk_frameanim','Frame')}${tog('sk_gifavatar','Gif Avatar')}`);};


/* ===== Room roles: Owner > Super Admin (ek) > Admin > Member ===== */
function myRoomRole(){if(!room||!me)return null;
 if(me.role==='owner'||room.ownerId===me.id)return'owner';
 if(me.coOwner||me.displayId==='1003')return'coowner'; /* v231 Muskan Co-Owner */
 return (room.admins||{})[me.id]||null;}
function myRoomRank(){const r=myRoomRole();return r==='owner'?3:r==='coowner'?2.5:r==='super'?2:r==='admin'?1:0;}
function roomRoleOfId(userId){if(!room||!userId)return null;
 if(room.ownerId===userId)return'owner';
 const m=(room.members||[]).find(x=>x.userId===userId);
 if(m&&m.role==='owner')return'owner';
 if(m&&(m.coOwner||m.displayId==='1003'))return'coowner';
 return (room.admins||{})[userId]||(m&&m.roomRole)||null;}
function roomRankOfId(userId){const r=roomRoleOfId(userId);return r==='owner'?3:r==='coowner'?2.5:r==='super'?2:r==='admin'?1:0;}
function roomRoleBadge(userId){const r=roomRoleOfId(userId);
 if(r==='owner')return'<span class="badge room-role-badge owner">👑 Owner</span>';
 if(r==='coowner')return'<span class="badge room-role-badge coowner">💎 Co-Owner</span>';
 if(r==='super')return'<span class="badge room-role-badge super">⭐ Super Admin</span>';
 if(r==='admin')return'<span class="badge room-role-badge admin">🛡️ Admin</span>';return'';}
window.openRoomAdmins=()=>{if(!room)return;
 const iAmOwner=room.ownerId===me.id||me.role==='owner'||me.coOwner||me.displayId==='1003';
 const order={owner:0,coowner:1,super:2,admin:3};
 const list=[...(room.members||[])].sort((a,b)=>(order[roomRoleOfId(a.userId)]??3)-(order[roomRoleOfId(b.userId)]??3));
 const row=m=>{const r=roomRoleOfId(m.userId),u=displayUser(m);
  const btns=iAmOwner&&r!=='owner'&&r!=='coowner'?`<span class="admin-btns">
   <button class="${r==='admin'?'on':''}" onclick="setRoomRole('${m.userId}','${r==='admin'?'none':'admin'}')">🛡️ Admin</button>
   <button class="${r==='super'?'on super-on':''}" onclick="setRoomRole('${m.userId}','${r==='super'?'none':'super'}')">⭐ Super</button>
   ${r?`<button class="admin-remove" onclick="setRoomRole('${m.userId}','none')">Remove</button>`:''}</span>`:'';
  return `<div class="admin-row">${avatarHtml(u,'avatar mini-av')}
   <span class="admin-row-txt"><b>${esc(u.name)}${m.userId===me.id?' (You)':''}</b>
   <small>ID ${esc(m.displayId||'')} • Lv${m.level||0}${m.online?' • ● Online':' • Offline'}</small></span>
   ${roomRoleBadge(m.userId)||'<span class="admin-member">Member</span>'}${btns}</div>`;};
 sheet(`<div class="opt-head"><span class="opt-head-logo">🛡️</span><div><h2>Room Admins</h2>
 <p>Owner kisi ko bhi Admin bana sakta hai</p></div></div>
 <div class="admin-explain">
  <p><b>🛡️ Admin</b> — mic open/lock, mute/unmute, down.</p>
  <p><b>⭐ Super Admin</b> — Admin wale sab kaam + YouTube change, Room Settings (mode), Theme, Notice, Kick. Super Admin <b>sirf ek</b> hota hai.</p>
  <p><b>👑 Owner</b> — sab se upar. Admin/Super sirf Owner bana sakta hai; Super Admin Owner se kam hai, Owner ko mute/kick/down nahi kar sakta.</p>
 </div>
 ${iAmOwner?'<p class="hint">Member ke naam ke saath Admin ya Super dabayein. Dobara dabane se role hat jayega.</p>':'<p class="hint">Aapka role: <b>'+(myRoomRole()==='super'?'⭐ Super Admin':myRoomRole()==='admin'?'🛡️ Admin':'Member')+'</b> — role sirf room Owner de sakta hai.</p>'}
 <div class="admin-list">${list.map(row).join('')||'<p class="hint">Room mein koi member nahi</p>'}</div>
 ${myRoomRank()>=1?`<h3 class="shine">🚫 Room ban unban (Admin)</h3>
 <p class="hint">Gaali / doosri app / link par 30 minute room ban lagta hai. ID likh kar unban karein.</p>
 <div class="row"><input id="unban-id" placeholder="Member ID" inputmode="numeric">
 <button class="small gold" onclick="adminUnbanById()">Unban</button></div>`:''}`);};
window.setRoomRole=async(userId,role)=>{if(window._roleBusy)return;window._roleBusy=true;
 try{const d=await post(`/api/rooms/${room.id}/role`,{userId,role});room=d.room;
  const m=(room.members||[]).find(x=>x.userId===userId);
  toast(role==='super'?'⭐ '+(m?m.name:'Member')+' Super Admin ban gaya':role==='admin'?'🛡️ '+(m?m.name:'Member')+' Admin ban gaya':'Admin role hat gaya');
  openRoomAdmins();patchRoomDom();
 }catch(e){toast(e.message)}finally{window._roleBusy=false;}};
window.kickMember=async(userId)=>{if(myRoomRank()<2)return toast('Kick sirf Owner ya Super Admin kar sakta hai');
 try{room=(await post(`/api/rooms/${room.id}/kick`,{userId})).room;closeSeatMenu();patchRoomDom();toast('Member room se nikaal diya');}
 catch(e){toast(e.message)}};

/* v202 Koni: seaton ka option — 5 type ki pyari seats, banda khud
   change karke lagaye, saare rooms mein equally (Normal/Family/Sweet/
   Couple/YouTube/Chat/Meeting). Halki si alag-alag movement, light
   shining design. Apni seat apni pasand ki; khaali seats room owner
   ki pasand wali taake room ek jaisa pyara lage. Royal free hai, premium 4 seats LOCKED hain — coins se unlock,
   Owner ke liye bilkul free (Koni 2026-12-23). */
const SEAT_STYLES_UI=[
 ['royal','🔴 Red Lock','Simple laal gol lock seat — FREE',0],
 ['golden','🟡 Golden Lock','Simple sunehri gol lock seat',10000],
 ['emerald','🟢 Green Lock','Simple sabz gol lock seat',6000],
 ['sapphire','🔵 Blue Lock','Simple neeli gol lock seat',8000],
 ['rose','🩷 Pink Lock','Simple gulabi gol lock seat',6000],
 ['diamond-mic','Diamond Mic','Premium diamond seat — DP bilkul centre mein',35000,1],
 ['red-diamond','Red Diamond','Premium diamond seat — DP bilkul centre mein',38000,1],
 ['gold-diamond','Gold Diamond','Premium diamond seat — DP bilkul centre mein',45000,1],
 ['purple-diamond','Purple Diamond','Premium diamond seat — DP bilkul centre mein',40000,1],
 ['black-diamond','Black Diamond','Premium diamond seat — DP bilkul centre mein',42000,1]]; /* v291 Koni FINAL: Diamond Mic + 4 diamond designs + 5 simple lock, baaki premium khatm */
/* v203 Koni correction: paanch pyari seats nahi — YouTube wali
   Royal Red seat sab rooms mein default FREE, uske ilawa 4 premium
   look/movement seats LOCKED — coins se unlock, Owner ke liye
   FREE. Price server/catalog se aati hai (Owner Panel se badalti
   hai), ye sirf fallback hai. Ek dafa unlock = hamesha ki. */
function seatStylePrice(k){const o=(cat&&cat.settings&&cat.settings.seatStylePrices)||(me&&me.seatStylePrices)||{};
 if(o[k]!=null)return +o[k]||0;const f=SEAT_STYLES_UI.find(x=>x[0]===k);return f?f[3]:0;}
function seatStyleOwned(k){if(k==='royal'||!seatStylePrice(k)||!me)return true;
 return me.role==='owner'||(me.inventory||[]).includes('seat-'+k)||(me.inventory||[]).includes('mic-'+k)||(me.seatStylesOwned||[]).includes(k);}
function seatStyleKey(k){if(['royal-golden-crown','golden-wings','lion-king','vip-elite','phoenix'].includes(k))return'diamond-mic';return SEAT_STYLES_UI.some(x=>x[0]===k)?k:'royal';} /* v291 hataya design = Diamond Mic */
window.openSeatStyles=()=>{if(!me)return;const cur=seatStyleKey(me.seatStyle);
 const _ssCard=([k,label,sub,p0,pack])=>{const own=seatStyleOwned(k),price=seatStylePrice(k);
  return `<button class="seat-style-card ${cur===k?'on':''} ${own?'':'locked'}" onclick="setSeatStyle('${k}')" aria-label="${label}">
  ${pack?`<span class="mic-theme-preview seat-pack-preview">${avatarHtml({...me,equipped:{...(me.equipped||{}),frameOff:true}},'avatar mic-theme-av seat-pack-av')}<img class="mic-theme-frame seat-pack-frame" src="${seatDesignImg(k)}" alt="" loading="lazy" decoding="async">${SEAT_SPARKLES}${price?'<span class="premium-badge">PREMIUM</span>':'<span class="premium-badge free-badge">FREE</span>'}</span>`
        :`<span class="seat seat-style-${k} seat-preview">${own?'':'<span class="seat-lock-badge">🔒</span>'}<span class="face">${icon('lock','seat-ic')}</span><span class="seat-name">${label.split(' ').slice(1).join(' ')}</span></span>`}
  <b>${label}</b><small>${sub}</small>${cur===k?'<em>✓ Lagi hui hai</em>':own?'<em class="tap">Tap karke lagao</em>':`<em class="locked">🔒 🪙 ${price.toLocaleString()} coins — Unlock karo</em>`}</button>`;};
 sheet(`<div class="opt-head"><span class="opt-head-logo">🪑</span><div><h2>Seat Style</h2><p>Baithne wali mic seat ke premium designs — DP centre mein</p></div></div>
 <h3 class="mic-theme-sec vip">💎 Premium Diamond Seat Designs (5)</h3>
 <div class="seat-style-grid">${SEAT_STYLES_UI.filter(x=>x[4]).map(_ssCard).join('')}</div>
 <h3 class="mic-theme-sec">🔒 Simple Lock Seats (5)</h3>
 <div class="seat-style-grid">${SEAT_STYLES_UI.filter(x=>!x[4]).map(_ssCard).join('')}</div>
 <p class="hint">Ye seat har room mein aapki mic par waisi hi lagegi. Premium seat ek dafa coins se unlock hogi, phir hamesha aapki hai${me.role==='owner'?' — Owner ke liye sab seats bilkul FREE hain 👑':''}.</p>`);};
window.setSeatStyle=async(k)=>{if(window._seatStyleBusy)return;
 const label0=(SEAT_STYLES_UI.find(x=>x[0]===k)||[])[1]||k;
 if(!seatStyleOwned(k)){const price=seatStylePrice(k);
  const ok=await askSheet({title:'🔒 '+label0,icon:'lock',noField:true,okText:'🪙 '+price.toLocaleString()+' coins — Unlock',
   hint:'Ye premium seat locked hai. Unlock karne par '+price.toLocaleString()+' coins katega, phir ye seat hamesha aapki ho jayegi — har room mein lagegi. Aapke coins: '+(me.coins==='∞'?'∞':Number(me.coins||0).toLocaleString())});
  if(!ok){openSeatStyles();return;}}
 window._seatStyleBusy=true;
 try{const d=await post('/api/profile/seat-style',{style:k});me=d.user;
  if(room){const mm=room.members.find(x=>x.userId===me.id);if(mm)mm.seatStyle=k;
   if(room.ownerId===me.id)room.ownerSeatStyle=k;patchRoomDom();}
  const label=(SEAT_STYLES_UI.find(x=>x[0]===k)||[])[1]||k;
  toast(d.unlocked?(me.role==='owner'?label+' unlock ho gayi 🔓 Owner ke liye FREE 👑 — seat lag gayi ✓':label+' unlock ho gayi 🔓 🪙 '+Number(d.price||0).toLocaleString()+' coins kate — seat lag gayi ✓'):label+' seat lag gayi ✓');openSeatStyles();
 }catch(e){toast(e.message)}finally{window._seatStyleBusy=false;}};

/* v221 Koni Premium Mic Themes — Golden VIP / Diamond / Neon (FREE) /
   Royal Fire. DP centre saaf, frame+glow gird, bolne par sound-wave.
   Room theme se bilkul alag select hota hai. */
const MIC_THEMES_UI=[
 ['golden-vip','Golden VIP','Gold metallic wings + crown, premium shine',15000,'#f5c542'],
 ['diamond','Diamond','Crystal diamond frame, sparkling reflections',20000,'#bfe3ff'],
 ['royal-fire','Royal Fire','Golden dragon royal fire frame',25000,'#fb923c'],
 ['emperor-crown','Emperor Crown','VIP exclusive royal crown frame',30000,'#f59e0b'],
 ['diamond-royal','Diamond Royal','VIP exclusive royal crown frame',28000,'#60a5fa']]; /* v292 Koni: 20 FREE kachra khatm, sirf 5 VIP premium mic themes */
function micThemeList(){return (cat&&cat.micThemes&&cat.micThemes.length)?cat.micThemes.map(t=>[t.key,t.name,'',t.price,t.color,0]):MIC_THEMES_UI;} /* v278: 20 designs kahin nahi — Seat Style sirf 5 simple lock, Mic Theme purane 25 */
function micThemePrice(k){const o=(cat&&cat.settings&&cat.settings.micThemePrices)||(me&&me.micThemePrices)||{};
 if(o[k]!=null)return +o[k]||0;const f=MIC_THEMES_UI.find(x=>x[0]===k);return f?f[3]:0;}
function micThemeOwned(k){if(!micThemePrice(k)||!me)return true;
 return me.role==='owner'||(me.inventory||[]).includes('mic-'+k)||(me.micThemesOwned||[]).includes(k);}
function micThemeKey(k){return MIC_THEMES_UI.some(x=>x[0]===k)?k:'';}
function micThemeImg(k){return 'https://sahil-khan-assets.pages.dev/assets/mic-themes/mic-'+k+'.webp?v=283';}
function seatDesignImg(k){return 'https://sahil-khan-assets.pages.dev/assets/seat-designs/seat-'+k+'.webp?v=293';} /* v293 diamond seat animated shine Cloudflare se */
const SEAT_SPARKLES='<span class="seat-diamond-sparkles" aria-hidden="true"><i></i><i></i><i></i></span>'; /* v291 halki shining star sparkle, centre fixed */
window.openMicThemes=()=>{if(!me)return;const cur=micThemeKey(me.micTheme);
 const _mtCard=([k,label,sub])=>{const own=micThemeOwned(k),price=micThemePrice(k);
  return `<button class="mic-theme-card ${cur===k?'on':''}" onclick="setMicTheme('${k}')" aria-label="${label}">
  ${price?'<span class="premium-badge">PREMIUM</span>':'<span class="premium-badge free-badge">FREE</span>'}
  <span class="mic-theme-preview">${avatarHtml({...me,equipped:{...(me.equipped||{}),frameOff:true}},'avatar mic-theme-av')}<img class="mic-theme-frame" src="${micThemeImg(k)}" alt="" loading="lazy" decoding="async"></span>
  <b>${label}</b><small>${sub||''}</small>${cur===k?'<em>✓ Laga hua hai</em>':own?'<em class="tap">Tap karke lagao</em>':`<em class="locked">🔒 🪙 ${price.toLocaleString()} coins — Unlock karo</em>`}</button>`;};
 const _vip=micThemeList(); /* v292 sirf 5 VIP premium */
 sheet(`<div class="opt-head"><span class="opt-head-logo">🎤</span><div><h2>Mic Theme</h2><p>Premium mic seat themes — DP centre mein saaf, frame gird, bolne par sound-wave</p></div></div>
 <h3 class="mic-theme-sec vip">👑 VIP Exclusive Themes</h3>
 <div class="mic-theme-grid">${_vip.map(_mtCard).join('')}</div>
 ${cur?`<button class="small" style="width:100%" onclick="setMicTheme('none')">Mic theme hatao</button>`:''}
 <p class="hint">Mic theme sirf aapki mic seat par lagega, har room mein. Room ka background alag hai — Room Options &gt; Room Theme se badalta hai.${me.role==='owner'?' Owner ke liye sab mic themes bilkul FREE hain 👑':''}</p>`);};
window.setMicTheme=async(k)=>{if(window._micThemeBusy)return;
 const label0=k==='none'?'Mic theme':((MIC_THEMES_UI.find(x=>x[0]===k)||[])[1]||k);
 if(k!=='none'&&!micThemeOwned(k)){const price=micThemePrice(k);
  const ok=await askSheet({title:'🔒 '+label0,icon:'crown',noField:true,okText:'🪙 '+price.toLocaleString()+' coins — Unlock',
   hint:'Ye premium mic theme locked hai. Unlock karne par '+price.toLocaleString()+' coins katega, phir ye theme hamesha aapka ho jayega. Aapke coins: '+(me.coins==='∞'?'∞':Number(me.coins||0).toLocaleString())});
  if(!ok){openMicThemes();return;}}
 window._micThemeBusy=true;
 try{const d=await post('/api/profile/mic-theme',{theme:k});me=d.user;
  if(room){const mm=room.members.find(x=>x.userId===me.id);if(mm)mm.micTheme=me.micTheme;
   if(room.ownerId===me.id)room.ownerMicTheme=me.micTheme;patchRoomDom();}
  toast(k==='none'?'Mic theme hat gaya ✓':d.unlocked?(me.role==='owner'?label0+' unlock ho gaya 🔓 Owner ke liye FREE 👑 — mic par lag gaya ✓':label0+' unlock ho gaya 🔓 🪙 '+Number(d.price||0).toLocaleString()+' coins kate — mic par lag gaya ✓'):label0+' mic par lag gaya ✓');openMicThemes();
 }catch(e){toast(e.message)}finally{window._micThemeBusy=false;}};

/* v264 LiveKit FREE test room (Koni): Agora se alag, sirf test ke liye.
   SDK lazy-load hota hai (sirf yahan tap par), app halki rehti hai.
   Key server par na ho to saaf message, Agora voice par koi asar nahi. */
let _lkRoom=null,_lkMicOn=false;
const lkStatus=t=>{const el=document.getElementById('lk-status');if(el)el.textContent=t;};
const lkPeople=()=>{const el=document.getElementById('lk-people');if(!el||!_lkRoom)return;
 const names=[(_lkRoom.localParticipant?.name||me.name)+' (You)'+(_lkMicOn?' 🎤':' 🔇')];
 _lkRoom.remoteParticipants?.forEach(p=>names.push((p.name||p.identity)+' 🎧'));
 el.innerHTML=names.map(n=>`<div class="lk-person">${esc(n)}</div>`).join('')||'<div class="lk-person">Abhi koi nahi</div>';};
window.openLiveKitTest=()=>{
 sheet(`<div class="opt-head"><span class="opt-head-logo">🎙️</span><div><h2>LiveKit Test Room</h2><p>Free voice test — Agora rooms waise hi chal rahe hain, ye alag test hai</p></div></div>
 <div class="lk-box"><div id="lk-status" class="lk-status">Ready — Join dabao, mic allow karo, dusre phone se bhi yahin join karke voice test karo.</div>
 <div id="lk-people" class="lk-people"></div>
 <div class="lk-btns">
 <button class="lk-btn lk-join" onclick="lkJoin()">Join Test Room</button>
 <button class="lk-btn" id="lk-mic-btn" onclick="lkToggleMic()">🎤 Mic ON/OFF</button>
 <button class="lk-btn lk-leave" onclick="lkLeave()">Leave</button>
 </div>
 <p class="hint">Android par mic + reconnection test: join karke net band/chalu karo — room khud dobara judna chahiye, status yahan dikhega.</p></div>`);};
const lkLoadSdk=()=>new Promise((ok,no)=>{if(window.LivekitClient)return ok();
 const s=document.createElement('script');s.src='https://sahil-khan-assets.pages.dev/assets/vendor/livekit-client.umd.min.js';
 s.onload=()=>window.LivekitClient?ok():no(new Error('LiveKit load nahi hua'));
 s.onerror=()=>no(new Error('LiveKit load nahi hua — net check karo'));document.head.appendChild(s);});
window.lkJoin=async()=>{try{
 lkStatus('⏳ Server se token le rahe hain…');
 const d=await api('/api/livekit/token',{method:'POST',body:JSON.stringify({})});
 if(!d.enabled){lkStatus('ℹ️ '+d.message);return;}
 lkStatus('⏳ LiveKit load ho raha hai…');await lkLoadSdk();
 if(_lkRoom){try{await _lkRoom.disconnect()}catch(_){}_lkRoom=null;}
 const LK=window.LivekitClient;
 _lkRoom=new LK.Room({adaptiveStream:true,dynacast:true});
 _lkRoom.on(LK.RoomEvent.ParticipantConnected,lkPeople)
  .on(LK.RoomEvent.ParticipantDisconnected,lkPeople)
  .on(LK.RoomEvent.TrackSubscribed,t=>{if(t.kind==='audio'){const el=t.attach();el.autoplay=true;document.body.appendChild(el);}})
  .on(LK.RoomEvent.TrackUnsubscribed,t=>t.detach().forEach(e=>e.remove()))
  .on(LK.RoomEvent.Reconnecting,()=>lkStatus('🔄 Net gaya — dobara jud rahe hain…'))
  .on(LK.RoomEvent.Reconnected,()=>{lkStatus('✅ Dobara jud gaya — voice chalni chahiye');lkPeople();})
  .on(LK.RoomEvent.Disconnected,()=>{lkStatus('Leave ho gaya. Dobara test ke liye Join dabao.');_lkMicOn=false;});
 lkStatus('⏳ Test room se jud rahe hain…');
 await _lkRoom.connect(d.url,d.token);
 await _lkRoom.localParticipant.setMicrophoneEnabled(true);_lkMicOn=true;
 lkStatus('✅ Jud gaye! Mic ON hai — bolo, dusre phone par sunai dena chahiye.');lkPeople();
}catch(e){lkStatus('⚠️ '+(e.message||'Join nahi hua — mic permission / net check karo'));}};
window.lkToggleMic=async()=>{if(!_lkRoom)return toast('Pehle Join dabao');
 try{_lkMicOn=!_lkMicOn;await _lkRoom.localParticipant.setMicrophoneEnabled(_lkMicOn);
 lkStatus(_lkMicOn?'🎤 Mic ON':'🔇 Mic OFF');lkPeople();}catch(e){toast(e.message)}};
window.lkLeave=async()=>{if(_lkRoom){try{await _lkRoom.disconnect()}catch(_){}_lkRoom=null;}
 _lkMicOn=false;lkStatus('Leave ho gaya. Dobara test ke liye Join dabao.');
 const el=document.getElementById('lk-people');if(el)el.innerHTML='';};

window.openMicChange=()=>{ /* v437 Khan: Room Options Mic tile — seat design + mic theme dono yahin */
 const tile=(ic,label,sub,fn,col)=>`<button class="opt-tile store-tile" style="--oc:${col}" onclick="${fn}"><span class="opt-logo">${icon(ic,'ic')}</span><b>${label}</b><small>${sub}</small></button>`;
 sheet(`<div class="room-opts room-opts-clean"><div class="opt-head"><span class="opt-head-logo">${icon('mic','ic')}</span><div><h2>Mic Change</h2><p>Seat design aur mic theme</p></div></div>
 <div class="opt-grid store-grid mic-change-grid">
 ${tile('crown','Seat Design','Diamond • Lock',"openSeatStyles()",'#f5c542')}
 ${tile('mic','Mic Theme','Premium Frames',"openMicThemes()",'#a855f7')}
 </div></div>`);};
window.openRoomOptions=()=>{
 const tile=(ic,label,sub,fn,col)=>`<button class="opt-tile store-tile" style="--oc:${col}" onclick="${fn}"><span class="opt-logo">${icon(ic,'ic')}</span><b>${label}</b><small>${sub}</small></button>`;
 sheet(`<div class="room-opts room-opts-clean"><div class="opt-head"><span class="opt-head-logo">${icon('spark','ic')}</span><div><h2>Room Options</h2><p>Games, Mall, Deals, Theme, Mic aur Room</p></div></div>
 <div class="opt-grid store-grid">
 ${tile('game','5 Games','Greedy • Red',"openRoomGame('greedy')",'#f97316')}
 ${tile('bag','Mall','App Store',"openMall('Frame')",'#fb7185')}
 ${tile('trophy','Deals','Events','openEvents()','#ef4444')}
 ${tile('palette','Theme','Background Change','openThemes()','#8b5cf6')}
 ${tile('mic','Mic','Seat • Mic Design','openMicChange()','#06b6d4')}
 ${tile('home','Room Change','Rooms • 20/10/8 Mic','openRoomChange()','#22c55e')}
 </div></div>`);};
/* v438 Khan: Room Change — multiple rooms switch + 20/10/8 mic count yahin */
window.openRoomChange=async()=>{if(!room)return;const isHost=myRoomRank()>=2;const cur=room.seats?room.seats.length:10;
 sheet(`<div class="room-change"><div class="opt-head"><span class="opt-head-logo">🏠</span><div><h2>Room Change</h2><p>Doosra room chuno, mic count bhi yahin se</p></div></div>
 <div class="rs-sec"><b>🎤 Mic Count — is room mein</b>
  <div class="rs-quick rc-mics">${[20,10,8].map(n=>`<button class="${cur===n?'on':''}" ${isHost?'':'disabled'} onclick="rcSetMicCount(${n})">${n} Mic</button>`).join('')}</div>
  <p class="hint">${isHost?'Mic kam karne par baithe members pehli seats par safe rahenge, kick nahi honge.':'Mic count sirf Owner ya Super Admin badal sakta hai.'}</p></div>
 <div class="rs-sec"><b>🏠 Rooms — tap karke switch karo</b><div id="rc-rooms"><p class="hint">Rooms load ho rahe hain…</p></div></div></div>`);
 try{const d=await api('/api/rooms');const rooms=d.rooms||[];window._roomsCache=rooms;const el=document.getElementById('rc-rooms');if(!el)return;
  el.innerHTML=rooms.length?rooms.map(r=>{const here=r.id===room.id;return `<button class="rc-room ${here?'on':''}" ${here?'disabled':''} onclick="closeSheet();joinRoom('${esc(r.id)}')"><span class="rc-room-main"><b>${esc(r.name||'Room')}</b><small>${esc(r.ownerName||'')} • ${r.onlineCount||0} online • ${r.seatCount||10} mic${r.locked?' • 🔒':''}</small></span><em>${here?'✓ Current':'Switch ›'}</em></button>`}).join(''):'<p class="hint">Abhi koi doosra room nahi hai.</p>';
 }catch(e){const el=document.getElementById('rc-rooms');if(el)el.innerHTML='<p class="hint">Rooms load nahi hue — net check karke dobara kholo.</p>';}};
window.rcSetMicCount=async(n)=>{if(!room||window._rcBusy)return;if(myRoomRank()<2)return toast('Mic count sirf Owner ya Super Admin badal sakta hai');
 if(room.seats&&room.seats.length===n)return toast(n+' mic pehle se hai ✓');window._rcBusy=true;
 try{const d=await post(`/api/rooms/${room.id}/settings`,{seatCount:n});room=d.room;renderRoom(true);toast(n+' mic ho gaye ✓');openRoomChange();}
 catch(e){toast(e.message)}finally{window._rcBusy=false;}};


/* One room, modes inside settings: Normal/Family/Sweet/Couple/YouTube/Chat/Meeting */
const ROOM_MODES_UI=[['room','🏠 Normal','10 mic'],['family','🕌 Family','8 mic'],['sweet','💗 Sweet','10 mic'],['couple','💞 Couple','2 mic'],['youtube','▶️ YouTube','8 mic'],['chat','💬 Chat','8 mic'],['meeting','🤝 Meeting','4 mic']];
window.openRoomSettings=()=>{if(!room)return;const isHost=myRoomRank()>=2;const sc=room.seats?room.seats.length:10;
 sheet(`<div class="opt-head"><span class="opt-head-logo">⚙️</span><div><h2>Room Settings</h2><p>Members, mic seats aur room — sab yahin se</p></div></div>
 <div class="rs-sec"><b>🎤 Mic Seats — members badhao / kam karo</b>
  <div class="rs-seatrow"><button class="rs-step" ${isHost?'':'disabled'} onclick="rsSeatStep(-1)">−</button>
  <div class="rs-seatnum"><b id="rs-seat-count">${sc}</b><small>mic seats (2–20)</small></div>
  <button class="rs-step" ${isHost?'':'disabled'} onclick="rsSeatStep(1)">+</button></div>
  <div class="rs-quick">${[2,4,8,10,15,20].map(n=>`<button class="${sc===n?'on':''}" ${isHost?'':'disabled'} onclick="rsSetSeats(${n})">${n} mic</button>`).join('')}</div></div>
 <div class="rs-sec"><b>🏠 Room Mode</b>
  <div class="mode-grid">${ROOM_MODES_UI.map(([k,label,sub])=>`<button class="mode-btn ${room.type===k?'on':''}" ${isHost?`onclick="setRoomMode('${k}')"`:'disabled'}><b>${label}</b><small>${sub}</small>${room.type===k?'<em>✓ Current</em>':''}</button>`).join('')}</div></div>
 <div class="rs-sec"><b>✏️ Room Name & Notice</b>
  <label class="rs-label">Room name<input id="rs-name" maxlength="60" value="${esc(room.name||'')}" ${isHost?'':'disabled'}></label>
  <label class="rs-label">Notice<input id="rs-notice" maxlength="200" value="${esc(room.notice||'')}" ${isHost?'':'disabled'}></label></div>
 <div class="rs-sec"><b>🔒 Room Lock / Password</b>
  <label class="rs-check"><input type="checkbox" id="rs-locked" ${room.locked?'checked':''} ${isHost?'':'disabled'}> Room lock karo — password ke baghair koi nahi aayega</label>
  <label class="rs-label">Password (4+ character)<input id="rs-password" type="text" maxlength="40" placeholder="${room.locked?'Naya password likho ya khaali chhodo':'Password likho'}" ${isHost?'':'disabled'}></label></div>
 <div class="rs-sec"><b>🪑 Seat Style — 5 pyari seats</b>
  <p class="hint">Apni seat khud change karo — har room mein wahi seat lagegi, halki pyari movement ke saath.</p>
  <button class="gold rs-save" onclick="openSeatStyles()">🪑 Seat Style Change Karo</button></div>
 ${isHost?'<button class="gold rs-save" onclick="saveRoomSettings()">💾 Save Settings</button>':'<p class="hint">Settings sirf Owner ya Super Admin badal sakta hai.</p>'}
 <div class="rs-actions">
  <button onclick="openThemes()">🎨 Theme</button>
  <button onclick="openRoomAdmins()">👑 Admins</button>
  <button onclick="rsLockAll(true)">🔒 All Mic Lock</button>
  <button onclick="rsLockAll(false)">🔓 All Mic Unlock</button>
  <button onclick="shareRoom()">💌 Invite / Share</button>
  <button onclick="openRoomGame('greedy')">🎮 5 Games</button>
 </div>`);};
window.rsSeatStep=d=>{const el=$('rs-seat-count');if(!el)return;let n=parseInt(el.textContent,10)+d;n=Math.max(2,Math.min(20,n));el.textContent=n;}; /* v145: 2-20 */
window.rsSetSeats=n=>{const el=$('rs-seat-count');if(el)el.textContent=Math.max(2,Math.min(20,parseInt(n,10)||2));};
window.saveRoomSettings=async()=>{if(!room)return;
 const body={name:$('rs-name')?.value,notice:$('rs-notice')?.value,
  seatCount:parseInt($('rs-seat-count')?.textContent,10)||undefined,
  locked:!!$('rs-locked')?.checked,password:$('rs-password')?.value||''};
 try{const d=await post(`/api/rooms/${room.id}/settings`,body);room=d.room;closeSheet();renderRoom(true);
  toast('Room Settings save ho gayi ✓ '+room.seats.length+' mic seats'+(room.locked?' • 🔒 Locked':''));}
 catch(e){toast(e.message)}};
window.rsLockAll=async(locked)=>{if(!room)return;const mine=room.seats.find(x=>x.userId===me.id)||room.seats[0];
 try{room=(await postRetry(`/api/rooms/${room.id}/seat`,{seat:mine?mine.n:1,action:'lockall',locked},'⏳ Thoda wait karein')).room;
  patchRoomDom();toast(locked?'All mics locked 🔒':'All mics unlocked 🔓');openRoomSettings();}
 catch(e){toast(e.message)}};
/* v200 Koni: YouTube mein baithe-baithe YouTube OFF karke doosra
   room (Chat / Family / Normal ...) laane ka option saamne chahiye
   tha — pehle ye Settings ke andar chhupa tha, nazar hi nahi aata
   tha. Ab YouTube room mein Notice wali line mein chhota sa
   "Room Mode" button hai, Options aur three-dot se bhi seedha
   yahi sheet khulti hai. Mode badalte hi YouTube band (server
   room.yt=null), wahi ek room doosre mode mein aa jata hai,
   baithe bande apni seat par rehte hain. */
window.openRoomModes=()=>{if(!room)return;const isHost=myRoomRank()>=2;
 sheet(`<div class="opt-head"><span class="opt-head-logo">🔄</span><div><h2>Room Mode</h2><p>${room.type==='youtube'?'YouTube band karke doosra room yahin se lao':'Ek hi room — mode yahin se badlo'}</p></div></div>
 <div class="mode-grid">${ROOM_MODES_UI.map(([k,label,sub])=>`<button class="mode-btn ${room.type===k?'on':''}" ${isHost?`onclick="setRoomMode('${k}')"`:'disabled'}><b>${label}</b><small>${sub}</small>${room.type===k?'<em>✓ Current</em>':k==='youtube'?'<em>YouTube ON</em>':room.type==='youtube'?'<em>YouTube OFF</em>':''}</button>`).join('')}</div>
 ${isHost?'<p class="hint">Chat ya Family dabate hi YouTube band ho jayega aur wahi room us mode mein aa jayega. Dobara YouTube dabane se YouTube room wapas aa jayega.</p>':'<p class="hint">Room Mode sirf Owner ya Super Admin badal sakta hai.</p>'}`);};
window.setRoomMode=async(mode)=>{if(!room||window._modeBusy)return;
 if(mode===room.type){closeSheet();return;}
 window._modeBusy=true;const wasYt=room.type==='youtube';
 try{const d=await post(`/api/rooms/${room.id}/mode`,{mode});room=d.room;
  if(mode!=='youtube'){window._ytResults='';window._ytPlayingState=undefined;}
  closeSheet();renderRoom(true);
  const label=(ROOM_MODES_UI.find(x=>x[0]===mode)||[])[1]||mode;
  toast(wasYt&&mode!=='youtube'?'YouTube band ✓ '+label+' Room aa gaya':label+' Room ✓');
 }catch(e){toast(e.message)}finally{window._modeBusy=false;}};
window.openRoomGame=(g)=>{closeSheet();window._roomKept=true;game=g||'greedy';view='games';render();
 toast('🎮 5 Games — room Keep hai, upar tabs se Greedy / Red / Supercar / Football ek-ek karke khelo');};
/* v213 Koni: ek hi room mein teeno games — sheet ke andar hi tabs,
   tap karte hi wahi room/seat/voice rehte hue doosri game aa jaye. */
window.switchRoomGame=(g)=>{if(!g||g===game||view!=='games')return;
 clearTimeout(window._greedyCentreTimer);clearInterval(gameTimer);
 game=g;renderGames();};

/* ===== Room Audio Player — gallery/downloaded songs, separate from mic =====
   v180 PERMANENT gaane (Koni): ek baar select kiye gaane IndexedDB mein
   phone par save rehte hain — room chhodo, app band karo, dobara aao,
   playlist wahi milegi, gayab nahi hogi. Pehle sirf memory (object URL)
   tha, is liye reload/dobara aane par gaane ud jate the.
   v248 Koni: mute laga ho (apna ya Owner double mute) phir bhi gaana
   pure room baje, sab ko sunai de. Gaana mic track mein mix hokar
   Agora/WebRTC se sab members ko jata hai; mic mute par sirf voice
   band, gaana chalta rehta hai. Speaker OFF sirf apne kaan ke liye. */
let songAudio=null,songList=[],songIdx=-1,songWasPlaying=false;
let _songLoaded=false,_songLoadPromise=null,_songMetaSaveAt=0,_songRestorePos=0;
function songMeta(){try{return JSON.parse(localStorage.getItem('sk_song_meta')||'{}')||{};}catch(_){return{};}}
function songSaveMeta(force){
 const now=Date.now();if(!force&&now-_songMetaSaveAt<4000)return;_songMetaSaveAt=now;
 try{localStorage.setItem('sk_song_meta',JSON.stringify({
  id:songIdx>=0&&songList[songIdx]?songList[songIdx].id:null,
  volume:songAudio?songAudio.volume:.8,
  pos:songAudio&&isFinite(songAudio.currentTime)?songAudio.currentTime:0}));}catch(_){}}
function songDb(){return new Promise((resolve,reject)=>{
 if(!window.indexedDB)return reject(new Error('no-idb'));
 const req=indexedDB.open('sahil-khan-songs',1);
 req.onupgradeneeded=()=>{try{req.result.createObjectStore('songs',{keyPath:'id'});}catch(_){}};
 req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
function songDbTx(mode,fn){return songDb().then(db=>new Promise((resolve,reject)=>{
 const tx=db.transaction('songs',mode),store=tx.objectStore('songs');
 let out;try{out=fn(store);}catch(e){reject(e);return;}
 tx.oncomplete=()=>{try{db.close();}catch(_){}resolve(out&&out._v);};
 tx.onerror=()=>{try{db.close();}catch(_){}reject(tx.error);};
 tx.onabort=()=>{try{db.close();}catch(_){}reject(tx.error||new Error('abort'));};}));}
function songDbAll(){return songDbTx('readonly',store=>{const box={};
 const req=store.getAll();req.onsuccess=()=>{box._v=req.result||[];};return box;});}
function songDbPut(rec){return songDbTx('readwrite',store=>{store.put(rec);return{};});}
function songDbDel(id){return songDbTx('readwrite',store=>{store.delete(id);return{};});}
function songIdOf(f){return 's'+[f.name,f.size,f.lastModified||0].join('|').split('').reduce((a,c)=>((a*33)^c.charCodeAt(0))>>>0,5381).toString(36)+'-'+f.size;}
function songRestore(){
 if(_songLoaded)return Promise.resolve(songList);
 if(_songLoadPromise)return _songLoadPromise;
 _songLoadPromise=(async()=>{
  try{
   const rows=await songDbAll();
   rows.sort((a,b)=>(a.addedAt||0)-(b.addedAt||0));
   const have=new Set(songList.map(x=>x.id));
   for(const r of rows){if(!r||!r.blob||have.has(r.id))continue;
    songList.push({id:r.id,name:r.name||'Gaana',duration:r.duration||0,url:URL.createObjectURL(r.blob)});}
   if(songIdx<0&&songList.length){
    const meta=songMeta(),i=songList.findIndex(x=>x.id===meta.id);
    songIdx=i>=0?i:0;_songRestorePos=(i>=0&&meta.pos>2)?meta.pos:0;}
  }catch(_){/* IndexedDB na mile to is session ki playlist chalegi */}
  _songLoaded=true;_songLoadPromise=null;return songList;})();
 return _songLoadPromise;}
function songEl(){if(!songAudio){songAudio=new Audio();songAudio.preload='auto';
 songAudio.muted=roomSpeakerOff;
 const v=songMeta().volume;songAudio.volume=(typeof v==='number'&&v>=0&&v<=1)?v:.8;
 songAudio.addEventListener('ended',()=>{songSaveMeta(true);songNext(1,true);});
 songAudio.addEventListener('timeupdate',()=>{songProgress();songSaveMeta(false);
  if(songPlaying()&&Date.now()-_musicBeatAt>20000){_musicBeatAt=Date.now();songMusicState(true);}});
 songAudio.addEventListener('loadedmetadata',()=>{songProgress();
  if(_songRestorePos>2&&songAudio.duration&&_songRestorePos<songAudio.duration-2){
   try{songAudio.currentTime=_songRestorePos;}catch(_){}}
  _songRestorePos=0;});
 songAudio.addEventListener('pause',()=>{songSaveMeta(true);songUi();songMusicState(false);songBroadcastSync();});
 songAudio.addEventListener('play',()=>{songUi();songMusicState(true);songBroadcastSync();});}return songAudio;}
function songEnsureSrc(){const el=songEl();
 if(songIdx>=0&&songList[songIdx]&&el.dataset.songId!==songList[songIdx].id){
  el.src=songList[songIdx].url;el.dataset.songId=songList[songIdx].id;}
 return el;}
function ownerMutedMe(){const mine=room&&me&&room.seats.find(s=>s.userId===me.id);return !!(mine&&mine.ownerMuted);}
/* DOUBLE mute (owner/admin mute) = gaana band; unmute = wahi gaana wapas.
   Apna mic mute is se alag hai — us par gaana rukta hi nahi. */
function syncSongOwnerMute(){/* v248 Koni: mute (double mute bhi) par gaana band NAHI hoga */
 if(_mixMicGain)_mixMicGain.gain.value=myMicOn()?0.55:0;}
/* v248 room music broadcast: gaana + mic ek mixed track mein sab ko.
   Mic mute = mic gain 0, gaana phir bhi pure room. */
let _mixDest=null,_mixMicGain=null,_mixSongGain=null,_mixLocalGain=null,_mixSongSrc=null,_mixMicSrc=null,_mixMicStream=null,_mixAgoraTrack=null,_mixPublished=false,_mixBusy=false,_musicBeatAt=0;
function songPlaying(){return !!(songAudio&&!songAudio.paused&&songIdx>=0&&songList[songIdx]);}
function songMusicState(playing){if(!room||!me)return;
 post(`/api/rooms/${room.id}/music`,{playing:!!playing}).catch(()=>{});}
function mixEnsureGraph(){try{
  rtcCtx=rtcCtx||new (window.AudioContext||window.webkitAudioContext)();
  if(rtcCtx.state==='suspended')rtcCtx.resume().catch(()=>{});
  if(!_mixDest){_mixDest=rtcCtx.createMediaStreamDestination();
   _mixSongGain=rtcCtx.createGain();_mixSongGain.gain.value=0.9;_mixSongGain.connect(_mixDest);
   _mixLocalGain=rtcCtx.createGain();_mixLocalGain.gain.value=roomSpeakerOff?0:1;_mixLocalGain.connect(rtcCtx.destination);
   _mixMicGain=rtcCtx.createGain();_mixMicGain.gain.value=myMicOn()?0.55:0;_mixMicGain.connect(_mixDest);}
  if(!_mixSongSrc){const el=songEl();el.muted=false; /* local band sirf localGain se, broadcast band na ho */
   _mixSongSrc=rtcCtx.createMediaElementSource(el);
   _mixSongSrc.connect(_mixSongGain);_mixSongSrc.connect(_mixLocalGain);}
  if(micStream&&_mixMicStream!==micStream){try{if(_mixMicSrc)_mixMicSrc.disconnect();}catch(_){}
   _mixMicSrc=rtcCtx.createMediaStreamSource(micStream);_mixMicSrc.connect(_mixMicGain);_mixMicStream=micStream;}
  if(_mixMicGain)_mixMicGain.gain.value=myMicOn()?0.55:0;
  return true;}catch(_){return false;}}
async function songBroadcastSync(){if(_mixBusy)return;_mixBusy=true;
 try{
  if(songPlaying()&&room&&me){
   /* mic stream chahiye mix ke liye (mute ho tab bhi, gain 0 rahega) */
   if(!micStream){try{await ensureMic();}catch(_){}}
   if(micStream)micStream.getAudioTracks().forEach(tr=>{tr.enabled=true;}); /* mute gain se, track se nahi */
   if(!mixEnsureGraph())return;
   if(lkVoiceActive&&lkVoiceRoom){
    await lkVoicePublishTrack(_mixDest.stream.getAudioTracks()[0],'mix');
   }else if(agoraActive&&agoraClient&&window.AgoraRTC){
    if(agoraPublished&&agoraTrack){agoraPublished=false;try{await agoraClient.unpublish(agoraTrack);}catch(_){}}
    if(!_mixAgoraTrack)_mixAgoraTrack=await AgoraRTC.createCustomAudioTrack({mediaStreamTrack:_mixDest.stream.getAudioTracks()[0]});
    if(!_mixPublished){await agoraClient.publish(_mixAgoraTrack);_mixPublished=true;}
   }else{const mt=_mixDest.stream.getAudioTracks()[0];
    for(const e of rtcPeers.values()){try{if(e.sender&&e.sender.track!==mt)await e.sender.replaceTrack(mt);}catch(_){}}}
  }else{
   if(_mixPublished&&agoraClient&&_mixAgoraTrack){_mixPublished=false;try{await agoraClient.unpublish(_mixAgoraTrack);}catch(_){}}
   if(lkVoicePubKind==='mix')await lkVoiceUnpublish();
   if(micStream)micStream.getAudioTracks().forEach(tr=>{tr.enabled=myMicOn();});
   if(lkVoiceActive)lkVoicePublishSync();
   else if(agoraActive)agoraPublishSync();else if(room)syncRtc();
  }
 }catch(_){}finally{_mixBusy=false;}}
/* v216 Koni video style: white Playlist sheet — header Playlist(count),
   + add, search, song rows, neeche now-playing bar. Apna original design,
   video ka koi asset/branding copy nahi. Gaane permanent IndexedDB waisay hi. */
let _songQuery='';try{_songQuery=sessionStorage.getItem('sk_song_q')||'';}catch(_){}
function songFmt(t){if(!isFinite(t)||t<0)return'--:--';t=Math.round(t);return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');}
function songHue(name){let h=0;for(const c of String(name))h=(h*31+c.charCodeAt(0))%360;return h;}
function songListHtml(){
 if(!songList.length)return _songLoaded?'<p class="pl-empty">No songs yet — tap ＋ to add songs</p>':'<p class="pl-empty">Loading saved songs…</p>';
 const q=_songQuery.trim().toLowerCase();
 const rows=songList.map((s,i)=>({s,i})).filter(x=>!q||x.s.name.toLowerCase().includes(q));
 if(!rows.length)return '<p class="pl-empty">No song found</p>';
 return rows.map(({s,i})=>`<div class="pl-row ${i===songIdx?'on':''}" role="button" tabindex="0"
   onclick="songRowTap(event,${i})" oncontextmenu="return songRowMenu(event,${i})"
   onpointerdown="songPressStart(event,${i})" onpointerup="songPressEnd()" onpointerleave="songPressEnd()" onpointercancel="songPressEnd()">
  <span class="pl-thumb" style="--h:${songHue(s.name)}"><i>${i===songIdx&&songAudio&&!songAudio.paused?'❚❚':'♪'}</i><em>${songFmt(s.duration)}</em></span>
  <span class="pl-meta"><b>${esc(s.name)}</b><small>${i===songIdx?'Now playing':'Saved on this phone'}</small></span>
  ${i===songIdx?'<span class="pl-eq"><i></i><i></i><i></i></span>':''}</div>`).join('');}
let _songPressT=null,_songPressFired=false;
window.songPressStart=(e,i)=>{_songPressFired=false;clearTimeout(_songPressT);
 _songPressT=setTimeout(()=>{_songPressFired=true;songConfirmRemove(i);},650);};
window.songPressEnd=()=>clearTimeout(_songPressT);
window.songRowMenu=(e,i)=>{e.preventDefault();songConfirmRemove(i);return false;};
window.songRowTap=(e,i)=>{if(_songPressFired){_songPressFired=false;return;}songPlay(i);};
window.songConfirmRemove=async i=>{const s=songList[i];if(!s)return;
 let ok=false;try{ok=await askSheet({title:'Delete song?',noField:true,hint:'“'+s.name+'” playlist se hata dein?',okText:'Delete',cancelText:'Cancel'});}catch(_){}
 if(ok)songRemove(i);else openAudioPlayer();};
window.songSearch=v=>{_songQuery=v||'';try{sessionStorage.setItem('sk_song_q',_songQuery);}catch(_){}
 const el=$('song-list');if(el)el.innerHTML=songListHtml();};
window.songHintClose=()=>{try{localStorage.setItem('sk_song_hint','1');}catch(_){}
 const h=$('pl-hint');if(h)h.remove();};
window.openAudioPlayer=()=>{const cur=songIdx>=0?songList[songIdx]:null;
 const hintOff=(()=>{try{return localStorage.getItem('sk_song_hint')==='1';}catch(_){return false;}})();
 sheet(`<div class="playlist-player">
 <div class="pl-head">
  <label class="pl-icon-btn" title="Add songs">⬇<input id="song-files" type="file" accept="audio/*" multiple class="file-overlay" onchange="songPick(this)"></label>
  <b class="pl-title">Playlist(${songList.length})</b>
  <label class="pl-icon-btn pl-plus" title="Add songs">＋<input type="file" accept="audio/*" multiple class="file-overlay" onchange="songPick(this)"></label>
 </div>
 ${hintOff?'':'<div id="pl-hint" class="pl-hint"><span>Long press the song to delete</span><button onclick="songHintClose()">✕</button></div>'}
 <div class="pl-search"><input id="song-q" placeholder="Search for a song" value="${esc(_songQuery)}" oninput="songSearch(this.value)"><span>⌕</span></div>
 <div id="song-list" class="pl-list">${songListHtml()}</div>
 <div class="pl-now">
  <div class="pl-now-top">
   <span class="pl-disc ${songAudio&&!songAudio.paused?'spin':''}" style="--h:${cur?songHue(cur.name):280}">♪</span>
   <div class="pl-now-meta"><div id="song-now" class="pl-now-name">${cur?esc(cur.name):'No song selected'}</div>
    <div class="pl-seek-row"><span id="song-cur">00:00</span><input id="song-seek" type="range" min="0" max="100" value="0" oninput="songSeek(this.value)"><span id="song-dur">${cur?songFmt(cur.duration):'--:--'}</span></div>
   </div>
  </div>
  <div class="pl-controls">
   <button title="Playlist" onclick="document.getElementById('song-list')?.scrollTo({top:0,behavior:'smooth'})">☰</button>
   <button title="Previous" onclick="songNext(-1)">⏮</button>
   <button id="song-play" class="pl-main" title="Play / Pause" onclick="songToggle()">${songAudio&&!songAudio.paused?'❚❚':'▶'}</button>
   <button title="Next" onclick="songNext(1)">⏭</button>
   <span class="pl-vol"><button title="Volume" onclick="songMuteToggle()">🔊</button><input type="range" min="0" max="100" value="${Math.round((songAudio?songAudio.volume:(typeof songMeta().volume==='number'?songMeta().volume:.8))*100)}" oninput="songVolume(this.value)"></span>
  </div>
 </div></div>`,true);
 songProgress();
 songRestore().then(()=>{if(document.querySelector('.playlist-player'))openAudioPlayerRefresh();});};
function openAudioPlayerRefresh(){const t=document.querySelector('.pl-title');
 if(t)t.textContent='Playlist('+songList.length+')';
 const el=$('song-list');if(el)el.innerHTML=songListHtml();songUi();}
window.songMuteToggle=()=>{const el=songEl();
 if(_mixLocalGain)_mixLocalGain.gain.value=_mixLocalGain.gain.value>0?0:1; /* sirf apne kaan, room gaana chalta rahe */
 else el.muted=!el.muted||roomSpeakerOff;songUi();};
window.songPick=async input=>{const files=[...input.files];input.value='';if(!files.length)return;
 await songRestore();
 try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(_){}
 let added=0,saved=0,firstNew=-1;
 for(const f of files){
  const id=songIdOf(f),name=f.name.replace(/\.[^.]+$/,'');
  let i=songList.findIndex(x=>x.id===id);const existed=i>=0;
  if(!existed){songList.push({id,name,url:URL.createObjectURL(f)});i=songList.length-1;added++;}
  if(firstNew<0)firstNew=i;
  if(existed)saved++; /* pehle se save hai — dobara select par duplicate/order kharab nahi */
  else try{await songDbPut({id,name,size:f.size,type:f.type,lastModified:f.lastModified||0,addedAt:Date.now()+added,blob:f});saved++;}catch(_){}}
 toast(saved?songList.length+' gaane permanent save ho gaye 🎵 dobara aane par bhi rahenge'
  :added+' gaane add ho gaye (phone storage full — sirf is baar ke liye)');
 if(firstNew>=0)songPlay(firstNew);else openAudioPlayer();};
window.songPlay=i=>{if(!songList[i])return; /* v248 mute par bhi gaana pure room */
 songIdx=i;_songRestorePos=0;const el=songEnsureSrc();
 el.play().catch(()=>toast('Play dabayein'));songSaveMeta(true);openAudioPlayer();};
window.songToggle=async()=>{await songRestore();
 if(songIdx<0&&songList.length)songIdx=0;
 if(songIdx<0||!songList[songIdx])return toast('Pehle gallery se gaana chunein');
 const el=songEnsureSrc(); /* room se ja kar wapas aaye to wahi gaana, wahi jagah */
 if(el.paused)el.play().catch(()=>toast('Play dabayein'));else el.pause();
 setTimeout(songUi,60);};
window.songNext=(d,auto)=>{if(!songList.length)return;let n=songIdx+d;
 if(n<0)n=songList.length-1;
 if(n>=songList.length){if(auto){stopSong();return;}n=0;}songPlay(n);};
window.songRemove=async i=>{const s=songList[i];if(!s)return;
 const wasCurrent=i===songIdx,wasPlaying=songAudio&&!songAudio.paused;
 songList.splice(i,1);try{URL.revokeObjectURL(s.url);}catch(_){}
 try{await songDbDel(s.id);}catch(_){}
 if(wasCurrent){if(songAudio){songAudio.pause();songAudio.removeAttribute('src');delete songAudio.dataset.songId;}
  songIdx=songList.length?Math.min(i,songList.length-1):-1;songWasPlaying=false;
  if(wasPlaying&&songIdx>=0)songEnsureSrc().play().catch(()=>{});}
 else if(i<songIdx)songIdx--;
 songSaveMeta(true);toast('Gaana playlist se hata diya');openAudioPlayer();};
window.songSeek=v=>{const el=songEnsureSrc();if(el.duration)el.currentTime=el.duration*v/100;songSaveMeta(true);};
window.songVolume=v=>{songEl().volume=v/100;songSaveMeta(true);};
window.stopSong=()=>{if(songAudio){songAudio.pause();try{songAudio.currentTime=0;}catch(_){}}
 songWasPlaying=false;_songRestorePos=0;songSaveMeta(true);songUi();};
function songProgress(){const el=songAudio,seek=$('song-seek');if(el&&seek&&el.duration)seek.value=el.currentTime/el.duration*100;
 const c=$('song-cur'),d=$('song-dur');if(c)c.textContent=songFmt(el?el.currentTime:0);
 if(d)d.textContent=songFmt(el&&el.duration?el.duration:(songIdx>=0&&songList[songIdx]?songList[songIdx].duration:0));
 if(el&&el.duration&&songIdx>=0&&songList[songIdx]&&!songList[songIdx].duration){songList[songIdx].duration=el.duration;
  const list=$('song-list');if(list)list.innerHTML=songListHtml();}}
function songUi(){const b=$('song-play');if(b)b.textContent=songAudio&&!songAudio.paused?'❚❚':'▶';const disc=document.querySelector('.pl-disc');if(disc)disc.classList.toggle('spin',!!(songAudio&&!songAudio.paused));
 const n=$('song-now');
 if(n)n.textContent=songIdx>=0&&songList[songIdx]?songList[songIdx].name:'No song selected';
 const list=$('song-list');if(list&&_songLoaded)list.innerHTML=songListHtml();}

window.partyTool=async(tool)=>{let text='';
 if(tool==='Vote'){text=await askSheet({title:'Vote',icon:'spark',label:'Vote question?',placeholder:'Write your question',okText:'Start Vote'})||'';if(!text)return;}
 if(tool==='Dare')text=['Sing a song','Tell a joke','Say a shayari','Dance 10 seconds'][Math.floor(Math.random()*4)];
 if(tool==='PK')text=await askSheet({title:'PK Challenge',icon:'sword',label:'Who vs who?',placeholder:'e.g. Sahil vs Ahmed',okText:'Start PK'})||'PK started!';
 if(tool==='Rank')text='Top gifters: '+((room.topGifters||[]).map(x=>x.name+' '+x.coins).join(', ')||'no gifts yet');
 if(tool==='Decoration')text='Room decorated with shining gold & flowers';
 if(tool==='Music')text='Music requested by '+me.name;
 try{await post(`/api/rooms/${room.id}/party`,{tool,text});closeSheet();}catch(e){toast(e.message)}};
window.openCalc=async()=>{const a=await askSheet({title:'Coin Calculator',icon:'coin',label:'Coins?',placeholder:'e.g. 1000',type:'number',inputmode:'numeric',okText:'Calculate'});if(a)toast(a+' coins = '+(+a*1)+' points • gift value Rs approx '+(+a/10));};
async function partySay(text){try{await post(`/api/rooms/${room.id}/chat`,{text});closeSheet();}catch(e){toast(e.message)}}
window.partyDice=()=>partySay('Dice rolled: '+(1+Math.floor(Math.random()*6)));
window.partyLucky=()=>{const m=room.members[Math.floor(Math.random()*room.members.length)];
 partySay('Lucky Winner: '+(m?m.name:'—'));};
window.partyVote=async()=>{const q=await askSheet({title:'Vote',icon:'spark',label:'Vote question?',placeholder:'Write your question',okText:'Start Vote'});if(q)partySay('Vote: '+q+' (reply Yes / No)');};
/* v144 room share: doston (follow/friends) ki list, tap = PM room invite.
   Seat/mic chhode baghair sheet room ke upar khulti hai. Copy/native share
   neeche chhote button mein bhi hai. */
window.shareRoom=async()=>{if(!room)return;askNotifPermission();const rid=room.id,rname=room.name;
 sheet(`<div class="share-sheet"><div class="opt-head"><span class="opt-head-logo">💌</span>
  <div><h2>Share Room</h2><p>${esc(rname)} — dost ko tap karke invite bhejein</p></div></div>
  <div class="dm-search share-search"><span>🔍</span>
   <input id="share-q" placeholder="Search friend by name or ID" oninput="shareFilter(this.value)"></div>
  <main id="share-list" class="share-list"><p class="dm-loading">Friends load ho rahe hain…</p></main>
  <div class="share-foot">
   <button onclick="shareCopyLink()">🔗 Copy Link</button>
   <button onclick="shareNative()">📤 More Apps</button></div></div>`);
 try{const d=await api('/api/dm/inbox');
  const people=[...(d.people||[])].filter(p=>p.user&&p.user.id!==me.id)
   .sort((a,b)=>((b.relation.friend?2:b.relation.following||b.relation.follower?1:0)-(a.relation.friend?2:a.relation.following||a.relation.follower?1:0))
    ||((b.user.online?1:0)-(a.user.online?1:0)));
  window._sharePeople=people;window._shareRoomId=rid;
  const el=$('share-list');if(el)el.innerHTML=shareListHtml(people);
 }catch(e){const el=$('share-list');if(el)el.innerHTML=`<p class="hint center">Friends load nahi hue — <button class="small gold" onclick="shareRoom()">↻ Dobara try karein</button></p>`;}};
function shareListHtml(people){
 if(!people.length)return`<div class="dm-empty"><div>👥</div><b>Abhi koi friend nahi</b>
  <p>Messages mein member ko Follow karein, phir yahin se room share hoga. Ya neeche Copy Link se bhejein.</p></div>`;
 return people.map(p=>{const u=displayUser(p.user),r=p.relation||{};
  const inRoom=room&&(room.members||[]).some(m=>m.userId===u.id);
  const _ownerMe=me&&(me.role==='owner'||me.displayId==='1111'); /* v355 Owner invite unlimited */
  const tag=r.friend?'Friend ✓':r.follower?'Followed you':'Following';
  return `<div class="share-row">${dmAvatar(u,'avatar dm-av')}
   <span class="share-row-main"><b>${esc(u.name)}</b>
    <small class="${u.online?'dm-online-txt':'dm-offline-txt'}">${u.online?'● Online':'○ Offline'} • ID ${esc(u.displayId||'')} • ${tag}</small></span>
   <button class="share-send ${inRoom&&!_ownerMe?'done':''}" id="share-btn-${u.id}" ${inRoom&&!_ownerMe?'disabled':''}
    onclick="shareToFriend('${u.id}',this)">${inRoom&&!_ownerMe?'In Room ✓':'Invite 💌'}</button></div>`;}).join('');}
window.shareFilter=q=>{const el=$('share-list');if(!el)return;const t=String(q||'').trim().toLowerCase();
 const list=(window._sharePeople||[]).filter(p=>!t||String(p.user.name||'').toLowerCase().includes(t)||String(p.user.displayId||'').includes(t));
 el.innerHTML=shareListHtml(list);};
window.shareToFriend=async(uid,btn)=>{if(!window._shareRoomId)return;
 if(btn){btn.disabled=true;btn.textContent='Bhej raha…';}
 try{const d=await post(`/api/rooms/${window._shareRoomId}/share`,{userId:uid});
  if(btn){const _o=me&&(me.role==='owner'||me.displayId==='1111');
   if(_o){btn.disabled=false;btn.textContent='Invite 💌';btn.classList.remove('done');} /* v355 Owner dobara bhi bhej sakta hai */
   else{btn.textContent=d.already?'In Room ✓':'Sent ✓';btn.classList.add('done');}}
  toast(d.message||'Room invite bhej diya 💌');}
 catch(e){if(btn){btn.disabled=false;btn.textContent='Invite 💌';}toast(e.message);}};
window.shareCopyLink=async()=>{if(!room)return;
 const txt='Join my Talkiva room: '+room.name+' '+location.origin;
 try{await navigator.clipboard.writeText(txt);toast('Room link copied — doston ko bhejein');}
 catch(_){toast(txt);}};
window.shareNative=async()=>{if(!room)return;
 const txt='Join my Talkiva room: '+room.name+' '+location.origin;
 try{if(navigator.share){await navigator.share({title:'Talkiva — '+room.name,text:txt,url:location.origin});return;}}catch(_){}
 shareCopyLink();};
window._roomMenuAt=0;
window.openRoomMenu=()=>{const old=document.querySelector('.room-menu-backdrop');
 if(old){if(Date.now()-window._roomMenuAt<600)return;closeRoomMenu();return;}
 window._roomMenuAt=Date.now();
 const wrap=document.createElement('div');wrap.className='room-menu-backdrop';
 wrap.setAttribute('style','display:flex!important;visibility:visible!important;opacity:1!important;animation:none!important');
 wrap.onclick=()=>{if(Date.now()-window._roomMenuAt<600)return;closeRoomMenu();};
 /* v422 Khan: three-dot ke baad SIRF 4 cheezein — Share / Keep / Exit bade peele button + Lag Fix, baaki kachra hata diya */
 wrap.innerHTML=`<div class="room-menu room-menu-4" style="opacity:1!important;transform:none!important;animation:none!important;visibility:visible!important" onclick="event.stopPropagation()">
  <button class="room-menu-item" onclick="roomMenuShare()"><span class="room-menu-circle">${icon('share','ic')}</span><b>Share</b></button>
  <button class="room-menu-item" onclick="keepRoom()"><span class="room-menu-circle">${icon('expand','ic')}</span><b>Keep</b></button>
  <button class="room-menu-item exit" onclick="closeRoomMenu();leaveRoom()"><span class="room-menu-circle">${icon('power','ic')}</span><b>Exit</b></button>
  <button class="room-menu-item lagfix-menu-item${lagFixOn()?' on':''}" onclick="closeRoomMenu();toggleLagFix()"><span class="room-menu-circle">⚡</span><b>${lagFixOn()?'Lag Fix ON':'Lag Fix'}</b></button>
 </div>`;
 document.body.appendChild(wrap);};
window.closeRoomMenu=()=>{document.querySelectorAll('.room-menu-backdrop').forEach(o=>o.remove());};
/* v414: three-dot capture-phase tap — render se button badle ya inline
   miss ho, tap phir bhi pakda jaye; 600ms guard double-fire rokta hai */
document.addEventListener('click',e=>{const b=e.target&&e.target.closest?e.target.closest('.pro-dots'):null;
 if(b)openRoomMenu();},true);
window.roomMenuShare=async()=>{closeRoomMenu();await shareRoom();};
window.keepRoom=()=>{closeRoomMenu();if(room){window._keptRoomId=room.id;try{localStorage.setItem('sk_kept_room',room.id);}catch(_){}}window._roomKept=true;view='home';render();toast('🎤 Keep Room — aapki ID mic par room mein hi hai, left nahi hui. Room Exit karne par hi ID niklegi');}; /* v283 Koni */
window.returnRoom=()=>{clearInterval(gameTimer);window._roomKept=false;view='room';renderRoom(true);};

async function render(){syncBackBtn();const a=$('app');
 if(!me){a.innerHTML=`<div class="wrap">${header()}<img loading="lazy" decoding="async" class="splash-img" src="https://sahil-khan-assets.pages.dev/assets/talkiva-splash.jpg?v=479" alt="Talkiva"><section class="card"><h2>Welcome</h2>
  <input id="name" placeholder="Your name" autocomplete="name"><input id="email" type="email" placeholder="Email (for account)" autocomplete="email" inputmode="email">
  <span class="pw-wrap"><input id="password" type="password" placeholder="Password (6+ chars)" autocomplete="current-password" onkeydown="if(event.key==='Enter')auth('login')"><button type="button" class="pw-eye" onclick="togglePw('password',this)" aria-label="Show password" title="Show password">👁️</button></span>
  <select id="country">${(cat.countries||['Pakistan']).map(c=>`<option>${c}</option>`).join('')}</select>
  <div class="row"><button class="gold" onclick="auth('register')">Create account</button>
  <button onclick="auth('login')">Login</button><button onclick="auth('guest')">Continue as Guest</button></div>
  <div class="oauth-divider"><span>or continue with</span></div>
  <div class="oauth">
   <button class="oauth-btn fb" onclick="oauthLogin('facebook')"><span class="oauth-ic">f</span> Continue with Facebook</button>
   <button class="oauth-btn gg" onclick="oauthLogin('google')"><span class="oauth-ic">G</span> Continue with Google</button>
   <button class="oauth-btn xx" onclick="oauthLogin('x')"><span class="oauth-ic">X</span> Continue with X (Twitter)</button>
  </div>
  <p class="hint" id="oauth-hint"></p>
  <select onchange="setLang(this.value)">${[['en','English'],['ur','اردو'],['ar','العربية'],['hi','हिन्दी'],['bn','বাংলা'],['tr','Türkçe'],['id','Indonesia'],['es','Español'],['fr','Français']].map(x=>`<option value="${x[0]}" ${lang===x[0]?'selected':''}>${x[1]}</option>`).join('')}</select>
  </section></div>`;return;}
 if(room&&!window._roomKept)return renderRoom();
 if(view==='messages')return renderInbox();
 if(view==='chat')return renderChat();
 if(view==='games')return renderGames();
 if(view==='wallet')return renderWallet();
 if(view==='profile')return renderProfile();
 return renderHome();}
window.setLang=v=>{lang=v;localStorage.setItem('sk_lang',v);document.dir=(v==='ur'||v==='ar')?'rtl':'ltr';render();};
/* v162: OAuth direct entry — callback fragment token localStorage mein
   save (purana guest/email token overwrite, warna purani ID hi khulti thi),
   fragment foran saaf. Fail par saaf wajah, code generic nahi. */
(()=>{try{const m=/(?:^#|&)auth_token=([^&]+)/.exec(location.hash||'');
  if(m)localStorage.setItem('sk_token',decodeURIComponent(m[1]));}catch(_){}
 const a=new URLSearchParams(location.search).get('auth');if(!a)return;
 const msgs={'ok-google':'✅ Google se login ho gaya — welcome!','ok-x':'✅ X se login ho gaya — welcome!','ok-facebook':'✅ Facebook se login ho gaya — welcome!',
 'x-not-configured':'X login abhi on nahi — Owner ko Owner panel mein X Client Secret daalna hai.','google-not-configured':'Google login abhi on nahi — Owner ko Owner panel mein Google Client Secret daalna hai.','facebook-not-configured':'Facebook login abhi on nahi — Owner ko Owner panel mein Facebook App Secret daalna hai.',
 'x-denied':'X login cancel ho gaya — dobara try karo.','google-denied':'Google login cancel / allow nahi hua — account choose karke Allow dabao. Agar "app not verified / access blocked" aaya to Owner ko Google app publish karna hoga.',
 'google-token-failed':'Google login complete nahi hua — Owner ko Google Client Secret / redirect check karna hai.','x-token-failed':'X login complete nahi hua — Owner ko X Client Secret / callback check karna hai.',
 'google-profile-failed':'Google account ki maloomat nahi mili — dobara try karo.','x-profile-failed':'X account ki maloomat nahi mili — dobara try karo.',
 'google-no-code':'Google se wapas code nahi aaya — dobara try karo.','x-no-code':'X se wapas code nahi aaya — dobara try karo.','x-no-state':'X login adhoora reh gaya — dobara try karo.',
 'google-error':'Google login mein masla aaya — internet check karke dobara try karo.','x-error':'X login mein masla aaya — internet check karke dobara try karo.',
 'facebook-denied':'Facebook login cancel / allow nahi hua — dobara try karke Continue dabao.','facebook-no-code':'Facebook se wapas code nahi aaya — dobara try karo.',
 'facebook-token-failed':'Facebook login complete nahi hua — Owner ko Facebook App Secret / redirect check karna hai.','facebook-profile-failed':'Facebook account ki maloomat nahi mili — dobara try karo.',
 'facebook-error':'Facebook login mein masla aaya — internet check karke dobara try karo.',
 'blocked':'Ye account blocked hai.','device-limit':'Only one account per device — is device par pehle se doosra account hai. Usi purane account se login karo, ya Owner se device unban karwao.'};
 const fbc=/^\d{1,10}$/.test(new URLSearchParams(location.search).get('fbcode')||'')?new URLSearchParams(location.search).get('fbcode'):'';
 setTimeout(()=>toast((msgs[a]||('Login nahi hua — dobara try karo.'))+(fbc?' (Facebook code '+fbc+')':'')),600);
 history.replaceState(null,'',location.pathname);})();
window.oauthLogin=provider=>{
 const names={facebook:'Facebook',google:'Google',x:'X'};
 const key=(((cat||{}).settings||{}).loginKeys||{})[provider];
 const configured=(((cat||{}).settings||{}).loginConfigured||{})[provider];
 if(!key||configured===false){const msg=names[provider]+' login abhi on nahi hai — Owner ko Owner panel mein '+names[provider]+' Client Secret daalna hai. Tab tak email / guest se login karo.';
  const h=$('oauth-hint');if(h)h.textContent=msg;toast(msg);return;}
 const rnd=()=>{try{const b=new Uint8Array(18);crypto.getRandomValues(b);return[...b].map(x=>x.toString(36).padStart(2,'0')).join('');}catch(_){return Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);}};
 const state=rnd()+Date.now().toString(36)+'~'+DEVICE_ID;
 sessionStorage.setItem('sk_oauth_state',state);
 const redirect=location.origin+'/auth/'+provider+'/callback';
 const q=o=>Object.entries(o).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');
 const urls={
  facebook:'https://www.facebook.com/v19.0/dialog/oauth?'+q({client_id:key,redirect_uri:redirect,response_type:'code',scope:'email,public_profile',state}),
  google:'https://accounts.google.com/o/oauth2/v2/auth?'+q({client_id:key,redirect_uri:redirect,response_type:'code',scope:'openid email profile',state,prompt:'select_account',access_type:'online'}),
  x:'https://twitter.com/i/oauth2/authorize?'+q({response_type:'code',client_id:key,redirect_uri:redirect,scope:'tweet.read users.read',state,code_challenge:state,code_challenge_method:'plain'})};
 location.href=urls[provider];};
window.auth=async(kind)=>{if(window._authBusy)return;const b={name:$('name').value.trim(),email:$('email').value.trim().toLowerCase(),password:$('password').value,country:$('country').value,deviceId:DEVICE_ID,deviceFp:deviceFp()};
 if(kind!=='guest'){if(!b.email.includes('@'))return toast('Write your email first');if(b.password.length<6)return toast('Password must be 6+ characters');}
 window._authBusy=true;try{const d=await post('/api/auth/'+kind,b);if(d.token)localStorage.setItem('sk_token',d.token);me=d.user;room=null;view='home';homeTab='Party';startPresence();refreshDmSummary();await render();toast(kind==='guest'?'Welcome Guest':'Welcome '+me.name+' — ID '+me.displayId+' • Lv'+me.level);
  if(me.role!=='owner'&&!me.picture&&!localStorage.getItem('sk_setup_'+me.id)){localStorage.setItem('sk_setup_'+me.id,'1');
   setTimeout(()=>{if(me&&me.role!=='owner'&&!me.picture)openEditProfile('photos');},900);}}catch(e){toast(e.message==='Email already registered'?'Email already registered — press Login':e.message)}finally{window._authBusy=false}};
function distinctMembers(r){const seen=new Set(),out=[];for(const m of (r&&r.members)||[]){if(!m||!m.userId||seen.has(m.userId))continue;seen.add(m.userId);out.push(m);}return out;}
function roomOnline(r){/* v129 slim card: server counts hi sach hain, preview sirf 8 */
 if(r&&r.onlineCount!=null&&r.memberCount!=null)return{online:r.onlineCount,total:r.memberCount};
 const ms=distinctMembers(r);
 if(ms.length||(r&&r.members))return{online:ms.filter(m=>m.online).length,total:ms.length};
 return{online:(r&&r.onlineCount)||0,total:(r&&r.memberCount)||0};}
/* Count par tap = room ke saare bande saaf dikhen (mic seat / audience),
   taake count kabhi fake na lage — Koni glitch fix. */
window.openRoomMembers=()=>{if(!room)return;
 const seatOf={};(room.seats||[]).forEach(s=>{if(s.userId&&seatOf[s.userId]==null)seatOf[s.userId]=s.n;});
 const ms=rankedRoomMembers(room);
 const o=roomOnline(room);
 const rows=ms.map(m=>{const sn=seatOf[m.userId]||m.seat||null;
  return `<div class="admin-row room-member-row" onclick="openUserProfile('${m.userId}')">
   <span class="rm-av">${avatarHtml(m,'avatar mini-av')}<i class="presence-dot ${m.online?'online':'offline'}"></i></span>
   <span class="admin-row-txt"><b>${esc(m.name)}${me&&m.userId===me.id?' (You)':''}</b>
   <small>NO.${m.rankNo||''} • ID ${esc(m.displayId||'')} • Lv${m.level||0}${m.svip?' • SVIP'+m.svip:m.vip?' • VIP'+m.vip:''} • ${m.online?(m.away?'🌙 Away':'● Online'):'○ Offline'}</small></span>
   ${roomRoleBadge(m.userId)||''}
   <span class="rm-where ${sn?'on-mic':''}">${sn?'🎤 Mic '+sn:'👀 Audience'}</span></div>`;}).join('');
 sheet(`<div class="opt-head"><span class="opt-head-logo">👥</span><div><h2>Room Members</h2>
  <p>${o.online} online • ${o.total} inside</p></div></div>
  ${rows||'<p class="hint center">Room is empty</p>'}`);};
function onlineInsideHtml(r,compact){const o=roomOnline(r);const list=distinctMembers({members:r.onlineMembers||(r.members||[]).filter(m=>m.online)}).slice(0,5);
 const stack=list.length?`<span class="member-stack">${list.map(m=>`<span class="member-stack-av" title="${esc(m.name)} — Online">${avatarHtml(m,'avatar stack-av')}<i class="presence-dot online"></i></span>`).join('')}${o.online>list.length?`<span class="member-stack-more">+${o.online-list.length}</span>`:''}</span>`:'';
 return `<span class="online-inside ${compact?'compact':''}"><span class="online-dot-live"></span><b>${o.online} online</b><span>inside${o.total!==o.online?' • '+o.total+' members':''}</span>${stack}</span>`;}
/* CP proposal banner: partner ko Home par sab se upar shining card —
   PM mein proposal miss ho hi nahi sakta (Koni/Muskan fix). */
function cpBannerHtml(){if(!cpIncoming||!cpIncoming.length)return'';
 return cpIncoming.map(r=>`<section class="cp-banner" onclick="openPrivateChat('${r.from.id}')" role="button" tabindex="0">
  ${cpHeartSvg(5,54)}${avatarHtml(r.from,'avatar cp-banner-av')}
  <span class="cp-banner-txt"><b>💞 CP Proposal — ${esc(r.from.name)}</b>
  <small>ID ${esc(r.from.displayId)} • Lv${r.from.level||0} — wants you as CP partner</small></span>
  <button class="gold cp-banner-btn" onclick="event.stopPropagation();openPrivateChat('${r.from.id}')">Accept 💞</button></section>`).join('');}
window.resendCp=async(id)=>{try{await post('/api/cp/resend',{id});
 toast('💞 Proposal dobara bhej diya — partner ko PM + Home banner par show hoga');
 if(view==='chat'&&dmOther){try{await loadDmThread(0);paintChat(true);}catch(_){}}
 else if($('sheet')&&!$('sheet').hidden)openRelationship();else if(view==='profile')renderProfile();}
 catch(e){toast(e.message)}};
async function renderHome(){let rooms;
 try{rooms=(await api('/api/rooms')).rooms||[];window._roomsCache=rooms;}
 catch(e){if(window._roomsCache)rooms=window._roomsCache;
  else{$('app').innerHTML=`<div class="wrap">${header()}
   <section class="card center"><div style="font-size:44px">📶</div><h2>Rooms could not load</h2>
   <p class="hint">Check your internet and try again.</p>
   <button class="gold" style="width:100%" onclick="renderHome()">↻ Try Again</button></section></div>${nav()}`;return;}}
 const s=cat.settings;
 roomFilter.type=roomFilter.type||'All';roomFilter.list=roomFilter.list||'Joined';
 const meD=displayUser(me),isOwner=meD.role==='owner';
 const favs=JSON.parse(localStorage.getItem('sk_favs')||'[]');
 const flags={Pakistan:'🇵🇰',India:'🇮🇳',Bangladesh:'🇧🇩','Saudi Arabia':'🇸🇦',UAE:'🇦🇪',Egypt:'🇪🇬',Morocco:'🇲🇦',Algeria:'🇩🇿',Iraq:'🇮🇶',Jordan:'🇯🇴',Kuwait:'🇰🇼',Qatar:'🇶🇦',Oman:'🇴🇲',Yemen:'🇾🇪',Syria:'🇸🇾',Lebanon:'🇱🇧',Palestine:'🇵🇸',Turkey:'🇹🇷',Indonesia:'🇮🇩',Malaysia:'🇲🇾',Philippines:'🇵🇭',Nepal:'🇳🇵', 'Sri Lanka':'🇱🇰',Afghanistan:'🇦🇫',Iran:'🇮🇷',UK:'🇬🇧',USA:'🇺🇸'};
 const flag=c=>flags[c]||'🌍';
 const tag=r=>'#'+String(r.type||'Chat').replace(/^./,c=>c.toUpperCase());
 const mine=r=>r.ownerId===me.id||r.isMember||(r.members||[]).some(m=>m.userId===me.id);
 const myRooms=rooms.filter(mine),myRoom=rooms.find(r=>r.ownerId===me.id)||myRooms[0];
 const typeOk=r=>true;
 const qOk=r=>!roomFilter.q||(r.name+' '+r.ownerName).toLowerCase().includes(roomFilter.q.toLowerCase());
 const countryOk=r=>roomFilter.country==='All'||roomFilter.country==='Hot'||r.country===roomFilter.country;
 const live=rooms.filter(r=>typeOk(r)&&qOk(r)&&countryOk(r));
 const topRoom=[...rooms].sort((a,b)=>(b.giftTotal||0)-(a.giftTotal||0))[0];
 const charmName=topRoom&&topRoom.giftTotal?topRoom.ownerName:'Sahil Khan';
 const ticker=topRoom?`${topRoom.ownerName} · ${topRoom.name}`:(s.announcement||'Sahil Khan · Welcome to voice chat');
 const palace=`<div class="home-palace"><img loading="lazy" decoding="async" src="https://sahil-khan-assets.pages.dev/assets/palace-bg.webp" alt=""><span class="home-palace-shade"></span>
  <div class="home-palace-row"><div class="home-tabs">${['Me','Party','Discover'].map(x=>`<button class="${homeTab===x?'on':''}" onclick="homeTab='${x}';render()">${x}</button>`).join('')}</div>
  <span class="home-palace-icons"><button class="coin-btn" onclick="go('wallet')" aria-label="Wallet">${icon('coin','ic')}</button>
  <button onclick="openRanking()" aria-label="Ranking">🏆</button>
  <button onclick="roomFilter.search=!roomFilter.search;roomFilter._searchFocus=roomFilter.search;renderHome()" aria-label="Search rooms">${icon('search','ic')}</button></span></div></div>
  ${roomFilter.search?`<input class="home-search" placeholder="Search room or host" value="${esc(roomFilter.q)}" oninput="_homeSearch(this.value)">`:''}`;
 const mallRow=`<div class="home-mallrow">
  <button class="home-mall pink" onclick="homeMall()"><i class="home-mall-ic">${icon('bag','ic')}</i><b>Mall</b><span>Frame · Car · Effects</span></button>
  <button class="home-mall purple" onclick="homeMall('Frame')"><i class="home-frame-logo"><img loading="lazy" decoding="async" src="${APP_LOGO}" alt=""><em></em></i><b>Frames</b><span>Buy &amp; wear</span></button>
  <button class="home-mall goldcard" onclick="homeRecharge()"><i class="home-mall-ic">${icon('coin','ic')}</i><b>Recharge</b><span>Coins for Mall</span></button></div>`;
 const createForm=roomFilter.create?`<section class="card home-create"><h2>${t('create')}</h2>
  <input id="room-name" placeholder="Room name">
  <div class="row"><input id="room-country" value="${esc(me.country||'Pakistan')}"><button class="gold" onclick="createRoom()">Confirm — Create Room</button></div></section>`:'';
 const createBtn=myRoom?`<button class="home-create-btn" onclick="joinRoom('${myRoom.id}')">🏠 Open My Room</button>`
 :`<button class="home-create-btn" onclick="roomFilter.create=!roomFilter.create;renderHome()">＋ Create My Room</button>
${createForm}`;
 const pastel=(r,i)=>{const host=(r.members||[]).find(m=>m.userId===r.ownerId)||{};const lv=(r.ownerLevel!=null?r.ownerLevel:(host.level||0));
  return `<article class="home-pastel"><button class="home-pastel-cover" onclick="joinRoom('${r.id}')" aria-label="Join ${esc(r.name)}">
   <img loading="lazy" decoding="async" src="${r.ownerId===me.id?(localStorage.getItem('sk_room_cover')||APP_LOGO):roomCover(r)}" alt=""></button>
   <div class="home-pastel-info"><button class="home-room-title" onclick="joinRoom('${r.id}')">${esc(r.name)}</button>
   <p><span class="home-flag">${flag(r.country)}</span> <span class="home-tag">${esc(tag(r))}</span></p>
   <p><span class="home-lv">Lv ${lv}</span> <span class="home-room-id">ID:${rooms.indexOf(r)+1}</span></p>
   <p class="home-online-row">${onlineInsideHtml(r)}</p>
   ${(r.giftTotal||0)>0?`<p class="home-heat">🔥 ${Number(r.giftTotal).toLocaleString('en-IN')}</p>`:''}</div>
   <span class="home-pastel-tools"><button class="fav-btn ${favs.includes(r.id)?'on':''}" onclick="toggleFav('${r.id}')" aria-label="Favorite">🤍</button>
   ${r.ownerId===me.id?`<span class="home-tools-row"><button class="camera-btn" onclick="roomCoverInfo()" aria-label="Room cover">📷</button>
   <button class="trash-btn" onclick="deleteMyRoom('${r.id}')" aria-label="Delete room">🗑️</button></span>`:''}</span></article>`;};
 const golden=(r,i)=>{const rank=r.rank||0;return `<div class="home-golden-wrap"><div class="home-golden">
  <button onclick="joinRoom('${r.id}')" aria-label="Join ${esc(r.name)}"><img loading="lazy" decoding="async" src="${roomCover(r)}" alt="">
  <span class="home-golden-shade"></span>${rank&&rank<=3?`<span class="home-top">TOP${rank}</span>`:''}
  <span class="home-golden-tag">${esc(tag(r).slice(1))}</span><span class="home-golden-flag">${flag(r.country)}</span>
  <span class="home-golden-online"><span class="online-dot-live"></span>${roomOnline(r).online} online</span>
  <span class="home-golden-host">${r.ownerPicture?`<img loading="lazy" decoding="async" src="${esc(r.ownerPicture)}" alt="">`:`<i>${esc((r.ownerName||'S').charAt(0).toUpperCase())}</i>`}<b>${esc(r.ownerName)}</b><em class="home-golden-lv">Lv${r.ownerLevel||0}</em></span></button></div>
  <p class="home-golden-name"><span>${esc(r.name)}${r.ownerId===me.id?' · Your room':''}</span><b>🔥${Number((r.memberCount!=null?r.memberCount:(r.members||[]).length)+(r.giftTotal||0)).toLocaleString('en-IN')}</b></p>
  <p class="home-online-row">${onlineInsideHtml(r,true)}</p>
  ${(r.giftTotal||0)>0?`<p class="home-gifted">🎁 ${Number(r.giftTotal).toLocaleString('en-IN')} coins gifted</p>`:''}</div>`;};
 const empty=label=>`<section class="card home-empty"><h3>${label}</h3>
  <button class="gold" onclick="roomFilter.create=true;renderHome()">Create My Room</button></section>`;
 let body='';
 if(homeTab==='Me'){
  const list=(roomFilter.list==='Favorites'?myRooms.filter(r=>favs.includes(r.id)):myRooms).filter(r=>typeOk(r)&&qOk(r));
  body=`<section class="home-myroom"><button class="home-myroom-dp" onclick="${myRoom?`joinRoom('${myRoom.id}')`:"roomFilter.create=true;renderHome()"}" aria-label="My room">
   <img loading="lazy" decoding="async" src="${isOwner?OWNER_DP:(me.picture||DEFAULT_DP)}" alt="${esc(meD.name)}"></button>
   <div class="home-myroom-info"><h2>${esc(meD.name)}</h2>
   <button class="home-myroom-btn" onclick="${myRoom?`joinRoom('${myRoom.id}')`:"roomFilter.create=true;renderHome()"}">🏠 My room</button>
   <p>Welcome to voice chat</p><p class="home-badges">${isOwner?'<span class="official-badge">Official Owner</span>':''}
   ${meD.vip?`<span class="vip-home-badge">VIP${meD.vip}</span>`:''}${meD.svip?`<span class="svip-home-badge">SUPER SVIP${meD.svip}</span>`:''}<span class="home-lv">Lv ${meD.level||0}</span></p></div></section>
   ${mallRow}
   <button class="home-charm" onclick="openRanking()" aria-label="Charm ranking"><span class="home-charm-flag">${flag(me.country||'Pakistan')}</span>
   <div><h3>Charm</h3><p>Top charm in ${esc(me.country||'Pakistan')} · gift coins received</p></div>
   <span class="home-charm-top">${charmName==='Sahil Khan'?'<img loading="lazy" decoding="async" src="https://sahil-khan-assets.pages.dev/assets/logo.png?v=478" alt="Sahil Khan">':`<i>${esc(charmName.charAt(0).toUpperCase())}</i>`}
   <b>#1 ${esc(charmName)}</b></span></button>
   <div class="home-list-tabs">${['Joined','Favorites'].map(x=>`<button class="${roomFilter.list===x?'on':''}" onclick="roomFilter.list='${x}';renderHome()">${x}</button>`).join('')}</div>
   <section class="home-pastel-list">${list.length?list.map(pastel).join(''):empty(roomFilter.list==='Favorites'?'🤍 No favorite room yet — tap 🤍 on a room':'🏠 No room yet')}</section>
   ${createBtn}`;
 }else if(homeTab==='Discover'){
  body=`<section class="home-discover"><h2>Discover</h2><p>Moments from every country 🌍</p><button class="gold" onclick="go('profile')">Moments Gift Wall</button> <button onclick="openRanking()">Top Ranking</button></section>
   <section class="home-pastel-list">${live.length?live.map(pastel).join(''):empty('No moments yet — create the first room')}</section>${createBtn}`;
 }else{
  const countries=['Hot','Pakistan','India','Bangladesh'];
  body=`<button class="home-celebration" onclick="openEvents()" aria-label="Talkiva Monthly Time-limit Bonus — open events">
   <img loading="lazy" decoding="async" src="https://sahil-khan-assets.pages.dev/assets/royal-banner.webp" alt=""><span class="home-celebration-shade"></span>
   <span class="home-celebration-text"><b>Talkiva Monthly<br>Time-limit Bonus</b><small>Receive for free on 1st, 10th, 20th day of each month</small></span></button>
   <div class="home-countries">${countries.map(c=>`<button class="${(roomFilter.country===c||(c==='Hot'&&roomFilter.country==='All'))?'on':''}" onclick="setRoomFilter('country','${c}')">${c==='Hot'?'🔥 Hot':flag(c)+' '+c}</button>`).join('')}
   <button class="country-more" onclick="roomFilter.allCountries=!roomFilter.allCountries;renderHome()" aria-label="All countries">${roomFilter.allCountries?'▴':'▾'}</button></div>
   ${roomFilter.allCountries?`<div class="home-all-countries">${(cat.countries||[]).map(c=>`<button class="${roomFilter.country===c?'on':''}" onclick="setRoomFilter('country','${esc(c)}')">${flag(c)} ${esc(c)}</button>`).join('')}</div>`:''}
   ${createBtn}
   <section class="home-live">${live.length?`<div class="home-golden-grid">${live.map(golden).join('')}</div>`:empty(`${flag(roomFilter.country==='Hot'?(me.country||'Pakistan'):roomFilter.country)} No ${roomFilter.country==='Hot'?(me.country||'Pakistan'):roomFilter.country} room yet`)}
   ${mallRow}
</section>`;
 }
 $('app').innerHTML=`<div class="wrap home-wrap">${window._roomKept&&room?`<button class="kept-room-bar" onclick="returnRoom()">🎤 Kept Room — return to <b>${esc(room.name)}</b> ›</button>`:''}${palace}${cpBannerHtml()}${body}</div>${nav()}`;
 if(roomFilter.search&&roomFilter._searchFocus){const i=document.querySelector('.home-search');if(i){i.focus();try{i.setSelectionRange(i.value.length,i.value.length);}catch(_){}}}
 return live.length;}

function roomCover(r){const t=String(r.type||'').toLowerCase();
 if(/sing|poet/.test(t))return'https://sahil-khan-assets.pages.dev/assets/cover-singing.webp';
 if(/game/.test(t))return'https://sahil-khan-assets.pages.dev/assets/cover-game.webp';
 if(/poetry/.test(t))return'https://sahil-khan-assets.pages.dev/assets/cover-poetry.webp';
 return'https://sahil-khan-assets.pages.dev/assets/cover-party.webp';}
window.createRoom=async()=>{if(window._busy)return;window._busy=true;
 try{const d=await postRetry('/api/rooms',{name:$('room-name')?$('room-name').value:'',country:$('room-country')?$('room-country').value:''});const r=d.room;roomFilter.create=false;try{localStorage.setItem('sk_my_room',r.id)}catch(_){}if(d.oneRoom)toast('🏠 Aapka ek hi room hai — wahi khul raha hai');await joinRoom(r.id);}catch(e){toast(e.message)}finally{window._busy=false;}};
/* v110: SSE managed connection — server har 10s named ping bhejta hai.
   Pehle sirf comment-ping tha aur client par koi watchdog nahi tha: proxy/
   mobile net SSE chup-chaap maar de to EventSource khamosh pada rehta,
   relay voice + signaling dono ruk jate, banda back karke dobara aata tab
   voice chalti — aur ~1 minute baad phir wahi. Ab 15s khamoshi = khud
   reconnect (room chhode bina), onopen par peers+relay dobara sync. */
function connectRoomEvents(id){
 if(events){try{events.close();}catch(_){}}events=new EventSource(`/api/rooms/${id}/events`);window._eventsRoomId=id;window._lastEventAt=Date.now();const _ev=events;const _touch=()=>{if(events===_ev)window._lastEventAt=Date.now();};
 _ev.addEventListener('ping',e=>{_touch();try{const d=JSON.parse(e.data||'{}');maybeAutoUpdate(d.build!=null?d.build:d.version);}catch(_){}});
 _ev.addEventListener('rtc',e=>{_touch();try{handleRtc(JSON.parse(e.data));}catch(_){}});
  _ev.addEventListener('voice',e=>{_touch();try{queueRelayVoice(JSON.parse(e.data));}catch(_){}});
 const _roomEv=d=>{const prev=room;room=d;const _ids=r=>(r.members||[]).map(m=>m.userId).sort().join(',');const _myMic=r=>{const x=(r.seats||[]).find(z=>z.userId===me.id);return x?(x.n+':'+(x.mic?1:0)):'-';};if(!prev||_ids(prev)!==_ids(room)||_myMic(prev)!==_myMic(room))syncRtc();if(view!=='room')return;const sameCore=prev&&prev.id===room.id&&prev.type===room.type&&prev.name===room.name&&((prev.yt&&prev.yt.videoId)||'')===((room.yt&&room.yt.videoId)||'');if(sameCore&&patchRoomDom()){patchThemeDom();patchRoomMeta();if(prev.yt&&room.yt&&!!prev.yt.playing!==!!room.yt.playing)ytCmd(room.yt.playing?'playVideo':'pauseVideo');}else renderRoom(true);};
 /* v405 SSE batch: light mobile par room event 300ms coalesce (sirf
    aakhri wala process), chat 250ms batch — burst mein main thread free */
 let _roomEvT=null,_roomEvD=null;
 _ev.addEventListener('room',e=>{_touch();let d;try{d=JSON.parse(e.data);}catch(_){return;}
  if(!lagLightMobile()){_roomEv(d);return;}
  _roomEvD=d;if(_roomEvT)return;
  _roomEvT=setTimeout(()=>{_roomEvT=null;const dd=_roomEvD;_roomEvD=null;
   if(dd&&events===_ev)_roomEv(dd);},300);});
 let _chatQ=[],_chatQT=null;
 const _flushChatQ=()=>{_chatQT=null;const q=_chatQ;_chatQ=[];
  window._chatBatching=true;q.forEach(addChat);window._chatBatching=false;
  const c=$('chat');if(c&&(window._chatStick||chatNearBottom(c,240))){window._chatStick=true;window._chatPillN=0;chatPillPaint();chatScrollBottom(c,false);}};
 _ev.addEventListener('chat',e=>{_touch();let d;try{d=JSON.parse(e.data);}catch(_){return;}
  if(!lagLightMobile()){addChat(d);return;}
  _chatQ.push(d);if(!_chatQT)_chatQT=setTimeout(_flushChatQ,250);});
 _ev.addEventListener('welcome',e=>{_touch();try{const d=JSON.parse(e.data);if(me&&d.userId!==me.id&&view==='room')toast('👋 Welcome '+(d.welcome&&d.welcome.guest||d.name)+' to '+((d.welcome&&d.welcome.host)||'the room')+"'s room — respect the room, family ki tarah raho ❤️");}catch(_){}}); /* v204 welcome notification online sab ko */
 _ev.addEventListener('clearchat',e=>{_touch();const c=$('chat');if(c)c.innerHTML='';window._chatClearedAt=Date.now();window._lastChatAt=window._chatClearedAt;}); /* v183 brush clear sab ki screen se */
 _ev.addEventListener('held',e=>{_touch();try{const d=JSON.parse(e.data);const el=document.querySelector(`[data-cid="${d.messageId}"]`);if(el)el.remove();}catch(_){}});
 _ev.onopen=async()=>{if(events!==_ev)return;_touch();window._eventsRetry=0;syncRtc();if(myMicOn()){ensureMic().then(()=>{syncRtc();startRelayCapture();}).catch(()=>{});}try{const {messages}=await api(`/api/rooms/${id}/messages?since=${window._lastChatAt||0}`);messages.forEach(addChat);}catch(_){}};
 _ev.addEventListener('gift',e=>{_touch();const g=JSON.parse(e.data); /* v378 Koni: gift naam banner sab gifts par khatam, screen bilkul full/clean */showFx(g.gift,g.fromName+' → '+g.toName+' ×'+g.qty,g.gift.startsWith('Pyara Song')?30000:g.cost>=100000?30000:g.cost>=20000?25000:g.cost>=5000?20000:g.cost>=1000?15000:8000,{eventId:g.id||'',giftId:g.giftId||'',from:g.fromName,to:g.toName,fromId:g.fromId,toId:g.toId,fromPicture:g.fromPicture||'',toPicture:g.toPicture||'',qty:g.qty,cp:!!(g.cp&&g.cp.cpGift),cpLevel:g.cp&&g.cp.partner?g.cp.level:0});if(g.cp&&g.cp.partner&&g.cp.levelUp)toast('💞 CP Level Up! Lv'+g.cp.levelUp.from+' → Lv'+g.cp.levelUp.to+' — '+g.fromName+' 💞 '+g.toName);});
 _ev.addEventListener('party',e=>{_touch();const d=JSON.parse(e.data);toast(d.text);});
 _ev.addEventListener('entry',e=>{_touch();const d=JSON.parse(e.data);showFx(d.item,d.name+' entered the room',0,{eventId:d.id||'',entryKey:(d.roomId||room.id)+':'+(d.userId||d.displayId||d.name),itemId:d.itemId,color:d.color,entryName:d.name,entryPicture:d.picture,entryCustomDp:d.customDp,entryDisplayId:d.displayId,entryRole:d.role,entryVip:d.vip,entrySvip:d.svip,entryEquipped:d.equipped,entryTribe:d.tribe});});
 _ev.onerror=()=>{if(events!==_ev||!room||room.id!==id)return;
  if(_ev.readyState===2){const wait=Math.min(5000,1000*Math.pow(2,window._eventsRetry||0));window._eventsRetry=(window._eventsRetry||0)+1;
   setTimeout(()=>{if(room&&room.id===id&&events===_ev)connectRoomEvents(id);},wait);}};
 startVoiceWatchdog();}
window.joinRoom=async(id,pw)=>{window._roomEnteredAt=Date.now();if(window._joining)return;pushNav();window._chatPillN=0;window._chatStick=true;window._joining=true;try{let jd;try{jd=await postRetry(`/api/rooms/${id}/join`,pw?{password:pw}:{},'⏳ Room khul raha hai — thoda wait karein');}
catch(e){if(e.code==='room-locked'){window._joining=false;const p2=await askSheet({title:'🔒 Room Locked',icon:'lock',label:'Room password likhein',placeholder:'Password',okText:'Join Room'});if(p2)return joinRoom(id,p2);return;}throw e;}room=jd.room;window._lastRoomId=room.id;window._keptRoomId=room.id;try{localStorage.setItem('sk_kept_room',room.id);}catch(_){}rememberMySeat();view='room';window._pendingEntry=jd.entry||null;
 connectRoomEvents(id);
 renderRoom();syncRtc();if(window._pendingEntry){const en=window._pendingEntry;window._pendingEntry=null;setTimeout(()=>showFx(en.item,en.name+' entered the room ✨',0,{eventId:en.id||'',entryKey:(en.roomId||room.id)+':'+(en.userId||en.displayId||en.name),itemId:en.itemId,color:en.color,entryName:en.name,entryPicture:en.picture,entryCustomDp:en.customDp,entryDisplayId:en.displayId,entryRole:en.role,entryVip:en.vip,entrySvip:en.svip,entryEquipped:en.equipped,entryTribe:en.tribe}),350);}const {messages}=await api(`/api/rooms/${id}/messages`);messages.forEach(addChat);
 }catch(e){toast(e.message)}finally{window._joining=false;}};

function seatHtml(s){const m0=room.members.find(x=>x.userId===s.userId);const m=m0?displayUser(m0):null;const mine=s.userId===me.id;
 /* v388 Koni double-frame: frame laga ho to SIRF wahi frame — diamond
    seat design / mic theme / seat-effect ring sab band, warna do frame
    ek saath look kharab karte thay. Frame na ho to purana look waisa hi. */
 const _hasFrame=!!(s.userId&&m&&frameInfo(m));
 const _sfx=!_hasFrame&&m&&m.equipped&&m.equipped['Mic Seat Effects']&&cat&&cat.mall?cat.mall.find(x=>x.id===m.equipped['Mic Seat Effects']):null;
 const _ss=seatStyleKey(m0?m0.seatStyle:(room.ownerSeatStyle||'royal'));
 const _mt=!_hasFrame&&s.userId?micThemeKey(m0?m0.micTheme:(room.ownerMicTheme||'')):'';
 const _pack0=(SEAT_STYLES_UI.find(x=>x[0]===_ss)||[])[4]?_ss:'';
 const _pack=_hasFrame?'':_pack0; /* v279 premium seat design: DP centre, khaali seat par mic centre */
 const _mtHtml=_pack?`<img class="mic-theme-frame seat-mic-frame seat-pack-frame" src="${seatDesignImg(_pack)}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none'">${SEAT_SPARKLES}`
  :_mt?`<img class="mic-theme-frame seat-mic-frame" src="${micThemeImg(_mt)}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none'">${s.userId?'<span class="mic-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>':''}`:''; /* v282 Koni: gol gol ghoomne wala circle (mic-orbit) + sparkles khatm, app halka */
 /* v217 Koni: lock/unlock NAZAR aana chahiye. Pehle har khaali
    seat par lock icon tha — locked/unlocked ek jaisay lagtay thay.
    Ab khaali UNLOCKED = mic icon + hara Open, khaali LOCKED =
    lock icon + laal Locked, baithi ID locked ho to laal lock badge. */
 const _ny=isNy2027()&&!_hasFrame;
 const _nyHtml=_ny?(s.userId?`<img class="ny2027-pedestal" src="https://sahil-khan-assets.pages.dev/assets/seat-designs/seat-2027-globe.webp?v=436" alt="" loading="lazy" decoding="async" onerror="this.style.display='none'">${s.userId===room.ownerId?'<img class="ny2027-crown" src="https://sahil-khan-assets.pages.dev/assets/seat-designs/crown-2027.webp?v=436" alt="" loading="lazy" decoding="async" onerror="this.style.display=\'none\'">':''}`
  :`<img class="ny2027-globe" src="https://sahil-khan-assets.pages.dev/assets/seat-designs/seat-${s.locked?'2027-lock':'2027-globe'}.webp?v=436" alt="" loading="lazy" decoding="async" onerror="this.style.display='none'">`):'';
 const _lockBadge=s.locked&&!(_ny&&!s.userId)?`<span class="seat-lock-badge" title="Mic ${s.n} LOCKED" aria-label="Mic ${s.n} locked">${icon('lock','ic sm')}</span>`:'';
 return `<div class="seat ${_ny?'ny2027-seat':''} seat-style-${_ss} ${_pack?'seat-pack':''} ${_hasFrame?'seat-has-frame':''} ${_hasFrame&&_pack0?'seat-frame-packsize':''} ${_mt?'mic-theme-'+_mt:''} ${s.userId?'taken':'empty-seat'} ${s.locked?'locked-seat':'open-seat'} ${s.userId&&s.mic?'micon':''} ${s.userId&&s.userId===room.ownerId?'host-seat':''} ${m&&m.away?'away-seat':''}" data-seat="${s.n}" onclick="seatTap(${s.n})" title="Mic ${s.n}${s.userId?'':s.locked?' — Locked':' — Open'}" aria-label="Mic ${s.n}${s.userId?'':s.locked?' locked':' open'}">
 <div class="face">${_sfx?`<span class="seat-fx-ring ${s.mic?'speaking':''}" style="--bc:${_sfx.color}" title="${esc(_sfx.name)}"></span>`:''}${_ny?_nyHtml:_mtHtml}${s.userId?avatarHtml(m,'avatar seat-av'):_ny?'':s.locked?'<span class="seat-crown-lock">'+icon('crown','seat-crown-ic')+icon('lock','seat-ic')+'</span>':icon('mic','seat-ic')}${s.userId?`<span class="seat-mic-ic ${s.mic?'on':'muted'}${s.ownerMuted?' owner-muted':''}" title="${s.mic?'Mic ON — unmute':'Mic MUTE'}" aria-label="${s.mic?'Mic on':'Mic muted'}">${icon('mic','ic sm')}<i class="seat-mic-slash" aria-hidden="true"></i></span>`:''}${_lockBadge}</div>
 <div class="seat-name">${m?esc(m.name)+(s.userId===room.ownerId?' <span class="seat-host-tag">Host</span>':'')+((m.coOwner||m.displayId==='1003')?' <span class="seat-coowner-tag">💎 Co-Owner</span>':'')+(m.away&&s.userId!==me.id?' <span class="seat-away" title="Away — WhatsApp/minimize, seat isi ki hai">🌙</span>':''):s.n+' <span class="seat-state '+(s.locked?'is-locked':'is-open')+'">'+(s.locked?'Locked':'Open')+'</span>'}</div>
 </div>`;}
/* v145 mic seats 2-20: zyada seats = chhoti saaf grid (style.css
   seats-d1/d2/d3), theme peeche dikhta rahe, naam simple ek line. */
function seatsDensityClass(n){return n>=16?'seats-d3':n>=11?'seats-d2':n>=9?'seats-d1':'';}
function seatsHtml(){return room.seats.map(seatHtml).join('');}

/* Dono CP partner mic seats par hon to beech mein shining dil (level size/rang/wings) */
function cpHeartsHtml(){if(!room)return'';const seated={};
 room.seats.forEach(s=>{if(s.userId)seated[s.userId]=s.n;});
 const done=new Set();let out='';
 for(const m of room.members||[]){const cp=m.cp;if(!cp||!cp.partnerId)continue;
  if(!seated[m.userId]||!seated[cp.partnerId])continue;
  const key=[m.userId,cp.partnerId].sort().join('_');if(done.has(key))continue;done.add(key);
  out+=`<div class="cp-seat-heart" data-seat-a="${seated[m.userId]}" data-seat-b="${seated[cp.partnerId]}">
   <span class="cp-heart-line"></span>${cpHeartSvg(cp.level,Math.round(22+cp.level*1.6)) /* v150: CP dil chhota balanced, DP/naam na chhupe (Lv10=38px) */}<b class="cp-seat-lv">CP Lv${cp.level}${cp.level>=10?' MAX':''}</b></div>`;}
 return out;}
function positionCpHearts(){const wrap=document.querySelector('.seats-wrap');if(!wrap)return;
 wrap.querySelectorAll('.cp-seat-heart').forEach(h=>{
  const a=wrap.querySelector(`[data-seat="${h.dataset.seatA}"] .face`),
        b=wrap.querySelector(`[data-seat="${h.dataset.seatB}"] .face`);
  if(!a||!b){h.style.display='none';return;}
  const wr=wrap.getBoundingClientRect(),ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();
  const ax=ra.left+ra.width/2-wr.left,ay=ra.top+ra.height/2-wr.top;
  const bx=rb.left+rb.width/2-wr.left,by=rb.top+rb.height/2-wr.top;
  const mx=(ax+bx)/2,my=(ay+by)/2,dist=Math.hypot(bx-ax,by-ay);
  /* Koni: dil neeche, dono DP ke beech centre mein, face na chhupe */
  h.style.left=mx+'px';h.style.top=(my+16)+'px'; /* v150 */
  const line=h.querySelector('.cp-heart-line');
  if(line){line.style.width=dist+'px';
   line.style.transform=`translate(-50%,-50%) rotate(${Math.atan2(by-ay,bx-ax)}rad)`;
   line.style.top='-16px';}});}
/* Patch seats/mic in place — no full re-render, so no blink/flicker, bg & YouTube stay still */
let _seatSigs={},_cpSig='';
function seatSig(s){const mm=room.members.find(x=>x.userId===s.userId);
 return [s.userId||'',s.mic?1:0,s.ownerMuted?1:0,s.locked?1:0,mm?mm.name:'',mm?mm.level||0:0,mm?mm.vip||0:0,mm?mm.svip||0:0,
  mm&&mm.picture?mm.picture.length+':'+mm.picture.slice(-24):'',roomRoleOfId(s.userId)||'', /* v252 lag: poori DP string join nahi */mm&&mm.cp?mm.cp.partnerId+'/'+mm.cp.level:'',
  mm&&mm.equipped?mm.equipped['Mic Seat Effects']||'':'',mm&&mm.equipped?mm.equipped.frameOff?'off':(mm.equipped['VIP Frame']||mm.equipped.Frame||''):'',mm?mm.seatStyle||'':(room.ownerSeatStyle||''),mm?mm.micTheme||'':(room.ownerMicTheme||''),isNy2027()?'ny27':''].join(':');}
function patchRoomDom(){syncSongOwnerMute();if(!room||view!=='room')return false;const box=$('seats');if(!box)return false;
 const _dc='seats '+seatsDensityClass(room.seats.length);if(box.className!==_dc)box.className=_dc;box.dataset.seatCount=room.seats.length; /* v145: seat count badle to grid size bhi foran, bina re-render */
 /* Per-seat patch: sirf badli hui seat ka DOM badlo, baaki seats ke img
    nodes waisay ke waisay — DP/frame dobara load/decode nahi, blink nahi. */
 const nodes=box.querySelectorAll('[data-seat]');
 if(nodes.length!==room.seats.length){box.innerHTML=seatsHtml();_seatSigs={};
  room.seats.forEach(s=>_seatSigs[s.n]=seatSig(s));}
 else room.seats.forEach((s,i)=>{const sig=seatSig(s);
  if(_seatSigs[s.n]!==sig){_seatSigs[s.n]=sig;
   const tmp=document.createElement('div');tmp.innerHTML=seatHtml(s);
   if(tmp.firstElementChild)nodes[i].replaceWith(tmp.firstElementChild);}});
 const cpSig=room.seats.map(s=>s.userId||'').join(',')+'#'+(room.members||[]).map(m=>m.cp?m.userId+'>'+m.cp.partnerId+'/'+m.cp.level:'').join(',');
 if(cpSig!==_cpSig){_cpSig=cpSig;const hw=$('cp-hearts');if(hw)hw.innerHTML=cpHeartsHtml();}
 if(document.querySelector('.cp-seat-heart'))requestAnimationFrame(positionCpHearts); /* v168: bina CP ke layout naapna band */
 const mySeat=room.seats.find(s=>s.userId===me.id);
 const tbm=document.querySelector('.tb-mic');if(tbm){const _on=!!(mySeat&&mySeat.mic);tbm.classList.toggle('on',_on);tbm.classList.toggle('muted',!_on);tbm.classList.toggle('owner-muted',!!(mySeat&&mySeat.ownerMuted));tbm.title=_on?'Mic ON — tap to mute':'Mic MUTE — tap to unmute';tbm.setAttribute('aria-label',_on?'Mute mic':'Unmute mic');}
 speakerBtnPaint();
 const mb=document.querySelector('.mute-btn');const _mbHtml=`${icon('mic')} ${mySeat&&mySeat.mic?'Mute mic':'Unmute mic'}`;if(mb&&mb.innerHTML!==_mbHtml)mb.innerHTML=_mbHtml;
 const track=document.querySelector('.mic-track i');if(track&&!(mySeat&&mySeat.mic))track.style.width='8%';
 const tb=document.querySelector('.treasure-pct');if(tb)tb.textContent=(Math.min(100,Math.floor(room.giftTotal/1000))||10)+'%';
 return true;}
function refreshSeatMenu(){const old=document.querySelector('.seat-menu-backdrop');const html=seatMenuHtml();
 if(old&&html)old.outerHTML=html;else if(old&&!html)old.remove();
 else if(html){const st=document.querySelector('.room-stage');if(st)st.insertAdjacentHTML('beforeend',html);}}
let _rrQueued=false,_rrKeep=false,_rrLast=0;

/* v154: room ke asal members upar step-by-step NO.1,2,3 — Owner/Host
   pehle, phir badi purchasing ID (SVIP>VIP), bada level, zyada spend.
   Server rankedMembers deta hai; purana server ho to yahin sort. */
function rankedRoomMembers(r){
 const src=(r&&r.rankedMembers&&r.rankedMembers.length)?r.rankedMembers:distinctMembers(r||{});
 const seen=new Set(),list=[];
 for(const m of src){if(!m||!m.userId||seen.has(m.userId))continue;seen.add(m.userId);list.push(m);}
 /* v260 Koni: har room upar members bada level first, phir chhota */
 list.sort((a,b)=>((b.level||0)-(a.level||0))||((b.svip||0)-(a.svip||0))||
  ((b.vip||0)-(a.vip||0))||((b.giftSent||0)-(a.giftSent||0))||
  ((b.online?1:0)-(a.online?1:0)));
 return list;}
function rankedMembersHtml(r){
 const list=rankedRoomMembers(r);if(!list.length)return'';
 return `<span class="ranked-members" title="Room members — NO.1, 2, 3">${list.map((m,i)=>{
  const u=displayUser(m),no=m.rankNo||i+1;
  const tag=m.svip?'SVIP'+m.svip:m.vip?'VIP'+m.vip:'Lv'+(m.level||0);
  return `<button class="ranked-member ${no===1?'ranked-first':''}" onclick="openUserProfile('${m.userId}')" title="NO.${no} ${esc(m.name||'')} • ID ${esc(m.displayId||'')} • ${tag}">
   <span class="ranked-no">NO.${no}</span>
   <span class="ranked-av">${avatarHtml(u,'avatar ranked-img')}<i class="presence-dot ${m.online?'online':'offline'}"></i></span>
   <span class="ranked-id">${esc(m.displayId||'')}</span></button>`;}).join('')}</span>`;}
/* v259 Koni photo: room upar right online members — do DP crown ke saath
   (pehla gold, dusra silver) + person icon count, jaise photo mein 2 log. */
function onlineTopHtml(r){
 const list=rankedRoomMembers(r).filter(m=>m.online!==false).slice(0,r.type==='youtube'?2:5); /* v290 Koni: YouTube chhod kar har room mein online bande upar strip, level order; YouTube purana 2 DP */
 const n=roomOnline(r).online;
 return `<button class="top-online" onclick="openRoomMembers()" title="${n} online — tap to see room members" aria-label="${n} online members">
  ${list.map((m,i)=>`<span class="top-online-av ${i===0?'crown-gold':i===1?'crown-silver':'online-plain'}" title="${esc(m.name||'')} Lv${m.level||0}">${i<2?'<i class="top-crown" aria-hidden="true">♛</i>':''}${avatarHtml(displayUser(m),'avatar top-online-img')}<i class="presence-dot online"></i></span>`).join('')}
  <span class="top-online-count"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5z"/></svg><b id="room-online-num">${n}</b></span></button>`;}
function renderRoom(keepChat){preloadFx(); /* v120: burst render throttle — pehla foran, 120ms ke andar wale ek frame mein */
 const t=Date.now(),_gap=lagLightMobile()?380:180; /* v405 light mobile: render burst aur kam */
 if(t-_rrLast>=_gap&&!_rrQueued){_rrLast=t;_renderRoomNow(keepChat);return;}
 if(keepChat)_rrKeep=true;if(_rrQueued)return;_rrQueued=true;
 setTimeout(()=>{_rrQueued=false;_rrLast=Date.now();const k=_rrKeep;_rrKeep=false;_renderRoomNow(k);},Math.max(16,_gap-(t-_rrLast)));}
function _renderRoomNow(keepChat){syncBackBtn();if(!room)return;const old=keepChat&&$('chat')?$('chat').innerHTML:'';
 const _chatWasBottom=keepChat&&$('chat')?(window._chatStick||chatNearBottom($('chat'))):true;
 const _chatOldScroll=keepChat&&$('chat')?$('chat').scrollTop:0;
 const _draft=keepChat&&$('chat-input')?$('chat-input').value:'';
 const _ytDraft=keepChat&&$('yt-input')?$('yt-input').value:null;
 const _focusId=keepChat&&document.activeElement?document.activeElement.id:'';
 const theme=cat.themes.find(x=>x.id===room.theme);
 const host0=room.members.find(m=>m.userId===room.ownerId)||{userId:room.ownerId,name:room.ownerName,displayId:room.ownerDisplayId||'',role:room.ownerRole||'member',vip:room.ownerVip||0,svip:room.ownerSvip||0,level:room.ownerLevel||0,picture:room.ownerPicture||'',customDp:!!room.ownerCustomDp};
 const host=displayUser(host0);
 const shownMembers=room.members.slice(0,8),extraMembers=room.members.length-shownMembers.length;
 const mySeat=room.seats.find(s=>s.userId===me.id);const isHost=room.ownerId===me.id||me.role==='owner';
 const heat=room.giftTotal||0;
 const treasure=Math.min(100,Math.floor(room.giftTotal/1000))||10;
 const _html=`<div class="wrap room-wrap">
 <section class="card room-stage demo-room ${esc(room.type||'chat')}-room${room.type==='youtube'?' yt-room':''}${isNy2027()?' ny2027-room':''}">${themeImgTag(theme)}${isNy2027()?'<div class="ny2027-fx" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>':''}<div class="room-content">
  <div class="pro-room-top">
    <button class="pro-host-card" onclick="openTopGifters()" title="Top gifters">
      <span class="pro-host-shine" aria-hidden="true"></span>
      <span class="pro-host-dp">${avatarHtml(host,'avatar pro-host-av')}<span class="pro-lv">Lv${host.level||0}</span></span>
      <span class="pro-host-info"><span class="pro-host-name">${esc(host.name||room.ownerName)}</span>
      <span class="pro-host-id">ID:${esc(host.displayId||'1111')} <span class="pro-heat" id="room-heat">${icon('flame','ic sm')} ${heat.toLocaleString()}</span> <span class="pro-room-lv" id="room-lv">Room Lv${room.roomLevel||1}</span></span></span>
      <span class="sig-slot">${(sigCompute(),sigHtml())}</span>
      ${room.type==='youtube'?'<span class="pro-clapper" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M6 16l3-8 34 6-2 8z" fill="#e5e7eb"/><path d="M12 9l5 7M22 11l5 7M32 13l5 7" stroke="#111827" stroke-width="4"/><rect x="6" y="22" width="36" height="20" rx="3" fill="#0284c7"/><path d="M12 29h24M12 35h16" stroke="#bae6fd" stroke-width="3" stroke-linecap="round"/><circle cx="38" cy="38" r="7" fill="#06b6d4" stroke="#a5f3fc" stroke-width="2"/><path d="M35 38a3 3 0 1 1 3-3" fill="none" stroke="#fff" stroke-width="2"/></svg></span>':''}
    </button>
    <button class="pro-trophy${room.type==='youtube'?' yt-top-pill':''}" onclick="openTopGifters()" aria-label="Top gifters ${(room.giftTotal||0).toLocaleString()}">${room.type==='youtube'?'<span class="yt-top-q">?</span><b>TOP</b>':icon('trophy','ic')+'<b id="room-trophy-count">'+fmtTrophy(room.giftTotal)+'</b>'}</button>
    <button class="pro-dots" onclick="openRoomMenu()" aria-label="Room menu">•••</button>
  </div>
  <div class="pro-room-sub">
    ${room.type==='youtube'?'<button class="yt-miss-pill" onclick="openRoomMembers()" title="Room members"><span class="yt-miss-ic">◐</span> MISS</button>':''}
    ${room.type==='youtube'?'':rankedMembersHtml(room)}
    ${onlineTopHtml(room)}
    <!-- v151: Share three-dot menu mein, Admins Settings/Options mein — upar jagah saaf -->
  </div>
  ${room.type==='youtube'?`<div class="yt-box"><div class="yt-screen">${room.yt&&room.yt.videoId?`<iframe id="yt-frame" data-video="${esc(room.yt.videoId)}" class="yt" src="https://www.youtube-nocookie.com/embed/${esc(room.yt.videoId)}?autoplay=${room.yt.playing?1:0}&rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" onload="ytFrameReady()"></iframe>`:`<div class="yt-empty"><span class="yt-cam">${icon('camera','ic')}</span></div>`}${room.yt&&room.yt.videoId?`<div class="yt-ctl"><div class="yt-ctl-top"><span class="yt-ctl-title" id="yt-ctl-title">${esc(room.yt.title||'YouTube Video')}</span><button class="yt-ctl-set" onclick="ytVolPanel(true)" aria-label="Volume setting" title="Volume setting">🎚</button><button class="yt-ctl-close" onclick="ytCloseVideo()">Close</button></div><div class="yt-ctl-mid"><button class="yt-seek10" onclick="ytSeekBy(-10)" aria-label="Back 10 seconds">↺<b>10</b></button><button class="yt-ctl-play" id="yt-ctl-play" onclick="ytPlayToggle()" aria-label="Pause / Play">❚❚</button><button class="yt-seek10" onclick="ytSeekBy(10)" aria-label="Forward 10 seconds"><b>10</b>↻</button></div><div class="yt-ctl-bot"><button class="yt-ctl-search" onclick="document.getElementById('yt-input')&&document.getElementById('yt-input').focus()" aria-label="Search">🔍</button><span id="yt-cur">00:00</span><input id="yt-seek" type="range" min="0" max="1000" value="0" onpointerdown="window._ytSeekDrag=1" oninput="ytSeekInput(this.value)" onchange="ytSeekCommit(this.value)" aria-label="Video seek"><span id="yt-dur">00:00</span></div><div class="yt-vol-panel" id="yt-vol-panel" hidden><button class="yt-vol-ok" onclick="ytVolPanel(false)">OK</button><p>Only the volume can be adjusted</p><div class="yt-vol-row"><span>🔈</span><input id="yt-vol2" type="range" min="0" max="100" value="${window._ytVol}" oninput="ytVolume(this.value)" aria-label="YouTube volume"><span>🔊</span></div></div></div>`:''}</div><div class="yt-under"><div class="yt-searchbar">${icon('search','ic sm')}<input id="yt-input" placeholder="${myRoomRank()>=2?'Search video in YouTube':'Owner / Super only'}" value="${esc(window._ytQ||'')}" ${myRoomRank()>=2?'':'disabled'} onkeydown="if(event.key==='Enter')ytSearch()"><button onclick="ytSearch()" ${myRoomRank()>=2?'':'disabled'} aria-label="Search YouTube">Search</button></div><div class="yt-volume" title="YouTube volume"><button class="yt-vol-btn" onclick="ytMuteToggle()" aria-label="YouTube volume mute">🔊</button><input id="yt-vol" type="range" min="0" max="100" step="1" value="${window._ytVol}" onpointerdown="window._ytVolDrag=Date.now()" ontouchstart="window._ytVolDrag=Date.now()" oninput="window._ytVolDrag=Date.now();ytVolume(this.value)" onchange="ytVolume(this.value);window._ytVolDrag=Date.now()" aria-label="YouTube volume"><b id="yt-vol-num">${window._ytVol}%</b></div></div>
   <div id="yt-results" class="yt-results">${window._ytResults||''}</div></div>`:''}
    <div class="seats-wrap ${esc(room.type||'chat')}-seats-wrap">${room.type==='sweet'?'<span class="sweet-heart" aria-hidden="true"><img loading="lazy" decoding="async" class="sweet-wing wl" src="https://sahil-khan-assets.pages.dev/assets/cp-wing-left.webp?v=95" alt=""><img loading="lazy" decoding="async" class="sweet-wing wr" src="https://sahil-khan-assets.pages.dev/assets/cp-wing-right.webp?v=95" alt=""><svg viewBox="0 0 200 185" preserveAspectRatio="xMidYMid meet"><defs><radialGradient id="swh" cx="38%" cy="26%" r="85%"><stop offset="0" stop-color="#fff1f2" stop-opacity=".95"/><stop offset=".45" stop-color="#f9a8d4" stop-opacity=".88"/><stop offset="1" stop-color="#be185d" stop-opacity=".92"/></radialGradient></defs><path d="M100 172 C72 140 14 104 14 58 C14 26 38 8 64 8 C84 8 97 20 100 34 C103 20 116 8 136 8 C162 8 186 26 186 58 C186 104 128 140 100 172Z" fill="url(#swh)" stroke="#ffe4e6" stroke-width="2.5"/><path d="M38 44 Q64 22 92 36" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".75"/></svg><i></i></span>':room.type==='family'?'<span class="family-majlis" aria-hidden="true"><i></i></span>':''}<div class="seats ${seatsDensityClass(room.seats.length)}" id="seats" data-seat-count="${room.seats.length}">${seatsHtml()}</div><div id="cp-hearts">${cpHeartsHtml()}</div></div>
  <div class="chips demo-chat-tabs">${['All','My','Radio'].map(f=>`<button class="chipbtn ${chatFilter===f?'on':''}" onclick="chatFilter='${f}';renderRoom(true)">${f}${room.type==='youtube'&&f==='All'?' ▾':''}</button>`).join('')}${room.type==='youtube'?'<button class="chipbtn yt-tab-brush" onclick="clearRoomChat()" title="Clear chat" aria-label="Clear chat">🗑</button><span class="yt-tab-spacer"></span><button class="chipbtn yt-tab-expand" onclick="chatExpandTap()" title="Expand chat" aria-label="Expand chat">⌃⌃</button>':''}</div>
  ${room.type==='youtube'?`<div class="yt-notice-card"><button class="yt-notice" onclick="editNotice()" title="Room notice"><span class="yt-notice-label">Notice:</span> <span>${esc(room.notice||'Welcome to Sahil Khan — respect the room and each other, stay like a family ❤️')}</span></button><button class="yt-mode-btn" onclick="openRoomModes()" title="Room Mode" aria-label="Room Mode">🔄 Room Mode</button></div>`:''}
  <div id="chat" class="chat" onscroll="_chatOnScroll(this)">${old}</div><button id="chat-new-pill" class="chat-new-pill" hidden onclick="chatPillTap()"></button>
  <div class="room-chatbar"><label class="dock-photo" title="Send photo">📷<input type="file" accept="image/*" hidden onchange="roomImagePicked(this)"></label><button class="chat-brush" onclick="clearRoomChat()" title="Clear chat" aria-label="Clear chat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3l6 6-4.5 4.5H12L10.5 12z"/><path d="M12 13.5L6.8 19a2.3 2.3 0 0 1-3.3 0l-.7-.7a2.3 2.3 0 0 1 0-3.3L8 9.8"/><path d="M4 21h16"/></svg><span>Clear</span></button><input id="chat-input" placeholder="Type a message…" maxlength="500" onfocus="chatFocusScroll()" oninput="chatTypingScroll()" onkeydown="if(event.key==='Enter')sendChat()"><button class="dock-send" onclick="sendChat()" aria-label="Send">➤</button></div>
  <div class="room-toolbar">
   <button class="tb-btn" onclick="document.getElementById('chat-input')?.focus()" aria-label="Chat" title="Chat">${icon('bubble','ic')}</button>
   <button class="tb-btn tb-mail" onclick="go('messages')" aria-label="Messages" title="Messages"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/></svg>${dmBadgeHtml()}</button>
   <button class="tb-btn" onclick="openRoomOptions()" aria-label="Options" title="Options"><span class="tb-grid"><i></i><i></i><i></i><i></i></span></button>
   <button class="tb-btn tb-mic ${mySeat&&mySeat.mic?'on':'muted'}${mySeat&&mySeat.ownerMuted?' owner-muted':''}" onclick="toggleMic()" aria-label="${mySeat&&mySeat.mic?'Mute mic':'Unmute mic'}" title="${mySeat&&mySeat.mic?'Mic ON — tap to mute':'Mic MUTE — tap to unmute'}">${icon('mic','ic')}<span class="tb-slash" aria-hidden="true"></span></button>
   ${room.type==='youtube'?'':`<button class="tb-btn tb-speaker ${roomSpeakerOff?'off':'on'}" onclick="toggleRoomSpeaker()" aria-label="${roomSpeakerOff?'Speaker on':'Speaker off'}" aria-pressed="${roomSpeakerOff}" title="Speaker ${roomSpeakerOff?'off — tap to on':'on — tap to off'}">${icon('speaker','ic')}<span class="tb-slash" aria-hidden="true"></span></button>`}
   <button class="tb-btn tb-sticker" onclick="toggleMicEmojiPanel(event)" aria-label="Stickers" title="Stickers"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1 1.4 2.2 2 3.5 2s2.5-.6 3.5-2M9 9.5h.01M15 9.5h.01"/></svg></button>
   <button class="tb-btn tb-voice" onclick="openEntertainment()" aria-label="Voice and sound settings" title="Voice / Sound"><span class="tb-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></button>
   <button class="tb-btn tb-gift" onclick="openGifts()" aria-label="Gift" title="Gift">${icon('gift','ic')}</button>
   ${room.type==='youtube'?'':`<button class="treasure-box treasure-dock" onclick="openEvents()" title="Events — Treasure Box" aria-label="Events — Treasure Box ${treasure}%"><span class="treasure-chest" aria-hidden="true"><i class="gb-bow gb-bow-l"></i><i class="gb-bow gb-bow-r"></i><i class="gb-shine"></i></span><span class="treasure-pct">${treasure}%</span></button>`}
  </div> <!-- v248 gift box neeche toolbar mein balance; v255 YouTube mein photo jaisa right-neeche floating -->
  ${room.type==='youtube'?`<button class="treasure-box yt-giftbox" onclick="openEvents()" title="Events — Treasure Box" aria-label="Events — Treasure Box ${treasure}%"><span class="treasure-chest" aria-hidden="true"><i class="gb-bow gb-bow-l"></i><i class="gb-bow gb-bow-r"></i><i class="gb-shine"></i></span><span class="treasure-pct">${treasure}%</span></button>`:''}
 </div>${seatMenuHtml()}</section></div>`;
 /* YouTube chal raha ho aur wahi video ho to iframe node ko haath nahi lagana:
    poora innerHTML badalne se iframe dobara load hota aur song band ho jata tha
    (theme/gift/chat-filter par yahi hota tha). Baaki sab in-place morph. */
 let _morphed=false;
 try{const _oldStage=document.querySelector('.room-stage'),_oldFrame=$('yt-frame');
  if(_oldStage&&_oldFrame&&room.type==='youtube'&&room.yt&&room.yt.videoId&&_oldFrame.dataset.video===room.yt.videoId){
   const _tpl=document.createElement('template');_tpl.innerHTML=_html;
   const _newStage=_tpl.content.querySelector('.room-stage');
   const _oldContent=_oldStage.querySelector('.room-content'),_newContent=_newStage.querySelector('.room-content');
   if(_newStage&&_oldContent&&_newContent&&_oldContent.children.length===_newContent.children.length){
    _oldStage.className=_newStage.className;
    const _ob=_oldStage.querySelector('.room-bg'),_nb=_newStage.querySelector('.room-bg');
    if(_ob&&_nb&&_ob.getAttribute('src')!==_nb.getAttribute('src'))_ob.setAttribute('src',_nb.getAttribute('src'));
    [..._newContent.children].forEach((nc,i)=>{const oc=_oldContent.children[i];
     if(nc.classList.contains('yt-box')){
      const os=oc.querySelector('.yt-searchbar'),ns=nc.querySelector('.yt-searchbar');
      if(os&&ns)os.replaceWith(ns);
      const octl=oc.querySelector('.yt-volume'),nctl=nc.querySelector('.yt-volume');
      if(octl&&nctl&&!(document.activeElement&&document.activeElement.id==='yt-vol')&&!(window._ytVolDrag&&Date.now()-window._ytVolDrag<3000))octl.replaceWith(nctl);
      const ores=oc.querySelector('.yt-results'),nres=nc.querySelector('.yt-results');
      if(ores&&nres)ores.replaceWith(nres);
     }else oc.replaceWith(nc);});
    const _oldMenu=_oldStage.querySelector('.seat-menu-backdrop'),_newMenu=_newStage.querySelector('.seat-menu-backdrop');
    if(_oldMenu)_oldMenu.remove();if(_newMenu)_oldStage.appendChild(_newMenu);
    const _oldNav=document.querySelector('#app > nav, #app .bottom-nav'),_newNav=_tpl.content.querySelector('nav');
    if(_oldNav&&_newNav)_oldNav.replaceWith(_newNav);
    _seatSigs={};_cpSig='';
    if(window._ytPlayingState!==undefined&&window._ytPlayingState!==!!room.yt.playing)ytCmd(room.yt.playing?'playVideo':'pauseVideo');
    _morphed=true;}}}catch(_){_morphed=false;}
 if(!_morphed)$('app').innerHTML=_html;if(document.querySelector('.cp-seat-heart'))requestAnimationFrame(positionCpHearts);
 if(keepChat){const _c=$('chat');if(_c){if(_chatWasBottom){window._chatStick=true;chatScrollBottom(_c,false);}else _c.scrollTop=_chatOldScroll;}
  chatPillPaint();}
 window._ytPlayingState=room.yt?!!room.yt.playing:undefined;
 if(keepChat){const ci=$('chat-input');if(ci&&_draft)ci.value=_draft;
  const yi=$('yt-input');if(yi&&_ytDraft!=null)yi.value=_ytDraft;
  if(_focusId&&$(_focusId)){$(_focusId).focus();try{const e=$(_focusId);e.setSelectionRange(e.value.length,e.value.length);}catch(_){}}}}
window._seatMenu=null;window._seatInvite=false;
/* v416 Khan: mic menu bada notepad kachra khatam — chhota stylish
   icon-button menu. Likha hua nahi: mic ki jagah mic nishan, seat ki
   jagah seat nishan. Label sirf aria-label/title mein (screen reader). */
function micMenuIcon(k){
 const P={
  seat:'<path d="M7 3v10h11"/><path d="M7 13v8M18 13v8"/><path d="M7 17h11"/><path d="M7 7h6"/>',
  change:'<path d="M6 4v9h10"/><path d="M6 13v7M16 13v7"/><path d="M6 16.5h10"/><path d="M15 3.5h5M18 1.8 20 3.5 18 5.2"/><path d="M20 9.5h-5M17 7.8 15 9.5l2 1.7"/>',
  invite:'<circle cx="10" cy="8" r="3.4"/><path d="M4.5 20c.6-3.2 2.8-4.8 5.5-4.8s4.9 1.6 5.5 4.8"/><path d="M18.5 5v6M15.5 8h6"/>',
  lock:'<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><path d="M12 13.8v2.6"/><circle cx="12" cy="13.4" r=".6" fill="currentColor"/>',
  unlock:'<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 6.8-1.1"/><path d="M12 13.8v2.6"/><circle cx="12" cy="13.4" r=".6" fill="currentColor"/>',
  lockall:'<rect x="7" y="11" width="10" height="8.5" rx="2"/><path d="M9.5 11V8.8a2.5 2.5 0 0 1 5 0V11"/><path d="M12 14.2v2"/><path d="M3.8 8.5v3M20.2 8.5v3"/><circle cx="3.8" cy="15.5" r="1.3"/><circle cx="20.2" cy="15.5" r="1.3"/>',
  unlockall:'<rect x="7" y="11" width="10" height="8.5" rx="2"/><path d="M9.5 11V8.8a2.5 2.5 0 0 1 4.8-.8"/><path d="M12 14.2v2"/><path d="M3.8 8.5v3M20.2 8.5v3"/><circle cx="3.8" cy="15.5" r="1.3"/><circle cx="20.2" cy="15.5" r="1.3"/>',
  up:'<rect x="8" y="7" width="5.4" height="9" rx="2.7"/><path d="M5.8 12.5a4.9 4.9 0 0 0 9.8 0"/><path d="M10.7 17.4V21M8 21h5.4"/><path d="M19.5 10V3.5M16.8 6 19.5 3.3 22.2 6"/>',
  down:'<rect x="8" y="3" width="5.4" height="9" rx="2.7"/><path d="M5.8 8.5a4.9 4.9 0 0 0 9.8 0"/><path d="M10.7 13.4V17M8 17h5.4"/><path d="M19.5 13v6.5M16.8 17l2.7 2.7 2.7-2.7"/>',
  mic:'<rect x="9.3" y="3" width="5.4" height="10" rx="2.7"/><path d="M6 11a6 6 0 0 0 12 0"/><path d="M12 17v4M8.5 21h7"/>',
  mute:'<rect x="9.3" y="3" width="5.4" height="10" rx="2.7"/><path d="M6 11a6 6 0 0 0 12 0"/><path d="M12 17v4M8.5 21h7"/><path d="M4 4l16 16"/>',
  profile:'<circle cx="12" cy="8" r="3.6"/><path d="M5.5 20c.7-3.4 3.3-5.1 6.5-5.1s5.8 1.7 6.5 5.1"/>',
  kick:'<circle cx="9" cy="8" r="3.2"/><path d="M3.8 20c.6-3.1 2.7-4.7 5.2-4.7 1.4 0 2.7.5 3.6 1.5"/><path d="M16.5 15.5l5 5M21.5 15.5l-5 5"/>',
  back:'<path d="M14.5 5 8 12l6.5 7"/>'};
 return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]||P.mic}</svg>`;}
function seatMenuHtml(){const n=window._seatMenu;if(!n||!room)return '';
 const s=room.seats.find(x=>x.n===n);if(!s)return '';
 const occ=s.userId?room.members.find(m=>m.userId===s.userId):null;
 if(window._seatInvite){
  const seated=new Set(room.seats.map(x=>x.userId).filter(Boolean));
  const list=room.members.filter(m=>!seated.has(m.userId));
  return `<div class="seat-menu-backdrop" onclick="closeSeatMenu()"><div class="seat-menu mic-menu icon-menu invite-menu" onclick="event.stopPropagation()">
   <div class="icon-menu-head"><span class="icon-menu-seat">${micMenuIcon('invite')}</span><b>${n}</b></div>
   <div class="mic-invite-list">${list.map(m=>`<button class="seat-menu-item" onclick="seatInvite('${m.userId}')">${avatarHtml(m,'avatar mic-menu-av')}<span>${esc(displayUser(m).name)}${m.userId===me.id?' (Me)':''} ${lvBadge(m)}</span></button>`).join('')||'<div class="seat-menu-empty">No member below — share room invite</div>'}</div>
   <button class="icon-menu-back" aria-label="Back" title="Back" onclick="window._seatInvite=false;refreshSeatMenu()">${micMenuIcon('back')}</button></div></div>`;}
 const myRank=myRoomRank();
 const canModerate=!!occ&&(occ.userId===me.id||me.role==='owner'||(myRank>=1&&roomRankOfId(occ.userId)<myRank));
 const canKick=!!occ&&occ.userId!==me.id&&myRank>=2&&(me.role==='owner'||roomRankOfId(occ.userId)<myRank);
 const anyLocked=room.seats.some(x=>x.locked)||!!room.allMicLocked;
 const ytEmptyMic=!occ&&room.type==='youtube';
 const mySeatNow=room.seats.find(x=>x.userId===me.id);
 const takeLabel=s.locked&&myRank<1?'Mic locked':mySeatNow?'Change mic here':'Take the mic';
 const lockItem=[s.locked?'Unlock the mic':'Lock the mic',"seatMenuDo('lock')",false,s.locked?'unlock':'lock'];
 const lockAllItem=[anyLocked?'Unlock all mics':'Lock all mics',anyLocked?"seatMenuDo('lockall-unlock')":"seatMenuDo('lockall-lock')",false,anyLocked?'unlockall':'lockall'];
 const items=occ?[
  ['View profile',`closeSeatMenu();openUserProfile('${occ.userId}')`,false,'profile'],
  ...(canModerate?[[s.mic?'Mute mic':'Unmute mic',"seatMenuDo('mute')",false,s.mic?'mute':'mic'],
                   ['Down mic',"seatMenuDo('down')",false,'down']]:[]),
  ...(canKick?[['Kick from room',`kickMember('${occ.userId}')`,false,'kick']]:[])]
 :ytEmptyMic?[
   ['Take the mic',"seatMenuDo('up')",false,'seat'],lockItem,lockAllItem,
   ['Up mic','seatInviteOpen()',false,'up']]
 :[[takeLabel,"seatMenuDo('up')",s.locked&&myRank<1,mySeatNow?'change':'seat'],
   ['Invite to mic','seatInviteOpen()',false,'invite'],
   ...(myRank>=1?[lockItem,lockAllItem]:[]),
   ['Up mic',"seatMenuDo('upmic')",false,'up']];
 return `<div class="seat-menu-backdrop" onclick="closeSeatMenu()"><div class="seat-menu mic-menu icon-menu" onclick="event.stopPropagation()">
  <div class="icon-menu-head"><span class="icon-menu-seat">${micMenuIcon('seat')}</span><b>${n}</b><span class="icon-menu-state ${s.locked?'locked':'open'}">${micMenuIcon(s.locked?'lock':'unlock')}</span></div>
  <div class="icon-menu-grid">${items.map(([label,fn,dis,icon])=>`<button class="icon-menu-btn" data-icon="${icon}" ${dis?'disabled':''} aria-label="${label}" title="${label}" onclick="${fn}">${micMenuIcon(icon)}</button>`).join('')}</div>
 </div></div>`;}
window.closeSeatMenu=()=>{window._seatMenu=null;window._seatInvite=false;refreshSeatMenu();};
window.seatInviteOpen=async()=>{const n=window._seatMenu;const s=room.seats.find(x=>x.n===n);
 const isHost=myRoomRank()>=1;
 if(s&&s.userId)return toast('Mic '+n+' full hai — khaali mic par invite karein');
 if(!isHost){const text='Talkiva Voice Club room "'+room.name+'" join karein: '+location.origin;
  try{await navigator.clipboard.writeText(text);toast('Room invite copy ho gaya 💌');}
  catch(_){toast(text);}return;}
 window._seatInvite=true;refreshSeatMenu();};
window.seatInvite=async(userId)=>{const n=window._seatMenu;
 try{await seatPost(n,{action:'invite',userId});
  const s=room.seats.find(x=>x.n===n);
  window._seatMenu=null;window._seatInvite=false;
  toast((s&&s.name?s.name:'Member')+' invited to mic '+n);refreshSeatMenu();patchRoomDom();syncRtc();}catch(e){toast(e.message)}};
async function seatPost(n,payload){room=(await postRetry(`/api/rooms/${room.id}/seat`,{seat:n,...payload},'⏳ Mic mil raha hai — thoda wait karein')).room;rememberMySeat();}
function rememberMySeat(){try{if(!room||!me)return;const x=(room.seats||[]).find(z=>z.userId===me.id);
 if(x)localStorage.setItem('sk_my_seat',JSON.stringify({roomId:room.id,n:x.n,mic:!!x.mic}));
 else if(window._keptRoomId===room.id)localStorage.removeItem('sk_my_seat');}catch(_){}}
/* v283 Koni: offline ID room se nikal jati hai, khud-b-khud silent rejoin
   NAHI hoga — wapas aane par room khud join karega. Keep/Back par app
   zinda rehta hai, heartbeat ID mic par rakhta hai, rejoin ki zaroorat nahi. */
window.seatMenuDo=async(kind)=>{const n=window._seatMenu;const s=room.seats.find(x=>x.n===n);if(!s)return;
 const isHost=myRoomRank()>=1;
 const mySeat=room.seats.find(x=>x.userId===me.id);
 const allLocked=room.seats.every(x=>x.locked);
 /* sensible target so no option is dead: empty-seat mute/down act on my own seat */
 let target=n,payload=null,msg='';
 if(kind==='lock'){if(!isHost)return toast('Mic lock sirf Admin/Super Admin/Owner kar sakta hai');
  payload={action:'lock',locked:!s.locked};msg=payload.locked?'Mic '+n+' locked 🔒':'Mic '+n+' unlocked 🔓';}
 else if(kind==='lockall'||kind==='lockall-lock'||kind==='lockall-unlock'){
  if(!isHost)return toast('All Mic Lock sirf Owner/Admin kar sakta hai');
  const locked=kind==='lockall-lock'?true:kind==='lockall-unlock'?false:!allLocked;
  payload={action:'lockall',locked};msg=locked?'All mics locked 🔒':'All mics unlocked 🔓';}
 else if(kind==='up'||kind==='upmic'){
  if(s.userId===me.id)return toast('Aap pehle se Mic '+n+' par hain 🎤');
  if(s.userId)return toast('Mic '+n+' par '+esc(s.name||'member')+' hai — khaali mic chunein');
  if(s.locked&&!isHost)return toast('Mic '+n+' locked hai — Admin se unlock karwayein');
  payload={action:'take'};msg=(kind==='upmic'?'Up mic '+n:mySeat?'Mic change — ab Mic '+n:'Take the mic '+n);}
 else if(kind==='down'){
  if(!s.userId){if(!mySeat)return toast('Aap mic par nahi hain — pehle Up mic karein');
   target=mySeat.n;}
  else if(s.userId!==me.id&&!isHost)return toast('Down sirf Admin/Super Admin/Owner kar sakta hai');
  payload={action:'down'};msg='Down mic '+target+' ⬇️';}
 else{ /* mute / unmute */
  if(!s.userId){if(!mySeat)return toast('Pehle Up mic karein, phir mute/unmute hoga');
   target=mySeat.n;payload={action:'mute',mic:!mySeat.mic};}
  else if(s.userId!==me.id&&!isHost)return toast('Mute sirf Admin/Super Admin/Owner kar sakta hai');
  else payload={action:'mute',mic:!s.mic};
  msg='';} /* v212 mute/unmute screen toast nahi — mic badge par dikhega */
 if((kind==='mute'||kind==='down')&&mySeat&&target===mySeat.n){const _willMute=kind==='down'||payload.mic===false;if(_willMute){mySeat.mic=false;applyLocalMute();patchRoomDom();}} /* v228 seat menu mute bhi foran band */
 try{await seatPost(target,payload);if(kind==='upmic'){const _mn=room.seats.find(x=>x.userId===me.id);if(_mn&&!_mn.mic&&!_mn.ownerMuted)await seatPost(_mn.n,{action:'mute',mic:true});}
  if((kind==='mute'||kind==='lock'||kind.startsWith('lockall')||kind==='down')&&micStream){
   const mineNow=room.seats.find(x=>x.userId===me.id);
   micStream.getAudioTracks().forEach(tr=>tr.enabled=!!(mineNow&&mineNow.mic));}
  if((kind==='up'||kind==='upmic')&&micStream)micStream.getAudioTracks().forEach(tr=>tr.enabled=true);
  window._seatMenu=null;window._seatInvite=false;
  if(msg)toast(msg);refreshSeatMenu();patchRoomDom();
  const mineAfter=room.seats.find(x=>x.userId===me.id);
  if(mineAfter&&mineAfter.mic&&!agoraActive)ensureMic().then(()=>syncRtc()).catch(()=>micPermToast());
  else syncRtc();
 }catch(e){toast(e.message)}};
window.leaveSeat=async()=>{const mine=room.seats.find(s=>s.userId===me.id);if(!mine)return toast('You are not on a seat');
 try{await seatPost(mine.n,{action:'leave'});patchRoomDom();}catch(e){toast(e.message)}};
window.editNotice=async()=>{if(myRoomRank()<2)return toast('Notice sirf Owner ya Super Admin badal sakta hai');const text=await askSheet({title:'Room Notice',icon:'bubble',label:'Notice for everyone in the room',value:room.notice||'',multiline:true,okText:'Save Notice'});if(text==null)return;
 try{room=(await post(`/api/rooms/${room.id}/notice`,{text})).room;renderRoom(true);}catch(e){toast(e.message)}};
/* ===== Real live voice — WebRTC mesh, signaling via room SSE =====
   Har member dusre har member se direct peer connection banata hai.
   Audience (bina seat) sirf sunta hai; mic seat + Mic on = voice sab ko.
   Audio: mono Opus speech 32kbps + FEC/DTX — slow net par bhi clear, load halka. */
let micStream=null;
const rtcPeers=new Map();let rtcIceCache=null,rtcCtx=null,rtcLevelTimer=null,rtcSyncBusy=false,rtcSyncAgain=false;
function rtcAudioBox(){let b=$('rtc-audios');if(!b){b=document.createElement('div');b.id='rtc-audios';b.setAttribute('aria-hidden','true');document.body.appendChild(b);}return b;}
async function rtcIceServers(){if(rtcIceCache)return rtcIceCache;
 try{const d=await api('/api/rtc/config');rtcIceCache=d.iceServers||[];}catch(_){rtcIceCache=[];}
 if(!rtcIceCache.length)rtcIceCache=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}];
 return rtcIceCache;}
function rtcSignal(to,kind,data){if(!room||!me)return Promise.resolve();
 return post(`/api/rooms/${room.id}/rtc`,{to,kind,data}).catch(()=>{});}
function myMicOn(){return !!(room&&me&&room.seats.some(s=>s.userId===me.id&&s.mic&&!s.ownerMuted));} /* v228 owner double-mute par bhi voice band */
function seatMicLive(uid){const s=room&&room.seats.find(x=>x.userId===uid);return !!(s&&s.mic&&!s.ownerMuted);}
function applyLocalMute(){if(songPlaying()){if(_mixMicGain)_mixMicGain.gain.value=0;return;} /* v248 voice band, gaana pure room chalta rahe */
 try{lkVoiceUnpublish();}catch(_){} /* v266 LiveKit mute bhi foran unpublish */
 try{if(micStream)micStream.getAudioTracks().forEach(tr=>tr.enabled=false);}catch(_){}
 try{stopRelayCapture();}catch(_){}
 for(const e of rtcPeers.values()){try{if(e.sender)e.sender.replaceTrack(null).catch(()=>{});}catch(_){}}
 if(agoraTrack){try{const _mt=agoraTrack.getMediaStreamTrack();if(_mt)_mt.enabled=false;}catch(_){}
  try{agoraTrack.setEnabled(false).catch(()=>{});}catch(_){}
  if(agoraClient&&agoraPublished){agoraPublished=false;try{agoraClient.unpublish(agoraTrack).catch(()=>{});}catch(_){}}}} /* v228 mute = foran band, server jawab ka wait nahi */
/* ===== v128 Agora voice (Koni: mukammal voice server change, HD smooth) =====
   Room voice ab Agora SDRTN se jati hai — kam net par bhi clear, atak kam.
   Channel = room id, uid = displayId. Publish sirf jab mic seat + Mic on;
   audience sirf sunta hai. Certificate server par na ho / token ya SDK fail
   ho to purani WebRTC+relay voice khud fallback chalti hai (voice band
   nahi hoti), aur har 20s dobara Agora check hota hai — Owner certificate
   daalte hi sab khud Agora par aa jate hain, refresh ki zaroorat nahi. */
let agoraClient=null,agoraTrack=null,agoraRoomId=null,agoraUid=null,agoraActive=false,
 agoraJoining=null,agoraSdkPromise=null,agoraRetryAt=0,agoraPublished=false,agoraMicError=null;
const agoraRemote=new Map(),agoraLevels=new Map();
function loadAgoraSdk(){if(window.AgoraRTC)return Promise.resolve(window.AgoraRTC);
 if(agoraSdkPromise)return agoraSdkPromise;
 agoraSdkPromise=new Promise((resolve,reject)=>{
  const sc=document.createElement('script');
  sc.src='https://download.agora.io/sdk/release/AgoraRTC_N-4.24.10.js';
  sc.async=true;
  const to=setTimeout(()=>reject(new Error('Agora SDK timeout')),15000);
  sc.onload=()=>{clearTimeout(to);window.AgoraRTC?resolve(window.AgoraRTC):reject(new Error('Agora SDK missing'));};
  sc.onerror=()=>{clearTimeout(to);agoraSdkPromise=null;reject(new Error('Agora SDK load fail'));};
  document.head.appendChild(sc);});
 return agoraSdkPromise;}
async function agoraPublishSync(){
 if(window._agPubBusy)return;window._agPubBusy=true;try{await agoraPublishSyncInner();}finally{window._agPubBusy=false;}}
async function agoraPublishSyncInner(){
 if(songPlaying()){songBroadcastSync();return;} /* v248 mixed track publish rahe, mic mute par bhi */
 if(!agoraActive||!agoraClient)return;
 try{
  if(myMicOn()){
   if(!agoraTrack){
    agoraTrack=await AgoraRTC.createMicrophoneAudioTrack({AEC:true,ANS:false,AGC:true,
     encoderConfig:{sampleRate:32000,bitrate:32,stereo:false}}); /* v227: ANS awaz kaat-kaat karta tha band; halka encoder kam net par kat kam */
    agoraMicError=null;try{const _mt=agoraTrack.getMediaStreamTrack();_mt.onended=()=>{agoraTrack=null;agoraPublished=false;setTimeout(()=>agoraPublishSync(),800);};}catch(_){}}
   await agoraTrack.setEnabled(true);
   if(!agoraPublished){await agoraClient.publish(agoraTrack);agoraPublished=true;}
  }else if(agoraTrack){try{const _mt=agoraTrack.getMediaStreamTrack();if(_mt)_mt.enabled=false;}catch(_){}
   await agoraTrack.setEnabled(false).catch(()=>{});
   if(agoraPublished){agoraPublished=false;await agoraClient.unpublish(agoraTrack).catch(()=>{});}} /* v228 mute = setEnabled false + unpublish, published track se voice nahi jayegi */
 }catch(e){agoraMicError=(e&&e.name)||'mic-error';
  if(myMicOn())micPermToast();}}
function agoraUidLive(uid){const m=(room&&room.members||[]).find(x=>parseInt(x.displayId,10)===uid);
 if(!m)return false;
 if(room.music&&room.music.playing&&room.music.userId===m.userId)return true; /* v248 gaana mute par bhi sab ko */
 return seatMicLive(m.userId);}
async function agoraSubscribe(user){
 try{await agoraClient.subscribe(user,'audio');
  if(user.audioTrack){agoraRemote.set(user.uid,user.audioTrack);
   const _live=agoraUidLive(user.uid); /* v228 muted seat ki voice sunai nahi degi, purana client ho tab bhi */
   user.audioTrack.setVolume(roomSpeakerOff||!_live?0:100);
   if(_live&&!roomSpeakerOff)user.audioTrack.play();else try{user.audioTrack.stop();}catch(_){}}
 }catch(_){}}
async function syncAgora(){
 if(!room||!me)return false;
 if(!window.AgoraRTC&&!agoraJoining&&Date.now()-(window._roomEnteredAt||0)<1500){setTimeout(()=>{if(room)syncRtc();},1600);return false;} /* v130 SDK parse clicks na roke */
 if(agoraActive&&agoraRoomId===room.id){agoraPublishSync();return true;}
 if(agoraJoining)return agoraJoining;
 if(Date.now()<agoraRetryAt)return false;
 const rid=room.id;
 agoraJoining=(async()=>{
  let client=null;
  try{
   const d=await api(`/api/rooms/${rid}/agora`);
   if(!d||!d.enabled||!d.token){agoraRetryAt=Date.now()+60000;return false;} /* certificate nahi — purani voice fallback */
   await loadAgoraSdk();
   if(!room||room.id!==rid)return false;
   /* double voice na ho: purane peers + relay + purana mic band */
   try{stopRelayCapture();}catch(_){}
   for(const pid of[...rtcPeers.keys()])rtcClosePeer(pid,false);
   if(micStream){try{micStream.getTracks().forEach(tr=>tr.stop());}catch(_){}micStream=null;window._localAnalyser=null;}
   client=AgoraRTC.createClient({mode:'rtc',codec:'h264'});
   agoraClient=client;
   client.on('user-published',(user,mediaType)=>{if(mediaType==='audio'&&agoraClient===client)agoraSubscribe(user);});
   client.on('user-unpublished',(user,mediaType)=>{if(mediaType==='audio'){agoraRemote.delete(user.uid);agoraLevels.delete(user.uid);}});
   client.on('user-left',user=>{agoraRemote.delete(user.uid);agoraLevels.delete(user.uid);});
   client.on('volume-indicator',volumes=>{const t=Date.now();
    (volumes||[]).forEach(v=>agoraLevels.set(v.uid,{level:v.level,at:t}));});
   client.on('token-privilege-will-expire',async()=>{
    try{const nd=await api(`/api/rooms/${rid}/agora`);
     if(nd&&nd.token&&agoraClient===client)await client.renewToken(nd.token);}catch(_){}});
   client.on('connection-state-change',(cur)=>{
    if(agoraClient!==client)return;
    if(cur==='DISCONNECTED'&&agoraActive){agoraActive=false;agoraPublished=false;
     agoraRetryAt=Date.now()+3000;syncRtc();}}); /* gir jaye to purani voice + dobara Agora try */
   try{client.enableAudioVolumeIndicator(1000);}catch(_){}
   await client.join(d.appId,d.channel,d.token,d.uid);
   if(!room||room.id!==rid){try{await client.leave();}catch(_){}return false;}
   agoraActive=true;agoraRoomId=rid;agoraUid=d.uid;agoraPublished=false;window._agoraTokenExp=d.expiresAt||(Date.now()+3600000);clearTimeout(window._agoraRenewT);window._agoraRenewT=setTimeout(async()=>{try{const nd=await api(`/api/rooms/${rid}/agora`);if(nd&&nd.token&&agoraClient===client)await client.renewToken(nd.token);}catch(_){}},Math.max(60000,(window._agoraTokenExp-Date.now())-300000));
   startRtcLevels();
   for(const user of client.remoteUsers||[])if(user.hasAudio)agoraSubscribe(user);
   await agoraPublishSync();
   return true;
  }catch(e){
   agoraActive=false;agoraPublished=false;agoraRetryAt=Date.now()+45000;
   if(client){try{await client.leave();}catch(_){}if(agoraClient===client)agoraClient=null;}
   if(agoraTrack){try{agoraTrack.close();}catch(_){}agoraTrack=null;}
   if(myMicOn()&&room&&room.id===rid)ensureMic().catch(()=>{}); /* fallback voice ke liye mic wapas */
   return false;
  }finally{agoraJoining=null;}
 })();
 return agoraJoining;}
function stopAgora(){agoraActive=false;agoraRoomId=null;agoraUid=null;agoraPublished=false;_mixPublished=false;
 if(_mixAgoraTrack){try{_mixAgoraTrack.stop();_mixAgoraTrack.close();}catch(_){}_mixAgoraTrack=null;}
 agoraRemote.clear();agoraLevels.clear();
 if(agoraTrack){try{agoraTrack.stop();agoraTrack.close();}catch(_){}agoraTrack=null;}
 if(agoraClient){const c=agoraClient;agoraClient=null;try{c.leave().catch(()=>{});}catch(_){}}}

/* ===== v266 LiveKit PRIMARY voice sab rooms mein (Koni) =====
   Har room ki voice pehle LiveKit se (room sk-<roomId>, identity
   displayId). LiveKit connect fail / gir jaye to Agora backup, woh bhi
   na ho to purani WebRTC mesh + relay — voice band nahi hogi.
   Mute = foran unpublish (v228), gaana mute par bhi pure room (v248,
   mixed track LiveKit par publish), speaking glow ActiveSpeakers se,
   speaker OFF sirf apne kaan. Test room (_lkRoom) is se alag hai. */
let lkVoiceRoom=null,lkVoiceRoomId=null,lkVoiceActive=false,lkVoiceJoining=null,
 lkVoiceRetryAt=0,lkVoicePub=null,lkVoicePubKind=null,lkVoiceMicError=null;
const lkVoiceRemote=new Map(); /* identity -> {track,els:[],participant} */
let lkSpeaking=new Set();
function lkIdentityLive(identity){
 const m=(room&&room.members||[]).find(x=>String(x.displayId)===String(identity));
 if(!m)return false;
 if(room.music&&room.music.playing&&room.music.userId===m.userId)return true; /* v248 gaana mute par bhi */
 return seatMicLive(m.userId);}
function lkApplyRemoteVolume(){
 for(const[identity,r]of lkVoiceRemote){
  const live=lkIdentityLive(identity)&&!roomSpeakerOff;
  for(const el of r.els){el.muted=!live;el.volume=1;
   if(live&&el.paused)el.play().catch(()=>{});}}} /* v282 remote voice volume pakka 1 */
async function lkVoiceUnpublish(){
 const pub=lkVoicePub;lkVoicePub=null;lkVoicePubKind=null;
 if(pub&&lkVoiceRoom){try{await lkVoiceRoom.localParticipant.unpublishTrack(pub,false);}catch(_){}}}
async function lkVoicePublishTrack(mediaTrack,kind){
 if(!lkVoiceActive||!lkVoiceRoom||!mediaTrack)return false;
 if(lkVoicePub&&lkVoicePubKind===kind&&lkVoicePub.mediaStreamTrack===mediaTrack)return true;
 await lkVoiceUnpublish();
 const LK=window.LivekitClient;
 const track=new LK.LocalAudioTrack(mediaTrack);
 lkVoicePub=await lkVoiceRoom.localParticipant.publishTrack(track,
  {source:LK.Track.Source.Microphone,name:kind==='mix'?'song-mix':'mic',dtx:true,red:true});
 lkVoicePubKind=kind;return true;}
async function lkVoicePublishSync(){
 if(!lkVoiceActive||!lkVoiceRoom||window._lkPubBusy)return;window._lkPubBusy=true;try{await lkVoicePublishSyncInner();}finally{window._lkPubBusy=false;}}
async function lkVoicePublishSyncInner(){
 if(!lkVoiceActive||!lkVoiceRoom)return;
 if(songPlaying()){songBroadcastSync();return;} /* v248 mixed track, mute par bhi gaana */
 try{
  if(myMicOn()){
   await ensureMic();
   const tr=micStream&&micStream.getAudioTracks()[0];
   if(tr){tr.enabled=true;await lkVoicePublishTrack(tr,'mic');}
   lkVoiceMicError=null;
  }else{
   await lkVoiceUnpublish(); /* v228 mute = unpublish, voice nahi jayegi */
   if(micStream)micStream.getAudioTracks().forEach(tr=>{tr.enabled=false;});
  }
 }catch(e){lkVoiceMicError=(e&&e.name)||'mic-error';
  if(myMicOn())micPermToast();}}
function stopLiveKitVoice(){
 lkVoiceActive=false;lkVoiceRoomId=null;lkVoicePub=null;lkVoicePubKind=null;
 lkSpeaking=new Set();
 for(const r of lkVoiceRemote.values())for(const el of r.els){try{el.pause();el.remove();}catch(_){}}
 lkVoiceRemote.clear();
 if(lkVoiceRoom){const r=lkVoiceRoom;lkVoiceRoom=null;try{r.disconnect().catch(()=>{});}catch(_){}}}
async function syncLiveKit(){
 if(!room||!me)return false;
 if(lkVoiceActive&&lkVoiceRoomId===room.id){lkVoicePublishSync();lkApplyRemoteVolume();return true;}
 if(lkVoiceJoining)return lkVoiceJoining;
 if(Date.now()<lkVoiceRetryAt)return false;
 const rid=room.id;
 lkVoiceJoining=(async()=>{
  let lkRoom=null;
  try{
   const d=await api(`/api/rooms/${rid}/livekit`,{method:'POST',body:JSON.stringify({})});
   if(!d||!d.enabled||!d.token){lkVoiceRetryAt=Date.now()+60000;return false;} /* key nahi — Agora backup */
   await lkLoadSdk();
   if(!room||room.id!==rid)return false;
   /* double voice na ho: Agora/mesh/relay band, phir LiveKit */
   try{stopRelayCapture();}catch(_){}
   for(const pid of[...rtcPeers.keys()])rtcClosePeer(pid,false);
   if(agoraActive)stopAgora();
   if(lkVoiceRoom&&lkVoiceRoomId!==rid)stopLiveKitVoice();
   const LK=window.LivekitClient;
   lkRoom=new LK.Room({adaptiveStream:true,dynacast:true,
    publishDefaults:{dtx:true,red:true}});
   lkVoiceRoom=lkRoom;lkVoiceRoomId=rid;
   lkRoom.on(LK.RoomEvent.TrackSubscribed,(track,pub,participant)=>{
     if(track.kind!=='audio'||lkVoiceRoom!==lkRoom)return;
     const el=track.attach();el.autoplay=true;el.playsInline=true;
     rtcAudioBox().appendChild(el);
     lkVoiceRemote.set(participant.identity,{track,els:[el],participant});
     lkApplyRemoteVolume();})
    .on(LK.RoomEvent.TrackUnsubscribed,(track,pub,participant)=>{
     const r=lkVoiceRemote.get(participant.identity);
     if(r&&r.track===track){for(const el of r.els){try{el.pause();el.remove();}catch(_){}}
      lkVoiceRemote.delete(participant.identity);}
     try{track.detach().forEach(e=>e.remove());}catch(_){}})
    .on(LK.RoomEvent.ParticipantDisconnected,p=>{
     const r=lkVoiceRemote.get(p.identity);
     if(r){for(const el of r.els){try{el.pause();el.remove();}catch(_){}}
      lkVoiceRemote.delete(p.identity);}})
    .on(LK.RoomEvent.ActiveSpeakersChanged,speakers=>{
     lkSpeaking=new Set((speakers||[]).map(p=>p.identity));})
    .on(LK.RoomEvent.Reconnecting,()=>{/* SDK khud dobara judta hai, seat waisi hi */})
    .on(LK.RoomEvent.Reconnected,()=>{if(lkVoiceRoom===lkRoom&&lkVoiceActive){
      lkVoicePublishSync();lkApplyRemoteVolume();}})
    .on(LK.RoomEvent.Disconnected,()=>{
     if(lkVoiceRoom!==lkRoom)return;
     lkVoiceActive=false;lkVoicePub=null;lkVoicePubKind=null;
     lkVoiceRetryAt=Date.now()+5000;syncRtc();}); /* gir gaya — Agora backup, phir LiveKit dobara */
   await lkRoom.connect(d.url,d.token,{autoSubscribe:true});
   if(!room||room.id!==rid){try{await lkRoom.disconnect();}catch(_){}return false;}
   lkVoiceActive=true;lkVoiceRoomId=rid;lkVoiceRetryAt=0;
   startRtcLevels();
   lkApplyRemoteVolume();
   await lkVoicePublishSync();
   return true;
  }catch(e){
   lkVoiceActive=false;lkVoicePub=null;lkVoicePubKind=null;
   lkVoiceRetryAt=Date.now()+20000;
   if(lkRoom){try{await lkRoom.disconnect();}catch(_){}
    if(lkVoiceRoom===lkRoom){lkVoiceRoom=null;lkVoiceRoomId=null;}}
   return false; /* Agora backup chalega */
  }finally{lkVoiceJoining=null;}
 })();
 return lkVoiceJoining;}


let micPromise=null;
async function ensureMic(force){
 if(!force&&window._micDeniedAt&&Date.now()-window._micDeniedAt<20000)throw new Error('Mic permission band hai'); /* v282: denied ke baad 20s tak dobara popup nahi, watchdog chup rahega */
 if(!force&&micStream&&micStream.getAudioTracks().some(tr=>tr.readyState==='live'&&!tr.muted)){
  micStream.getAudioTracks().forEach(tr=>tr.enabled=myMicOn());return micStream;}
 if(force&&micStream){try{micStream.getTracks().forEach(tr=>tr.stop());}catch(_){}micStream=null;stopRelayCapture();window._localAnalyser=null;}
 if(micPromise)return micPromise;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('Mic is browser mein available nahi');
 window._micAskAt=Date.now(); /* permission popup minimize nahi hai */
 micPromise=(async()=>{
 try{micStream=await navigator.mediaDevices.getUserMedia({audio:{
  echoCancellation:true,noiseSuppression:false,autoGainControl:true, /* v127: Android noiseSuppression halki awaz kaat-kaat kar deta tha — band; echo cancel + AGC on */
  sampleRate:{ideal:48000},channelCount:{ideal:1}},video:false});}
 catch(e1){ /* kuch WebView fancy settings reject kar dete hain — saada mic try karo */
  try{micStream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});}
  catch(e2){window._micError=(e2&&e2.name)||'error';if(e2&&(e2.name==='NotAllowedError'||e2.name==='SecurityError'))window._micDeniedAt=Date.now();throw e2;}}
 window._micError=null;window._micDeniedAt=0;
 micStream.getAudioTracks().forEach(tr=>{tr.enabled=myMicOn();tr.contentHint='speech';
  tr.onended=()=>{if(micStream&&micStream.getAudioTracks().every(x=>x.readyState!=='live')){micStream=null;stopRelayCapture();window._localAnalyser=null;if(myMicOn())refreshMic();}};
  tr.onmute=()=>{window._micMutedAt=Date.now();
   /* v122 audio interruption (WhatsApp call/voice, phone call): doosri app
      ne mic le liya — yahan foran auto-mute, relay band, seat waisi hi.
      Mic wapas milte hi (onunmute) voice khud dobara live. */
   window._audioInterrupted=true;try{tr.enabled=false;}catch(_){}try{stopRelayCapture();}catch(_){}
   }; /* v212 auto-mute screen toast nahi */
  tr.onunmute=()=>{window._micMutedAt=0;window._audioInterrupted=false;
   if(myMicOn()){try{tr.enabled=true;}catch(_){}syncRtc();startRelayCapture();
    patchRoomDom();}};});
 startRtcLevels();if(myMicOn()&&relayNeeded())startRelayCapture();return micStream;})();
 try{return await micPromise;}finally{micPromise=null;}}
let _micRefreshing=false;
async function refreshMic(){
 if(_micRefreshing||!myMicOn())return;
 if(Date.now()-(window._micRefreshAt||0)<4000)return;
 window._micRefreshAt=Date.now();_micRefreshing=true;
 try{await ensureMic(true);
  const lt=micStream&&micStream.getAudioTracks()[0];
  for(const e of rtcPeers.values())if(e.sender&&lt){try{await e.sender.replaceTrack(lt);}catch(_){}}
  stopRelayCapture();startRelayCapture();syncRtc();
 }catch(_){}finally{_micRefreshing=false;}}
function tuneOpusSdp(sdp){return String(sdp||'').replace(/a=fmtp:(\d+) ([^\r\n]*)/g,(m,pt,params)=>{
  if(!/minptime|useinbandfec|stereo|maxaveragebitrate/.test(params))return m;
  const keep=params.split(';').map(x=>x.trim()).filter(x=>x&&!/^(stereo|maxaveragebitrate|useinbandfec|usedtx|cbr|minptime|ptime)=/.test(x));
  return 'a=fmtp:'+pt+' '+[...keep,'stereo=0','maxaveragebitrate=36000','useinbandfec=1','usedtx=0','cbr=0','minptime=20','ptime=20' /* v127: 36kbps cap + FEC + DTX off — clear voice, uplink par bojh kam (double-send congestion se atak hoti thi) */].join(';');});}
function rtcAnalyser(stream){try{rtcCtx=rtcCtx||new (window.AudioContext||window.webkitAudioContext)();
  if(rtcCtx.state==='suspended')rtcCtx.resume().catch(()=>{});
  const src=rtcCtx.createMediaStreamSource(stream),an=rtcCtx.createAnalyser();an.fftSize=512;an.smoothingTimeConstant=.55;
  src.connect(an);return an;}catch(_){return null;}}
function analyserLevel(an){if(!an)return 0;const buf=an._buf||(an._buf=new Uint8Array(an.frequencyBinCount));an.getByteTimeDomainData(buf);
 let sum=0;for(let i=0;i<buf.length;i++){const v=(buf[i]-128)/128;sum+=v*v;}
 return Math.min(1,Math.sqrt(sum/buf.length)*3.2);}
function startRtcLevels(){if(rtcLevelTimer)return;
 rtcLevelTimer=setInterval(()=>{if(!room||document.hidden){return;}
  const track=document.querySelector('.mic-track i');
  if(lkVoiceActive&&lkVoiceRoom){ /* v266 speaking glow LiveKit se */
   const lp=lkVoiceRoom.localParticipant;
   const lv=myMicOn()?(lp&&lp.audioLevel||0):0;
   if(track){const _w=myMicOn()?Math.max(8,Math.round(Math.min(1,lv*1.6)*100)):8;
    if(Math.abs(_w-(track._w||0))>3){track._w=_w;track.style.width=_w+'%';}}
   if((myMicOn()||songPlaying())&&!lkVoicePub&&Date.now()-(window._lkMicRetryAt||0)>5000){
    window._lkMicRetryAt=Date.now();lkVoicePublishSync();}
   for(const seat of room.seats){if(!seat.userId)continue;
    const el=document.querySelector(`[data-seat="${seat.n}"]`);if(!el)continue;
    let speaking=false;
    if(seat.userId===me.id)speaking=!!(seat.mic&&(lkSpeaking.has(String(me.displayId))||lv>.04));
    else if(seat.mic){const m=(room.members||[]).find(x=>x.userId===seat.userId);
     const idn=m?String(m.displayId):'';
     const rp=idn&&lkVoiceRoom.remoteParticipants?lkVoiceRoom.remoteParticipants.get(idn):null;
     speaking=!!(idn&&(lkSpeaking.has(idn)||(rp&&rp.audioLevel>.04)));}
    if(el._spk!==speaking){el._spk=speaking;el.classList.toggle('speaking-live',speaking);}}
   lkApplyRemoteVolume(); /* muted seat / gaana / speaker — har tick sahi */
   updateVoiceStatus();return;}
  if(agoraActive){ /* v128 speaking glow Agora volume se */
   const lv=(agoraTrack&&myMicOn())?agoraTrack.getVolumeLevel():0;
   if(track){const _w=myMicOn()?Math.max(8,Math.round(Math.min(1,lv*1.6)*100)):8;
    if(Math.abs(_w-(track._w||0))>3){track._w=_w;track.style.width=_w+'%';}}
   if(myMicOn()&&!agoraTrack&&Date.now()-(window._agoraMicRetryAt||0)>5000){
    window._agoraMicRetryAt=Date.now();agoraPublishSync();}
   for(const seat of room.seats){if(!seat.userId)continue;
    const el=document.querySelector(`[data-seat="${seat.n}"]`);if(!el)continue; /* v252 */
    let speaking=false;
    if(seat.userId===me.id)speaking=!!(seat.mic&&lv>.04);
    else if(seat.mic){const m=(room.members||[]).find(x=>x.userId===seat.userId);
     const uid=m?parseInt(m.displayId,10):0;
     const vi=uid?agoraLevels.get(uid):null;
     const rt=uid?agoraRemote.get(uid):null;
     speaking=!!((vi&&Date.now()-vi.at<1200&&vi.level>6)||(rt&&rt.getVolumeLevel()>.04));}
    if(el._spk!==speaking){el._spk=speaking;el.classList.toggle('speaking-live',speaking);}} /* v252 lag: class sirf badle to */
   updateVoiceStatus();return;}
  if(micStream&&myMicOn()){if(!window._localAnalyser)window._localAnalyser=rtcAnalyser(micStream);
   const lv=analyserLevel(window._localAnalyser);
   if(track){const _w=Math.max(8,Math.round(lv*100));if(Math.abs(_w-(track._w||0))>3){track._w=_w;track.style.width=_w+'%';}}
   const mine=room.seats.find(s=>s.userId===me.id);
   const el=mine&&document.querySelector(`[data-seat="${mine.n}"]`);if(el)el.classList.toggle('speaking-live',lv>.14);}
  else if(track)track.style.width='8%';
  if(myMicOn()&&micStream&&relayNeeded()){if(relayNode&&relayStream!==micStream)stopRelayCapture();startRelayCapture();}
  else if(!myMicOn())stopRelayCapture();
  if(myMicOn()&&!micStream&&Date.now()-(window._micRetryAt||0)>5000){window._micRetryAt=Date.now();syncRtc();}
  const _mt=micStream&&micStream.getAudioTracks()[0];
  if(myMicOn()&&_mt&&(_mt.readyState!=='live'||(_mt.muted&&Date.now()-(window._micMutedAt||Date.now())>2500)))refreshMic();
  updateVoiceStatus();
  for(const[pid,e]of rtcPeers){
   const _cs=e.pc&&e.pc.connectionState;
   if(e.pc&&(_cs==='failed'||_cs==='closed'||(_cs==='disconnected'&&Date.now()-(e.discAt||Date.now())>8000)
      ||(_cs!=='connected'&&Date.now()-(e.createdAt||0)>20000))){
    window._rtcAttempt=window._rtcAttempt||{};window._rtcAttempt[pid]=(window._rtcAttempt[pid]||0)+1;
    rtcClosePeer(pid,false);syncRtc();continue;}
   if(e.pc&&_cs!=='connected')rtcNudge(pid,e);
   const _rl=analyserLevel(e.analyser);
   if(_rl>.03&&e.audio&&!e.audio.paused){e.audibleAt=Date.now();e.suppressUntil=Date.now()+6000;} /* v127 sticky: WebRTC sunai de to relay duplicate kuch der band rakho, path flap nahi */
   /* WebRTC se asal awaz aa rahi hai ya nahi — inbound bytes se pata chalta hai.
      Sirf 'connected' dekh kar relay band karne se one-way voice hoti thi:
      connection juda hota tha magar ek taraf ka track khamosh rehta tha. */
   if(e.pc&&e.pc.connectionState==='connected'&&Date.now()-(e.statsAt||0)>2000){e.statsAt=Date.now();
    e.pc.getStats().then(st=>{st.forEach(r=>{if(r.type==='inbound-rtp'&&(r.kind==='audio'||r.mediaType==='audio')){
     if(r.bytesReceived>(e.inboundBytes||0)){e.inboundBytes=r.bytesReceived;e.inboundAt=Date.now();}}});
     /* Sender ko batao: tumhari WebRTC awaz mujhe asal mein aa rahi hai —
        tab sender relay double-send band kar sakta hai. Bina is confirm ke
        relay chalta rehta hai, one-way voice wala bug wapas nahi aayega. */
     if(e.audibleAt&&Date.now()-e.audibleAt<5000&&Date.now()-(e.heardSentAt||0)>2500){
      e.heardSentAt=Date.now();rtcSignal(pid,'heard',{ok:true});}}).catch(()=>{});
    if(e.audio&&e.audio.srcObject&&e.audio.paused)e.audio.play().catch(()=>{});}
   const _lt=micStream&&micStream.getAudioTracks()[0];
   if(myMicOn()&&_lt&&e.sender&&e.sender.track!==_lt&&Date.now()-(window._trackHealAt||0)>3000){window._trackHealAt=Date.now();syncRtc();}
   const seat=room.seats.find(s=>s.userId===pid);
   const el=seat&&document.querySelector(`[data-seat="${seat.n}"]`);if(!el)continue;
   el.classList.toggle('speaking-live',!!(seat.mic&&analyserLevel(e.analyser)>.14));}
 },900);} /* v402 lag: speaking-level 500ms->700ms, glow waisa hi */
async function rtcMakeOffer(pid,e,restart){if(!e.pc||e.makingOffer||e.pc.signalingState!=='stable')return;
 e.makingOffer=true;try{const offer=await e.pc.createOffer(restart?{iceRestart:true}:undefined);
  offer.sdp=tuneOpusSdp(offer.sdp);await e.pc.setLocalDescription(offer);
  e.lastOfferAt=Date.now();
  await rtcSignal(pid,'offer',{type:e.pc.localDescription.type,sdp:e.pc.localDescription.sdp,gen:e.gen});
 }catch(_){}finally{e.makingOffer=false;}}
/* Offer dobara bhejo jab tak voice connect na ho — pehla offer dusre phone
   ke sunne se pehle gaya ho to bhi voice jud jayegi, khamoshi nahi rahegi. */
async function rtcNudge(pid,e){if(!e.pc||e.pc.connectionState==='connected')return;
 const t=Date.now();if(t-(e.lastNudgeAt||0)<3500)return;e.lastNudgeAt=t;
 if(e.initiator){
  if(!e.pc.localDescription)return rtcMakeOffer(pid,e);
  if(e.pc.signalingState==='have-local-offer'&&t-(e.lastOfferAt||0)>3500){
   e.lastOfferAt=t;return rtcSignal(pid,'offer',{type:e.pc.localDescription.type,sdp:e.pc.localDescription.sdp,gen:e.gen});}
  if(e.pc.signalingState==='stable'&&(e.pc.connectionState==='failed'||e.pc.connectionState==='disconnected'))
   return rtcMakeOffer(pid,e,true);
 }else if(!e.pc.remoteDescription||e.pc.connectionState==='failed'||e.pc.connectionState==='disconnected'){
  return rtcSignal(pid,'hello',null);}}
function rtcPeer(pid){let e=rtcPeers.get(pid);if(e)return e.ready;
 /* Entry pehle map mein daalo — syncRtc aur offer ek saath aayein to do
    alag connections ban kar voice adhoori reh jati thi. */
 e={pc:null,audio:null,analyser:null,makingOffer:false,pendingIce:[],polite:me.id>pid,initiator:me.id<pid,restartTimer:null,lastOfferAt:0,lastNudgeAt:0,lastRemoteOfferSdp:null,lastAnswer:null,connectedToast:false,ready:null,createdAt:Date.now(),gen:Math.random().toString(36).slice(2,10),remoteGen:null,audibleAt:0,inboundAt:0,discAt:0};
 rtcPeers.set(pid,e);
 e.ready=(async()=>{
 const _att=(window._rtcAttempt&&window._rtcAttempt[pid])||0;
  const pc=new RTCPeerConnection({iceServers:await rtcIceServers(),bundlePolicy:'max-bundle',rtcpMuxPolicy:'require',iceCandidatePoolSize:4,...(_att%2===1?{iceTransportPolicy:'relay'}:{})});
 const audio=document.createElement('audio');audio.autoplay=true;audio.playsInline=true;audio.volume=1;audio.muted=roomSpeakerOff;
 rtcAudioBox().appendChild(audio);
 e.pc=pc;e.audio=audio;
 const tr=pc.addTransceiver('audio',{direction:'sendrecv'});e.sender=tr.sender;
 try{const p=e.sender.getParameters();p.encodings=p.encodings&&p.encodings.length?p.encodings:[{}];
  p.encodings[0].maxBitrate=32000;p.encodings[0].priority='high';p.encodings[0].networkPriority='high';await e.sender.setParameters(p);}catch(_){}
 const localTrack=micStream&&micStream.getAudioTracks()[0];
 if(localTrack){try{await e.sender.replaceTrack(localTrack);}catch(_){}}
 pc.ontrack=ev=>{const stream=ev.streams&&ev.streams[0]?ev.streams[0]:new MediaStream([ev.track]);
  audio.srcObject=stream;e.analyser=rtcAnalyser(stream);startRtcLevels();
  audio.play().catch(()=>{if(!window._rtcTapToast){window._rtcTapToast=true;toast('Voice sunne ke liye screen par ek baar tap karein 🔊');}});};
 pc.onicecandidate=ev=>{if(ev.candidate)rtcSignal(pid,'ice',ev.candidate.toJSON?ev.candidate.toJSON():ev.candidate);};
 pc.onnegotiationneeded=()=>{if(e.initiator)rtcMakeOffer(pid,e);};
 pc.onconnectionstatechange=()=>{const st=pc.connectionState;
  if(st==='failed'){rtcNudge(pid,e);}
  else if(st==='disconnected'){e.discAt=Date.now();clearTimeout(e.restartTimer);
   e.restartTimer=setTimeout(()=>rtcNudge(pid,e),3000);}
  else if(st==='connected'){e.discAt=0;clearTimeout(e.restartTimer);
   if(audio.srcObject)audio.play().catch(()=>{});
   if(!e.connectedToast){e.connectedToast=true;patchRoomDom();}}}; /* v212 voice-live screen toast nahi */
 return e;})();
 return e.ready;}
function rtcClosePeer(pid,sendBye){const e=rtcPeers.get(pid);if(!e)return;rtcPeers.delete(pid);
 clearTimeout(e.restartTimer);try{if(e.pc)e.pc.close();}catch(_){}
 try{if(e.audio){e.audio.pause();e.audio.srcObject=null;e.audio.remove();}}catch(_){}
 if(sendBye)rtcSignal(pid,'bye',null);}
async function syncRtc(){if(!room||!me)return;
 if(await syncLiveKit())return; /* v266 LiveKit primary — double voice nahi */
 if(await syncAgora())return; /* Agora backup — purani mesh/relay band */
 if(typeof RTCPeerConnection==='undefined')return;
 if(rtcSyncBusy){rtcSyncAgain=true;return;}rtcSyncBusy=true;
 try{const others=(room.members||[]).map(m=>m.userId).filter(x=>x&&x!==me.id);
  for(const pid of[...rtcPeers.keys()])if(!others.includes(pid))rtcClosePeer(pid,false);
  /* mic pehle se allowed ho to bina tap ke bhi voice ready rakho */
  if(myMicOn()&&!micStream){let granted=false;
   try{granted=(await navigator.permissions.query({name:'microphone'})).state==='granted';}catch(_){}
   if(granted){try{await ensureMic();}catch(_){}}}
  if(micStream)micStream.getAudioTracks().forEach(tr=>tr.enabled=songPlaying()?true:myMicOn());
  if(songPlaying())mixEnsureGraph();
  if(!myMicOn()&&!songPlaying()){stopRelayCapture();for(const e of rtcPeers.values()){try{if(e.sender&&e.sender.track)await e.sender.replaceTrack(null);}catch(_){}}} /* v228 WebRTC sender bhi khaali */
  for(const pid of others){const e=await rtcPeer(pid);
   const localTrack=(songPlaying()&&_mixDest)?_mixDest.stream.getAudioTracks()[0]:(micStream&&micStream.getAudioTracks()[0]);
   if(e.sender&&e.sender.track!==localTrack){try{await e.sender.replaceTrack(localTrack||null);}catch(_){}
    if(localTrack&&e.pc.signalingState==='stable'){if(e.initiator)rtcMakeOffer(pid,e);else rtcSignal(pid,'hello',null);}}
   if(e.initiator&&e.pc.signalingState==='stable'&&!e.pc.localDescription)rtcMakeOffer(pid,e);
   else rtcNudge(pid,e);}
  /* v127 mesh uplink: har peer alag upload stream hai — zyada log hon to
     per-peer bitrate ghatao warna apni hi awaz uplink congestion se atke */
  const _br=others.length>6?20000:others.length>3?24000:32000;
  for(const e of rtcPeers.values()){if(e.sender&&e._br!==_br){e._br=_br;
   try{const pp=e.sender.getParameters();if(pp.encodings&&pp.encodings[0]){pp.encodings[0].maxBitrate=_br;e.sender.setParameters(pp).catch(()=>{});}}catch(_){}}}
  startRtcLevels();
 }catch(_){}finally{rtcSyncBusy=false;if(rtcSyncAgain){rtcSyncAgain=false;syncRtc();}}}
async function handleRtc(d){if(lkVoiceActive||agoraActive)return;if(!room||!me||!d||d.to!==me.id||d.from===me.id)return;
 if(d.kind==='bye'){rtcClosePeer(d.from,false);return;}
 if(d.kind==='heard'){const pe=rtcPeers.get(d.from);if(pe)pe.heardAt=Date.now();return;}
 if(d.at&&Date.now()-d.at>20000&&(d.kind==='offer'||d.kind==='answer'||d.kind==='ice'))return;
 let _pe=rtcPeers.get(d.from);
 if(d.kind==='offer'&&d.data&&d.data.gen&&_pe&&_pe.remoteGen&&d.data.gen!==_pe.remoteGen){
  rtcClosePeer(d.from,false);_pe=null;}
 const e=await rtcPeer(d.from),pc=e.pc;
 if(d.kind==='offer'&&d.data&&d.data.gen)e.remoteGen=d.data.gen;
 try{if(d.kind==='hello'){e.lastNudgeAt=0;if(myMicOn()){if(!micStream)ensureMic().catch(()=>{});else if(!relayNode)startRelayCapture();}await rtcNudge(d.from,e);}
  else if(d.kind==='offer'&&d.data&&d.data.sdp&&d.data.sdp===e.lastRemoteOfferSdp&&pc.remoteDescription){
   /* wahi offer dobara aaya (replay/retry) — jawab dobara bhej do, connection mat todo */
   if(e.lastAnswer)await rtcSignal(d.from,'answer',e.lastAnswer);}
  else if(d.kind==='offer'){e.lastRemoteOfferSdp=d.data&&d.data.sdp;
   const collision=e.makingOffer||pc.signalingState!=='stable';
   if(collision&&!e.polite)return; /* impolite side ignores colliding offer */
   if(collision)await pc.setLocalDescription({type:'rollback'});
   await pc.setRemoteDescription(d.data);
   for(const c of e.pendingIce.splice(0)){try{await pc.addIceCandidate(c);}catch(_){}}
   const answer=await pc.createAnswer();answer.sdp=tuneOpusSdp(answer.sdp);
   await pc.setLocalDescription(answer);
   e.lastAnswer={type:pc.localDescription.type,sdp:pc.localDescription.sdp,gen:e.gen};
   await rtcSignal(d.from,'answer',e.lastAnswer);
  }else if(d.kind==='answer'){
   if(pc.signalingState!=='stable'){await pc.setRemoteDescription(d.data);
    for(const c of e.pendingIce.splice(0)){try{await pc.addIceCandidate(c);}catch(_){}}}}
  else if(d.kind==='ice'&&d.data){
   if(pc.remoteDescription){try{await pc.addIceCandidate(d.data);}catch(_){}}
   else e.pendingIce.push(d.data);}
 }catch(_){}}
function stopRtc(sendBye){stopLiveKitVoice();stopAgora();stopRelayCapture();const _vs=$('voice-status');if(_vs)_vs.hidden=true;
 for(const pid of[...rtcPeers.keys()])rtcClosePeer(pid,sendBye);
 if(micStream){micStream.getTracks().forEach(tr=>tr.stop());micStream=null;}
 window._localAnalyser=null;window._rtcTapToast=false;}
/* v110 voice watchdog: har 2s, hidden ho tab bhi (levels timer hidden par
   ruk jata tha). Khamosh SSE / suspended AudioContext / mara hua relay
   capture / atka peer — sab room chhode bina <10s mein revive. */
let _voiceWatchdog=null;
function startVoiceWatchdog(){if(_voiceWatchdog)return;
 _voiceWatchdog=setInterval(()=>{try{
  if(!room||!me)return;
  const t=Date.now();
  /* SSE khamosh >15s (ping har 10s aana chahiye) ya band = reconnect */
  if(!events||events.readyState===2||(window._eventsRoomId===room.id&&t-(window._lastEventAt||0)>15000)){
   if(t-(window._eventsReconnectAt||0)>5000){window._eventsReconnectAt=t;connectRoomEvents(room.id);}}
  /* AudioContext suspended/interrupted (call, screen, WebView) = resume */
  if(rtcCtx&&rtcCtx.state!=='running'&&!window._audioInterrupted)rtcCtx.resume().catch(()=>{});
  try{updateVoiceStatus();}catch(_){} /* v173 mic pill sahi waqt par aaye/jaye */
  if(lkVoiceActive){ /* v266 LiveKit health: gira to Agora backup, mute atka to unpublish */
   try{
    if(!lkVoiceRoom||lkVoiceRoom.state==='disconnected'){
     lkVoiceActive=false;lkVoicePub=null;lkVoicePubKind=null;lkVoiceRetryAt=Date.now()+3000;syncRtc();}
    else{if(songPlaying()&&lkVoicePubKind!=='mix')songBroadcastSync();
     else if(myMicOn()&&!lkVoicePub)lkVoicePublishSync();
     if(!songPlaying()&&!myMicOn()&&lkVoicePub)lkVoiceUnpublish();
     lkApplyRemoteVolume();}
   }catch(_){}return;}
  if(agoraActive){ /* v227 agora health: ek minute baad cut revive */
   if(Date.now()>=lkVoiceRetryAt&&!lkVoiceJoining)syncRtc(); /* v266 LiveKit wapas try — primary wahi hai */
   try{const cs=agoraClient&&agoraClient.connectionState;
    if(!agoraClient||cs==='DISCONNECTED'){agoraActive=false;agoraPublished=false;agoraRetryAt=0;syncRtc();}
    else{if(songPlaying()&&!_mixPublished)songBroadcastSync(); /* v248 gaana revive */
     else if(myMicOn()&&(!agoraTrack||!agoraPublished))agoraPublishSync();
     if(!songPlaying()&&!myMicOn()&&(agoraPublished||(agoraTrack&&agoraTrack.enabled)))agoraPublishSync(); /* v228 mute atka ho to watchdog unpublish kare */
     for(const user of agoraClient.remoteUsers||[])if(user.hasAudio&&!agoraRemote.has(user.uid))agoraSubscribe(user);
     for(const[uid,tr]of agoraRemote){try{const _live=agoraUidLive(uid);const _want=(_live&&!roomSpeakerOff)?100:0;
      if(tr._volWant!==_want){tr._volWant=_want;tr.setVolume(_want);if(_want)tr.play();else tr.stop();}}catch(_){}} /* v252 lag: har 2s play/volume nahi, sirf badle to */}}
   catch(_){}return;}
  if(Date.now()>=agoraRetryAt&&!agoraJoining)syncRtc(); /* certificate aate hi Agora on, warna purani voice */
  /* mic track mara/mute atka */
  const _mt=micStream&&micStream.getAudioTracks()[0];
  if(myMicOn()&&(!_mt||_mt.readyState!=='live')){if(t-(window._micRetryAt||0)>5000){window._micRetryAt=t;ensureMic(true).then(()=>{syncRtc();startRelayCapture();}).catch(()=>{});}}
  else if(myMicOn()&&_mt&&_mt.muted&&t-(window._micMutedAt||t)>2500&&!document.hidden)refreshMic(); /* hidden+muted = WhatsApp/call ne mic liya hoga, refresh se ladna nahi — wapas aane/onunmute par live */
  /* relay capture mara (ScriptProcessor band) = restart, phir bhi na chale to mic refresh */
  if(myMicOn()&&relayNeeded()){
   if(!relayNode)startRelayCapture();
   else if(t-relayLastProcessAt>3000&&t-relayStartedAt>3000){
    if(t-(window._relayRestartAt||0)>6000){window._relayRestartAt=t;stopRelayCapture();startRelayCapture();
     setTimeout(()=>{if(myMicOn()&&relayNode&&Date.now()-relayLastProcessAt>3000)refreshMic();},3500);}}}
  /* peers: failed/disconnected/ice-broken jaldi revive */
  for(const[pid,e]of rtcPeers){if(!e.pc)continue;
   const cs=e.pc.connectionState,ics=e.pc.iceConnectionState;
   if(cs==='failed'||ics==='failed'){window._rtcAttempt=window._rtcAttempt||{};window._rtcAttempt[pid]=(window._rtcAttempt[pid]||0)+1;rtcClosePeer(pid,false);syncRtc();continue;}
   if((cs==='disconnected'||ics==='disconnected')&&t-(e.discAt||t)>6000){
    window._rtcAttempt=window._rtcAttempt||{};window._rtcAttempt[pid]=(window._rtcAttempt[pid]||0)+1;rtcClosePeer(pid,false);syncRtc();continue;}
   if(cs!=='connected'&&t-(e.createdAt||0)>15000){rtcClosePeer(pid,false);syncRtc();continue;}
   if(e.audio&&e.audio.srcObject&&e.audio.paused&&!roomSpeakerOff)e.audio.play().catch(()=>{});
   /* seat mic on, peer connected, magar 12s se na WebRTC bytes na relay —
      sender taraf kuch atka hai; hello bhej kar usay jagao (relay asal
      bharosa hai, ye sirf signaling zinda rakhne ke liye) */
   const seat=room.seats.find(s=>s.userId===pid);
   if(seat&&seat.mic&&cs==='connected'&&t-(e.inboundAt||e.createdAt||t)>12000&&t-(e.helloAt||0)>12000){
    e.helloAt=t;rtcSignal(pid,'hello',null);}}
 }catch(_){}},3000);} /* v402 lag watchdog 2s->3s */
/* ===== Server-relay voice fallback (halki + clear, slow-net friendly) =====
   WebRTC direct na jude to voice server se (HTTPS POST + SSE) jati hai.
   Pehle 16kHz mu-law = 128kbps+base64 tha — slow net par atak-atak kar aati
   thi aur hamesha bhejne se load bhi zyada tha. Ab IMA-ADPCM 4-bit:
   16kHz par sirf 64kbps (clear wideband voice), net slow ho to khud
   8kHz/32kbps par utar jata hai. Khamoshi bheji hi nahi jati (VAD),
   backlog bane to purani awaz chhod kar live rehta hai, aur sunne wali
   taraf adaptive jitter buffer + soft filter/compressor hai taake awaz
   naram, saaf aur bina kate aaye. */
let relayNode=null,relaySrc=null,relayStream=null,relayPcm=[],relaySeq=0,relayLastProcessAt=0,relayStartedAt=0;
const relaySid=Math.random().toString(36).slice(2,10);
let relayRate=16000,relayRtt=0,relaySlowHits=0,relayFastHits=0,relaySpeechUntil=0,relayNoise=0.004,relayGain=1,relayHp=0,relayHpPrev=0;
const relayPlay={}; // fromId -> {next,jitter,seq,chain}
const ADPCM_STEP=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,308,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767];
const ADPCM_IDX=[-1,-1,-1,-1,2,4,6,8,-1,-1,-1,-1,2,4,6,8];
function adpcmEncode(samples){ /* har chunk fresh state — ek chunk kho jaye to agla saaf bajta hai */
 let pred=0,idx=0;const out=new Uint8Array(Math.ceil(samples.length/2));
 for(let i=0;i<samples.length;i++){const step=ADPCM_STEP[idx];
  let diff=Math.round(Math.max(-1,Math.min(1,samples[i]))*32767)-pred;
  let nib=0;if(diff<0){nib=8;diff=-diff;}
  let delta=step>>3;
  if(diff>=step){nib|=4;diff-=step;delta+=step;}
  if(diff>=step>>1){nib|=2;diff-=step>>1;delta+=step>>1;}
  if(diff>=step>>2){nib|=1;delta+=step>>2;}
  pred+=nib&8?-delta:delta;pred=Math.max(-32768,Math.min(32767,pred));
  idx=Math.max(0,Math.min(88,idx+ADPCM_IDX[nib]));
  if(i%2===0)out[i>>1]=nib;else out[i>>1]|=nib<<4;}
 return out;}
function adpcmDecode(bytes,count){let pred=0,idx=0;const out=new Float32Array(count);
 for(let i=0;i<count;i++){const nib=i%2===0?bytes[i>>1]&15:(bytes[i>>1]>>4)&15;
  const step=ADPCM_STEP[idx];let delta=step>>3;
  if(nib&4)delta+=step;if(nib&2)delta+=step>>1;if(nib&1)delta+=step>>2;
  pred+=nib&8?-delta:delta;pred=Math.max(-32768,Math.min(32767,pred));
  idx=Math.max(0,Math.min(88,idx+ADPCM_IDX[nib]));out[i]=pred/32768;}
 return out;}
function mulawDecode(u){u=~u&0xFF;const sign=u&0x80,exp=(u>>4)&7,man=u&0x0F;
 let sample=(((man<<3)+132)<<exp)-132;return (sign?-sample:sample)/32768;}
function relayNeeded(){if(lkVoiceActive||agoraActive)return false; /* v106: relay HAMESHA on jab koi sunne wala ho.
   v86 mein 'heard' milte hi relay band ho jata tha, magar heard sirf
   inbound bytes par banta tha — autoplay band / khamosh track par bhi
   bytes aate hain, awaz nahi. Natija: WebRTC khamosh + relay band =
   dusre bande ki voice bilkul gayab. Ab relay hamesha bhejta hai
   (khamoshi VAD se rukti hai), duplicate sirf tab rukta hai jab WebRTC
   awaz asal mein sunai de rahi ho (level proof). */
 if(!room||!me)return false;
 return (room.members||[]).some(m=>m.userId&&m.userId!==me.id);}
function relaySendPaused(){ /* v127: sab sunne walon ne confirm kiya ke WebRTC awaz
   asal mein sunai de rahi hai (level proof 'heard') to relay double-send band —
   uplink aadha khali, apni awaz congestion se nahi atke gi. Ek bhi listener
   bina confirm ke ho to relay chalta rehta hai (one-way wala bug nahi). */
 if(!room||!me)return false;
 const others=(room.members||[]).filter(m=>m.userId&&m.userId!==me.id);
 if(!others.length)return false;
 const t=Date.now();
 return others.every(m=>{const e=rtcPeers.get(m.userId);
  return e&&e.pc&&e.pc.connectionState==='connected'&&e.heardAt&&t-e.heardAt<6500;});}
function relaySetRate(nr){ /* rate badlo magar buffered awaz phenko mat — purana
   buffer purani rate par bhej kar switch karo (pehle relayPcm=[] se tukda gayab hota tha) */
 if(nr===relayRate)return;
 if(relayPcm.length>=relayRate*0.04&&Date.now()<relaySpeechUntil&&!relaySendPaused())
  sendRelayChunk(relayPcm.splice(0,relayPcm.length),relayRate);
 relayPcm=[];relayRate=nr;relaySlowHits=0;relayFastHits=0;}
function relayAdapt(rtt){ /* net + queue dekh kar rate ladder 16k->12k->8k.
   Queue lambi = uplink peeche hai, foran halka karo warna cap par awaz kat-ti hai */
 relayRtt=relayRtt?relayRtt*.7+rtt*.3:rtt;
 const q=relayPcm.length/relayRate;
 if(relayRtt>500||q>0.45){relaySlowHits++;relayFastHits=0;}
 else if(relayRtt<300&&q<0.3){relayFastHits++;relaySlowHits=0;}
 if(relaySlowHits>=2){relaySetRate(relayRate===16000?12000:8000);}
 else if(relayFastHits>=10){relaySetRate(relayRate===8000?12000:16000);}}
let relayInFlight=0;
function sendRelayChunk(samples,rate){
 const bytes=adpcmEncode(samples);
 relayInFlight++;const t0=Date.now();let settled=false;
 let bin='';for(let i=0;i<bytes.length;i+=1024)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+1024));
 const _send=post(`/api/rooms/${room.id}/voice`,{seq:++relaySeq,sid:relaySid,codec:'adpcm',rate,n:samples.length,data:btoa(bin)});
 const done=()=>{if(settled)return;settled=true;relayInFlight--;relayAdapt(Date.now()-t0);relayFlush();};
 Promise.race([_send,new Promise(r=>setTimeout(r,4000))]).then(done,done);}
function relayFlush(){
 if(!room||relaySendPaused())return;
 const chunk=Math.floor(relayRate*0.16); /* v127 160ms fixed chunk */
 if(relayPcm.length<chunk)return;
 if(Date.now()>relaySpeechUntil){relayPcm=relayPcm.slice(-Math.floor(relayRate*0.25));return;} /* khamoshi mat bhejo, sirf pre-roll rakho */
 /* v127 PIPELINE: pehle ek waqt mein sirf 1 POST jata tha — RTT 400-600ms ho
    to queue bhar jati, cap par beech ki awaz kat jati = atak-atak. Ab 3 POST
    ek saath (HTTP/2), receiver seq reorder karke sahi tartib mein bajata hai. */
 while(relayInFlight<3&&relayPcm.length>=chunk&&Date.now()<relaySpeechUntil)
  sendRelayChunk(relayPcm.splice(0,chunk),relayRate);}
function startRelayCapture(){if(lkVoiceActive||agoraActive)return;
 if(relayNode||!micStream)return;
 try{rtcCtx=rtcCtx||new (window.AudioContext||window.webkitAudioContext)();
  if(rtcCtx.state==='suspended')rtcCtx.resume().catch(()=>{});
  relayStream=micStream;
  relaySrc=rtcCtx.createMediaStreamSource(micStream);
  relayNode=rtcCtx.createScriptProcessor(2048,1,1); /* v127 chhota block — main thread par halka, capture gap kam */
  const inRate=rtcCtx.sampleRate;
  relayStartedAt=Date.now();relayLastProcessAt=Date.now();
  relayNode.onaudioprocess=ev=>{relayLastProcessAt=Date.now();
   if(!myMicOn()||!relayNeeded()){relayPcm=[];return;}
   if(relaySendPaused()){relayPcm=[];return;} /* WebRTC confirm hai — purana buffer resume par replay na ho */
   const ch=ev.inputBuffer.getChannelData(0),ratio=inRate/relayRate;
   const outLen=Math.floor(ch.length/ratio);
   let sumSq=0,peak=0;
   for(let i=0;i<outLen;i++){ /* averaging downsample — harsh aliasing nahi, awaz naram */
    const a=Math.floor(i*ratio),b=Math.max(a+1,Math.floor((i+1)*ratio));
    let v=0;for(let j=a;j<b&&j<ch.length;j++)v+=ch[j];v/=(b-a);
    /* halka high-pass: neeche ki garaj/rumble saaf */
    relayHp=0.992*(relayHp+v-relayHpPrev) /* v123 halka hp — bass/warmth bache, patli awaz nahi */;relayHpPrev=v;v=relayHp;
    v*=relayGain;v=Math.tanh(v*1.05)/1.05; /* soft limiter — phatti awaz nahi */
    relayPcm.push(v);sumSq+=v*v;const av=Math.abs(v);if(av>peak)peak=av;}
   const rms=Math.sqrt(sumSq/Math.max(1,outLen));
   if(rms<0.008)relayNoise=Math.min(0.006,relayNoise*.97+rms*.03);else relayNoise=Math.max(0.002,relayNoise*.995); /* noise floor sirf khamoshi mein seekho, cap ke saath — warna bolte hue floor awaz tak chadh kar VAD band kar deta tha */
   if(rms>Math.max(0.003,relayNoise*1.6)||peak>0.012)relaySpeechUntil=Date.now()+1800; /* v127 naram VAD + lamba hangover — jumle ke beech saans par gate band nahi */ /* bolna + hangover — halki awaz bhi pakdo */
   /* naram auto-gain: halki awaz uthao, tez awaz dabao — ahista ahista */
   if(peak>0.02){const want=Math.max(.65,Math.min(2.6,0.72/Math.max(peak,.05)));
    relayGain+=(want-relayGain)*0.06;}
   const cap=Math.floor(relayRate*0.9);
   if(relayPcm.length>cap)relayPcm.splice(0,relayPcm.length-Math.floor(relayRate*0.5)); /* backlog = purani awaz chhodo, live raho */
   relayFlush();};
  relaySrc.connect(relayNode);
  /* ScriptProcessor ko destination se jodna zaroori hai kuch WebView mein,
     magar apni awaz speaker par nahi aani chahiye — silent gain se jodo */
  const mute=rtcCtx.createGain();mute.gain.value=0;
  relayNode.connect(mute);mute.connect(rtcCtx.destination);
 }catch(_){relayNode=null;}}
function stopRelayCapture(){try{if(relayNode){relayNode.onaudioprocess=null;relayNode.disconnect();}}catch(_){}
 try{if(relaySrc)relaySrc.disconnect();}catch(_){}relayNode=null;relaySrc=null;relayStream=null;relayPcm=[];relaySpeechUntil=0;}
function relayChain(st){ /* soft playback: lowpass + compressor — saaf, naram awaz */
 if(st.chain)return st.chain;
 const lp=rtcCtx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=7500;lp.Q.value=.4;
 const hp=rtcCtx.createBiquadFilter();hp.type='highpass';hp.frequency.value=70;
 const comp=rtcCtx.createDynamicsCompressor();
 comp.threshold.value=-24;comp.knee.value=18;comp.ratio.value=4;comp.attack.value=.004;comp.release.value=.18;
 const warm=rtcCtx.createBiquadFilter();warm.type='peaking';warm.frequency.value=220;warm.Q.value=.8;warm.gain.value=3; /* v123 warmth — bhari pyari awaz */
 const g=rtcCtx.createGain();g.gain.value=roomSpeakerOff?0:1.15;st.gain=g;
 hp.connect(warm);warm.connect(lp);lp.connect(comp);comp.connect(g);g.connect(rtcCtx.destination);
 return st.chain=hp;}
function scheduleRelayVoice(d){
 if(roomSpeakerOff)return; /* speaker off — relay awaz schedule hi nahi, backlog burst bhi nahi */
 if(!room||!me||!d||d.from===me.id||!d.data)return;
 /* duplicate suppression queueRelayVoice mein hai (sticky + seq consume) */
 try{rtcCtx=rtcCtx||new (window.AudioContext||window.webkitAudioContext)();
  if(rtcCtx.state==='suspended')rtcCtx.resume().catch(()=>{});
  const bin=atob(d.data),rate=([8000,12000,16000].includes(d.rate)?d.rate:16000);
  let samples;
  if(d.codec==='adpcm'){const bytes=new Uint8Array(bin.length);
   for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
   samples=adpcmDecode(bytes,Math.min(d.n||bytes.length*2,bytes.length*2));}
  else{samples=new Float32Array(bin.length); /* purana mu-law client */
   for(let i=0;i<bin.length;i++)samples[i]=mulawDecode(bin.charCodeAt(i));}
  const n=samples.length;if(!n)return;
  const fade=Math.min(80,Math.floor(n/4)); /* kinare naram — click/tukda nahi sunega */
  for(let i=0;i<fade;i++){const f=i/fade;samples[i]*=f;samples[n-1-i]*=f;}
  const buf=rtcCtx.createBuffer(1,n,rate);buf.getChannelData(0).set(samples);
  const st=relayPlay[d.from]||(relayPlay[d.from]={next:0,jitter:.45,seq:0,chain:null,last:null,lastRate:0,sid:null,lastAt:0});
  if(d.sid&&st.sid&&d.sid!==st.sid){st.next=0;st._prevSeq=0;}
  if(d.sid)st.sid=d.sid;st.lastAt=Date.now();
  if(d.seq)st.seq=d.seq;
  if(rtcCtx.state==='suspended'){rtcCtx.resume().catch(()=>{});
   if(rtcCtx.state==='suspended'){st.next=0;return;}}
  const nowT=rtcCtx.currentTime;
  if(st.next>nowT+1.5)st.next=nowT+0.1; /* schedule atak gaya — reset karke live par wapas, chunk hamesha ke liye drop nahi */
  const gap=d.seq&&st._prevSeq&&d.seq>st._prevSeq+1;if(d.seq)st._prevSeq=d.seq;
  let t0;
  if(st.next<nowT+0.04){ /* underrun/net hichki — buffer thoda bada karo, phir smooth chalega */
   st.jitter=Math.min(1.0,st.jitter+.15);t0=nowT+st.jitter;}
  else{t0=st.next;st.jitter=Math.max(.4,st.jitter-.002);} /* smooth hai to bohat ahista delay kam */
  if(gap&&st.last&&st.lastRate===rate){ /* PLC: khoya chunk = pichla chunk halka fade-repeat, khamoshi/atak nahi */
   const rep=new Float32Array(st.last);for(let i=0;i<rep.length;i++)rep[i]*=.55*(1-i/rep.length*.6);
   const rb=rtcCtx.createBuffer(1,rep.length,rate);rb.getChannelData(0).set(rep);
   const rs=rtcCtx.createBufferSource();rs.buffer=rb;rs.connect(relayChain(st));
   const rt=Math.max(nowT+.02,t0-rb.duration);rs.start(rt);
   if(t0<rt+rb.duration)t0=rt+rb.duration;}
  const src=rtcCtx.createBufferSource();src.buffer=buf;src.connect(relayChain(st));
  src.start(t0);st.next=t0+buf.duration;st.last=samples.slice();st.lastRate=rate;
  window._relayHeardAt=Date.now();
 }catch(_){}}
function queueRelayVoice(d){if(lkVoiceActive||agoraActive)return; /* v127 pipeline reorder: parallel POST kabhi ulta
   pahunche to chunk phenko mat — 280ms tak tartib ka intezar, phir gap PLC se bharo */
 if(roomSpeakerOff||!room||!me||!d||d.from===me.id||!d.data)return;
 const st=relayPlay[d.from]||(relayPlay[d.from]={next:0,jitter:.45,seq:0,chain:null,last:null,lastRate:0,sid:null,lastAt:0,pending:{},expected:0,holdT:null});
 if(d.sid&&st.sid&&d.sid!==st.sid){st.pending={};st.expected=0;clearTimeout(st.holdT);st.holdT=null;}
 if(d.sid)st.sid=d.sid;
 const peer=rtcPeers.get(d.from);
 if(peer&&peer.suppressUntil&&Date.now()<peer.suppressUntil&&peer.audio&&!peer.audio.paused
    &&peer.pc&&peer.pc.connectionState==='connected'&&peer.inboundAt&&Date.now()-peer.inboundAt<3500){
  /* WebRTC awaz sunai de rahi + bytes aa rahe — relay duplicate roko, seq consume karo */
  if(d.seq){st.expected=d.seq+1;for(const k in st.pending)if(+k<=d.seq)delete st.pending[k];}
  return;}
 if(!d.seq){scheduleRelayVoice(d);return;}
 if(st.expected&&d.seq<st.expected)return; /* purana/late chunk */
 if(!st.expected||d.seq===st.expected){
  scheduleRelayVoice(d);st.expected=d.seq+1;
  while(st.pending[st.expected]){const nd=st.pending[st.expected];delete st.pending[st.expected];
   scheduleRelayVoice(nd);st.expected=nd.seq+1;}
  return;}
 st.pending[d.seq]=d;
 if(Object.keys(st.pending).length>6){ /* bohat peeche — sabse purana chalao, gap PLC */
  const ks=Object.keys(st.pending).map(Number).sort((a,b)=>a-b);
  st.expected=ks[0];const nd=st.pending[ks[0]];delete st.pending[ks[0]];
  scheduleRelayVoice(nd);st.expected=nd.seq+1;
  while(st.pending[st.expected]){const n2=st.pending[st.expected];delete st.pending[st.expected];
   scheduleRelayVoice(n2);st.expected=n2.seq+1;}
  return;}
 if(!st.holdT)st.holdT=setTimeout(()=>{st.holdT=null;
  const ks=Object.keys(st.pending).map(Number).sort((a,b)=>a-b);
  if(!ks.length)return;st.expected=ks[0];
  while(st.pending[st.expected]){const nd=st.pending[st.expected];delete st.pending[st.expected];
   scheduleRelayVoice(nd);st.expected=nd.seq+1;}
  if(Object.keys(st.pending).length&&!st.holdT)st.holdT=setTimeout(()=>{st.holdT=null;
   const k2=Object.keys(st.pending).map(Number).sort((a,b)=>a-b);
   if(k2.length){st.expected=k2[0];
    while(st.pending[st.expected]){const nd=st.pending[st.expected];delete st.pending[st.expected];
     scheduleRelayVoice(nd);st.expected=nd.seq+1;}}},280);
 },280);}
function voiceStatusEl(){let b=$('voice-status');if(!b){b=document.createElement('div');
 b.id='voice-status';b.className='voice-status';document.body.appendChild(b);
 b.onclick=()=>{if(room&&view==='room'&&myMicOn()&&!micStream&&!agoraTrack)
  (lkVoiceActive?lkVoicePublishSync():agoraActive?agoraPublishSync():ensureMic()).then(()=>{syncRtc();patchRoomDom();updateVoiceStatus();})
  .catch(()=>{toast('Mic Allow nahi hua — phone Settings > Apps > Talkiva > Permissions > Microphone ON karein');updateVoiceStatus();});};}return b;}
function updateVoiceStatus(){
 const b=voiceStatusEl();
 if(!room||view!=='room'||document.body.classList.contains('fx-open')){b.hidden=true;return;} /* v172 mic pill entry/gift ke upar kabhi nahi */
 /* Koni: mic live/connect wala green pill nahi dikhana — status andar secret rahe.
    Sirf mic permission ka asal masla ho tab tap wala pill aaye, warna simple Mic on/off hi dikhe. */
 if(!(myMicOn()&&!micStream&&!agoraTrack)){window._micNoStreamSince=0;b.hidden=true;return;}
 /* v173: Agora/mic connect hote waqt jhoota pill nahi — asal error ho
    to foran, warna 6s tak stream na aaye tab hi pill. */
 if(!window._micNoStreamSince)window._micNoStreamSince=Date.now();
 if(!(window._micError||agoraMicError||lkVoiceMicError)&&Date.now()-window._micNoStreamSince<6000){b.hidden=true;return;}
 b.hidden=false;
 const _t=(window._micError||agoraMicError||lkVoiceMicError)?'🎤 Mic band hai — yahan tap karein, Allow dabayein':'🎤 Mic permission ke liye yahan tap karein — Allow dabayein';
 const _c='voice-status warn tap';
 if(b.textContent!==_t)b.textContent=_t;if(b.className!==_c)b.className=_c;}

document.addEventListener('pointerdown',()=>{for(const e of rtcPeers.values())if(e.audio&&e.audio.srcObject)e.audio.play().catch(()=>{});try{for(const tr of agoraRemote.values())tr.play();}catch(_){}
 try{lkApplyRemoteVolume();}catch(_){} /* v266 LiveKit remote tap par play */
 try{rtcCtx=rtcCtx||new (window.AudioContext||window.webkitAudioContext)();
  if(rtcCtx.state==='suspended')rtcCtx.resume().catch(()=>{});}catch(_){}
 if(room&&view==='room'&&myMicOn()&&!micStream&&!agoraActive&&!window._micAsking){window._micAsking=true;
  ensureMic().then(()=>syncRtc()).catch(()=>{}).finally(()=>{window._micAsking=false;});}},{passive:true});
/* v109: room speaker off — sirf APNE phone par poore room ki awaz band
   (WebRTC + relay + gaana/YouTube), emergency ke liye. Apna mic bilkul
   waisa hi chalta hai, dusron ko meri awaz jaati rehti hai. */
function speakerBtnPaint(){document.querySelectorAll('.tb-speaker').forEach(b=>{
 b.classList.toggle('off',roomSpeakerOff);b.classList.toggle('on',!roomSpeakerOff);
 b.setAttribute('aria-pressed',roomSpeakerOff?'true':'false');
 b.setAttribute('aria-label',roomSpeakerOff?'Speaker on karein':'Speaker off — room ki awaz band');
 b.title='Speaker '+(roomSpeakerOff?'off — tap to on':'on — tap to off');});}
function applyRoomSpeaker(){
 try{lkApplyRemoteVolume();}catch(_){} /* v266 speaker OFF LiveKit par bhi */
 for(const tr of agoraRemote.values()){try{tr.setVolume(roomSpeakerOff?0:100);if(!roomSpeakerOff)tr.play();}catch(_){}}
 for(const e of rtcPeers.values())if(e.audio){e.audio.muted=roomSpeakerOff;
  if(!roomSpeakerOff&&e.audio.srcObject&&e.audio.paused)e.audio.play().catch(()=>{});}
 for(const k in relayPlay){const st=relayPlay[k];if(st&&st.gain)try{st.gain.gain.value=roomSpeakerOff?0:1.15;}catch(_){}}
 if(songAudio){if(_mixLocalGain)_mixLocalGain.gain.value=roomSpeakerOff?0:1;else songAudio.muted=roomSpeakerOff;}
 try{if(roomSpeakerOff)ytCmd('mute');
  else if(typeof ytApplyVolume==='function'){ytApplyVolume();setTimeout(ytApplyVolume,180);}
  else{const _v=window._ytVol==null?100:window._ytVol;if(_v>0)ytCmd('unMute');ytCmd('setVolume',[_v]);}}catch(_){}
 speakerBtnPaint();}
window.toggleRoomSpeaker=()=>{roomSpeakerOff=!roomSpeakerOff;
 try{sessionStorage.setItem('sk_room_speaker_off',roomSpeakerOff?'1':'0');}catch(_){}
 applyRoomSpeaker();
 toast(roomSpeakerOff?'🔇 Speaker OFF — room ki koi awaz nahi aayegi, aapka mic chalta rahega':'🔊 Speaker ON — room ki awaz aa rahi hai');};
window.toggleMic=async()=>{const mine=room.seats.find(s=>s.userId===me.id);
 if(!mine)return toast('Take a mic seat first');
 const _iAmHost=me.role==='owner'||room.ownerId===me.id;
 if(mine.ownerMuted&&!mine.mic&&!_iAmHost)return toast('Owner ne mute kiya hai'); /* v248 gaana phir bhi pure room bajega */
 if(_iAmHost&&mine.ownerMuted)mine.ownerMuted=false; /* v226 Owner khud par atka double-mute saaf, toolbar tap = pakka unmute */
 if(mine.mic&&!micStream&&!agoraTrack){try{if(lkVoiceActive)await lkVoicePublishSync();else if(agoraActive)await agoraPublishSync();else await ensureMic();syncRtc();patchRoomDom();}
  catch(_){micPermToast();}return;}
 const on=!mine.mic;
 if(on&&!agoraActive){try{await ensureMic();}catch(_){return micPermToast();}}
 mine.mic=on;if(on)mine.ownerMuted=false;patchRoomDom();
 if(!on)applyLocalMute(); /* v228 pehle voice band, phir server */
 else if(micStream)micStream.getAudioTracks().forEach(tr=>tr.enabled=true);
 try{await seatPost(mine.n,{action:'mic'});patchRoomDom();syncRtc();} /* v212 mute/unmute screen par nahi — mic badge/button par dikhega */
 catch(e){if(on){mine.mic=false;applyLocalMute();}patchRoomDom();toast(e.message)}}; /* v228 server fail ho tab bhi mute band rahega */
window.leaveRoom=async()=>{if(songAudio&&!songAudio.paused)songAudio.pause();songWasPlaying=false;songSaveMeta(true); /* v180 gaana+playlist save, wapas aane par wahi milega */stopRtc(true);window._lastRoomId=null;window._keptRoomId=null;try{localStorage.removeItem('sk_kept_room');localStorage.removeItem('sk_my_seat');}catch(_){} /* v183: sirf Exit par hi left */if(room)await post(`/api/rooms/${room.id}/leave`).catch(()=>{});
 if(events)events.close();room=null;window._roomKept=false;window._seatMenu=null;window._seatInvite=false;view='home';render();toast('🚪 Room Exit — aapki ID room se nikal gayi');}; /* v283 Koni: sirf Room Exit par ID left */
window.seatTap=(n)=>{const s=room&&room.seats.find(x=>x.n===n);
 /* v133 Koni: khaali mic tap = chhota menu (Change Mic + Invite + Close);
    Change Mic = seated seat badle / audience baithe. Locked = toast. */
 window._seatMenu=n;window._seatInvite=false;refreshSeatMenu();}; /* v217 locked mic par tap = chhota menu, Locked status + wajah saaf dikhe */
window._pendingChats={};
/* ===== v220 ANIMATED EMOJI mic effect (Koni 2026-12-23) =====
   Google Noto Animated Emoji, CC BY 4.0 — credit Profile Options > Credits.
   Member doosre member ke mic par emoji bheje, animation usi mic ke upar
   badi chalti hai, ~2.8s baad fade ho kar gayab. Lottie player + JSON
   sirf pehli zaroorat par lazy-load, JSON cache. */
const ANIM_EMOJIS=[['joy','😂','Joy'],['rofl','🤣','Rofl'],['heart-face','🥰','Love'],['heart-eyes','😍','Heart Eyes'],
 ['kissing-heart','😘','Kiss'],['partying-face','🥳','Party'],['angry','😠','Angry'],['cry','😢','Cry'],
 ['loudly-crying','😭','Sob'],['beating-heart','💓','Heart'],['fire','🔥','Fire'],['clap','👏','Clap'],
 ['wave','👋','Wave'],['thumbs-up','👍','Like'],['dancer-woman','💃','Dance'],['heart-hands','🫶','Heart Hands']];
function animEmojiOf(s){if(!s||!String(s).startsWith('anim:'))return null;
 return ANIM_EMOJIS.find(x=>x[0]===String(s).slice(5))||null;}
let _lottieLibP=null;const _lottieJsonCache={};
function loadLottieLib(){if(window.lottie)return Promise.resolve(window.lottie);
 if(_lottieLibP)return _lottieLibP;
 _lottieLibP=new Promise((res,rej)=>{const s=document.createElement('script');
  s.src='https://sahil-khan-assets.pages.dev/assets/vendor/lottie_light.min.js?v=254';s.async=true;
  s.onload=()=>window.lottie?res(window.lottie):rej(new Error('lottie missing'));
  s.onerror=()=>rej(new Error('lottie load fail'));document.head.appendChild(s);})
  .catch(e=>{_lottieLibP=null;throw e;});
 return _lottieLibP;}
function showAnimEmoji(seat,m,ae){
 seat.querySelectorAll('.seat-mic-emoji').forEach(x=>x.remove());
 const b=document.createElement('div');b.className='seat-mic-emoji seat-anim-emoji';
 b.innerHTML=`<span class="sme-glow"></span><span class="sme-lottie" aria-hidden="true"><span class="sme-emoji">${ae[1]}</span></span><span class="sme-from">${esc(m.name||'')}</span>`;
 seat.appendChild(b);
 const host=b.querySelector('.sme-lottie');let anim=null;
 const reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!reduced){
  const url='https://sahil-khan-assets.pages.dev/assets/emoji/'+ae[0]+'.json?v=254';
  if(!_lottieJsonCache[url])_lottieJsonCache[url]=fetch(url).then(r=>{if(!r.ok)throw new Error('emoji json');return r.json();})
   .catch(e=>{delete _lottieJsonCache[url];throw e;});
  Promise.all([loadLottieLib(),_lottieJsonCache[url]]).then(([lottie,data])=>{
   if(!b.isConnected)return;
   host.innerHTML='';
   anim=lottie.loadAnimation({container:host,renderer:'svg',loop:true,autoplay:true,animationData:data});
  }).catch(()=>{/* glyph fallback waisa hi dikhta rahega */});}
 setTimeout(()=>{b.classList.add('out');
  setTimeout(()=>{try{if(anim)anim.destroy();}catch(_){}b.remove();},450);},2800);}
/* v80: mic seat par BIG shining emoji — pop, float, sparkles, sender pill.
   Poora room SSE chat event se dekhta hai; purani history par nahi chalta. */
function showSeatEmoji(m){const seat=document.querySelector(`[data-seat="${m.seat}"]`);if(!seat)return;
 const _ae=animEmojiOf(m.sticker);if(_ae)return showAnimEmoji(seat,m,_ae);
 seat.querySelectorAll('.seat-mic-emoji').forEach(x=>x.remove());
 const _bg=bgSticker(m.sticker);const _isEmoji=/^\p{Extended_Pictographic}/u.test(m.sticker)&&!CAT_STICKERS.includes(m.sticker)&&!_bg;
 /* v244 Koni: Boy/Girl/Cat sticker bhi first animated emoji jaisa —
    target mic ke upar bada pretty effect, glow + sender pill, naam
    pill nahi, kuch seconds baad gayab. Apni seat (Me) bhi waisa hi. */
 const b=document.createElement('div');b.className='seat-mic-emoji'+(_isEmoji?'':' seat-anim-emoji seat-sticker-fx');
 b.innerHTML=`<span class="sme-glow"></span>`
  +(_isEmoji?`<span class="sme-emoji">${esc(m.sticker)}</span>`
   :`<span class="sme-cat ${_bg?'sme-bg':''} anim-live">${catStickerSvg(m.sticker,true)}</span>`)
  +`<span class="sme-from">${esc(m.name||'')}</span>`;
 seat.appendChild(b);setTimeout(()=>{b.classList.add('out');setTimeout(()=>b.remove(),450);},_isEmoji?4200:3600);}
/* v106 chat auto-scroll: naya message khud upar aaye — near-bottom ya apna
   message ho to smooth scroll, purani chat parh rahe ho to zabardasti
   nahi kheenchna, 'naya message' pill dikhao, tap par neeche. */
function chatNearBottom(el,px){return !el||el.scrollHeight-el.scrollTop-el.clientHeight<(px||140);}
/* v145 room auto-scroll (Koni: naya message neeche aata, chat khud scroll
   nahi hoti, haath se karna padta). Pehle sirf usi lamhe ki position dekhi
   jati thi: smooth scroll chalte hue room re-render purani scrollTop
   restore karke scroll cancel kar deta, aur node replace ho jaye to
   rAF wala scroll mare hue node par lagta. Ab stick-to-bottom state:
   neeche ho to naya/apna message hamesha bottom par le jata hai,
   upar history parh rahe ho to nahi kheenchta — New message pill. */
window._chatStick=true;window._chatAutoUntil=0;
function chatScrollBottom(el,smooth){if(!el)return;const id=el.id;
 const go=()=>{const t=el.isConnected?el:document.getElementById(id);if(!t)return;
  window._chatAutoUntil=Date.now()+450;
  try{t.scrollTo({top:t.scrollHeight,behavior:smooth?'smooth':'auto'});}
  catch(_){t.scrollTop=t.scrollHeight;}};
 go();requestAnimationFrame(go);setTimeout(go,smooth?420:90);
 setTimeout(()=>{const t=document.getElementById(id);
  if(t&&chatNearBottom(t,260))t.scrollTop=t.scrollHeight;},smooth?700:220);
 /* v198: keyboard khulne mein waqt lagta hai — layout settle honay ke
    baad bhi ek dafa bottom par le jao, warna aakhri message neeche
    keyboard ke peeche reh jata tha. */
 if(id==='chat')setTimeout(()=>{const t=document.getElementById(id);
  if(t&&window._chatStick){window._chatAutoUntil=Date.now()+450;t.scrollTop=t.scrollHeight;}},650);}
window.chatFocusScroll=()=>{window._chatStick=true;window._chatPillN=0;chatPillPaint();
 [60,280,550,900].forEach(ms=>setTimeout(()=>{
  if(document.activeElement&&document.activeElement.id==='chat-input')
   chatScrollBottom(document.getElementById('chat'),false);},ms));};
let _chatTypeLast=0;
window.chatTypingScroll=()=>{window._chatStick=true;const n=Date.now();
 if(n-_chatTypeLast<280)return;_chatTypeLast=n;
 requestAnimationFrame(()=>{const c=document.getElementById('chat');
  if(c){window._chatAutoUntil=Date.now()+450;c.scrollTop=c.scrollHeight;}});};
window._chatOnScroll=el=>{if(Date.now()<window._chatAutoUntil)return;
 window._chatStick=chatNearBottom(el,90);
 if(window._chatStick){window._chatPillN=0;chatPillPaint();}};
window._chatPillN=0;window._dmPillN=0;
function chatPillPaint(){const b=$('chat-new-pill');if(!b)return;
 b.hidden=!window._chatPillN;
 b.textContent='⬇ '+(window._chatPillN>1?window._chatPillN+' new messages':'New message');}
window.chatPillTap=()=>{window._chatPillN=0;window._chatStick=true;chatPillPaint();chatScrollBottom($('chat'),true);};
function dmPillPaint(){const b=$('dm-new-pill');if(!b)return;
 b.hidden=!window._dmPillN;
 b.textContent='⬇ '+(window._dmPillN>1?window._dmPillN+' new messages':'New message');}
window.dmPillTap=()=>{window._dmPillN=0;dmPillPaint();chatScrollBottom($('dm-messages'),true);};
function addChat(m){if(window._chatClearedAt&&m.at&&m.at<=window._chatClearedAt&&!m.pending)return; /* v402 clear ke baad purani race messages wapas nahi */ if(m.type!=='welcome'&&chatFilter==='My'&&me&&m.name!==me.name&&!m.pending)return;const c=$('chat');if(!c)return;
 if(m.at)window._lastChatAt=Math.max(window._lastChatAt||0,m.at);
 const key=m.cid||m.id;
 if(key){const ex=c.querySelector(`[data-cid="${key}"]`);if(ex){ex.classList.remove('chat-pending','chat-failed');const st=ex.querySelector('.chat-state');if(st)st.remove();
  if((me&&m.userId===me.id)||window._chatStick){window._chatStick=true;window._chatPillN=0;chatPillPaint();chatScrollBottom(c,false);}
  return;}}
 const d=document.createElement('div');d.className='chat-msg'+(m.type==='welcome'?' chat-welcome':'')+(m.pending?' chat-pending':'');if(key)d.dataset.cid=key;if(m.id)d.dataset.cid=m.id;
 const txt=String(m.text||'').replace(/^🐱\s*/,'');
 const _bub=m.equipped&&m.equipped['Chat Bubbles']&&cat&&cat.mall?cat.mall.find(x=>x.id===m.equipped['Chat Bubbles']):null;
 const _micE=m.micEmoji&&m.sticker;
 if(m.type==='welcome'){d.innerHTML=`<span class="chat-welcome-ic">👋</span>${avatarHtml({name:m.name,role:m.role,picture:m.picture,equipped:m.equipped,vip:m.vip,svip:m.svip},'avatar chat-av')}<span class="chat-welcome-txt"><b>Welcome ${esc((m.welcome&&m.welcome.guest)||m.name)}${m.welcome&&m.welcome.own?' to your room':' to '+esc((m.welcome&&m.welcome.host)||'')+"'s room"}!</b><small>Please respect the room and everyone here — no misbehave, no abuse. Stay together like a family ❤️</small>${tribeBadgeHtml(m,'tribe345-welcome')}</span>`;}
 else d.innerHTML=`${avatarHtml({name:m.name,role:m.role,picture:m.picture,equipped:m.equipped,vip:m.vip,svip:m.svip},'avatar chat-av')} <b>${m.role==='owner'?icon('crown','ic sm gold-ic')+' ':''}${esc(m.name)}</b> <span class="gold-id">${esc(m.displayId)}</span> ${m.roomRole==='super'?'<span class="badge room-role-badge super">⭐ Super</span>':m.roomRole==='admin'?'<span class="badge room-role-badge admin">🛡️ Admin</span>':''} ${lvBadge(m)}${cpBadge(m.cp)}: ${_micE?(()=>{const _ae=animEmojiOf(m.sticker);return _ae?`<span class="mic-emoji-chat">${_ae[1]} ${esc(_ae[2])} → <b>${esc(m.toName||'')}</b></span>`:`<span class="mic-emoji-chat"><span class="chat-cat">${catStickerSvg(m.sticker)}</span> ${esc(m.sticker)} → <b>${esc(m.toName||'')}</b></span>`;})():m.sticker?icon('paw','ic sm')+' '+(_bub?`<span class="chat-bubble-live" style="--bc:${_bub.color}" title="${esc(m.name)} • ${esc(_bub.name)}"><i class="chat-bubble-motif">${BUBBLE_ICON[_bub.name]||'✨'}</i>${esc(txt)}</span>`:(isEmojiOnly(txt)?`<span class="chat-emoji-big">${esc(txt)}</span>`:esc(txt))):(_bub?`<span class="chat-bubble-live" style="--bc:${_bub.color}" title="${esc(m.name)} • ${esc(_bub.name)}"><i class="chat-bubble-motif">${BUBBLE_ICON[_bub.name]||'✨'}</i>${esc(txt)}</span>`:(isEmojiOnly(txt)?`<span class="chat-emoji-big">${esc(txt)}</span>`:esc(txt)))}${m.type==='image'&&m.data?`<span class="chat-img-wrap"><img loading="lazy" decoding="async" class="chat-img" src="${m.data}" alt="Room photo"></span>`:''}${m.pending?' <span class="chat-state">…</span>':''}${m.id&&me&&m.userId!==me.id&&m.role!=='owner'&&String(m.displayId)!=='1111'?` <button class="chat-report" title="Report — doosri app / gaali / promo" onclick="reportRoomMsg('${m.id}')">🚩</button>`:''}`;
 if(m.sticker&&m.seat&&(!m.at||Date.now()-m.at<12000))showSeatEmoji(m);
 const _near=window._chatStick||chatNearBottom(c,240),_own=m.pending||(me&&m.userId===me.id);
 c.appendChild(d);while(c.children.length>40)c.firstChild.remove(); /* v252 lag: chat DOM 60->40 */
 if(window._chatBatching&&!_own)return; /* v405 batch flush ek hi scroll karega */
 const _img=d.querySelector('.chat-img');
 if(_img)_img.addEventListener('load',()=>{if(_own||window._chatStick||chatNearBottom(c,260))chatScrollBottom(c,false);});
 if(_own||_near){window._chatStick=true;window._chatPillN=0;chatPillPaint();chatScrollBottom(c,false);}
 else{window._chatPillN++;chatPillPaint();}}
async function deliverChat(cid,text){try{const d=await api(`/api/rooms/${room.id}/chat`,{method:'POST',retry:true,body:JSON.stringify({text,cid})});
  delete window._pendingChats[cid];addChat(d.message);
 }catch(e){const el=document.querySelector(`[data-cid="${cid}"]`);
  if(e.status===403){if(el)el.remove();delete window._pendingChats[cid];toast(e.message);return;}
  if(el){el.classList.remove('chat-pending');el.classList.add('chat-failed');
   const st=el.querySelector('.chat-state');if(st)st.textContent=' ⚠ tap to retry';
   el.onclick=()=>{el.classList.remove('chat-failed');el.classList.add('chat-pending');const s2=el.querySelector('.chat-state');if(s2)s2.textContent=' …';deliverChat(cid,text);};}
  toast('Message nahi gaya — message par tap karke dobara bhejein');}}
window.clearRoomChat=async()=>{if(!room)return; /* v402: c pehle pakda tha — sheet ke dauraan renderRoom chat badal deta tha, clear detached node par hota tha, asal chat reh jati thi. Ab har dafa live $('chat') + clearedAt guard taake purani messages race se wapas na aayein */
 const wipe=()=>{const c=$('chat');if(c)c.innerHTML='';window._chatClearedAt=Date.now();window._lastChatAt=window._chatClearedAt;};
 if(myRoomRank()>=1){const ok=await askSheet({title:'Chat clear karein?',hint:'Room ki saari chat sab ke liye clear ho jayegi.',noField:true,okText:'Clear Chat'});if(!ok)return;
  wipe();try{await postRetry(`/api/rooms/${room.id}/clearchat`,{});wipe();toast('Chat clear ho gayi 🧹');}catch(e){toast(e.message)}}
 else{wipe();toast('Chat clear ho gayi — sirf aapki screen 🧹');}};
window.sendChat=async()=>{if(!room)return;const inp=$('chat-input');const v=inp.value.trim();if(!v)return;closeEmojiPanel();inp.value='';inp.focus();
 const cid='c'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
 window._pendingChats[cid]=v;
 addChat({cid,cp:me.cp?{partnerId:me.cp.partner&&me.cp.partner.id,level:me.cp.level}:null,name:me.name,displayId:me.displayId,role:me.role,roomRole:myRoomRole(),picture:me.picture,equipped:me.equipped,vip:me.vip,svip:me.svip,level:me.level,text:v,pending:true,at:Date.now()});
 deliverChat(cid,v);};
window.reportRoomMsg=async(messageId)=>{if(!room)return;
 try{await post(`/api/rooms/${room.id}/report`,{messageId});
  const el=document.querySelector(`[data-cid="${messageId}"]`);if(el)el.remove();
  toast('🚩 Report Owner ko gaya — message hold ho gaya');}catch(e){toast(e.message)}};
window.roomImagePicked=async input=>{const f=input.files&&input.files[0];input.value='';if(!f||!room)return;
 const caption=await askSheet({title:'Photo caption',hint:'Caption likhna hai to likhein — doosri app ka naam / link / number mana hai, warna 30 minute room ban.',label:'Caption (optional)',placeholder:'Caption…',okText:'Send Photo'});
 if(caption===null)return;
 try{toast('Photo bhej raha hoon…');const data=await compressImage(f);
  const d=await post(`/api/rooms/${room.id}/chat`,{type:'image',data,text:(caption||'').trim()});
  addChat(d.message);}catch(e){toast(e.message)}};
window.adminUnbanById=async()=>{const v=(($('unban-id')||{}).value||'').trim();if(!v)return toast('Member ID likhein');
 try{await post(`/api/rooms/${room.id}/unban`,{displayId:v});toast('Room ban hat gaya ✓');closeSheet();}catch(e){toast(e.message)}};
window.adminUnban=async(userId)=>{if(!room)return;
 try{await post(`/api/rooms/${room.id}/unban`,{userId});toast('Room ban hat gaya ✓');closeSheet();}
 catch(e){toast(e.message)}};
function ytIdFrom(v){const m=String(v||'').match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
 if(m)return m[1];const t=String(v||'').trim();return /^[A-Za-z0-9_-]{11}$/.test(t)?t:'';}
/* v164: asal wajah do thi — (1) sirf postMessage command bina listening
   handshake/origin/API-ready ke ja raha tha, player use ignore kar deta tha
   aur apni default (~80) volume par rehta tha; (2) slider pill sirf 118px
   thi aur morph re-render drag ke beech controls badal deta tha, drag 80 ke
   paas hi toot jata tha. Ab official IFrame API (YT.Player) + origin +
   onReady apply + getVolume verify/retry, bada slider, drag-guard. */
try{const _sv=localStorage.getItem('sk_yt_vol');
 if(!localStorage.getItem('sk_yt_vol_v194')&&(_sv==null||_sv===''||_sv==='0'||_sv==='80'))localStorage.setItem('sk_yt_vol','100');
 localStorage.setItem('sk_yt_vol_v164','1');localStorage.setItem('sk_yt_vol_v194','1');}catch(_){}
window._ytVol=(()=>{try{const _sv=localStorage.getItem('sk_yt_vol');const _n=_sv==null||_sv===''?100:+_sv;return Math.round(Math.min(100,Math.max(0,Number.isFinite(_n)?_n:100)));}catch(_){return 100;}})();
window._ytVolLast=window._ytVol>0?window._ytVol:100;
let _ytPlayer=null,_ytPlayerFrame=null,_ytPlayerReady=false,_ytApiLoading=false;
function ytBindPlayer(){const f=$('yt-frame');if(!f)return;
 if(_ytPlayerFrame===f&&_ytPlayer)return;
 if(!(window.YT&&YT.Player)){ytLoadApi();return;}
 try{_ytPlayerFrame=f;_ytPlayerReady=false;
  _ytPlayer=new YT.Player(f,{events:{onReady:()=>{_ytPlayerReady=true;ytApplyVolume();setTimeout(ytApplyVolume,600);},
   onStateChange:e=>{if(e.data===1)ytApplyVolume();ytCtlTick();}}});
 }catch(_){_ytPlayer=null;_ytPlayerFrame=null;}}
function ytLoadApi(){if(_ytApiLoading||(window.YT&&YT.Player)){ytBindPlayer();return;}_ytApiLoading=true;
 const prev=window.onYouTubeIframeAPIReady;
 window.onYouTubeIframeAPIReady=()=>{try{if(prev)prev();}catch(_){}ytBindPlayer();};
 const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.async=true;
 s.onerror=()=>{_ytApiLoading=false;};document.head.appendChild(s);}
window.ytFrameReady=()=>{ytBindPlayer();[400,1200,2500,5000].forEach(t=>setTimeout(()=>{ytBindPlayer();ytApplyVolume();},t));};
function ytCmd(func,args){args=args||[];
 if(_ytPlayer&&_ytPlayerReady&&typeof _ytPlayer[func]==='function'){try{_ytPlayer[func](...args);return;}catch(_){}}
 const f=$('yt-frame');if(f&&f.contentWindow){try{
  f.contentWindow.postMessage(JSON.stringify({event:'listening',id:'yt-frame',channel:'widget'}),'*');
  f.contentWindow.postMessage(JSON.stringify({event:'command',func,args}),'*');}catch(_){}}
 ytBindPlayer();}
let _ytVolTimer=null,_ytVolVerify=null;
function ytApplyVolume(){const v=window._ytVol==null?100:window._ytVol;
 if(v>0&&!roomSpeakerOff){ytCmd('unMute');ytCmd('setVolume',[v]);}
 else{ytCmd('setVolume',[0]);ytCmd('mute');}
 clearTimeout(_ytVolVerify);
 _ytVolVerify=setTimeout(()=>{try{
  if(_ytPlayer&&_ytPlayerReady&&v>0&&!roomSpeakerOff){
   const cur=_ytPlayer.getVolume?_ytPlayer.getVolume():null;
   const muted=_ytPlayer.isMuted?_ytPlayer.isMuted():false;
   if(muted||(cur!=null&&Math.abs(cur-v)>1)){_ytPlayer.unMute();_ytPlayer.setVolume(v);}
  }}catch(_){}},700);}

/* v258 Koni photo: YouTube upar title+Close, pause, 10s aage/peeche,
   seek bar time, volume setting panel (Only the volume can be adjusted). */
function ytFmtT(s){s=Math.max(0,Math.floor(+s||0));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;
 return (h?String(h).padStart(2,'0')+':':'')+String(m).padStart(2,'0')+':'+String(x).padStart(2,'0');}
function ytCtlTick(){try{if(!_ytPlayer||!_ytPlayerReady)return;
 const cur=_ytPlayer.getCurrentTime?_ytPlayer.getCurrentTime():0,dur=_ytPlayer.getDuration?_ytPlayer.getDuration():0;
 const c=$('yt-cur'),d=$('yt-dur'),sk=$('yt-seek'),pl=$('yt-ctl-play'),ti=$('yt-ctl-title');
 if(c)c.textContent=ytFmtT(cur);if(d)d.textContent=ytFmtT(dur);
 if(sk&&dur>0&&!window._ytSeekDrag)sk.value=Math.round(cur/dur*1000);
 const st=_ytPlayer.getPlayerState?_ytPlayer.getPlayerState():-1;
 if(pl)pl.textContent=st===1?'❚❚':'▶';
 if(ti&&(!room.yt||!room.yt.title)){const vd=_ytPlayer.getVideoData?_ytPlayer.getVideoData():null;
  if(vd&&vd.title)ti.textContent=vd.title;}
 }catch(_){}}
setInterval(()=>{if(!document.hidden&&$('yt-seek'))ytCtlTick();},1000); /* v402 lag */
window.ytPlayToggle=()=>{try{const st=_ytPlayer&&_ytPlayerReady&&_ytPlayer.getPlayerState?_ytPlayer.getPlayerState():-1;
 if(st===1)ytCmd('pauseVideo');else ytCmd('playVideo');setTimeout(ytCtlTick,250);}catch(_){}};
window.ytSeekBy=sec=>{try{if(_ytPlayer&&_ytPlayerReady&&_ytPlayer.getCurrentTime){
 const dur=_ytPlayer.getDuration?_ytPlayer.getDuration():0;
 _ytPlayer.seekTo(Math.min(dur||1e9,Math.max(0,_ytPlayer.getCurrentTime()+sec)),true);setTimeout(ytCtlTick,250);}}catch(_){}};
window.ytSeekInput=v=>{try{const dur=_ytPlayer&&_ytPlayerReady&&_ytPlayer.getDuration?_ytPlayer.getDuration():0;
 const c=$('yt-cur');if(c&&dur)c.textContent=ytFmtT(dur*v/1000);}catch(_){}};
window.ytSeekCommit=v=>{window._ytSeekDrag=0;try{const dur=_ytPlayer&&_ytPlayerReady&&_ytPlayer.getDuration?_ytPlayer.getDuration():0;
 if(dur&&_ytPlayer.seekTo)_ytPlayer.seekTo(dur*v/1000,true);setTimeout(ytCtlTick,300);}catch(_){}};
window.ytVolPanel=open=>{const p=$('yt-vol-panel');if(!p)return;p.hidden=!open;
 if(open){const s=$('yt-vol2');if(s)s.value=window._ytVol;}};
window.ytCloseVideo=()=>{if(myRoomRank()>=2)ytStop();else toast('Video sirf Owner ya Super Admin band kar sakta hai');};
window.ytVolume=(v,quiet)=>{v=Math.round(Math.min(100,Math.max(0,+v||0)));window._ytVol=v;
 if(v>0)window._ytVolLast=v;
 try{localStorage.setItem('sk_yt_vol',v);}catch(_){}
 const sl=$('yt-vol');if(sl&&+sl.value!==v)sl.value=v;const s2=$('yt-vol2');if(s2&&+s2.value!==v)s2.value=v;const n=$('yt-vol-num');if(n)n.textContent=v+'%';
 ytApplyVolume();
 clearTimeout(_ytVolTimer);_ytVolTimer=setTimeout(ytApplyVolume,180);};
window.ytMuteToggle=()=>{ytVolume(window._ytVol>0?0:(window._ytVolLast||100));toast(window._ytVol>0?'Volume '+window._ytVol+'%':'Muted');};
window.ytSearch=async()=>{if(myRoomRank()<2)return toast('YouTube sirf Owner ya Super Admin change kar sakta hai');const q=(($('yt-input')||{}).value||'').trim();window._ytQ=q;
 const box=$('yt-results');if(!q)return toast('Write a song name first');
 const _linkId=ytIdFrom(q);if(_linkId){try{room=(await post(`/api/rooms/${room.id}/youtube`,{videoId:_linkId,playing:true})).room;window._ytResults='';renderRoom(true);}catch(e){toast(e.message)}return;}
 if(box)box.innerHTML='<p class="hint">Searching YouTube…</p>';
 try{const d=await api('/api/youtube/search?q='+encodeURIComponent(q),{timeout:15000,attempts:1});
  const cards=(d.results||[]).map(r=>`<button class="yt-result" onclick="ytPick('${r.videoId}',this.title)" title="${esc(r.title)}"><img decoding="async" src="${esc(r.thumb)}" alt="" loading="lazy"><span>${esc(r.title)}</span></button>`).join('');
  window._ytResults=cards?`<div class="yt-results-head"><span>🎵 Tap a song to play</span><button class="yt-results-close" onclick="ytClearResults()" aria-label="Close results">✕</button></div><div class="yt-results-strip">${cards}</div>`:'<p class="hint yt-no-results">No results — paste a YouTube link and press Search.</p>';
 }catch(e){window._ytResults='<p class="hint">Search failed — paste a YouTube link and press Search.</p>';}
 const b2=$('yt-results');if(b2)b2.innerHTML=window._ytResults;};
window.ytClearResults=()=>{window._ytResults='';const b=$('yt-results');if(b)b.innerHTML='';};
window.ytPick=async(vid,title)=>{if(myRoomRank()<2)return toast('YouTube sirf Owner ya Super Admin change kar sakta hai');try{room=(await post(`/api/rooms/${room.id}/youtube`,{videoId:vid,playing:true,title:title||''})).room;window._ytResults='';renderRoom(true);}catch(e){toast(e.message)}};
window.ytStop=async()=>{if(myRoomRank()<2)return toast('YouTube sirf Owner ya Super Admin change kar sakta hai');try{room=(await post(`/api/rooms/${room.id}/youtube`,{videoId:'',playing:false})).room;renderRoom(true);}catch(e){toast(e.message)}};
window.ytPlay=async(play)=>{if(myRoomRank()<2)return toast('YouTube sirf Owner ya Super Admin change kar sakta hai');const v=(($('yt-input')||{}).value||'').trim();window._ytQ=v;
 let vid=ytIdFrom(v)||(room.yt&&room.yt.videoId)||'';
 if(!vid&&v){/* typed a song name, not a link: search in-app and play first result */
  try{const d=await api('/api/youtube/search?q='+encodeURIComponent(v),{timeout:15000,attempts:1});
   if(d.results&&d.results[0])vid=d.results[0].videoId;}catch(_){}}
 if(!vid)return toast('Search a song or paste a YouTube link first');
 try{room=(await post(`/api/rooms/${room.id}/youtube`,{videoId:vid,playing:play})).room;renderRoom(true);}catch(e){toast(e.message)}};
function sheet(html,noClose){let s=$('sheet');if(!s){s=document.createElement('div');s.id='sheet';s.hidden=true;document.body.appendChild(s);}s.innerHTML=html+(noClose?'':`<button style="width:100%;margin-top:12px" onclick="closeSheet()">Close</button>`);s.hidden=false;syncBackBtn();}
window.closeSheet=()=>{if(_askResolve){const r=_askResolve;_askResolve=null;r(null);}const _sh=$('sheet');if(_sh)_sh.hidden=true;syncBackBtn();};
let giftTab='Recommend';try{const _gt=localStorage.getItem('sk_gift_tab');if(_gt==='SVIP'||_gt==='Relation')localStorage.removeItem('sk_gift_tab');}catch(_){}window.setGiftTab=c=>{giftTab=c;openGifts(true);};
window.pickGiftTo=id=>{giftTo=id;
 document.querySelectorAll('.gift-id-card').forEach(el=>el.classList.toggle('on',el.dataset.uid===id));
 const m=(room.members||[]).find(x=>x.userId===id),nm=$('gift-to-name');
 if(nm&&m)nm.textContent=displayUser(m).name;};
window.pickGiftQty=q=>{giftQty=q;document.querySelectorAll('.gift-qty-btn').forEach(el=>el.classList.toggle('on',+el.dataset.q===q));const g=(cat.gifts||[]).find(x=>x.id===giftSel);if(g)pickGift(g.id,g.price||0,g.name);};
function giftIdCardsHtml(){
 const seatOf=id=>room.seats.find(x=>x.userId===id);
 const rank=m=>m.userId===room.ownerId?0:(seatOf(m.userId)&&seatOf(m.userId).mic)?1:seatOf(m.userId)?2:m.online?3:4;
 const list=[...room.members].sort((a,b)=>rank(a)-rank(b));
 return list.map(m=>{const d=displayUser(m),seat=seatOf(m.userId),isMe=m.userId===me.id;
  const status=m.userId===room.ownerId?'👑 Host':seat?(seat.mic?'🎤 Mic '+seat.n+' • on':'🎤 Mic '+seat.n):(m.online?'● Online':'Audience');
  return `<button class="gift-id-card ${giftTo===m.userId?'on':''} ${isMe?'is-me':''}" data-uid="${m.userId}" ${isMe?'disabled':''} onclick="pickGiftTo('${m.userId}')" title="${esc(d.name)} — ID ${esc(m.displayId)}">
   <span class="gift-id-dp">${avatarHtml(m,'avatar gift-id-av')}${m.online?'<i class="gift-id-dot"></i>':''}</span>
   <span class="gift-id-name">${esc(d.name)}${isMe?' (You)':''}</span>
   <span class="gift-id-num">ID ${esc(m.displayId)} • Lv${d.level||0}</span>
   <span class="gift-id-status">${status}${d.vip?' • VIP'+d.vip:''}${d.svip?' • SVIP'+d.svip:''}${m.cp?' • 💞 CP Lv'+m.cp.level:''}</span>
   <span class="gift-id-check">✓</span></button>`;}).join('');}
let giftSel='';
window.pickGift=(gid,price,name)=>{giftSel=gid;
 document.querySelectorAll('.gift-sheet .item').forEach(el=>el.classList.toggle('on',el.dataset.gid===gid));
 const b=$('gift-send-btn');if(b){b.disabled=false;
  b.innerHTML='🎁 Send'+(giftQty>1?' ×'+giftQty:'')+(price?' • '+(price*giftQty).toLocaleString()+' coins':' • FREE');}
 const t=$('gift-sel-name');if(t)t.textContent=name||'';};
window.sendSelectedGift=()=>{_skUnlockAudio();if(!giftSel)return toast('Pehle ek gift select karein');sendGift(giftSel);};
window.openGifts=(keep,presetTo)=>{if(!room)return toast('Join a room first, then send gifts');const cats=['Recently Used','Recommend','💞 CP','Lucky','Event','Celebrity','Fun','Bag']; /* v169 CP/SVIP video gifts khatam — khaali tabs bhi khatam */
 if(!keep){giftQty=1;giftSel='';giftTo=presetTo||(room.ownerId!==me.id?room.ownerId:'');}
 if(giftTo&&!(room.members||[]).some(m=>m.userId===giftTo))giftTo=room.ownerId!==me.id?room.ownerId:'';
 const sel=(room.members||[]).find(m=>m.userId===giftTo);
 const list=(()=>{let l=giftTab==='💞 CP'?cat.gifts.filter(g=>g.cat==='CP').sort((a,b)=>((b.sound?1:0)-(a.sound?1:0))||((b.price||0)-(a.price||0))):cat.gifts.filter(g=>g.cat===giftTab);
  if(giftTab==='Recently Used'){const r=JSON.parse(localStorage.getItem('sk_recent_gifts')||'[]');l=r.map(id=>cat.gifts.find(g=>g.id===id)).filter(Boolean);}
  if(giftTab==='Bag')l=cat.gifts.filter(g=>(me.inventory||[]).includes(g.id)||((me.tribeGiftCredits||{})[g.id]>0));return dedupeGifts(l);})();
 const selGift=list.find(g=>g.id===giftSel);
 sheet(`<div class="gift-sheet${keep?'':' gift-sheet-in'}">
 <div class="gift-sheet-handle"></div>
 <div class="gift-sheet-head">
  <div class="giftbox" aria-hidden="true"><i class="gb-spark s1"></i><i class="gb-spark s2"></i><i class="gb-spark s3"></i><span class="gb-lid"></span><span class="gb-body"></span><span class="gb-ribbon"></span><span class="gb-bow"></span></div>
  <div class="gift-sheet-title"><b>🎁 Gifts</b><span>Gift jayega: <b id="gift-to-name">${sel?esc(displayUser(sel).name):'—'}</b>${sel?' <span class="gold-id">ID '+esc(sel.displayId)+'</span>':''}</span></div>
  <span class="gift-balance">${coinIc()} ${coins()}</span>
  <button class="gift-sheet-x" onclick="closeSheet()" aria-label="Close">✕</button>
 </div>
 <div class="gift-ids">${giftIdCardsHtml()}</div>
 <div class="chips gift-tabs">${cats.map(c=>`<button class="chipbtn ${giftTab===c?'on':''}" onclick="setGiftTab('${c}')">${c}</button>`).join('')}</div>
 <div class="gift-grid-wrap"><div class="grid gift-grid">${list.map(g=>`<button class="item ${giftSel===g.id?'on':''}" data-gid="${g.id}" onclick="pickGift('${g.id}',${g.price||0},'${esc(g.name).replace(/'/g,"\\'")}')">${art(g.name,g.cat,g.id)}<span class="item-name">${esc(g.name)}</span><span class="price">${((me.tribeGiftCredits||{})[g.id]>0)?'FREE ×'+me.tribeGiftCredits[g.id]+' Tribe':g.price?coinIc()+' '+g.price.toLocaleString():'FREE'}</span></button>`).join('')||'<p class="hint">Nothing here yet</p>'}</div>
 <button class="gift-celeb" onclick="makeCelebrity()">✨ Create my Celebrity gift (2000 coins)</button></div>
 <div class="gift-sheet-foot">
  <div class="gift-qty-row"><span>Qty</span>${[1,5,10,50,99].map(q=>`<button class="gift-qty-btn ${giftQty===q?'on':''}" data-q="${q}" onclick="pickGiftQty(${q})">×${q}</button>`).join('')}</div>
  <span class="gift-sel-name" id="gift-sel-name">${selGift?esc(selGift.name):''}</span>
  <button class="gift-send-btn" id="gift-send-btn" ${selGift?'':'disabled'} onclick="sendSelectedGift()">🎁 Send${selGift&&giftQty>1?' ×'+giftQty:''}${selGift?(selGift.price?' • '+(selGift.price*giftQty).toLocaleString()+' coins':' • FREE'):''}</button>
 </div>
 </div>`,true);};
window.makeCelebrity=async()=>{try{await post('/api/celebrity',{});cat=await api('/api/catalog');toast('Celebrity gift created!');if(room){giftTab='Celebrity';openGifts(true);}else sheet(`<h2>${icon('gift','ic gold-ic')} Celebrity Gift</h2><p class="hint">Your celebrity gift (2000 coins) is ready. Join a room, tap Gift, open the Celebrity tab to send it.</p><button class="gold" style="width:100%" onclick="closeSheet();go('home')">Go to Rooms</button>`);}catch(e){toast(e.message)}};
function levelUpToast(d){if(d&&d.levelUp&&d.levelUp.to>d.levelUp.from)
 setTimeout(()=>toast('🎉 Level Up! Lv'+d.levelUp.from+' → Lv'+d.levelUp.to+' — ye level hamesha aapka rahega 👑'),400);}
window.sendGift=async(gid)=>{_skUnlockAudio();try{const d=await post(`/api/rooms/${room.id}/gift`,{giftId:gid,qty:giftQty,toUserId:giftTo||undefined});
 me=d.user;const r=JSON.parse(localStorage.getItem('sk_recent_gifts')||'[]').filter(x=>x!==gid);r.unshift(gid);localStorage.setItem('sk_recent_gifts',JSON.stringify(r.slice(0,16)));closeSheet();renderRoom(true);toast('Gift sent!');levelUpToast(d);cpToast(d);if(d.user)me=d.user;}catch(e){toast(e.message)}};

/* ===== v78: Emoji panel — mic ke saath 😊 button, dher saare pyare emoji ===== */
const EMOJI_CATS=[
 ['❤️ Love','❤️ 💕 💖 💗 💓 💞 💘 💝 💟 ♥️ 🫶 😍 🥰 😘 😻 💋 🌹 🌷 💐 🌸'],
 ['😊 Happy','😀 😁 😂 🤣 😊 😄 😆 😉 😎 🤩 🥳 😋 😜 🤪 😇 🙂 🙃 😌 🤗 🫠'],
 ['🥺 Faces','🥺 😢 😭 😱 🤔 🤨 😴 🥱 🤯 🥴 😳 🫣 🤭 😏 😬 🙄 😤 😡 🥵 🥶'],
 ['👍 Hands','👍 👏 🙏 💪 👌 ✌️ 🤞 🫰 👈 👉 👆 👇 👋 🤝 ✋ 🤙 ☝️ 🫡 👊 🤲'],
 ['🎉 Party','🎉 🎊 ✨ ⭐ 🌟 💫 🔥 ⚡ 👑 💎 🏆 🥇 🎂 🎁 🎈 🪩 🍾 🥂 🎆 🎇'],
 ['🎤 Music','🎤 🎧 🎵 🎶 🎸 🎹 🥁 🎷 🎺 🎼 📻 🔊 💃 🕺 🎙️ 🎚️ 🪘 🎻 🪗 📯'],
 ['🐱 Cute','🐱 🐶 🐰 🐼 🦁 🐯 🦄 🐸 🐵 🦋 🐝 🐢 🐠 🦜 🐎 🦅 🕊️ 🐾 🐻 🦊'],
 ['🌸 Sweet','🌻 🌼 🌺 🍓 🍒 🍎 🍉 🍇 🍰 🍫 ☕ 🍵 🧁 🍩 🍭 🌙 ☀️ 🌈 ❄️ 🍀']];
function recentEmojis(){try{return JSON.parse(localStorage.getItem('sk_recent_emoji')||'[]');}catch(_){return[];}}
function emojiBtns(list,inputId){return list.map(e=>`<button type="button" class="emoji-cell" onclick="pickEmoji('${e}','${inputId}')" aria-label="Emoji ${e}">${e}</button>`).join('');}
function emojiPanelHtml(inputId){const rec=recentEmojis();
 return `<div class="emoji-panel-head"><b>😊 Emojis</b><small>Tap to add — phir Send dabayein</small><button type="button" class="emoji-panel-x" onclick="closeEmojiPanel();const r=document.getElementById('dm-emoji-row');if(r)r.hidden=true;" aria-label="Close emoji panel">✕</button></div>
 ${rec.length?`<div class="emoji-cat">🕐 Recent</div><div class="emoji-grid emoji-recent">${emojiBtns(rec,inputId)}</div>`:''}
 ${EMOJI_CATS.map(([label,list])=>`<div class="emoji-cat">${label}</div><div class="emoji-grid">${emojiBtns(list.split(' '),inputId)}</div>`).join('')}`;}
window._emojiPanelOpen=false;
function closeEmojiPanel(){const p=$('room-emoji-panel');if(p)p.remove();if(_stickerIO){_stickerIO.disconnect();_stickerIO=null;}window._emojiPanelOpen=false;
 const b=document.querySelector('.dock-emoji');if(b)b.classList.remove('on');}
window.closeEmojiPanel=closeEmojiPanel;
/* ===== v80 MIC EMOJI (Koni): typing emoji KHATAM. 😊 button wahi jagah,
   ab panel se emoji mic seat par BIG shining dikhta hai — khud ko ya
   seat par baithe doosre member ko, poora room live dekhta hai. ===== */
/* ===== v88/v89 CAT STICKERS (Koni screenshots): bekar unicode emoji KHATAM.
   Screenshot wale saare naam, original orange-white cat artwork (SVG,
   kisi app se copy nahi), panel mein bhi movement, seat par bhi. ===== */
const CAT_STICKERS=['Welcome','Half for you','Too hot','Panic','Break the phone','Hammer','Goodbye','Celebrate','No','Victory','Red Card','Come on','Laugh','Startle','Funny Face','Shy','Masked Man','Press light','Shaking','Cheering','Good night',"I don't know",'BiuBiu','Disco','Sing songs','Guitar','Bass','Fitness','Oud','Tambourine','Hug','Burger','Sway','Drink','Run','Ouch!','Be touched','Like','High-five','Cool','Got you','Clap','Angry','Dance','Shisha','RightKiss','LeftKiss','LaughCry','Trick','Speechless','Heart','Ignore','Dizzy'];
/* eyes: open happy wink closed wide dizzy angry love cool shy | mouth: smile open kiss tongue flat grin o | prop glyph, anim */
const CAT_CFG={
'Welcome':['happy','open','Welcome','wave'],'Half for you':['happy','smile','♥','bounce'],'Too hot':['wide','open','♨','shake'],
'Panic':['wide','o','!','shake'],'Break the phone':['angry','open','▭','shake'],'Hammer':['angry','grin','🔨','bounce'],
'Goodbye':['closed','smile','Bye~','wave'],'Celebrate':['happy','open','✦','bounce'],'No':['closed','flat','✕','shake'],
'Victory':['happy','open','WIN','bounce'],'Red Card':['angry','flat','▮','wave'],'Come on':['happy','open','GO!','bounce'],
'Laugh':['happy','open','HA','laugh'],'Startle':['wide','o','!!','shake'],'Funny Face':['wink','tongue','★','sway'],
'Shy':['shy','smile','…','sway'],'Masked Man':['cool','flat','●','sway'],'Press light':['happy','smile','●','bounce'],
'Shaking':['closed','smile','♪','shake'],'Cheering':['happy','open','✿','bounce'],'Good night':['closed','smile','☾','sleep'],
"I don't know":['closed','flat','?','sway'],'BiuBiu':['wink','kiss','♥','kiss'],'Disco':['happy','open','♪','dance'],
'Sing songs':['closed','open','🎤','sway'],'Guitar':['happy','open','♪','dance'],'Bass':['cool','grin','♪','dance'],
'Fitness':['happy','grin','♥','bounce'],'Oud':['closed','smile','♪','sway'],'Tambourine':['happy','open','♪','shake'],
'Hug':['love','smile','♥','sway'],'Burger':['happy','open','●','bounce'],'Sway':['cool','smile','♪','dance'],
'Drink':['closed','smile','▽','sway'],'Run':['happy','open','»','run'],'Ouch!':['wide','o','!','shake'],
'Be touched':['love','smile','♥','kiss'],'Like':['happy','grin','👍','bounce'],'High-five':['happy','open','✋','bounce'],
'Cool':['cool','grin','★','sway'],'Got you':['wink','grin','✦','bounce'],'Clap':['happy','open','✋','clap'],
'Angry':['angry','open','♨','shake'],'Dance':['happy','open','♪','dance'],'Shisha':['closed','smile','○','sway'],
'RightKiss':['closed','kiss','♥','kiss'],'LeftKiss':['closed','kiss','♥','kiss'],'LaughCry':['happy','open','💧','laugh'],
'Trick':['wink','tongue','★','spin'],'Speechless':['open','flat','…','sway'],'Heart':['love','kiss','♥','kiss'],
'Ignore':['closed','flat','—','sway'],'Dizzy':['dizzy','o','✦','spin']};
const BG_ACTS=[['Dance','dance'],['Laugh','laugh'],['Kiss','kiss'],['Clap','clap'],['Wave','wave'],['Sing','sing'],['Like','like'],['Heart','heart'],['Surprise','surprise'],['Angry','angry'],['Shy','shy'],['Celebrate','celebrate'],['Cool','cool'],['LaughCry','laughcry'],['Hug','hug'],['Sleep','sleep']];
const BG_ANIM={Dance:'dance',Laugh:'laugh',Kiss:'kiss',Clap:'clap',Wave:'wave',Sing:'sway',Like:'bounce',Heart:'kiss',Surprise:'shake',Angry:'shake',Shy:'sway',Celebrate:'bounce',Cool:'sway',LaughCry:'laugh',Hug:'sway',Sleep:'sleep'};
function bgSticker(name){const m=/^(Boy|Girl) (.+)$/.exec(name||'');if(!m)return null;const act=BG_ACTS.find(x=>x[0]===m[2]);if(!act)return null;
 return{kind:m[1].toLowerCase(),act:act[1],label:m[2],anim:BG_ANIM[m[2]]||'bounce',
  src:'https://sahil-khan-assets.pages.dev/assets/stickers/'+m[1].toLowerCase()+'-'+act[1]+'.webp?v=123' /* v123 boy bhi glossy webp (svg live par missing tha, broken dikhta tha) */};}
function stickerAnim(n){const bg=bgSticker(n);if(bg)return bg.anim;return (CAT_CFG[n]||[])[3]||'bounce';}
function stickerSlug(n){return String(n).toLowerCase().replace(/['!]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
/* v89 REAL glossy cat sticker images (original generated sheets, sliced
   transparent) — fake SVG cat KHATAM, Koni ne reject kar diya tha. */
/* v191 ANIMATED stickers — Koni: v179 bhi cartoon laga, static tasveer
   halki warp hoti thi, chehra/haath kaam nahi karte thay. Ab har ek
   sticker (Boy 16 + Girl 16 + Cat 53 = 85) acted performance hai:
   16-frame animated WebP, sir/baazu/hips/taangein alag, munh khulna,
   aankhein sikudna, squash-stretch, anticipation/hold/overshoot, aur
   action ke effects (aansoo, notes, dil, confetti, bhaap, Zzz).
   Generator sticker-src/gen_anim_stickers_v191.py. Seat par hamesha
   animated; panel mein sirf screen par dikhne wale tiles animate
   hote hain (IntersectionObserver) taake lag/data na badhe. */
function catStickerSvg(name,anim,panel){
 const slug=stickerSlug(name);
 const animSrc='https://sahil-khan-assets.pages.dev/assets/stickers/'+slug+'-anim.webp?v=254';
 const stillSrc='https://sahil-khan-assets.pages.dev/assets/stickers/'+slug+'.webp?v=89';
 if(panel)return `<img class="cat-img sticker-tile-img" src="${stillSrc}" data-anim="${animSrc}" data-still="${stillSrc}" onerror="this.onerror=null;this.src='${stillSrc}'" alt="${esc(name)} sticker" loading="lazy" decoding="async" draggable="false">`;
 if(anim)return `<img class="cat-img" src="${animSrc}" onerror="this.onerror=null;this.src='${stillSrc}'" alt="${esc(name)} sticker" loading="lazy" decoding="async" draggable="false">`;
 return `<img class="cat-img" src="${stillSrc}" alt="${esc(name)} sticker" loading="lazy" decoding="async" draggable="false">`;}
let _stickerIO=null;
function observeStickerTiles(panel){
 if(_stickerIO){_stickerIO.disconnect();_stickerIO=null;}
 if(!panel||!window.IntersectionObserver||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;
 _stickerIO=new IntersectionObserver(es=>{for(const e of es){
   const img=e.target;
   const want=e.isIntersecting?img.dataset.anim:img.dataset.still;
   if(want&&img.getAttribute('src')!==want)img.src=want;
 }},{root:panel,rootMargin:'40px 0px',threshold:0.2});
 panel.querySelectorAll('.sticker-tile-img').forEach(img=>_stickerIO.observe(img));}
window._micEmojiTarget=null;
function micEmojiTargets(){if(!room)return[];
 return room.seats.filter(x=>x.userId).map(x=>({seat:x.n,member:room.members.find(m=>m.userId===x.userId)})).filter(x=>x.member);}
window._stickerTab='emoji';
window.setStickerTab=t=>{window._stickerTab=t;const p=$('room-emoji-panel');if(p){p.innerHTML=micEmojiPanelHtml();observeStickerTiles(p);}};
function micEmojiPanelHtml(){const targets=micEmojiTargets();
 const mySeated=targets.some(t=>t.member.userId===me.id);
 if(!window._micEmojiTarget||(window._micEmojiTarget!==me.id&&!targets.some(t=>t.member.userId===window._micEmojiTarget)))
  window._micEmojiTarget=mySeated?me.id:(targets[0]?targets[0].member.userId:me.id);
 const chip=(id,label,av,seatN)=>`<button type="button" class="mic-emoji-target ${window._micEmojiTarget===id?'on':''}" onclick="pickMicEmojiTarget('${id}')">${av}<span>${esc(label)}${seatN?' • Mic '+seatN:''}</span></button>`;
 const tab=window._stickerTab||'emoji';
 const bgGrid=kind=>`<div class="cat-sticker-grid bg-grid">${BG_ACTS.map(([label],i)=>{const s=(kind==='boy'?'Boy ':'Girl ')+label;return `<button type="button" class="cat-sticker-tile bg-tile" style="animation-delay:${(i%8)*0.12}s" onclick="sendMicEmoji('${s}')" title="${s}" aria-label="Send ${s} sticker"><span class="cat-sticker-art">${catStickerSvg(s,false,true)}</span><span class="cat-sticker-name">${label}</span></button>`;}).join('')}</div>`;
 const catGrid=`<div class="cat-sticker-grid">${CAT_STICKERS.map((s,i)=>`<button type="button" class="cat-sticker-tile" style="animation-delay:${(i%10)*0.14}s" onclick="sendMicEmoji('${esc(s).replace(/'/g,"\\'")}')" title="${esc(s)}" aria-label="Send ${esc(s)} sticker"><span class="cat-sticker-art">${catStickerSvg(s,false,true)}</span><span class="cat-sticker-name">${esc(s)}</span></button>`).join('')}</div>`;
 const animGrid=`<div class="cat-sticker-grid anim-emoji-grid">${ANIM_EMOJIS.map(([id,glyph,label])=>`<button type="button" class="cat-sticker-tile anim-emoji-tile" onclick="sendMicEmoji('anim:${id}')" title="${label}" aria-label="Send ${label} animated emoji"><span class="anim-emoji-glyph">${glyph}</span><span class="cat-sticker-name">${label}</span></button>`).join('')}</div>`;
 return `<div class="sticker-tabs">
  <button type="button" class="sticker-tab ${tab==='emoji'?'on':''}" onclick="setStickerTab('emoji')">😊 Emoji</button>
  <button type="button" class="sticker-tab ${tab==='boy'?'on':''}" onclick="setStickerTab('boy')">👦 Boy</button>
  <button type="button" class="sticker-tab ${tab==='girl'?'on':''}" onclick="setStickerTab('girl')">👧 Girl</button>
  <button type="button" class="sticker-tab ${tab==='cat'?'on':''}" onclick="setStickerTab('cat')">🐱 Cat</button>
  <button type="button" class="emoji-panel-x" onclick="closeEmojiPanel()" aria-label="Close stickers">✕</button></div>
 <div class="mic-emoji-targets">${chip(me.id,'Me 🎤',avatarHtml(me,'avatar mic-emoji-av'),(targets.find(t=>t.member.userId===me.id)||{}).seat)}
  ${targets.filter(t=>t.member.userId!==me.id).map(t=>chip(t.member.userId,displayUser(t.member).name,avatarHtml(t.member,'avatar mic-emoji-av'),t.seat)).join('')}</div>
 ${!targets.length?'<p class="hint center">Pehle kisi ko mic seat par baithao — phir sticker uski seat par move karega 🎤</p>':''}
 ${!mySeated&&window._micEmojiTarget===me.id?'<p class="hint center">Aap mic seat par nahi hain — seat par baitho, ya upar se seat wala member chuno 🎤</p>':''}
 <div class="all-stickers">${tab==='emoji'?'😊 Animated Emoji':tab==='boy'?'👦 Boy Stickers':tab==='girl'?'👧 Girl Stickers':'🐱 Cat Stickers'} — tap karo, mic ke upar animation chalegi</div>
 ${tab==='emoji'?animGrid:tab==='cat'?catGrid:bgGrid(tab)}`;}
window.pickMicEmojiTarget=id=>{window._micEmojiTarget=id;
 const p=$('room-emoji-panel');if(p){p.innerHTML=micEmojiPanelHtml();observeStickerTiles(p);}}; /* v244 target badalne par bhi Boy/Girl/Cat panel animation chalti rahe */
window.toggleMicEmojiPanel=(ev,presetTarget)=>{if(ev)ev.stopPropagation();
 if(!room)return toast('Join a room first');
 if(window._emojiPanelOpen&&!presetTarget){closeEmojiPanel();return;}
 closeEmojiPanel();
 if(presetTarget)window._micEmojiTarget=presetTarget;
 const p=document.createElement('div');p.id='room-emoji-panel';p.className='emoji-panel room-emoji-panel mic-emoji-panel';
 p.innerHTML=micEmojiPanelHtml();p.addEventListener('click',e=>e.stopPropagation());
 document.body.appendChild(p);observeStickerTiles(p);window._emojiPanelOpen=true;window._emojiOpenedAt=Date.now();
 const b=document.querySelector('.dock-emoji');if(b)b.classList.add('on');};
window.sendMicEmoji=async(s)=>{if(!room)return;
 const to=window._micEmojiTarget||me.id;
 try{await post(`/api/rooms/${room.id}/sticker`,{sticker:s,toUserId:to,micEmoji:true});
  closeEmojiPanel();}
 catch(e){toast(e.message)}};
document.addEventListener('click',e=>{if(window._emojiPanelOpen&&Date.now()-(window._emojiOpenedAt||0)>350&&!e.target.closest('#room-emoji-panel,.dock-emoji,.tb-sticker'))closeEmojiPanel();});
window.pickEmoji=(e,inputId)=>{const i=$(inputId);if(!i)return;
 const a=i.selectionStart??i.value.length,b=i.selectionEnd??i.value.length;
 i.value=i.value.slice(0,a)+e+i.value.slice(b);
 try{const r=recentEmojis().filter(x=>x!==e);r.unshift(e);localStorage.setItem('sk_recent_emoji',JSON.stringify(r.slice(0,16)));}catch(_){}
 document.querySelectorAll('.emoji-recent').forEach(g=>{g.innerHTML=emojiBtns(recentEmojis(),inputId);});
 i.focus();try{i.setSelectionRange(a+e.length,a+e.length);}catch(_){}
 if(inputId==='dm-input')dmSendToggle();};
function isEmojiOnly(t){const x=String(t||'').trim();if(!x||x.length>24)return false;
 return /^[\p{Extended_Pictographic}\uFE0F\u200D\s]+$/u.test(x)&&[...x.replace(/[\uFE0F\u200D\s]/g,'')].length<=6;}

/* Emoji stickers — chhota premium panel (bade card nahi, lag nahi) */
window.openStickers=()=>{closeSheet();toggleMicEmojiPanel(null);};
window.sendSticker=async(s)=>{try{await post(`/api/rooms/${room.id}/sticker`,{sticker:s,toUserId:window._micEmojiTarget||me.id,micEmoji:true});closeSheet();closeEmojiPanel();}catch(e){toast(e.message)}};
let themeTab='Free';window.setThemeTab=c=>{themeTab=c;openThemes();};
window.openThemes=()=>{if(room&&myRoomRank()<2)return toast('Theme sirf Owner ya Super Admin badal sakta hai');sheet(`<h2>${icon('palette')} Room Themes</h2><p class="hint">25 naye HD backgrounds (15 Animal + 10 Princess/Photo) Free aur Pay mein sabse upar hain. Room background yahan se badalta hai. Mic seat theme alag hai — Room Options &gt; Mic Theme.</p>
 <div class="tabs">${['Free','Pay','Custom'].map(c=>`<button class="${themeTab===c?'on':''}" onclick="setThemeTab('${c}')">${c}</button>`).join('')}</div>
 ${themeTab==='Custom'?`<p class="hint">Apni DP / photo gallery se chunein, phir Purchase dabayein — photo poore room ke background par lagegi (2,800 coins / 3 days).${me.role==='owner'?' Owner ke liye free hai.':''}</p>
 <label class="gallery-btn">📷 Gallery se apni DP / Photo chunein<input type="file" accept="image/*" class="file-overlay" onchange="customThemePhoto(this)"></label>
 ${(window._customThemePhoto||localStorage.getItem('sk_custom_theme'))?`<img loading="lazy" decoding="async" class="custom-theme-preview" src="${window._customThemePhoto||localStorage.getItem('sk_custom_theme')}" alt="Your photo preview">`:''}
 ${me.customThemeUntil&&me.customThemeUntil>Date.now()?`<p class="hint">✅ Custom Photo active hai — ${new Date(me.customThemeUntil).toLocaleDateString()} tak dobara coins nahi lagenge.</p>`:''}
 <p class="hint">Balance: ${coinIc()} ${coins()} coins</p>
 <button class="gold" style="width:100%" onclick="setTheme('theme37')">${me.role==='owner'?'Apply My Photo — Free':(me.customThemeUntil&&me.customThemeUntil>Date.now()?'Apply My Photo — Active ✓':'Purchase & Apply — 2,800 coins / 3 days')}</button>`:''}
 <div class="grid">${cat.themes.filter(th=>th.tab===themeTab).map(th=>
 `<button class="item theme-item" onclick="setTheme('${th.id}')">${th.img?`<img class="theme-thumb" src="${assetUrl(th.img)}?v=254" loading="lazy" decoding="async">`:art(th.name,'theme')}
 <span class="item-name">${esc(th.name)}${th.currency==='coins'&&th.price?' GIF':''}</span>
 <span class="price">${th.price?th.price.toLocaleString()+' '+(th.currency==='diamond'?'diamonds':th.id==='theme37'?'coins / 3 days':'coins'):'FREE'}</span>
 ${th.premium?'<span class="premium-badge">PREMIUM</span>':''}${th.price&&th.currency==='coins'?'<span class="badge">Purchase</span>':''}</button>`).join('')}</div>`);};
window.customThemePhoto=input=>{const f=input.files&&input.files[0];if(!f)return;
 const r=new FileReader();r.onerror=()=>toast('Photo parhi nahi gayi — dobara chunein');
 r.onload=()=>{const img=new Image();img.onerror=()=>toast('Ye photo nahi khuli — dusri photo chunein');
  img.onload=()=>{try{const c=document.createElement('canvas');
   const sc=Math.min(1,1280/Math.max(img.width,img.height));
   c.width=Math.max(1,Math.round(img.width*sc));c.height=Math.max(1,Math.round(img.height*sc));
   c.getContext('2d').drawImage(img,0,0,c.width,c.height);
   let data='';for(const q of[.82,.72,.62,.52,.42]){data=c.toDataURL('image/jpeg',q);if(data.length<520000)break;}
   window._customThemePhoto=data;
   try{localStorage.setItem('sk_custom_theme',data);}catch(_){/* memory mein hai, purchase phir bhi hoga */}
   toast('Photo ready — ab Purchase & Apply dabayein');themeTab='Custom';openThemes();
  }catch(e){toast('Photo ready nahi hui — dusri photo chunein');}};
  img.src=r.result;};r.readAsDataURL(f);};
window.setTheme=async(id)=>{
 const photo=window._customThemePhoto||localStorage.getItem('sk_custom_theme')||'';
 if(id==='theme37'&&!photo&&!(me.customThemeUntil&&me.customThemeUntil>Date.now())){
  themeTab='Custom';openThemes();return toast('Pehle gallery se apni photo chunein — photo ke baghair coins nahi katega');}
 if(id==='theme37'&&me.role!=='owner'&&!(me.customThemeUntil&&me.customThemeUntil>Date.now())&&Number(me.coins)<2800)
  return toast('Coins kam hain — Custom Photo ke liye 2,800 coins chahiye, balance '+coins()+' hai. Wallet se recharge karein.');
 try{const d=await post(`/api/rooms/${room.id}/theme`,{themeId:id,photo:id==='theme37'?(photo||undefined):undefined});
  room=d.room;me=d.user;closeSheet();
  if(!patchThemeDom())renderRoom(true);patchRoomMeta();
  toast(id==='theme37'?'✅ Aapki photo room background par lag gayi':'Theme lag gaya — YouTube chal raha rahega 🎵');
 }catch(e){toast(e.message)}};
let mallTab='Frame',mallBag=false;
window.setMallTab=c=>{mallTab=c;openMall();};
window.openMall=(tab)=>{if(tab)mallTab=tab==='Entrance'?'Car':tab;const cats=['Frame','Car','Chat Bubbles','Profile Effects','Relationship','Mic Seat Effects']; /* v211 Entrance tab khatam — sirf 3 entry Car mein */
 const items=cat.mall.filter(x=>x.cat===mallTab&&(!mallBag||(me.inventory||[]).includes(x.id)))
  .sort((a,b)=>mallTab==='Frame'?(((b.svga?1:0)-(a.svga?1:0))||((b.price||0)-(a.price||0))):0); /* v236 VIP movement frames pehle */
 sheet(`<div class="mall-white"><div class="mall-head"><button class="mall-back" onclick="closeSheet()" aria-label="Back">‹</button><h2>Mall</h2><button class="mall-bag ${mallBag?'on':''}" onclick="mallBag=!mallBag;openMall()" aria-label="My Bag">▣</button></div>
 <div class="mall-tabs">${cats.map(c=>`<button class="mall-tab ${mallTab===c?'on':''}" onclick="setMallTab('${c}')">${c==='Entrance'?'Entry effects':c==='Profile Effects'?'Profile effect':c==='Chat Bubbles'?'Chat bubbles':c==='Mic Seat Effects'?'Mic seat effect':c}</button>`).join('')}</div>
 <p class="mall-balance">${coinIc()} ${coins()} coins ${mallBag?'• My Bag':''}</p>
 <div class="mall-grid">${items.map(x=>{const owned=(me.inventory||[]).includes(x.id),worn=(me.equipped||{})[x.cat]===x.id&&!(x.cat==='Frame'&&(me.equipped||{}).frameOff);
  return `<button class="mall-card ${worn?'worn':''}" onclick="mallDetail('${x.id}')">
   <span class="mall-art" style="--fc:${x.color||'#a855f7'}">${x.premium?`<em class="mall-badge premium-badge">👑 PREMIUM</em>`:x.vipReq?`<em class="mall-badge vipreq">VIP${x.vipReq}</em>`:x.levelReq?`<em class="mall-badge ${x.levelReq<=7?'star':'level'}">★ ${x.levelReq}</em>`:x.days?`<em class="mall-badge days">☀ ${x.days}</em>`:''}${art(x.name,x.cat,x.id,x.color)}</span>
   <span class="mall-name">${esc(x.name)}</span><span class="mall-price"><i>★</i> ${x.price}</span>
   <span class="mall-state">${worn?'Wearing ✓':owned?(x.cat==='Frame'?'Wear':'Equip'):'Buy & wear'}</span></button>`}).join('')||'<p class="mall-empty">Bag empty here</p>'}</div></div>`);};
window.mallDetail=id=>{const x=cat.mall.find(i=>i.id===id);if(!x)return;
 sheet(`<div class="mall-white mall-detail center"><h2>${esc(x.name)}</h2><div class="mall-detail-art">${x.cat==='Frame'?`<span class="frame-preview">${avatarHtml({...me,equipped:{...(me.equipped||{}),Frame:x.id,frameOff:false}},'avatar frame-preview-av')}</span>`:x.cat==='Profile Effects'?`<span class="profile-fx-preview" style="background-image:linear-gradient(rgba(10,5,30,.25),rgba(10,5,30,.55)),url(${x.img?assetUrl(x.img)+'?v=254':'https://sahil-khan-assets.pages.dev/assets/'+(MALL_IMG[x.id]||'gifts/palace')+'.webp'})">${avatarHtml(me,'avatar mini-av')}<b>${esc(displayUser(me).name)}</b><small>Profile effect — peeche lagega</small></span>`:art(x.name,x.cat,x.id,x.color)}</div>
 <p class="price big">${coinIc()} ${x.price}${x.days?' / '+x.days+' days':''}${x.vipReq?' • VIP'+x.vipReq:x.levelReq?' • ★'+x.levelReq:''}</p>
 <p class="hint">${x.cat==='Frame'?(x.premium?'👑 Premium frame — shining ke saath profile, mic seat aur chat par DP ke gird lagega. Ek dafa kharido, hamesha tumhara.':'This frame shines around your DP on profile, mic seat and chat.'):x.cat==='Car'||x.cat==='Entrance'?'Your own name + DP with this shining effect when you join a room.':x.cat==='Chat Bubbles'?'Room chat mein aapka message aapke apne naam wale shining bubble mein dikhega.':x.cat==='Profile Effects'?'Ye effect aapki profile ke peeche lagega — sab ko dikhega.':x.cat==='Mic Seat Effects'?'Ring blinks around your seat while you speak.':'Shows on both profiles.'}</p>
 ${x.cat==='Frame'?(()=>{const _worn=(me.equipped||{}).Frame===x.id&&!(me.equipped||{}).frameOff;const _any=!!frameInfo(displayUser(me));const _own=(me.inventory||[]).includes(x.id);
  return `<div class="frame-wear-row"><button class="frame-wear-btn" ${_worn?'disabled':''} onclick="buyMall('${x.id}')">${_worn?'Wearing ✓':_own?'🖼️ Wear Frame':'Buy & Wear'}</button><button class="frame-remove-btn2" ${_any?'':'disabled'} onclick="removeFrame('mall-detail','${x.id}')">✕ Remove</button></div>`;})()
 :`<button class="gold" style="width:100%" onclick="buyMall('${x.id}')">${(me.inventory||[]).includes(x.id)?((me.equipped||{})[x.cat]===x.id?'Equipped ✓':'Equip'):'Buy & wear'}</button>`}
 ${x.cat==='Car'||x.cat==='Entrance'?`<button style="width:100%;margin-top:8px" onclick="previewEntry('${x.id}')">▶ Preview entry</button>`:''}
 <button style="width:100%;margin-top:8px" onclick="openMall()">Back to Mall</button>`);};
window.previewEntry=id=>{const x=cat.mall.find(i=>i.id===id);if(!x)return;const u=displayUser(me);
 showFx(x.name,u.name+' entered the room ✨',0,{preview:true,itemId:x.id,color:x.color,entryName:u.name,entryPicture:me.picture||'',entryCustomDp:!!me.customDp,entryDisplayId:me.displayId,entryRole:me.role,entryVip:me.vip,entrySvip:me.svip,entryEquipped:me.equipped});};
window.buyMall=async(id)=>{try{const d=await post('/api/mall/buy',{itemId:id});me=d.user;toast(d.item.cat==='Frame'?d.item.name+' frame worn ✓':d.item.name+' equipped — shining on your DP, seat & chat!');if(d.item.cat==='Car'||d.item.cat==='Entrance')previewEntry(d.item.id);syncFrameEverywhere();if(d.item.cat==='Frame')mallDetail(id);else openMall();}
 catch(e){toast(e.message)}};
const VIP_ROWS=[['Aristocrat frame + entrance effect','#b45309'],['Blue aristocrat frame + name card','#2563eb'],['Bronze aristocrat frame + ranking priority','#92400e'],['Purple aristocrat frame + grand entrance','#9333ea'],['Royal blue frame + shining entrance','#1d4ed8'],['Emerald aristocrat frame + royal entrance','#16a34a'],['Royal gold frame + grand entry, top badge','#b91c1c']];
const SVIP_COLORS=['#38bdf8','#22c55e','#7dd3fc','#f59e0b','#a78bfa','#e2e8f0','#facc15','#38bdf8'];
const SVIP_CREST=['https://sahil-khan-assets.pages.dev/assets/gifts/cobra.webp','https://sahil-khan-assets.pages.dev/assets/gifts/falcon.webp','https://sahil-khan-assets.pages.dev/assets/gifts/silver-wolf.webp','https://sahil-khan-assets.pages.dev/assets/gifts/giant-elephant.webp','https://sahil-khan-assets.pages.dev/assets/gifts/brown-bear.webp','https://sahil-khan-assets.pages.dev/assets/gifts/white-tiger.webp','https://sahil-khan-assets.pages.dev/assets/svip7-lion-crest.webp','https://sahil-khan-assets.pages.dev/assets/svip8-ice-dragon-crest.webp'];
const PRIV_IMG={'SVIP Label':'https://sahil-khan-assets.pages.dev/assets/gifts/crown.webp','SVIP Medal':'https://sahil-khan-assets.pages.dev/assets/gifts/diamond.webp','SVIP Mall Props':'https://sahil-khan-assets.pages.dev/assets/gifts/palace.webp','Beast avatar frame':'https://sahil-khan-assets.pages.dev/assets/gifts/golden-lion.webp','Aristocrat avatar frame':'https://sahil-khan-assets.pages.dev/assets/gifts/golden-tiger.webp','Colorful user name':'https://sahil-khan-assets.pages.dev/assets/gifts/golden-rose.webp','Exclusive message frame':'https://sahil-khan-assets.pages.dev/assets/gifts/diamond-ring.webp','Entrance effect':'https://sahil-khan-assets.pages.dev/assets/entry/lion.webp','Mic ring glow':'https://sahil-khan-assets.pages.dev/assets/themes/blue-stage.webp','Ranking priority':'https://sahil-khan-assets.pages.dev/assets/wheel/football-trophy.webp','VIP name card':'https://sahil-khan-assets.pages.dev/assets/gifts/emerald-jewelry.webp','Customized inbox theme':'https://sahil-khan-assets.pages.dev/assets/themes/blue-butterfly.webp','Room decoration':'https://sahil-khan-assets.pages.dev/assets/themes/golden-palace.webp','Anti-kick shield':'https://sahil-khan-assets.pages.dev/assets/gifts/boxing.webp','Exclusive stickers':'https://sahil-khan-assets.pages.dev/assets/gifts/bunny.webp','Profile background':'https://sahil-khan-assets.pages.dev/assets/themes/couple-heart-sky.webp','Chat bubble frame':'https://sahil-khan-assets.pages.dev/assets/gifts/heart.webp','Entrance banner':'https://sahil-khan-assets.pages.dev/assets/gifts/rocket.webp','Seat priority':'https://sahil-khan-assets.pages.dev/assets/entry/king-throne.webp','Celebrity gifts':'https://sahil-khan-assets.pages.dev/assets/gifts/grand-wedding.webp','Celebrity gift access':'https://sahil-khan-assets.pages.dev/assets/gifts/grand-wedding.webp','All privileges':'https://sahil-khan-assets.pages.dev/assets/gifts/emperor-dragon.webp','VIP identity':'https://sahil-khan-assets.pages.dev/assets/gifts/crown.webp','Gift discount':'https://sahil-khan-assets.pages.dev/assets/gifts/gold-fountain.webp','Private room lock':'https://sahil-khan-assets.pages.dev/assets/gifts/palace.webp'};
const VIP_PRIV=['Customized inbox theme','VIP identity','Entrance effect','Aristocrat avatar frame','Colorful user name','Exclusive message frame','golds/day','VIP name card','Ranking priority','Mic ring glow','Room decoration','Gift discount','Anti-kick shield','Exclusive stickers','Profile background','Chat bubble frame','Entrance banner','Seat priority','Private room lock','Celebrity gift access','All privileges'];
const VIP_PRIV_N=[7,9,12,16,19,21,21],SVIP_PRIV_N=[9,10,12,13,14,17,18,20];
const vipPrice=lv=>(cat.vipPrices||[])[lv]||0,vipRenew=lv=>(cat.vipRenew||[])[lv]||0,vipDaily=lv=>(cat.vipDaily||[])[lv]||0;const fmtN=n=>Number(n||0).toLocaleString('en-US');
function tierRow(kind,i){const lv=i+1,isVip=kind==='vip',mine=isVip?me.vip:me.svip,unlocked=mine>=lv;
 const name=isVip?VIP_ROWS[i][0]:cat.svipNames[lv]+' beast frame, roaring entry, top badge';
 const col=isVip?VIP_ROWS[i][1]:SVIP_COLORS[i];
 const sub=isVip?('VIP'+lv+': '+fmtN(vipPrice(lv))+' golds / 30 days • '+fmtN(vipDaily(lv))+' golds/day'+(unlocked?' • Active ✓':' • 🔒 Locked'))
  :(cat.svipT[lv]+' points'+(unlocked?' • Active ✓':' • 🔒 Locked'));
 const dp=(displayUser(me).role==='owner')?OWNER_DP:(me.picture||DEFAULT_DP);
 return `<button class="vip-row ${unlocked?'tier-on':'tier-locked'}" style="--vc:${col}" onclick="openVip('${kind}',${lv})">
  <span class="vip-frame-mini"><img loading="lazy" decoding="async" src="${dp}" alt="">${vipFrameArt(isVip?'VIP':'SVIP',lv,col)}</span>
  <span class="vip-badge-pill" style="background:${col}">${isVip?'VIP'+lv:'SVIP'+lv}</span>
  <span class="vip-row-txt"><b>${esc(name)}</b><small>${sub}</small></span>
  <span class="vip-chev">›</span></button>`;}
function privGrid(kind,lv,col){const n=kind==='vip'?VIP_PRIV_N[lv-1]:SVIP_PRIV_N[lv-1];
 const list=kind==='vip'?VIP_PRIV:['SVIP Label','SVIP Medal','SVIP Mall Props','Beast avatar frame','Colorful user name','Exclusive message frame','Entrance effect','Mic ring glow','Ranking priority','VIP name card','Customized inbox theme','Room decoration','Anti-kick shield','Exclusive stickers','Profile background','Chat bubble frame','Entrance banner','Seat priority','Celebrity gifts','All privileges'];
 return `<div class="vip-priv-head">✦ Exclusive Privileges ✦<small>(${n}/${list.length})</small></div>
 <div class="vip-priv-grid">${list.map((x,i)=>`<button class="vip-priv ${i<n?'':'locked'}" style="--vc:${col}" onclick="vipPrivilege('${esc(x==='golds/day'?fmtN(vipDaily(lv))+' golds/day':x).replace(/'/g,"\\'")}')">
  <img decoding="async" class="priv-3d" src="${PRIV_IMG[x]||'https://sahil-khan-assets.pages.dev/assets/gifts/gold-fountain.webp'}" alt="" loading="lazy">${i<n?'':'<span class="priv-lock">🔒</span>'}<b>${x==='golds/day'?fmtN(vipDaily(lv))+' golds/day':esc(x)}</b></button>`).join('')}</div>`;}
window.openVip=(tab,lv)=>{window._vipTab=tab||window._vipTab||'vip';const tabNow=window._vipTab;
 const meD=displayUser(me),dp=meD.role==='owner'?OWNER_DP:(me.picture||DEFAULT_DP);
 if(tabNow==='vip'){const L=Math.min(7,Math.max(1,lv||window._vipLv||Math.max(1,me.vip||1)));window._vipLv=L;
  const col=VIP_ROWS[L-1][1],active=me.vip>=L,permGrant=!!(me.vipGrant&&me.vipGrant.permanent&&(me.vipGrant.level||0)>=L),until=me.vipUntil&&me.vipUntil>Date.now()?new Date(me.vipUntil).toLocaleDateString('en-GB'):'';
  sheet(`<div class="vip-page" style="--vc:${col}">
  <div class="vip-topbar"><button onclick="closeSheet()" aria-label="Back">‹</button>
   <div class="vip-tabs">${[1,2,3,4,5,6,7].map(i=>`<button class="${i===L?'on':''}" onclick="openVip('vip',${i})">VIP${i}</button>`).join('')}</div>
   <button onclick="openVip('svip')" aria-label="SVIP">SVIP</button></div>
  <div class="vip-card"><div class="vip-card-dp"><img loading="lazy" decoding="async" src="${dp}" alt="">${ownVipFrameArt(L)}</div>
   <p class="vip-card-name">${esc(meD.name)}</p>
   <div class="vip-card-row"><div><h2>VIP${L}</h2><span class="vip-state">${active?'Active ✓'+(permGrant?' • Permanent 👑':until?' • till '+until:''):'Not activated yet'}</span></div>
   <div class="vip-crest"><i class="vip-crest-spark sl"></i><b>${L}</b><small>VIP</small><i class="vip-crest-spark sr"></i></div></div></div>
  ${privGrid('vip',L,col)}
  <div class="vip-buybar"><div class="vip-buy-txt"><b>VIP${L} — ${fmtN(vipPrice(L))} golds</b><small>30 days • Renew ${fmtN(vipRenew(L))} golds</small><small>Daily ${fmtN(vipDaily(L))} golds/day</small></div>
   ${(me.role==='owner'&&String(me.displayId)==='1111')?`<button class="vip-send" onclick="sendVip(${L})">Send</button>`:''}
   <button class="vip-buy" onclick="${permGrant?`toast('VIP${L} permanent active hai — renew ki zaroorat nahi 👑')`:`buyVip(${L})`}">${permGrant?'Permanent ✓':active&&me.vipBought===L?'Renew':'Purchase'}</button></div>
  <button class="gold" style="width:100%;margin-top:10px" onclick="claimDaily()">Claim daily VIP golds (${fmtN(vipDaily(me.vip)||100)})</button>
  <button style="width:100%;margin-top:8px" onclick="closeSheet();go('wallet')">Recharge to purchase</button></div>`);return;}
 const L=Math.min(8,Math.max(1,lv||window._svipLv||Math.max(1,me.svip||1)));window._svipLv=L;
 const col=SVIP_COLORS[L-1],svipMax=(me.svip||0)>=8,permSvip=!!(me.svipGrant&&me.svipGrant.permanent&&(me.svipGrant.level||0)>=L),pts=svipMax?cat.svipT[8]:(me.points||0),next=cat.svipT[Math.min(8,(me.svip||0)+1)]||cat.svipT[8];
 const nowD=new Date(),settle=new Date(nowD.getFullYear(),nowD.getMonth()+1,1)-nowD;
 const dd=Math.floor(settle/864e5),hh=Math.floor(settle/36e5)%24,mm=Math.floor(settle/6e4)%60,ss=Math.floor(settle/1e3)%60;
 sheet(`<div class="vip-page svip-page" style="--vc:${col}">
  <div class="vip-topbar"><button onclick="openVip('vip')" aria-label="VIP">‹ VIP</button>
   <div class="vip-tabs">${[1,2,3,4,5,6,7,8].map(i=>`<button class="${i===L?'on':''}" onclick="openVip('svip',${i})">SVIP${i}</button>`).join('')}</div></div>
  <p class="svip-congrats">🎉 Congratulations to honorable SVIP members of Talkiva</p>
  <div class="svip-crest-big"><img loading="lazy" decoding="async" src="${SVIP_CREST[L-1]}" alt="SVIP${L} ${esc(cat.svipNames[L]||'')}"><b>SVIP${L}</b><small>${esc(cat.svipNames[L]||'')}</small></div>
  <p class="svip-threshold">${cat.svipT[L]}</p>
  <p class="svip-settle">SVIP Points Pending Settlement<br><b>Settlement countdown</b></p>
  <div class="svip-count">${[[dd,'Day'],[hh,'Hour'],[mm,'Minute'],[ss,'Second']].map(x=>`<span><b>${String(x[0]).padStart(2,'0')}</b><small>${x[1]}</small></span>`).join('<i>:</i>')}</div>
  <p class="svip-note">Note: Charges under 25 hours will be settled in the next period.</p>
  ${privGrid('svip',L,col)}
  <div class="svip-progress"><span>S${me.svip||0}</span><div><i style="width:${Math.min(100,pts/next*100)}%"></i><em>${pts}</em></div>
   <span>S${Math.min(8,(me.svip||0)+1)}</span><button class="vip-buy" onclick="closeSheet();go('wallet')">Recharge</button></div>
  <p class="hint center">${svipMax?'SVIP8 MAX 👑'+(permSvip?' • Permanent':''):('To next level: '+Math.max(0,next-pts))} • ${esc(cat.svipNames[L])} — frame mic seat par movement + shining karega</p></div>`);};
window.buyVip=async(lv,toId)=>{if(toId&&String(toId)!==String(me.displayId)&&!(me.role==='owner'&&String(me.displayId)==='1111')){toast('VIP send sirf Owner (ID 1111) kar sakta hai');return;}try{const d=await post('/api/vip/purchase',{level:lv,toDisplayId:toId||undefined});me=d.user;
 toast('VIP'+lv+' active ✓ — '+fmtN(d.price)+' golds, 30 days. Frame shining on mic seat!');
 showFx(lv>=6?'Golden Lion':lv>=4?'Crown':'VIP Frame','VIP'+lv+' activated — real sound + movement');openVip('vip',lv);}
 catch(e){toast(e.message);if(/Coins kam/.test(e.message)){closeSheet();go('wallet');}}};
window.sendVip=lv=>{if(!(me.role==='owner'&&String(me.displayId)==='1111')){toast('VIP send sirf Owner (ID 1111) kar sakta hai');return;}const id=prompt('Friend ki ID likhein — VIP'+lv+' ('+fmtN(vipPrice(lv))+' golds / 30 days) gift bhejna hai');if(id)buyVip(lv,id.trim());};
window.vipPrivilege=name=>{const acts={'Entrance effect':"openMall('Car')",'Aristocrat avatar frame':"openMall('Frame')",'Beast avatar frame':"openMall('Frame')",'Exclusive message frame':"openMall('Chat Bubbles')",'Mic ring glow':"openMall('Mic Seat Effects')",'Customized inbox theme':"openMall('Profile Effects')"};
 sheet(`<div class="center"><h2>${esc(name)}</h2><div class="mall-detail-art">${PRIV_IMG[name]?`<span class="art art-img"><img loading="lazy" decoding="async" src="${PRIV_IMG[name]}" alt=""></span>`:art(name)}</div>
 <p class="hint">VIP${me.vip} • SVIP${me.svip} — ${me.vip||me.svip?'this privilege is active on your ID in rooms, chat and gifting.':'purchase VIP to unlock privileges.'}</p>
 <button class="gold" style="width:100%" onclick="${acts[name]||'openVip()'}">${acts[name]?'Open it now':'Back to VIP Center'}</button>
 <button style="width:100%;margin-top:8px" onclick="openVip()">Back</button></div>`);};
window.vipFramePreview=(kind,lv)=>openVip(kind,lv);
window.equipVipFrame=async(kind,lv,stay)=>{try{const d=await post('/api/profile/frame',{kind,level:lv});me=d.user;
 toast((kind==='vip'?'VIP':'SVIP')+lv+' frame equipped — shining movement!');syncFrameEverywhere();if(stay)openFrameSheet(stay);else openVip(kind,lv);}catch(e){toast(e.message)}};
/* ===== DP Frame: lagana / utaarna — profile se, kabhi bhi ===== */
function syncFrameEverywhere(){if(room){const mm=room.members.find(x=>x.userId===me.id);if(mm)mm.equipped=me.equipped;patchRoomDom();}
 /* v388: host card / ranked / online / chat / lists ke purane avatar bhi
    foran badlo — seat patchRoomDom sambhalta hai, baaki yahan. */
 try{document.querySelectorAll('[data-av-uid="'+me.id+'"]').forEach(el=>{if(el.closest('#seats'))return;
  const base=el.className.replace(/\b(worn-frame|bought-frame|vip-frame-live)\b/g,'').replace(/\s+/g,' ').trim();
  const tmp=document.createElement('div');tmp.innerHTML=avatarHtml(me,base);
  if(tmp.firstElementChild)el.replaceWith(tmp.firstElementChild);});}catch(_){}
 if(view==='profile')renderProfile();}
window.removeFrame=async(from,itemId)=>{try{me=(await post('/api/profile/frame/remove',{})).user;
 toast('Frame removed ✓ — DP is plain now');syncFrameEverywhere();
 if(from==='mall')openMall('Frame');else if(from==='mall-detail'&&itemId)mallDetail(itemId);else if(from==='profile'){}else openFrameSheet(from);}catch(e){toast(e.message)}};
window.equipOwnedFrame=async(id,from)=>{try{const d=await post('/api/mall/buy',{itemId:id});me=d.user;
 toast(d.item.name+' frame worn ✓');syncFrameEverywhere();openFrameSheet(from);}catch(e){toast(e.message)}};
window.openFrameSheet=(from)=>{const fr=frameInfo(displayUser(me));
 const owned=(cat.mall||[]).filter(x=>x.cat==='Frame'&&(me.inventory||[]).includes(x.id));
 const wornId=(me.equipped||{}).frameOff?'':(me.equipped||{}).Frame;
 sheet(`<div class="frame-sheet"><h2>🖼️ DP Frame</h2>
 <div class="frame-sheet-preview">${avatarHtml(me,'avatar frame-sheet-av')}</div>
 <p class="hint center">${fr?'<b>'+esc(fr.name)+'</b> is wearing — profile, mic seat and chat.':'No frame wearing — DP is plain.'}</p>
 ${fr?`<button class="frame-remove-btn" onclick="removeFrame('${from||''}')">✕ Remove Frame</button>`:''}
 ${owned.length?`<h3 class="shine">My Frames — tap Wear (free)</h3>
 <div class="frame-owned-grid">${owned.map(x=>`<button class="frame-owned-card ${wornId===x.id?'worn':''}" onclick="equipOwnedFrame('${x.id}','${from||''}')">
  <span class="mall-art" style="--fc:${x.color||'#ffd700'}">${art(x.name,x.cat,x.id,x.color)}</span>
  <span class="mall-name">${esc(x.name)}</span><span class="mall-state">${wornId===x.id&&!(me.equipped||{}).frameOff?'Wearing ✓':'Wear'}</span></button>`).join('')}</div>`:''}
 ${(me.vip||me.svip)?`<h3 class="shine">VIP / SVIP frame</h3><div class="row vip-center-btns">
  ${me.vip?`<button class="gold small" onclick="equipVipFrame('vip',${Math.min(7,me.vip)},'${from||'profile'}')">👑 Wear VIP${Math.min(7,me.vip)} Frame</button>`:''}
  ${me.svip?`<button class="ice-btn small" onclick="equipVipFrame('svip',${Math.min(8,me.svip)},'${from||'profile'}')">💎 Wear SVIP${Math.min(8,me.svip)} Frame</button>`:''}</div>`:''}
 <button class="gold" style="width:100%;margin-top:12px" onclick="openMall('Frame')">${icon('bag')} Get a New Frame from Mall</button>
 <button style="width:100%;margin-top:8px" onclick="${from==='edit'?"openEditProfile()":'closeSheet()'}">${from==='edit'?'‹ Back to Edit Profile':'Close'}</button></div>`);};
window.claimDaily=async(from)=>{try{const d=await post('/api/tasks/claim',{});me=d.user;toast('+'+d.bonus+' daily golds');if(from==='task')renderProfile();else openVip();}catch(e){toast(e.message)}};
let walletTab='Gold';window.setWalletTab=c=>{walletTab=c;renderWallet();};
function coinPackArt(coinsAmt){
 const src=coinsAmt>=1000000?'https://sahil-khan-assets.pages.dev/assets/coin-chest.webp':coinsAmt>=500000?'https://sahil-khan-assets.pages.dev/assets/coin-bag.webp':'https://sahil-khan-assets.pages.dev/assets/coin-stack.webp';
 return `<span class="pack-art-wrap"><span class="pack-art-fallback">🪙</span><img class="pack-art" src="${src}?v=120" alt="" width="48" height="48" loading="lazy" decoding="async" onerror="this.remove()"></span>`;}

function payLogo(m){
 if(m==='easypaisa')return `<img loading="lazy" decoding="async" class="pay-logo-img" src="https://sahil-khan-assets.pages.dev/assets/pay-easypaisa.webp" alt="Easypaisa">`;
 if(m==='jazzcash')return `<svg class="pay-logo-svg" viewBox="0 0 132 44" role="img" aria-label="JazzCash">
  <circle cx="18" cy="22" r="16" fill="#d71920"/>
  <path d="M24 10c1 8-1 15-7 19-4 3-9 2-10-2 5 1 8-1 10-5 2-4 2-8 1-12z" fill="#fff"/>
  <text x="39" y="29" font-size="17" font-weight="900" font-family="Arial,sans-serif"><tspan fill="#111">Jazz</tspan><tspan fill="#d71920">Cash</tspan></text></svg>`;
 if(m==='upaisa')return `<img loading="lazy" decoding="async" class="pay-logo-img" src="https://sahil-khan-assets.pages.dev/assets/pay-upaisa.webp" alt="UPaisa">`;
 return `<svg class="pay-logo-svg" viewBox="0 0 132 44" role="img" aria-label="Bank Islami">
  <path d="M6 38V20c6-8 10-12 12-16 2 4 6 8 12 16v18h-7V24c-2-3-4-5-5-7-1 2-3 4-5 7v14z" fill="#007a5e"/>
  <path d="M4 40h28" stroke="#0057a8" stroke-width="3" stroke-linecap="round"/>
  <text x="37" y="24" font-size="15" font-weight="900" fill="#007a5e" font-family="Arial,sans-serif">Bank</text>
  <text x="37" y="39" font-size="15" font-weight="900" fill="#0057a8" font-family="Arial,sans-serif">Islami</text></svg>`;}
window.refreshWallet=async()=>{try{cat=await api('/api/catalog');me=(await api('/api/me')).user;
 toast('Wallet coins updated: '+coins());renderWallet();}catch(e){toast(e.message)}};
window.walletHistory=()=>{const e=$('my-recharges');if(e)e.scrollIntoView({behavior:'smooth',block:'start'});};
window.copyPayAccount=async()=>{const c=(window._payChannels||[]).find(x=>x[0]===payMethod);
 const num=c&&c[3];if(!num)return toast('Owner account number abhi add nahi hua');
 try{await navigator.clipboard.writeText(num);toast('Account number copy ho gaya ✓');}
 catch(_){toast(num);}};
let payMethod='easypaisa';
window.selChannel=(m,el)=>{payMethod=m;const h=$('pay-method');if(h)h.value=m;
 document.querySelectorAll('.channel-card').forEach(x=>x.classList.toggle('sel',x===el));
 renderPayInstructions();};
function renderPayInstructions(){const d=$('pay-instructions');if(!d)return;
 const c=(window._payChannels||[]).find(x=>x[0]===payMethod)||(window._payChannels||[])[0];if(!c)return;
 const amt=window._selPackPrice;
 d.innerHTML=`<ul class="rc-inst-list">
  <li>Send ${amt?'<b>Rs '+Number(amt).toLocaleString()+'</b>':'the pack amount'} to <b>${esc(c[1])}</b> —<br><span class="rc-inst-num">${esc(c[3]||'Owner will add number')}</span>${c[4]?'<br><small>'+esc(c[4])+'</small>':''}</li>
  <li>Upload the payment screenshot below and tap <b>Submit request</b></li>
  <li>Coins will be added after Owner verification</li></ul>
  <button class="copy-pay-btn rc-copy-big" onclick="copyPayAccount()">📋 Copy ${esc(c[1])} Number</button>
  <small class="rc-urdu rc-urdu-center" dir="rtl" lang="ur">اسی نمبر پر پیسے بھیج کر اسکرین شاٹ نیچے لگائیں اور سبمٹ دبائیں</small>`;}

/* ===== v36 Diamond exchange (screenshot) + owner targets 25k/50k ===== */
function diaTargets(s){const t=(s.diamond&&s.diamond.targets)||[];
 return t.length?t:[{diamonds:25000,amount:0},{diamonds:50000,amount:0}];}
function diamondHtml(s,myEx){const d=s.diamond||{},have=me.diamonds||0;
 const pending=(myEx||[]).some(r=>r.status==='pending');
 return `<h3 class="dia-h"><span class="dia-h-ic">◆</span> Diamond Exchange</h3>
 <p class="dia-min">*At least exchange of ${d.min||100} diamonds</p>
 <div class="dia-input-row"><input id="dia-amt" type="number" inputmode="numeric" placeholder="Enter Exchange number" oninput="diaAmtInput()">
 <button class="dia-all" onclick="diaAll()">All</button></div>
 <h3 class="dia-h"><span class="dia-h-ic">▤</span> Redemption Details</h3>
 <ul class="dia-details">
  <li>The gifts you receive will be automatically converted into diamonds</li>
  <li>Data is refreshed every 10 minutes</li>
  <li>The ratio of diamonds to golds is ${d.ratio||1}:1</li>
  <li>Please note that: the gifts received in rooms or private chats will be automatically converted to diamond (not include lucky gifts), the gifts received in moment will not be automatically converted to diamond temporarily</li></ul>
 <p class="dia-golds">Exchange the golds: <i class="gold-star-coin">★</i> <b id="dia-golds">0</b></p>
 ${d.enabled?`<button class="dia-exchange-btn" onclick="diaExchange()">Exchange to Golds</button>`
  :`<button class="dia-exchange-btn off" onclick="toast('Diamond to gold exchange abhi OFF hai — Owner decide karega')">Exchange to Golds (OFF)</button>`}
 <h3 class="dia-h"><span class="dia-h-ic">🎯</span> Target Exchange</h3>
 <p class="dia-min">Target complete karo, phir yahan se exchange request bhejo. Owner approve karega to paisay aapke account mein bheje jayenge.</p>
 ${diaTargets(s).map((t,i)=>{const need=+t.diamonds||0,pct=Math.min(100,Math.floor(have/need*100))||0,done=have>=need;
  return `<div class="dia-target ${done?'done':''}">
   <div class="dia-target-top"><b>🎯 Target ${i+1}</b><span>💎 ${need.toLocaleString()}</span></div>
   <p class="dia-target-amt">${+t.amount?'Rs '+(+t.amount).toLocaleString():'Amount Owner set karega'}</p>
   <div class="dia-progress"><i style="width:${pct}%"></i></div>
   <small>${have.toLocaleString()} / ${need.toLocaleString()} diamonds • ${pct}%</small>
   <button class="dia-req-btn" ${done&&!pending?'':'disabled'} onclick="openExchangeRequest(${i})">${pending?'Request pending — Owner decide karega':done?'Request Exchange':'Target complete karo'}</button>
  </div>`;}).join('')}
 <h3 class="dia-h"><span class="dia-h-ic">▤</span> My exchange requests</h3>
 ${(myEx||[]).map(r=>`<p class="recharge-row"><span>💎 ${r.diamonds.toLocaleString()} • ${esc(r.method)} • ${r.amount?'Rs '+r.amount.toLocaleString():'amount Owner set karega'}</span><b class="st-${esc(r.status)}">${esc(r.status)}</b></p>`).join('')||'<p class="recharge-note">None yet</p>'}`;}
window.diaAmtInput=()=>{const v=+$('dia-amt').value||0,r=(cat.settings.diamond||{}).ratio||1;
 const g=$('dia-golds');if(g)g.textContent=Math.floor(v*r).toLocaleString();};
window.diaAll=()=>{const i=$('dia-amt');if(i){i.value=Math.floor(me.diamonds||0);diaAmtInput();}};
window.openExchangeRequest=i=>{const t=diaTargets(cat.settings)[i];if(!t)return;
 sheet(`<h2>🎯 Target Exchange Request</h2>
 <p class="hint center">💎 ${(+t.diamonds).toLocaleString()} diamonds ${+t.amount?'• Rs '+(+t.amount).toLocaleString():''}<br>
 Request bhejte hi diamonds hold ho jayenge. Owner approve karega to paisay is account mein bheje jayenge. Reject hua to diamonds wapas mil jayenge.</p>
 <label class="edit-label">Paisay kahan bhejein?</label>
 <select id="ex-method"><option value="easypaisa">Easypaisa</option><option value="jazzcash">JazzCash</option><option value="upaisa">UPaisa</option></select>
 <label class="edit-label">Account title (aapka naam)</label>
 <input id="ex-title" placeholder="Account title" value="${esc(me.name||'')}">
 <label class="edit-label">Account number / IBAN</label>
 <input id="ex-number" placeholder="03xx-xxxxxxx" inputmode="tel">
 <button class="dia-exchange-btn" onclick="submitExchangeRequest(${i})">Send Request to Owner</button>`);};
window.submitExchangeRequest=async i=>{if(!$('ex-title').value.trim()||!$('ex-number').value.trim())
  return toast('Account title aur number likhein');
 try{const d=await post('/api/diamond/request',{targetIndex:i,method:$('ex-method').value,
  accountTitle:$('ex-title').value,accountNumber:$('ex-number').value});
  me=d.user;closeSheet();toast('Exchange request Owner ko bhej di ✓');renderWallet();}
 catch(e){toast(e.message)}};

async function renderWallet(){const s=cat.settings;const mine=await api('/api/recharge/mine').catch(()=>({recharges:[]}));
 const bal=walletTab==='Diamond'?{n:(me.diamonds||0).toLocaleString(),label:'Diamond balance',ic:'💎'}
  :walletTab==='Silver'?{n:(me.silver||0).toLocaleString(),label:'Silver balance',ic:'🪙'}
  :{n:coins(),label:'Gold balance',ic:'🪙'};
 const maxBonus=Math.max(0,...s.coinPacks.map(p=>p.bonus||0));
 const channels=[['easypaisa','Easypaisa','#4cb050',s.payments.easypaisa.number,s.payments.easypaisa.title],
  ['jazzcash','JazzCash','#d71920',s.payments.jazzcash.number,s.payments.jazzcash.title],
  ['upaisa','UPaisa','#6a1b9a',(s.payments.upaisa||{}).number,(s.payments.upaisa||{}).title]];
 window._payChannels=channels;const selCh=channels.find(c=>c[0]===payMethod)||channels[0];
 if(walletTab==='Diamond'){const myEx=(await api('/api/diamond/mine').catch(()=>({requests:[]}))).requests||[];
  $('app').innerHTML=`<div class="wrap recharge-wrap"><section class="recharge-page">
  <div class="recharge-top"><button class="recharge-back" onclick="go('profile')" aria-label="Back">‹</button>
   <div class="recharge-tabs">${['Gold','Silver','Diamond'].map(c=>`<button class="${walletTab===c?'on':''}" onclick="setWalletTab('${c}')">${c}</button>`).join('')}</div>
   <span class="recharge-top-spacer"></span></div>
  <div class="balance-card dia-balance"><span class="balance-coin">💎</span>
   <span class="balance-main"><b>${(me.diamonds||0).toLocaleString()}</b><small>Diamond balance • Lv${me.level}</small></span>
   <span class="balance-actions"><button onclick="refreshWallet()" aria-label="Refresh balance">↻</button></span></div>
  ${diamondHtml(s,myEx)}
  </section></div>${nav()}`;return;}
 $('app').innerHTML=`<div class="wrap recharge-wrap"><section class="recharge-page">
 <div class="recharge-top"><button class="recharge-back" onclick="go('profile')" aria-label="Back">‹</button>
  <div class="recharge-tabs">${['Gold','Silver','Diamond'].map(c=>`<button class="${walletTab===c?'on':''}" onclick="setWalletTab('${c}')">${c}</button>`).join('')}</div>
  <span class="recharge-top-spacer"></span></div>
 <div class="balance-card"><span class="balance-coin">${walletTab==='Diamond'?'💎':'★'}</span>
  <span class="balance-main"><b>${bal.n}</b><small>${bal.label} • Lv${me.level}</small></span>
  <span class="balance-actions"><button onclick="refreshWallet()" aria-label="Refresh balance">↻</button>
  <button onclick="walletHistory()" aria-label="Recharge history">▤</button></span></div>
 <div class="sk-packs-head"><span>🪙</span><b>Coins Packages</b><span>🪙</span></div>
 <p class="sk-packs-rate">1,000 Coins = Rs 100 — pack par tap karein</p>
 <div class="pack-grid sk-pack-grid">${s.coinPacks.map(p=>`
  <button class="pack sk-pack ${selPackId===p.id?'sel':''}" data-id="${p.id}" onclick="selPack('${p.id}',this)" aria-label="${p.coins.toLocaleString()} coins Rs ${p.price.toLocaleString()}">
   ${p.bonus?`<span class="pack-bonus">+${p.bonus.toLocaleString()} Bonus</span>`:'<span class="pack-bonus-spacer"></span>'}
   <span class="pack-main">${coinPackArt(p.coins)}<span class="pack-coins-num"><b>${p.coins.toLocaleString()}</b><small>Coins</small></span></span>
   ${p.bonus?`<small class="pack-total">Total: ${(p.coins+p.bonus).toLocaleString()}</small>`:`<small class="pack-total">Total: ${p.coins.toLocaleString()}</small>`}
   <span class="pack-price">Rs ${p.price.toLocaleString()}</span></button>`).join('')}</div>
 <h3 class="recharge-h rc-simple-h">Payment Instructions</h3>
 <div class="channel-grid rc-channel-simple">${channels.map(([m,name,col,num,title])=>`
  <button class="channel-card ${payMethod===m?'sel':''}" onclick="selChannel('${m}',this)" aria-label="${name}">
   ${payLogo(m)}<b>${name}</b></button>`).join('')}</div>
 <div id="pay-instructions" class="rc-instructions"></div>
 <input type="hidden" id="pay-method" value="${payMethod}">
 <h3 class="recharge-h rc-simple-h">Payment screenshot</h3>
 <label class="rc-shot-btn rc-shot-simple" id="rc-shot-box"><span class="rc-shot-prompt"><span class="rc-shot-icon">⇪</span>Tap to upload a screenshot</span><span id="rc-shot-preview" hidden></span><input type="file" id="pay-shot" accept="image/*" hidden onchange="pickRechargeShot(this)"></label>
 <button class="rc-submit-btn" id="rc-buy-btn" onclick="submitRecharge()">Submit request</button>
 <h3 class="recharge-h" id="my-recharges">My recharges</h3>
 ${mine.recharges.map(r=>`<p class="recharge-row"><span>${esc(r.method)} • 🪙 ${r.coins.toLocaleString()} • Rs ${r.price}<br><small>${r.at?new Date(r.at).toLocaleString():''}</small></span><b class="st-${esc(r.status)}">${esc(r.status)}</b></p>`).join('')||'<p class="recharge-note">None yet</p>'}
 </section></div>${nav()}`;renderPayInstructions();}
let selPackId=null;window._selPackPrice=0;window.selPack=(id,el)=>{selPackId=id;
 document.querySelectorAll('.pack').forEach(x=>x.classList.toggle('sel',x===el));
 const p=(cat.settings.coinPacks||[]).find(x=>x.id===id);window._selPackPrice=p?p.price:0;
 renderPayInstructions();
 const d=$('pay-instructions');if(d)d.scrollIntoView({behavior:'smooth',block:'center'});};
let _rcShot='';
window.pickRechargeShot=async inp=>{const f=inp.files&&inp.files[0];if(!f)return;
 try{_rcShot=await compressPhoto(f);const pv=$('rc-shot-preview'),box=$('rc-shot-box');
  if(pv){pv.hidden=false;pv.innerHTML='<img loading="lazy" decoding="async" class="rc-shot-img" src="'+_rcShot+'" alt="Payment screenshot">'
   +'<span class="rc-shot-badge">✅ Screenshot lag gaya — tap to change</span>'
   +'<button type="button" class="rc-shot-remove" aria-label="Screenshot hataein" onclick="removeRechargeShot(event)">✕</button>';}
  if(box)box.classList.add('has-shot');}
 catch(_){toast('Screenshot nahi laga — dobara chunein');}};
window.removeRechargeShot=ev=>{if(ev){ev.preventDefault();ev.stopPropagation();}
 _rcShot='';const pv=$('rc-shot-preview'),box=$('rc-shot-box'),inp=$('pay-shot');
 if(pv){pv.hidden=true;pv.innerHTML='';}if(box)box.classList.remove('has-shot');if(inp)inp.value='';};
let _rechargeBusy=false;
window.submitRecharge=async()=>{if(_rechargeBusy)return;
 if(!selPackId)return toast('Pehle coin pack chunein');
 if(!_rcShot)return toast('Payment screenshot lagayein');
 _rechargeBusy=true;const btn=$('rc-buy-btn');if(btn){btn.disabled=true;btn.textContent='Sending…';}
 try{const d=await post('/api/recharge',{packId:selPackId,method:payMethod,screenshot:_rcShot});
 _rcShot='';toast('✅ Recharge request Owner ko gaya — approval par 🪙 '+(d.recharge?d.recharge.coins.toLocaleString():'')+' coins milenge');renderWallet();}
 catch(e){toast(e.message);if(btn){btn.disabled=false;btn.textContent='Submit request';}}_rechargeBusy=false;};
window.diaExchange=async()=>{if(!+$('dia-amt').value)return toast('Write how many diamonds');try{me=(await post('/api/diamond/exchange',{amount:+$('dia-amt').value})).user;toast('Diamonds golds mein exchange ho gaye ✓');renderWallet();}
 catch(e){toast(e.message)}};
// ---- Games: Greedy Lucky Fruits (screenshot layout) + Supercar/Bounty wheels ----
const FRUIT={apple:'🍎',banana:'🍌',lemon:'🍋',watermelon:'🍉',bar:'BAR',lucky:'Lucky'};
let fruitUid=0;
function fruitHtml(key,cls='',eager){return `<span class="fruit3d fruit-${key} ${cls}" aria-hidden="true"><img loading="${eager?'eager':'lazy'}" decoding="async" src="https://sahil-khan-assets.pages.dev/assets/fruits/${key}.webp?v=97" alt="${key}" draggable="false">${key==='lucky'?'<small class="lucky-label">Lucky</small>':''}</span>`;}
const FRUIT_ITEMS={watermelon:{e:'🍉',m:2},luck77:{e:'77',m:8},plum:{e:'🍑',m:2}}; /* v421 purane multiplier restore */
/* v359 Koni video: Greedy = Lucky Fruits, bilkul video wali picture.
   Upar bar Balance/Betting, 5x5 ring, beech Lucky Fruits + stage +
   laal batti wala timer, neeche x30/x12/x8/x6/x3 gold pads, chips,
   Bet, aur neeche ?/medal/latest/list/trophy wali patti. Koi apni
   taraf se fake cheez nahi jodi — fruit tasveerein app ki apni
   real fruit images hain, cartoon emoji nahi. */
const GREEDY_ITEMS={bar:{m:30},watermelon:{m:12},lemon:{m:8},banana:{m:6},apple:{m:3}}; /* v430 Khan: ye BADA tile/pad multiplier hai — bada Apple x3; chhota x2 tile har fruit par sirf x2 */
const BET_ORDER=Object.keys(GREEDY_ITEMS);
/* ring clockwise top-left se, video jaisa: apple lemonx2 BAR lemon apple /
   applex2 Lucky banana / apple watermelonx2 watermelon banana apple /
   lemon Lucky bananax2 (kul 16 tile) */
const TILES=[['apple',0],['lemon',1],['bar',0],['lemon',0],['apple',0],['apple',1],['lucky',0],['banana',0],['apple',0],['watermelon',1],['watermelon',0],['banana',0],['apple',0],['lemon',0],['lucky',0],['banana',1]];
const LF_POS=[[1,1],[1,2],[1,3],[1,4],[1,5],[2,5],[3,5],[4,5],[5,5],[5,4],[5,3],[5,2],[5,1],[4,1],[3,1],[2,1]];
const greedyItemHtml=(k,cls='')=>GREEDY_ITEMS[k]?fruitHtml(k,cls):FRUIT_ITEMS[k]?`<span class="gl-item ${cls}">${FRUIT_ITEMS[k].e}</span>`:fruitHtml(k,cls);
const barHtml=cls=>fruitHtml('bar',cls||'');
/* v426 approved preview: BAR flat kaali plaque, patli gold border,
   BAR/BAR/BAR peela stacked — chamak wala ingot nahi (Khan fake bola) */
const barPlaqueHtml=cls=>`<span class="lf-bar-plaque ${cls||''}" aria-hidden="true"><b>BAR</b><b>BAR</b><b>BAR</b></span>`;
let gState={chip:100,staged:{},confirmed:0,totalBet:0,roundKey:'',light:0,spinUntil:0,spinTarget:-1,resultShown:'',wheelAngle:0,lastTick:-1,podiumUntil:0,selected:'apple',myBets:{},phase:'select',betting:false,betQueue:[],pending:{},lastBet:null,luckLabel:'',endsAt:0,lockAt:0,serverOffset:0,resultUntil:0,holdUntil:0};
function stagedTotal(){return Object.values(gState.staged).reduce((a,b)=>a+b,0);}
/* v354 Koni: sab games mein wahi pyare chips — 100, 500, 1k, 2k, 5k, 10k.
   Bara bet lagana ho to 5k/10k chip se aaram se lagega. */
function chipRow(g){const chips=g==='greedy'?[5000,3000,1000,500,100]:[100,500,1000,2000,5000,10000];
 return `<div class="chiprow chiprow-${g}">${chips.map(c=>
 `<button class="chip ${gState.chip===c?'on':''}" onclick="setChip(${c})" aria-label="Chip ${c}">${c>=1000?c/1000+'k':c}</button>`).join('')}
 ${(g==='greedy'||g==='fruit')?'':`<button class="betbtn" onclick="betGame('${g}')">Bet</button>`}</div>`;}
window.setChip=c=>{gState.chip=c;document.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x.textContent===(c>=1000?c/1000+'k':''+c)));document.querySelectorAll('.bunty-chipframe,.super-chipframe,.red-chipframe').forEach(x=>x.classList.toggle('on',+x.dataset.chip===c));};
function gameBetLocked(){return gState.phase!=='select'||(gState.lockAt&&Date.now()+(gState.serverOffset||0)>=gState.lockAt);}
window.stageBet=key=>{if(game==='greedy'){
  /* v353 Koni: item tap = bet taiyaar, neeche Bet dabane par confirm,
     uske baad spin, phir result. Beech mein koi auto cheez nahi. */
  if(gameBetLocked())return toast('Bet lock ho gayi — next round ka wait karein');
  /* v370 Koni correction: SIRF BAR pad par 60,000 ki rok hai —
     baaki sab pads par jitni bet lagaye allow hai, koi limit nahi. */
  if(key==='bar'){const _barMax=Math.min(60000,(window._gData&&window._gData.control&&window._gData.control.barMaxBet)||60000);
   if(((gState.myBets||{}).bar||0)+(gState.staged.bar||0)+gState.chip>_barMax)return toast('BAR par bet zyada se zyada '+_barMax.toLocaleString()+' coins hai — baaki sab pads par jitni chaaho bet allow hai');}
  gState.selected=key;gState.staged[key]=(gState.staged[key]||0)+gState.chip;paintStaged();gameSnd('coin');return;}
 if(game==='redcar'){ /* v466 chip tap = bet foran centre pill, har X apna colour + apni pitch sound */
  if(gameBetLocked())return toast('Bet lock ho gayi — next round ka wait karein');
  gState.selected=key;paintStaged();redBetSnd(key);queueBet(game,key,gState.chip);return;}
 if(game==='supercar'){
  if(gameBetLocked())return toast('Bet lock ho gayi — next round ka wait karein');
  gState.selected=key;paintStaged();gameSnd('coin');queueBet(game,key,gState.chip);return;}
 if(gameBetLocked())return toast('Bet lock ho gayi — next round ka wait karein');
 /* v445 Bunty: cell tap = bet foran lag gayi (demo jaisa), REPEAT wahi bet dobara */
 gState.selected=key;paintStaged();gameSnd('coin');queueBet(game,key,gState.chip);};
/* v316 Koni: Greedy/games mein likhai copy-paste select na ho, long-press menu na aaye */
if(!window._gNoSelect){window._gNoSelect=1;const _gSel=e=>{if(e.target&&e.target.closest&&e.target.closest('.greedy-frame,.greedy-sheet,.games-wrap')&&!e.target.closest('input,textarea'))e.preventDefault();};
 document.addEventListener('contextmenu',_gSel);document.addEventListener('selectstart',_gSel);}
window.luckyTileTap=()=>{gameSnd('tick');toast('⭐ Lucky result tile hai — fruit tile par tap karke bet lagao');};
/* v100: Supercar wheel segment par seedha tap = bet (angle se segment) */
window.wheelTap=ev=>{if(game!=='supercar')return;
 const el=ev.currentTarget,r=el.getBoundingClientRect();
 const dx=ev.clientX-(r.left+r.width/2),dy=ev.clientY-(r.top+r.height/2);
 const rad=Math.hypot(dx,dy)/(r.width/2);
 if(rad<.2||rad>1)return;
 const ang=(Math.atan2(dx,-dy)*180/Math.PI+360)%360;
 const idx=Math.floor((((ang-(gState.wheelAngle||0))%360)+360)%360/36);
 stageBet('x'+WHEEL_MULT[idx]);};
const fmtAmt=v=>{v=+v||0;if(v<100000)return v.toLocaleString();const u=[[1e9,'B'],[1e6,'M'],[1e3,'K']];for(const[d,t]of u)if(v>=d)return (v/d).toFixed(v/d>=100?0:1).replace(/\.0$/,'')+t;return ''+v};
const gameCoins=()=>{const v=gState.walletCoins;return (v!=null&&v!=='\u221e')?Number(v).toLocaleString():coins();};
function paintStaged(){document.querySelectorAll('[data-amt]').forEach(e=>{const v=(gState.myBets[e.dataset.amt]||0)+(gState.staged[e.dataset.amt]||0);
  const _fv=fmtAmt(v);if(e.textContent!==_fv){e.textContent=_fv;e.title=v.toLocaleString();}e.classList.toggle('has',v>0);});
 document.querySelectorAll('.tile[data-key],.lf-pad[data-key],.gv-pad[data-key],.wheel-label[data-key],.wheel-opt').forEach(e=>e.classList.toggle('selected',e.dataset.key===gState.selected));
 /* v364 Koni: har Greedy mein left wallet Total Coins, right sirf
    apni bet ka total (taiyaar + confirm). Pending pehle hi confirmed
    mein shamil hai, dobara jod kar double nahi dikhayenge. */
 const _own=(gState.confirmed||0)+stagedTotal();const _ownFmt=fmtAmt(_own);
 const b=$('g-betting');if(b&&b.textContent!==_ownFmt){b.textContent=_ownFmt;b.title=_own.toLocaleString();}
 const mb=$('g-mybet');if(mb&&mb.textContent!==_ownFmt){mb.textContent=_ownFmt;mb.title=_own.toLocaleString();}
 const bal=$('g-balance');const _gc=gameCoins();if(bal&&bal.textContent!==_gc){bal.textContent=_gc;bal.title=_gc;}
 document.querySelectorAll('.bunty-mypill,.super-mypill,.red-mypill').forEach(e=>{const v=(gState.myBets[e.dataset.amt]||0)+(gState.staged[e.dataset.amt]||0);e.classList.toggle('show',v>0);});
 const _bi=$('bunty-myinvest');if(_bi)_bi.textContent=_own.toLocaleString();
 const _bt=$('bunty-totalinvest');if(_bt&&window._gData)_bt.textContent=Number(window._gData.totalBet||0).toLocaleString();}
const fmtBal=v=>v==null?'—':(v==='∞'?'∞':Number(v).toLocaleString());
function gameTopBar(){return `<div class="greedy-top">
 <div class="g-top-box g-total"><small>🪙 Total Coins</small><b class="g-pill g-big">${coinIc()} <span id="g-balance">${gameCoins()}</span></b></div>
 <div class="g-top-box g-betbox"><small>🎯 My Bet Total</small><b class="g-pill g-big" id="g-betting">0</b></div></div>`;}
/* v358 Koni: sab Greedy games mein aakhri 4 second RED counting —
   bet band honay se pehle bhi, aur winning profile ke baad next bet
   se pehle bhi 4,3,2,1 saaf nazar aaye, phir next bet khule. */
/* v365 Koni: SINGLE timing — sirf main clock chalega, doosri red overlay counting hata di. */
/* v426 redo Khan video: timer asal seven-segment LED digits, aam font nahi */
const SEG_DIGITS={'0':'abcdef','1':'bc','2':'abged','3':'abgcd','4':'fgbc','5':'afgcd','6':'afgedc','7':'abc','8':'abcdefg','9':'abfgcd'};
function paintSegClock(c,val){if(!c||(c.dataset.val===val&&c.innerHTML))return;c.dataset.val=val;c.setAttribute('aria-label',val);
 c.innerHTML=String(val).split('').map(ch=>`<span class="lf-segdigit">${'abcdefg'.split('').map(s=>`<i class="seg seg-${s}${(SEG_DIGITS[ch]||'').includes(s)?' on':''}"></i>`).join('')}</span>`).join('');}
function greedyBoard(){const tileHtml=TILES.map(([k,x2],i)=>{
  const inner=k==='lucky'?`<span class="lf-lucky ${i===6?'lf-lucky-r':'lf-lucky-l'}"><b>Lucky</b></span>`:k==='bar'?barPlaqueHtml('lf-bar-tile'):fruitHtml(k,'lf-fruit',true);
  const tap=k==='lucky'?'luckyTileTap()':`stageBet('${k}')`;
  return `<button class="tile lf-tile" id="tile-${i}" data-key="${k}" onclick="${tap}" aria-label="${k}${x2?' x2':''}" style="grid-row:${LF_POS[i][0]};grid-column:${LF_POS[i][1]}">${inner}${x2?'<b class="lf-x2">x2</b>':''}</button>`;}).join('');
 const pads=BET_ORDER.map(k=>`<span class="lf-padwrap"><b class="lf-pad-mult">x${GREEDY_ITEMS[k].m}</b>
  <button class="lf-pad" data-key="${k}" onclick="stageBet('${k}')" aria-label="Bet ${k} x${GREEDY_ITEMS[k].m}">${k==='bar'?barPlaqueHtml('lf-bar-pad'):fruitHtml(k,'lf-pad-fruit',true)}</button>
  <span class="lf-pad-amt" data-amt="${k}">0</span></span>`).join('');
 return `<div class="greedy-frame lucky-frame">
 <div class="lf-topbar"><span class="lf-top-label">Balance</span><span class="lf-top-box">${coinIc()} <b id="g-balance">${gameCoins()}</b><i class="lf-chev">&gt;&gt;</i></span>
 <span class="lf-top-label">Batting</span><span class="lf-top-box">${coinIc()} <b id="g-betting">0</b></span></div>
 <div class="lf-board">${tileHtml}
  <div class="lf-centre"><div class="lf-title">Lucky Fruits</div>
  <div class="lf-stage"><i></i><span id="g-stage">Select stage</span><i></i></div>
  <div class="lf-clockbox"><span id="g-clock" class="lf-segclock" data-seg="1" data-val="35" aria-label="35"></span></div></div>
  <div id="g-centre-result" class="greedy-centre-result" hidden aria-live="polite"></div>
 </div>
 <div class="lf-pads">${pads}</div>
 <div class="lf-chipbet"><div id="g-chips"></div><button class="lf-bet" id="g-bet-confirm" onclick="confirmGreedyBet()"><span>Bet</span></button></div>
 <div class="lf-bottombar">
  <button class="lf-bb-btn" onclick="greedyHelp()" aria-label="Help">?</button>
  <button class="lf-bb-btn" onclick="openRanking()" aria-label="Ranking">🏅</button>
  <div class="history-strip lf-history" id="g-history"></div>
  <button class="lf-bb-btn" onclick="greedyList()" aria-label="My bets">☰</button>
  <button class="lf-bb-btn lf-cup" onclick="openWinnersCup()" aria-label="Winners cup">🏆</button>
 </div>
 <!-- v428 Khan: last 3 second bettors profile neeche se hata di, Greedy size chhota na ho --><div id="g-result" hidden></div><span id="g-round" hidden>round:—</span>
 <div id="g-result-sheet" class="greedy-result-sheet" hidden></div></div>`;}

function fruitBoard(){const segs=Array.from({length:12},(_,i)=>['watermelon','luck77','plum'][i%3]);
 return `<div class="greedy-frame fruit-frame">${gameTopBar()}
 <div class="gl-top"><span class="gl-round" id="g-round">round:—</span><span class="gl-ac">🛡 Anti-Cheat ON</span><button class="gl-icon" onclick="greedySoundToggle(this)" aria-label="Sound">♪</button><button class="gl-icon" onclick="fruitHelp()" aria-label="Help">?</button></div>
 <div class="fw-wrap"><div class="fw-pointer"></div><div class="fw-wheel" id="fw-wheel">${segs.map((k,i)=>`<span class="fw-seg fw-${k}" style="transform:rotate(${i*30}deg)"><i>${FRUIT_ITEMS[k].e}</i></span>`).join('')}</div>
 <div class="fw-hub"><div id="g-clock">30</div><small id="g-stage">Select stage</small></div>
 <div id="g-centre-result" class="greedy-centre-result" hidden aria-live="polite"></div></div>
 <div class="gl-score"><button class="gl-myhist" onclick="openRanking()">🏆 Ranking ›</button><button class="gl-myhist" onclick="openParticipation()">📒 MyHistory ›</button></div>
 <div class="gl-result-row"><span>result</span><div class="history-strip" id="g-history"></div></div>
 <div class="fw-bets">${Object.keys(FRUIT_ITEMS).map(k=>`<button class="fw-bet fw-bet-${k}" data-key="${k}" onclick="stageBet('${k}')"><span class="fw-bet-e">${FRUIT_ITEMS[k].e}</span><b>x${FRUIT_ITEMS[k].m}</b><small>Total <span data-total="${k}">0</span></small><small>My bet <span data-amt="${k}">0</span></small></button>`).join('')}</div>
 <div id="g-chips"></div>
 <div class="gl-bottom"><span class="gl-win">My Bet: ${coinIc()} <b id="g-mybet">0</b></span><button class="gl-auto" id="g-bet-confirm" onclick="confirmGreedyBet()">Bet</button></div>
 <div id="g-live-dps" class="live-dps" hidden></div><div id="g-result" hidden></div>
 <div id="g-result-sheet" class="greedy-result-sheet" hidden></div></div>`;}
window.confirmGreedyBet=()=>{if(game!=='greedy')return;
 if(gameBetLocked())return toast('Bet lock ho gayi — next round ka wait karein');
 const entries=Object.entries(gState.staged).filter(([,a])=>a>0);
 if(!entries.length)return toast('Pehle item par tap karke bet lagao, phir Bet dabao');
 gState.staged={};gameSnd('coin');
 entries.forEach(([choice,amount])=>queueBet(game,choice,amount));
 const _bb=$('g-bet-confirm');if(_bb){_bb.classList.add('lf-bet-ok');_bb.innerHTML='<span>Bet Confirm</span>';
  clearTimeout(window._betOkTimer);window._betOkTimer=setTimeout(()=>{const x=$('g-bet-confirm');if(x){x.classList.remove('lf-bet-ok');x.innerHTML=game==='greedy'?'<span>Bet</span>':'Bet';}},2600);}
 toast('✅ Successful — Bet Confirm! Ab spin hoga, phir result aayega');};
window.greedySoundToggle=btn=>{const off=localStorage.getItem('sk_sound')==='off';
 localStorage.setItem('sk_sound',off?'on':'off');if(btn)btn.classList.toggle('gb-off',!off);
 toast(off?'🔊 Game sound ON':'🔇 Game sound OFF');};
/* v214 Koni video: Ranking popup — This week / Last week, medal
   1/2/3, DP + naam + ID + coins, neeche apni row sunehri.
   Data server se real-time (har 2s poll par sheet bhi refresh). */
let _rankTab='thisWeek';
function rankingHtml(){const d=window._gData,rk=d&&d.ranking;
 const list=rk?(rk[_rankTab]||{top:[],me:null}):{top:[],me:null};
 const row=(x,own)=>`<div class="rk-row ${own?'rk-own':''}">
  <span class="rk-rank">${x.rank===1?'🥇':x.rank===2?'🥈':x.rank===3?'🥉':x.rank||'50+'}</span>
  ${avatarHtml(x,'avatar rk-av')}
  <span class="rk-who"><b>${esc(x.name)}</b><small>ID: ${esc(x.displayId||'—')}</small></span>
  <span class="rk-coins">🪙 ${esc(x.coinsShort!=null?x.coinsShort:Number(x.coins||0).toLocaleString())}</span></div>`;
 return `<div class="rk-pop" id="rk-pop"><div class="rk-crown">👑</div>
 <div class="rk-title">Ranking</div>
 <div class="rk-tabs"><button class="${_rankTab==='thisWeek'?'on':''}" onclick="rankTab('thisWeek')">This week</button>
 <button class="${_rankTab==='lastWeek'?'on':''}" onclick="rankTab('lastWeek')">Last week</button></div>
 <p class="rk-sub">* Real-time ranking • Anti-Cheat verified results 🛡</p>
 <div class="rk-list">${list.top.length?list.top.map(x=>row(x,me&&x.userId===me.id)).join(''):'<p class="rk-empty">No data</p>'}</div>
 ${list.me?row(list.me,true):''}</div>`;}
window.rankTab=t=>{_rankTab=t;const el=$('rk-pop');if(el)el.outerHTML=rankingHtml();};
window.openRanking=()=>{sheet(rankingHtml());
 clearInterval(window._rkTimer);window._rkTimer=setInterval(()=>{
  const el=$('rk-pop');if(!el){clearInterval(window._rkTimer);return;}
  const h=rankingHtml();if(el._h!==h){el.outerHTML=h;const n=$('rk-pop');if(n)n._h=h;}},4000);}; /* v252 lag: 2s->4s, badle to hi repaint */
/* v214: Participation record — last 1 hour, video jaisa cream/gold
   popup; har record anti-cheat commit + verified ke saath. */
function participationHtml(){const d=window._gData,rows=(d&&d.participation)||[];
 return `<div class="rk-pop" id="part-pop"><div class="rk-crown">👑</div>
 <div class="rk-title">Participation record</div>
 <p class="rk-sub">Display the last 1 hour record</p>
 <div class="rk-list">${rows.length?rows.map(r=>`<div class="rk-row part-row">
  <span class="rk-who"><b>${esc(r.resultLabel)} x${r.mult}${r.x2?' (x2 tile)':''}${r.lucky?' (Lucky)':''}</b>
  <small>Round ${String(r.roundNo||'—').padStart(4,'0')} • Bet ${esc(r.choice)} • ${pkTime(r.at)} PKT</small>
  <small>🛡 #${esc(r.commit)} ${r.verified?'Verified ✓':''}</small></span>
  <span class="rk-coins ${r.net>=0?'part-win':'part-loss'}">${r.net>=0?'+':''}${Number(r.net).toLocaleString()}<small>Bet ${Number(r.bet).toLocaleString()}</small></span>
 </div>`).join(''):'<p class="rk-empty">No data</p>'}</div></div>`;}
/* v363 Koni: cup bilkul centre, click par 1st/2nd/3rd winner,
   kis ne kitni winning ki — poori detail sheet (server scoreboard). */
function winnersCupHtml(){const d=window._gData||{};const sb=(d.scoreboard||[])[0];
 const medal=r=>r===1?'🥇':r===2?'🥈':r===3?'🥉':'#'+r;
 if(!sb)return `<div class="rk-pop"><div class="rk-crown">🏆</div><div class="rk-title">Winners</div><p class="rk-empty">Abhi koi round finish nahi hua — pehle winners yahan 1st / 2nd / 3rd ke saath aayenge.</p></div>`;
 const wins=sb.winners||[];
 const row=x=>`<div class="rk-row cup-row rank-${x.rank}">
  <span class="rk-rank">${medal(x.rank)}</span>${avatarHtml(x,'avatar rk-av')}
  <span class="rk-who"><b>${esc(x.name)}</b><small>ID: ${esc(x.displayId||'—')} • ${x.rank===1?'1st':x.rank===2?'2nd':x.rank===3?'3rd':x.rank+'th'} position</small>
  <small>Bet ${Number(x.bet||0).toLocaleString()} • Net ${x.net>=0?'+':''}${Number(x.net||0).toLocaleString()} • 🪙 Total ${fmtBal(x.balance)}</small></span>
  <span class="rk-coins part-win">+${Number(x.pay||0).toLocaleString()}<small>coins won</small></span></div>`;
 const week=((d.ranking||{}).thisWeek||{}).top||[];
 return `<div class="rk-pop" id="cup-pop"><div class="rk-crown">🏆</div>
 <div class="rk-title">Winners</div>
 <p class="rk-sub">${esc(sb.result?sb.result.label:'')} x${sb.result?sb.result.mult:''} • Round ${String(sb.result&&sb.result.roundNo||'—').padStart(4,'0')} • ${esc(sb.datePk||'')} ${esc(sb.timePk||'')} PKT<br>
 Players ${sb.players||0} • Total Bet ${Number(sb.totalBet||0).toLocaleString()} • Total Win ${Number(sb.totalPay||0).toLocaleString()} coins</p>
 <div class="rk-list">${wins.length?wins.map(row).join(''):'<p class="rk-empty">Is round mein koi winner nahi tha.</p>'}</div>
 ${week.length?`<h3 class="cup-week">🏅 This Week Top Winners</h3><div class="rk-list">${week.slice(0,10).map(x=>row({...x,pay:x.coins,bet:x.bet,net:(x.coins||0)-(x.bet||0)}))}</div>`:''}
 </div>`;}
window.openWinnersCup=async()=>{sheet(winnersCupHtml());
 try{const d=await api('/api/games/'+(game||'greedy'));if(d){window._gData=d;const el=$('cup-pop');if(el)el.outerHTML=winnersCupHtml();else sheet(winnersCupHtml());}}catch(e){}};
window.openParticipation=()=>{sheet(participationHtml());
 clearInterval(window._partTimer);window._partTimer=setInterval(()=>{
  const el=$('part-pop');if(!el){clearInterval(window._partTimer);return;}
  const h=participationHtml();if(el._h!==h){el.outerHTML=h;const n=$('part-pop');if(n)n._h=h;}},4000);}; /* v252 lag */
window.greedyHelp=()=>sheet(`<h2>🍎 Lucky Fruits</h2><p class="hint">Chip chunein (5k, 3k, 1k, 500, 100), neeche gold pad par tap karke bet taiyaar karein, phir Bet dabayein — bet confirm hogi, phir light ring par ghoomegi aur result aayega.<br><br><b>Payout:</b> BAR x30. Bada Watermelon x12, chhota Watermelon x2. Bada Lemon x8, chhota Lemon x2. Bada Banana x6, chhota Banana x2. Bada Apple x3, chhota Apple x2.<br><b>Lucky:</b> chhota Lucky aaye to kul 2 spin, bada Lucky aaye to kul 3 spin — final fruit tile ke hisaab se payout milega.<br><br>Sirf BAR par bet zyada se zyada 60,000 coins — baaki sab pads par jitni chaaho bet allow hai. Ek round mein winning zyada se zyada 6,00,000 coins milegi. Result server par pehle se locked — Anti-Cheat ON 🛡</p>`);
window.fruitHelp=()=>sheet(`<h2>🍉 Greedy Fruit</h2><p class="hint">Chip chunein (100, 500, 1K, 2K, 5K, 10K), neeche Watermelon / 77 / Plum par tap karke bet taiyaar karein, phir Bet dabayein — bet confirm hogi, phir wheel ghoomega aur result centre mein aayega. Watermelon x2, 77 x8, Plum x2. Payout bilkul item wala multiplier. Result server par pehle se locked — Anti-Cheat ON 🛡</p>`);
window.greedyList=()=>{const d=window._gData;const mine=d?(d.bets||[]).filter(b=>me&&b.userId===me.id):[];
 const hist=d?(d.history||[]).slice(0,8):[];
 sheet(`<h2>☰ My Bets — This Round</h2>${mine.length?mine.map(b=>`<p class="hint">${esc(b.choice)} — ${Number(b.amount).toLocaleString()} coins</p>`).join(''):'<p class="hint">Is round mein abhi koi bet nahi lagi.</p>'}
 <h3>Latest Results</h3>${hist.length?hist.map(h=>`<p class="hint">Round ${String(h.result.roundNo||'—').padStart(4,'0')} — ${esc(h.result.label)} x${h.result.mult}${h.result.x2?' (x2 tile!)':''}${h.result.lucky?' (Lucky!)':''}</p>`).join(''):'<p class="hint">Abhi koi result nahi.</p>'}`);};
/* v187 Koni: jeet ka result bilkul Greedy centre mein.
   v189 Koni: centre result pure 7 second (6 wala override), taake
   1st/2nd/3rd profile aur jeete coins saaf dikhein. Baaki sab theek.
   Uske andar 1st / 2nd / 3rd position — jis bande ne jitne coins jeete,
   DP + naam + jeete coins ke saath centre mein nazar aayein. */
function greedyCentreResult(d){const pays=d.payouts||[];
 const myPay=pays.filter(x=>me&&x.userId===me.id).reduce((a,x)=>a+(x.pay||0),0);
 const myBet=pays.filter(x=>me&&x.userId===me.id).reduce((a,x)=>a+(x.amount||0),0);
 return centrePodiumHtml(d,myBet,myPay,
  `<small class="gcr-kicker">${d.result.lucky?((d.result.luckyKind==='big'?'Big Lucky':d.result.luckyKind==='small'?'Small Lucky':'Lucky')+' Result'):'Winning Result'}</small>
 <div class="gcr-top"><div class="gcr-fruit">${greedyItemHtml(d.result.key,'gl-centre-item')}${d.result.x2?'<small class="x2-badge big">x2</small>':''}</div>
 <b class="gcr-label">${esc(d.result.label)} <span>x${d.result.mult}</span></b></div>`);} /* v430: chhota tile sirf x2, bada pad wala — result par asal payout multiplier hi dikhe */
/* v190 Koni: TEENO games mein same tabdeeli — jeet ka result bilkul
   centre mein pure 7 second, 1st/2nd/3rd profile + jeete coins.
   Greedy ka centre podium hi Supercar/Football mein bhi chalega. */
function centrePodiumHtml(d,myBet,myPay,topHtml){
 const w=[...(d.winners||[])].sort((a,b)=>(a.rank||99)-(b.rank||99)).slice(0,3);
 const byRank=r=>w.find(x=>x.rank===r)||w[r-1];
 const pod=r=>{const x=byRank(r);const lbl=r===1?'1st':r===2?'2nd':'3rd';
  return `<div class="gcr-pod rank-${r}"><i class="gcr-rank">${lbl}</i>${x?`${avatarHtml(x,'avatar gcr-pod-av')}<b class="gcr-pod-name">${esc(x.name)}</b><span class="gcr-pod-coins">🪙 +${Number(x.pay||0).toLocaleString()}</span>`:'<span class="gcr-pod-empty">—</span><b class="gcr-pod-name gcr-none">No winner</b><span class="gcr-pod-coins gcr-none">🪙 0</span>'}</div>`;};
 const _mine=(d.payouts||[]).filter(x=>me&&x.userId===me.id);
 const _byChoice={};_mine.forEach(x=>{_byChoice[x.choice]=(_byChoice[x.choice]||0)+(x.amount||0);});
 const _betLine=Object.entries(_byChoice).map(([k,v])=>esc(k)+' '+Number(v).toLocaleString()).join(' • ');
 /* v423 Khan hisaab saaf: jeet wali bet x likha multiplier = won coins
    (bada Apple 30,000 x3 = +90,000; chhota Apple x2 = +60,000), saath total bet aur net bhi — kata
    hua 'Your bet: apple 30,000 • water…' wala confusion khatam. */
 const _winBet=_mine.filter(x=>x.choice===d.result.key).reduce((a,x)=>a+(x.amount||0),0);
 const _mult=Number(d.result.mult||0),_rawWin=_winBet*_mult,_net=myPay-myBet;
 const _calc=(_winBet&&_mult)?esc(d.result.label)+' '+_winBet.toLocaleString()+' × x'+_mult+' = +'+_rawWin.toLocaleString()+(_rawWin>myPay?' (max win cap)':''):'';
 return `${topHtml}
 <div class="gcr-podium">${pod(2)}${pod(1)}${pod(3)}</div>
 ${myBet?`<span class="gcr-win">${myPay?'You won +'+myPay.toLocaleString()+' coins'+(_calc?'<br><small>'+_calc+'</small>':''):'Your bet: '+_betLine+' — Better luck next round'}<br><small>Total bet '+myBet.toLocaleString()+' • Net '+(_net>=0?'+':'−')+Math.abs(_net).toLocaleString()+'</small>${!(d.winners||[]).length?' • No winner on '+esc(d.result.label):''}</span>`:''}`;}
function wheelCentreResult(d,g){const pays=d.payouts||[];
 const myPay=pays.filter(x=>me&&x.userId===me.id).reduce((a,x)=>a+(x.pay||0),0);
 const myBet=pays.filter(x=>me&&x.userId===me.id).reduce((a,x)=>a+(x.amount||0),0);
 const idx=Math.max(0,WHEEL_MULT.indexOf(d.result.baseMult||d.result.mult));
 return centrePodiumHtml(d,myBet,myPay,
  `<small class="gcr-kicker">Winning Result</small>
 <div class="gcr-top"><div class="gcr-fruit gcr-wheel-art">${g==='football'?`<img class="gcr-wheel-img" src="/assets/bunty-${BUNTY_CREST[d.result.key]||'psg'}.webp?v=467" alt="">`:(g==='supercar'||g==='redcar')?`<img class="gcr-wheel-img" src="/assets/supercar-${SUPER_LOGO[d.result.key]||'vw'}.webp?v=467" alt="">`:wheelImg(g,idx,'gcr-wheel-img')}</div>
 <b class="gcr-label">${esc(d.result.label)} <span>x${d.result.mult}</span></b></div>`);}

function greedyResultSheet(d){
 /* v429 Khan: winning profile/score centre ya upar nahi — video ki
    tarah Greedy board ke BILKUL NEECHE result sheet mein aayega.
    Ek hi podium (1st/2nd/3rd DP+naam+coins) + pura hisaab yahin. */
 return `<div class="gr-head"><span class="gr-remaining">Result</span>
  <span class="gr-round">Round ${String(d.roundNo||(d.result&&d.result.roundNo)||0).padStart(4,'0')}</span><span class="gr-head-spacer"></span></div>
 <div class="gr-below-winner">${greedyCentreResult(d)}</div>`;}
const WHEEL_MULT=[2,5,8,18,20,30,50,66,88,100]; /* v421 purane Supercar/Football multiplier restore */
const WHEEL_IMG={supercar:['entry/blue-supercar','entry/red-supercar','entry/pink-car','themes/fire-supercar','themes/blue-supercar','gifts/supercar-beauty','gifts/wild-speed','entry/blue-supercar','entry/red-supercar','themes/fire-supercar'],
 football:['wheel/football-ball','wheel/football-trophy','wheel/football-boot','wheel/football-stadium','football-center','wheel/football-ball','wheel/football-trophy','wheel/football-boot','wheel/football-stadium','football-center']};
function wheelImg(g,i,cls){return `<img class="${cls||''}" src="https://sahil-khan-assets.pages.dev/assets/${WHEEL_IMG[g][i%10]}.webp" alt="" loading="lazy">`;}

/* v445 Khan approved Bunty Football (demo v4): exact approved board
   tasveer par asal dynamic balance/timer/bet/total/history/REPEAT.
   Red circle outer crest ke exact centre par ghoomta hai, bet number
   X nishan ke centre neeche, TOTAL ek side, sab andar — bahar nahi.
   Pattern control (Winning%/10% sakht/50% randomised), payout bet x
   multiplier aur 1st/2nd/3rd podium board ke neeche waisa hi hai. */
const BUNTY_CREST={x2:'psg',x5:'bayern',x8:'manu',x18:'eagle',x66:'eagleshield',x50:'gshield',x100:'redeagle',x88:'greencrest',x30:'qadsia',x20:'alhilal'};
/* v462: [key, x-label exact pixel centre %, y %] board 900x1194 naap.
   TOTAL 0 pill sab khatam — sirf apna bet pill chota, usi x ke
   bilkul centre neeche nazar aayega, baaki board saaf. */
const BUNTY_CELLS=[['x2',45.11,22.45],['x5',55.22,22.45],['x8',44.83,30.78],['x18',56.17,30.78],['x66',43.11,39.07],['x50',57.06,39.07],['x100',41.89,47.78],['x88',57.11,47.78],['x30',43.22,56.53],['x20',57.11,56.65]];
const BUNTY_RING=[[543,186],[708,214],[851,306],[939,449],[968,571],[955,714],[874,838],[732,941],[544,988],[356,941],[211,841],[139,717],[121,571],[149,444],[240,308],[386,214]];
const BUNTY_WINRING={x2:3,x5:1,x8:10,x18:11,x66:12,x50:4,x100:0,x88:8,x30:5,x20:6};
function buntyBoard(){
 const cells=BUNTY_CELLS.map(([k,mx,y],i)=>{const left=i%2===0;
  return `<button class="bunty-cell" style="left:${left?11:50}%;top:${y-4}%;width:39%;height:8%" onclick="stageBet('${k}')" aria-label="Bet ${k}"></button>
  <span class="bunty-mypill" data-amt="${k}" style="left:${mx}%;top:${y+2.65}%"><i></i><span data-amt="${k}">0</span></span>`;}).join('');
 const chips=[100,500,1000,5000,10000].map((c,i)=>`<button class="bunty-chipframe ${gState.chip===c?'on':''}" data-chip="${c}" style="left:${1.2+i*19.76}%" onclick="setChip(${c})" aria-label="Chip ${c}"><span class="bunty-chip c${c}">${c>=1000?(c/1000)+'K':c}</span></button>`).join('');
 return `<div class="greedy-frame bunty-frame"><div class="bunty-wrap">
  <img class="bunty-bg" src="/assets/bunty-board.webp?v=467" alt="Bunty Football" fetchpriority="high" decoding="async">
  <button class="bunty-topbtn" style="left:1%" onclick="buntyBack()" aria-label="Back"></button>
  <button class="bunty-topbtn" style="left:11%" onclick="openLeaderboard()" aria-label="Players rank"></button>
  <button class="bunty-topbtn" style="left:81%" onclick="buntyHelp()" aria-label="Help"></button>
  <button class="bunty-topbtn" style="left:91%" onclick="greedySoundToggle(this)" aria-label="Sound"></button>
  <div class="bunty-balance"><span>Balance</span><b>${coinIc()} <span id="g-balance">${gameCoins()}</span> &gt;&gt;</b></div>
  <div class="bunty-stage"><span id="g-stage">Select stage</span></div>
  <div class="bunty-timer"><span id="g-clock">30</span></div>
  ${cells}
  <div class="bunty-ring" id="bunty-ring" hidden></div>
  <button class="bunty-repeat" onclick="buntyRepeat()" aria-label="Repeat bet"></button>
  <div class="bunty-invest"><span class="bunty-no" id="bunty-no">NO.—</span>
   <span class="bunty-inv-l">Total invest: <b id="bunty-totalinvest">0</b></span>
   <span class="bunty-inv-r">My invest: <b id="bunty-myinvest">0</b></span></div>
  <div class="history-strip bunty-history" id="g-history"></div>
  ${chips}
  <div id="g-result" hidden></div><div id="g-live-dps" class="live-dps" hidden></div>
  <div id="g-chips" hidden></div><div id="g-centre-result" class="greedy-centre-result bunty-centre-result" hidden aria-live="polite"></div>
 </div><div id="g-result-sheet" class="greedy-result-sheet" hidden></div></div>`;}
window.buntyBack=()=>{if(window._roomKept&&room)returnRoom();else go('home');};
window.buntyHelp=()=>sheet(`<h2>⚽ Bunty Football</h2><p class="hint">Chip chunein (100, 500, 1K, 5K, 10K), phir board par club / X par tap karein — bet foran lag jayegi. <b>REPEAT</b> dabane se wahi bet dobara lagegi.<br><br>Laal circle ghoom kar jis club par rukega wahi result hai: X2, X5, X8, X18, X50, X66, X88, X100, X30, X20. Payout = bet × multiplier. Result server par pehle se locked — Anti-Cheat ON 🛡</p>`);
window.buntyRepeat=()=>{if(gameBetLocked())return toast('Bet lock ho gayi — next round ka wait karein');
 const cur=Object.entries(gState.myBets||{}).filter(([,a])=>a>0);
 const entries=cur.length?cur:(window._buntyLast||[]);
 if(!entries.length)return toast('Pehle bet lagao, phir REPEAT dabao');
 gameSnd('coin');entries.forEach(([choice,amount])=>queueBet('football',choice,amount));};
function buntyRingAt(i,pulse){const r=$('bunty-ring');if(!r)return;const c=BUNTY_RING[((i%16)+16)%16];
 r.hidden=false;r.style.left=(c[0]/1089*100)+'%';r.style.top=(c[1]/1445*100)+'%';
 r.classList.toggle('pulse',!!pulse);}
function buntySpinTo(key,done){const target=BUNTY_WINRING[key]??3;
 const start=gState.buntyRing||0;const steps=32+(((target-start)%16)+16)%16;
 const t0=performance.now(),dur=6500;let shown=-1;gameSnd('spin');
 function frame(now){const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,2.2);
  const n=p>=1?steps:Math.floor(e*steps);
  if(n!==shown){shown=n;gState.buntyRing=(start+n)%16;buntyRingAt(gState.buntyRing,p>=1);if(p<0.98)tickSnd(false);}
  if(p<1&&view==='games'&&game==='football')requestAnimationFrame(frame);
  else{gState.buntyRing=target;buntyRingAt(target,true);tickSnd(true);if(done&&view==='games')done();}}
 requestAnimationFrame(frame);}

/* v454 Khan approved Supercar demo: exact purple board tasveer par
   asal dynamic round/balance/earnings/timer/bet/history/Repeat.
   Red circle outer logo ke exact centre par ghoomta hai, bet pill
   x nishan ke centre neeche, chips 100/500/2K/10K photo walay.
   Pattern control, payout bet x multiplier, podium upar centre. */
const SUPER_LOGO={x2:'vw',x5:'bmw',x8:'merc',x18:'porsche',x66:'ferrari',x50:'lambo',x100:'rolls',x88:'maybach',x30:'maserati',x20:'bugatti'};
/* v461 Khan Supercar bet pill chota centre: x label ke exact
   centre pixel naap board tasveer se (purane y neeche drift
   karte thay, pill x se door aur ek doosre par chadh raha tha).
   Pill ab har x ke bilkul centre neeche, chota size, overlap nahi. */
const SUPER_CELLS=[['x2',45.05,30.29],['x5',54.63,30.29],['x8',45.14,38.11],['x18',55.88,38.11],['x66',43.75,45.99],['x50',55.88,45.99],['x100',43.10,54.00],['x88',55.93,54.00],['x30',43.70,62.15],['x20',55.93,62.15]];
const SUPER_WINRING={x2:9,x5:1,x8:2,x18:7,x66:12,x50:4,x100:0,x88:8,x30:5,x20:6};
function supercarBoard(){
 const cells=SUPER_CELLS.map(([k,mx,y],i)=>{const left=i%2===0;
  return `<button class="super-cell" style="left:${left?18:50}%;top:${y-4.0}%;width:32%;height:8.0%" onclick="stageBet('${k}')" aria-label="Bet ${k}"></button>
  <span class="super-mypill" data-amt="${k}" style="left:${mx}%;top:${y+2.55}%"><i></i><span data-amt="${k}">0</span></span>`;}).join('');
 const chips=[100,500,2000,10000].map((c,i)=>`<button class="super-chipframe ${gState.chip===c?'on':''}" data-chip="${c}" style="left:${[12.56,33.02,53.53,73.95][i]}%" onclick="setChip(${c})" aria-label="Chip ${c}"></button>`).join('');
 return `<div class="greedy-frame super-frame"><div class="super-wrap">
  <img class="super-bg" src="/assets/supercar-board.webp?v=467" alt="Supercar" fetchpriority="high" decoding="async">
  <button class="super-topbtn" style="left:2%" onclick="buntyBack()" aria-label="Back"></button>
  <button class="super-topbtn" style="left:15%" onclick="greedySoundToggle(this)" aria-label="Sound"></button>
  <button class="super-topbtn" style="left:76%" onclick="supercarList()" aria-label="My bets list"></button>
  <button class="super-topbtn" style="left:89%" onclick="supercarHelp()" aria-label="Help"></button>
  <div class="super-round">Today's Round <span id="super-roundno">—</span></div>
  <div class="super-balance"><span>Balance</span><b>${coinIc()} <span id="g-balance">${gameCoins()}</span></b></div>
  <div class="super-earnings"><span>Today's Earnings</span><b>${coinIc()} <span id="super-earn">0</span></b></div>
  <button class="super-rank" onclick="openLeaderboard()" aria-label="Players rank"></button>
  <div class="super-timer"><span id="g-clock">30</span></div>
  <span id="g-stage" hidden>Select stage</span>
  ${cells}
  <div class="super-ring" id="super-ring" hidden></div>
  <button class="super-repeat" onclick="supercarRepeat()" aria-label="Repeat bet"></button>
  <div class="history-strip super-history" id="g-history"></div>
  ${chips}
  <div id="g-result" hidden></div><div id="g-live-dps" class="live-dps" hidden></div>
  <div id="g-chips" hidden></div><div id="g-centre-result" class="greedy-centre-result super-centre-result" hidden aria-live="polite"></div>
 </div><div id="g-result-sheet" class="greedy-result-sheet" hidden></div></div>`;}
window.supercarRepeat=()=>{if(gameBetLocked())return toast('Bet lock ho gayi — next round ka wait karein');
 const cur=Object.entries(gState.myBets||{}).filter(([,a])=>a>0);
 const entries=cur.length?cur:(window._supercarLast||[]);
 if(!entries.length)return toast('Pehle bet lagao, phir Repeat dabao');
 gameSnd('coin');entries.forEach(([choice,amount])=>queueBet('supercar',choice,amount));};
function superRingAt(i,pulse){const r=$('super-ring');if(!r)return;
 const a=(-90+(((i%16)+16)%16)*22.5)*Math.PI/180;
 r.hidden=false;r.style.left=((360+262*Math.cos(a))/720*100)+'%';r.style.top=((485+262*Math.sin(a))/1050*100)+'%';
 r.classList.toggle('pulse',!!pulse);}
function superSpinTo(key,done){const target=SUPER_WINRING[key]??9;
 const start=gState.superRing||0;const steps=48+(((target-start)%16)+16)%16;
 const t0=performance.now(),dur=6500;let shown=-1;gameSnd('spin');try{playFx('car');}catch(_){}
 function frame(now){const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,2.2);
  const n=p>=1?steps:Math.floor(e*steps);
  if(n!==shown){shown=n;gState.superRing=(start+n)%16;superRingAt(gState.superRing,p>=1);if(p<0.98)tickSnd(false);}
  if(p<1&&view==='games'&&game==='supercar')requestAnimationFrame(frame);
  else{gState.superRing=target;superRingAt(target,true);tickSnd(true);if(done&&view==='games')done();}}
 requestAnimationFrame(frame);}

/* v466 Khan approved red Supercar Greedy demo v11 — Fruit ki jagah.
   Board code-built demo geometry par: logo+X group exact centre,
   bet pill har X alag colour centre neeche, boundary 3D badge,
   red circle badge exact centre, winning side card +0 centre,
   podium centre, chips 100/500/1K/5K/10K, REPEAT, history. */
const RED_CELLS=[['x2','vw',34.03,26.90],['x5','bmw',62.00,26.90],['x8','merc',34.03,38.36],['x18','porsche',65.97,38.36],['x66','ferrari',34.03,49.81],['x50','lambo',65.97,49.81],['x100','rolls',34.03,61.27],['x88','maybach',65.97,61.27],['x30','maserati',34.03,72.73],['x20','bugatti',62.00,72.73]]; /* y board-box % (demo 368..736) */
const RED_COL={x2:'#00a651',x5:'#1976d2',x8:'#7b1fa2',x18:'#f57c00',x66:'#d81b60',x50:'#00897b',x100:'#3949ab',x88:'#c2189b',x30:'#689f38',x20:'#0097a7'};
const RED_RING=['bugatti','bmw','merc','vw','lambo','porsche','maybach','maserati','rolls','bmw','porsche','ferrari','lambo','merc','porsche','vw'];
const RED_WINRING={x2:15,x5:1,x8:2,x18:5,x66:11,x50:4,x100:8,x88:6,x30:7,x20:0};
function redVoice(msg){if(localStorage.getItem('sk_sound')==='off')return;
 try{const u=new SpeechSynthesisUtterance(msg);u.lang='en-US';u.rate=1.0;u.pitch=.95;u.volume=.95;
  speechSynthesis.cancel();speechSynthesis.speak(u);}catch(_){}}
function redBetSnd(key){if(localStorage.getItem('sk_sound')==='off')return;
 try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended')audioCtx.resume();
  const idx=Math.max(0,RED_CELLS.findIndex(c=>c[0]===key)),base=880*Math.pow(2,idx/12),t=audioCtx.currentTime;
  [[base,0,.07,'square',.08],[base*1.5,.05,.14,'sine',.1]].forEach(([f,at,dur,type,vol])=>{
   const o=audioCtx.createOscillator(),gn=audioCtx.createGain();o.type=type;o.frequency.setValueAtTime(f,t+at);
   gn.gain.setValueAtTime(.0001,t+at);gn.gain.exponentialRampToValueAtTime(vol,t+at+.015);
   gn.gain.exponentialRampToValueAtTime(.0001,t+at+dur);o.connect(gn).connect(audioCtx.destination);
   o.start(t+at);o.stop(t+at+dur+.03);});}catch(_){}}
function paintRedWinning(d){const el=$('red-winning');if(!el)return;
 const w=(d&&d.winners)||[];const total=w.reduce((a,x)=>a+(x.pay||0),0);
 if(!d||!d.result||!w.length){el.innerHTML=`<div class="red-win-head"><span>TOTAL</span><b>WINNING</b></div><div class="red-win-zero">+0</div>`;return;}
 el.innerHTML=`<div class="red-win-head"><span>TOTAL</span><b>WINNING</b></div>
  <div class="red-win-total">+${total.toLocaleString()}</div><div class="red-win-coins">coins</div>
  <div class="red-win-rows">${w.slice(0,3).map(x=>`<div class="red-win-row"><i>${x.rank===1?'1st':x.rank===2?'2nd':'3rd'}</i><span>${esc(x.name)}</span><b>+${Number(x.pay||0).toLocaleString()}</b></div>`).join('')}</div>`;}
function redBoard(){
 const badges=RED_RING.map((n,i)=>{const a=(-90+i*22.5)*Math.PI/180;
  const x=(360+288*Math.cos(a))/720*100,y=(545+288*Math.sin(a)-152)/803*100;
  return `<span class="red-badge" style="left:${x}%;top:${y}%"><img src="/assets/supercar-${n}.webp?v=467" alt="" decoding="async"></span>`;}).join('');
 const cells=RED_CELLS.map(([k,logo,x,y],i)=>`<button class="red-cell" style="left:${i%2?50:8}%;top:${y-3.6}%;width:42%;height:7.2%" onclick="stageBet('${k}')" aria-label="Bet ${k}"></button>
  <span class="red-group ${k==='x8'?'red-group-merc':''}" style="left:${x}%;top:${y-(i<2?.5:2.24)}%"><span class="red-logo"><img src="/assets/supercar-${logo}.webp?v=467" alt="" decoding="async"></span><b>${k.toUpperCase()}</b></span>
  <span class="red-mypill" data-amt="${k}" style="left:${x}%;top:${y+(i<2?3.74:3.36)}%;--bc:${RED_COL[k]}"><i>$</i><span data-amt="${k}">0</span></span>`).join('');
 const chips=[100,500,1000,5000,10000].map((c,i)=>`<button class="red-chipframe ${gState.chip===c?'on':''}" data-chip="${c}" style="left:${[10,30,50,70,90][i]}%" onclick="setChip(${c})" aria-label="Chip ${c}"><span class="red-chip rc${c}">${c>=1000?(c/1000)+'K':c}</span></button>`).join('');
 return `<div class="greedy-frame red-frame"><div class="red-wrap">
  <div class="red-header">
   <button class="red-iconbtn" style="left:6.67%" onclick="buntyBack()" aria-label="Back">‹</button>
   <button class="red-iconbtn red-people" style="left:16.39%" onclick="openLeaderboard()" aria-label="Players rank">👥</button>
   <div class="red-balance"><span>Balance</span><b>${coinIc()} <span id="g-balance">${gameCoins()}</span> &gt;&gt;</b></div>
   <button class="red-iconbtn" style="left:80.83%" onclick="redHelp()" aria-label="Help">?</button>
   <button class="red-iconbtn" style="left:91.94%" onclick="greedySoundToggle(this)" aria-label="Sound">🔊</button>
  </div>
  <div class="red-winning" id="red-winning"><div class="red-win-head"><span>TOTAL</span><b>WINNING</b></div><div class="red-win-zero">+0</div></div>
  <div class="red-timer"><span id="g-clock">30</span></div>
  <span id="g-stage" hidden>Select stage</span>
  <div class="red-board"><div class="red-inner"></div>${badges}${cells}
   <div class="red-ring" id="red-ring" hidden></div>
   <div class="red-stop" id="red-stop" hidden>STOP SELECTION</div>
  </div>
  <button class="red-repeat" onclick="redRepeat()" aria-label="Repeat bet">REPEAT</button>
  <div class="red-no" id="red-roundno">NO.—</div>
  <div class="history-strip red-history" id="g-history"></div>
  <div class="red-tray">${chips}</div>
  <div id="g-result" hidden></div><div id="g-live-dps" class="live-dps" hidden></div>
  <div id="g-chips" hidden></div><div id="g-centre-result" class="greedy-centre-result red-centre-result" hidden aria-live="polite"></div>
 </div><div id="g-result-sheet" class="greedy-result-sheet" hidden></div></div>`;}
window.redHelp=()=>sheet(`<h2>🏎️ Red Supercar Greedy</h2><p class="hint">Chip chunein (100, 500, 1K, 5K, 10K), phir board par logo / X par tap karein — bet foran centre mein lagegi, har X ka apna colour aur sound hai. <b>REPEAT</b> dabane se wahi bet dobara lagegi.<br><br>Laal circle ghoom kar jis logo par rukega wahi result hai: X2, X5, X8, X18, X50, X66, X88, X100, X30, X20. Payout = bet × multiplier. Winning side par total winning aur 1st/2nd/3rd hissa dikhega. Result server par pehle se locked — Anti-Cheat ON 🛡</p>`);
window.redRepeat=()=>{if(gameBetLocked())return toast('Bet lock ho gayi — next round ka wait karein');
 const cur=Object.entries(gState.myBets||{}).filter(([,a])=>a>0);
 const entries=cur.length?cur:(window._redcarLast||[]);
 if(!entries.length)return toast('Pehle bet lagao, phir REPEAT dabao');
 entries.forEach(([choice,amount])=>{redBetSnd(choice);queueBet('redcar',choice,amount);});};
function redRingAt(i,pulse){const r=$('red-ring');if(!r)return;
 const a=(-90+(((i%16)+16)%16)*22.5)*Math.PI/180;
 r.hidden=false;r.style.left=((360+288*Math.cos(a))/720*100)+'%';r.style.top=((545+288*Math.sin(a)-152)/803*100)+'%';
 r.classList.toggle('pulse',!!pulse);}
function redSpinTo(key,done){const target=RED_WINRING[key]??15;
 const start=gState.redRing||0;const steps=48+(((target-start)%16)+16)%16;
 const t0=performance.now(),dur=6500;let shown=-1;gameSnd('spin');try{playFx('car');}catch(_){}
 function frame(now){const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,2.2);
  const n=p>=1?steps:Math.floor(e*steps);
  if(n!==shown){shown=n;gState.redRing=(start+n)%16;redRingAt(gState.redRing,p>=1);if(p<0.98)tickSnd(false);}
  if(p<1&&view==='games'&&game==='redcar')requestAnimationFrame(frame);
  else{gState.redRing=target;redRingAt(target,true);tickSnd(true);if(done&&view==='games')done();}}
 requestAnimationFrame(frame);}

function wheelBoard(g){const cols=g==='football'?['#15803d','#eab308','#1d4ed8','#dc2626','#16a34a','#f59e0b','#0284c7','#15803d','#7c3aed','#b91c1c']
 :['#38bdf8','#a78bfa','#f472b6','#fbbf24','#60a5fa','#22d3ee','#c084fc','#fb7185','#facc15','#818cf8'];
 const grad=cols.map((c,i)=>`${c} ${i*36}deg ${(i+1)*36}deg`).join(',');
 const labels=WHEEL_MULT.map((m,i)=>{const a=(i*36+18)*Math.PI/180;
  const x=50+Math.sin(a)*38.5,y=50-Math.cos(a)*38.5;
  return `<span class="wheel-label" data-key="x${m}" style="left:${x}%;top:${y}%"><span class="wheel-label-in">
   <img src="https://sahil-khan-assets.pages.dev/assets/${WHEEL_IMG[g][i]}.webp" alt="" loading="lazy"><b>x${m}</b>${g==='supercar'?`<small class="seg-amt" data-amt="x${m}">0</small>`:''}</span></span>`;}).join('');
 const lights=Array.from({length:20},(_,i)=>{const a=i*18*Math.PI/180;
  return `<i class="rim-light" style="left:${50+Math.sin(a)*49}%;top:${50-Math.cos(a)*49}%;animation-delay:${(i%2)*.45}s"></i>`;}).join('');
 return `<div class="greedy-frame wheel-frame ${g}">${gameTopBar()}<button class="g-side-lb" onclick="openLeaderboard()" aria-label="Leaderboard" title="Leaderboard">🏆<small>Rank</small></button>
 ${g==='football'?`<h2 class="wheel-title">${wheelImg(g,0,'wheel-title-img')} Bounty Football</h2>`:''}
 <div class="wheel-wrap ${g==='supercar'?'wheel-tap':''}" ${g==='supercar'?'onclick="wheelTap(event)"':''}><div class="wheel-pointer"></div>
 <div class="bigwheel" id="g-wheel" style="background:conic-gradient(${grad})"></div>
 <div class="wheel-shine"></div><div class="wheel-labels" id="g-wheel-labels">${labels}</div>
 <div class="wheel-rim">${lights}</div>
 <div class="wheel-hub"><img loading="lazy" decoding="async" class="wheel-center-img" src="https://sahil-khan-assets.pages.dev/assets/${g==='football'?'football':'supercar'}-center.webp" alt="">
 <div class="hub-timer"><div id="g-clock">30</div><small id="g-stage">Select stage</small></div></div><div id="g-centre-result" class="greedy-centre-result wheel-centre-result" hidden aria-live="polite"></div></div>
 <div id="g-result"></div><div id="g-live-dps" class="live-dps" hidden></div>${g==='football'?'<div class="wheel-opts" id="g-opts"></div>':''}<div id="g-chips"></div>
 ${g==='supercar'?`<div class="greedy-bottombar">
  <button class="gb-btn" onclick="supercarHelp()" aria-label="Help" title="Help">?</button>
  <button class="gb-btn" onclick="openLeaderboard()" aria-label="Rank" title="Rank">🏅</button>
  <div class="history-strip" id="g-history"></div>
  <button class="gb-btn" onclick="supercarList()" aria-label="My bets list" title="My bets">☰</button>
  <button class="gb-btn" onclick="openLeaderboard()" aria-label="Winners trophy" title="Winners">🏆</button>
 </div>
 <div id="g-result-sheet" class="greedy-result-sheet" hidden></div>`
 :'<div class="history-strip" id="g-history"></div><div id="g-result-sheet" class="greedy-result-sheet" hidden></div>'}</div>`;}
window.supercarHelp=()=>sheet(`<h2>🏎️ Supercar</h2>
 <p class="hint">Chip chunein (100, 500, 2K ya 10K — default 100), phir board par <b>car logo / x par tap = bet lag gayi</b> (x2, x5, x8, x18, x20, x30, x50, x66, x88, x100). Dobara tap = dobara bet. <b>Repeat</b> = wahi bet dobara.<br><br>
 Laal circle outer logos ke centre par ghoom kar jis logo par rukega wahi result hai, phir jeet ka result upar centre mein dikhega (1st/2nd/3rd + jeete coins). Payout = bet × multiplier.
 Result server par pehle se locked hota hai — Anti-Cheat ON 🛡</p>`);
window.supercarList=()=>{const d=window._gData;const mine=d?(d.bets||[]).filter(b=>me&&b.userId===me.id):[];
 const hist=d?(d.history||[]).slice(0,8):[];
 sheet(`<h2>☰ My Bets — This Round</h2>${mine.length?mine.map(b=>`<p class="hint">${esc(b.choice)} — ${Number(b.amount).toLocaleString()} coins</p>`).join(''):'<p class="hint">Is round mein abhi koi bet nahi lagi.</p>'}
 <h3>Latest Results</h3>${hist.length?hist.map(h=>`<p class="hint">Round ${String(h.result.roundNo||'—').padStart(4,'0')} — ${esc(h.result.label)} x${h.result.mult}</p>`).join(''):'<p class="hint">Abhi koi result nahi.</p>'}`);};
function supercarResultSheet(d){const pays=d.payouts||[];
 const myPay=pays.filter(x=>me&&x.userId===me.id).reduce((a,x)=>a+(x.pay||0),0);
 const myBet=pays.filter(x=>me&&x.userId===me.id).reduce((a,x)=>a+(x.amount||0),0);
 const idx=Math.max(0,WHEEL_MULT.indexOf(d.result.baseMult||d.result.mult));
 return `<div class="gr-head"><span class="gr-remaining">Result</span>
  <span class="gr-round">Round ${String(d.roundNo||(d.result&&d.result.roundNo)||0).padStart(4,'0')}</span><span class="gr-head-spacer"></span></div>
 <div class="gr-result-car">${wheelImg('supercar',idx,'gr-car-img')}<b class="gr-car-mult">x${d.result.baseMult||d.result.mult}</b></div>
 <div class="gr-win-pill">${myPay?'+'+myPay.toLocaleString():'0'}</div>
 <p class="gr-participate">${myBet?(myPay?'🎉 You won '+myPay.toLocaleString()+' coins!':'Better luck next round 🍀'):'You did not participate in this round'}</p>
 <div class="gr-below-winner">${centrePodiumHtml(d,myBet,myPay,'<small class="gcr-kicker">🏆 1st / 2nd / 3rd Position</small>')}</div>
 <p class="anticheat-ok">🛡 Anti-Cheat ON • Result verified ✓</p>`;}
function wheelResultSheet(d,g){const pays=d.payouts||[];
 const myPay=pays.filter(x=>me&&x.userId===me.id).reduce((a,x)=>a+(x.pay||0),0);
 const myBet=pays.filter(x=>me&&x.userId===me.id).reduce((a,x)=>a+(x.amount||0),0);
 return `<div class="gr-head"><span class="gr-remaining">Result</span><span class="gr-round">Round ${String(d.roundNo||(d.result&&d.result.roundNo)||0).padStart(4,'0')}</span><span class="gr-head-spacer"></span></div>
 <div class="gr-below-winner">${wheelCentreResult(d,g)}</div>`;}
function setWheelAngle(deg){gState.wheelAngle=deg;
 const w=$('g-wheel'),l=$('g-wheel-labels');if(!w)return;
 w.style.transform=`rotate(${deg}deg)`;
 if(l){l.style.transform=`rotate(${deg}deg)`;
  l.querySelectorAll('.wheel-label-in').forEach(e=>e.style.transform=`rotate(${-deg}deg)`);}}
/* v190 Koni: teeno games ka ghoomna SLOW aur smooth, bilkul real —
   fake/fast nahi. Wheel ab 3 chakkar pure 7.2 second mein, dheere
   dheere natural slow hokar naram rukta hai (Greedy light jaisa). */
function spinWheelTo(idx,done){const start=gState.wheelAngle||0;
 const target=start+1080+((-(idx*36+18)-start)%360+360)%360;
 const t0=performance.now(),dur=7200;let lastSeg=-1;
 gameSnd('spin');if(game==='supercar'){try{playFx('car');}catch(_){}}
 function frame(now){const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,2.2); /* lambi naram deceleration — real wheel feel */
  const ang=start+(target-start)*e;setWheelAngle(ang);
  const seg=Math.floor(((ang%360)+360)%360/36);
  if(seg!==lastSeg){lastSeg=seg;if(p<0.98)tickSnd(false);}
  if(p<1&&view==='games')requestAnimationFrame(frame);
  else{setWheelAngle(target);tickSnd(true);if(done&&view==='games')done();}}
 requestAnimationFrame(frame);}
function winnersPodium(d){const w=d.winners||[];if(!w.length)return `<div class="win-banner">${esc(d.result.label)} wins x${d.result.mult}!<br>No winner this round</div>`;
 return `<div class="winner-podium"><div class="podium-title">🏆 ${esc(d.result.label)} x${d.result.mult}</div><div class="podium-when">📅 ${pkDate(d.result.at||Date.now())} • 🕐 ${pkTime(d.result.at||Date.now())}</div><div class="podium-row">${w.map(x=>`
  <div class="podium-card rank-${x.rank}"><div class="podium-rank">${x.rank===1?'🥇 1':x.rank===2?'🥈 2':'🥉 3'}</div>
  ${avatarHtml(x,'avatar podium-av')}<b>${esc(x.name)}</b><small>ID ${esc(x.displayId||'')} • Lv${x.level||0}</small>
  <span class="podium-coins">+${Number(x.pay).toLocaleString()} coins</span></div>`).join('')}</div>
  <small class="anticheat-ok">🛡 Anti-Cheat ON • Result verified ✓</small></div>`;}

function pkDate(ts){try{return new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',day:'2-digit',month:'short',year:'numeric'}).format(new Date(ts));}catch(e){return new Date(ts).toLocaleDateString();}}
function pkTime(ts){try{return new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true}).format(new Date(ts));}catch(e){return new Date(ts).toLocaleTimeString();}}
const GAME_META={greedy:{title:'Lucky Fruits',icon:'🍎'},redcar:{title:'Red Supercar Greedy',icon:'🏎️'},supercar:{title:'Supercar',icon:'🏎️'},football:{title:'Bunty Football',icon:'⚽'}};
function scoreboardHtml(d,g){const meta=GAME_META[g]||GAME_META.greedy,rows=(d.scoreboard||[]).slice(0,8);
 const head=`<div class="sb-panel-head"><b>🏆 ${meta.title} Scoreboard</b><button class="sb-close" onclick="toggleScoreboard(false)" aria-label="Close scoreboard">✕</button></div>
 <p class="sb-sub">Sab se zyada jeetne wala #1 upar • Date &amp; time (Pakistan)</p>`;
 if(!rows.length)return head+`<p class="sb-empty">Abhi koi round finish nahi hua — pehle winners yahan date/time ke saath aayenge.</p>`;
 return head+rows.map(h=>`<div class="sb-round">
  <div class="sb-head"><span>${g==='greedy'?(h.result.key==='bar'?barHtml('bar-small'):fruitHtml(h.result.key,'fruit-mini')):meta.icon} <b>${esc(h.result.label)} x${h.result.mult}</b></span>
  <span class="sb-when">📅 ${esc(h.datePk||pkDate(h.at))} • 🕐 ${esc(h.timePk||pkTime(h.at))}</span></div>
  <div class="sb-meta">Players ${h.players||0} • Bet ${Number(h.totalBet||0).toLocaleString()} • Win ${Number(h.totalPay||0).toLocaleString()} coins</div>
  ${(h.winners||[]).length?h.winners.map(x=>`<div class="sb-row rank-${x.rank}">
    <span class="sb-rank">${x.rank===1?'🥇 1':x.rank===2?'🥈 2':x.rank===3?'🥉 3':'#'+x.rank}</span>
    ${avatarHtml(x,'avatar sb-av')}
    <span class="sb-who"><b>${esc(x.name)}</b><small>ID ${esc(x.displayId||'')} • Lv${x.level||0}${x.vip?' • VIP'+x.vip:''}${x.svip?' • SVIP'+x.svip:''}</small></span>
    <span class="sb-coins"><b>Win +${Number(x.pay).toLocaleString()}</b><small>🪙 Total ${fmtBal(x.balance)} • Bet ${Number(x.bet||x.amount||0).toLocaleString()} • Net ${x.net>=0?'+':''}${Number(x.net||0).toLocaleString()}</small></span>
   </div>`).join(''):'<p class="sb-empty">Is round mein koi winner nahi</p>'}
 </div>`).join('');}
window.openLeaderboard=()=>{const d=window._gData,g=game||'greedy';
 sheet(`<div class="g-lb-sheet"><h2>🏆 ${(GAME_META[g]||GAME_META.greedy).title} Leaderboard</h2>
 <p class="g-lb-sub">Winners • Win • Date &amp; Time (Pakistan)</p>
 ${d?miniScoreboardHtml(d,g):'<p class="mini-sb-empty">Loading winners…</p>'}</div>`);};
window.toggleScoreboard=()=>openLeaderboard();
function liveDpsHtml(d,left){const agg={};
 (d.bets||[]).forEach(b=>{const k=b.userId||b.displayId||b.name;const x=agg[k]||(agg[k]={...b,total:0});x.total+=b.amount||0;});
 const list=Object.values(agg).sort((a,b)=>b.total-a.total);
 if(!list.length)return `<b>⏳ Last ${left} second${left===1?'':'s'}</b><span>Abhi koi bet nahi lagi</span>`;
 return `<b>⏳ Last ${left} second${left===1?'':'s'} — Bettors</b><div class="live-dp-row">${list.map((x,i)=>`
  <span class="live-dp ${i===0?'live-dp-first':''}"><i class="live-dp-rank">${i===0?'🥇 1':i===1?'🥈 2':i===2?'🥉 3':'#'+(i+1)}</i>${avatarHtml(x,'avatar live-dp-av')}<small>${esc(x.name)}</small><small>ID ${esc(x.displayId||'—')}</small><small class="live-dp-coins">Bet ${Number(x.total).toLocaleString()}</small><small class="live-dp-total">🪙 Total ${fmtBal(x.balance)}</small></span>`).join('')}</div>`;}
function miniScoreboardHtml(d,g){const rows=[];
 (d.history||[]).forEach(h=>{const agg={};
  (h.payouts||[]).forEach(x=>{const k=x.userId||x.displayId||x.name;const a=agg[k]||(agg[k]={...x,bet:0,pay:0});a.bet+=x.amount||0;a.pay+=x.pay||0;if(x.balance!=null)a.balance=x.balance;});
  Object.values(agg).sort((a,b)=>b.pay-a.pay||b.bet-a.bet).forEach(x=>rows.push({...x,net:x.pay-x.bet,result:h.result,at:h.at||(h.result&&h.result.at)}));});
 const top=rows.slice(0,6);
 if(!top.length)return `<b class="mini-sb-title">🏆 Leaderboard</b><span class="mini-sb-empty">Pehle winners yahan aayenge — naam, ID, win/loss, date &amp; time</span>`;
 return `<b class="mini-sb-title">Latest Winners</b>`+top.map(x=>`<div class="mini-sb-row">
  ${avatarHtml(x,'avatar mini-sb-av')}
  <span class="mini-sb-who"><b>${esc(x.name)}</b><small>ID ${esc(x.displayId||'—')} • ${esc(x.result.label)} x${x.result.mult}</small><small class="mini-sb-total">🪙 Total ${fmtBal(x.balance)} • Bet ${Number(x.bet).toLocaleString()}</small></span>
  <span class="mini-sb-amt ${x.net>=0?'win':'loss'}"><b>${x.net>=0?'Win +'+Number(x.pay).toLocaleString():'Loss −'+Number(x.bet).toLocaleString()}</b><small>${x.net>=0?'Bet '+Number(x.bet).toLocaleString()+' • Net +'+Number(x.net).toLocaleString():'Net −'+Number(-x.net).toLocaleString()}</small></span>
  <span class="mini-sb-when">${pkDate(x.at)}<small>${pkTime(x.at)} PKT</small></span></div>`).join('');}
async function renderGames(){const g=game||'greedy';game=g;
 gState={walletCoins:gState.walletCoins,chip:100,staged:{},confirmed:0,totalBet:0,roundKey:'',light:0,spinUntil:0,spinTarget:-1,resultShown:'',wheelAngle:0,lastTick:-1,podiumUntil:0,selected:(g==='supercar'||g==='redcar')?'x2':'apple',myBets:{},phase:'select',betting:false,betQueue:[],pending:{},lastBet:null,luckLabel:'',endsAt:0,lockAt:0,serverOffset:0,resultUntil:0,holdUntil:0};
 const inRoomSheet=window._roomKept&&room; /* v187: teeno games room mein Greedy jaisi chhoti sheet */
 if(inRoomSheet){/* v97: game room ke andar lower sheet — seat/voice chalta rehta hai */
  renderRoom(true);
  $('app').insertAdjacentHTML('beforeend',`<div class="greedy-sheet-backdrop greedy-compact-backdrop"><div class="greedy-sheet greedy-compact game-${g}">
   <div class="greedy-sheet-head"><span class="sheet-grab"></span>
   <div class="room-game-tabs" role="tablist" aria-label="Room games">
    <button class="rgt-back" onclick="returnRoom()" aria-label="Room mein wapas — ${esc(room.name)}">Room</button>
    ${[['greedy','Greedy'],['redcar','Red'],['supercar','Supercar'],['football','Football']].map(x=>`<button role="tab" aria-selected="${g===x[0]}" class="rgt ${g===x[0]?'on':''}" onclick="switchRoomGame('${x[0]}')">${x[1]}</button>`).join('')}
   </div></div>
   ${g==='greedy'?greedyBoard():g==='redcar'?redBoard():g==='football'?buntyBoard():supercarBoard()}
   <p class="hint center" id="g-anticheat">🛡 Anti-Cheat ON • Server locked result</p>
  </div></div>`);
 }else{
  $('app').innerHTML=`<div class="wrap games-wrap">${window._roomKept&&room?`<button class="kept-room-bar" onclick="returnRoom()">🎤 Room mein wapas — <b>${esc(room.name)}</b> ›</button>`:''}${header()}
  <div class="tabs">${[['greedy',icon('star')+' Greedy'],['redcar','🏎️ Red'],['supercar',icon('car')+' Supercar'],['football',icon('trophy')+' Football']]
  .map(x=>`<button class="${g===x[0]?'on':''}" onclick="game='${x[0]}';renderGames()">${x[1]}</button>`).join('')}</div>
  ${g==='greedy'?greedyBoard():g==='redcar'?`<div class="game-compact greedy-compact game-${g}">${redBoard()}</div>`:g==='football'?`<div class="game-compact greedy-compact game-${g}">${buntyBoard()}</div>`:g==='supercar'?`<div class="game-compact greedy-compact game-${g}">${supercarBoard()}</div>`:`<div class="game-compact greedy-compact game-${g}">${wheelBoard(g)}</div>`}
  <p class="hint center" id="g-anticheat">🛡 Anti-Cheat ON • Server locked result • Chip chuno, bet lagao</p>
  </div>${nav()}`;}
 $('g-chips').innerHTML=chipRow(g);
 let data=null,ticks=0;window._gHistSig='';
 let tileEls=null,litIdx=-1;
 function paintLight(){if(!tileEls||!tileEls.length||!tileEls[0].isConnected)tileEls=[...document.querySelectorAll('.lf-board .tile')];
  if(litIdx===gState.light&&tileEls[litIdx]&&tileEls[litIdx].classList.contains('lit'))return;
  if(tileEls[litIdx])tileEls[litIdx].classList.remove('lit');
  litIdx=gState.light;if(tileEls[litIdx])tileEls[litIdx].classList.add('lit');}
 const winnerShowMs=d=>Math.min(15,Math.max(3,+(d.control&&d.control.winnerShowSeconds)||7))*1000;
 function showResultSheet(d,quiet){
  /* v361 Koni: winner profile har round mein sirf EK baar upar aaye —
     centre podium ek dafa, phir history/reconnect se dobara nahi. */
  const _wk=g+':'+((d.result&&d.result.roundNo)||d.roundNo||(d.result&&d.result.at)||'');
  window._winnerShownRounds=window._winnerShownRounds||new Set();
  if(window._winnerShownRounds.has(_wk)){if(gState.phase==='luck')gState.phase='result';return;}
  window._winnerShownRounds.add(_wk);
  gState.phase='result';gState.resultUntil=Date.now()+winnerShowMs(d);gState.holdUntil=gState.resultUntil;const sh=$('g-result-sheet');
  if(!quiet){const pays=d.payouts||[];const myPay=pays.filter(x=>me&&x.userId===me.id).reduce((a,x)=>a+(x.pay||0),0);
   const myBet=pays.filter(x=>me&&x.userId===me.id).reduce((a,x)=>a+(x.amount||0),0);
   if(myBet)gameSnd(myPay?'win':'lose');}
  /* v453 Khan: winner podium NEECHE nahi — win karte waqt UP AR
     CENTRE mein 1st/2nd/3rd bande saaf nazar aayein. Neeche wala
     result sheet option khatam (sab games). */
  if(sh){sh.hidden=true;sh.innerHTML='';}
  const r=$('g-result');if(r)r.innerHTML='';
  const cr=$('g-centre-result');
  if(cr){clearTimeout(window._greedyCentreTimer);
   cr.innerHTML=g==='greedy'?greedyCentreResult(d):wheelCentreResult(d,g);if(g==='redcar')paintRedWinning(d);cr.hidden=false;
   cr.classList.remove('gcr-show');void cr.offsetWidth;cr.classList.add('gcr-show');
   window._greedyCentreTimer=setTimeout(()=>{const el=$('g-centre-result');if(el){el.hidden=true;el.innerHTML='';el.classList.remove('gcr-show');}},winnerShowMs(d));}}
 /* v189 Koni: light Lucky par aaye to wahan ruk kar phir ghoome —
    Small Lucky 2 baar, Big Lucky 3 baar — phir jeet wale fruit tile
    par ruke. Normal result waisa hi ek spin.
    Ghoomna SLOW aur smooth, asli machine jaisa: requestAnimationFrame
    par continuous easing — shuru mein saaf speed, phir dheere dheere
    natural slow, aakhir mein naram rukna. Fast/fake jump nahi. */
 function spinGreedyTo(target,d){gState.phase='luck';gState.spinTarget=target;gameSnd('spin');
  const token=(gState.spinToken=(gState.spinToken||0)+1);
  const offsetTo=t=>((t-gState.light)%16+32)%16;
  const run=(steps,duration,done)=>{let shown=0,lastTickAt=0;const t0=performance.now(),startLight=gState.light;
   const frame=now=>{if(view!=='games'||game!=='greedy'||gState.spinToken!==token)return;
    const p=Math.min(1,(now-t0)/duration);
    const eased=1-Math.pow(1-p,1.8); /* dheere dheere slow — real feel */
    const next=p>=1?steps:Math.min(steps,Math.floor(eased*steps));
    if(next!==shown){shown=next;gState.light=(startLight+shown)%16;paintLight();
     if(shown>=steps||now-lastTickAt>=55){lastTickAt=now;tickSnd(shown>=steps);}}
    if(p<1)requestAnimationFrame(frame);else done();};
   requestAnimationFrame(frame);};
  const finish=t=>{gState.light=t;paintLight();setTimeout(()=>{if(view==='games'&&gState.spinToken===token)showResultSheet(d);},500);};
  if(d.result.lucky){
   const spins=d.result.luckySpins||(target===6?3:2);
   const fruitTile=d.result.fruitTileIndex!=null?d.result.fruitTileIndex:Math.max(0,TILES.findIndex(t=>t[0]===d.result.key&&!t[1]));
   const firstSteps=16+offsetTo(target);
   gState.luckLabel=(d.result.luckyKind==='big'?'Big Lucky':'Small Lucky')+' — '+spins+'x spin';
   /* v361 Koni: KUL spin ginna hai — Lucky tak pehla spin, phir
      chhota Lucky kul 2, bada Lucky kul 3 spin par fruit tile. */
   run(firstSteps,3400+(firstSteps-16)*50,()=>{gState.light=target;paintLight();tickSnd(true);
    setTimeout(()=>{if(view!=='games'||game!=='greedy'||gState.spinToken!==token)return;gameSnd('spin');
     const extraRounds=Math.max(0,spins-1);
     const extraSteps=extraRounds*16+offsetTo(fruitTile);
     run(extraSteps,extraRounds*2800+(extraSteps-extraRounds*16)*50,()=>finish(fruitTile));},800);});
  }else{gState.luckLabel='';const steps=32+offsetTo(target);
   run(steps,6200+(steps-32)*50,()=>finish(target));}}
 let _loadBusy=false,_loadAgain=false;
 async function load(){if(_loadBusy){_loadAgain=true;return;}_loadBusy=true;try{const d=await api('/api/games/'+g);if(view!=='games'||game!==g)return;if(!d||!isFinite(+d.endsAt)||!Array.isArray(d.bets)){setTimeout(load,800);return;}data=d;gState.totalBet=isFinite(+d.totalBet)?+d.totalBet:(d.bets||[]).reduce((a,b)=>a+(+b.amount||0),0);window._gData=d;const ac=$('g-anticheat');if(ac&&d.antiCheat){const _ac='🛡 Anti-Cheat ON • Locked #'+String(d.antiCheat.commit||'').slice(0,8)+(d.result?' • Verified ✓':'')+(d.control?' • Winning '+d.control.winPercent+'% • Round '+d.control.roundSeconds+'s'+(d.control.open?'':' • Band hai '+d.control.startTime+'–'+d.control.endTime+' PKT'):'');if(ac.textContent!==_ac)ac.textContent=_ac;}
  const rk=d.endsAt+'';gState.endsAt=d.endsAt||0;gState.lockAt=d.lockAt||0;if(d.serverNow)gState.serverOffset=d.serverNow-Date.now();
  const _holding=gState.holdUntil&&Date.now()<gState.holdUntil&&!d.result&&gState.phase==='result';
  if(gState.holdUntil&&Date.now()>=gState.holdUntil&&gState.phase==='result'){const _sh=$('g-result-sheet');if(_sh&&d.result){_sh.hidden=true;_sh.innerHTML='';}if(!d.result){gState.phase='select';gState.holdUntil=0;}}
  const _gr=$('g-round');if(_gr&&d.roundNo)_gr.textContent='round:'+d.roundNo;if(gState.roundKey&&gState.roundKey!==rk&&!d.result&&!_holding){gState.staged={};gState.confirmed=0;gState.myBets={};gState.pending={};gState.resultShown='';gState.spinTarget=-1;gState.phase='select';gState.luckLabel='';
   const sh=$('g-result-sheet');if(sh){sh.hidden=true;sh.innerHTML='';}
   clearTimeout(window._greedyCentreTimer);const cr=$('g-centre-result');if(cr){cr.hidden=true;cr.innerHTML='';cr.classList.remove('gcr-show');}
   document.querySelectorAll('.tile.lit').forEach(e=>e.classList.remove('lit'));const _br=$('bunty-ring');if(_br){_br.hidden=true;_br.classList.remove('pulse');}const _sr=$('super-ring');if(_sr){_sr.hidden=true;_sr.classList.remove('pulse');}const _rr=$('red-ring');if(_rr){_rr.hidden=true;_rr.classList.remove('pulse');}const _rs=$('red-stop');if(_rs)_rs.hidden=true;if(g==='redcar'){paintRedWinning(null);redVoice('Start selection. Place your bets.');}}
  if(g==='redcar'&&!d.result&&!gState._redStartSaid){gState._redStartSaid=1;redVoice('Start selection. Place your bets.');}
  gState.roundKey=rk;
  if(!_holding){const _prev=gState.myBets||{};gState.myBets={};(d.bets||[]).forEach(b=>{if(me&&b.userId===me.id)gState.myBets[b.choice]=(gState.myBets[b.choice]||0)+b.amount;});
   /* v316: pending optimistic bet poll se peeche na hate (flicker/lag feel khatam) */
   Object.keys(gState.pending||{}).forEach(k=>{if(gState.pending[k]>0)gState.myBets[k]=Math.max(gState.myBets[k]||0,_prev[k]||0);});
   gState.confirmed=Object.values(gState.myBets).reduce((a,b)=>a+b,0);}
  if(me&&d.walletCoins!=null){gState.walletCoins=d.walletCoins;
   if(me.role!=='owner'){const _pend=Object.values(gState.pending||{}).reduce((a,x)=>a+x,0);
   me.coins=d.walletCoins==='∞'?'∞':Math.max(0,(+d.walletCoins||0)-_pend);}}
  const _bal=gameCoins();if($('g-balance')&&$('g-balance').textContent!==_bal)$('g-balance').textContent=_bal;
  const opts=d.options;
  if(g==='football'&&$('g-opts')&&!$('g-opts').children.length)$('g-opts').innerHTML=opts.map(o=>
   `<button class="wheel-opt" data-key="${o.key}" onclick="stageBet('${o.key}')">${wheelImg(g,opts.indexOf(o),'wheel-opt-img')}<b>x${o.baseMult||o.mult}</b><span data-amt="${o.key}">0</span></button>`).join('');
  paintStaged();
  if(g==='supercar'){const _rn=$('super-roundno');if(_rn&&d.roundNo)_rn.textContent=d.roundNo;
   const _se=$('super-earn');if(_se){const _today=pkDate(Date.now());let _earn=0;(d.history||[]).forEach(h=>{if(pkDate(h.at||(h.result&&h.result.at)||0)===_today)(h.payouts||[]).forEach(x=>{if(me&&x.userId===me.id)_earn+=x.pay||0;});});if(d.result)(d.payouts||[]).forEach(x=>{if(me&&x.userId===me.id)_earn+=x.pay||0;});_se.textContent=_earn.toLocaleString();}}
  if(g==='redcar'){const _rn2=$('red-roundno');if(_rn2&&d.roundNo)_rn2.textContent='NO.'+d.roundNo;}
  if(g==='football'){const _no=$('bunty-no');if(_no&&d.roundNo)_no.textContent='NO.'+(1231000000+d.roundNo);
   const _bt2=$('bunty-totalinvest');if(_bt2)_bt2.textContent=Number(d.totalBet||0).toLocaleString();}
  const _histSig=(d.history||[]).slice(0,10).map(h=>h.result&&h.result.roundNo).join(',');
  if(window._gHistSig!==g+':'+_histSig){window._gHistSig=g+':'+_histSig;
  $('g-history').innerHTML=d.history.slice(0,10).map((h,hi)=>
   `<span class="hist-tile" title="Round ${String(h.result.roundNo||'').padStart(4,'0')} ${esc(h.result.label)} x${h.result.mult}">${g==='greedy'?greedyItemHtml(h.result.key,'gl-hist'):g==='football'?`<img class="hist-img bunty-hist-img" src="/assets/bunty-${BUNTY_CREST[h.result.key]||'psg'}.webp?v=467" alt="x${h.result.baseMult||h.result.mult}">`:(g==='supercar'||g==='redcar')?`<img class="hist-img super-hist-img" src="/assets/supercar-${SUPER_LOGO[h.result.key]||'vw'}.webp?v=467" alt="x${h.result.baseMult||h.result.mult}">`:wheelImg(g,Math.max(0,WHEEL_MULT.indexOf(h.result.baseMult||h.result.mult)),'hist-img')}${h.result.x2?'<small class="hist-x2">x2</small>':''}${g==='greedy'&&hi===0?'<small class="hist-latest">latest</small>':''}</span>`).join('')||'<span class="hist-empty">latest</span>';}
  if(!d.result&&!_holding&&(d.history||[]).length){const _h=d.history[0];
   if(_h&&_h.result&&gState.resultShown!=='hist'+_h.result.roundNo&&!(window._winnerShownRounds&&window._winnerShownRounds.has(g+':'+_h.result.roundNo))&&Date.now()-(_h.at||0)<45000&&(_h.payouts||[]).some(x=>me&&x.userId===me.id)){
    gState.resultShown='hist'+_h.result.roundNo;showResultSheet(_h);}}
  if(d.result&&gState.resultShown!==rk){gState.resultShown=rk;
   if(g==='greedy'){const target=d.result.tileIndex!=null?d.result.tileIndex:Math.max(0,TILES.findIndex(t=>t[0]===d.result.key&&!t[1]));
    if(Date.now()-(d.result.at||0)>3000){gState.light=d.result.fruitTileIndex!=null?d.result.fruitTileIndex:target;paintLight();showResultSheet(d,Date.now()-(d.result.at||0)>9000);}
    else spinGreedyTo(target,d);}
   else if(g==='redcar'){const finish=()=>{if(view!=='games')return;
     window._redcarLast=Object.entries(gState.myBets||{}).filter(([,a])=>a>0);
     const _sb=$('red-stop');if(_sb)_sb.hidden=true;
     showResultSheet(d,Date.now()-(d.result.at||0)>9000);
     gState.podiumUntil=Date.now()+winnerShowMs(d);
     redVoice('Congratulations! '+String(d.result.label||'').replace(/[^A-Za-z ]/g,'').trim()+', times '+d.result.mult+'!');};
    if(Date.now()-(d.result.at||0)>3000){redRingAt(RED_WINRING[d.result.key]??15,true);finish();}
    else{gState.phase='luck';const _sb=$('red-stop');if(_sb)_sb.hidden=false;redVoice('Stop selection.');
     setTimeout(()=>{const x=$('red-stop');if(x)x.hidden=true;if(view==='games'&&game==='redcar')redSpinTo(d.result.key,finish);},950);}}
   else if(g==='football'){const finish=()=>{if(view!=='games')return;
     window._buntyLast=Object.entries(gState.myBets||{}).filter(([,a])=>a>0);
     showResultSheet(d,Date.now()-(d.result.at||0)>9000);
     gState.podiumUntil=Date.now()+winnerShowMs(d);
     gameVoice(g,d.result.label+' wins, times '+d.result.mult+'!');};
    if(Date.now()-(d.result.at||0)>3000){buntyRingAt(BUNTY_WINRING[d.result.key]??3,true);finish();}
    else{gState.phase='luck';buntySpinTo(d.result.key,finish);}}
   else if(g==='supercar'){const finish=()=>{if(view!=='games')return;
     window._supercarLast=Object.entries(gState.myBets||{}).filter(([,a])=>a>0);
     showResultSheet(d,Date.now()-(d.result.at||0)>9000);
     gState.podiumUntil=Date.now()+winnerShowMs(d);
     gameVoice(g,d.result.label+' wins, times '+d.result.mult+'!');};
    if(Date.now()-(d.result.at||0)>3000){superRingAt(SUPER_WINRING[d.result.key]??9,true);finish();}
    else{gState.phase='luck';superSpinTo(d.result.key,finish);}}
   else{const i=d.options.findIndex(o=>o.key===d.result.key);
    const finish=()=>{if(view!=='games')return;
     showResultSheet(d,Date.now()-(d.result.at||0)>9000);
     gState.podiumUntil=Date.now()+winnerShowMs(d);
     gameVoice(g,d.result.label+' wins, times '+d.result.mult+'!');};
    if(Date.now()-(d.result.at||0)>3000){if(i>=0)setWheelAngle(-(i*36+18));finish();}
    else{gState.phase='luck';if(i>=0)spinWheelTo(i,finish);else finish();}}}
  if(!d.result&&$('g-result')&&g!=='greedy'&&Date.now()>=gState.podiumUntil)$('g-result').innerHTML='';
 }catch(e){}finally{_loadBusy=false;if(_loadAgain){_loadAgain=false;setTimeout(load,300);}}}
 window.loadGame=load;load();clearInterval(gameTimer);
 gameTimer=setInterval(()=>{if(view!=='games')return;ticks++;
  if(data){const serverNowMs=Date.now()+(isFinite(gState.serverOffset)?gState.serverOffset:0);
   const _ends=+data.endsAt,_next=+data.nextAt;
   const msLeft=isFinite(_ends)?Math.max(0,_ends-serverNowMs):0;
   const left=Math.max(0,Math.ceil(msLeft/1000));
   const remainMs=(data.result&&isFinite(_next)&&_next>0)?Math.max(0,_next-serverNowMs):msLeft;
   const remain=Math.max(0,Math.ceil(remainMs/1000));
   /* v358: RED 4-second counting, sab games (Greedy/Fruit/Supercar/Football).
      1) Bet band honay se pehle aakhri 4s: 4,3,2,1.
      2) Winning profile/result ke baad next round se pehle aakhri 4s:
         4,3,2,1, phir next bet khul jati hai (server nextAt par). */
   let redSec=0,redLabel='';
   if(data.result&&data.nextAt&&remainMs>0&&remainMs<=15000){redSec=remain;redLabel='Next bet';}
   else if(!data.result&&gState.phase==='select'&&msLeft>0&&msLeft<=4000){redSec=left;redLabel='Bet closing';}
   /* v365: single timing — redSec sirf main clock ko laal karta hai,
      alag overlay counting nahi chalegi. */
   if(redSec&&redSec<=4&&redLabel==='Next bet'&&gState._redSnd!==redSec){gState._redSnd=redSec;gameSnd('count',redSec);}
   const c=$('g-clock');if(c){const _ct=g==='greedy'?(gState.phase==='luck'?'00':String(gState.phase==='result'?remain:left).padStart(2,'0')):String((g==='supercar'||g==='redcar')?(gState.phase==='luck'?'★':gState.phase==='result'?remain:left):(data.result?'★':left));if(c.dataset.seg)paintSegClock(c,_ct);else if(c.textContent!==_ct)c.textContent=_ct; /* v168 lag */
    c.classList.toggle('clock-final',redSec>0||!!data.result);const _cb=c.closest('.lf-clockbox');if(_cb)_cb.classList.toggle('lf-clock-red',!!data.result||redSec>0);
    const _btm=c.closest('.bunty-timer,.super-timer');if(_btm)_btm.classList.toggle('final',redSec>0||!!data.result);const hub=c.closest('.wheel-hub');if(hub)hub.style.setProperty('--tp',Math.min(100,msLeft/(((data.control&&data.control.roundSeconds)||35)*10)).toFixed(1)+'%');}
   if(!data.result&&left<=4&&left>0&&gState.lastTick!==left){gState.lastTick=left;gameSnd('count',left);}
   const s=$('g-stage');if(s){const _st=(g==='greedy'||g==='supercar'||g==='redcar')
    ?(data.control&&!data.control.open&&!data.result?'Band hai':gState.phase==='luck'?(gState.luckLabel||'Luck stage'):gState.phase==='result'?'Result stage':'Select stage')
    :(data.result?'— Result —':(data.control&&!data.control.open?'— Band hai —':'— Select stage —'));if(s.textContent!==_st)s.textContent=_st;}
   const ld=$('g-live-dps');if(ld){const show=!data.result&&left<=4&&left>0;ld.hidden=!show;if(show&&ld._sec!==left){ld._sec=left;ld.innerHTML=liveDpsHtml(data,left);}}} /* v168: live DPs har second, har tick nahi */
  if(ticks%8===0&&gState.phase!=='luck')load();},250);} /* v358: red counting smooth 250ms paint, server poll wahi 2s */
window.renderGames=renderGames;
window.playMini=async(name)=>{const amt=await askSheet({title:name,icon:'coin',label:'Bet coins (min 10)',value:'100',type:'number',inputmode:'numeric',okText:'Play'});if(!amt)return;if(+amt<10)return toast('Minimum bet is 10 coins');
 try{const d=await post('/api/minigame',{game:name,amount:+amt});me=d.user;
 toast(name+': roll '+d.roll+(d.pay?' WIN +'+d.pay.toLocaleString():' LOSE'));renderGames();}catch(e){toast(e.message)}};
/* v316 Koni: bet INSTANT — tap karte hi amount/balance screen par, server peeche confirm kare.
   Har bet par toast + foran full poll repaint lag tha, dono hata diye. */
function _betPaintBal(){const el=$('g-balance');if(el&&el.textContent!==coins())el.textContent=coins();}
function _betRollback(choice,amount){gState.pending[choice]=Math.max(0,(gState.pending[choice]||0)-amount);
 gState.myBets[choice]=Math.max(0,(gState.myBets[choice]||0)-amount);
 if(me&&me.coins!=='∞')me.coins=(+me.coins||0)+amount;
 gState.confirmed=Object.values(gState.myBets).reduce((a,b)=>a+b,0);}
function queueBet(g,choice,amount){
 gState.selected=choice;gState.lastBet={choice,amount};
 gState.pending[choice]=(gState.pending[choice]||0)+amount;
 gState.myBets[choice]=(gState.myBets[choice]||0)+amount;
 if(me&&me.coins!=='∞')me.coins=Math.max(0,(+me.coins||0)-amount);
 gState.confirmed=Object.values(gState.myBets).reduce((a,b)=>a+b,0);
 paintStaged();_betPaintBal();
 gState.betQueue.push({g,choice,amount});processBetQueue();}
/* v352 Koni: har tap ka bet PARALLEL server jata hai — pehle ek-ek karke
   queue mein jata tha, slow net par aakhri bet lock ke baad pohanch kar
   reject hoti aur saari queued bets rollback hokar gayab dikhti theen.
   Ab ek bet fail ho to sirf wahi rollback, baaki bet/winner mehfooz. */
async function processBetQueue(){
 while(gState.betQueue.length){const{g,choice,amount}=gState.betQueue.shift();
  (async()=>{try{const d=await post('/api/games/'+g+'/bet',{choice,amount,cid:Date.now().toString(36)+Math.random().toString(36).slice(2)+choice});
   gState.pending[choice]=Math.max(0,(gState.pending[choice]||0)-amount);
   if(d.user){me=d.user;const _pend=Object.values(gState.pending).reduce((a,b)=>a+b,0);
    if(me.coins!=='∞'&&_pend>0)me.coins=Math.max(0,(+me.coins||0)-_pend);}
   _betPaintBal();
  }catch(e){_betRollback(choice,amount);paintStaged();_betPaintBal();toast(e.message);}
  clearTimeout(window._gLoadDeb);window._gLoadDeb=setTimeout(()=>{if(window.loadGame&&view==='games')loadGame();},600);})();}}
window.betGame=async(g)=>{
 if(g==='greedy'||g==='redcar'||g==='supercar'){if(gameBetLocked())return toast('Bet lock ho gayi — next round ka wait karein');
  const last=gState.lastBet||{choice:gState.selected,amount:gState.chip};
  gameSnd('coin');queueBet(g,last.choice,last.amount);return;}
 const entries=Object.entries(gState.staged).filter(([,a])=>a>0);
 if(!entries.length)return toast('Pehle fruit/car par tap karke bet lagao');
 /* v316: football bhi instant optimistic, server peeche */
 const _tot=entries.reduce((a,[,x])=>a+x,0);
 entries.forEach(([choice,amount])=>{gState.pending[choice]=(gState.pending[choice]||0)+amount;gState.myBets[choice]=(gState.myBets[choice]||0)+amount;});
 gState.confirmed=Object.values(gState.myBets).reduce((a,b)=>a+b,0);
 if(me&&me.coins!=='∞')me.coins=Math.max(0,(+me.coins||0)-_tot);
 gState.staged={};paintStaged();_betPaintBal();gameSnd('coin');
 try{await Promise.all(entries.map(async([choice,amount])=>{const d=await post('/api/games/'+g+'/bet',{choice,amount,cid:Date.now().toString(36)+Math.random().toString(36).slice(2)+choice});gState.pending[choice]=Math.max(0,(gState.pending[choice]||0)-amount);if(d.user)me=d.user;}));
  _betPaintBal();
  clearTimeout(window._gLoadDeb);window._gLoadDeb=setTimeout(()=>{if(window.loadGame&&view==='games')loadGame();},1200);
 }catch(e){entries.forEach(([choice,amount])=>{gState.pending[choice]=Math.max(0,(gState.pending[choice]||0)-amount);gState.myBets[choice]=Math.max(0,(gState.myBets[choice]||0)-amount);});
  if(me&&me.coins!=='∞')me.coins=(+me.coins||0)+_tot;
  gState.confirmed=Object.values(gState.myBets).reduce((a,b)=>a+b,0);
  paintStaged();_betPaintBal();toast(e.message);}};
function giftSender(g){return{level:g.fromLevel||0,id:g.fromId,name:g.fromName,picture:g.fromPicture||'',role:g.fromRole||'member',vip:g.fromVip||0,svip:g.fromSvip||0,equipped:g.fromEquipped||{},customDp:!!g.fromCustomDp,displayId:g.fromDisplayId||''};}
function giftReceiver(g){return{level:g.toLevel||0,id:g.toId,name:g.toName,picture:g.toPicture||'',role:g.toRole||'member',vip:g.toVip||0,svip:g.toSvip||0,equipped:g.toEquipped||{},customDp:!!g.toCustomDp,displayId:g.toDisplayId||''};}
function giftArtHD(name){const src=GIFT_THEME_IMG[name]?'https://sahil-khan-assets.pages.dev/assets/themes/'+GIFT_THEME_IMG[name]+'.webp'
 :GIFT_IMG[name]?'https://sahil-khan-assets.pages.dev/assets/gifts/'+GIFT_IMG[name]+'.webp':'https://sahil-khan-assets.pages.dev/assets/'+keywordImg(name)+'.webp';
 return `<span class="wall-art"><img src="${src}" alt="${esc(name)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='https://sahil-khan-assets.pages.dev/assets/gifts/palace.webp'"></span>`;}
function buildGiftCards(list,all){const grouped={};
 list.forEach(g=>{const k=g.gift;const c=grouped[k]||(grouped[k]={gift:g.gift,count:0,coins:0,records:[],senders:{},latestIdx:all.indexOf(g),latestAt:0});
  c.count+=(g.qty||1);c.coins+=(g.cost||0);c.records.push(all.indexOf(g));
  if((g.at||0)>=c.latestAt){c.latestAt=g.at||0;c.latestIdx=all.indexOf(g);}
  const sk=g.fromId||g.fromName;const s=c.senders[sk]||(c.senders[sk]={user:giftSender(g),qty:0,times:0,coins:0,lastAt:0});
  s.times++;s.qty+=(g.qty||1);s.coins+=(g.cost||0);s.lastAt=Math.max(s.lastAt,g.at||0);});
 return Object.values(grouped).map(c=>({...c,senders:Object.values(c.senders).sort((a,b)=>b.qty-a.qty||b.coins-a.coins)}))
  .sort((a,b)=>b.count-a.count||b.coins-a.coins||b.latestAt-a.latestAt);}
function giftWallSection(key,title,cards,totalTypes,rerender){const showAll=window._wallShowAll&&window._wallShowAll[key];
 const shown=showAll?cards:cards.slice(0,24);const totalQty=cards.reduce((s,c)=>s+c.count,0);
 return `<div class="wall-head"><h3>${icon('gift','ic gold-ic')} ${title} <span class="wall-distinct">(${cards.length}/${totalTypes})</span></h3>
  <span class="wall-total">${totalQty.toLocaleString()} gifts</span></div>
  <div class="moments-grid">${shown.map((c,i)=>{const top=c.senders[0];
   return `<button class="moment-card" onclick="giftWallDetail('${key}',${i})" title="${esc(c.gift)} ×${c.count}${top?' — top sender '+esc(top.user.name):''}">
   ${giftArtHD(c.gift)}<b class="moment-count">${c.count.toLocaleString()}</b>
   <span class="moment-name">${esc(c.gift)}</span>
   ${top?`<span class="hex-wrap">${avatarHtml(top.user,'avatar hex-av')}</span>
   <small class="wall-sender">${esc(top.user.name)}${c.senders.length>1?' +'+(c.senders.length-1)+' more':''}</small>`:''}
   </button>`;}).join('')||'<p class="hint dark-hint wall-empty">No gifts here yet — room mein gift milega to yahan dikhega</p>'}</div>
  ${cards.length>24?`<button class="wall-more" onclick="window._wallShowAll=window._wallShowAll||{};window._wallShowAll.${key}=!window._wallShowAll.${key};${rerender||'renderProfile()'}">${showAll?'Show less':'Show all '+cards.length+' gifts ›'}</button>`:''}`;}

/* v115: compact gift wall — profile par sirf chhota summary strip + top 8 chhote icons,
   lambi list profile par render nahi hoti (lag khatam). Detail tap par sheet mein lazy load. */
function giftWallCompact(u,gifts,own,totals){
 const received=gifts.filter(g=>g.toId===u.id),sent=gifts.filter(g=>g.fromId===u.id);
 const recCoins=totals?totals.recCoins:received.reduce((a,g)=>a+(g.cost||0),0),sentCoins=totals?totals.sentCoins:sent.reduce((a,g)=>a+(g.cost||0),0);
 const recCount=totals?totals.recCount:received.length,sentCount=totals?totals.sentCount:sent.length;
 const cards=buildGiftCards(received,gifts);
 window._momGifts=gifts;window._giftWall={all:cards};
 window._giftWallCtx={gifts,userId:u.id,name:u.name,own:!!own};
 const top=cards.slice(0,8);
 return `<section class="card gw-compact">
  <div class="gw-head"><h3>🎁 Gift Wall</h3><button class="gw-view" onclick="openGiftWallSheet()">Details ›</button></div>
  <div class="gw-strip">
   <span class="gw-stat"><b>${recCoins.toLocaleString()}</b><small>coins received • ${recCount} gifts</small></span>
   <span class="gw-stat"><b>${sentCoins.toLocaleString()}</b><small>coins sent • ${sentCount} gifts</small></span>
  </div>
  ${top.length?`<div class="gw-icons">${top.map((c,i)=>{const tp=c.senders[0];return `<button class="gw-icon gw324" onclick="giftWallDetail('all',${i})" title="${esc(c.gift)} ×${c.count}">${giftArtHD(c.gift)}<b>×${c.count.toLocaleString()} sent</b><small>${esc(c.gift)}</small>${tp?`<span class="gw-sender">${avatarHtml(tp.user,'avatar gw-sender-av')}<em>${esc(tp.user.name)} ×${tp.qty.toLocaleString()}</em></span>`:''}</button>`}).join('')}</div>`
   :'<p class="hint dark-hint gw-empty">Abhi koi gift nahi mila</p>'}
 </section>`;}
window.openGiftWallSheet=(filter,shown)=>{
 const ctx=window._giftWallCtx;if(!ctx)return toast('Gift record not found');
 filter=filter||'all';shown=shown||20;
 const gifts=ctx.gifts;
 const list=gifts.filter(g=>filter==='all'?(g.toId===ctx.userId||g.fromId===ctx.userId):filter==='received'?g.toId===ctx.userId:g.fromId===ctx.userId);
 const cards=buildGiftCards(list.filter(g=>g.toId===ctx.userId),gifts);
 window._momGifts=gifts;window._giftWall={all:cards};
 const recCoins=gifts.filter(g=>g.toId===ctx.userId).reduce((a,g)=>a+(g.cost||0),0);
 const sentCoins=gifts.filter(g=>g.fromId===ctx.userId).reduce((a,g)=>a+(g.cost||0),0);
 sheet(`<div class="gw-sheet"><h2>🎁 Gift Wall — ${esc(ctx.name)}</h2>
  <div class="gw-strip"><span class="gw-stat"><b>${recCoins.toLocaleString()}</b><small>coins received</small></span>
  <span class="gw-stat"><b>${sentCoins.toLocaleString()}</b><small>coins sent</small></span></div>
  <div class="tabs">${[['all','All gifts'],['received','Received'],['sent','Sent']].map(x=>`<button class="${filter===x[0]?'on':''}" onclick="openGiftWallSheet('${x[0]}',20)">${x[1]}</button>`).join('')}</div>
  ${cards.length?`<div class="gw-icons gw-icons-sheet">${cards.slice(0,24).map((c,i)=>{const tp=c.senders[0];return `<button class="gw-icon gw324" onclick="giftWallDetail('all',${i})">${giftArtHD(c.gift)}<b>×${c.count.toLocaleString()} sent</b><small>${esc(c.gift)}</small>${tp?`<span class="gw-sender">${avatarHtml(tp.user,'avatar gw-sender-av')}<em>${esc(tp.user.name)} ×${tp.qty.toLocaleString()}</em></span>`:''}</button>`}).join('')}</div>`:''}
  <h3 class="full-record">${list.length} GIFT RECORDS</h3>
  <div class="gift-record">${list.slice(0,shown).map(g=>`<button class="gift-record-row" onclick="giftBio(${gifts.indexOf(g)})">
   ${giftArtHD(g.gift)}${avatarHtml(giftSender(g),'avatar mini-av')}<span class="gift-record-txt"><b>${esc(g.gift)} ×${g.qty||1}</b>
   <small>${esc(g.fromName)} → ${esc(g.toName)}${g.roomName?' • '+esc(g.roomName):''}<br>${g.at?new Date(g.at).toLocaleString():''}</small></span>
   <span class="gift-record-coins">${Number(g.cost||0).toLocaleString()} coins</span></button>`).join('')||'<p class="hint dark-hint">No record yet</p>'}</div>
  ${list.length>shown?`<button class="gold" style="width:100%;margin-top:10px" onclick="openGiftWallSheet('${filter}',${shown+20})">Load more (${list.length-shown} bache)</button>`:''}
 </div>`);};

window.giftWallDetail=(key,i)=>{const c=(window._giftWall&&window._giftWall[key]||[])[i];if(!c)return toast('Gift record not found');
 const recs=c.records.map(idx=>(window._momGifts||[])[idx]).filter(Boolean);
 sheet(`<div class="gift-bio"><h2>${icon('gift','ic gold-ic')} ${esc(c.gift)}</h2>
  <div class="wall-detail-art">${giftArtHD(c.gift)}</div>
  <p class="big center gift-bio-name">${esc(c.gift)} <span class="gold-id">×${c.count.toLocaleString()}</span></p>
  <p class="hint center">${c.coins.toLocaleString()} coins total • sent ${c.count.toLocaleString()} time${c.count===1?'':'s'} • ${c.senders.length} sender${c.senders.length===1?'':'s'}</p>
  <h3 class="full-record">WHO SENT THIS GIFT</h3>
  <div class="gift-record">${c.senders.map(sn=>`<button class="gift-record-row gw-sender-row" onclick="closeSheet();openUserProfile('${sn.user.id||''}')">
   ${avatarHtml(sn.user,'avatar mini-av')}
   <span class="gift-record-txt"><b>${esc(sn.user.name||'—')}</b>
   <small>${sn.user.displayId?'ID '+esc(sn.user.displayId)+' • ':''}Lv${sn.user.level||0} • sent ${sn.times} time${sn.times===1?'':'s'} • ×${sn.qty.toLocaleString()} gifts${sn.lastAt?'<br>Last '+new Date(sn.lastAt).toLocaleString():''}</small></span>
   <span class="gift-record-coins">${sn.coins.toLocaleString()} coins</span></button>`).join('')}</div>
  <h3 class="full-record">EVERY GIFT RECORD</h3>
  <div class="gift-record">${recs.map(g=>`<button class="gift-record-row" onclick="giftBio(${(window._momGifts||[]).indexOf(g)})">
   ${avatarHtml(giftSender(g),'avatar mini-av')}
   <span class="gift-record-txt"><b>${esc(g.fromName)} → ${esc(g.toName)}</b>
   <small>${esc(g.gift)} ×${g.qty||1}${g.roomName?' • '+esc(g.roomName):''}<br>${g.at?new Date(g.at).toLocaleString():''}</small></span>
   <span class="gift-record-coins">${Number(g.cost||0).toLocaleString()} coins</span></button>`).join('')}</div>
  <button class="gold" style="width:100%;margin-top:10px" onclick="giftBio(${c.latestIdx})">▶ Latest gift — full detail + effect</button></div>`);};
function giftBioRows(g){const when=g.at?new Date(g.at):null;
 const date=when?when.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}):'—';
 const time=when?when.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',second:'2-digit'}):'—';
 return [['Gift',g.gift],['Quantity','×'+(g.qty||1)],['Coins',Number(g.cost||0).toLocaleString()+' coins'],
  ['Sender',g.fromName||'—'],['Receiver',g.toName||'—'],['Date',date],['Time',time],
  ...(g.roomName?[['Room',g.roomName]]:[]),['Gift ID',String(g.id||'—').slice(0,12)]];}
window.giftBio=(idx)=>{const g=(window._momGifts||[])[idx];if(!g)return toast('Gift record not found');
 const snd=localStorage.getItem('sk_sound')!=='off';
 sheet(`<div class="gift-bio">
  <h2>${icon('gift','ic gold-ic')} Gift Detail</h2>
  <div class="gift-bio-media gift-bio-artonly"><span class="gift-bio-shine"></span><span class="gift-bio-art">${art(g.gift)}</span></div>
  <p class="big center gift-bio-name">${esc(g.gift)} <span class="gold-id">×${g.qty||1}</span></p>
  <div class="gift-bio-people">
   <span>${avatarHtml(giftSender(g),'avatar mini-av')}<b>${esc(g.fromName||'—')}</b><small>Sender • Lv${g.fromLevel||0}${g.fromDisplayId?' • ID '+esc(g.fromDisplayId):''}</small></span>
   <span class="gift-bio-arrow">➜</span>
   <span>${avatarHtml(giftReceiver(g),'avatar mini-av')}<b>${esc(g.toName||'—')}</b><small>Receiver • Lv${g.toLevel||0}${g.toDisplayId?' • ID '+esc(g.toDisplayId):''}</small></span></div>
  <div class="gift-bio-rows">${giftBioRows(g).map(r=>`<div><span>${r[0]}</span><b>${esc(r[1])}</b></div>`).join('')}</div>
  <button class="gold" style="width:100%" onclick="showFx(decodeURIComponent('${encodeURIComponent(g.gift)}'),'${esc(g.fromName||'')} → ${esc(g.toName||'')} ×${g.qty||1}')">▶ Play shining gift effect</button>
  <button style="width:100%;margin-top:8px" onclick="closeSheet();go('home')">Send gift in a room</button></div>`);};
window.giftPreview=name=>{const g=(window._momGifts||[]).find(x=>x.gift===name);
 if(g)return giftBio((window._momGifts||[]).indexOf(g));
 showFx(name,'Gift effect');};
/* v65: compact VIP strip — chhota badge, badi tasveer nahi (lag khatam) */
function vipStrip(u,click){
 const vipImg=u.vip>=7?'https://sahil-khan-assets.pages.dev/assets/vip7-royal-emblem.webp':'https://sahil-khan-assets.pages.dev/assets/gifts/crown.webp';
 const svipImg=SVIP_CREST[Math.min(8,u.svip||1)-1];
 const cell=(kind,on,img,label,sub)=>click
  ?`<button class="vip-mini ${on?'on':'locked'}" onclick="openVip('${kind}')">${on?`<img decoding="async" src="${img}" alt="" loading="lazy">`:'<span class="vip-mini-lock">🔒</span>'}<span class="vip-mini-txt"><b>${label}</b><small>${sub}</small></span><span class="vip-chev">›</span></button>`
  :`<span class="vip-mini ${on?'on':'locked'}">${on?`<img decoding="async" src="${img}" alt="" loading="lazy">`:'<span class="vip-mini-lock">🔒</span>'}<span class="vip-mini-txt"><b>${label}</b><small>${sub}</small></span></span>`;
 return `<div class="vip-strip">${cell('vip',u.vip>0,vipImg,u.vip?'VIP'+u.vip:'No VIP',u.vip?'Activated ✓':'Locked')}${cell('svip',u.svip>0,svipImg,u.svip?'SVIP'+u.svip:'No SVIP',u.svip?'Activated ✓':'Locked')}</div>`;}

/* ===== CP page / card / actions ===== */
function cpDpBackdrop(cp,px){return cp&&cp.partner?`<span class="cp-dp-bg" aria-hidden="true">${cpHeartSvg(cp.level,px||170)}</span>`:'';}
function cpCardHtml(cpState,own,subject){const cp=cpState&&cpState.cp;const subj=subject||me;
 const incoming=(cpState&&cpState.incoming)||[],outgoing=(cpState&&cpState.outgoing)||[];
 if(cp&&cp.partner){const p=cp.partner;
  return `<section class="card cp-card">
   <div class="cp-card-head"><b>💞 ${own?'My CP Partner':'CP Partner'}</b><span class="cp-lv-pill">CP Lv${cp.level}${cp.level>=10?' MAX 👑':''}</span></div>
   <div class="cp-pair">
    <button class="cp-person" onclick="openUserProfile('${subj.id}')">${avatarHtml(subj,'avatar cp-av')}<b>${esc(displayUser(subj).name)}</b><small>ID ${esc(displayUser(subj).displayId)} • ${(subj.online||subj.id===(me&&me.id))?'● Online':'● Offline'}</small></button>
    <div class="cp-mid">${cpHeartSvg(cp.level,74)}<b>CP Lv${cp.level}${cp.level>=10?' MAX':''}</b>
     <small>${cp.days} day${cp.days>1?'s':''} together</small></div>
    <button class="cp-person" onclick="openUserProfile('${p.id}')">${avatarHtml(p,'avatar cp-av')}<b>${esc(p.name)}</b><small>ID ${esc(p.displayId)} • ${p.online?'● Online':'● Offline'}</small></button>
   </div>
   <div class="cp-progress"><i style="width:${cp.progress}%"></i></div>
   <p class="hint center">💞 Intimacy ${Number(cp.points).toLocaleString()} pts${cp.level>=10?' — CP Lv10 MAX, sab se bada shining dil 👑':` • Lv${cp.level+1} ke liye ${(cp.nextLevelPoints-cp.points).toLocaleString()} pts aur (CP gift partner ko bhejein)`}</p>
   ${own?`<div class="row"><button class="gold" style="flex:1" onclick="sendCpGift('${p.id}','${esc(p.name).replace(/'/g,"\\'")}')">💞 Send CP Gift</button><button class="cp-break-btn" onclick="breakCp()">Break CP</button></div>`
    :(me&&p.id===me.id)?`<div class="row"><button class="gold" style="flex:1" onclick="sendCpGift('${subj.id}','${esc(displayUser(subj).name).replace(/'/g,"\\'")}')">💞 Send CP Gift</button></div>`:''}
  </section>`;}
 return `<section class="card cp-card cp-empty">
  <div class="cp-card-head"><b>💞 CP Partner</b><span class="cp-lv-pill">Lv1 → Lv10 MAX</span></div>
  <div class="cp-empty-heart">${cpHeartSvg(1,54)}<span class="cp-arrow">→</span>${cpHeartSvg(5,62)}<span class="cp-arrow">→</span>${cpHeartSvg(10,74)}</div>
  <p class="hint center">Abhi CP nahi hai. Kisi member ki profile kholo, <b>💞 Make CP</b> dabao — woh Accept kare to dono CP partner ban jaoge. CP gifts se dil ka level badhega: rang rich, dil bada, shining zyada, upar par (wings) — Lv10 par royal diamond dil MAX 👑</p>
  ${incoming.map(r=>`<div class="cp-req-row">${avatarHtml(r.from,'avatar mini-av')}
    <span><b>${esc(r.from.name)}</b> <small>ID ${esc(r.from.displayId)}</small><br><small>💞 CP proposal bheja hai</small></span>
    <button class="gold small" onclick="respondCp('${r.id}',true)">Accept 💞</button>
    <button class="small" onclick="respondCp('${r.id}',false)">Reject</button></div>`).join('')}
  ${outgoing.map(r=>`<div class="cp-req-row">${avatarHtml(r.to,'avatar mini-av')}
    <span><b>${esc(r.to.name)}</b> <small>ID ${esc(r.to.displayId)}</small><br><small>⏳ Pending — ${esc(r.to.name)} ke PM Accept ka wait hai</small></span>
    <button class="gold small" onclick="resendCp('${r.id}')">Resend 💞</button>
    <button class="small" onclick="cancelCp('${r.id}')">Cancel</button></div>`).join('')}
  <button class="gold" style="width:100%" onclick="openRelationship()">💞 Make CP — Member ID se</button>
 </section>`;}
window.proposeCp=async(id)=>{try{const d=await post('/api/cp/propose',{userId:id});
 toast('💞 CP proposal bhej diya — partner ko PM (Chat) mein show hoga, woh Accept kare to CP ban jayega');closeSheet();
 if(view==='profile')renderProfile();}catch(e){toast(e.message)}};
window.respondCp=async(id,accept)=>{try{const d=await post('/api/cp/respond',{id,accept});
 if(d.user)me=d.user;cpIncoming=(d.cpState&&d.cpState.incoming)||[];updateDmBadge();
 toast(accept?'💞 Mubarak! CP partner ban gaya — CP Lv1, dil seats ke beech shining karega':'Proposal reject kar diya');
 if(view==='chat'&&dmOther){try{await loadDmThread(0);paintChat(true);}catch(_){}}
 else{closeSheet();if(view==='profile')renderProfile();else if(view==='room')renderRoom(true);else render();}
 }catch(e){toast(e.message)}};
window.cancelCp=async(id)=>{try{await post('/api/cp/cancel',{id});toast('Proposal cancel ho gaya');
 if(view==='chat'&&dmOther){try{await loadDmThread(0);paintChat(true);}catch(_){}}
 else if($('sheet')&&!$('sheet').hidden)openRelationship();else if(view==='profile')renderProfile();}catch(e){toast(e.message)}};
window.breakCp=async()=>{const ok=await askSheet({title:'Break CP?',icon:'heart',
  hint:'CP partner, CP level aur dil khatam ho jayega. Ye wapas nahi aayega.',label:'Confirm karne ke liye BREAK likhein',placeholder:'BREAK',okText:'Break CP'});
 if(!ok||String(ok).trim().toUpperCase()!=='BREAK')return;
 try{const d=await post('/api/cp/break',{});if(d.user)me=d.user;toast(d.message||'CP break ho gaya');
  closeSheet();if(view==='profile')renderProfile();else if(view==='room')renderRoom(true);else render();
 }catch(e){toast(e.message)}};
window.sendCpGift=(id,name)=>{giftTab='💞 CP'; /* v169 CP gift = Pyara Song */
 if(room&&(room.members||[]).some(m=>m.userId===id)){openGifts(false,id);return;}
 directGiftTo=id;directGiftQty=1;
 const list=dedupeGifts((cat&&cat.gifts?cat.gifts:[]).filter(g=>g.cat==='CP').sort((a,b)=>((b.sound?1:0)-(a.sound?1:0))||((b.price||0)-(a.price||0)))); /* v236 CP sheet: pyare CP gifts + Pyara, voice pehle */
 sheet(`<h2>💞 CP Gifts — ${esc(name)}</h2>
  <p class="hint">Balance ${coinIc()} ${coins()} • CP gift partner ko jayega, CP level + dil shining badhega 💞</p>
  <div class="row"><span class="hint" style="flex:1">Quantity</span>
  <select onchange="directGiftQty=+this.value">${[1,5,10,50,99].map(q=>`<option value="${q}">×${q}</option>`).join('')}</select></div>
  <div class="grid">${list.map(g=>`<button class="item cp-gift-item" onclick="sendDirectGift('${g.id}')">${art(g.name,g.cat,g.id)}<span class="item-name">${esc(g.name)}</span><span class="price">${coinIc()} ${g.price.toLocaleString()}</span></button>`).join('')}</div>`);};

window.openCredits=()=>{sheet(`<h2>📜 Credits &amp; Licences</h2>
 <p class="hint">Animated emoji by Google (Noto Emoji), CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/</p>
 <p class="hint">Lottie player: lottie-web (Bodymovin), MIT Licence.</p>
 <p class="hint">SVGA player: SVGAPlayer-Web, Apache Licence 2.0. Howler.js, MIT Licence.</p>
 <p class="hint">Room entries, gifts aur frames licensed free packs se hain, sirf is app ke andar istemal ke liye.</p>
 <p class="hint">Mic theme frames: Mistjar (mistjar.com) — free commercial licence.</p>
 <p class="hint">Room backgrounds: Pixabay (pixabay.com) — Pixabay Content License; kuch backgrounds Sahil Khan Online Club ke original design hain.</p>
 <p class="hint">Sahil Khan Online Club — apni awaaz, apna room 🎤</p>`);};
window.openProfileOptions=()=>{
 const fr=frameInfo(displayUser(me));
 const row=(label,sub,fn)=>`<button class="profile-opt-row" onclick="${fn}"><span><b>${label}</b><small>${sub}</small></span><span class="vip-chev">›</span></button>`;
 sheet(`<h2>⚙️ Profile Options</h2>
 ${row('✏️ Edit Profile','Name, bio, country, DP',"openEditProfile()")}
 ${row('🖼️ Profile Photos','3 photos — '+(me.profilePhotos||[]).length+'/3 set',"openEditProfile('photos')")}
 ${row('📷 Custom DP','Apni DP photo lagayein','openCustomDp()')}
 ${row('✨ Background','Profile background badlein',"openCustomDp('bg')")}
 ${row('🖼️ DP Frame',fr?fr.name+' — Wear / Remove':'No frame — tap to wear','openFrameSheet()')}
 ${row('👛 Wallet',coins()+' coins — recharge / diamonds',"closeSheet();go('wallet')")}
 ${row('👑 VIP Center',me.vip?'VIP'+me.vip+' active':'VIP lein',"openVip('vip')")}
 ${row('💎 SVIP Center',me.svip?'SVIP'+me.svip+' active':'SVIP lein',"openVip('svip')")}
 ${row('🛍️ Mall','Frames, cars, bubbles, effects',"openMall()")}
 ${row('🎁 Prop / Bag','Khareedi hui cheezein',"mallBag=true;openMall()")}
 ${row('🛡️ Tribe','Shining agency badge','openTribe()')}
 ${row('⭐ Level / Points','Lv'+me.level+' • '+(me.points||0).toLocaleString()+' pts','openPoints()')}
 ${row('✅ Task Reward','Daily golds lein',"claimDaily('task')")}
 ${row('👑 Title',me.title||'Title equip karein','openTitle()')}
 ${row('🏆 Medals','Apne medals dekhein','openMedals()')}
 ${row('👥 Invitation','Earn golds','openInvitation()')}
 ${row('💬 Messages',dmUnread?dmUnread+' new':'Friends chat',"closeSheet();go('messages')")}
 ${row('💞 CP Partner','CP partner / proposals','openRelationship()')}
 ${row('🎉 Events','Sahil Khan Celebration','openEvents()')}
 ${row('🌟 Celebrity Gift','2000 coins','makeCelebrity()')}
 ${row('🚩 Report Issue','Owner ko bhejein','reportIssue()')}
 ${row('📜 Credits','Licences / attribution','openCredits()')}
 ${me.role==='owner'?row('👑 Owner Page','Sirf Sahil Khan ke liye','openOwner()'):''}
 ${row('🚪 Logout','Account se bahar niklein','logout()')}`);};
async function renderProfile(){
 const [meD0,lb,mom,roomsD,relD,cpD]=await Promise.all([
  api('/api/me').catch(()=>null), /* profile hamesha server se fresh — level/gifted/received purane zero par nahi atke ga */
  api('/api/leaderboard').catch(()=>({top:[],rooms:[]})),
  api('/api/moments').catch(()=>({gifts:[],posts:[],reports:[]})),
  api('/api/rooms').catch(()=>({rooms:[]})),
  api('/api/relationship/mine').catch(()=>({relationships:[]})),
  api('/api/cp/mine').catch(()=>({cp:null,incoming:[],outgoing:[]}))]);
 if(meD0&&meD0.user)me=meD0.user;
 const meD=displayUser(me),isOwner=meD.role==='owner';
 const myRooms=(roomsD.rooms||[]).filter(r=>r.ownerId===me.id);
 const rels=relD.relationships||[];
 const gifts=mom.gifts||[];window._momGifts=gifts;
 const posts=mom.posts||[];
 const mine=gifts.filter(g=>g.fromId===me.id||g.toId===me.id||(!g.fromId&&g.fromName===me.name)||(!g.toId&&g.toName===me.name));
 const filtered=mine.filter(g=>momFilter==='all'||(momFilter==='sent'?g.fromId===me.id:g.toId===me.id));
 const roomCards=buildGiftCards(filtered.filter(g=>g.roomId),gifts);
 const momCards=buildGiftCards(filtered.filter(g=>!g.roomId),gifts);
 window._giftWall={room:roomCards,moments:momCards};
 const totalTypes=mom.giftTotalTypes||(cat.gifts||[]).length||roomCards.length+momCards.length;
 const provider=me.provider?('SIGNED IN WITH '+String(me.provider).toUpperCase()+(me.provider==='x'?' (X)':'')):me.guest?'GUEST ACCOUNT':'EMAIL ACCOUNT';
 const dp=isOwner?OWNER_DP:((me.customDp&&me.picture)?me.picture:(me.picture||DEFAULT_DP));
 const _pfx=(me.equipped&&me.equipped['Profile Effects']&&cat.mall)?cat.mall.find(x=>x.id===me.equipped['Profile Effects']):null;
 const _fr=frameInfo(displayUser(me));const frameCol=(_fr&&_fr.color)||(me.svip>=8?'#38bdf8':me.vip>=7?'#ffd700':'#a855f7');
 const medals=[['Gift',(me.giftSent||0)>0],['Host',myRooms.length>0],['VIP',me.vip>0],['SVIP',me.svip>0],['Friend',(me.following||[]).length>0],['Moment',posts.some(p=>p.userId===me.id)],['Level',me.level>=5],['Charm',(me.giftReceived||0)>0]];
 const medalCount=medals.filter(m=>m[1]).length;
 const notifs=[
  ...(mom.reports||[]).map(r=>`Your report: ${esc(r.text)} — ${r.status==='resolved'?'Resolved ✓':'Owner is reviewing'}`),
  ...gifts.slice(0,6).map(g=>g.fromId===me.id?`You sent ${esc(g.gift)} to ${esc(g.toName)} (${Number(g.cost).toLocaleString()} coins) — tap gift below for full detail`:`${esc(g.fromName)} sent you ${esc(g.gift)} (${Number(g.cost).toLocaleString()} coins) — tap gift below for full detail`),
  'Your daily bonus is ready in the Wallet.'];
 const iconRow=[['Tribe','openTribe()','tent'],['Mall',"openMall()",'bag'],['Prop',"mallBag=true;openMall()",'gift'],['Level',"openVip()",'star'],['Points',"openPoints()",'coin']]
  .map(x=>`<button class="profile-icon-btn" onclick="${x[1]}"><span>${x[0]==='Tribe'?'<span class="tribe337-icon">'+TRIBE_SHIELD+'</span>':icon(x[2],'ic')}</span><small>${x[0]}</small></button>`).join('');
 const menuRow=(label,btn,fn,ic)=>`<button class="profile-menu-row" onclick="${fn}"><span class="profile-menu-ic">${icon(ic,'ic')}</span><b>${label}</b><span class="profile-menu-pill">${btn}</span><span class="vip-chev">›</span></button>`;
 $('app').innerHTML=`<div class="wrap profile-wrap">
 <section class="card center royal-profile profile-bg-${esc(me.profileBg||'royal')}${_pfx?' has-profile-fx':''}${_pfx&&(_pfx.id==='pbg-svip8-dragon-throne'||_pfx.id==='pbg-vip7-phoenix')?' has-vip-parda':''}"${_pfx?` style="background-image:linear-gradient(rgba(10,5,30,.04),rgba(10,5,30,.20)),url(${_pfx.img?assetUrl(_pfx.img)+'?v=405':'https://sahil-khan-assets.pages.dev/assets/'+(MALL_IMG[_pfx.id]||'gifts/palace')+'.webp'});background-size:${(_pfx.id==='pbg-svip8-dragon-throne'||_pfx.id==='pbg-vip7-phoenix')?'100% auto':'cover'};background-repeat:no-repeat;background-position:${(_pfx.id==='pbg-svip8-dragon-throne'||_pfx.id==='pbg-vip7-phoenix')?'center top':'center'}"`:''}>
  ${(me.profilePhotos||[]).length?`<button class="profile-cover" onclick="openEditProfile('photos')" title="Tap to change your 3 profile photos">${me.profilePhotos.slice(0,3).map(p=>`<img loading="lazy" decoding="async" src="${esc(p)}" alt="">`).join('')}</button>`
   :`<button class="profile-cover profile-cover-empty" onclick="openEditProfile('photos')">📷 Add 3 photos behind your profile<span>Tap here — choose 3 pictures from your gallery</span></button>`}
  ${!isOwner&&!me.picture?`<button class="setup-banner" onclick="openEditProfile('photos')">👋 Welcome ${esc(meD.name)}! Tap to set your DP, name and bio ›</button>`:''}
  <div class="cp-dp-wrap">${cpDpBackdrop(cpD&&cpD.cp,190)}<button class="royal-dp${_fr&&_fr.bought?' bought-frame':''}${_fr?'':' no-frame'}" style="--vc:${frameCol};--fc:${frameCol}" title="Tap to set your DP and 3 profile photos" onclick="openEditProfile('photos')" aria-label="Edit DP and profile photos">
   <img loading="lazy" decoding="async" src="${dp}" alt="${esc(meD.name)}">${_fr?'':'<i></i>'}${_fr&&_fr.img?svgaFrameHtml(_fr,true):''}${_fr?'':'<span class="frame-spark f1"></span><span class="frame-spark f2"></span>'}<span class="dp-cam">📷</span></button></div>
  <div class="frame-wear-row profile-frame-row"><button class="frame-wear-btn" onclick="openFrameSheet('profile')">🖼️ Wear Frame</button><button class="frame-remove-btn2" ${_fr?'':'disabled'} onclick="removeFrame('profile')">✕ Remove</button></div>
  <button class="profile-options-btn" onclick="openProfileOptions()">⚙️ Options</button>
  <h2 class="royal-name">${esc(meD.name)}</h2>
  <p class="royal-tag">${me.bio?esc(me.bio):isOwner?'🎤 King of the voice party • Singing, friendship and fun':'✏️ Add your bio — tap Edit Profile'}</p>
  <p class="royal-pills"><span>${flagEmoji(me.country||'Pakistan')} ${esc(me.country||'Pakistan')}</span>
   <span>Level ${me.level} • ${(me.xp||0).toLocaleString()} XP</span>
   <span>${isOwner?'Unlimited coins':coinIc()+' '+coins()+' coins'}</span>
   <span>🎁 ${(me.giftSent||0).toLocaleString('en-IN')} gifted</span>
   <span>🎁 ${(me.giftReceived||0).toLocaleString('en-IN')} received</span>
   <span>💎 ${(me.diamonds||0).toLocaleString('en-IN')} diamonds</span>
   ${isOwner?`<span class="pill-gold pf332-owner"><img class="pf332-owner-dp" src="${dp}" alt="" loading="lazy" decoding="async">Owner</span>`:''}
   ${me.vip?`<span class="pill-gold pf328-pill"><img class="pf328-badge-logo" src="${assetUrl('assets/vip7-royal-emblem.webp')}?v=328" alt="" loading="lazy" decoding="async">VIP${me.vip} FULL</span>`:''}
   ${me.svip?`<span class="pill-ice pf328-pill"><img class="pf328-badge-logo" src="${assetUrl('assets/svip8-ice-dragon-crest.webp')}?v=328" alt="" loading="lazy" decoding="async">SUPER SVIP${me.svip} FULL</span>`:''}
   ${tribeBadgeHtml(me)}<span class="gold-id">ID ${esc(meD.displayId)}</span></p>
  ${vipStrip(me,true)}
  <p class="profile-social"><span><b>${me.followersCount||0}</b> Followers</span><span><b>${me.followingCount||0}</b> Following</span><span><b>${me.friendsCount||0}</b> Friends</span></p>
 </section>
 <section class="card pf320">
  <div class="pf320-head"><span class="pf330-dpwrap"><img class="pf320-dp" src="${dp}" alt="" loading="eager" fetchpriority="high" decoding="async"></span>
   <div class="pf320-id"><span class="pf336-nameplate"><b>${esc(meD.name)}</b></span>
    <span class="pf320-badges">${isOwner?`<i class="pf320-badge gold pf332-owner"><img class="pf332-owner-dp" src="${dp}" alt="" loading="lazy" decoding="async">Owner</i>`:''}${me.vip?`<i class="pf320-badge vip"><img class="pf328-badge-logo" src="${assetUrl('assets/vip7-royal-emblem.webp')}?v=328" alt="" loading="lazy" decoding="async">VIP${me.vip}</i>`:''}${me.svip?`<i class="pf320-badge svip"><img class="pf328-badge-logo" src="${assetUrl('assets/svip8-ice-dragon-crest.webp')}?v=328" alt="" loading="lazy" decoding="async">SVIP${me.svip}</i>`:''}<i class="pf320-badge lv">Lv${me.level}</i><i class="pf320-badge dia">💎 ${(me.diamonds||0).toLocaleString()}</i></span>
    <button class="pf320-copy pf328-copy" onclick="copyMyId('${esc(meD.displayId)}')"><span>ID:${esc(meD.displayId)}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span>Copy</span></button><button class="pf335-like" title="Profile likes" onclick="openProfileLikes('${me.id}')">❤️ ${(me.likesCount||0).toLocaleString()} Likes</button></div>
</div>
  ${tribeProfileStrip(me)}
  <div class="pf320-counts">
   <span><b>${me.followingCount||0}</b><small>Following</small></span>
   <span><b>${me.friendsCount||0}</b><small>Friends</small></span>
   <span><b>${me.followersCount||0}</b><small>Followers</small></span>
   <span><b>${me.visitorsCount||0}</b><small>Visitors</small></span></div>
  <button class="pf320-banner" onclick="go('home')"><img decoding="async" src="${assetUrl('assets/royal-banner.webp')}?v=321" alt="" loading="lazy" onerror="this.remove()"><span>SAHIL KHAN HALL OF GLORY</span></button>
  <button class="pf320-wallet" onclick="go('wallet')"><b>Wallet</b><span>${coinIc()} ${isOwner?'∞':coins()} ›</span></button>
  <div class="pf320-viprow">
   <button class="pf320-vip" onclick="openVip()"><b>VIP</b><small>${me.vip?'VIP'+me.vip+' Active':'Join ›'}</small><img decoding="async" class="pf325-logo pf325-vip-logo" src="${assetUrl('assets/vip7-royal-emblem.webp')}?v=325" alt="VIP7 logo" loading="lazy"></button>
   <button class="pf320-svip" onclick="openVip()"><b>SVIP</b><small>${me.svip?'SVIP'+me.svip+' Active':'Join ›'}</small><img decoding="async" class="pf325-logo pf325-svip-logo" src="${assetUrl('assets/svip8-ice-dragon-crest.webp')}?v=325" alt="SVIP8 dragon logo" loading="lazy"></button></div>
  <div class="profile-icon-row">${iconRow}</div>
  ${menuRow('Task','Reward',"claimDaily('task')",'gift')}
  ${menuRow('Title',me.title||'Equip','openTitle()','star')}
  ${menuRow('Medal',medalCount+'/8','openMedals()','trophy')}
  ${menuRow('Invitation','Earn golds','openInvitation()','users')}
 </section>
 ${cpCardHtml(cpD,true)}
 <section class="card"><h3 class="shine">My rooms</h3>
  ${myRooms.map(r=>`<div class="myroom-row"><span>${icon('mic','ic')} <b>${esc(r.name)}</b> <small>${esc(r.type)} • 🔥 ${Number(r.giftTotal||0).toLocaleString()}</small></span>
   <button class="gold small" onclick="joinRoom('${r.id}')">Open</button>
   <button class="small trash-btn" onclick="deleteMyRoom('${r.id}')" aria-label="Delete room">🗑️</button></div>`).join('')||'<p class="hint">No room yet</p><button class="gold" onclick="roomFilter.create=true;go(\'home\')">Create My Room</button>'}
  <h3 class="shine">Intimacy</h3>
  ${rels.length?rels.map(r=>`<div class="myroom-row"><span>${avatarHtml({name:r.fromId===me.id?r.toName:r.fromName},'avatar mini-av')} <b>${esc(r.fromId===me.id?r.toName:r.fromName)}</b> <small>${esc(r.kind)} • ${esc(r.status)}</small></span><span class="profile-menu-pill">${(r.points||0).toLocaleString()} pts</span></div>`).join('')
   :`<div class="myroom-row"><span>${avatarHtml(meD,'avatar mini-av')} <b>${esc(meD.name)}</b></span><span class="profile-menu-pill">${Math.floor(((me.giftSent||0)+(me.giftReceived||0))/1000).toLocaleString()} pts</span></div>
     <button style="width:100%" onclick="openRelationship()">Add Relationship / CP</button>`}
  <h3 class="shine">Friends — follow</h3>
  ${lb.top.filter(u=>u.id!==me.id).slice(0,8).map(u=>{const iFollow=(me.following||[]).includes(u.id),theyFollow=(u.following||[]).includes(me.id);
   return `<p class="lb-row"><button class="lb-profile-btn" onclick="openUserProfile('${u.id}')" title="View profile">${dmAvatar(u,'avatar mini-av')} ${esc(u.name)}</button> <span class="gold-id">${esc(u.displayId)}</span> ${badges(u)}
   <small class="${u.online?'dm-online-txt':'dm-offline-txt'}">${u.online?'● Online':'● Offline'}</small>
   ${iFollow&&theyFollow?`<button class="small gold" onclick="openPrivateChat('${u.id}')">Chat</button>`
    :theyFollow?`<button class="small gold" onclick="followUser('${u.id}')">Follow back</button>`
    :`<button class="small" onclick="followUser('${u.id}')">${iFollow?'Following':'Follow'}</button>`}</p>`;}).join('')||'<p class="hint">No members yet</p>'}
 </section>
 <section class="card notif-card"><h3>Notifications</h3>
  ${notifs.map(n=>`<button class="notif-row" onclick="go('wallet')">${n}</button>`).join('')}</section>
 <section class="card"><h2>Moments</h2>
  <textarea id="moment-text" rows="3" placeholder="What happened in the party today? Tell everyone..."></textarea>
  <button class="gold" onclick="postMoment()">Post</button>
  <div class="moments-posts">${posts.map(p=>`<article class="moment-post">
   <p>${avatarHtml({name:p.name,role:p.role||'member',picture:p.picture,level:p.level,vip:p.vip,svip:p.svip},'avatar mini-av')} <b>${esc(p.name)}</b> ${lvBadge(p)}
   <small>${p.at?new Date(p.at).toLocaleString() : ''}</small></p><p>${esc(p.text)}</p>
   <button class="small ${p.likedByMe?'gold':''}" onclick="likeMoment('${p.id}')">${icon('heart','ic sm')} Like • ${p.likes||0}</button></article>`).join('')||'<p class="hint">No moments yet — post the first one</p>'}</div>
  <div class="row"><input id="p-name" value="${esc(me.name)}"><button onclick="saveProfile()">Save name</button></div>
  <select onchange="setLang(this.value)">${[['en','English'],['ur','اردو'],['ar','العربية'],['hi','हिन्दी'],['bn','বাংলা'],['tr','Türkçe'],['id','Indonesia'],['es','Español'],['fr','Français']]
   .map(x=>`<option value="${x[0]}" ${lang===x[0]?'selected':''}>Language: ${x[1]}</option>`).join('')}</select>
  ${me.role==='owner'?`<button class="gold" style="width:100%" onclick="openOwner()">${icon('crown')} Owner page — only for Sahil Khan ${icon('lock','ic sm')}</button>`
  :''}
  <button style="width:100%;margin-top:8px" onclick="logout()">Logout</button>
 </section>
 ${giftWallCompact(meD,mine,true,mom.gwTotals)}
 <section class="card"><h2>${icon('trophy','ic gold-ic')} Leaderboard</h2>
  ${lb.top.map((u,i)=>`<p class="lb-row">${i+1}. <button class="lb-profile-btn" onclick="openUserProfile('${u.id}')" title="View profile">${avatarHtml(u,'avatar mini-av')} ${esc(u.name)}</button>
  <span class="gold-id">${esc(u.displayId)}</span> ${badges(u)} — ${(u.points||0).toLocaleString()} pts
  ${u.id!==me.id?`<button class="small" onclick="followUser('${u.id}')">${(me.following||[]).includes(u.id)?'Following':'Follow'}</button>`:''}</p>`).join('')}</section>
 </div>${nav()}`;}
function flagEmoji(c){return {Pakistan:'🇵🇰',India:'🇮🇳',Bangladesh:'🇧🇩','Saudi Arabia':'🇸🇦',UAE:'🇦🇪'}[c]||'🌍';}
window.postMoment=async()=>{const el=$('moment-text');const text=(el&&el.value||'').trim();
 if(!text)return toast('Write something first');
 try{await post('/api/moments/post',{text});toast('Moment posted');renderProfile();}catch(e){toast(e.message)}};
window.likeMoment=async(id)=>{try{await post('/api/moments/like',{id});renderProfile();}catch(e){toast(e.message)}};
window.openPoints=()=>sheet(`<h2>${icon('coin','ic gold-ic')} Points</h2>
 <p class="big center">${(me.points||0).toLocaleString()} pts</p>
 <p class="hint center">Level Lv${me.level} • ${(me.xp||0).toLocaleString()} XP • VIP${me.vip} • SVIP${me.svip}</p>
 <button class="gold" style="width:100%" onclick="openVip()">VIP / SVIP Center</button>
 <button style="width:100%;margin-top:8px" onclick="closeSheet();go('wallet')">Recharge</button>`);
window.openMedals=async()=>{const mom=await api('/api/moments').catch(()=>({posts:[]}));
 const roomsD=await api('/api/rooms').catch(()=>({rooms:[]}));
 const medals=[['Gift','gift',(me.giftSent||0)>0],['Host','mic',(roomsD.rooms||[]).some(r=>r.ownerId===me.id)],
  ['VIP','crown',me.vip>0],['SVIP','gem',me.svip>0],['Friend','users',(me.following||[]).length>0],
  ['Moment','spark',(mom.posts||[]).some(p=>p.userId===me.id)],['Level','star',me.level>=5],['Charm','heart',(me.giftReceived||0)>0]];
 const MEDAL_IMG={Gift:'assets/gifts/gift-royal-golden-box.webp',Host:'assets/mic-themes/mic-golden-vip.webp',VIP:'assets/frames/anim-vip7-neon-music-frame.webp',SVIP:'assets/frames/anim-vip8-gold-frame.webp',Friend:'assets/gifts/gift-lovebirds.webp',Moment:'assets/badges/badge-prism-butterfly.webp',Level:'assets/badges/badge-eclipse-crest.webp',Charm:'assets/gifts/gift-diamond-crown-shine.webp'};
 sheet(`<h2>${icon('trophy','ic gold-ic')} Medals ${medals.filter(m=>m[2]).length}/8</h2>
 <div class="grid medal322-grid">${medals.map(m=>`<button class="item medal322 ${m[2]?'tier-on':'medal322-locked'}" onclick="toast('${m[0]} medal ${m[2]?'unlocked ✓':'locked — keep playing'}')"><span class="medal322-disc"><img src="${assetUrl(MEDAL_IMG[m[0]])}?v=322" alt="${m[0]} medal" loading="lazy" decoding="async"></span><span class="item-name">${m[0]} ${m[2]?'✓':''}</span></button>`).join('')}</div>`);};

const PROFILE_BGS=[['royal','Royal Gold',0],['ice','Ice Diamond',5000],['purple','Purple Party',3000],
 ['rose','Rose Pink',3000],['emerald','Emerald',4000],['midnight','Midnight Blue',4000]];
const DEFAULT_AVATARS=[["https://sahil-khan-assets.pages.dev/assets/avatars/avatar-cloud-panda.webp", "Cloud Panda"], ["https://sahil-khan-assets.pages.dev/assets/avatars/avatar-pearl-ocean.webp", "Pearl Ocean"], ["https://sahil-khan-assets.pages.dev/assets/avatars/avatar-neon-dj.webp", "Neon DJ"], ["https://sahil-khan-assets.pages.dev/assets/avatars/avatar-obsidian-knight.webp", "Obsidian Knight"], ["https://sahil-khan-assets.pages.dev/assets/avatars/avatar-nebula-fox.webp", "Nebula Fox"], ["https://sahil-khan-assets.pages.dev/assets/avatars/avatar-lotus-empress.webp", "Lotus Empress"], ["https://sahil-khan-assets.pages.dev/assets/avatars/avatar-lava-guardian.webp", "Lava Guardian"], ["https://sahil-khan-assets.pages.dev/assets/avatars/avatar-lavender-axolotl.webp", "Lavender Axolotl"], ["https://sahil-khan-assets.pages.dev/assets/avatars/avatar-pearl-oracle.webp", "Pearl Oracle"]];
window.setAvatarDp=async(src)=>{try{me=(await post('/api/profile/picture',{picture:src})).user;toast('DP set — shining! ✨');openCustomDp();}catch(e){toast(e.message)}};
window.openCustomDp=(focus)=>{const owned=me.ownedBgs||['royal'];
 const dp=me.role==='owner'?OWNER_DP:((me.customDp&&me.picture)?me.picture:(me.picture||DEFAULT_DP));
 sheet(`<h2>📷 Custom DP</h2>
 <div class="dp-preview profile-bg-${esc(me.profileBg||'royal')}">
  <span class="royal-dp dp-preview-dp"><img loading="lazy" decoding="async" src="${esc(dp)}" alt=""><i></i>
  <span class="frame-spark f1"></span><span class="frame-spark f2"></span></span>
  <b>${esc(displayUser(me).name)}</b><small>${me.customDp?'Your gallery photo is live ✓':'Tap Gallery to set your own photo'}</small></div>
 <label class="gallery-btn">🖼️ Gallery se Photo Chunein
  <input type="file" accept="image/*" class="file-overlay" onchange="uploadDp(this)"></label>
 ${me.customDp?`<button class="dp-remove-btn" onclick="removeDp()">Remove custom DP</button>`:''}
 <h3 class="shine">✨ Free Avatar DP — tap karke lagao</h3>
 <div class="avatar-pick-grid">${DEFAULT_AVATARS.map(a=>`<button class="avatar-pick ${me.picture===a[0]?'on':''}" onclick="setAvatarDp('${a[0]}')"><img src="${a[0]}?v=254" alt="${a[1]}" loading="lazy" decoding="async"><small>${a[1]}</small></button>`).join('')}</div>
 <h3 class="shine" ${focus==='bg'?'id="dp-bg-head"':''}>✨ Shining Background — purchase & wear</h3>
 <p class="hint">${coinIc()} ${coins()} coins • tap a background to buy / wear it on your profile.</p>
 <div class="dp-bg-grid">${PROFILE_BGS.map(b=>{const has=owned.includes(b[0])||b[2]===0,on=(me.profileBg||'royal')===b[0];
  return `<button class="dp-bg-card profile-bg-${b[0]} ${on?'on':''}" onclick="buyProfileBg('${b[0]}')">
   <span class="dp-bg-swatch"><img loading="lazy" decoding="async" src="${esc(dp)}" alt=""></span><b>${b[1]}</b>
   <small>${on?'Wearing ✓':has?'Wear free':coinIc()+' '+b[2].toLocaleString()+' coins'}</small></button>`;}).join('')}</div>`);
 if(focus==='bg')setTimeout(()=>{const h=$('dp-bg-head');if(h)h.scrollIntoView({behavior:'smooth',block:'center'});},60);};
window.uploadDp=(input,after)=>{const file=input.files&&input.files[0];if(!file)return;
 if(!file.type.startsWith('image/'))return toast('Photo file chunein');
 toast('Photo upload ho rahi hai…');
 const rd=new FileReader();
 rd.onload=()=>{const img=new Image();
  img.onload=async()=>{try{const side=Math.min(img.width,img.height);
   const cv=document.createElement('canvas');cv.width=cv.height=512;
   cv.getContext('2d').drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,512,512);
   const data=cv.toDataURL('image/jpeg',0.85);
   me=(await post('/api/profile/picture',{picture:data})).user;
   toast('Custom DP set — shining! ✨');showFx('Crown','Custom DP set');if(after==='edit')openEditProfile();else openCustomDp();
  }catch(e){toast(e.message)}};
  img.onerror=()=>toast('Photo read nahi hui, dusri try karein');img.src=rd.result;};
 rd.readAsDataURL(file);};
window.removeDp=async()=>{try{me=(await post('/api/profile/picture',{picture:''})).user;
 toast('Custom DP removed');openCustomDp();}catch(e){toast(e.message)}};
window.buyProfileBg=async(bg)=>{try{const d=await post('/api/profile/background',{bg});me=d.user;
 toast(d.bought?'Background purchased & wearing ✨':'Background wearing ✨');
 if(d.bought)showFx('Crown','New shining background');openCustomDp('bg');}catch(e){toast(e.message)}};

/* ===== Profile photos: DP + 3 pictures behind the profile (v43) =====
   Phone photos are compressed in steps until they fit the server limit, so a
   big gallery photo no longer fails silently; uploads run one by one. */
async function photoToDataUrl(file){
 if(!file||!/^image\//.test(file.type||''))throw new Error('Please choose a photo from your gallery');
 let bmp=null,url='';
 try{ if(window.createImageBitmap){try{bmp=await createImageBitmap(file,{imageOrientation:'from-image'});}catch(_){bmp=await createImageBitmap(file);}} }catch(_){bmp=null;}
 if(!bmp){ url=URL.createObjectURL(file);
  bmp=await new Promise((res,rej)=>{const img=new Image();
   img.onload=()=>res(img);img.onerror=()=>rej(new Error('This photo could not be read — please choose a JPG or PNG photo'));img.src=url;}); }
 const iw=bmp.width,ih=bmp.height;
 try{
  for(const maxW of [900,720,560,440,340]){
   const w=Math.min(maxW,iw),h=Math.max(1,Math.round(ih*w/iw));
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;
   cv.getContext('2d').drawImage(bmp,0,0,w,h);
   for(const q of [0.8,0.68,0.56,0.45]){
    const data=cv.toDataURL('image/jpeg',q);
    if(data.length<=520000)return data;
   }
  }
  throw new Error('Photo is too big — please choose a smaller photo');
 }finally{ if(bmp&&bmp.close)bmp.close(); if(url)URL.revokeObjectURL(url); }}
window.openEditProfile=(focus)=>{const photos=(me.profilePhotos||[]).slice(0,3);
 const dp=me.role==='owner'?OWNER_DP:((me.customDp&&me.picture)?me.picture:(me.picture||DEFAULT_DP));
 const slots=[0,1,2].map(i=>photos[i]
  ?`<span class="edit-photo"><img loading="lazy" decoding="async" src="${esc(photos[i])}" alt="Profile photo ${i+1}">
    <label class="edit-photo-change">Change<input type="file" accept="image/*" class="file-overlay" onchange="uploadCoverPhotos(this,${i})"></label>
    <button class="edit-photo-remove" onclick="removeCoverPhoto(${i})" aria-label="Remove photo ${i+1}">✕</button>
    <small class="edit-photo-num">${i+1}</small></span>`
  :`<label class="edit-photo add-photo">＋<small>Add photo ${i+1}</small>
    <input type="file" accept="image/*" class="file-overlay" onchange="uploadCoverPhotos(this,${i})"></label>`).join('');
 sheet(`<h2>✏️ Edit Profile</h2>
 <div class="edit-dp-row"><span class="royal-dp small-dp edit-dp"><img loading="lazy" decoding="async" src="${esc(dp)}" alt=""><i></i></span>
 <label class="gallery-btn edit-gallery">📷 DP Change
  <input type="file" accept="image/*" class="file-overlay" onchange="uploadDp(this,'edit')"></label></div>
 <button class="frame-row-btn" onclick="openFrameSheet('edit')"><span>🖼️ DP Frame</span><b>${(()=>{const f=frameInfo(displayUser(me));return f?esc(f.name)+' — Wear / Remove':'No frame — tap to wear';})()}</b><span class="vip-chev">›</span></button>
 <h3 class="shine" id="edit-photos-head">🖼️ Profile Photos (${photos.length}/3)</h3>
 <p class="hint">Set 3 pictures — they show behind your profile, and everyone who opens your profile can see them. Tap a photo to change it, ✕ to remove it.</p>
 <div class="edit-photo-grid edit-photo-grid-3">${slots}</div>
 ${photos.length<3?`<label class="gallery-btn edit-add-all">📷 Choose ${3-photos.length} photo${3-photos.length>1?'s':''} from gallery
  <input type="file" accept="image/*" multiple class="file-overlay" onchange="uploadCoverPhotos(this)"></label>`:''}
 ${photos.length?`<button class="dp-remove-btn" onclick="clearCoverPhotos()">Remove all profile photos</button>`:''}
 <label class="edit-label">Name</label>
 <input id="e-name" maxlength="40" value="${esc(me.name||'')}" placeholder="Your name">
 <label class="edit-label">Bio</label>
 <textarea id="e-bio" rows="3" maxlength="160" placeholder="Write something about yourself…">${esc(me.bio||'')}</textarea>
 <label class="edit-label">Country</label>
 <input id="e-country" maxlength="40" value="${esc(me.country||'Pakistan')}" placeholder="Country">
 <button class="gold" style="width:100%;margin-top:12px" onclick="saveEditProfile()">Save Profile</button>`);
 if(focus==='photos')setTimeout(()=>{const h=$('edit-photos-head');if(h)h.scrollIntoView({behavior:'smooth',block:'start'});},60);};
window.saveEditProfile=async()=>{if(!$('e-name').value.trim())return toast('Write your name');
 try{me=(await post('/api/profile/update',{name:$('e-name').value,bio:$('e-bio').value,country:$('e-country').value})).user;
  toast('Profile saved ✓');closeSheet();renderProfile();}catch(e){toast(e.message)}};
window.removeCoverPhoto=async i=>{try{me=(await post('/api/profile/photos',{action:'remove',index:i})).user;
 toast('Photo removed');openEditProfile('photos');}catch(e){toast(e.message)}};
window.clearCoverPhotos=async()=>{try{me=(await post('/api/profile/photos',{action:'clear'})).user;
 toast('All profile photos removed');openEditProfile('photos');}catch(e){toast(e.message)}};
window.uploadCoverPhotos=async(input,slot)=>{
 const room=slot!=null?1:3-(me.profilePhotos||[]).length;
 const files=[...(input.files||[])].slice(0,Math.max(0,room));
 input.value='';
 if(!files.length)return toast('Your 3 profile photos are full — tap a photo to change it, or remove one first');
 let ok=0;
 for(let k=0;k<files.length;k++){
  toast('Photo '+(k+1)+' of '+files.length+' uploading…');
  try{const data=await photoToDataUrl(files[k]);
   const payload=slot!=null?{action:'set',index:slot,photo:data}:{photo:data};
   me=(await post('/api/profile/photos',payload)).user;ok++;
  }catch(e){toast(e.message);}
 }
 if(ok)toast(ok===1?'Profile photo set ✓':'Profile photos set ✓ ('+(me.profilePhotos||[]).length+'/3)');
 openEditProfile('photos');};

/* ===== View another member's profile — 3 photos behind the profile ===== */
window.openUserProfile=async(id)=>{
 if(me&&id===me.id){go('profile');return;}
 sheet('<h2>👤 Profile</h2><p class="hint center">Loading profile…</p>');
 try{const d=await api('/api/users/'+encodeURIComponent(id)+'/profile');
  const u=displayUser(d.user),photos=(u.profilePhotos||[]).slice(0,3);
  const gifts=d.gifts||[];window._momGifts=gifts;
  const received=gifts.filter(g=>g.toId===u.id),sent=gifts.filter(g=>g.fromId===u.id);
  const roomCards=buildGiftCards(received.filter(g=>g.roomId),gifts);
  const momCards=buildGiftCards(received.filter(g=>!g.roomId),gifts);
  window._giftWall={room:roomCards,moments:momCards};
  const totalTypes=d.giftTotalTypes||(cat.gifts||[]).length||roomCards.length+momCards.length;
  const recRow=g=>`<button class="gift-record-row" onclick="giftBio(${gifts.indexOf(g)})">
   ${giftArtHD(g.gift)}${avatarHtml(giftSender(g),'avatar mini-av')}<span class="gift-record-txt"><b>${esc(g.gift)} ×${g.qty||1}</b>
   <small>${esc(g.fromName)} → ${esc(g.toName)}${g.roomName?' • '+esc(g.roomName):''}<br>${g.at?new Date(g.at).toLocaleString():''}</small></span>
   <span class="gift-record-coins">${Number(g.cost||0).toLocaleString()} coins</span></button>`;
  const iFollow=(me.following||[]).includes(u.id);
  const friend=d.relation&&d.relation.friend;
  const _upfx=(u.equipped&&u.equipped['Profile Effects']&&cat.mall)?cat.mall.find(x=>x.id===u.equipped['Profile Effects']):null;
  sheet(`<div class="user-profile">
  ${_upfx&&_upfx.img?`<div class="profile-cover user-profile-cover" style="background-image:linear-gradient(rgba(10,5,30,.04),rgba(10,5,30,.20)),url(${assetUrl(_upfx.img)}?v=405);background-size:cover;background-repeat:no-repeat;background-position:${(_upfx.id==='pbg-svip8-dragon-throne'||_upfx.id==='pbg-vip7-phoenix')?'center top':'center'};min-height:${(_upfx.id==='pbg-svip8-dragon-throne'||_upfx.id==='pbg-vip7-phoenix')?'230px':'150px'}"></div>`:photos.length?`<div class="profile-cover user-profile-cover">${photos.map(p=>`<img loading="lazy" decoding="async" src="${esc(p)}" alt="">`).join('')}</div>`
   :'<div class="profile-cover profile-cover-empty user-profile-cover">🖼️ No profile photos yet</div>'}
  <div class="user-profile-dp"><span class="dp-wrap pf330-dpwrap2">${cpDpBackdrop(u.cp,150)}${avatarHtml(u,'avatar user-profile-av')}<button class="pf330-heart pf330-heart-lg${d.likedByMe?' on':''}" title="Like / kis kis ne like kiya" aria-label="Profile likes" onclick="openProfileLikes('${u.id}')">❤️</button><button class="dp-dots" title="More" aria-label="More options" onclick="profileDotsMenu('${u.id}','${esc(u.name).replace(/'/g,"\\'")}','${u.displayId||''}')">•••</button></span></div>
  <h2 class="royal-name pf336-nameplate pf336-nameplate-center"><b>${esc(u.name)}</b></h2>
  ${tribeProfileStrip(u)}
  <p class="royal-tag">${u.bio?esc(u.bio):'🎤 Sahil Khan Voice Club member'}</p>
  <p class="royal-pills"><span>${flagEmoji(u.country||'Pakistan')} ${esc(u.country||'Pakistan')}</span>
   <span>Level ${u.level||0} • ${(u.xp||0).toLocaleString()} XP</span><span class="gold-id">ID ${esc(u.displayId||'')}</span>
   ${u.role==='owner'?`<span class="pill-gold pf332-owner"><img class="pf332-owner-dp" src="${OWNER_DP}" alt="" loading="lazy" decoding="async">Owner</span>`:''}
   ${room&&roomRoleOfId(u.id)==='super'?'<span class="pill-gold">⭐ Super Admin</span>':room&&roomRoleOfId(u.id)==='admin'?'<span class="pill-gold">🛡️ Admin</span>':''}
   ${u.vip?`<span class="pill-gold pf328-pill"><img class="pf328-badge-logo" src="${assetUrl('assets/vip7-royal-emblem.webp')}?v=328" alt="" loading="lazy" decoding="async">VIP${u.vip}</span>`:''}
   ${u.svip?`<span class="pill-ice pf328-pill"><img class="pf328-badge-logo" src="${assetUrl('assets/svip8-ice-dragon-crest.webp')}?v=328" alt="" loading="lazy" decoding="async">SVIP${u.svip}</span>`:''}
   <span>${u.online?'● Online':'● Offline'}</span></p>
  <p class="hint center">${(u.giftSent||0).toLocaleString()} coins gifted • ${(u.giftReceived||0).toLocaleString()} received</p>
  <div class="pf320-counts">
   <span><b>${u.followingCount||0}</b><small>Following</small></span>
   <span><b>${u.friendsCount||0}</b><small>Friends</small></span>
   <span><b>${u.followersCount||0}</b><small>Followers</small></span>
   <span><b>${u.visitorsCount||0}</b><small>Visitors</small></span></div>
  <div class="row pf320-actions">
   <button class="gold" onclick="likeProfile('${u.id}')">${d.likedByMe?'❤️ Liked ✓':'❤️ Like'} • ${(u.likesCount||0).toLocaleString()}</button>
   <button class="${iFollow?'':'gold'}" onclick="followFromProfile('${u.id}')">${iFollow?'Following ✓':'➕ Follow'}</button>
   <button onclick="copyMyId('${esc(u.displayId||'')}')">ID:${esc(u.displayId||'')} ⧉</button></div>
  ${u.cp&&u.cp.partner?cpCardHtml({cp:u.cp},false,u):''}
  ${vipStrip(u,false)}
  <div class="row user-profile-btns">
   <button class="gold profile-gift-btn" onclick="giftFromProfile('${u.id}','${esc(u.name).replace(/'/g,"\\'")}')">🎁 Send Gift</button>
   ${room&&(room.seats||[]).some(x=>x.userId===u.id)?`<button class="gold" onclick="closeSheet();toggleMicEmojiPanel(null,'${u.id}')">🐱 Send Sticker</button>`:''}
   ${friend?`<button class="gold" onclick="closeSheet();openPrivateChat('${u.id}')">💬 Chat</button>`:''}
   <button class="${iFollow?'':'gold'}" onclick="followFromProfile('${u.id}')">${iFollow?'Following ✓':'Follow'}</button>
  </div>
  ${(()=>{const r=d.cpRel||{};
   if(r.isPartner)return ''; /* v296: Send CP Gift upar full CP card mein hai */
   if(r.incoming)return `<div class="cp-req-row"><span>💞 <b>${esc(u.name)}</b> ne CP proposal bheja hai</span>
     <button class="gold small" onclick="respondCp('${r.incoming.id}',true)">Accept 💞</button>
     <button class="small" onclick="respondCp('${r.incoming.id}',false)">Reject</button></div>`;
   if(r.outgoing)return `<div class="cp-req-row"><span>⏳ Pending — ${esc(u.name)} ke PM Accept ka wait hai</span>
     <button class="gold small" onclick="resendCp('${r.outgoing.id}')">Resend 💞</button>
     <button class="small" onclick="cancelCp('${r.outgoing.id}');setTimeout(()=>openUserProfile('${u.id}'),350)">Cancel</button></div>`;
   if(r.iHaveCp)return `<p class="hint center">💞 Aapka CP pehle se hai — ek banda, ek hi CP</p>`;
   if(r.theyHaveCp)return `<p class="hint center">💞 ${esc(u.name)} ka CP pehle se hai</p>`;
   return `<div class="row"><button class="gold cp-make-btn" style="flex:1" onclick="proposeCp('${u.id}')">💞 Make CP</button></div>`;})()}
  ${giftWallCompact(u,gifts,false,d.gwTotals)}
  </div>`);
 }catch(e){sheet('<h2>👤 Profile</h2><p class="hint center">📶 '+esc(e.message)+'</p><button class="gold" style="width:100%" onclick="openUserProfile(\''+id+'\')">↻ Dobara try karein</button>');}};
window.followFromProfile=async(id)=>{try{me=(await post('/api/follow',{userId:id})).user;
 toast('Done ✓');openUserProfile(id);}catch(e){toast(e.message)}};
window.copyMyId=async(id)=>{try{await navigator.clipboard.writeText(String(id));toast('ID copied ✓ '+id);}catch(e){toast('ID: '+id);}};
window.likeProfile=async(id)=>{try{const d=await post('/api/profile/like',{userId:id});toast(d.liked?'❤️ Liked':'Like removed');openUserProfile(id);}catch(e){toast(e.message)}};
/* v330 DP heart: count + kis kis ne like kiya list, tap liker = uski profile */
window.openProfileLikes=async(id)=>{
 sheet('<h2>❤️ Profile Likes</h2><p class="hint center">Loading…</p>');
 try{const d=await api('/api/users/'+encodeURIComponent(id)+'/likes');
  const t=displayUser(d.user),likers=d.likers||[];
  sheet(`<h2>❤️ Profile Likes</h2>
  <div class="pf330-count"><span class="pf330-big-heart">❤️</span><b>${(d.likesCount||0).toLocaleString()}</b><small>${d.likesCount===1?'bande ne':'bandon ne'} ${esc(t.name)} ki profile like ki hai</small></div>
  ${d.isMe?'':`<button class="gold pf330-toggle" onclick="toggleLikeFromList('${t.id}')">${d.likedByMe?'❤️ Liked ✓ — tap to remove':'❤️ Like this profile'}</button>`}
  <div class="pf330-list">${likers.map(x=>{const xu=displayUser(x);return `<button class="pf330-row" onclick="${xu.id===me.id?"closeSheet();go('profile')":`openUserProfile('${xu.id}')`}">
    ${avatarHtml(xu,'avatar mini-av')}<span class="pf330-row-txt"><b>${esc(xu.name)}</b><small>ID:${esc(xu.displayId||'')} • Lv${xu.level||0}${xu.vip?' • VIP'+xu.vip:''}${xu.svip?' • SVIP'+xu.svip:''} • ${xu.online?'● Online':'● Offline'}${x.likedAt?' • '+new Date(x.likedAt).toLocaleDateString():''}</small></span><span class="pf330-row-heart">❤️</span></button>`;}).join('')
   ||'<p class="hint center">Abhi kisi ne like nahi kiya — pehla heart aapka ho sakta hai ❤️</p>'}</div>`);}
 catch(e){sheet('<h2>❤️ Profile Likes</h2><p class="hint center">📶 '+esc(e.message)+'</p>');}};
window.toggleLikeFromList=async(id)=>{try{const d=await post('/api/profile/like',{userId:id});toast(d.liked?'❤️ Liked':'Like removed');openProfileLikes(id);}catch(e){toast(e.message)}};
/* Profile sheet se gift: room mein saath ho to room gift (effect sab ko dikhe),
   warna direct gift — coins katega, usko diamonds + gift wall par record milega. */
let directGiftTo='',directGiftQty=1;
window.giftFromProfile=(id,name)=>{
 if(room&&(room.members||[]).some(m=>m.userId===id)){giftTab='Recommend';openGifts(false,id);return;}
 directGiftTo=id;directGiftQty=1;
 const list=dedupeGifts((cat&&cat.gifts?cat.gifts:[]).filter(g=>['Recommend','CP','Lucky'].includes(g.cat))).slice(0,28);
 sheet(`<h2>${icon('gift')} Gift for ${esc(name)} — ${coinIc()} ${coins()}</h2>
 <div class="row"><span class="hint" style="flex:1">Gift chunein, seedha ${esc(name)} ko jayega 🎁</span>
 <select onchange="directGiftQty=+this.value">${[1,5,10,50,99].map(q=>`<option value="${q}">×${q}</option>`).join('')}</select></div>
 <div class="grid">${list.map(g=>`<button class="item" onclick="sendDirectGift('${g.id}')">${art(g.name,g.cat,g.id)}<span class="item-name">${esc(g.name)}</span><span class="price">${g.price?coinIc()+' '+g.price.toLocaleString():'FREE'}</span></button>`).join('')||'<p class="hint">Gifts loading…</p>'}</div>
 <button style="width:100%" onclick="openUserProfile('${id}')">‹ Back to Profile</button>`);};
window.sendDirectGift=async(gid)=>{_skUnlockAudio();try{const d=await post('/api/gift/direct',{giftId:gid,qty:directGiftQty,toUserId:directGiftTo,roomId:(room&&room.id)||window._lastRoomId||undefined});
 me=d.user;closeSheet();toast('Gift sent 🎁 '+(d.gift?d.gift.gift+' → '+d.gift.toName:''));levelUpToast(d);cpToast(d);
 if(d.gift)showFx(d.gift.gift,d.gift.fromName+' → '+d.gift.toName,9000,{eventId:(d.gift&&d.gift.id)||'',from:d.gift.fromName,to:d.gift.toName,fromId:d.gift.fromId,toId:d.gift.toId,fromPicture:d.gift.fromPicture||'',toPicture:d.gift.toPicture||'',qty:d.gift.qty,cp:!!(d.cp&&d.cp.cpGift),cpLevel:d.cp&&d.cp.partner?d.cp.level:0});if(view==='room')renderRoom(true);else render();}
 catch(e){toast(e.message)}};

/* v337 Tribe: shining design purchase = agency pehchan. Design Tribe
   par lagta hai, har member ke profile/seat/chat par wahi shining
   badge chamakta hai. Owner ke liye khususi Sahil Royal colour. */
window._tribeDesign='';
window.openTribe=async()=>{let d;try{d=await api('/api/tribe');}catch(e){return toast(e.message);}
 const tribes=d.tribes||[],designs=d.designs||[];
 const myOwned=tribes.find(t=>t.isOwner)||null;
 const mine=tribes.find(t=>t.active)||tribes.find(t=>t.mine)||null;
 const isOwner=me&&me.role==='owner';
 if(isOwner)window._tribeDesign='sahil-royal';
 else if(!window._tribeDesign||window._tribeDesign==='sahil-royal')window._tribeDesign=(myOwned&&myOwned.designKey)||'royal-gold';
 const sel=window._tribeDesign;
 const designCard=ds=>{const locked=ds.exclusive==='owner'&&!isOwner;
  const owned=myOwned&&(myOwned.ownedDesigns||[]).includes(ds.key);
  const active=myOwned&&myOwned.designKey===ds.key;
  const btn=locked?'<small>Owner only</small>'
   :active?'<small>Active ✓</small>'
   :myOwned?`<button class="small gold" onclick="buyTribeDesign('${myOwned.id}','${ds.key}')">${owned?'Apply':coinIc()+' '+Number(ds.price).toLocaleString()+' Buy & Apply'}</button>`
   :`<button class="small ${sel===ds.key?'gold':''}" onclick="pickTribeDesign('${ds.key}')">${sel===ds.key?'Selected ✓':coinIc()+' '+Number(ds.price).toLocaleString()}</button>`;
  return `<div class="tribe337-design${active||(!myOwned&&sel===ds.key)?' sel':''}${ds.exclusive?' owner-design':''}" style="${tribeVars(ds)}">
   <span class="tribe337-badge tribe337-preview">${TRIBE_SHIELD}<b>${esc(myOwned?myOwned.name:(isOwner?'Sahil Khan Tribe':'Your Tribe'))}</b><em class="tribe339-lv${(myOwned?myOwned.levelFull:isOwner)?' tribe340-max':''}">Lv${myOwned?(myOwned.level||1):(isOwner?100:1)}${(myOwned?myOwned.levelFull:isOwner)?' MAX':'/'+(myOwned?(myOwned.levelMax||100):100)}</em></span>
   <b>${esc(ds.name)}${ds.exclusive?' 👑':''}</b>${btn}</div>`;};
 const tribeRow=t=>{const dsgn=tribeDesignOf(t);
  return `<div class="tribe337-row" ${dsgn?`style="${tribeVars(dsgn)}"`:''}>
   <span class="tribe337-row-txt">${t.design?tribeBadgeHtml({tribe:t}):`<b>${esc(t.name)}</b>`}
   <small>${esc(t.ownerName||'')} ki agency • ${t.memberCount} members • Lv${t.level||1}/${t.levelMax||100}${t.levelFull?' MAX':''}${t.design?' • '+esc(t.design.name):' • design nahi laga'}</small></span>
   ${t.active?'<span class="profile-menu-pill">My Tribe ✓</span>'
     :t.mine?`<button class="small gold" onclick="equipTribe('${t.id}')">Lagayein</button>`
     :`<button class="small gold" onclick="joinTribe('${t.id}')">Join</button>`}
   ${t.mine&&!t.isOwner?`<button class="small" onclick="leaveTribe('${t.id}')">Leave</button>`:''}</div>`;};
 const levelBox=t=>{if(!t)return'';const lv=t.level||1;
  return `<div class="tribe339-level"><div class="tribe339-level-head"><b>⭐ Tribe Level ${lv} / ${t.levelMax||100}${t.levelFull?' MAX — FULL':''}</b><span>${t.xp||0}${t.levelFull?'':' / '+(t.nextXp||0)} XP</span></div>
  <div class="tribe339-bar"><i style="width:${t.progress||0}%"></i></div>
  <small>Sab Tribe Level Lv1 se shuru hoti hai, MAX Level Lv100 hai. Owner ki Tribe Lv100 MAX FULL hai. Naya member join/sign-up = +20 XP, roz member check-in = +5 XP, agency host check-in = +10 XP. Members badhenge, Tribe level badhega.</small>
  ${t.mine?`<button class="small gold" onclick="tribeCheckin('${t.id}')">Roz ka Tribe Check-in</button>`:''}
  <div class="tribe339-rewards">${(t.rewards||[]).map(r=>`<div class="tribe339-reward${r.unlocked?' unlocked':''}${r.claimed?' claimed':''}">
   <b>Lv${r.level}</b><span>🎁 ${esc(r.giftName)} ×${r.giftQty} FREE</span><span>✨ ${esc(r.entryName)} FREE Entry</span>
   ${r.claimed?'<small>Claimed ✓ Bag + Entry lag gaya</small>':r.unlocked&&t.mine?`<button class="small gold" onclick="claimTribeReward('${t.id}',${r.level})">Claim Free</button>`:`<small>${r.unlocked?'Join karke claim karein':'Lv'+r.level+' par khulega'}</small>`}
  </div>`).join('')}</div></div>`;};
 sheet(`<h2>🛡️ Tribe — Shining Agency Badge</h2>
 <p class="hint">Shining design purchase karke apni Tribe / agency par lagayein — phir aapke har member ke profile, mic seat aur chat par wahi shining badge chamkega. Saaf pehchan hogi kis agency ka banda hai.</p>
 ${mine?`<div class="tribe337-mine">${tribeBadgeHtml({tribe:mine},'tribe337-big')}<small>${mine.isOwner?'Aapki agency':'Aap is Tribe ke member hain'} • ${mine.memberCount} members • Tribe Lv${mine.level||1}/${mine.levelMax||100}${mine.levelFull?' MAX FULL':''}</small></div>`
  :isOwner?`<div class="tribe337-mine">${tribeBadgeHtml(me,'tribe337-big')}<small>Owner ki khususi Sahil Royal colour — apni Tribe banayein, har member par yahi chamkega</small></div>`:''}
 ${levelBox(mine||(isOwner?{level:100,levelMax:100,levelFull:true,xp:241100,nextXp:241100,progress:100,rewards:[],mine:false}:null))}
 <h3 class="shine">${myOwned?'Design purchase karke lagayein':'Pehle shining design chunein'}</h3>
 <div class="tribe337-grid">${designs.map(designCard).join('')}</div>
 ${myOwned?'':`<input id="tribe-name" placeholder="New Tribe / agency name" maxlength="60">
 <button class="gold" style="width:100%" onclick="createTribe()">Create Tribe + Shining Design</button>
 <p class="hint">Design ek dafa purchase hota hai, phir hamesha aapki Tribe ka rehta hai. Coins design ke hisaab se katega${isOwner?' — Owner ke liye Sahil Royal bilkul free':''}.</p>`}
 <h3 class="shine">Sab Tribes</h3>
 ${tribes.map(tribeRow).join('')||'<p class="hint">No tribes yet — pehli Tribe aap banayein</p>'}`);};
window.pickTribeDesign=(k)=>{window._tribeDesign=k;openTribe();};
window.createTribe=async()=>{const name=$('tribe-name')&&$('tribe-name').value.trim();
 if(!name)return toast('Tribe ka naam likhein');
 try{const d=await post('/api/tribe',{name,design:window._tribeDesign});
  if(d.user)me=d.user;toast('Tribe ban gayi — shining badge lag gaya ✓');openTribe();}catch(e){toast(e.message)}};
window.buyTribeDesign=async(id,design)=>{try{const d=await post('/api/tribe',{action:'design',id,design});
 if(d.user)me=d.user;toast('Shining design lag gaya — har member par chamkega ✓');openTribe();}catch(e){toast(e.message)}};
window.joinTribe=async(id)=>{try{const d=await post('/api/tribe',{action:'join',id});
 if(d.user)me=d.user;toast('Joined tribe — shining badge aap par bhi lag gaya ✓');openTribe();}catch(e){toast(e.message)}};
window.equipTribe=async(id)=>{try{const d=await post('/api/tribe',{action:'equip',id});
 if(d.user)me=d.user;toast('Tribe badge lag gaya ✓');openTribe();}catch(e){toast(e.message)}};
window.tribeCheckin=async(id)=>{try{const d=await post('/api/tribe',{action:'checkin',id});
 if(d.user)me=d.user;toast(d.already?'Aaj ka Tribe check-in ho chuka hai ✓':'Tribe check-in ✓ +'+d.xpAdded+' XP — level badh raha hai ⭐');openTribe();}catch(e){toast(e.message)}};
window.claimTribeReward=async(id,level)=>{try{const d=await post('/api/tribe',{action:'claim',id,level});
 if(d.user)me=d.user;toast('Tribe Lv'+level+' reward mil gaya 🎁 Free gift Bag mein, free entry lag gayi ✨');openTribe();}catch(e){toast(e.message)}};
window.leaveTribe=async(id)=>{try{const d=await post('/api/tribe',{action:'leave',id});
 if(d.user)me=d.user;toast('Tribe chhod di');openTribe();}catch(e){toast(e.message)}};
window.openRelationship=async()=>{
 const [cpD,relD]=await Promise.all([api('/api/cp/mine').catch(()=>({cp:null,incoming:[],outgoing:[]})),
  api('/api/relationship/mine').catch(()=>({relationships:[]}))]);
 const rels=(relD.relationships||[]).filter(r=>!/CP/i.test(r.kind||''));
 sheet(`<h2>💞 CP Partner</h2>
 ${cpCardHtml(cpD,true)}
 ${!cpD.cp?`<h3 class="shine">Member ID se CP proposal bhejein</h3>
  <input id="cp-id" placeholder="Member ID (e.g. 1002)" inputmode="numeric">
  <button class="gold" style="width:100%" onclick="proposeCpById()">💞 Send CP Proposal</button>
  <p class="hint">Ya room mein kisi ki DP / profile kholo aur wahan <b>💞 Make CP</b> dabao. Dono ki marzi zaroori hai — Accept ke baghair CP nahi banta. Ek banda, ek hi CP.</p>`:''}
 <h3 class="shine">CP Level — dil ka safar</h3>
 <div class="cp-level-row">${[1,3,5,7,10].map(l=>`<span class="cp-level-cell">${cpHeartSvg(l,44)}<small>Lv${l}${l===10?' MAX':''}</small></span>`).join('<span class="cp-arrow">→</span>')}</div>
 <p class="hint center">Lv2 2,000 • Lv3 6,000 • Lv4 15,000 • Lv5 35,000 • Lv6 75,000 • Lv7 150,000 • Lv8 300,000 • Lv9 600,000 • Lv10 1,200,000 pts MAX. Upar ke level hard hain — zyada CP gifting lagegi.</p>
 <h3 class="shine">Other Relationships</h3>
 ${rels.map(r=>`<p class="hint">${esc(r.kind)}: ${esc(r.fromName)} → ${esc(r.toName)} • ${esc(r.status)}</p>`).join('')||'<p class="hint">None yet</p>'}
 <input id="rel-id" placeholder="Member ID"><select id="rel-kind"><option>Brother — 19996 coins</option><option>Sister — 19996 coins</option><option>Brother and Sister — 23996 coins</option><option>Close Friend — 4800 coins</option><option>Confidant — 8000 coins</option><option>Forever Friend — 15996 coins</option></select>
 <button style="width:100%" onclick="sendRelationship()">Send relationship</button>`);};
window.proposeCpById=async()=>{const v=($('cp-id')&&$('cp-id').value||'').trim();
 if(!v)return toast('Member ID likhein');
 try{await post('/api/cp/propose',{displayId:v});toast('💞 CP proposal bhej diya — partner ko PM (Chat) mein show hoga, woh Accept kare to CP ban jayega');openRelationship();}
 catch(e){toast(e.message)}};
window.sendRelationship=async()=>{try{await post('/api/relationship',{displayId:$('rel-id').value,kind:$('rel-kind').value});toast('Sent');openRelationship();}catch(e){toast(e.message)}};

/* v153: DP ke side chhota three-dot — wahan se Report option (Koni). */
window.profileDotsMenu=(userId,name,displayId)=>{
 const _owner=String(displayId)==='1111';
 sheet(`<div class="dp-dots-menu"><h2>${esc(name)} <span class="gold-id">ID ${esc(displayId||'')}</span></h2>
 ${_owner?'<p class="hint">👑 Owner ID 1111 report nahi hoti. Report karne ki koshish par aapki ID ulta 30 minute band ho jayegi.</p>':`<button class="dp-dots-item report-btn" onclick="reportUser('${userId}','${esc(name).replace(/'/g,"\\'")}','${esc(displayId||'')}')">🚩 Report</button>
 <p class="hint">Report proof ke saath Anti-Cheat (Owner) ko jayegi.</p>`}</div>`);};
window.reportIssue=async()=>{const text=await askSheet({title:'Report Issue',icon:'flag',hint:'Tell the Owner what went wrong. Your report goes straight to Sahil Khan.',label:'Describe the issue',placeholder:'Write the problem here…',multiline:true,okText:'Send Report'});if(!text||!text.trim())return;
 try{await post('/api/report',{text:text.trim()});toast('Report sent to Owner');}catch(e){toast(e.message)}};
/* v102 Report ID with proof — 3 photos, 30s video, voice recording.
   Auto-ban nahi: Owner proof dekh kar Accept (strike ban) ya Reject fake. */
let _repPhotos=[],_repVideo=null,_repVoice=null,_repRec=null,_repTarget=null;
function fileToDataUrl(f){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(f);});}
async function compressPhoto(f){const url=await fileToDataUrl(f);
 return new Promise(res=>{const img=new Image();img.onload=()=>{const sc=Math.min(1,900/Math.max(img.width,img.height));
  const c=document.createElement('canvas');c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.72));};
  img.onerror=()=>res(url);img.src=url;});}
window.reportUser=(userId,name,displayId)=>{_repPhotos=[];_repVideo=null;_repVoice=null;_repTarget={userId,name,displayId};
 sheet(`<h2>🚩 Report ID — ${esc(name)} <span class="gold-id">ID ${esc(displayId||'')}</span></h2>
 <p class="hint">Poora process likhein — kya hua, kab, kis room mein. Screenshot/photo aur video proof bhi lagayein. Report Anti-Cheat (Owner) ko jayegi: sahi report par pehle warning, doosri baar ID 30 minute band, teesri baar permanent block. Fake report par ban nahi hoga.</p>
 <label class="rep-label">Reason</label>
 <select id="rep-reason"><option value="abuse">Gaali / badtameezi (chat)</option>
 <option value="voice-abuse">Gaali / badtameezi (voice)</option>
 <option value="other-app">Doosri app ka naam / screenshot / promo</option>
 <option value="spam">Spam / link / number</option><option value="other">Other</option></select>
 <label class="rep-label">Kya hua? Likhein</label>
 <textarea id="rep-text" rows="3" placeholder="Bhai ye masla tha… room, time, kya kaha — sab likhein"></textarea>
 <label class="rep-label">📷 Screenshot / proof photos (max 3)</label>
 <input type="file" id="rep-photos" accept="image/*" multiple onchange="repPhotosPicked(this)">
 <div id="rep-photo-prev" class="rep-prev"></div>
 <label class="rep-label">🎥 Proof video (max 30 second)</label>
 <input type="file" id="rep-video" accept="video/*" onchange="repVideoPicked(this)">
 <div id="rep-video-info" class="hint"></div>
 <label class="rep-label">🎙️ Voice recording proof</label>
 <div class="row"><button class="small gold" id="rep-rec-btn" onclick="repRecord()">● Record voice</button>
 <span id="rep-voice-info" class="hint">Recording optional hai</span></div>
 <button class="gold" style="width:100%;margin-top:12px" onclick="submitReport()">🚩 Send Report with Proof</button>`);};
window.repPhotosPicked=async(inp)=>{const files=[...(inp.files||[])].slice(0,3);
 if((inp.files||[]).length>3)toast('Sirf 3 photos — pehli 3 li gayi');
 _repPhotos=[];for(const f of files)_repPhotos.push(await compressPhoto(f));
 const p=$('rep-photo-prev');if(p)p.innerHTML=_repPhotos.map(x=>`<img loading="lazy" decoding="async" src="${x}" alt="proof">`).join('');};
window.repVideoPicked=async(inp)=>{const f=inp.files&&inp.files[0];_repVideo=null;const info=$('rep-video-info');
 if(!f)return;
 if(f.size>6.5*1024*1024){if(info)info.textContent='⚠️ Video boht bada hai — 30 second ki chhoti/compressed clip chunein';inp.value='';return;}
 const url=URL.createObjectURL(f);const v=document.createElement('video');v.preload='metadata';v.src=url;
 v.onloadedmetadata=async()=>{const dur=v.duration||0;URL.revokeObjectURL(url);
  if(dur>30.5){if(info)info.textContent='⚠️ Video '+Math.round(dur)+' second hai — sirf 30 second tak allowed';inp.value='';return;}
  _repVideo={data:await fileToDataUrl(f),duration:dur};
  if(info)info.innerHTML='✅ Video proof ready — '+Math.round(dur)+' second';};
 v.onerror=()=>{if(info)info.textContent='⚠️ Video read nahi hua — doosri clip try karein';};};
window.repRecord=async()=>{const btn=$('rep-rec-btn'),info=$('rep-voice-info');
 if(_repRec&&_repRec.state==='recording'){_repRec.stop();return;}
 try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  const chunks=[],t0=Date.now();_repRec=new MediaRecorder(stream);
  _repRec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
  _repRec.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());
   const blob=new Blob(chunks,{type:_repRec.mimeType||'audio/webm'});
   _repVoice={data:await fileToDataUrl(blob),duration:(Date.now()-t0)/1000};
   if(btn)btn.textContent='● Record voice';
   if(info)info.textContent='✅ Voice proof ready — '+Math.round(_repVoice.duration)+' second';};
  _repRec.start();if(btn)btn.textContent='■ Stop recording';
  if(info)info.textContent='Recording… max 60 second';
  setTimeout(()=>{if(_repRec&&_repRec.state==='recording')_repRec.stop();},60000);
 }catch(e){toast('Mic permission chahiye voice proof ke liye');}};
window.submitReport=async()=>{if(!_repTarget)return;
 const text=($('rep-text')||{}).value||'';
 if(!text.trim()&&!_repPhotos.length&&!_repVideo&&!_repVoice)
  return toast('Reason likhein ya proof lagayein');
 try{await post('/api/report',{targetId:_repTarget.userId,reason:($('rep-reason')||{}).value||'abuse',
   text:text.trim(),photos:_repPhotos,video:_repVideo,voice:_repVoice,roomId:(room&&room.id)||''});
  closeSheet();toast('🚩 Report proof ke saath Anti-Cheat ko gaya');
 }catch(e){toast(e.message)}};
window.decideReport=async(id,decision)=>{try{const d=await post('/api/owner/report/decide',{id,decision},window._oh);
 toast(decision==='accept'?(d.action==='warning'?'✅ Report accept — pehli WARNING bhej di (ban nahi)'
   :d.permanent?'✅ Report accept — ID PERMANENT block (report strike '+d.strikes+')'
   :'✅ Report accept — ID 30 minute band (report strike '+d.strikes+')')
  :'❌ Fake report reject — ban nahi laga (reporter fake count '+d.fakeReports+')');
 openOwner();}catch(e){toast(e.message)}};
window.saveProfile=async()=>{if(!$('p-name').value.trim())return toast('Write your name');try{me=(await post('/api/profile/update',{name:$('p-name').value,bio:$('p-bio')?$('p-bio').value:me.bio})).user;toast('Name saved');render();}catch(e){toast(e.message)}};
window.followUser=async(id)=>{try{me=(await post('/api/follow',{userId:id})).user;renderProfile();}catch(e){toast(e.message)}};
window.logout=async()=>{stopRtc(true);try{await post('/api/presence',{online:false});}catch(_){}stopPresence();try{await post('/api/auth/logout');}catch(_){}localStorage.removeItem('sk_token');try{localStorage.removeItem('sk_kept_room');localStorage.removeItem('sk_my_seat');}catch(_){}window._keptRoomId=null;closeSheet();if(events)events.close();clearInterval(gameTimer);me=null;room=null;dmUnread=0;view='home';render();};
window.claimOwner=async()=>{if(!me||me.role!=='owner')return;const pin=await askSheet({title:'Owner Claim',icon:'crown',hint:'Only if you are Sahil Khan and no owner exists yet.',label:'Create your Owner PIN (4+ digits)',placeholder:'••••',type:'password',inputmode:'numeric',okText:'Claim Owner'});
 if(!pin)return;try{const d=await post('/api/owner/claim',{pin});me=d.user;localStorage.setItem('sk_owner',d.token);
 toast('You are Owner — ID 1111');render();}catch(e){toast(e.message)}};
window.openOwner=async()=>{if(!me||me.role!=='owner'||String(me.displayId)!=='1111')return;let token=localStorage.getItem('sk_owner');
 if(!token){const pin=await askSheet({title:'Owner Page',icon:'lock',hint:'Only for Sahil Khan.',label:'Enter Owner PIN (first time: create it)',placeholder:'••••',type:'password',inputmode:'numeric',okText:'Open Panel'});if(!pin)return;
  try{token=(await post('/api/owner/pin',{pin})).token;localStorage.setItem('sk_owner',token);}catch(e){return toast(e.message);}}
 const h={'x-owner-token':token};window._oh=h;
 try{const d=await api('/api/owner/data',{headers:h});const s=d.settings;window._osettings=s;
 const pendingRc=d.recharges.filter(r=>r.status==='pending');
 sheet(`<h2>${icon('crown','ic gold-ic')} Owner Panel — ID 1111</h2>
 <p class="hint">Users ${d.users.length} • Rooms ${d.rooms.length}</p>
 <h3 class="shine" id="owner-recharges">💰 Recharge Requests ${pendingRc.length?`<span class="rc-badge">${pendingRc.length} pending</span>`:'<span class="rc-badge rc-badge-none">0 pending</span>'}</h3>
 <p class="hint">Pehle apne Easypaisa/JazzCash/UPaisa mein paisay check karo, phir Approve dabao — coins buyer ki ID par foran chale jayenge.</p>
 ${d.recharges.length?d.recharges.map(r=>`<div class="rc-card ${r.status==='pending'?'rc-pending':''}">
  <p class="hint"><b>${esc(r.name||'')}</b> <span class="gold-id">ID ${esc(r.displayId||'')}</span> • <b class="st-${esc(r.status)}">${esc(r.status)}</b></p>
  <p class="hint">🪙 <b>${Number(r.coins||0).toLocaleString()} coins</b>${r.packBonus?' (pack '+Number(r.packCoins||0).toLocaleString()+' + bonus '+Number(r.packBonus).toLocaleString()+')':''} • <b>Rs ${Number(r.price||0).toLocaleString()}</b> • ${esc(r.method)}</p>
  ${(r.sender||r.txn)?`<p class="hint">${r.sender?'Sender number: <b>'+esc(r.sender)+'</b>':''}${r.sender&&r.txn?' • ':''}${r.txn?'Txn ID: <b>'+esc(r.txn)+'</b>':''}</p>`:''}
  ${r.screenshot?`<p class="hint">📸 Payment screenshot proof:</p><img loading="lazy" decoding="async" class="rc-proof-img" src="${r.screenshot}" alt="Payment proof" onclick="window.open(this.src)">`:''}
  <p class="hint">${r.at?new Date(r.at).toLocaleString():''}</p>
  ${r.status==='pending'?`<div class="row"><button class="small gold" onclick="decideRecharge('${r.id}',true)">✅ Approve — coins bhejo</button>
  <button class="small" onclick="decideRecharge('${r.id}',false)">❌ Reject</button></div>`:''}
 </div>`).join(''):'<p class="hint">Abhi koi recharge request nahi aayi</p>'}
 <h3 class="shine">Announcement / Banner</h3><input id="o-ann" value="${esc(s.announcement)}"><input id="o-banner" value="${esc(s.banner)}">
 <h3 class="shine">${coinIc()} Coin packs — your prices</h3>${s.coinPacks.map((p,i)=>`<div class="row">
  <input id="pk-c${i}" type="number" value="${p.coins}" title="coins"><input id="pk-p${i}" type="number" value="${p.price}" title="Rs">
  <input id="pk-b${i}" type="number" value="${p.bonus||0}" title="bonus"></div>`).join('')}
 <h3 class="shine">🪑 Premium seat prices — coins (Owner ke liye free)</h3>
 ${SEAT_STYLES_UI.filter(x=>x[0]!=='royal').map(([k,label])=>`<div class="row"><span style="flex:1">${label}</span><input id="o-seat-${k}" type="number" value="${(s.seatStylePrices||{})[k]!=null?(s.seatStylePrices||{})[k]:seatStylePrice(k)}" title="${label} coins"></div>`).join('')}
 <p class="hint">Royal Red free hai. 20 premium seat designs + 4 lock seats — price yahan se badlo, 0 = FREE. Premium seat ek dafa unlock hoti hai, phir hamesha usi bande ki rehti hai.</p>
 <h3 class="shine">🎤 Premium mic theme prices — coins (Owner ke liye free)</h3>
 ${micThemeList().filter(([k])=>micThemePrice(k)>0||['golden-vip','diamond','royal-fire','emperor-crown','diamond-royal'].includes(k)).map(([k,label])=>`<div class="row"><span style="flex:1">👑 ${label}</span><input id="o-mic-${k}" type="number" value="${(s.micThemePrices||{})[k]!=null?(s.micThemePrices||{})[k]:micThemePrice(k)}" title="${label} coins"></div>`).join('')}
 <p class="hint">20 professional mic themes sab ke liye FREE hain. VIP exclusive ek dafa unlock hota hai, phir hamesha usi bande ka rehta hai.</p>
 <h3 class="shine">Payment accounts — your numbers</h3>
 <input id="o-ep-n" placeholder="Easypaisa number" value="${esc(s.payments.easypaisa.number)}">
 <input id="o-ep-t" placeholder="Easypaisa account name" value="${esc(s.payments.easypaisa.title)}">
 <input id="o-jc-n" placeholder="JazzCash number" value="${esc(s.payments.jazzcash.number)}">
 <input id="o-jc-t" placeholder="JazzCash account name" value="${esc(s.payments.jazzcash.title)}">
 <input id="o-up-n" placeholder="UPaisa number" value="${esc((s.payments.upaisa||{}).number||'')}">
 <input id="o-up-t" placeholder="UPaisa account name" value="${esc((s.payments.upaisa||{}).title||'')}">
 <h3 class="shine">Diamond exchange (your decision)</h3>
 <label><input type="checkbox" id="o-dia-on" style="width:auto" ${s.diamond.enabled?'checked':''}> ON</label>
 <div class="row"><input id="o-dia-r" type="number" step="0.1" value="${s.diamond.ratio}" title="ratio">
 <input id="o-dia-m" type="number" value="${s.diamond.min}" title="min"></div>
 <p class="hint">🎯 Target exchange — diamonds aur amount (Rs) aap set karein:</p>
 ${diaTargets(s).map((t,i)=>`<div class="row"><input id="o-dia-t${i}-d" type="number" value="${t.diamonds}" title="Target ${i+1} diamonds">
 <input id="o-dia-t${i}-a" type="number" value="${t.amount||0}" title="Target ${i+1} Rs amount" placeholder="Rs amount"></div>`).join('')}
 <h3 class="shine">Targets / Maintenance / Login keys</h3>
 <div class="row"><input id="o-t-daily" type="number" value="${(s.targets||{}).dailyGift||0}" title="daily target">
 <input id="o-t-host" type="number" value="${(s.targets||{}).host||0}" title="host target"></div>
 <label class="setrow">Maintenance mode <input type="checkbox" id="o-maint" style="width:auto" ${s.maintenance?'checked':''}></label>
 <p class="hint">🔑 Direct login status: Google <b>${((s.loginConfigured||{}).google||(s.loginSecrets||{}).google==='saved')?'✅ ON (server par set hai — kuch daalna nahi)':'❌ OFF'}</b> • X <b>${((s.loginConfigured||{}).x||(s.loginSecrets||{}).x==='saved')?'✅ ON (server par set hai — kuch daalna nahi)':'❌ OFF'}</b> • Facebook <b>${((s.loginConfigured||{}).facebook||(s.loginSecrets||{}).facebook==='saved')?'✅ ON (server par set hai — kuch daalna nahi)':'❌ OFF'}</b></p>
 <input id="o-fb" placeholder="Facebook App ID" value="${esc((s.loginKeys||{}).facebook||'')}">
 <input id="o-fb-secret" type="password" autocomplete="off" placeholder="${(s.loginSecrets||{}).facebook==='saved'?'Facebook App Secret — saved hai (khaali chhodo, wahi rahega)':'Facebook App Secret'}">
 <input id="o-go" placeholder="Google Client ID" value="${esc((s.loginKeys||{}).google||'')}">
 <input id="o-go-secret" type="password" autocomplete="off" placeholder="${(s.loginSecrets||{}).google==='saved'?'Google Client Secret — saved hai (khaali chhodo, wahi rahega)':'Google Client Secret'}">
 <input id="o-x" placeholder="X Client ID" value="${esc((s.loginKeys||{}).x||'')}">
 <input id="o-x-secret" type="password" autocomplete="off" placeholder="${(s.loginSecrets||{}).x==='saved'?'X Client Secret — saved hai (khaali chhodo, wahi rahega)':'X Client Secret'}">
 <p class="hint">🔐 Client Secret server par pehle se set hai — yahan kuch daalna nahi, khaali chhodo. Members ko secret kabhi nahi dikhta.</p>
 <h3 class="shine">🎙️ Agora Voice Server — HD voice</h3>
 <p class="hint">Room voice Agora server se jayegi (kam net par bhi clear). App ID neeche hai; Agora Console se <b>App Certificate</b> copy karke yahan daalo aur Save karo — voice khud Agora par on ho jayegi. Certificate khaali ho to purani voice chalti rahegi.</p>
 <input id="o-agora-id" placeholder="Agora App ID" value="${esc(s.agoraAppId||'c3f800baf0394c39b2cfb403c6ff93c7')}">
 <input id="o-agora-cert" type="password" autocomplete="off" placeholder="${(s.loginSecrets||{}).agora==='saved'?'Agora App Certificate — saved hai (khaali chhodo, wahi rahega)':'Agora App Certificate'}">
 <h3 class="shine">🎮 5 Games Control — Room + Greedy / Red / Supercar / Football (Owner)</h3>
 <p class="hint">Upar 5 tabs hain: <b>Room</b> room hai, baaki <b>4 games</b> hain — har game ka Winning % <b>alag</b> set hota hai, room ke andar aur bahar standalone dono par wahi control chalega. <b>Winning % kam</b> = chhote result zyada, bade result kam (Owner saving zyada). <b>Winning % zyada</b> = bade result zyada, winning zyada. <b>50% = Khan ki setting — purane bade multiplier waisay hi, magar bade result rare.</b> Winning % kam karne par sakhti se chhote result (Apple/x2 type) zyada aayenge, bade result (BAR, Fruit 77, x88/x100 type) nahi ke barabar aayenge. <b>10% par sakht rule: sab games mein sirf chhote 2x result, bade bilkul nahi</b> (Greedy sirf chhota x2 tile, BAR/Lucky nahi; Red/Supercar/Football x5+ nahi). Bada result aane ke baad agle rounds mein bade result aur kam ho jate hain, taake bar-bar bade na marein. Result round shuru hote hi lock ho jata hai (🛡 Anti-Cheat ON), nayi setting next round se apply hogi — khaali round par foran.</p>
 ${[['greedy','🍎 Lucky Fruits'],['redcar','🏎️ Red Supercar Greedy'],['supercar','🏎️ Supercar'],['football','⚽ Bunty Football']].map(([k,label])=>{const c=((s.games||{}).controls||{})[k]||{};const st=(d.gameStats||{})[k]||{};
  return `<div class="game-control"><label class="setrow"><b>${label}</b> <span>ON <input type="checkbox" id="o-g-${k}-on" style="width:auto" ${(s.games||{})[k]!==false?'checked':''}></span></label>
  <p class="hint">Ab tak: Bet ${Number(st.totalBet||0).toLocaleString()} • Win diya ${Number(st.totalPay||0).toLocaleString()} • Owner saved <b>${Number(st.ownerSaved||0).toLocaleString()}</b> • Actual winning ${st.actualWinPercent||0}% (${st.rounds||0} rounds)<br>🛡 Anti-Cheat <b>ON</b> • Abhi chal raha round Winning <b>${st.liveWinPercent!=null?st.liveWinPercent:(c.winPercent!=null?c.winPercent:50)}%</b> • Save ke baad next round <b>${c.winPercent!=null?c.winPercent:50}%</b></p>
  <label class="gc-label">🎯 ${label} Winning % (10–100) — slider ghumao ya number likho
   <input id="o-g-${k}-win-range" type="range" min="10" max="100" step="1" value="${c.winPercent!=null?c.winPercent:50}" oninput="gcWinInput('${k}',this.value)">
   <input id="o-g-${k}-win" type="number" min="10" max="100" value="${c.winPercent!=null?c.winPercent:50}" oninput="gcWinInput('${k}',this.value)"></label>
  <div class="row"><button type="button" class="small" onclick="gcWinInput('${k}',10)">Sakht 10%</button><button type="button" class="small" onclick="gcWinInput('${k}',30)">Kam 30%</button><button type="button" class="small gold" onclick="gcWinInput('${k}',50)">Pattern 50%</button><button type="button" class="small" onclick="gcWinInput('${k}',80)">80%</button><button type="button" class="small" onclick="gcWinInput('${k}',100)">Zyada 100%</button></div>
  <p class="hint">👑 Owner saving: <b><span id="o-g-${k}-save">${100-(c.winPercent!=null?c.winPercent:50)}</span>%</b> • <span id="o-g-${k}-effect">${gcEffectText(c.winPercent!=null?c.winPercent:50)}</span> Neeche <b>Save Games Control</b> dabane par next round se apply.</p>
  <div class="row"><label class="gc-label">Round time (seconds)<input id="o-g-${k}-round" type="number" min="10" max="180" value="${c.roundSeconds||30}"></label>
  <label class="gc-label">Result show (seconds)<input id="o-g-${k}-result" type="number" min="3" max="20" value="${c.resultSeconds||5}"></label></div>
  <div class="row"><label class="gc-label">Winner profile show (seconds)<input id="o-g-${k}-winner" type="number" min="3" max="15" value="${c.winnerShowSeconds||7}"></label>
  <label class="gc-label">Bet lock — last seconds<input id="o-g-${k}-lock" type="number" min="1" max="10" value="${c.lockSeconds||1}"></label></div>
  ${k==='greedy'?`<p class="hint">🍀 <b>Lucky Fruits winning control (Owner):</b> Lucky kitni baar aaye, bada/chhota Lucky, kul spin aur x2 tile — sab yahan se set hoga, next round se apply.</p>
  <div class="row"><label class="gc-label">Lucky chance % (0–50)<input id="o-g-greedy-lucky" type="number" min="0" max="50" value="${c.luckyChancePercent!=null?c.luckyChancePercent:8}"></label>
  <label class="gc-label">Big Lucky % (0–100)<input id="o-g-greedy-big" type="number" min="0" max="100" value="${c.bigLuckyPercent!=null?c.bigLuckyPercent:50}"></label>
  <label class="gc-label">x2 tile chance % (0–100)<input id="o-g-greedy-x2" type="number" min="0" max="100" value="${c.x2ChancePercent!=null?c.x2ChancePercent:15}"></label></div>
  <div class="row"><label class="gc-label">BAR max bet — sirf BAR pad (zyada se zyada 60,000)<input id="o-g-greedy-barmaxbet" type="number" min="100" max="60000" value="${Math.min(60000,c.barMaxBet!=null?c.barMaxBet:(c.maxBet||60000))}"></label>
  <label class="gc-label">🏆 Max win — ek round mein ek banday ko zyada se zyada (cap 6,00,000)<input id="o-g-greedy-maxwin" type="number" min="1000" max="600000" value="${Math.min(600000,c.maxWin||600000)}"></label></div>
  <p class="hint">SIRF BAR pad par bet zyada se zyada 60,000 — <b>baaki sab pads (Watermelon/Lemon/Banana/Apple) par jitni bet lagaye allow hai</b>, koi limit nahi. 60,000 bet par BAR x30 aaye tab bhi winning <b>6,00,000 se zyada nahi</b> milegi — ye hard cap hai, panel se sirf kam ho sakta hai.</p>
  <div class="row"><label class="gc-label">Small Lucky kul spin (2–5)<input id="o-g-greedy-smallspin" type="number" min="2" max="5" value="${c.smallLuckySpins||2}"></label>
  <label class="gc-label">Big Lucky kul spin (3–6)<input id="o-g-greedy-bigspin" type="number" min="3" max="6" value="${c.bigLuckySpins||3}"></label></div>`:''}
  <div class="row">
  <label class="gc-label">Daily start (Pakistan)<input id="o-g-${k}-start" type="time" value="${c.startTime||'00:00'}"></label>
  <label class="gc-label">Daily end (Pakistan)<input id="o-g-${k}-end" type="time" value="${c.endTime||'00:00'}"></label></div>
  <p class="hint">Start aur End same rakho (00:00–00:00) to game 24 ghante ON rahega.</p></div>`;}).join('')}
 <p class="hint">Bet limits — min / max coins:</p>
 <div class="row"><input id="o-g-min" type="number" value="${(s.games||{}).minBet||10}"><input id="o-g-max" type="number" value="${(s.games||{}).maxBet||1000000}"></div>
 <button class="gold" style="width:100%" onclick="saveOwner()">💾 Save Games Control — next round se apply</button>
 <h3 class="shine">Rooms (feature / delete)</h3>${d.rooms.map(r=>`<p class="hint">${esc(r.name)} • ${esc(r.type)} • ${r.giftTotal.toLocaleString()}
  <button class="small" onclick="ownerRoom('${r.id}','feature')">Feature</button>
  <button class="small" onclick="ownerRoom('${r.id}','delete')">Delete</button></p>`).join('')||'<p class="hint">None</p>'}
 <h3 class="shine">Audit log</h3>${(d.audit||[]).map(a=>`<p class="hint">${esc(a.action)} • ${new Date(a.at).toLocaleString()}</p>`).join('')||'<p class="hint">None</p>'}
 <h3 class="shine">🎯 Diamond exchange requests</h3>${(d.exchangeRequests||[]).map(r=>`<p class="hint">${esc(r.name)} <span class="gold-id">${esc(r.displayId)}</span> •
  💎 ${r.diamonds.toLocaleString()} • ${r.amount?'Rs '+r.amount.toLocaleString():'amount set nahi'} • ${esc(r.method)} • ${esc(r.accountTitle)} • ${esc(r.accountNumber)} • <b>${esc(r.status)}</b>
  ${r.status==='pending'?`<button class="small gold" onclick="decideExchange('${r.id}',true)">Approve — paisay bhej diye</button>
  <button class="small" onclick="decideExchange('${r.id}',false)">Reject — diamonds wapas</button>`:''}</p>`).join('')||'<p class="hint">None yet</p>'}
 <h3 class="shine">👑 VIP / SVIP free grant</h3>
 <p class="hint">Kisi member ID ko free VIP + SVIP do — coins nahi katega. Permanent rakho to expiry kabhi nahi hogi.</p>
 <div class="row"><input id="o-grant-id" placeholder="Member ID (e.g. 1003)" inputmode="numeric">
 <select id="o-grant-vip"><option value="0">VIP —</option>${[1,2,3,4,5,6,7].map(i=>`<option value="${i}"${i===7?' selected':''}>VIP${i}</option>`).join('')}</select>
 <select id="o-grant-svip"><option value="0">SVIP —</option>${[1,2,3,4,5,6,7,8].map(i=>`<option value="${i}"${i===8?' selected':''}>SVIP${i}</option>`).join('')}</select></div>
 <label class="setrow">Permanent (no expiry) <input type="checkbox" id="o-grant-perm" style="width:auto" checked></label>
 <div class="row"><input id="o-grant-days" type="number" min="1" value="30" title="days (permanent off ho to)">
 <button class="small gold" onclick="ownerVipGrant('grant')">Grant free 👑</button>
 <button class="small" onclick="ownerVipGrant('remove')">Remove grant</button></div>
 <h3 class="shine">💞 Direct CP (Owner)</h3>
 <p class="hint">Do ID ke beech seedha CP lagao — Accept ki zaroorat nahi. Level chunein, Lv10 = full MAX shining dil.</p>
 <div class="row"><input id="o-cp-a" placeholder="Pehli ID (e.g. 1111)" inputmode="numeric" value="1111">
 <input id="o-cp-b" placeholder="Doosri ID (e.g. 1003)" inputmode="numeric" value="1003">
 <select id="o-cp-lv">${[1,2,3,4,5,6,7,8,9,10].map(i=>`<option value="${i}"${i===10?' selected':''}>CP Lv${i}${i===10?' MAX':''}</option>`).join('')}</select></div>
 <div class="row"><button class="small gold" onclick="ownerCpDirect('set')">💞 Direct CP lagao</button>
 <button class="small" onclick="ownerCpDirect('remove')">CP hatao</button></div>
 <h3 class="shine">🚫 Room moderation bans</h3>
 ${(d.moderation||[]).map(m=>`<p class="hint">${m.roomBanPermanent?'🚫 <b>PERMANENT BAN</b>':m.roomMuteUntil>Date.now()?'🚫 <b>BANNED</b> till '+new Date(m.roomMuteUntil).toLocaleTimeString():'✅'} ${esc(m.name)} <span class="gold-id">${esc(m.displayId)}</span> • strikes ${m.modStrikes}
  <button class="small" onclick="ownerMod('${m.id}','unban')">Unban</button>
  <button class="small" onclick="ownerMod('${m.id}','ban')">Ban 30m</button>
  <button class="small" onclick="ownerMod('${m.id}','reset-strikes')">Reset strikes</button></p>`).join('')||'<p class="hint">No moderation bans</p>'}
 <h3 class="shine">📱 Device bans — one account per device</h3>
 <p class="hint">Ek device = ek account. Naya account banane ki koshish par device new registrations ke liye ban ho jata hai; purana account phir bhi login kar sakta hai. Unban karne se device par ek naya account ban sakega.</p>
 <div class="row"><input id="o-dev-id" placeholder="Member ID se unban (e.g. 1005)" inputmode="numeric">
 <button class="small gold" onclick="ownerDeviceUnban()">Unban by ID</button></div>
 ${(d.devices||[]).map(dv=>`<p class="hint">${dv.banned?'🚫 <b>BANNED</b>':'✅'} ${esc(dv.name||'')} <span class="gold-id">${esc(dv.displayId||'')}</span> • device ${esc(dv.short)} • accounts ${dv.accounts} • attempts ${dv.attempts} • ${dv.lastAt?new Date(dv.lastAt).toLocaleString():''}
  <button class="small" onclick="ownerDeviceUnban('${dv.key}')">Unban device</button></p>`).join('')||'<p class="hint">No devices yet</p>'}
 <h3 class="shine">Users (block / coins)</h3>${d.users.map(u=>`<p class="hint">${esc(u.name)} <span class="gold-id">${esc(u.displayId)}</span>${u.vip?` <b>VIP${u.vip}</b>`:''}${u.svip?` <b>SVIP${u.svip}</b>`:''}${(u.vipGrant&&u.vipGrant.permanent)||(u.svipGrant&&u.svipGrant.permanent)?' 👑 Permanent':''}
  ${u.blocked?icon('lock','ic sm'):''} <button class="small" onclick="ownerUser('${u.id}','${u.blocked?'unblock':'block'}')">${u.blocked?'Unblock':'Block'}</button>
  <button class="small" onclick="ownerUser('${u.id}','coins')">+10k coins</button></p>`).join('')}
 <h3 class="shine">🚩 Anti-Cheat Reports — proof inbox</h3><p class="hint">Accept: 1st warning → 2nd ID 30 minute band → 3rd permanent block. Reject fake: koi ban/strike nahi.</p>${d.reports.map(r=>`<div class="rep-card">
  <p class="hint"><b>${esc(r.name)}</b> <span class="gold-id">ID ${esc(r.displayId||'')}</span>
  ${r.targetId?`→ report <b>${esc(r.targetName||'')}</b> <span class="gold-id">ID ${esc(r.targetDisplayId||'')}</span>`:''}
  • ${esc(r.reason||'')} • <b>${esc(r.status)}</b>${r.targetId?' • report strikes '+(r.targetReportStrikes||0):''} • ${r.at?new Date(r.at).toLocaleString():''}</p>
  ${r.text?`<p class="hint">${esc(r.text)}</p>`:''}
  ${(r.photos&&r.photos.length)?`<div class="rep-prev">${r.photos.map(x=>`<img decoding="async" src="${x}" alt="proof photo" loading="lazy">`).join('')}</div>`:''}
  ${r.video&&r.video.data?`<video class="rep-media" src="${r.video.data}" controls playsinline preload="metadata"></video><p class="hint">🎥 Video proof ${r.video.duration||''}s</p>`:''}
  ${r.voice&&r.voice.data?`<audio class="rep-media" src="${r.voice.data}" controls preload="metadata"></audio><p class="hint">🎙️ Voice proof ${r.voice.duration||''}s</p>`:''}
  ${r.status==='open'?(r.targetId?`<div class="row"><button class="small gold" onclick="decideReport('${r.id}','accept')">✅ Accept — warning / ban</button>
   <button class="small" onclick="decideReport('${r.id}','reject')">❌ Reject fake — no ban</button></div>`
   :`<button class="small" onclick="resolveReport('${r.id}')">Resolve</button>`):''}
 </div>`).join('')||'<p class="hint">None</p>'}`);
 }catch(e){localStorage.removeItem('sk_owner');toast(e.message);}};
window.gcEffectText=v=>{v=Math.min(100,Math.max(10,+v||50));return v<=10?'10% SAKHT rule — sirf chhote 2x result aayenge, bade BAR/77/x5+ bilkul nahi aayenge.':v<50?'Winning kam hai — sakhti se chhote 2x/Apple result aayenge, bade BAR/77/x30+ bahut kam, Owner saving zyada.':v===50?'Pattern 50% — 3-6 chhote 2x, phir ek bada, aage-peeche multiple type. BAR ghante mein 1-2 dafa. Kisi ko samajh nahi aayega kis ke baad kya marega.':v<80?'Winning normal se zyada hai — bade result thode zyada aayenge.':'Winning zyada hai — bade result zyada aayenge, winning zyada milegi, Owner saving kam.';};
window.gcWinInput=(k,v)=>{v=Math.min(100,Math.max(10,Math.round(+v||50)));const r=$('o-g-'+k+'-win-range'),n=$('o-g-'+k+'-win'),sv=$('o-g-'+k+'-save'),ef=$('o-g-'+k+'-effect');if(r)r.value=v;if(n)n.value=v;if(sv)sv.textContent=100-v;if(ef)ef.textContent=gcEffectText(v);};
window.saveOwner=async()=>{const s=window._osettings;
 s.announcement=$('o-ann').value;s.banner=$('o-banner').value;
 s.coinPacks=s.coinPacks.map((p,i)=>({...p,coins:+$('pk-c'+i).value,price:+$('pk-p'+i).value,bonus:+$('pk-b'+i).value}));
 s.payments={...s.payments,easypaisa:{number:$('o-ep-n').value,title:$('o-ep-t').value},
  jazzcash:{number:$('o-jc-n').value,title:$('o-jc-t').value},
  upaisa:{number:$('o-up-n').value,title:$('o-up-t').value}};
 s.diamond={enabled:$('o-dia-on').checked,ratio:+$('o-dia-r').value||1,min:+$('o-dia-m').value||100,target:(s.diamond||{}).target||0,targets:diaTargets(s).map((t,i)=>({diamonds:+$('o-dia-t'+i+'-d').value||t.diamonds,amount:+$('o-dia-t'+i+'-a').value||0}))};
 s.targets={...(s.targets||{}),dailyGift:+$('o-t-daily').value,host:+$('o-t-host').value};
 s.seatStylePrices={...(s.seatStylePrices||{})};SEAT_STYLES_UI.forEach(([k])=>{const el=$('o-seat-'+k);if(el)s.seatStylePrices[k]=+el.value||0;});
 s.micThemePrices={...(s.micThemePrices||{})};micThemeList().forEach(([k])=>{const el=$('o-mic-'+k);if(el)s.micThemePrices[k]=+el.value||0;});
 s.maintenance=$('o-maint').checked;s.loginKeys={facebook:$('o-fb').value.trim(),google:$('o-go').value.trim()||(s.loginKeys||{}).google||'',x:$('o-x').value.trim()||(s.loginKeys||{}).x||''};
 s.loginSecrets={google:$('o-go-secret').value.trim()||(s.loginSecrets||{}).google||'',x:$('o-x-secret').value.trim()||(s.loginSecrets||{}).x||'',facebook:$('o-fb-secret').value.trim()||(s.loginSecrets||{}).facebook||'',agora:$('o-agora-cert').value.trim()||(s.loginSecrets||{}).agora||''};
 s.agoraAppId=$('o-agora-id').value.trim()||s.agoraAppId||'c3f800baf0394c39b2cfb403c6ff93c7';
 s.games={greedy:$('o-g-greedy-on').checked,redcar:$('o-g-redcar-on').checked,supercar:$('o-g-supercar-on').checked,football:$('o-g-football-on').checked,minBet:+$('o-g-min').value,maxBet:+$('o-g-max').value,
  controls:Object.fromEntries(['greedy','redcar','supercar','football'].map(k=>[k,{winPercent:+$('o-g-'+k+'-win').value,roundSeconds:+$('o-g-'+k+'-round').value,resultSeconds:+$('o-g-'+k+'-result').value,lockSeconds:+$('o-g-'+k+'-lock').value,winnerShowSeconds:+$('o-g-'+k+'-winner').value||7,...(k==='greedy'?{luckyChancePercent:+$('o-g-greedy-lucky').value,bigLuckyPercent:+$('o-g-greedy-big').value,x2ChancePercent:+$('o-g-greedy-x2').value,barMaxBet:Math.min(60000,+$('o-g-greedy-barmaxbet').value||60000),maxWin:Math.min(600000,+$('o-g-greedy-maxwin').value||600000),smallLuckySpins:+$('o-g-greedy-smallspin').value||2,bigLuckySpins:+$('o-g-greedy-bigspin').value||3}:{}),startTime:$('o-g-'+k+'-start').value||'00:00',endTime:$('o-g-'+k+'-end').value||'00:00'}]))};
 try{await post('/api/owner/settings',{settings:s},window._oh);cat=await api('/api/catalog');
 toast('Settings saved — applied in the app!');closeSheet();render();}catch(e){toast(e.message)}};
window.ownerRoom=async(id,action)=>{try{await post('/api/owner/room/'+action,{roomId:id},window._oh);toast(action==='delete'?'Room deleted':'Room featured');openOwner();}catch(e){toast(e.message)}};
window.decideExchange=async(id,ok)=>{try{await post('/api/owner/exchange/decide',{id,approve:ok},window._oh);toast(ok?'Exchange approved':'Exchange rejected — diamonds wapas');openOwner();}catch(e){toast(e.message)}};
window.decideRecharge=async(id,ok)=>{try{const d=await post('/api/owner/recharge/decide',{id,approve:ok},window._oh);toast(ok?('✅ Approved — 🪙 '+Number(d.recharge.coins).toLocaleString()+' coins ID '+(d.recharge.displayId||'')+' par chale gaye'):'❌ Recharge rejected');openOwner();}catch(e){toast(e.message)}};
window.ownerUser=async(id,action)=>{try{await post('/api/owner/user',{userId:id,action,amount:10000},window._oh);toast('Done');openOwner();}catch(e){toast(e.message)}};
window.ownerVipGrant=async(action)=>{const displayId=($('o-grant-id').value||'').trim();
 if(!displayId)return toast('Member ID likhein');
 try{const d=await post('/api/owner/vip-grant',{action,displayId,
  vip:+$('o-grant-vip').value,svip:+$('o-grant-svip').value,
  permanent:$('o-grant-perm').checked,days:+$('o-grant-days').value||30},window._oh);
  toast(action==='remove'?('Grant removed — ID '+displayId):('👑 ID '+displayId+' ko VIP'+d.target.vip+' + SVIP'+d.target.svip+' free lag gaya'));
  openOwner();}catch(e){toast(e.message)}};
window.ownerCpDirect=async(action)=>{const aDisplayId=($('o-cp-a').value||'').trim(),bDisplayId=($('o-cp-b').value||'').trim();
 if(!aDisplayId||!bDisplayId)return toast('Dono ID likhein');
 try{const d=await post('/api/owner/cp-direct',{action,aDisplayId,bDisplayId,level:+$('o-cp-lv').value||10},window._oh);
  toast(action==='remove'?'CP hata diya':'💞 Direct CP lag gaya — Lv'+d.level+(d.level>=10?' MAX 👑':''));openOwner();}
 catch(e){toast(e.message)}};
window.ownerMod=async(id,action)=>{try{await post('/api/owner/moderation',{userId:id,action},window._oh);
 toast('Done ✓');openOwner();}catch(e){toast(e.message)}};
window.ownerDeviceUnban=async(key)=>{const displayId=key?'':(($('o-dev-id')||{}).value||'').trim();
 if(!key&&!displayId)return toast('Member ID likhein');
 try{const d=await post('/api/owner/device',key?{deviceKey:key}:{displayId},window._oh);
  toast('Device unban ho gaya ('+d.unbanned+') — ab naya account ban sakta hai');openOwner();}catch(e){toast(e.message)}};
window.resolveReport=async(id)=>{try{await post('/api/owner/report/resolve',{id},window._oh);toast('Report resolved');openOwner();}catch(e){toast(e.message)}};

window.openTopGifters=async(period)=>{period=['daily','weekly','monthly'].includes(period)?period:'daily';
 /* Generous list har room broadcast mein nahi aati (lag) — trophy panel
    khulne par hi fresh mangwao, cache room par rakho. */
 if(room&&(!room.generous||Date.now()-(room._genAt||0)>30000)){
  try{const d=await api(`/api/rooms/${room.id}/generous`);room.generous=d.generous;room._genAt=Date.now();}catch(_){}}
 const gen=(room&&room.generous)||{};const list=gen[period]||(period==='daily'?(room&&room.topGifters)||[]:[]);
 const label={daily:'Today',weekly:'This Week',monthly:'This Month'}[period];
 const pk=new Date(Date.now()+5*3600e3);const remain=86400-(pk.getUTCHours()*3600+pk.getUTCMinutes()*60+pk.getUTCSeconds());
 const hh=String(Math.floor(remain/3600)).padStart(2,'0'),mm=String(Math.floor(remain%3600/60)).padStart(2,'0'),ss=String(remain%60).padStart(2,'0');
 const podium=(x,rank,cls)=>`<div class="gen-pod ${cls}"><span class="gen-crown">${rank===1?'👑':rank===2?'💎':'🌸'}</span><span class="gen-av">${x?avatarHtml(x,'avatar gen-img'):'<span class="gen-empty-av">🐱</span>'}</span><span class="gen-top">TOP${rank}</span><b>${x?esc(x.name):'Empty'}</b>${x?`<small>${coinIc()} ${x.coins.toLocaleString()}</small><small>ID:${esc(x.displayId||'')} • Lv${x.level||0}</small>`:''}</div>`;
 sheet(`<div class="generous"><button class="gen-x" onclick="closeSheet()" aria-label="Close">✕</button>
 <h2>Generous</h2>
 <div class="gen-tabs">${[['daily','Daily'],['weekly','Weekly'],['monthly','Monthly']].map(([k,l])=>`<button class="${period===k?'on':''}" onclick="openTopGifters('${k}')">${l}</button>`).join('')}</div>
 <div class="gen-meta"><span class="gen-clock">🕐 ${hh}:${mm}:${ss}</span><span class="gen-today">⇄ ${label}</span></div>
 <div class="gen-podium">${podium(list[1],2,'gen-2')}${podium(list[0],1,'gen-1')}${podium(list[2],3,'gen-3')}</div>
 <p class="gen-refresh">Data is refreshed every 5 minutes</p>
 <div class="gen-rows">${list.slice(3).map((x,i)=>`<div class="gen-row"><span class="gen-rank">${i+4}</span>${avatarHtml(x,'avatar gen-row-av')}<span class="gen-row-name"><b>${esc(x.name)}</b><small>ID:${esc(x.displayId||'')} • Lv${x.level||0}</small></span><b class="gen-coins">${coinIc()} ${x.coins.toLocaleString()}</b></div>`).join('')||[4,5].map(n=>`<div class="gen-row"><span class="gen-rank">${n}</span><span class="gen-empty-av sm">🐱</span><span class="gen-row-name"><b>Empty</b></span></div>`).join('')}</div>
 </div>`,true);};
window.openEvents=()=>{const st=(cat&&cat.settings)||{};const pct=room?Math.min(100,Math.floor(room.giftTotal/1000))||10:10;
 const rows=[
  ['crown',st.banner||'Sahil Khan Celebration','Grand celebration — gift, sing and shine in the room.','LIVE'],
  ['spark',st.announcement||'Welcome to Sahil Khan Voice Club','Latest update from the Owner.','NEW'],
  ['gift','Treasure Box '+pct+'%','Gifting in this room fills the treasure box. Gifted so far: '+(room?(room.giftTotal||0).toLocaleString():0)+' coins.',pct+'%']];
 if(room&&room.notice)rows.push(['flag','Room Notice',room.notice,'ROOM']);
 sheet(`<h2>${icon('gift','ic gold-ic')} Events</h2>
 <div class="event-list">${rows.map(r=>`<div class="event-row"><span class="event-ic">${icon(r[0],'ic')}</span><span class="event-txt"><b>${esc(r[1])}</b><small>${esc(r[2])}</small></span><span class="event-live">${esc(r[3])}</span></div>`).join('')}</div>
 <div class="event-progress"><i style="width:${pct}%"></i></div>
 <p class="hint center">Treasure Box ${pct}% — send gifts to fill it faster.</p>
 <div class="row"><button class="gold" style="flex:1" onclick="${room?'closeSheet();openGifts()':"closeSheet();go('home')"}">${room?'Send Gift':'Join a Room & Gift'}</button>
 <button style="flex:1" onclick="${room?'openTopGifters()':'openRanking()'}">${room?'Top Gifters':'Ranking'}</button></div>`);};
/* ===== v35 Private chat: follow-back friends, presence, voice/image/gift ===== */
let dmPeople=[],dmSuggestions=[],dmUnread=0,dmOther=null,dmRelation=null,dmMessages=[],dmIntimacy=0;
/* v145 DM instant-open: pehle openPrivateChat cache phenk kar dmOther={id}
   kar deta tha aur renderChat sirf "Loading chat..." dikha kar poori
   thread ka wait karta tha — bhaari payload/slow net par screen wahi
   atki rehti, composer bhi nahi. Ab: inbox/thread cache se header,
   purane messages aur composer FORAN, thread peeche load hoti hai;
   fail ho to error + Dobara try (kabhi infinite loading nahi). */
let dmThreadCache=new Map(),dmLoading=false,dmThreadErr='',dmOpenSeq=0,dmServerAt=0;
function dmCacheSave(){if(dmOther&&dmOther.id)dmThreadCache.set(dmOther.id,
 {user:dmOther,relation:dmRelation,intimacy:dmIntimacy,messages:dmMessages.slice(-60),serverAt:dmServerAt});}
function dmKnownPerson(id){const p=[...dmPeople,...dmSuggestions].find(x=>x.user&&x.user.id===id);if(p)return p;
 const cp=(cpIncoming||[]).find(r=>r.from&&r.from.id===id);
 return cp?{user:cp.from,relation:{friend:false,follower:true,cpThread:true}}:null;}
let dmTimer=null,dmPollBusy=false,dmSearch='',dmGiftTab='Recommend',dmGiftQty=1,dmAudio=null,dmPlayingId='';
let presenceTimer=null,dmRec=null;
function dmBadgeHtml(){const total=Math.max(dmUnread||0,(cpIncoming||[]).length);return `<span id="dm-nav-badge" class="dm-nav-badge" ${total?'':'hidden'}>${total>99?'99+':total}</span>`;}
function updateDmBadge(){const total=Math.max(dmUnread||0,(cpIncoming||[]).length);const b=$('dm-nav-badge');if(b){b.hidden=!total;b.textContent=total>99?'99+':total;}}
/* v355 Koni: invite aate hi upar message bar par notification — sender + room + Join button. Phone notification bhi (permission ho to). */
function showInviteNotification(inv){try{
 const old=document.querySelector('.invite-notif');if(old)old.remove();
 const bar=document.createElement('div');bar.className='invite-notif';bar.setAttribute('role','alert');
 bar.innerHTML=`<span class="invite-notif-ic">💌</span><span class="invite-notif-txt"><b>${esc(inv.fromName||'Member')} ne invite bheja hai</b><small>🏠 ${esc(inv.roomName||'Room')} — tap Join karke room mein aao</small></span><button class="invite-notif-join">Join 🎤</button><button class="invite-notif-x" aria-label="Close">✕</button>`;
 document.body.appendChild(bar);
 bar.querySelector('.invite-notif-join').onclick=()=>{bar.remove();joinRoom(inv.roomId);};
 bar.querySelector('.invite-notif-x').onclick=()=>bar.remove();
 setTimeout(()=>{if(bar.isConnected)bar.remove();},15000);
 try{if('Notification' in window&&Notification.permission==='granted')new Notification('💌 Room Invite — Talkiva',{body:(inv.fromName||'Member')+': '+ (inv.roomName||'Room')+' mein aao'});}catch(_){}
 try{navigator.vibrate&&navigator.vibrate(120);}catch(_){}
}catch(_){}}
window.askNotifPermission=()=>{try{if('Notification' in window&&Notification.permission==='default')Notification.requestPermission();}catch(_){}};
async function dmHeartbeat(){if(!me||(document.hidden&&!room&&!window._keptRoomId))return;try{const d=await post('/api/presence',{away:!!document.hidden,roomId:window._keptRoomId||(room&&room.id)||undefined});dmUnread=d.unread||0;
 if(d.inRoom===false&&window._keptRoomId){window._keptRoomId=null;window._roomKept=false;try{localStorage.removeItem('sk_kept_room');localStorage.removeItem('sk_my_seat');}catch(_){}if(events)events.close();room=null;if(view==='room'){view='home';render();}toast('📶 Offline ho gaye thay — ID room se nikal gayi hai, dobara room join karein');} /* v283 Koni: offline = ID room se bahar, khud wapas nahi */
 cpIncoming=d.cpIncoming||(d.cpState&&d.cpState.incoming)||cpIncoming;updateDmBadge();
 if(cpIncoming.length&&view==='home'&&!room&&!document.querySelector('.cp-banner'))renderHome();
 if(d.inviteLatest&&window._inviteSeenId!==d.inviteLatest.id){window._inviteSeenId=d.inviteLatest.id;showInviteNotification(d.inviteLatest);}
 if(d.cpLatest&&window._cpSeenReq!==d.cpLatest.id){window._cpSeenReq=d.cpLatest.id;
  toast('💞 '+d.cpLatest.from.name+' ne CP proposal bheja hai — Chat (PM) mein Accept karein');}}catch(_){}}
function startPresence(){if(!me)return;dmHeartbeat();clearInterval(presenceTimer);presenceTimer=setInterval(()=>{if(!document.hidden||room||window._keptRoomId)dmHeartbeat();},15000); /* v402 lag 10s->15s */ /* v355 invite notification jaldi mile */ /* v183: Keep/background mein bhi heartbeat, 20s */
 if(!window._onlineHook){window._onlineHook=true;window.addEventListener('online',()=>{dmHeartbeat();if(window._keptRoomId&&(!events||events.readyState===2))connectRoomEvents(window._keptRoomId);});}}
function stopPresence(){clearInterval(presenceTimer);presenceTimer=null;clearInterval(dmTimer);dmTimer=null;}
/* ===== Grace period: minimize = foran leave/offline NAHI (Koni) =====
   Zara sa idhar-udhar (WhatsApp, call, screen band) ho jaye to banda room
   mein hi baitha nazar aata hai — seat bhi usi ki, online bhi dikhta hai.
   5 minute ke andar wapas aaye to wahi room, wahi seat, mic dobara live.
   5 minute se zyada gayab rahe tab hi leave + offline hota hai (server ka
   ghost cleanup bhi 5 minute par hai). Background mein mic voice nahi jati
   (privacy) — track pause rehta hai, seat par "Mic on" waisa hi dikhta hai.
   Gallery/camera picker aur mic-permission popup par kuch nahi hota.
   Exit button / Logout phir bhi foran leave hai. */
const AWAY_GRACE_MS=5*60*1000; /* v283 Koni: server offline grace ke barabar — app zinda/minimize me heartbeat ID mic par rakhta hai, ~5 minute offline = ID room se bahar */
let _filePickAt=0,_awayAt=0;
document.addEventListener('click',e=>{if(e.target&&e.target.matches&&e.target.matches('input[type=file]'))_filePickAt=Date.now();},true);
function beaconPost(p,b){try{const tok=localStorage.getItem('sk_token');
 fetch(p,{method:'POST',keepalive:true,credentials:'same-origin',
  headers:{'Content-Type':'application/json','x-sk-session':SK_SESSION,...(tok?{Authorization:'Bearer '+tok}:{})},
  body:JSON.stringify(b||{})}).catch(()=>{});}catch(_){}}
function goAway(){if(!me||_awayAt)return;
 if(Date.now()-_filePickAt<180000)return; /* gallery/camera picker khula hai */
 if(Date.now()-(window._micAskAt||0)<8000)return; /* mic permission popup */
 _awayAt=Date.now();
 /* background se voice na jaye — mic pause, magar seat/room/online waisa hi */
 /* v110: room mein mic on ho to screen band/minimize par voice BAND nahi —
    phone ka ~1 minute screen timeout hi voice khatam kar raha tha. Mic sirf
    tab pause jab room mein nahi / mic off hai. */
 if(!(room&&myMicOn())){try{if(micStream)micStream.getAudioTracks().forEach(tr=>tr.enabled=false);}catch(_){}
  try{if(agoraTrack)agoraTrack.setEnabled(false);}catch(_){}
  try{stopRelayCapture();}catch(_){}}
 beaconPost('/api/presence',{away:true});}
function backFromAway(){setTimeout(()=>{_filePickAt=0;window._micAskAt=0;},1500);
 if(!_awayAt){dmHeartbeat();return;}
 const awayMs=Date.now()-_awayAt;_awayAt=0;dmHeartbeat();
 if(awayMs<AWAY_GRACE_MS){ /* grace ke andar wapas — sab waisa hi */
  try{if(micStream)micStream.getAudioTracks().forEach(tr=>tr.enabled=myMicOn());}catch(_){}
  if(room){if(!events||events.readyState===2||Date.now()-(window._lastEventAt||0)>15000)connectRoomEvents(room.id);syncRtc();if(myMicOn())startRelayCapture();if(view==='room')patchRoomDom();}
  if(awayMs>10000&&room)toast('Welcome back — aap room mein hi hain 🎤');
  return;}
 /* v183 Koni: kitni bhi der bahar raho, Exit tak room left NAHI — wapas
    aane par wahi room, wahi mic seat (silent rejoin agar server se nikli ho) */
 try{if(micStream)micStream.getAudioTracks().forEach(tr=>tr.enabled=myMicOn());}catch(_){}
 /* v283: lambi offline ke baad khud rejoin nahi — heartbeat inRoom check karega, ID nikal gayi ho to saaf bata kar home */ if(window._keptRoomId&&(!events||events.readyState===2))connectRoomEvents(window._keptRoomId);
}
document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('anim-paused',document.hidden);if(document.hidden)goAway();else backFromAway();});
window.addEventListener('pagehide',()=>goAway());
window.addEventListener('pageshow',e=>{if(e.persisted)backFromAway();});
let _dmSummaryBusy=null,dmLoadErr='';
function refreshDmSummary(){if(!me)return Promise.resolve(null);
 if(_dmSummaryBusy)return _dmSummaryBusy; /* poll overlap nahi — ek hi inbox request */
 _dmSummaryBusy=(async()=>{try{const d=await api('/api/dm/inbox');
  dmPeople=d.people||[];dmSuggestions=d.suggestions||[];dmUnread=d.unread||0;
  cpIncoming=d.cpIncoming||(d.cpState&&d.cpState.incoming)||cpIncoming;dmLoadErr='';
  updateDmBadge();return d;}
 catch(e){dmLoadErr=e.message||'Network error';return null;}
 finally{_dmSummaryBusy=null;}})();
 return _dmSummaryBusy;}
window.retryInbox=()=>renderInbox();
function presenceDot(u){return `<i class="presence-dot ${u&&u.online?'online':'offline'}" title="${u&&u.online?'Online':'Offline'}"></i>`;}
function lastSeenText(u){if(!u)return'Offline';if(u.online)return'Online';const t=u.lastSeen||0;if(!t)return'Offline';
 const mins=Math.floor((Date.now()-t)/60000);if(mins<1)return'Offline • just now';if(mins<60)return'Offline • '+mins+'m ago';
 const hrs=Math.floor(mins/60);if(hrs<24)return'Offline • '+hrs+'h ago';
 return'Offline • '+new Date(t).toLocaleDateString([],{day:'numeric',month:'short'});}
function dmAvatar(u,cls){return `<span class="dm-av-wrap">${avatarHtml(u,cls||'avatar dm-av')}${presenceDot(u)}</span>`;}
function dmTime(at){return at?new Date(at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):'';}
function dmDay(at){const d=new Date(at),nowD=new Date();
 if(d.toDateString()===nowD.toDateString())return'Today';
 const y=new Date(nowD);y.setDate(y.getDate()-1);if(d.toDateString()===y.toDateString())return'Yesterday';
 return d.toLocaleDateString([],{day:'numeric',month:'short',year:'numeric'});}
window.openInbox=()=>go('messages');
window.openPrivateChat=id=>{pushNav();closeSheet();view='chat';if(window._keptRoomId)window._roomKept=true;else room=null; /* v183 DM khulne par room left nahi */
 const cached=dmThreadCache.get(id),known=dmKnownPerson(id);
 dmOther=(cached&&cached.user)||(known&&known.user)||{id};
 dmRelation=(cached&&cached.relation)||(known&&known.relation)||null;
 dmMessages=cached?cached.messages.slice():[];
 dmIntimacy=cached?cached.intimacy||0:(known?known.intimacy||0:0);
 dmServerAt=cached?cached.serverAt||0:0;dmThreadErr='';
 window._dmPillN=0;window._dmForceBottom=true;window.scrollTo(0,0);renderChat();};
function dmPersonRow(p){const u=displayUser(p.user),r=p.relation||{},last=p.lastMessage;
 const action=p.cpProposal?`<button class="dm-row-btn gold cp-inbox-btn" onclick="event.stopPropagation();openPrivateChat('${u.id}')">💞 CP Proposal</button>`
  :r.friend?`<button class="dm-row-btn gold" onclick="event.stopPropagation();openPrivateChat('${u.id}')">Chat</button>`
  :r.follower?`<button class="dm-row-btn gold" onclick="event.stopPropagation();followUser('${u.id}','messages')">Follow back</button>`
  :r.following?`<span class="dm-waiting">Waiting…</span>`
  :`<button class="dm-row-btn" onclick="event.stopPropagation();followUser('${u.id}','messages')">Follow</button>`;
 return `<div class="dm-person" onclick="openPrivateChat('${u.id}')" role="button" tabindex="0">
  ${dmAvatar(u)}
  <span class="dm-person-main"><b>${esc(u.name)} ${(u.vip||u.svip||u.role==='owner')?'🔥':''} ${lvBadge(u)}</b>
   <small class="${u.online?'dm-online-txt':'dm-offline-txt'}">${lastSeenText(u)}${r.friend?' • Friend ✓':r.follower?' • Followed you':r.following?' • Follow request sent':''}</small>
   ${last?`<small class="dm-preview">${last.fromId===me.id?'You: ':''}${esc(last.text)}</small>`:''}</span>
  <span class="dm-person-side">${last?`<small>${dmTime(last.at)}</small>`:''}
   ${p.unread?`<b class="dm-unread">${p.unread>99?'99+':p.unread}</b>`:''}${action}</span></div>`;}
function dmInboxListHtml(){const q=dmSearch.trim().toLowerCase();
 const match=p=>!q||String(p.user.name||'').toLowerCase().includes(q)||String(p.user.displayId||'').includes(q);
 const people=dmPeople.filter(match),sug=dmSuggestions.filter(match);
 const friends=people.filter(p=>p.relation.friend||p.lastMessage);
 const requests=people.filter(p=>!p.relation.friend&&p.relation.follower&&!p.lastMessage);
 const waiting=people.filter(p=>!p.relation.friend&&!p.relation.follower&&p.relation.following&&!p.lastMessage);
 const sec=(title,list)=>list.length?`<h3 class="dm-sec">${title}</h3>${list.map(dmPersonRow).join('')}`:'';
 const cpPinned=(cpIncoming||[]).map(r=>`<div class="dm-person cp-pinned" onclick="openPrivateChat('${r.from.id}')" role="button" tabindex="0">
   ${dmAvatar(r.from)}<span class="dm-person-main"><b>💞 CP Proposal — ${esc(r.from.name)}</b>
   <small>ID ${esc(r.from.displayId)} • Lv${r.from.level||0} — tap karein, PM mein Accept karein</small></span>
   <span class="dm-person-side"><b class="dm-unread">💞</b><button class="dm-row-btn gold cp-inbox-btn" onclick="event.stopPropagation();openPrivateChat('${r.from.id}')">Accept 💞</button></span></div>`).join('');
 const html=cpPinned+sec('Friends — chat karein 💬',friends)+sec('Follow back karein — phir chat hogi',requests)
  +sec('Follow kiya — follow back ka wait',waiting)+sec('People — follow karein',sug);
 return html||`<div class="dm-empty"><div>💬</div><b>${q?'No member found':'No friends yet'}</b>
  <p>Member ko Follow karein. Jab woh Follow back karega, dono Friend ban jayenge aur private chat khul jayegi.</p></div>`;}
async function renderInbox(){if(!me)return render();
 const hasCache=dmPeople.length||dmSuggestions.length;
 $('app').innerHTML=`<div class="dm-page"><header class="dm-head">
  <button class="dm-back" onclick="go('home')" aria-label="Back">‹</button>
  <div class="dm-head-main"><b>Messages</b><small>Friends • follow back = chat</small></div>
  <button class="dm-head-btn" onclick="renderInbox()" aria-label="Refresh">↻</button></header>
  <div class="dm-search"><span>🔍</span><input id="dm-search" placeholder="Search friend by name or ID" value="${esc(dmSearch)}"
   oninput="_dmSearch(this.value)"></div>
  <main id="dm-list" class="dm-list">${hasCache?dmInboxListHtml():'<p class="dm-loading">Loading friends…</p>'}</main></div>${nav()}`;
 const d=await refreshDmSummary();if(view!=='messages')return;
 const list=$('dm-list');
 if(list){if(d)list.innerHTML=dmInboxListHtml();
  else if(!hasCache)list.innerHTML=`<div class="dm-empty"><div>📶</div><b>Friends load nahi hue</b>
   <p>${esc(dmLoadErr||'Network slow hai')} — internet check karke dobara try karein.</p>
   <button class="gold" onclick="retryInbox()">↻ Dobara try karein</button></div>`;
  else toast('📶 Refresh nahi hua — purani list dikh rahi hai');}
 clearInterval(dmTimer);dmTimer=setInterval(async()=>{if(view!=='messages'){clearInterval(dmTimer);return;}if(document.hidden)return;
  const dd=await refreshDmSummary();if(!dd)return;
  const l=$('dm-list');if(l&&document.activeElement!==$('dm-search')){const h=dmInboxListHtml();if(l.innerHTML!==h)l.innerHTML=h;}},15000);} /* v252 lag: inbox 12s->15s */
function dmTierBadge(u){const x=displayUser(u)||{};if(x.svip)return`<i class="dm-tier svip">S${x.svip}</i>`;
 if(x.vip)return`<i class="dm-tier">${x.vip}</i>`;if(x.role==='owner')return`<i class="dm-tier">👑</i>`;return'';}
function dmWave(id){let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))%997;
 return Array.from({length:12},(_,i)=>`<i style="height:${7+((h>>i)%14)}px"></i>`).join('');}
function dmMsgHtml(m){const mine=m.fromId===me.id,u=mine?displayUser(me):displayUser(dmOther);
 let body='';
 if(m.type==='voice')body=`<button class="dm-voice" style="--vw:${Math.min(230,110+(m.duration||1)*4)}px" onclick="playDmVoice('${m.id}',this)" aria-label="Play voice message">
   <span class="dm-play">${dmPlayingId===m.id?'❚❚':'▶'}</span><span class="dm-wave">${dmWave(m.id)}</span><b>${m.duration||1}"</b></button>`;
 else if(m.type==='image')body=`<button class="dm-photo" onclick="openDmPhoto('${m.id}')"><img loading="lazy" decoding="async" src="${esc(m.data)}" alt="Photo"></button>`;
 else if(m.type==='gift')body=`<div class="dm-gift">${art(m.giftName||'Gift','gift')}<span><b>${esc(m.giftName||'Gift')}</b>
   <small>${mine?'You sent':'Gift received'}${m.qty>1?' ×'+m.qty:''} • 🪙 ${Number(m.cost||0).toLocaleString()}</small></span></div>`;
 else if(m.type==='cp'){const st=m.cpStatus||m.cpKind||'pending';
  const sender=mine?displayUser(me):displayUser(dmOther);
  let acts='';
  if(m.cpKind==='proposal'&&st==='pending'&&!mine)
   acts=`<div class="cp-pm-acts"><button class="gold" onclick="respondCp('${m.cpRequestId}',true)">Accept 💞</button>
    <button onclick="respondCp('${m.cpRequestId}',false)">Reject</button></div>`;
  else if(m.cpKind==='proposal'&&st==='pending'&&mine)
   acts=`<div class="cp-pm-state">⏳ Pending — partner ke PM Accept ka wait hai</div>
    <div class="cp-pm-acts"><button class="gold" onclick="resendCp('${m.cpRequestId}')">Resend 💞</button><button onclick="cancelCp('${m.cpRequestId}')">Cancel proposal</button></div>`;
  else if(st==='accepted'&&m.cpKind==='proposal')acts=`<div class="cp-pm-state ok">✅ Accepted — CP lag gaya 💞</div>`;
  else if(st==='rejected')acts=`<div class="cp-pm-state">💔 Proposal reject ho gaya</div>`;
  else if(st==='cancelled')acts=`<div class="cp-pm-state">Proposal cancel ho gaya</div>`;
  body=`<div class="cp-pm-card">
   <div class="cp-pm-head">${cpHeartSvg(st==='accepted'?(me.cp?me.cp.level:10):3,34)}<b>${m.cpKind==='proposal'?'💞 CP Proposal':esc(m.text||'💞 CP')}</b></div>
   ${m.cpKind==='proposal'?`<div class="cp-pm-from">${avatarHtml(sender,'avatar mini-av')}
    <span><b>${esc(sender.name)}</b><small>ID ${esc(sender.displayId||'')} • Lv${sender.level||0}</small></span></div>
    <p>${mine?'Aapne CP proposal bheja hai. Partner yahin PM mein Accept karega to dono ki CP lag jayegi.':'Aapko CP partner banana chahta hai. Accept karte hi dono ki CP lag jayegi — dil seats ke beech shining karega.'}</p>`:''}
   ${acts}</div>`;}
 else if(m.type==='room-invite')body=`<div class="dm-room-invite">
   <b>🏠 ${esc(m.roomName||'Room')}</b>
   <small>${mine?'Aapne room invite bheja':'Room invite aaya hai'}${m.roomOwnerName?' • Host: '+esc(m.roomOwnerName):''}</small>
   ${mine?'':`<button class="gold dm-join-room" onclick="closeSheet();joinRoom('${esc(m.roomId||'')}')">Join Room 🎤</button>`}</div>`;
 else body=`<div class="dm-text${isEmojiOnly(m.text||'')?' dm-emoji-big':''}">${esc(m.text||'')}</div>`;
 return `<div class="dm-row ${mine?'mine':'theirs'}">
  ${mine?'':dmAvatar(u,'avatar dm-msg-av')}
  <div class="dm-bubble ${m.type}">${body}
   <small class="dm-meta">${dmTierBadge(u)}<span>${dmTime(m.at)}${mine?(m.readAt?' <span class="dm-read">✓✓</span>':' ✓'):''}</span></small></div>
  ${mine?dmAvatar(u,'avatar dm-msg-av'):''}</div>`;}
function dmMessagesHtml(){if(!dmMessages.length){
  if(dmLoading)return`<div class="dm-empty chat-empty"><div>💬</div><b>Loading chat…</b>
   <p>Neeche message likh sakte hain — chat khud aa jayegi.</p></div>`;
  if(dmThreadErr)return`<div class="dm-empty chat-empty"><div>📶</div><b>Chat load nahi hui</b>
   <p>${esc(dmThreadErr)} — internet check karke dobara try karein.</p>
   <button class="gold" onclick="renderChat()">↻ Dobara try karein</button></div>`;
  return`<div class="dm-empty chat-empty"><div>💬</div>
  <b>${dmRelation&&dmRelation.friend?'Chat shuru karein':'Friend banein, phir chat hogi'}</b>
  <p>${dmRelation&&dmRelation.friend?'Message, voice, photo ya gift bhejein ❤️':'Dono ek dusre ko follow karein — follow back hote hi chat khul jayegi.'}</p></div>`;}
 let lastDay='',lastAt=0,out=dmThreadErr?`<div class="dm-empty chat-empty"><div>📶</div>
  <b>Refresh nahi hua</b><p>${esc(dmThreadErr)}</p>
  <button class="gold" onclick="renderChat()">↻ Dobara try karein</button></div>`:'';
 for(const m of dmMessages){const day=dmDay(m.at);
  if(day!==lastDay){out+=`<div class="dm-day">${day}</div>`;lastDay=day;lastAt=0;}
  else if(m.at-lastAt>30*60000)out+=`<div class="dm-clock">${dmTime(m.at)}</div>`;
  out+=dmMsgHtml(m);lastAt=m.at;}
 return out;}
function dmComposerHtml(){const r=dmRelation||{};
 /* relation abhi pata nahi (load ho raha hai) to composer foran usable —
    server mana kare to follow-bar khud aa jayegi. Sirf pakka non-friend
    par follow-bar. */
 if(dmRelation&&!r.friend&&!r.cpThread)return`<div class="dm-follow-bar">
   ${r.follower?`<span><b>${esc(displayUser(dmOther).name)}</b> ne aapko follow kiya hai</span>
     <button class="gold" onclick="followUser('${dmOther.id}','chat')">Follow back — chat khulegi</button>`
    :r.following?`<span>Follow request bhej di hai — <b>${esc(displayUser(dmOther).name)}</b> ke follow back ka wait karein</span>
     <button onclick="followUser('${dmOther.id}','chat')">Unfollow</button>`
    :`<span>Chat ke liye dono ka follow zaroori hai</span>
     <button class="gold" onclick="followUser('${dmOther.id}','chat')">Follow karein</button>`}</div>`;
 if(dmRec)return`<div class="dm-rec-bar"><button class="dm-rec-x" onclick="cancelDmVoice()" aria-label="Cancel recording">✕</button><span class="dm-rec-dot"></span><span class="dm-rec-wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><b id="dm-rec-time">0:00</b>
   <button class="dm-rec-send" onclick="sendDmVoice()" aria-label="Send voice">➤</button></div>`;
 return `<div id="dm-emoji-row" class="dm-emoji-wrap" hidden><div class="emoji-panel">${emojiPanelHtml('dm-input')}</div></div>
  <div id="dm-plus-row" class="dm-plus-row" hidden>
   <label>📷 Photo<input type="file" accept="image/*" class="file-overlay" onchange="dmImagePicked(this)"></label>
   <label>📸 Camera<input type="file" accept="image/*" capture="environment" class="file-overlay" onchange="dmImagePicked(this)"></label>
   <label>🎤 Voice file<input type="file" accept="audio/*" class="file-overlay" onchange="dmAudioPicked(this)"></label></div>
  <div class="dm-composer">
   <button id="dm-mic" class="dm-comp-btn dm-mic-btn" onpointerdown="dmMicDown(event)" onpointerup="dmMicUp(event)" onpointercancel="dmMicUp(event)" oncontextmenu="return false" aria-label="Hold or tap to record voice" title="Hold or tap — voice message">🎙️</button>
   <input id="dm-input" placeholder="Message…" maxlength="1000" autocomplete="off"
    onfocus="setTimeout(()=>chatScrollBottom(document.getElementById('dm-messages'),true),120)"
    onkeydown="if(event.key==='Enter')sendDmText()" oninput="dmSendToggle()">
   <button class="dm-comp-btn dm-emoji-btn" onclick="toggleDmRow('dm-emoji-row')" aria-label="Emoji" title="Emoji">😊</button>
   <button class="dm-comp-btn" onclick="toggleDmRow('dm-plus-row')" aria-label="Photo">＋</button>
   <button id="dm-send" class="dm-send" onclick="sendDmText()" aria-label="Send" hidden>➤</button>
   <button class="dm-gift-btn" onclick="openDmGifts()" aria-label="Send gift">🎁</button></div>`;}
function paintChat(scrollBottom){syncBackBtn();if(view!=='chat'||!dmOther)return;
 const oldBox=$('dm-messages'),draft=$('dm-input')?$('dm-input').value:'';
 const wasBottom=!oldBox||oldBox.scrollHeight-oldBox.scrollTop-oldBox.clientHeight<90;
 const oldScroll=oldBox?oldBox.scrollTop:0,u=displayUser(dmOther);
 $('app').innerHTML=`<div class="dm-page dm-chat-page"><header class="dm-head chat-head">
  <button class="dm-back" onclick="go('messages')" aria-label="Back">‹</button>
  ${dmAvatar(u,'avatar dm-head-av')}
  <div class="dm-head-main"><b class="dm-head-name">${esc(u.name||'Chat')} ${(u.vip||u.svip||u.role==='owner')?'🔥':''}</b>
   <small class="dm-head-sub ${u.online?'dm-online-txt':'dm-offline-txt'}">${u.name?lastSeenText(u)+' • ID '+esc(u.displayId||'')+' • Lv'+(u.level||0):'Loading…'}</small></div>
  <span class="dm-head-pills">${u.cp&&me.cp&&u.cp.partner&&u.cp.partner.id===me.id?`<span class="dm-intimacy cp-dm" title="CP Partner">💞 CP Lv${u.cp.level}</span>`:''}
  <span class="dm-intimacy" title="Intimacy">💙 ${dmIntimacy}</span></span>
  <button class="dm-head-btn" onclick="openDmMenu()" aria-label="Chat options">⋮</button></header>
  <main id="dm-messages" class="dm-messages">${dmMessagesHtml()}</main><button id="dm-new-pill" class="chat-new-pill dm-new-pill" hidden onclick="dmPillTap()"></button>
  <footer id="dm-composer-wrap">${dmComposerHtml()}</footer></div>`;
 const inp=$('dm-input');if(inp&&draft){inp.value=draft;dmSendToggle();}
 const box=$('dm-messages');
 if(box){box.onscroll=()=>{if(chatNearBottom(box,60)){window._dmPillN=0;dmPillPaint();}};
  if(scrollBottom&&wasBottom)chatScrollBottom(box,!!oldBox);
  else if(scrollBottom&&window._dmForceBottom){window._dmForceBottom=false;window._dmPillN=0;chatScrollBottom(box,true);}
  else if(scrollBottom){window._dmPillN++;box.scrollTop=oldScroll;}
  else box.scrollTop=wasBottom?box.scrollHeight:oldScroll;}
 dmPillPaint();}
async function loadDmThread(since){const id=dmOther&&dmOther.id;
 if(!id)throw new Error('Chat nahi mili');
 /* v145: open par 6s x2 attempts (pehle 7s x3 = ~22s loading), poll par
    5s x1 taake dmPollBusy atka na rahe. UI pehle se khuli hoti hai. */
 const d=await api('/api/dm/'+id+(since?'?since='+since:''),
  since?{timeout:5000,attempts:1}:{timeout:6000,attempts:2});
 if(!dmOther||dmOther.id!==id)return d; /* doosri chat khul gayi — purana jawab is mein nahi ghusega */
 dmOther=d.user;dmRelation=d.relation;dmIntimacy=d.intimacy||0;
 if(d.me)me={...me,...d.me}; /* lite merge: profilePhotos/inventory purane me se */
 if(d.serverTime)dmServerAt=d.serverTime;
 if(since){const byId=new Map(dmMessages.map(m=>[m.id,m]));
  for(const m of d.messages||[]){const old=byId.get(m.id);
   if(old)Object.assign(old,m);else dmMessages.push(m);}
  dmMessages.sort((a,b)=>a.at-b.at);}
 else dmMessages=d.messages||[];
 dmThreadErr='';dmCacheSave();
 dmUnread=Math.max(0,dmUnread-(d.messages||[]).filter(m=>m.toId===me.id).length);updateDmBadge();return d;}
async function renderChat(){if(!me)return render();
 const seq=++dmOpenSeq,id=dmOther&&dmOther.id;
 dmLoading=true;dmThreadErr='';
 try{paintChat(true);}catch(_){} /* cache-first: header+composer foran */
 try{await loadDmThread(0);}
 catch(e){if(view!=='chat'||seq!==dmOpenSeq||!dmOther||dmOther.id!==id)return;
  dmLoading=false;dmThreadErr=e.message||'Network slow hai';
  try{paintChat(false);}catch(_){}return;} /* error + retry, loading atki nahi */
 if(view!=='chat'||seq!==dmOpenSeq||!dmOther||dmOther.id!==id)return;
 dmLoading=false;
 try{paintChat(true);}catch(e){dmThreadErr='Chat dikh nahi rahi — dobara try karein';
  try{paintChat(false);}catch(_){}}
 clearInterval(dmTimer);dmTimer=setInterval(async()=>{if(view!=='chat'){clearInterval(dmTimer);return;}if(document.hidden)return;
  if(dmPollBusy||dmRec)return;dmPollBusy=true;
  try{const since=dmMessages.length?dmMessages[dmMessages.length-1].at:(dmServerAt||0);
   const before=dmMessages.length,wasOnline=dmOther&&dmOther.online,hadErr=!!dmThreadErr;
   const cpSig=dmMessages.filter(m=>m.type==='cp').map(m=>m.id+':'+(m.cpStatus||'')).join(',');
   await loadDmThread(since);
   const cpSig2=dmMessages.filter(m=>m.type==='cp').map(m=>m.id+':'+(m.cpStatus||'')).join(',');
   if(view==='chat'&&(hadErr||dmMessages.length!==before||cpSig!==cpSig2||(dmOther&&dmOther.online)!==wasOnline))paintChat(dmMessages.length!==before);
  }catch(_){}finally{dmPollBusy=false;}},6000);} /* v252 lag: DM poll 4s->6s */
window.toggleDmRow=id=>{const e=$(id);if(!e)return;const show=e.hidden;
 ['dm-emoji-row','dm-plus-row'].forEach(x=>{const n=$(x);if(n)n.hidden=true;});e.hidden=!show;};
window.dmEmoji=e=>pickEmoji(e,'dm-input');
window.dmSendToggle=()=>{const i=$('dm-input'),b=$('dm-send'),mic=$('dm-mic'),typing=!!(i&&i.value.trim());if(b)b.hidden=!typing;if(mic)mic.hidden=typing;};
async function postDm(payload){try{const d=await post('/api/dm/'+dmOther.id,{...payload,
   cid:'dm'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)});
  if(d.message&&!dmMessages.some(m=>m.id===d.message.id))dmMessages.push(d.message);
  if(d.user)me={...me,...d.user};if(d.relation)dmRelation=d.relation;if(d.intimacy!=null)dmIntimacy=d.intimacy;
  dmThreadErr='';dmCacheSave();
  window._dmForceBottom=true;paintChat(true);return d;}catch(e){toast(e.message);
   /* v145: error par poori thread dobara load nahi (wahi bhaari payload
      phir atakta tha) — chat waisi ki waisi, poll khud sync kar lega. */
   try{paintChat(false);}catch(_){}return null;}}
window.sendDmText=async()=>{const i=$('dm-input');if(!i||!i.value.trim())return;
 const text=i.value.trim();i.value='';const er=$('dm-emoji-row');if(er)er.hidden=true;dmSendToggle();
 const ok=await postDm({type:'text',text});
 if(!ok){const i2=$('dm-input');if(i2){i2.value=text;dmSendToggle();}}}; /* fail par likha message wapas */
/* fileToDataUrl upar ek hi jagah (duplicate hata, v416) */
function fileToDataUrl(file){return new Promise((res,rej)=>{const r=new FileReader();
 r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file);});}
async function compressImage(file){const url=URL.createObjectURL(file);
 try{const img=await new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=url;});
  const scale=Math.min(1,900/Math.max(img.width,img.height));
  const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*scale));
  c.height=Math.max(1,Math.round(img.height*scale));c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  return c.toDataURL('image/jpeg',.78);}finally{URL.revokeObjectURL(url);}}
window.dmImagePicked=async input=>{const f=input.files&&input.files[0];input.value='';if(!f)return;
 try{toast('Photo bhej raha hoon…');const data=await compressImage(f);await postDm({type:'image',data});}
 catch(e){toast('Photo nahi gayi — dobara try karein');}};
window.dmAudioPicked=async input=>{const f=input.files&&input.files[0];input.value='';if(!f)return;
 if(f.size>650000)return toast('Voice file bada hai — chhota record karein');
 try{const data=await fileToDataUrl(f);
  const dur=await new Promise(res=>{const a=new Audio(data);a.onloadedmetadata=()=>res(Math.min(60,Math.max(1,Math.round(a.duration||1))));a.onerror=()=>res(1);});
  await postDm({type:'voice',data,duration:dur});}catch(e){toast('Voice nahi gaya — dobara try karein');}};
let dmMicPress=0,dmMicHold=false;
window.dmMicDown=e=>{e.preventDefault();dmMicPress=Date.now();dmMicHold=false;
 clearTimeout(window._dmMicT);window._dmMicT=setTimeout(()=>{dmMicHold=true;startDmVoice();},320);};
window.dmMicUp=e=>{e.preventDefault();clearTimeout(window._dmMicT);
 if(dmMicHold){if(dmRec)sendDmVoice();else window._dmMicSendOnReady=true;dmMicHold=false;return;}
 if(Date.now()-dmMicPress<320&&!dmRec)startDmVoice();};
window.startDmVoice=async()=>{if(dmRec)return;
 if(!navigator.mediaDevices||!window.MediaRecorder){toast('Voice record is phone/browser mein nahi — ＋ se voice file bhejein');
  const r=$('dm-plus-row');if(r)r.hidden=false;return;}
 try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  const opts={};try{opts.audioBitsPerSecond=24000;}catch(_){}
  const mime=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/aac'].find(t=>{try{return MediaRecorder.isTypeSupported(t);}catch(_){return false;}});
  if(mime)opts.mimeType=mime;const rec=new MediaRecorder(stream,opts),chunks=[];
  dmRec={rec,stream,chunks,started:Date.now(),send:false,timer:null};
  rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
  rec.onstop=async()=>{const state=dmRec;dmRec=null;clearInterval(state&&state.timer);
   if(state)state.stream.getTracks().forEach(t=>t.stop());
   if(!state||!state.send){paintChat(false);return;}
   const dur=Math.min(60,Math.max(1,Math.round((Date.now()-state.started)/1000)));
   const blob=new Blob(state.chunks,{type:rec.mimeType||'audio/webm'});
   if(blob.size>650000){toast('Voice bada ho gaya — chhota record karein');paintChat(false);return;}
   try{const data=await fileToDataUrl(blob);await postDm({type:'voice',data,duration:dur});}
    catch(e){toast('Voice nahi gaya — dobara try karein');paintChat(false);}};
  rec.start();paintChat(false);if(window._dmMicSendOnReady){window._dmMicSendOnReady=false;setTimeout(()=>sendDmVoice(),450);}
  dmRec.timer=setInterval(()=>{if(!dmRec)return;const el=$('dm-rec-time'),sec=Math.floor((Date.now()-dmRec.started)/1000);
   if(el)el.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');if(sec>=60)sendDmVoice();},250);
 }catch(e){toast('Mic permission dein, phir voice record hoga');}};
window.cancelDmVoice=()=>{if(dmRec){dmRec.send=false;try{dmRec.rec.stop();}catch(_){dmRec=null;paintChat(false);}}};
window.sendDmVoice=()=>{if(dmRec){dmRec.send=true;try{dmRec.rec.stop();}catch(_){dmRec=null;paintChat(false);}}};
window.playDmVoice=(id,btn)=>{const m=dmMessages.find(x=>x.id===id);if(!m)return;
 if(dmAudio&&dmPlayingId===id){dmAudio.pause();dmAudio=null;dmPlayingId='';paintChat(false);return;}
 if(dmAudio)dmAudio.pause();dmAudio=new Audio(m.data);dmPlayingId=id;
 dmAudio.onended=()=>{dmAudio=null;dmPlayingId='';if(view==='chat')paintChat(false);};
 dmAudio.play().catch(()=>toast('Voice play nahi hua'));paintChat(false);};
window.openDmPhoto=id=>{const m=dmMessages.find(x=>x.id===id);if(!m)return;
 sheet(`<div class="dm-photo-full"><img loading="lazy" decoding="async" src="${esc(m.data)}" alt="Photo"><p class="hint center">${dmDay(m.at)} • ${dmTime(m.at)}</p></div>`);};
window.openDmMenu=()=>{const u=displayUser(dmOther),r=dmRelation||{};
 sheet(`<h2>${esc(u.name)}</h2><p class="hint">${lastSeenText(u)} • ID ${esc(u.displayId||'')} • 💙 Intimacy ${dmIntimacy}</p>
  <p class="hint">${r.friend?'Friend ✓ — private chat open hai':r.follower?'Unhone follow kiya hai — follow back karein':r.following?'Follow request sent — follow back ka wait':'Abhi friend nahi'}</p>
  ${r.following?`<button style="width:100%" onclick="closeSheet();followUser('${u.id}','chat')">Unfollow</button>`
   :`<button class="gold" style="width:100%" onclick="closeSheet();followUser('${u.id}','chat')">${r.follower?'Follow back':'Follow'}</button>`}
  <button style="width:100%;margin-top:8px" onclick="closeSheet();reportIssue()">Report issue</button>`);};
window.openDmGifts=()=>{const cats=['Recommend','💞 CP','Lucky','Event','Fun','Celebrity']; /* v236 CP gifting */
 const list=dedupeGifts((cat.gifts||[]).filter(g=>dmGiftTab==='💞 CP'?(g.cat==='CP'):g.cat===dmGiftTab));
 sheet(`<h2>${icon('gift','ic gold-ic')} Gift — ${esc(displayUser(dmOther).name)}</h2>
  <p class="hint">Balance ${coinIc()} ${coins()} • gift seedha private chat mein jayega</p>
  <div class="row"><select onchange="dmGiftQty=+this.value">${[1,5,10,50,99].map(q=>`<option value="${q}" ${dmGiftQty===q?'selected':''}>×${q}</option>`).join('')}</select></div>
  <div class="chips">${cats.map(c=>`<button class="chipbtn ${dmGiftTab===c?'on':''}" onclick="dmGiftTab='${c}';openDmGifts()">${c}</button>`).join('')}</div>
  <div class="grid">${list.map(g=>`<button class="item" onclick="sendDmGift('${g.id}')">${art(g.name,g.cat,g.id)}
   <span class="item-name">${esc(g.name)}</span><span class="price">${g.price?coinIc()+' '+g.price.toLocaleString():'FREE'}</span></button>`).join('')
   ||'<p class="hint">Nothing here yet</p>'}</div>`);};
window.sendDmGift=async gid=>{closeSheet();const d=await postDm({type:'gift',giftId:gid,qty:dmGiftQty,roomId:(room&&room.id)||window._lastRoomId||undefined});
 if(d){toast('Gift sent 🎁');levelUpToast(d);cpToast(d);const m=d.message;if(m)showFx(m.giftName,'Private chat gift • '+displayUser(dmOther).name,m.giftName.startsWith('Pyara Song')?16000:undefined,{eventId:(d.message&&d.message.id)||'',from:d.gift.fromName,to:d.gift.toName,fromId:d.gift.fromId,toId:d.gift.toId,fromPicture:d.gift.fromPicture||'',toPicture:d.gift.toPicture||'',qty:d.gift.qty,cp:!!(d.cp&&d.cp.cpGift),cpLevel:d.cp&&d.cp.partner?d.cp.level:0});}};
window.followUser=async(id,after)=>{try{const d=await post('/api/follow',{userId:id});me=d.user;
  await refreshDmSummary();
  if(d.relation&&d.relation.friend)toast('Friend ban gaya ✓ — chat khul gayi 💬');
  else if(d.relation&&d.relation.following)toast('Follow kiya — follow back hote hi chat hogi');
  else toast('Unfollow kar diya');
  if(after==='ranking')return openRanking();
  if(after==='messages'||view==='messages')return renderInbox();
  if(after==='chat'||view==='chat'){try{await loadDmThread(0);}catch(_){}return paintChat(false);}
  if(view==='profile')return renderProfile();render();
 }catch(e){toast(e.message)}};
window.partyInfo=name=>sheet(`<h2>${icon('spark','ic gold-ic')} ${esc(name)}</h2>
 <p class="hint">${esc(name)} is a Party tool — it plays inside a voice room with everyone sitting there.</p>
 <button class="gold" style="width:100%" onclick="closeSheet();go('home')">Go to Rooms</button>`);
window.openTitle=()=>{const titles=[['Rising Star',0],['Voice Star',5],['Party King',20],['Gift King',50],['Royal Legend',100]];
 sheet(`<h2>${icon('crown','ic gold-ic')} Title / Medal</h2>
 <p class="big center">${esc(me.title||'Rising Star')}</p>
 <div class="vip-rows">${titles.map(t=>`<button class="vip-row ${me.level>=t[1]?'tier-on':''}" style="--vc:#ffd700" onclick="equipTitle('${t[0]}',${t[1]})">
  <span class="vip-badge-pill" style="background:#ffd700">Lv${t[1]}</span>
  <span class="vip-row-txt"><b>${t[0]}</b><small>${me.title===t[0]?'Equipped ✓':me.level>=t[1]?'Tap to equip':'Locked — Level '+t[1]+' needed'}</small></span><span class="vip-chev">›</span></button>`).join('')}</div>
 <button class="gold" style="width:100%" onclick="openMedals()">My Medals</button>
 <button style="width:100%;margin-top:8px" onclick="openVip()">VIP / SVIP Center</button>`);};
window.equipTitle=async(title,lv)=>{if(me.level<lv)return toast('Locked — Level '+lv+' needed, you are Lv'+me.level);
 try{me=(await post('/api/profile/title',{title})).user;toast('Title equipped: '+title);openTitle();}catch(e){toast(e.message)}};
window.openRanking=async()=>{try{const d=await api('/api/leaderboard');
 sheet(`<h2>${icon('trophy','ic gold-ic')} Ranking</h2><h3 class="shine">Top Members</h3>
 ${d.top.map((u,i)=>`<p class="lb-row">${i+1}. <button class="lb-profile-btn" onclick="openUserProfile('${u.id}')" title="View profile">${avatarHtml(u,'avatar mini-av')} ${esc(u.name)}</button> <span class="gold-id">${esc(u.displayId)}</span> ${badges(u)} — ${(u.points||0).toLocaleString()} pts
 ${u.id!==me.id?((me.following||[]).includes(u.id)&&(u.following||[]).includes(me.id)
    ?`<button class="small gold" onclick="openPrivateChat('${u.id}')">Chat</button>`
    :(u.following||[]).includes(me.id)?`<button class="small gold" onclick="followUser('${u.id}','ranking')">Follow back</button>`
    :`<button class="small" onclick="followUser('${u.id}','ranking')">${(me.following||[]).includes(u.id)?'Following':'Follow'}</button>`):''}</p>`).join('')||'<p class="hint">No members yet</p>'}
 <h3 class="shine">Top Rooms</h3>
 ${(d.rooms||[]).map((r,i)=>`<div class="myroom-row"><span><b>TOP${i+1} ${esc(r.name)}</b> <small>${esc(r.ownerName)} • 🔥 ${Number(r.giftTotal||0).toLocaleString()}</small></span>
 <button class="gold small" onclick="closeSheet();joinRoom('${r.id}')">Join</button></div>`).join('')||'<p class="hint">No rooms yet</p>'}`);
 }catch(e){toast(e.message)}};
window.openInvitation=()=>{sheet(`<h2>${icon('users','ic gold-ic')} Invitation / Earn</h2>
 <p class="hint">Share this link — friends who join and recharge earn you golds.</p>
 <input id="invite-link" readonly value="${esc(location.href)}" onclick="this.select()">
 <button class="gold" style="width:100%" onclick="copyInvite()">Copy invitation link</button>`);};
window.copyInvite=()=>{const i=$('invite-link');const done=()=>toast('Invitation link copied — earn golds');
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(i.value).then(done).catch(()=>{i.select();toast('Long-press the link to copy');});
 else{i.select();toast('Long-press the link to copy');}};
window.roomCoverInfo=()=>sheet(`<h2>${icon('star','ic gold-ic')} Room Cover</h2>
 <p class="hint">Choose your room cover — it shows outside your room.</p>
 <div class="grid">${[['My DP','https://sahil-khan-assets.pages.dev/assets/logo.png?v=478'],['Party','https://sahil-khan-assets.pages.dev/assets/cover-party.webp'],['Singing','https://sahil-khan-assets.pages.dev/assets/cover-singing.webp'],['Game','https://sahil-khan-assets.pages.dev/assets/cover-game.webp'],['Poetry','https://sahil-khan-assets.pages.dev/assets/cover-poetry.webp'],['Palace','https://sahil-khan-assets.pages.dev/assets/palace-bg.webp']]
 .map(c=>`<button class="item" onclick="pickRoomCover('${c[1]}','${c[0]}')"><img loading="lazy" decoding="async" class="theme-thumb" src="${c[1]}" alt=""><span class="item-name">${c[0]}</span></button>`).join('')}</div>`);
window.pickRoomCover=(src,name)=>{localStorage.setItem('sk_room_cover',src);toast('Room cover set: '+name);closeSheet();if(view==='home')renderHome();};
window.deleteMyRoom=async(id)=>{const ok=await askSheet({title:'Delete Room?',icon:'flag',hint:'This room will be deleted for everyone. This cannot be undone.',noField:true,okText:'Delete Room'});
 if(!ok)return;try{await post(`/api/rooms/${id}/delete`,{});toast('Room deleted');renderHome();}catch(e){toast(e.message)}};
/* v132 boot: catalog + me parallel (pehle ek ke baad ek — slow net par
   blank loading), aur fail ho to Retry screen, hamesha atki loading nahi. */
window.bootApp=async()=>{try{songRestore();}catch(_){} /* v180 saved gaane pehle se tayyar */ document.dir=(lang==='ur'||lang==='ar')?'rtl':'ltr';
 try{const[catD,meD]=await Promise.all([api('/api/catalog'),api('/api/me').catch(()=>({user:null}))]);
  cat=catD;me=meD.user;cpIncoming=(meD.cpState&&meD.cpState.incoming)||[];
  if(me){startPresence();refreshDmSummary();}
  await render();
  if(!$('app')||$('app').innerHTML.trim().length<50)throw new Error('Screen khaali reh gayi'); /* v170: khaali/black render = fail, retry screen */
  window.__skBooted=true;try{sessionStorage.removeItem('sk_boot_retries');}catch(_){} /* v157/v170 */
  /* v111: auto-update reload se pehle room mein thay to seedha wahi room */
  let _updRoom='';try{_updRoom=sessionStorage.getItem('sk_update_room')||'';sessionStorage.removeItem('sk_update_room');}catch(_){}
  if(me&&_updRoom){toast('✅ Updated — wapas room mein aa gaye');joinRoom(_updRoom);}
  else if(me){try{localStorage.removeItem('sk_kept_room');localStorage.removeItem('sk_my_seat');}catch(_){}} /* v283 Koni: app band/offline tha to ID room se nikal gayi — dobara khulne par khud mic par nahi, room khud join karega (auto-update reload alag, upar wala rasta) */
 }catch(e){window.__skBooted=true;
  try{const _r=parseInt(sessionStorage.getItem('sk_boot_retries')||'0',10)||0;
   if(_r<2){sessionStorage.setItem('sk_boot_retries',String(_r+1));setTimeout(()=>bootApp(),4000);}}catch(_){}
  const a=$('app');if(a)a.innerHTML=`<div class="wrap">
  <section class="card center"><div style="font-size:44px">📶</div><h2>Talkiva load nahi hua</h2>
  <p class="hint">${esc(e.message||'Network slow hai')} — internet check karke dobara try karein.</p>
  <button class="gold" style="width:100%" onclick="bootApp()">↻ Dobara try karein</button></section></div>`;}};
bootApp();

/* ===== v105 Koni: keyboard par room still, sirf type bar upar =====
   Room height sab se badi dekhi hui height par lock (--room-h px).
   visualViewport se keyboard height; overlay keyboard (Chrome) mein
   bar kb jitna upar, resize keyboard (APK WebView) mein bar visible
   bottom par — seats/host/dil kabhi sikudte nahi. */
window._kbCalc=(roomH,innerH,vvH,vvTop)=>{const vis=(vvH!=null?vvH+(vvTop||0):innerH);
 const kb=Math.max(0,Math.min(roomH-vis,roomH*0.75));
 const resized=innerH<roomH-80;
 return {kb:Math.round(kb),lift:resized?0:Math.round(kb),open:kb>80};};
(function(){let roomH=window.innerHeight,lastW=window.innerWidth;
 const root=document.documentElement;
 function apply(){const vv=window.visualViewport;
  if(Math.abs(window.innerWidth-lastW)>2){lastW=window.innerWidth;roomH=window.innerHeight;}
  if(window.innerHeight>roomH&&(!vv||vv.height>window.innerHeight-80))roomH=window.innerHeight;
  const r=window._kbCalc(roomH,window.innerHeight,vv?vv.height:null,vv?vv.offsetTop:0);
  root.style.setProperty('--room-h',roomH+'px');
  root.style.setProperty('--kb',r.kb+'px');
  root.style.setProperty('--kb-lift',r.lift+'px');
  document.body.classList.add('kb-locked');
  const inChat=document.activeElement&&document.activeElement.id==='chat-input';
  const open=r.open&&!!inChat&&!!document.querySelector('.room-wrap');
  const was=document.body.classList.contains('kb-open');
  document.body.classList.toggle('kb-open',open);
  if(open){window.scrollTo(0,0);
   /* v198: sirf pehli dafa nahi — keyboard khulte hue har height
      change par, stick ho to chat bottom par rakho taake neeche wala
      message khud upar aata rahe, haath se scroll na karna pade. */
   if(window._chatStick){const c=document.getElementById('chat');
    if(c)requestAnimationFrame(()=>{window._chatAutoUntil=Date.now()+450;
     c.scrollTop=c.scrollHeight;});}}}
 if(window.visualViewport){visualViewport.addEventListener('resize',apply);
  visualViewport.addEventListener('scroll',apply);}
 window.addEventListener('resize',apply);
 window.addEventListener('orientationchange',()=>setTimeout(apply,60));
 document.addEventListener('focusin',()=>setTimeout(apply,30));
 document.addEventListener('focusout',()=>setTimeout(apply,30));
 apply();})();

/* v407 Koni: neeche button/message/gift kuch kaam nahi kar raha tha.
   Asal wajah: index.html se #sheet/#toast gayab thay (splash rewrite),
   sheet()/toast() null par throw karte thay — Gift/Options/Events aur
   toast-first button sab dead, voice chalti rahi. Upar sheet/toast
   auto-create fix hai. Ye fallback: toolbar/chat/gift button par inline
   handler kabhi miss ho to class se kaam chal jaye (double-fire nahi —
   sirf tab jab onclick attribute hi na ho). */
document.addEventListener('click',e=>{
 try{const b=e.target&&e.target.closest?e.target.closest('.tb-gift,.dock-send,.tb-mic,.tb-speaker,.tb-sticker,.tb-voice,.treasure-box,.chat-brush'):null;
  if(!b||b.getAttribute('onclick'))return;
  if(b.classList.contains('tb-gift'))openGifts();
  else if(b.classList.contains('dock-send'))sendChat();
  else if(b.classList.contains('tb-mic'))toggleMic();
  else if(b.classList.contains('tb-speaker'))toggleRoomSpeaker();
  else if(b.classList.contains('tb-sticker'))toggleMicEmojiPanel(e);
  else if(b.classList.contains('tb-voice'))openEntertainment();
  else if(b.classList.contains('treasure-box'))openEvents();
  else if(b.classList.contains('chat-brush'))clearRoomChat();
 }catch(_){}},true);
