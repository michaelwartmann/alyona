// The app itself: lesson 1, speaking trainer, chat. Content is in content.js, words in texts.js, AI in ai.js.
(function(){
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const M='../media/';
const FACE={idle:M+'idle.mp4',talk:M+'talk.mp4',listen:M+'listen.mp4',pleased:M+'pleased.mp4'};
const POSTER=M+'poster.jpg';
let lang=store.get('lang',null)||(function(){try{return localStorage.getItem('alyona_lang')==='en'?'en':'de'}catch(e){return 'de'}})();

/* ---------- texts ---------- */
const t=k=>(T[lang]&&T[lang][k])??T.de[k]??k;

/* ---------- transliteration (German-friendly), stress from UPPERCASE vowel ---------- */
const MAP={а:'a',б:'b',в:'w',г:'g',д:'d',е:'e',ё:'jo',ж:'sh',з:'s',и:'i',й:'j',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'ch',ц:'z',ч:'tsch',ш:'sch',щ:'schtsch',ъ:'',ы:'y',ь:'’',э:'e',ю:'ju',я:'ja'};
const VOW='аеёиоуыэюя';const ACC={a:'á',e:'é',i:'í',o:'ó',u:'ú',y:'ý'};
function translit(stressed){
 return stressed.replace(/[А-Яа-яЁё]+/g,word=>{
  const ups=[...word].map((c,i)=>VOW.includes(c.toLowerCase())&&c!==c.toLowerCase()?i:-1).filter(i=>i>=0);
  const sIdx=word.length>1&&ups.length?ups[0]:-1;
  let out='',prev='';
  [...word].forEach((ch,i)=>{const lo=ch.toLowerCase();let x=MAP[lo];
   if(lo==='е'&&(!prev||VOW.includes(prev)||prev==='ь'||prev==='ъ'))x='je';
   if((i===sIdx||lo==='ё')&&word.length>1)x=x.replace(/[aeiouy](?!.*[aeiouy])/,m=>ACC[m]||m);
   out+=x;prev=lo});
  return out;
 }).replace(/(^|[.!?]\s+)([a-zäöüáéíóúý’])/g,(m,a,b)=>a+b.toUpperCase());
}
function trRu(ru,st){const caps=(ru.match(/[А-Яа-яЁё]+/g)||[]).map(w=>w[0]!==w[0].toLowerCase());let i=0;return translit(st).replace(/[A-Za-zÄÖÜäöüÁÉÍÓÚÝáéíóúý’]+/g,w=>{const c=caps[i++];return c?w[0].toUpperCase()+w.slice(1):w})}
const plain=s=>s.toLowerCase().replace(/^./,c=>c.toUpperCase());
/* fading transliteration per word */
function seenWord(w){const k='tr_'+w.toLowerCase();const n=store.get(k,0)+1;store.set(k,n);return n}
function trClass(words){const n=Math.min(...words.map(w=>store.get('tr_'+w.toLowerCase(),0)));return n>=6?'fade2':n>=3?'fade1':''}

/* ---------- audio + face ---------- */
let curAudio=null;const hush=()=>{if(curAudio)curAudio.pause();try{speechSynthesis.cancel()}catch(e){}};
function speak(text,faceEl){
 return AI.voice(text).then(url=>new Promise(res=>{
  hush();
  const end=()=>{if(faceEl&&faceEl.dataset.state==='talk')setFace(faceEl,'idle');res()};
  if(faceEl)setFace(faceEl,'talk');
  if(!url){AI.phoneVoice(text).then(end);return}
  const a=new Audio(url);curAudio=a;a.onended=a.onerror=end;a.play().catch(end);
 })).catch(()=>{});
}
function faceHTML(){return `<div class="face" data-state="idle" style="background:#a9c1dc url(${POSTER}) center/cover">${Object.entries(FACE).map(([k,u])=>`<video data-k="${k}" src="${u}" ${k==='idle'?'class="on" autoplay':''} muted loop playsinline preload="${k==='idle'?'auto':'metadata'}" poster="${POSTER}" aria-hidden="true"></video>`).join('')}</div>`}
function setFace(el,state){
 if(!el)return;el.dataset.state=state;el.classList.remove('g');
 const vs=[...el.querySelectorAll('video')],nv=vs.find(v=>v.dataset.k===state);
 const swap=()=>{if(el.dataset.state!==state)return;vs.forEach(v=>{const on=v===nv;v.classList.toggle('on',on);if(!on&&v.dataset.k!=='idle')v.pause()})};
 if(!nv){swap();return}
 if(!nv.paused&&nv.readyState>=2){swap()}else{nv.addEventListener('playing',swap,{once:true});nv.play().catch(swap)}
 if(state==='pleased')setTimeout(()=>{if(el.dataset.state==='pleased')setFace(el,'idle')},4800);
}
const GEST=['wave','chest','yourturn','ear','count','clap','point','chin','shrug'];
function gesture(face,name){
 if(!face||!GEST.includes(name))return Promise.resolve();
 return new Promise(res=>{
  let v=face.querySelector('video[data-k="g"]');if(!v){v=document.createElement('video');v.dataset.k='g';v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');face.appendChild(v)}
  let done=false;const fin=()=>{if(done)return;done=true;face.classList.remove('g');setFace(face,'idle');res()};
  v.src=M+name+'.mp4';face.classList.add('g');face.dataset.state='g';
  v.onplaying=()=>face.querySelectorAll('video').forEach(x=>x.classList.toggle('on',x===v));
  v.onended=fin;v.onerror=fin;setTimeout(fin,6500);
  v.play().catch(fin);
 });
}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- name → Cyrillic ---------- */
function toCyr(name){
 const n=name.trim().toLowerCase();if(!n)return '';
 if(NAMES[n])return NAMES[n];
 const R=[['tsch','ч'],['sch','ш'],['ch','х'],['ck','к'],['ph','ф'],['qu','кв'],['th','т'],['tz','ц'],['ei','ай'],['ai','ай'],['eu','ой'],['äu','ой'],['ie','и'],['ja','я'],['ju','ю'],['jo','йо'],['je','е'],['ä','э'],['ö','ё'],['ü','ю'],['ß','сс'],['a','а'],['b','б'],['c','к'],['d','д'],['e','е'],['f','ф'],['g','г'],['h','х'],['i','и'],['j','й'],['k','к'],['l','л'],['m','м'],['n','н'],['o','о'],['p','п'],['r','р'],['s','с'],['t','т'],['u','у'],['v','в'],['w','в'],['x','кс'],['y','и'],['z','ц']];
 let s=n,out='';
 if(s.startsWith('sp'))out='шп',s=s.slice(2);else if(s.startsWith('st'))out='шт',s=s.slice(2);
 else if(s[0]==='e')out='э',s=s.slice(1);
 while(s){let hit=false;for(const [a,b] of R){if(s.startsWith(a)){
   let bb=b;if(a==='h'&&out&&VOW.includes(out.slice(-1)))bb='';
   if(a==='e'&&out&&'аоуиы'.includes(out.slice(-1)))bb='э';
   out+=bb;s=s.slice(a.length);hit=true;break}}
  if(!hit){out+=s[0];s=s.slice(1)}}
 return out.charAt(0).toUpperCase()+out.slice(1);
}
const myName=()=>store.get('nameCyr','')||'';

/* =================== LESSON 1 =================== */
let L={step:store.get('l_step',0),quizI:0};
const LSTEPS=['intro','friends','w1','liars','w2','new','w3','facts','name','cafe','done'];
function lesson(){
 const P=$('#p-lesson');const st=LSTEPS[L.step]||'done';store.set('l_step',L.step);
 const prog=`<div class="prog">${LSTEPS.map((s,i)=>`<i class="${i<=L.step?'d':''}"></i>`).join('')}</div>`;
 const nextBtn=(lbl)=>`<div class="row"><button class="btn go" id="lnext">${lbl||t('next')} ›</button></div>`;
 let h='';
 if(st==='intro'){h=`${faceHTML()}<div class="bubble">${esc(t('l0p'))}</div><div class="wrap">${prog}<h2>${esc(t('l0h'))}</h2>${nextBtn(t('start'))}</div>`}
 else if(st==='friends'||st==='liars'||st==='new'){
  const set=st==='friends'?FRIENDS:st==='liars'?LIARS:NEW,cls=st==='friends'?'':st==='liars'?'liar':'new';
  h=`<div class="wrap">${prog}<h2>${esc(t(st==='friends'?'f1h':st==='liars'?'f2h':'f3h'))}</h2><p>${esc(t(st==='friends'?'f1p':st==='liars'?'f2p':'f3p'))}</p>
  <div class="letters">${set.map((l,i)=>`<button class="lt ${cls}" data-i="${i}"><span><span class="c">${l[0]}${l[0].toLowerCase()}</span><br><span class="l">= ${l[1]}</span></span></button>`).join('')}</div>
  ${st==='new'?`<p class="small">${esc(t('f3rest'))}</p>`:''}${nextBtn()}</div>`}
 else if(st==='w1'||st==='w2'||st==='w3'){
  const set=st==='w1'?W1:st==='w2'?W2:W3;const w=set[L.quizI%set.length];
  const opts=shuffle([w[2],...w[3]]);
  h=`<div class="wrap">${prog}<p class="small">${esc(t('quiz'))} (${L.quizI+1}/${set.length})</p><div class="word"><div class="w">${w[0]}</div><div class="tr fade2" id="wtr">${esc(translit(w[1]))}</div>
  <div class="row" style="justify-content:center"><button class="btn" id="whear">${esc(t('hear'))}</button></div></div>
  <div class="opts">${opts.map(o=>`<button data-ok="${o===w[2]?1:0}">${esc(o[lang]||o.de)}</button>`).join('')}</div><div class="st" id="wst"></div></div>`}
 else if(st==='facts'){
  h=`${faceHTML()}<div class="wrap">${prog}<h2>${esc(t('factsH'))}</h2>
  <div class="fact"><b>${esc(t('fa'))}</b>${esc(t('fat'))} <button class="btn" style="min-height:36px;padding:0 10px" data-say="Кот.">🔊</button></div>
  <div class="fact"><b>${esc(t('fb'))}</b>${esc(t('fbt'))} <button class="btn" style="min-height:36px;padding:0 10px" data-say="Я студент.">🔊</button></div>
  <div class="fact"><b>${esc(t('fc'))}</b>${esc(t('fct'))} <button class="btn" style="min-height:36px;padding:0 10px" data-say="Молоко.">🔊</button></div>${nextBtn()}</div>`}
 else if(st==='name'){
  const latin=store.get('nameLat','');
  h=`${faceHTML()}<div class="wrap">${prog}<h2>${esc(t('nameH'))}</h2><p>${esc(t('nameP'))}</p>
  <div class="nm"><label class="small" for="nmi">${esc(t('nameL'))}</label><input id="nmi" value="${esc(latin)}" autocomplete="given-name" maxlength="24"></div>
  <div class="row"><button class="btn go" id="nmgo">${esc(t('nameGo'))}</button></div><div class="big ru" id="nmout"></div><p class="small" id="nmnote"></p><div id="nmnext"></div></div>`}
 else if(st==='cafe'){
  h=`${faceHTML()}<div class="wrap">${prog}<h2>${esc(t('cafeH'))}</h2><p>${esc(t('cafeP'))}</p>
  <div class="menu"><h3>МЕНЮ</h3>${MENU.map((m,i)=>`<button data-i="${i}"><span>${m[0]}</span><small>${m[2]}</small></button>`).join('')}</div><p id="cafeok" class="de"></p><div id="cafenext"></div></div>`}
 else{
  h=`${faceHTML()}<div class="wrap done"><div class="big ru">${esc(t('doneH'))}</div><p>${esc(t('doneP'))}</p><div class="row" style="justify-content:center"><button class="btn go" id="gospeak">${esc(t('goSpeak'))} ›</button></div></div>`}
 P.innerHTML=h;
 const face=P.querySelector('.face');
 const nb=P.querySelector('#lnext');if(nb)nb.onclick=()=>{L.step++;L.quizI=0;lesson();window.scrollTo(0,0)};
 if(st==='intro')setTimeout(()=>gesture(face,'wave').then(()=>speak(t('l0say'),face)),400);
 P.querySelectorAll('.lt').forEach(b=>b.onclick=()=>{const set=st==='friends'?FRIENDS:st==='liars'?LIARS:NEW;b.classList.add('heard');speak(set[+b.dataset.i][2])});
 if(st==='facts')setTimeout(()=>gesture(face,'count'),400);
 P.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>speak(b.dataset.say));
 if(st.startsWith('w')&&st.length===2){
  const set=st==='w1'?W1:st==='w2'?W2:W3;const w=set[L.quizI%set.length];
  P.querySelector('#whear').onclick=()=>speak(plain(w[0])+'.');
  let tried=false;
  P.querySelectorAll('.opts button').forEach(b=>b.onclick=()=>{
   if(b.dataset.ok==='1'){b.classList.add('right');P.querySelector('#wtr').classList.add('show');P.querySelector('#wst').textContent=t('right');seenWord(w[0]);speak(plain(w[0])+'.').then(()=>{setTimeout(()=>{L.quizI++;if(L.quizI>=set.length){L.step++;L.quizI=0}lesson()},500)})}
   else{b.classList.add('wrong');tried=true;P.querySelector('#wst').textContent=t('wrong');P.querySelector('#wtr').classList.add('show');speak(plain(w[0])+'.')}
  });
 }
 if(st==='name'){
  const go=()=>{const lat=P.querySelector('#nmi').value.trim();if(!lat)return;const cyr=toCyr(lat);store.set('nameLat',lat);store.set('nameCyr',cyr);
   const out=P.querySelector('#nmout');out.innerHTML='';[...cyr].forEach((c,i)=>setTimeout(()=>{out.insertAdjacentHTML('beforeend',`<span>${esc(c)}</span>`)},i*260));
   P.querySelector('#nmnote').textContent=t('nameNote');
   setTimeout(()=>{speak('Тебя зовут '+cyr+'. Очень приятно!',face).then(()=>gesture(face,'clap'))},cyr.length*260+200);
   P.querySelector('#nmnext').innerHTML=`<div class="row"><button class="btn go" id="lnext2">${esc(t('next'))} ›</button></div>`;
   P.querySelector('#lnext2').onclick=()=>{L.step++;lesson();window.scrollTo(0,0)}};
  P.querySelector('#nmgo').onclick=go;P.querySelector('#nmi').onkeydown=e=>{if(e.key==='Enter')go()};
 }
 if(st==='cafe'){
  setTimeout(()=>speak('Что ты хочешь?',face).then(()=>gesture(face,'yourturn')),400);
  P.querySelectorAll('.menu button').forEach(b=>b.onclick=()=>{P.querySelectorAll('.menu button').forEach(x=>x.classList.remove('pick'));b.classList.add('pick');const m=MENU[+b.dataset.i];
   speak(plain(m[0])+'? Хорошо!',face).then(()=>setFace(face,'pleased'));P.querySelector('#cafeok').textContent=t('cafeOk');
   P.querySelector('#cafenext').innerHTML=`<div class="row"><button class="btn go" id="lnext3">${esc(t('next'))} ›</button></div>`;P.querySelector('#lnext3').onclick=()=>{L.step++;lesson();window.scrollTo(0,0)}});
 }
 if(st==='done'){setTimeout(()=>{speak('Молодец! Урок один готов.',face).then(()=>gesture(face,'clap'))},400);P.querySelector('#gospeak').onclick=()=>tab('speak')}
}

/* =================== SPEAKING =================== */
function playClip(face,url,fallback){
 hush();
 let v=face.querySelector('video[data-k="ls"]');if(!v){v=document.createElement('video');v.dataset.k='ls';v.playsInline=true;v.setAttribute('playsinline','');face.appendChild(v)}
 v.src=M+url+'.mp4';v.muted=false;face.dataset.state='ls';
 v.onplaying=()=>face.querySelectorAll('video').forEach(x=>x.classList.toggle('on',x===v));
 return new Promise(res=>{v.onended=()=>{setFace(face,'idle');res()};v.play().catch(()=>{setFace(face,'idle');fallback().then(res)})});
}
let S={i:store.get('s_i',0)};
const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z\s-]/g,' ').split(/\s+/).filter(Boolean);
function fillN(s){const n=myName()||'Алекс';return s.replace('{n}',n)}
function lev(a,b){const m=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=m[0];m[0]=i;for(let j=1;j<=b.length;j++){const q=m[j];m[j]=Math.min(m[j]+1,m[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=q}}return m[b.length]}
function compare(target,heard){
 const tw=norm(target),hw=norm(heard);const nameW=norm(myName()||'Алекс');
 const res=tw.map(w=>{if(nameW.includes(w))return{w,ok:true};const best=Math.min(...hw.map(h=>lev(w,h)),99);return{w,ok:best<=Math.max(1,Math.floor(w.length/4))}});
 return res;
}
function speakPane(){
 const P=$('#p-speak');store.set('s_i',S.i);
 if(S.i>=SENT.length){P.innerHTML=`${faceHTML()}<div class="wrap done"><div class="big ru">Молодец!</div><h2>${esc(t('sDoneH'))}</h2><p>${esc(t('sDoneP'))}</p><div class="row" style="justify-content:center"><button class="btn" id="srestart">${esc(t('again'))}</button><button class="btn go" id="gochat">${esc(t('goChat'))} ›</button></div></div>`;
  const f=P.querySelector('.face');setTimeout(()=>speak('Молодец! Ты говоришь по-русски.',f).then(()=>gesture(f,'clap')),300);
  P.querySelector('#gochat').onclick=()=>tab('chat');P.querySelector('#srestart').onclick=()=>{S.i=0;speakPane()};return}
 const s=SENT[S.i];const ru=fillN(s[0]),st=fixStress(ru,s[1]);const words=norm(ru);
 const trc=trClass(words);
 P.innerHTML=`${faceHTML()}<div class="wrap"><div class="steps">${SENT.map((x,i)=>`<i class="${i<S.i?'d':i===S.i?'c':''}"></i>`).join('')}</div>
 ${S.i===0?`<p class="small" style="text-align:center">${esc(t('sP'))}</p>`:''}
 <div class="card"><div class="say ru">${esc(ru)}</div><div class="tr ${trc}" id="str">${esc(translit(st))}</div><div class="de">${esc((s[2][lang]||s[2].de).replace('{n}',store.get('nameLat','')||'Alex'))}</div>
 <div class="row" style="justify-content:center"><button class="btn" id="shear">${esc(t('hear'))}</button></div>
 <button class="mic" id="smic" aria-label="${esc(t('sTap'))}">🎙</button><div class="small">${esc(t('sTap'))}</div>
 <div class="heard" id="sheard" aria-live="polite"></div><div class="st" id="sst"></div>
 <div class="row" style="justify-content:center"><button class="btn" id="sskip">${esc(t('next'))} ›</button></div></div></div>`;
 const face=P.querySelector('.face');
 P.querySelector('#str').onclick=e=>e.currentTarget.classList.toggle('show');
 const lip=s[3];const sayIt=()=>lip?playClip(face,lip,()=>speak(ru,face)):speak(ru,face);
 P.querySelector('#shear').onclick=sayIt;
 setTimeout(()=>{(S.i===1?gesture(face,'chest').then(sayIt):sayIt()).then(()=>{if(S.i===0||S.i===4)gesture(face,'yourturn')})},350);
 P.querySelector('#sskip').onclick=()=>{words.forEach(seenWord);S.i++;speakPane()};
 const mic=P.querySelector('#smic'),sst=P.querySelector('#sst'),sh=P.querySelector('#sheard');
 const judge=heard=>{
  heard=(heard||'').trim();if(!heard){sst.textContent=t('sNone');gesture(face,'shrug');return}
  const res=compare(ru,heard);const bad=res.filter(x=>!x.ok);
  sh.innerHTML=`<span class="small">${esc(t('sSaid'))}</span><br><span class="ru">${esc(heard)}</span>`;
  if(!bad.length){const at=S.i;sst.textContent=t('sPerfect');words.forEach(seenWord);const p=PRAISE[Math.random()*PRAISE.length|0];
   speak(p,face).then(()=>(S.i%2?gesture(face,'clap'):(setFace(face,'pleased'),new Promise(r=>setTimeout(r,1600))))).then(()=>{if(S.i!==at||cur!=='speak')return;S.i++;speakPane()})}
  else{const w=bad[0].w;sst.innerHTML=`${esc(t('sOne'))} <b class="ru">${esc(w)}</b>`;
   sh.innerHTML+=`<div style="margin-top:6px">${res.map(x=>`<span class="ru ${x.ok?'ok':'bad'}">${esc(x.w)}</span>`).join(' ')}</div>`;
   gesture(face,'point').then(()=>speak(w.charAt(0).toUpperCase()+w.slice(1)+'.',face))}
 };
 let ear=null;
 mic.onclick=async()=>{
  if(ear){ear.stop();return}
  hush();
  try{ear=await AI.listen()}catch(e){sst.textContent=t('sNoMic');return}
  mic.classList.add('rec');sst.textContent=t('sListen');gesture(face,'ear').then(()=>{if(ear)setFace(face,'listen')});
  ear.ended.then(()=>{ear=null;mic.classList.remove('rec');sst.textContent=t('sThink');gesture(face,'chin')});
  ear.text.then(judge).catch(e=>{sst.textContent=t(e.code||'cErr')});
 };
}

/* =================== CHAT =================== */
let C={hist:store.get('chat',[]),busy:false};
const now=()=>new Date().toLocaleTimeString(lang==='de'?'de-DE':'en-GB',{hour:'2-digit',minute:'2-digit'});
function chatPane(){
 const P=$('#p-chat');
 if(!C.hist.length)C.hist=[{who:'a',ru:'Привет! 🙂 Как тебя зовут?',st:'привЕт! 🙂 как тебЯ зовУт?',de:'Hallo! 🙂 Wie heißt du?',en:'Hi! 🙂 What’s your name?',time:now()}];
 P.innerHTML=`<div class="tg"><div class="tghead"><img src="${POSTER}" alt=""><div><b>Алёна</b><small>${esc(t('cSub'))}</small></div></div>
 <div class="msgs" id="msgs" aria-live="polite"><div class="hint">${esc(t('cStart'))}</div><div class="hint">${esc(t('cTap'))}</div></div>
 <div class="sugg" id="sugg" hidden></div>
 <form class="compose" id="cform"><input id="cin" placeholder="${esc(t('cIn'))}" autocomplete="off" enterkeyhint="send"><button aria-label="${esc(t('cSend'))}">➤</button></form></div>`;
 C.hist.forEach(addMsg);
 if(AI.mode()==='free'){const d=document.createElement('div');d.className='nokey';d.innerHTML=`${esc(t('noKey'))}<div class="row"><button class="btn go">${esc(t('noKeyB'))}</button></div>`;d.querySelector('button').onclick=settings;$('#msgs').appendChild(d)}
 P.querySelector('#cform').onsubmit=e=>{e.preventDefault();const v=P.querySelector('#cin').value.trim();if(!v||C.busy)return;if(AI.mode()==='free'){settings();return}P.querySelector('#cin').value='';
  if(/[а-яё]/i.test(v)&&!/[a-zäöüß]/i.test(v)){sendRu({ru:v,st:fixStress(v),de:'',en:''})}else suggest(v)};
}
function addMsg(m){
 const box=$('#msgs');if(!box)return;const d=document.createElement('div');d.className='m '+m.who;
 const tr=m.st?trRu(m.ru,fixStress(m.ru,m.st)):'';const tl=m.who==='a'?(m[lang]||m.de):(m[lang]||m.de);
 d.innerHTML=`<span class="ru">${esc(m.ru)}</span> <button class="play" aria-label="🔊">🔊</button><span class="t">${esc(m.time||'')}${m.who==='u'?' ✓✓':''}</span>
 <div class="x">${tr?`<div class="trl">${esc(tr)}</div>`:''}${tl?`<div>${esc(tl)}</div>`:''}</div>`;
 d.onclick=e=>{if(e.target.closest('.play')){speak(m.ru.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu,'').trim());return}d.classList.toggle('open')};
 box.appendChild(d);box.scrollTop=box.scrollHeight;
}
async function suggest(text){
 const box=$('#sugg');C.busy=true;box.hidden=false;box.innerHTML=`<div class="small">…</div>`;
 try{const d=await AI.chat({mode:'suggest',text,history:C.hist.slice(-4).map(h=>({who:h.who,ru:h.ru}))});
  const st=fixStress(d.ru,d.stress);
  box.innerHTML=`<div class="small">${esc(t('cHow'))}</div><div class="say ru">${esc(d.ru)}</div><div class="tr">${esc(trRu(d.ru,st))}</div>${d.note?`<div class="note">💡 ${esc(d.note)}</div>`:''}
  <div class="row"><button class="btn" id="shear2">🔊</button><button class="btn" id="sedit">${esc(t('cEdit'))}</button><button class="btn go" id="ssend">${esc(t('cSend'))} ➤</button></div>`;
  speak(d.ru);
  box.querySelector('#shear2').onclick=()=>speak(d.ru);
  box.querySelector('#sedit').onclick=()=>{box.hidden=true;C.busy=false;const i=$('#cin');i.value=text;i.focus()};
  box.querySelector('#ssend').onclick=()=>{box.hidden=true;sendRu({ru:d.ru,st,de:text,en:text})};
 }catch(e){box.innerHTML=`<div class="small">${esc(t(e.code||'cErr'))}</div>`;C.busy=false}
}
async function sendRu(m){
 m.who='u';m.time=now();C.hist.push(m);addMsg(m);store.set('chat',C.hist.slice(-40));C.busy=true;
 const box=$('#msgs');const ty=document.createElement('div');ty.className='typing';ty.textContent=t('cTyping');box.appendChild(ty);box.scrollTop=box.scrollHeight;
 try{const d=await AI.chat({mode:'reply',name:myName()||store.get('nameLat',''),history:C.hist.slice(-12).map(h=>({who:h.who,ru:h.ru}))});
  ty.remove();const a={who:'a',ru:d.ru,st:fixStress(d.ru,d.stress),de:d.de,en:d.en||d.de,time:now()};C.hist.push(a);addMsg(a);store.set('chat',C.hist.slice(-40));
  speak(d.ru.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu,'').trim());
 }catch(e){ty.textContent=t(e.code||'cErr')}
 C.busy=false;
}

