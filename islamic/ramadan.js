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
const ALL='ঢাকা বরিশাল পটুয়াখালী খুলনা সিলেট যশোর গাজীপুর নারায়ণগঞ্জ নরসিংদী মুন্সিগঞ্জ মানিকগঞ্জ টাঙ্গাইল কিশোরগঞ্জ ফরিদপুর গোপালগঞ্জ মাদারীপুর রাজবাড়ী শরীয়তপুর চট্টগ্রাম কক্সবাজার কুমিল্লা ব্রাহ্মণবাড়িয়া চাঁদপুর ফেনী নোয়াখালী লক্ষ্মীপুর খাগড়াছড়ি রাঙ্গামাটি বান্দরবান রাজশাহী নাটোর নওগাঁ চাঁপাইনবাবগঞ্জ পাবনা সিরাজগঞ্জ বগুড়া জয়পুরহাট সাতক্ষীরা বাগেরহাট নড়াইল মাগুরা ঝিনাইদহ চুয়াডাঙ্গা মেহেরপুর কুষ্টিয়া ভোলা পিরোজপুর বরগুনা ঝালকাঠি মৌলভীবাজার হবিগঞ্জ সুনামগঞ্জ রংপুর দিনাজপুর গাইবান্ধা কুড়িগ্রাম লালমনিরহাট নীলফামারী পঞ্চগড় ঠাকুরগাঁও ময়মনসিংহ জামালপুর নেত্রকোনা শেরপুর'.split(' ');
let district=window.cloudDistrict||localStorage.getItem('ramadan_district')||names[0];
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
const css='font:inherit;color:inherit;background:transparent;border:1px solid;border-radius:8px;padding:0 6px;cursor:pointer';
const line=(...c)=>{const n=el('div',{},...c);n.style.cssText='display:flex;justify-content:center;align-items:center;gap:6px';return n};
// পুরো রমজান মাসের সময়সূচি
function month(){
  const rows=[];let k=1;
  for(let x=new Date(D.start+'T00:00:00Z');x.toISOString().slice(0,10)<=D.end&&k<=30;x.setUTCDate(x.getUTCDate()+1),k++){
    const d=x.toISOString().slice(0,10),t=D.times[district]?.[d];
    const tr=el('tr',{},...[k,d.slice(8)+'/'+d.slice(5,7),t?.[0]||'—',t?.[1]||'—'].map(v=>el('td',{textContent:v})));
    if(d===current())tr.style.cssText='font-weight:700;background:rgba(217,180,90,.3)';
    rows.push(tr);
  }
  const head=el('tr',{},...['রোজা','তারিখ','সেহরি','ইফতার'].map(v=>el('th',{textContent:v})));
  const table=el('table',{},head,...rows);table.style.cssText='width:100%;text-align:center;border-collapse:collapse';
  const panel=el('div',{},line(el('b',{textContent:district+' · রমজানের সময়সূচি'}),el('button',{type:'button',textContent:'✕',ariaLabel:'বন্ধ',style:css,onclick:()=>back.remove()})),table);
  panel.style.cssText='background:var(--card-bg,#fff);color:var(--text-main,#111);border-radius:12px;padding:12px;width:100%;max-width:380px;max-height:80vh;overflow:auto';
  const back=el('div',{dir:'ltr',onclick:e=>{if(e.target===back)back.remove()}},panel);
  back.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px;font:14px/1.9 sans-serif';
  document.body.append(back);
}
// রোজার দিন শুরু হয় আগের দিনের ইফতার থেকে
function current(){
  const d=day(),n=new Date();n.setDate(n.getDate()+1);
  const next=[n.getFullYear(),String(n.getMonth()+1).padStart(2,'0'),String(n.getDate()).padStart(2,'0')].join('-');
  const T=D.times[district]||{},sunset=T[d]?.[1]||T[next]?.[1]||'18:00';
  return fasting(next)&&Date.now()>=at(sunset)?next:d;
}
function build(){
  views=heads.map(h=>{
    [...h.childNodes].filter(n=>n.nodeType===3).forEach(n=>n.remove());
    const times=el('span'),count=el('b');count.style.whiteSpace='nowrap';
    const cal=el('button',{type:'button',textContent:'📅',ariaLabel:'রমজানের সময়সূচি',style:css,onclick:month});
    const pick=el('select',{ariaLabel:'জেলা',onchange:e=>{district=e.target.value;localStorage.setItem('ramadan_district',district);window.saveDistrict?.(district);schedule();last=Date.now();A.timer.pause()}},...ALL.map(n=>new Option(n,n)));
    const spk=el('button',{type:'button',ariaLabel:'সাউন্ড',onclick:()=>{on=!on;localStorage.setItem('ramadan_sound',on?'1':'0');if(on)unlock();else Object.values(A).forEach(a=>a.pause());schedule()}});
    pick.style.cssText=css+';max-width:7.5em';spk.style.cssText=css;
    // টিভিতে শুধু সময় ও টাইমার
    const tv=window.IS_TV;
    const box=el('div',{dir:'ltr'},line(times,tv?'':cal),line(count,tv?'':pick,tv?'':spk));
    box.style.cssText='font:13px/1.6 sans-serif;text-align:center;display:flex;flex-direction:column;gap:3px';
    if(tv)(document.querySelector('.global-sticky-header')||h).append(box);else h.prepend(box);h.style.paddingLeft=h.style.paddingRight='8px';box.style.flex='1';box.style.padding='0 28px';
    return{times,count,cal,pick,spk};
  });
}
function tick(){
  const now=Date.now(),d=day(),c=current();
  if(!views){if(!fasting(c)||!names.some(n=>D.times[n][c]))return;build()}
  const t=D.times[district]?.[c];
  // c আগামীকাল হলে সময়গুলোও আগামীকালের
  const when=x=>new Date(c+'T'+x+':00').getTime();
  const left=ms=>{const x=Math.ceil(ms/1000);return [x/3600,x/60%60,x%60].map(v=>String(Math.floor(v)).padStart(2,'0')).join(':')};
  const ramadan=D.start&&D.end&&c>=D.start&&c<=D.end&&Object.keys(D.times[district]||{}).some(x=>x>=D.start&&x<=D.end);
  for(const v of views){
    v.pick.value=district;v.spk.textContent=on?'🔊':'🔇';v.cal.hidden=!ramadan;
    v.times.textContent=t?(D.names?.[c]?D.names[c]+' · ':'')+'সেহরি '+t[0]+' · ইফতার '+t[1]:district+': কোনো ডাটা নেই';
    v.count.textContent=!t||!fasting(c)?'':now<when(t[0])?'সেহরি বাকি '+left(when(t[0])-now):now<when(t[1])?'ইফতার বাকি '+left(when(t[1])-now):'ইফতার হয়েছে';
  }
  // ব্রাউজারের সাউন্ড আজকের সময় ধরে
  const today=D.times[district]?.[d];
  if(today&&fasting(d)){
    const s=at(today[0]),i=at(today[1]);
    if(now>=s-60000&&now<s-1000){if(on&&!native&&A.timer.paused)play(A.timer)}else A.timer.pause();
    const passed=x=>last<x&&now>=x&&now-x<5000;
    if(passed(s))play(A.siren);
    if(passed(i))play(A.iftar);
  }
  last=now;
}
addEventListener('ramadan-district',()=>{if(window.cloudDistrict===district)return;district=window.cloudDistrict;localStorage.setItem('ramadan_district',district);schedule();last=Date.now()});
tick();setInterval(tick,500);
})();
