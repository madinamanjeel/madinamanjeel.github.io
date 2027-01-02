(()=>{ // ইউটিউবের CC শুরুতে বন্ধ; দরকারে প্লেয়ার থেকে চালু করা যাবে
const yt=/youtube(-nocookie)?\.com\/embed\//, done=new WeakMap();
const send=(f,o)=>f.contentWindow?.postMessage(JSON.stringify(o),'*');
function prep(f){
  if(!yt.test(f.src)||f.dataset.cc)return; f.dataset.cc=1;
  if(!f.src.includes('enablejsapi=1')){ // YT.Player-এর iframe এ আগেই থাকে, সেটায় হাত দেওয়া হয় না
    f.addEventListener('load',()=>send(f,{event:'listening',id:'cc'}));
    const u=new URL(f.src);u.searchParams.set('enablejsapi','1');f.src=u.href;
  }
}
const scan=()=>document.querySelectorAll('iframe').forEach(prep);
new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
scan();
addEventListener('message',e=>{
  if(!/youtube(-nocookie)?\.com$/.test(new URL(e.origin==='null'?'about:blank':e.origin).hostname))return;
  let d;try{d=JSON.parse(e.data)}catch{return}
  const playing=d.info===1||d.info?.playerState===1; if(!playing)return;
  const f=[...document.querySelectorAll('iframe')].find(x=>x.contentWindow===e.source); if(!f||done.get(f)===f.src)return;
  done.set(f,f.src);
  const off=()=>send(f,{event:'command',func:'unloadModule',args:['captions']});
  off();setTimeout(off,1200);
});
})();