/* =================== shell =================== */
let cur=store.get('tab','lesson');
function tab(p){cur=p;store.set('tab',p);hush();
 document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.p===p)));
 document.querySelectorAll('.pane').forEach(x=>x.classList.toggle('on',x.id==='p-'+p));
 if(p==='lesson')lesson();else if(p==='speak')speakPane();else chatPane();window.scrollTo(0,0)}
function setLang(l){lang=l;store.set('lang',l);try{localStorage.setItem('alyona_lang',l)}catch(e){}document.documentElement.lang=l;
 document.querySelectorAll('.lang button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.l===l)));
 $('#t-lesson').textContent=t('tabL');$('#t-speak').textContent=t('tabS');$('#t-chat').textContent=t('tabC');tab(cur)}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>tab(b.dataset.p));
document.querySelectorAll('.lang button').forEach(b=>b.onclick=()=>setLang(b.dataset.l));
const q=new URLSearchParams(location.search);if(q.get('reset')){try{Object.keys(localStorage).filter(k=>k.startsWith('aly_')).forEach(k=>localStorage.removeItem(k))}catch(e){}L.step=0;S.i=0;C.hist=[];cur='lesson'}
/* ---------- settings: your own key ---------- */
function settings(){
 const B=$('#set');const has=!!store.get('key','');B.hidden=false;
 B.innerHTML=`<div role="dialog" aria-modal="true" aria-labelledby="seth"><h2 id="seth">${esc(t('keyH'))}</h2><p>${esc(t('keyP'))}</p><ol>${t('keyS').map(x=>`<li>${esc(x)}</li>`).join('')}</ol>
 <label class="small" for="keyi">${esc(t('keyL'))}</label><input id="keyi" type="password" autocomplete="off" spellcheck="false" placeholder="${has?'••••••••':'sk-or-…'}"><div class="st" id="keyst" aria-live="polite"></div>
 <div class="row"><button class="btn go" id="keysave">${esc(t('keySave'))}</button>${has?`<button class="btn" id="keydel">${esc(t('keyDel'))}</button>`:''}<button class="btn" id="keyx">${esc(t('keyClose'))}</button></div></div>`;
 const close=()=>{B.hidden=true;$('#gear').focus()};
 B.onclick=e=>{if(e.target===B)close()};B.onkeydown=e=>{if(e.key==='Escape')close()};
 $('#keyx').onclick=close;$('#keyi').focus();
 $('#keysave').onclick=()=>{const v=$('#keyi').value.trim();if(!/^sk-or-/.test(v)){$('#keyst').textContent=t('keyBad');return}store.set('key',v);$('#keyst').textContent=t('keyOk');setTimeout(()=>{close();tab(cur)},700)};
 if(has)$('#keydel').onclick=()=>{store.set('key','');close();tab(cur)};
}
$('#gear').onclick=settings;
setLang(lang);
})();
