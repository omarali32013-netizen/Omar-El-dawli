'use strict';
/* =========================================================================
   🔥 Firebase Realtime Sync (Firestore — مشروع openday-2-2)
   ========================================================================= */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyA8bjjVMwfkrhetz89GkKL_cxY5Lip1QGg",
  authDomain: "openday-2-2.firebaseapp.com",
  projectId: "openday-2-2",
  storageBucket: "openday-2-2.firebasestorage.app",
  messagingSenderId: "1094356387776",
  appId: "1:1094356387776:web:9a13f4e382abf4cf7c2a25"
};

let db = null, isLive = false, fsMod = null;
(async function initFirebase(){
  const badge = document.getElementById('liveBadge');
  if (!window.location.protocol.startsWith('http')) {
    if (badge) badge.textContent = 'وضع محلي (ارفع على HTTPS)';
    return;
  }
  try {
    const [{ initializeApp }, fs] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js')
    ]);
    const app = initializeApp(FIREBASE_CONFIG);
    db = fs.getFirestore(app);
    fsMod = fs;
    isLive = true;
    if (badge) {
      badge.textContent = '● متصل لايف (Firestore)';
      badge.classList.add('live');
    }
    startRealtimeListeners();
  } catch (err) {
    if (badge) {
      badge.textContent = 'تعذر الاتصال بـ Firestore';
      badge.classList.add('warn');
    }
    console.warn('Firestore fallback:', err);
  }
})();

/* ============ أماكن الصور المحلية (ضع صورك بنفس الأسماء داخل assets/) ============ */
const ASSETS = {
  outings: {
    hira: 'assets/outings/hira.jpg',
    clock: 'assets/outings/clock-tower.jpg',
    zaher: 'assets/outings/zaher-palace.jpg',
    heritage: 'assets/outings/heritage-museum.jpg',
    jabalOmar: 'assets/outings/jabal-omar.jpg',
    makkahMall: 'assets/outings/makkah-mall.jpg',
    sharaeMall: 'assets/outings/sharae-mall.jpg',
    kingAbdullah: 'assets/outings/king-abdullah-park.jpg',
    wafaPark: 'assets/outings/wafa-park.jpg',
    makkahYard: 'assets/outings/makkah-yard.jpg',
    newWalkway: 'assets/outings/new-walkway.jpg',
    hokair: 'assets/outings/hokair-time.jpg'
  },
  fields: {
    faqeehKaakia: 'assets/fields/faqeeh-kaakia.jpg',
    elite: 'assets/fields/elite-pitch.jpg',
    jawhara: 'assets/fields/jawhara-pitch.jpg',
    abtal: 'assets/fields/abtal-pitch.jpg',
    hadaba: 'assets/fields/hadaba-pitch.jpg'
  },
  players: {
    p1:'assets/players/hamza-amr.jpg', p2:'assets/players/omar-ali.jpg', p3:'assets/players/hamza-khaled.jpg',
    p4:'assets/players/ahmed-farag.jpg', p5:'assets/players/moaz.jpg', p6:'assets/players/abdo.jpg',
    p7:'assets/players/omar-bakry.jpg', p8:'assets/players/seif-ahmed.jpg', p9:'assets/players/amr-mostafa.jpg',
    p10:'assets/players/anas-ayoub.jpg', p11:'assets/players/mohamed-labib.jpg', p12:'assets/players/seif-ibrahim.jpg',
    p13:'assets/players/eyad-amr.jpg', p14:'assets/players/anas-zaher.jpg'
  }
};

