// Everything that talks to a machine: voice, hearing, chat, and the stress check.
// Three ways of working, chosen automatically:
//   own  = the learner typed in an OpenRouter key: chat, voice and hearing go straight from the phone to OpenRouter
//   host = the page runs on Michael's own site: his server answers
//   free = any copy without a key: the phone's built-in Russian voice and speech recognition, no chat
const store={get(k,d){try{const v=localStorage.getItem('aly_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('aly_'+k,JSON.stringify(v))}catch(e){}}};

// Progress carried over from the old address (only if there is none here yet)
(function(){const m=location.hash.match(/^#p=(.+)$/);if(!m)return;
 try{if(localStorage.getItem('aly_l_step')==null){const o=JSON.parse(decodeURIComponent(m[1]));for(const k in o)if(/^aly/.test(k)&&k!=='aly_key')localStorage.setItem(k,String(o[k]))}}catch(e){}
 history.replaceState(null,'',location.pathname+location.search)})();

/* ---------- stress: never trust the AI, look it up ---------- */
const STRESS=(()=>{const m=new Map();for(const k in window.STRESS_DATA||{}){const pos=k.split(',').map(Number);for(const w of STRESS_DATA[k].split(' '))m.set(w,pos)}return m})();
const RU_VOWELS='аеёиоуыэюя';
// Returns the text in lowercase with the stressed vowel of each word in CAPITALS.
// guess = the AI's own marking. It only decides between two readings the dictionary allows (зАмок / замОк).
// A word the dictionary doesn't know gets no mark at all: no hint is better than a wrong one.
function fixStress(ru,guess){
 const g=String(guess||'').match(/[А-Яа-яЁё]+/g)||[];let i=0;
 return String(ru).replace(/[А-Яа-яЁё]+/g,word=>{
  const lo=word.toLowerCase(),mark=g[i++]||'';
  if([...lo].filter(c=>RU_VOWELS.includes(c)).length<2)return lo;
  let p=lo.indexOf('ё');
  if(p<0){const ok=STRESS.get(lo);if(!ok)return lo;p=ok[0];
   if(ok.length>1&&mark.toLowerCase()===lo){const caps=[...mark].map((c,j)=>RU_VOWELS.includes(c.toLowerCase())&&c!==c.toLowerCase()?j:-1).filter(j=>j>=0);if(caps.length===1&&ok.includes(caps[0]))p=caps[0]}}
  return lo.slice(0,p)+lo[p].toUpperCase()+lo.slice(p+1)});
}

const AI=(()=>{
 const OR='https://openrouter.ai/api/v1/';
 const fail=code=>Object.assign(new Error(code),{code});
 const mode=()=>store.get('key','')?'own':CONFIG.host&&CONFIG.host.pages.includes(location.hostname)?'host':'free';
 let sess=store.get('sess','');if(!sess){sess=crypto.randomUUID?crypto.randomUUID():String(Date.now());store.set('sess',sess)}
 async function router(path,body){
  const r=await fetch(OR+path,{method:'POST',headers:{Authorization:'Bearer '+store.get('key',''),'Content-Type':'application/json','X-Title':'Alyona'},body:JSON.stringify(body)});
  if(r.status===401||r.status===402||r.status===403)throw fail('badKey');
  if(!r.ok)throw fail('cErr');return r;
 }
 async function host(body){
  const r=await fetch(CONFIG.host.api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({session:sess,...body})});
  if(r.status===429)throw fail('busy');const d=await r.json();if(!r.ok||d.error)throw fail('cErr');return d;
 }

 /* voice: returns a sound address, or null when the phone should speak itself */
 const cache=new Map();
 function voice(text){
  if(mode()==='free')return Promise.resolve(null);
  const id=mode()+text;if(cache.has(id))return cache.get(id);
  const p=(async()=>{
   if(mode()==='own')return URL.createObjectURL(await (await router('audio/speech',{model:CONFIG.voiceModel,voice:CONFIG.voice,input:text,response_format:'mp3'})).blob());
   const r=await fetch(CONFIG.host.voice,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,model_id:'eleven_multilingual_v2'})});if(!r.ok)throw 0;
   const b=atob((await r.json()).audio_base64);return URL.createObjectURL(new Blob([Uint8Array.from(b,c=>c.charCodeAt(0))],{type:'audio/mpeg'}));
  })().catch(()=>{cache.delete(id);return null});
  cache.set(id,p);return p;
 }
 let ruVoice=null;const pick=()=>{const v=speechSynthesis.getVoices().filter(x=>/^ru/i.test(x.lang));ruVoice=v.find(x=>/milena|katya|google/i.test(x.name))||v[0]||null};
 if(window.speechSynthesis){pick();speechSynthesis.onvoiceschanged=pick}
 function phoneVoice(text){return new Promise(res=>{
  if(!window.speechSynthesis)return res();
  const u=new SpeechSynthesisUtterance(text);u.lang='ru-RU';if(ruVoice)u.voice=ruVoice;u.rate=.85;
  let done=false;const end=()=>{if(!done){done=true;res()}};u.onend=u.onerror=end;setTimeout(end,1500+text.length*160);
  speechSynthesis.speak(u)})}

 /* hearing: gives back {stop, ended, text} */
 async function listen(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(mode()==='free'){
   if(!SR)throw fail('sNoMic');
   const r=new SR();r.lang='ru-RU';r.interimResults=false;r.maxAlternatives=1;
   let heard='',bad=null,fin;const ended=new Promise(res=>fin=res);
   r.onresult=e=>{heard=[...e.results].map(x=>x[0].transcript).join(' ')};
   r.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed')bad=fail('sNoMic');else if(e.error==='network')bad=fail('cErr')};
   r.onend=()=>fin();r.start();
   return {stop:()=>r.stop(),ended,text:ended.then(()=>{if(bad)throw bad;return heard})};
  }
  if(!navigator.mediaDevices||!window.MediaRecorder)throw fail('sNoMic');
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  const type=['audio/webm','audio/mp4','audio/ogg'].find(x=>MediaRecorder.isTypeSupported(x))||'';
  const rec=new MediaRecorder(stream,type?{mimeType:type}:undefined),chunks=[];let fin;const ended=new Promise(res=>fin=res);
  rec.ondataavailable=e=>chunks.push(e.data);rec.onstop=()=>{stream.getTracks().forEach(x=>x.stop());fin()};rec.start();
  const limit=setTimeout(()=>{if(rec.state==='recording')rec.stop()},20000);
  const text=ended.then(async()=>{clearTimeout(limit);
   const blob=new Blob(chunks,{type:rec.mimeType||type||'audio/webm'});
   const audio=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]);f.readAsDataURL(blob)});
   if(mode()==='host')return (await host({mode:'stt',audio,mime:blob.type})).text;
   const base=blob.type.split(';')[0];
   const d=await (await router('audio/transcriptions',{model:CONFIG.earModel,language:'ru',input_audio:{data:audio,format:{'audio/webm':'webm','audio/ogg':'ogg','audio/mp4':'m4a'}[base]||'webm'}})).json();
   return d.text});
  return {stop:()=>{if(rec.state==='recording')rec.stop()},ended,text};
 }

 /* chat: {mode:'suggest'|'reply', text, name, history} -> {ru, stress, de, en, note} */
 async function chat(b){
  if(mode()==='host')return host(b);
  if(mode()==='free')throw fail('noKey');
  const msgs=[{role:'system',content:PROMPTS[b.mode]}];
  if(b.mode==='reply'){if(b.name)msgs.push({role:'system',content:'His name: '+b.name});for(const h of b.history)msgs.push({role:h.who==='a'?'assistant':'user',content:h.ru})}
  else msgs.push({role:'user',content:(b.history.length?'Chat so far:\n'+b.history.map(h=>(h.who==='a'?'Alyona: ':'Him: ')+h.ru).join('\n')+'\n\n':'')+'He wants to say: '+b.text});
  // An answer cut off in the middle would teach half a word, so only complete ones count; one retry.
  for(let i=0;i<2;i++){
   const d=await (await router('chat/completions',{model:CONFIG.chatModel,max_tokens:3000,reasoning:{effort:'low'},response_format:{type:'json_object'},messages:msgs})).json();
   const c=d.choices?.[0],raw=c?.message?.content||'';
   try{const o=JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1));if(o.ru&&o.stress&&(b.mode==='suggest'||o.de)&&c.finish_reason!=='length')return o}catch(e){}
  }
  throw fail('cErr');
 }
 return {mode,voice,phoneVoice,listen,chat};
})();
