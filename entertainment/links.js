import {initializeApp,getApps,getApp} from "https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/11.1.0/firebase-auth.js";
import {getFirestore,doc,getDoc,setDoc} from "https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js";
const app=getApps().length?getApp():initializeApp({apiKey:"AIzaSyBqCgsnAfsz0WqRkk8Bx6X7f2OJjkPdc3U",authDomain:"family-429c7.firebaseapp.com",projectId:"family-429c7",appId:"1:982876086618:web:af742e97fd22b4f1f2d363"});
const db=getFirestore(app), nav=document.querySelector('nav'), BOSS='madina.manjeel@gmail.com';
const base=[...nav.querySelectorAll('a')].map(a=>({t:a.textContent.trim(),u:a.getAttribute('href'),i:a.querySelector('i')?.className}));
let shared=base, own=[], me='';
const safe=u=>/^(https?:\/\/|[\w-]+\/)/.test(u);
function draw(){
  nav.replaceChildren(...[...shared,...own].filter(x=>safe(x.u)).map(x=>{
    const a=document.createElement('a'),i=document.createElement('i');a.href=x.u;i.className=x.i||'fas fa-play';a.append(i,x.t);return a}));
}
const text=list=>list.map(x=>x.t+' | '+x.u).join('\n');
const parse=(v,old)=>v.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{
  const k=l.lastIndexOf('|'),t=l.slice(0,k).trim(),u=l.slice(k+1).trim();
  if(k<1||!t||!safe(u))throw new Error(l);
  return {t,u,i:old.find(x=>x.u===u)?.i||'fas fa-play'};
});
const gear=document.createElement('button');gear.type='button';gear.textContent='⚙️';gear.hidden=true;gear.setAttribute('aria-label','সেটিং');
gear.style.cssText='position:fixed;top:calc(8px + env(safe-area-inset-top,0px));right:10px;background:none;border:0;font-size:26px;z-index:5';
const dlg=document.createElement('dialog');dlg.style.cssText='margin:auto;width:min(94vw,520px);border:0;border-radius:14px;padding:14px';
const box=()=>{const t=document.createElement('textarea');t.rows=7;t.style.cssText='width:100%;font:13px monospace;white-space:pre';return t};
const mine=box(), all=box(), gl=document.createElement('label'), save=document.createElement('button'), no=document.createElement('button');
gl.append('সবার লিংক (শুধু এডমিন)',all);save.textContent='Save';no.textContent='বাতিল';
dlg.append('আমার লিংক (প্রতি লাইনে: নাম | লিংক)',mine,gl,save,' ',no);document.body.append(gear,dlg);
// টিভির রিমোট-কন্ট্রোল কোড যেন লেখায় বাধা না দেয়
addEventListener('keydown',e=>{if(dlg.open)e.stopImmediatePropagation()},true);
gear.onclick=()=>{mine.value=text(own);all.value=text(shared);gl.hidden=me!==BOSS;dlg.showModal()};
no.onclick=()=>dlg.close();
save.onclick=async()=>{
  try{
    const o=parse(mine.value,own), s=me===BOSS?parse(all.value,shared):null;
    await setDoc(doc(db,'ent_links',me),{items:o});own=o;
    if(s){await setDoc(doc(db,'ent_links','global'),{items:s});shared=s}
    draw();dlg.close();
  }catch(e){alert('Save হয়নি: '+(e.code||'ভুল লাইন: '+e.message))}
};
const load=async id=>(await getDoc(doc(db,'ent_links',id))).data()?.items;
onAuthStateChanged(getAuth(app),async u=>{
  me=u?.email?.toLowerCase()||'';gear.hidden=true;own=[];shared=base;draw();
  if(!me)return;
  try{shared=await load('global')||base;own=await load(me)||[];draw();
    gear.hidden=!matchMedia('(pointer:coarse) and (max-width:900px)').matches}catch(e){console.warn(e.code)}
});