const DEFAULT_OUTINGS = [
  {id:'o1',ar:'حي حراء الثقافي ومعرض الوحي',en:'Hira Cultural District',area:'جبل النور',loc:'https://maps.google.com/?q=Hira+Cultural+District+Makkah',x:475,y:135,desc:'وجهة ثقافية وتفاعلية عند جبل النور.',img:ASSETS.outings.hira,symbol:'🕌',startAt:''},
  {id:'o2',ar:'متحف برج الساعة والشرفة',en:'Clock Tower Museum',area:'أبراج البيت',loc:'https://maps.google.com/?q=Abraj+Al+Bait+Makkah',x:295,y:215,desc:'إطلالة بانورامية ومتحف فلكي في قلب مكة.',img:ASSETS.outings.clock,symbol:'🕰️',startAt:''},
  {id:'o3',ar:'قصر الزاهر ومتحف مكة',en:'Al-Zaher Palace Museum',area:'الزاهر',loc:'https://maps.google.com/?q=Al+Zaher+Makkah',x:255,y:165,desc:'تاريخ مكة وتراثها في تجربة هادئة.',img:ASSETS.outings.zaher,symbol:'🏛️',startAt:''},
  {id:'o4',ar:'متحف التراث الإنساني',en:'Human Heritage Museum',area:'مكة المكرمة',loc:'https://maps.google.com/?q=Makkah+Museums',x:335,y:180,desc:'معروضات توثق تطور الحياة والمقتنيات.',img:ASSETS.outings.heritage,symbol:'🏺',startAt:''},
  {id:'o5',ar:'جبل عمر ومول أبراج البيت',en:'Jabal Omar & Abraj Al Bait',area:'وسط مكة',loc:'https://maps.google.com/?q=Jabal+Omar+Makkah',x:280,y:235,desc:'خيار سريع للقهوة والعشاء والممشى.',img:ASSETS.outings.jabalOmar,symbol:'🏙️',startAt:''},
  {id:'o6',ar:'مكة مول',en:'Makkah Mall',area:'طريق الملك فهد',loc:'https://maps.google.com/?q=Makkah+Mall',x:215,y:150,desc:'مول متكامل للألعاب والمطاعم.',img:ASSETS.outings.makkahMall,symbol:'🛍️',startAt:''},
  {id:'o7',ar:'الشرائع مول',en:'Al-Sharae Mall',area:'الشرائع',loc:'https://maps.google.com/?q=Al+Sharae+Makkah',x:490,y:225,desc:'خيار عملي شرق مكة للخروجات.',img:ASSETS.outings.sharaeMall,symbol:'🏬',startAt:''},
  {id:'o8',ar:'حديقة الملك عبدالله',en:'King Abdullah Park',area:'القدس / مكة',loc:'https://maps.google.com/?q=King+Abdullah+Park+Makkah',x:385,y:265,desc:'مساحات خضراء مفتوحة للجلسات.',img:ASSETS.outings.kingAbdullah,symbol:'🌳',startAt:''},
  {id:'o9',ar:'حديقة الوفاء',en:'Al-Wafa Park',area:'مكة المكرمة',loc:'https://maps.google.com/?q=Makkah+Park',x:165,y:255,desc:'مكان هادئ للتجمع والتصوير.',img:ASSETS.outings.wafaPark,symbol:'🌿',startAt:''},
  {id:'o10',ar:'مكة يارد (Makkah Yard)',en:'Makkah Yard',area:'مكة المكرمة',loc:'https://maps.google.com/?q=Makkah+Yard',x:345,y:205,desc:'ساحة تجمع حديثة للجلسات والمطاعم.',img:ASSETS.outings.makkahYard,symbol:'✨',startAt:''},
  {id:'o11',ar:'الممشى الجديد بمكة',en:'New Makkah Walkway',area:'مكة المكرمة',loc:'https://maps.google.com/?q=Makkah+Walkway',x:315,y:260,desc:'ممشى جديد للمشي وتجمعات الشلة.',img:ASSETS.outings.newWalkway,symbol:'🚶',startAt:''},
  {id:'o12',ar:'الحكير تايم',en:'Al-Hokair Time Makkah',area:'الزاهر',loc:'https://maps.google.com/?q=Al+Zaher+Makkah',x:240,y:195,desc:'ألعاب وترفيه جماعي للشباب.',img:ASSETS.outings.hokair,symbol:'🎮',startAt:''}
];

const DEFAULT_FIELDS = [
  {id:'faqeeh',name:'ملعب فقيه — الكعكية (Faqeeh Stadium)',area:'الكعكية / مكة',desc:'الملعب الرئيسي في الكعكية.',loc:'https://maps.google.com/?q=Faqeeh+Stadium+Al+Kaakiyah+Makkah',phone:'يُضاف من المطور',img:ASSETS.fields.faqeehKaakia,symbol:'⚽'},
  {id:'f2',name:'ملعب النخبة',area:'الشوقية / مكة',desc:'أرضية صناعية لمباريات 7v7 و8v8.',loc:'https://maps.google.com/?q=Al+Shawqiyah+Makkah+Pitch',phone:'يُضاف من المطور',img:ASSETS.fields.elite,symbol:'🏟️'},
  {id:'f3',name:'ملعب الجوهرة المصغر',area:'العوالي / مكة',desc:'إضاءة ليلية وتنظيم سريع.',loc:'https://maps.google.com/?q=Al+Awali+Makkah',phone:'يُضاف من المطور',img:ASSETS.fields.jawhara,symbol:'🥅'},
  {id:'f4',name:'ملعب الأبطال',area:'النزهة / مكة',desc:'مناسب للتقسيمات والتمارين.',loc:'https://maps.google.com/?q=Al+Nuzha+Makkah',phone:'يُضاف من المطور',img:ASSETS.fields.abtal,symbol:'🏆'},
  {id:'f5',name:'ملعب الهضبة',area:'الرصيفة / مكة',desc:'موقع قريب وسهل الوصول.',loc:'https://maps.google.com/?q=Al+Rusayfah+Makkah',phone:'يُضاف من المطور',img:ASSETS.fields.hadaba,symbol:'⚡'}
];

