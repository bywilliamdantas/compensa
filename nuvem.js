// Ponte com o Firebase: login Google, Firestore com cópia offline e IA (Firebase AI Logic).
import{initializeApp}from'https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js';
import{initializeAppCheck,ReCaptchaEnterpriseProvider}from'https://www.gstatic.com/firebasejs/13.5.0/firebase-app-check.js';
import{getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged,connectAuthEmulator}from'https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js';
import{initializeFirestore,persistentLocalCache,persistentMultipleTabManager,doc,collection,setDoc,deleteDoc,getDoc,onSnapshot,terminate,clearIndexedDbPersistence,connectFirestoreEmulator}from'https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js';
import{getAI,getGenerativeModel,GoogleAIBackend}from'https://www.gstatic.com/firebasejs/13.5.0/firebase-ai.js';

const app=initializeApp(window.FIREBASE);
if(window.RECAPTCHA)initializeAppCheck(app,{provider:new ReCaptchaEnterpriseProvider(window.RECAPTCHA),isTokenAutoRefreshEnabled:true});
const auth=getAuth(app);auth.languageCode='pt-BR';
const fs=initializeFirestore(app,{ignoreUndefinedProperties:true,localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})});
if(window.EMULADOR&&location.hostname==='127.0.0.1'){connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectFirestoreEmulator(fs,'127.0.0.1',8080)}

// Sem internet o Firestore guarda a gravação e envia depois, mas a promessa só termina com a resposta do servidor.
// Por isso a tela espera pouco; uma recusa que chegue mais tarde avisa por db.tarde.
const grava=p=>{let fim=false;p.catch(x=>{if(fim)db.tarde?.(x)});return Promise.race([p,new Promise(r=>setTimeout(()=>{fim=true;r()},navigator.onLine?3000:50))])};
export const db={tarde:null,
  doc:c=>{const r=doc(fs,c);return{get:()=>getDoc(r),set:d=>grava(setDoc(r,d)),delete:()=>grava(deleteDoc(r))}},
  collection:c=>({onSnapshot:(f,x)=>onSnapshot(collection(fs,c),{includeMetadataChanges:true},f,x)})};

export const conta={
  ouvir:f=>onAuthStateChanged(auth,f),
  entrar:()=>{const g=new GoogleAuthProvider;g.setCustomParameters({prompt:'select_account'});return signInWithPopup(auth,g)},
  // ao sair, apaga a cópia offline dos dados deste aparelho
  sair:async()=>{await signOut(auth);try{await terminate(fs);await clearIndexedDbPersistence(fs)}catch{}location.reload()}};

const ai=getAI(app,{backend:new GoogleAIBackend});
const b64=b=>new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(b)});
const codigo=x=>{const t=`${x?.code||''} ${x?.message||''}`,s=x?.customErrorData?.status;
  if(x?.name==='AbortError'||/abort/i.test(t))return'cancelada';if(/app.?check/i.test(t))return'appcheck';if(s===429||/quota|RESOURCE_EXHAUSTED/i.test(t))return'limite';
  if(/api-not-enabled|SERVICE_DISABLED/i.test(t))return'desligada';if(s===401||s===403)return'appcheck';if(s===404||/not found|no longer/i.test(t))return'modelo';if(s>=500)return'ocupada';return navigator.onLine?'falha':'offline'};
let bom=0;
async function gera(req,par,signal){let ult;const M=window.MODELOS;
  for(let n=0;n<M.length;n++){const i=(bom+n)%M.length;
    try{const r=await getGenerativeModel(ai,{model:M[i],...par}).generateContent(req,{signal,timeout:120000});bom=i;return r.response}
    catch(x){if(signal?.aborted)throw{code:'cancelada'};console.error(M[i],x);ult={code:codigo(x)};if(!['limite','modelo','ocupada'].includes(ult.code))break}}
  throw ult}
export const ia={
  async json(texto,{images=[],signal}={}){const p=[{text:texto}];for(const b of images)p.push({inlineData:{mimeType:b.type||'image/jpeg',data:await b64(b)}});
    const r=await gera({contents:[{role:'user',parts:p}]},{generationConfig:{responseMimeType:'application/json'}},signal);let t;try{t=r.text()}catch{throw{code:'recusou'}}
    try{return JSON.parse(t)}catch{const a=t.indexOf('{'),z=t.lastIndexOf('}');try{return JSON.parse(t.slice(a,z+1))}catch{throw{code:'formato'}}}},
  // conversa: regras fixas em "sistema", turnos {role,content} e funções da página que a IA pode chamar
  async conversa(sistema,turnos,{tools=[],signal}={}){const contents=turnos.map(m=>({role:m.role==='user'?'user':'model',parts:[{text:m.content}]}));while(contents[0]?.role==='model')contents.shift();
    const par={systemInstruction:{role:'system',parts:[{text:sistema}]}};if(tools.length)par.tools=[{functionDeclarations:tools.map(({name,description,parameters})=>({name,description,parameters}))}];
    for(let v=0;v<4;v++){const r=await gera({contents},par,signal),f=r.functionCalls?.()||[];
      if(!f.length){let t='';try{t=r.text()}catch{}if(!t)throw{code:'recusou'};return t}
      contents.push(r.candidates[0].content);const parts=[];for(const c of f){let o;try{o={resultado:await tools.find(t=>t.name===c.name).execute(c.args||{})}}catch(x){o={erro:String(x?.message||x)}}parts.push({functionResponse:{name:c.name,response:o,...(c.id?{id:c.id}:{})}})}contents.push({role:'user',parts})}
    throw{code:'falha'}}};
