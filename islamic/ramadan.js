(async()=>{
const heads=[...document.querySelectorAll('.bismillah')]; if(!heads.length)return;
let D;
try{D=await (await fetch('/ramadan.json',{cache:'no-store'})).json();localStorage.setItem('ramadan',JSON.stringify(D))}
catch{try{D=JSON.parse(localStorage.getItem('ramadan'))}catch{}}
if(!D?.times)return;
const names=Object.keys(D.times);
// সব জেলা মুছে ফেললে আগে সেট করা নোটিফিকেশনও বাতিল
if(!names.length){window.AndroidDownloader?.scheduleRamadan?.('[]');window.AndroidDownloader?.scheduleSiren?.('[]');window.AndroidDownloader?.saveSawm?.('{}');return}
const day=()=>{const n=new Date();return [n.getFullYear(),String(n.getMonth()+1).padStart(2,'0'),String(n.getDate()).padStart(2,'0')].join('-')};
const fasting=d=>(D.start&&d>=D.start&&(!D.end||d<=D.end))||(D.extra||[]).includes(d);
const at=t=>{const[h,m]=t.split(':');return new Date().setHours(+h,+m,0,0)};
let district=localStorage.getItem('ramadan_district'); if(!D.times[district])district=names[0];
let on=localStorage.getItem('ramadan_sound')!=='0', last=Date.now(), views=null;
const A={timer:new Audio('/islamic/sehritimer.mp3'),siren:new Audio('/islamic/sehrisiren.mp3'),iftar:new Audio('/islamic/iftar.mp3')};
// নতুন অ্যাপে সাউন্ড ফোনের অ্যালার্ম বাজায়, পেইজ নয়
const native=!!window.AndroidDownloader?.scheduleSiren;
// অ্যাপে: আগের দিন সন্ধ্যা ৬টায় ইনবক্স নোটি
function schedule(){
  const list=Object.entries(D.times[district]||{}).filter(([d])=>fasting(d)).map(([d,t])=>{
    const when=new Date(d+'T18:00:00');when.setDate(when.getDate()-1);
    return{id:'ramadan-'+d,at:when.getTime(),title:'আগামীকাল '+(D.names?.[d]||'রোজা')+' ('+district+')',body:d+' · সেহরি শেষ '+t[0]+' · ইফতার '+t[1],link:'https://madinamanjeel.github.io/islamic/index.html'};
  }).filter(x=>x.at>Date.now());
  window.AndroidDownloader?.scheduleRamadan?.(JSON.stringify(list));
  // হোম স্ক্রিনের ক্লক উইজেটের জন্য
  const clock=Object.fromEntries(Object.entries(D.times[district]||{}).filter(([d])=>fasting(d)).map(([d,t])=>[d,(D.names?.[d]?D.names[d]+' · ':'')+'সেহরি '+t[0]+' · ইফতার '+t[1]]));
  window.AndroidDownloader?.saveSawm?.(JSON.stringify(clock));
  const sirens=!on?[]:Object.entries(D.times[district]||{}).filter(([d])=>fasting(d)).flatMap(([d,t])=>{
    const s=new Date(d+'T'+t[0]+':00').getTime(),i=new Date(d+'T'+t[1]+':00').getTime();
    return[['timer',s-60000,'সেহরি শেষ হতে ১ মিনিট',t[0]],['siren',s,'সেহরির সময় শেষ',t[0]],['iftar',i,'ইফতারের সময় হয়েছে',t[1]]]
      .map(([sound,at,title,time])=>({id:'siren-'+sound+'-'+d,at,sound,title,body:district+' · '+time,link:'https://madinamanjeel.github.io/islamic/index.html'}));
  }).filter(x=>x.at>Date.now());
  window.AndroidDownloader?.scheduleSiren?.(JSON.stringify(sirens));
}
schedule();
// ব্রাউজার আগে একবার স্পর্শ না পেলে শব্দ বাজাতে দেয় না
const unlock=()=>Object.values(A).forEach(a=>{if(!a.paused)return;a.muted=true;a.play().then(()=>{a.pause();a.currentTime=0}).catch(()=>{}).finally(()=>a.muted=false)});
if(on)document.addEventListener('pointerdown',unlock,{once:true});
const play=a=>{if(on&&!native){a.currentTime=0;a.play().catch(()=>{})}};
const el=(t,p,...c)=>{const n=Object.assign(document.createElement(t),p);n.append(...c);return n};
function build(){
  views=heads.map(h=>{
    [...h.childNodes].filter(n=>n.nodeType===3).forEach(n=>n.remove());
    const times=el('div'),count=el('div');count.style.fontWeight='700';
    const pick=el('select',{ariaLabel:'জেলা',onchange:e=>{district=e.target.value;localStorage.setItem('ramadan_district',district);schedule();last=Date.now();A.timer.pause()}},...names.map(n=>new Option(n,n)));
    const spk=el('button',{type:'button',ariaLabel:'সাউন্ড',onclick:()=>{on=!on;localStorage.setItem('ramadan_sound',on?'1':'0');if(on)unlock();else Object.values(A).forEach(a=>a.pause());schedule()}});
    for(const c of [pick,spk])c.style.cssText='font:inherit;color:inherit;background:transparent;border:1px solid;border-radius:8px;padding:2px 8px;margin:0 4px';
    const box=el('div',{dir:'ltr'},times,count,el('div',{},pick,spk));box.style.cssText='font:13px sans-serif;text-align:center;line-height:1.7';
    h.prepend(box);return{box,times,count,pick,spk};
  });
}
function tick(){
  const now=Date.now(),d=day(),t=D.times[district]?.[d];
  if(!views){if(!fasting(d)||!names.some(n=>D.times[n][d]))return;build()}
  const s=t&&at(t[0]),i=t&&at(t[1]);
  const left=ms=>{const x=Math.ceil(ms/1000);return [x/3600,x/60%60,x%60].map(v=>String(Math.floor(v)).padStart(2,'0')).join(':')};
  for(const v of views){
    v.pick.value=district;v.spk.textContent=on?'🔊':'🔇';
    v.times.textContent=t?(D.names?.[d]?D.names[d]+' · ':'')+'সেহরি '+t[0]+' · ইফতার '+t[1]:'আজকের সময় দেওয়া নেই';
    v.count.textContent=!t||!fasting(d)?'':now<s?'সেহরি শেষ হতে '+left(s-now):now<i?'ইফতার হতে '+left(i-now):'ইফতার হয়েছে';
  }
  if(t&&fasting(d)){
    if(now>=s-60000&&now<s-1000){if(on&&!native&&A.timer.paused)play(A.timer)}else A.timer.pause();
    const passed=x=>last<x&&now>=x&&now-x<5000;
    if(passed(s))play(A.siren);
    if(passed(i))play(A.iftar);
  }
  last=now;
}
tick();setInterval(tick,500);
})();