const DEFAULT_PLAYERS = [
  {id:'p1',ar:'حمزة عمرو',en:'Hamza Amr',posAr:'مهاجم',posEn:'Forward',role:'FWD',descAr:'إنهاء سريع داخل الصندوق.',descEn:'Sharp finishing.',img:ASSETS.players.p1,symbol:'⚡'},
  {id:'p2',ar:'عمر علي',en:'Omar Ali',posAr:'مهاجم',posEn:'Forward',role:'FWD',descAr:'ضغط عالي ومرتدات خطيرة.',descEn:'High pressing.',img:ASSETS.players.p2,symbol:'🎯'},
  {id:'p3',ar:'حمزة خالد',en:'Hamza Khaled',posAr:'مهاجم / وسط',posEn:'Forward / Midfielder',role:'MID',descAr:'ربط بين الوسط والهجوم.',descEn:'Midfield-attack link.',img:ASSETS.players.p3,symbol:'🧠'},
  {id:'p4',ar:'أحمد فرج',en:'Ahmed Farag',posAr:'مهاجم',posEn:'Forward',role:'FWD',descAr:'سرعة وتسديدات مباشرة.',descEn:'Pace and shots.',img:ASSETS.players.p4,symbol:'🚀'},
  {id:'p5',ar:'معاذ',en:'Moaz',posAr:'جوكر',posEn:'Utility / Joker',role:'MID',descAr:'يقلب رتم المباراة.',descEn:'Multi-role joker.',img:ASSETS.players.p5,symbol:'🃏'},
  {id:'p6',ar:'عبدو',en:'Abdo',posAr:'مدافع',posEn:'Defender',role:'DEF',descAr:'تغطية قوية وافتكاك.',descEn:'Strong cover.',img:ASSETS.players.p6,symbol:'🛡️'},
  {id:'p7',ar:'عمر بكري',en:'Omar Bakry',posAr:'مدافع',posEn:'Defender',role:'DEF',descAr:'تمركز ثابت وبناء هجمة.',descEn:'Composed positioning.',img:ASSETS.players.p7,symbol:'🧱'},
  {id:'p8',ar:'سيف أحمد',en:'Seif Ahmed',posAr:'دفاع',posEn:'Defender',role:'DEF',descAr:'صلابة بدنية والتزام.',descEn:'Physical resilience.',img:ASSETS.players.p8,symbol:'⚔️'},
  {id:'p9',ar:'عمرو مصطفى',en:'Amr Mostafa',posAr:'حارس',posEn:'Goalkeeper',role:'GK',descAr:'رد فعل سريع وتوجيه.',descEn:'Quick reflexes.',img:ASSETS.players.p9,symbol:'🧤'},
  {id:'p10',ar:'أنس أيوب',en:'Anas Ayoub',posAr:'حارس',posEn:'Goalkeeper',role:'GK',descAr:'ثبات وتصديات حاسمة.',descEn:'Decisive saves.',img:ASSETS.players.p10,symbol:'🧤'},
  {id:'p11',ar:'محمد لبيب',en:'Mohamed Labib',posAr:'وسط / مهاجم',posEn:'Midfielder / Forward',role:'MID',descAr:'حركة ذكية ولمسة أخيرة.',descEn:'Smart movement.',img:ASSETS.players.p11,symbol:'🎛️'},
  {id:'p12',ar:'سيف إبراهيم',en:'Seif Ibrahim',posAr:'غير محدد',posEn:'N/A',role:'N/A',descAr:'غير محدد بعد.',descEn:'N/A.',img:ASSETS.players.p12,symbol:'❔'},
  {id:'p13',ar:'إياد عمرو',en:'Eyad Amr',posAr:'غير محدد',posEn:'N/A',role:'N/A',descAr:'غير محدد بعد.',descEn:'N/A.',img:ASSETS.players.p13,symbol:'❔'},
  {id:'p14',ar:'أنس زاهر',en:'Anas Zaher',posAr:'مدافع',posEn:'Defender',role:'DEF',descAr:'قراءة لعب وتأمين العمق.',descEn:'Game reading.',img:ASSETS.players.p14,symbol:'🛡️'}
];

const FORMATS = {
  '5v5': [{r:'GK',x:50,y:88},{r:'DEF',x:28,y:66},{r:'DEF',x:72,y:66},{r:'MID',x:50,y:44},{r:'FWD',x:50,y:20}],
  '7v7': [{r:'GK',x:50,y:90},{r:'DEF',x:24,y:70},{r:'DEF',x:50,y:72},{r:'DEF',x:76,y:70},{r:'MID',x:33,y:46},{r:'MID',x:67,y:46},{r:'FWD',x:50,y:20}],
  '8v8': [{r:'GK',x:50,y:90},{r:'DEF',x:22,y:72},{r:'DEF',x:50,y:74},{r:'DEF',x:78,y:72},{r:'MID',x:28,y:48},{r:'MID',x:72,y:48},{r:'FWD',x:35,y:22},{r:'FWD',x:65,y:22}],
  '11v11': [{r:'GK',x:50,y:92},{r:'LB',x:16,y:74},{r:'CB',x:38,y:76},{r:'CB',x:62,y:76},{r:'RB',x:84,y:74},{r:'CM',x:30,y:52},{r:'CM',x:50,y:56},{r:'CM',x:70,y:52},{r:'LW',x:20,y:24},{r:'ST',x:50,y:18},{r:'RW',x:80,y:24}]
};

const GAMES = [
  {q:'أفضل مركز لـ «حمزة عمرو» في القائمة؟',opts:['مهاجم','حارس','مدافع'],a:0},
  {q:'أين يقع ملعب فقيه المعتمد للشلة؟',opts:['الكعكية — مكة','جدة','الطائف'],a:0},
  {q:'من اللاعب صاحب صلاحية التشكيلات المعتمدة؟',opts:['حمزة','عمر فقط','لا أحد'],a:0}
];

