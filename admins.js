(()=>{const P='madina.manjeel@gmail.com',U='https://madinamanjeel.github.io/moderators.json';
const s=location.pathname.split('/').filter(Boolean),PAGE=s[0]==='tv'?s[1]:s[0];
let mods=null;try{mods=JSON.parse(localStorage.getItem('fam_mods'))}catch{}
const save=m=>{if(!m)return;mods=m;try{localStorage.setItem('fam_mods',JSON.stringify(m))}catch{}};
if(!mods){mods={};try{const x=new XMLHttpRequest();x.open('GET',U,false);x.send();if(x.status===200)save(JSON.parse(x.responseText))}catch{}}
window.famAdminsReady=fetch(U,{cache:'no-store'}).then(r=>r.ok?r.json():null).then(save).catch(()=>{});
window.isFamAdmin=e=>{e=String(e||'').toLowerCase().trim();if(e===P)return true;const a=mods[e]||[];return a.includes(PAGE)||(PAGE!=='dev'&&a.includes('all'))};})();