const MAKKAH_COORDS = {
  o1:[21.4575,39.8583], o2:[21.4189,39.8256], o3:[21.4342,39.8147], o4:[21.4280,39.8220],
  o5:[21.4210,39.8225], o6:[21.4328,39.7867], o7:[21.4480,39.9280], o8:[21.3910,39.8550],
  o9:[21.3750,39.8100], o10:[21.4120,39.8320], o11:[21.4020,39.8280], o12:[21.4350,39.8180],
  faqeeh:[21.3880,39.8050]
};

const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const esc = s => String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const store = {get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v);}catch{return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch{}}};
function toast(msg){const t=$('#toast');if(!t)return;t.textContent=msg;t.hidden=false;clearTimeout(toast._t);toast._t=setTimeout(()=>t.hidden=true,2800);}

function mediaBox(img, symbol, alt){
  const safe = esc(img||'');
  const sym = esc(symbol||'✦');
  return `<div class="ph"><span class="ph-symbol">${sym}</span>${safe?`<img src="${safe}" alt="${esc(alt)}" onload="this.previousElementSibling.style.display='none'" onerror="this.remove()">`:''}</div>`;
}

let state = {
  lang:'ar',
  role:store.get('mk_role','guest'),
  devPin:'omar2026', // غيّر ده لرمزك الخاص اللي إنت حافظه
  managers:store.get('mk_managers',['حمزة']),
  publicOpen:store.get('mk_public_open',true),
  outings:store.get('mk_outings',DEFAULT_OUTINGS),
  fields:store.get('mk_fields',DEFAULT_FIELDS),
  players:store.get('mk_players',DEFAULT_PLAYERS),
  publicSpots:store.get('mk_public_spots',[]),
  bookings:store.get('mk_bookings',[]),
  alert:store.get('mk_alert',null),
  lineupFmt:store.get('mk_fmt','5v5'),
  teamA:store.get('mk_team_a',{}),
  teamB:store.get('mk_team_b',{})
};

function saveLocal(){
  store.set('mk_role',state.role); store.set('mk_managers',state.managers); store.set('mk_public_open',state.publicOpen);
  store.set('mk_outings',state.outings); store.set('mk_fields',state.fields); store.set('mk_players',state.players);
  store.set('mk_public_spots',state.publicSpots); store.set('mk_bookings',state.bookings); store.set('mk_alert',state.alert);
  store.set('mk_fmt',state.lineupFmt); store.set('mk_team_a',state.teamA); store.set('mk_team_b',state.teamB);
}

function canEditLineup(){return state.role==='owner'||state.role==='manager';}
function isOwner(){return state.role==='owner';}

async function pushDoc(col,id,data){
  if(!isLive||!db||!fsMod)return;
  try{await fsMod.setDoc(fsMod.doc(db,col,id),data,{merge:true});}catch(e){console.warn(e);}
}

function startRealtimeListeners(){
  const {collection,onSnapshot}=fsMod;
  onSnapshot(collection(db,'mk_bookings'),snap=>{state.bookings=snap.docs.map(d=>d.data()).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));renderBookings();});
  onSnapshot(collection(db,'mk_public_spots'),snap=>{state.publicSpots=snap.docs.map(d=>d.data()).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));renderPublicSpots();});
  onSnapshot(collection(db,'mk_players'),snap=>{if(!snap.empty){state.players=snap.docs.map(d=>d.data());renderPlayers();renderDualPitches();}});
  onSnapshot(collection(db,'mk_outings'),snap=>{if(!snap.empty){state.outings=snap.docs.map(d=>d.data());renderOutings();renderMap();}});
  onSnapshot(collection(db,'mk_meta'),snap=>{
    snap.forEach(doc=>{
      const d=doc.data();
      if(doc.id==='alert')state.alert=d.active?d:null;
      if(doc.id==='settings'){if(Array.isArray(d.managers))state.managers=d.managers;if(typeof d.publicOpen==='boolean')state.publicOpen=d.publicOpen;}
      if(doc.id==='lineup'){if(d.fmt)state.lineupFmt=d.fmt;if(d.teamA)state.teamA=d.teamA;if(d.teamB)state.teamB=d.teamB;}
    });
    renderAlert();renderDevPanel();renderDualPitches();renderPublicSpots();
  });
}

function fmtLeft(ms){
  if(ms<=0)return 'بدأ الآن!';
  const s=Math.floor(ms/1000),d=Math.floor(s/86400),h=Math.floor((s%86400)/3600),m=Math.floor((s%3600)/60),sec=s%60;
  return `${d}ي ${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
}

function renderAlert(){
  const bar=$('#alertBar');
  if(!bar)return;
  if(!state.alert||!state.alert.text){bar.classList.remove('on');return;}
  bar.classList.add('on');
  $('#alertText').textContent=`🔔 ${state.alert.text} — الساعة ${state.alert.timeLabel||''}`;
  const t=state.alert.startAt?new Date(state.alert.startAt).getTime():0;
  $('#alertCountdown').textContent=t?`باقي: ${fmtLeft(t-Date.now())}`:'إشعار مباشر';
}

function renderCountdowns(){
  renderAlert();
  const evs=[];
  state.bookings.forEach(b=>evs.push({title:`⚽ حجز ${b.fieldName}`,by:b.by,at:b.startAt}));
  state.outings.filter(o=>o.startAt).forEach(o=>evs.push({title:`📍 خروجة ${o.ar}`,by:'الشلة',at:o.startAt}));
  const strip=$('#scheduledStrip');
  if(!strip)return;
  strip.innerHTML=evs.slice(0,4).map(e=>`<div class="ev-card"><strong>${esc(e.title)}</strong><div class="loc">${esc(e.by||'')}</div><div class="ev-timer">⏳ باقي: ${fmtLeft(new Date(e.at).getTime()-Date.now())}</div></div>`).join('');
}

function openModal(title,sub,desc,img,symbol,locUrl,extra=''){
  $('#dlg').innerHTML=`<button class="x" type="button">✕</button>${mediaBox(img,symbol,title)}<div class="bd"><div class="loc">${esc(sub)}</div><h3>${esc(title)}</h3><p>${esc(desc)}</p>${extra}<a class="btn pri sm" target="_blank" rel="noopener" href="${esc(locUrl)}">فتح اللوكيشن ↗</a></div>`;
  $('#modal').classList.add('on');
}

function renderOutings(){
  const g=$('#outingsGrid');
  if(!g)return;
  g.innerHTML=state.outings.map(o=>`<article class="card">${mediaBox(o.img,o.symbol,o.ar)}<div class="tx"><div class="loc">${esc(o.area)}</div><h3>${state.lang==='ar'?esc(o.ar):esc(o.en||o.ar)}</h3><p>${esc(o.desc)}</p><div class="card-foot"><button class="btn sm pri" type="button" data-open-outing="${esc(o.id)}">التفاصيل واللوكيشن</button><a class="btn sm" target="_blank" rel="noopener" href="${esc(o.loc)}">Google Maps</a></div></div></article>`).join('');
}

function renderPublicSpots(){
  const form=$('#publicSpotForm'), g=$('#publicSpotsGrid');
  if(!form||!g)return;
  form.style.display=state.publicOpen?'grid':'none';
  if(!state.publicSpots.length){g.innerHTML=`<p class="lead">${state.publicOpen?'لا توجد إضافات عامة بعد.':'الإضافة العامة مقفولة حالياً.'}</p>`;return;}
  g.innerHTML=state.publicSpots.map(p=>`<article class="card">${mediaBox(p.photos&&p.photos[0],'📸',p.title)}<div class="tx"><div class="loc">${esc(p.loc)} • ${esc(p.by)}</div><h3>${esc(p.title)}</h3><p>${esc(p.note)}</p></div></article>`).join('');
}

function renderFields(){
  const sel=$('#bkField'), g=$('#fieldsGrid');
  if(!sel||!g)return;
  sel.innerHTML=state.fields.map(f=>`<option value="${esc(f.id)}">${esc(f.name)}</option>`).join('');
  g.innerHTML=state.fields.map(f=>`<article class="card">${mediaBox(f.img,f.symbol,f.name)}<div class="tx"><div class="loc">${esc(f.area)}</div><h3>${esc(f.name)}</h3><p>${esc(f.desc)}</p><div class="loc">التواصل: ${esc(f.phone||'يُضاف من المطور')}</div><div class="card-foot"><button class="btn sm pri" type="button" data-pick-field="${esc(f.id)}">حجز الآن</button><button class="btn sm" type="button" data-open-field="${esc(f.id)}">الوصف واللوكيشن</button></div></div></article>`).join('');
}

function renderBookings(){
  const box=$('#bookingsList');
  if(!box)return;
  box.innerHTML=state.bookings.map(b=>`<div class="ev-card"><strong>⚽ ${esc(b.fieldName)}</strong><div class="loc">${esc(b.by)}</div><div class="ev-timer">⏳ باقي: ${fmtLeft(new Date(b.startAt).getTime()-Date.now())}</div></div>`).join('');
  renderCountdowns();
}

function renderPlayers(){
  const g=$('#playersGrid');
  if(!g)return;
  const isAr=state.lang==='ar';
  g.innerHTML=state.players.map(p=>`<article class="card">${mediaBox(p.img,p.symbol,p.ar)}<div class="tx"><span class="badge-chip">${p.hasPhoto?'🖼️ صورة مضافة':'◻️ رمز'}</span><div class="loc">${esc(p.posAr)} • ${esc(p.posEn)}</div><h3>${isAr?`${esc(p.ar)} (${esc(p.en)})`:`${esc(p.en)} (${esc(p.ar)})`}</h3><p>${esc(isAr?p.descAr:p.descEn)}</p></div></article>`).join('');
}

function renderSingleTeam(pitchId, rosterId, teamKey, label){
  const fmt=state.lineupFmt;
  const slots=FORMATS[fmt]||FORMATS['5v5'];
  const assigned=(state[teamKey]&&state[teamKey][fmt])||{};
  const editable=canEditLineup();
  const pitch=$(pitchId), roster=$(rosterId);
  if(!pitch||!roster)return;
  pitch.innerHTML=slots.map((s,idx)=>{
    const pl=state.players.find(p=>p.id===assigned[idx]);
    return `<div class="slot" style="left:${s.x}%;top:${s.y}%"><button class="slot-btn" type="button" ${editable?'':'disabled'}>${pl?esc(pl.ar):'اختر لاعب'}</button><span class="slot-pos">${s.r}</span></div>`;
  }).join('');
  roster.innerHTML=`<strong>${label} (${fmt})</strong>`+slots.map((s,idx)=>{
    const cur=assigned[idx]||'';
    return `<div style="display:flex;gap:8px;align-items:center"><span class="pill">${s.r}</span><select class="field" data-team="${teamKey}" data-slot="${idx}" ${editable?'':'disabled'}><option value="">— فارغ —</option>${state.players.map(p=>`<option value="${p.id}" ${cur===p.id?'selected':''}>${esc(p.ar)}</option>`).join('')}</select></div>`;
  }).join('');
}

function renderDualPitches(){
  const lbl=$('#fmtLabel');
  if(lbl)lbl.textContent=state.lineupFmt;
  $$('#fmtTabs .chip').forEach(c=>c.classList.toggle('on',c.dataset.fmt===state.lineupFmt));
  renderSingleTeam('#pitchA','#rosterA','teamA','الفرقة الأولى (A)');
  renderSingleTeam('#pitchB','#rosterB','teamB','الفرقة الثانية (B)');
}

let makkahMapInstance = null, makkahMarkersLayer = null;
function renderMap(){
  const container = document.getElementById('makkahMap');
  if(!container || typeof L === 'undefined') return;
  if(!makkahMapInstance){
    makkahMapInstance = L.map('makkahMap').setView([21.4225,39.8262],12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19}).addTo(makkahMapInstance);
    makkahMarkersLayer = L.layerGroup().addTo(makkahMapInstance);
  }
  makkahMarkersLayer.clearLayers();
  const list = [
    ...(state.outings || []),
    ...(state.fields || []).map(f=>({id:f.id,ar:f.name,area:f.area,desc:f.desc,img:f.img,symbol:f.symbol||'⚽',loc:f.loc}))
  ];
  list.forEach((o,i)=>{
    const c = MAKKAH_COORDS[o.id] || [21.4225 + i*0.003, 39.8262 + i*0.003];
    const m = L.circleMarker(c,{radius:o.id==='faqeeh'?11:8,color:'#ecd391',weight:2,fillColor:o.id==='faqeeh'?'#b3202a':'#c9a24b',fillOpacity:.95}).addTo(makkahMarkersLayer);
    m.bindTooltip(o.ar);
    m.on('click',()=>selectMapPoint(o));
    if(i===0) selectMapPoint(o);
  });
}
function selectMapPoint(o){
  const box=$('#mapDetail');
  if(!o||!box)return;
  box.innerHTML=`${mediaBox(o.img,o.symbol,o.ar)}<h3>${esc(o.ar)}</h3><div class="loc">${esc(o.area)}</div><p>${esc(o.desc)}</p><a class="btn pri sm" target="_blank" rel="noopener" href="${esc(o.loc)}">فتح اللوكيشن ↗</a>`;
}

function renderGames(){
  const box=$('#gamesBox');
  if(!box)return;
  box.innerHTML=GAMES.map((g,gi)=>`<div class="ev-card"><strong>${esc(g.q)}</strong><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${g.opts.map((op,oi)=>`<button class="btn sm" type="button" data-g-q="${gi}" data-g-o="${oi}">${esc(op)}</button>`).join('')}</div></div>`).join('');
}

function renderDevPanel(){
  const names={owner:'المطور',manager:'متحكم تشكيلات',guest:'زائر'};
  const roleBtn=$('#roleBtn');
  if(roleBtn)roleBtn.textContent=`الصلاحية: ${names[state.role]}`;
  const panel=$('#devPanel');
  if(!panel)return;
  if(!isOwner()){
    panel.innerHTML=`<div class="form-box"><strong>وضع المشاهدة</strong><div class="loc">المتحكمون: ${esc(state.managers.join('، ')||'لا يوجد')}</div><button class="btn pri sm" id="loginOwnerBtn" type="button">دخول المطور</button></div>`;
    return;
  }
  panel.innerHTML=`
    <div class="form-box"><strong>إشعار مهم للجميع</strong><input class="field" id="alertInput" placeholder="مثال: تم حجز ملعب فقيه الكعكية"><input class="field" id="alertTime" type="datetime-local"><div style="display:flex;gap:8px"><button class="btn pri sm" id="sendAlertBtn" type="button">رفع الإشعار</button><button class="btn sm danger" id="clearAlertBtn" type="button">إخفاء</button></div></div>
    <div class="form-box"><strong>منح الصلاحية (إضافة متحكم)</strong><input class="field" id="mgrInput" placeholder="اسم المتحكم (مثال: حمزة)"><button class="btn sm" id="addMgrBtn" type="button">إضافة صلاحية التشكيلات</button><div class="loc">كيف يعرف الصلاحية؟ يضغط «الدخول / الصلاحيات» ويكتب اسمه المضاف هنا.</div><button class="btn sm" id="togglePublicBtn" type="button">${state.publicOpen?'إقفال إضافة العامة':'فتح إضافة العامة'}</button></div>
    <div class="form-box"><strong>أرقام الملاعب</strong>${state.fields.map(f=>`<input class="field" data-phone-id="${f.id}" value="${esc(f.phone||'')}" placeholder="${esc(f.name)}">`).join('')}<button class="btn pri sm" id="savePhonesBtn" type="button">حفظ الأرقام</button></div>`;
}

document.addEventListener('click',e=>{
  const t=e.target;
  if(t.closest('.x')||t.id==='modal'){$('#modal').classList.remove('on');return;}
  if(t.id==='toggleAddPlayerBtn'){$('#players-roster').hidden=false;$('#players-roster').scrollIntoView({behavior:'smooth'});return;}
  if(t.id==='closeAddPlayerBtn'){$('#players-roster').hidden=true;return;}
  const out=t.closest('[data-open-outing]');if(out){const o=state.outings.find(x=>x.id===out.dataset.openOuting);if(o)openModal(o.ar,o.area,o.desc,o.img,o.symbol,o.loc);return;}
  const fld=t.closest('[data-open-field]');if(fld){const f=state.fields.find(x=>x.id===fld.dataset.openField);if(f)openModal(f.name,f.area,f.desc,f.img,f.symbol,f.loc,`<p class="loc">التواصل: ${esc(f.phone||'')}</p>`);return;}
  const pk=t.closest('[data-pick-field]');if(pk){$('#bkField').value=pk.dataset.pickField;$('#bookingForm').scrollIntoView({behavior:'smooth'});return;}
  const fmt=t.closest('#fmtTabs .chip');if(fmt){if(!canEditLineup()){toast('الصلاحية للمطور وحمزة فقط');return;}state.lineupFmt=fmt.dataset.fmt;saveLocal();renderDualPitches();pushDoc('mk_meta','lineup',{fmt:state.lineupFmt,teamA:state.teamA,teamB:state.teamB});return;}
  const gq=t.closest('[data-g-q]');if(gq){toast(GAMES[+gq.dataset.gQ].a===+gq.dataset.gO?'إجابة صحيحة! 🔥':'جرب مرة ثانية');return;}
  if(t.id==='loginOwnerBtn'){const pin=prompt('أدخل رمز المطور:');if(pin===state.devPin){state.role='owner';saveLocal();renderDevPanel();renderDualPitches();toast('تم دخول المطور');}else toast('رمز غير صحيح');}
  if(t.id==='sendAlertBtn'){const text=$('#alertInput').value.trim();if(!text)return;const startAt=$('#alertTime').value||new Date(Date.now()+3600000).toISOString().slice(0,16);const timeLabel=new Date(startAt).toLocaleTimeString('ar-SA',{hour:'2-digit',minute:'2-digit'});state.alert={active:true,text,startAt,timeLabel,createdAt:Date.now()};saveLocal();renderAlert();pushDoc('mk_meta','alert',state.alert);toast('تم رفع الإشعار للجميع');}
  if(t.id==='clearAlertBtn'){state.alert={active:false};saveLocal();renderAlert();pushDoc('mk_meta','alert',state.alert);}
  if(t.id==='addMgrBtn'){const nm=$('#mgrInput').value.trim();if(nm&&!state.managers.includes(nm)){state.managers.push(nm);saveLocal();renderDevPanel();pushDoc('mk_meta','settings',{managers:state.managers,publicOpen:state.publicOpen});toast('تمت إضافة الصلاحية');}}
  if(t.id==='togglePublicBtn'){state.publicOpen=!state.publicOpen;saveLocal();renderPublicSpots();renderDevPanel();pushDoc('mk_meta','settings',{managers:state.managers,publicOpen:state.publicOpen});}
  if(t.id==='savePhonesBtn'){$$('[data-phone-id]').forEach(inp=>{const f=state.fields.find(x=>x.id===inp.dataset.phoneId);if(f)f.phone=inp.value.trim();});saveLocal();renderFields();toast('تم حفظ الأرقام');}
});

$('#roleBtn')?.addEventListener('click',()=>{
  const v=prompt('اكتب: owner للمطور، أو اسمك لو أضافك المطور (مثل: حمزة)، أو guest:');
  if(!v)return;
  const clean=v.trim();
  if(clean.toLowerCase()==='owner'){const pin=prompt('أدخل رمز المطور:');if(pin===state.devPin){state.role='owner';saveLocal();toast('أهلاً بالمطور');}else toast('رمز خاطئ');}
  else if(state.managers.includes(clean)||clean.toLowerCase()==='hamza'){state.role='manager';saveLocal();toast(`تم تفعيل صلاحية التشكيلات لـ ${clean}`);}
  else{state.role='guest';saveLocal();toast('وضع الزائر');}
  renderDualPitches();renderDevPanel();
});

$('#addOutingForm')?.addEventListener('submit',e=>{
  e.preventDefault();
  const item={id:'o_'+Date.now(),ar:$('#oNameAr').value.trim(),en:$('#oNameEn').value.trim()||$('#oNameAr').value.trim(),area:$('#oArea').value.trim(),loc:$('#oLoc').value.trim(),desc:$('#oDesc').value.trim(),img:$('#oImgUrl').value.trim()||ASSETS.outings.makkahYard,symbol:'📍',startAt:$('#oStartAt').value||'',x:180+Math.floor(Math.random()*300),y:130+Math.floor(Math.random()*190)};
  state.outings.unshift(item);saveLocal();renderOutings();renderMap();renderCountdowns();pushDoc('mk_outings',item.id,item);e.target.reset();toast('تمت إضافة المكان للجميع');
});

$('#publicSpotForm')?.addEventListener('submit',async e=>{
  e.preventDefault();if(!state.publicOpen)return;
  const files=[...$('#pPhotos').files].slice(0,2);
  const photos=await Promise.all(files.map(f=>new Promise(res=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const cv=document.createElement('canvas');cv.width=600;cv.height=380;cv.getContext('2d').drawImage(im,0,0,600,380);res(cv.toDataURL('image/jpeg',.7));};im.src=r.result;};r.readAsDataURL(f);})));
  const spot={id:'ps_'+Date.now(),by:$('#pBy').value.trim(),title:$('#pTitle').value.trim(),loc:$('#pLoc').value.trim(),note:$('#pNote').value.trim(),photos,createdAt:Date.now()};
  state.publicSpots.unshift(spot);saveLocal();renderPublicSpots();pushDoc('mk_public_spots',spot.id,spot);e.target.reset();toast('تم النشر للعامة');
});

$('#bookingForm')?.addEventListener('submit',e=>{
  e.preventDefault();
  const f=state.fields.find(x=>x.id===$('#bkField').value)||state.fields[0];
  const startAt=$('#bkStart').value;const by=$('#bkBy').value.trim();const contact=$('#bkContact').value.trim();
  const bk={id:'bk_'+Date.now(),fieldId:f.id,fieldName:f.name,startAt,by,contact,createdAt:Date.now()};
  state.bookings.unshift(bk);
  const timeLabel=new Date(startAt).toLocaleTimeString('ar-SA',{hour:'2-digit',minute:'2-digit'});
  state.alert={active:true,text:`تم حجز ${f.name} بواسطة ${by}`,startAt,timeLabel,createdAt:Date.now()};
  saveLocal();renderBookings();renderAlert();pushDoc('mk_bookings',bk.id,bk);pushDoc('mk_meta','alert',state.alert);toast('تم الحجز وإرسال إشعار للجميع');
});

$('#addPlayerForm')?.addEventListener('submit',async e=>{
  e.preventDefault();
  const file=$('#plFile').files[0];let img=$('#plImg').value.trim();let hasPhoto=Boolean(img);
  if(file){img=await new Promise(res=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const cv=document.createElement('canvas');cv.width=360;cv.height=360;cv.getContext('2d').drawImage(im,0,0,360,360);res(cv.toDataURL('image/jpeg',.76));};im.src=r.result;};r.readAsDataURL(file);});hasPhoto=true;}
  const ar=$('#plAr').value.trim();
  const pl={id:'p_'+Date.now(),ar,en:$('#plEn').value.trim()||ar,posAr:$('#plPosAr').value.trim(),posEn:$('#plPosEn').value.trim()||$('#plPosAr').value.trim(),role:$('#plRole').value,descAr:$('#plDescAr').value.trim()||'لاعب ضمن مكة 2/2.',descEn:$('#plDescEn').value.trim()||'Makkah 2/2 player.',img,symbol:'⚽',hasPhoto};
  state.players.push(pl);saveLocal();renderPlayers();renderDualPitches();pushDoc('mk_players',pl.id,pl);e.target.reset();toast('تمت إضافة اللاعب');
});

$('#lineup')?.addEventListener('change',e=>{
  const sel=e.target.closest('[data-team]');if(!sel||!canEditLineup())return;
  const tKey=sel.dataset.team, fmt=state.lineupFmt;
  state[tKey][fmt]=state[tKey][fmt]||{};
  state[tKey][fmt][sel.dataset.slot]=sel.value;
  saveLocal();renderDualPitches();
});
$('#saveLineupBtn')?.addEventListener('click',()=>{if(!canEditLineup()){toast('للمطور وحمزة فقط');return;}saveLocal();pushDoc('mk_meta','lineup',{fmt:state.lineupFmt,teamA:state.teamA,teamB:state.teamB});toast('تم حفظ التشكيلتين للجميع');});

$('#langBtn')?.addEventListener('click',()=>{state.lang=state.lang==='ar'?'en':'ar';document.documentElement.lang=state.lang;document.documentElement.dir=state.lang==='ar'?'rtl':'ltr';$('#langBtn').textContent=state.lang==='ar'?'English':'العربية';renderOutings();renderPlayers();});
$('#goOutings')?.addEventListener('click',()=>{const c=$('#curtain');if(!c)return;c.classList.add('on');setTimeout(()=>{$('#outings')?.scrollIntoView({behavior:'smooth'});setTimeout(()=>c.classList.remove('on'),280)},550);});

(function init(){
  const host=$('#slides');
  if(host){
    DEFAULT_OUTINGS.slice(0,3).forEach((o,i)=>{const d=document.createElement('div');d.className='slide'+(i===0?' on':'');if(o.img)d.style.backgroundImage=`url("${o.img}")`;host.appendChild(d);});
    const slides=$$('.slide',host);let i=0;setInterval(()=>{if(slides.length>1){slides[i].classList.remove('on');i=(i+1)%slides.length;slides[i].classList.add('on');}},6500);
  }
  renderOutings();renderPublicSpots();renderFields();renderBookings();renderPlayers();renderDualPitches();renderMap();renderGames();renderDevPanel();
  setInterval(renderCountdowns,1000);
})();