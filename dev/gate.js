(()=>{
if(!firebase.apps.length)firebase.initializeApp({apiKey:"AIzaSyBqCgsnAfsz0WqRkk8Bx6X7f2OJjkPdc3U",authDomain:"family-429c7.firebaseapp.com",projectId:"family-429c7",appId:"1:982876086618:web:af742e97fd22b4f1f2d363"});
const home=!/(rules|json|roles|script-editor)(\.html)?$/.test(location.pathname);
let box;
firebase.auth().onAuthStateChanged(async u=>{
  await famAdminsReady;
  if(u&&u.emailVerified&&isFamAdmin(u.email)){box?.remove();document.getElementById('gate')?.remove();return}
  if(!home)return location.replace('index.html');
  if(!box){box=document.createElement('div');box.style.cssText='visibility:visible;position:fixed;inset:0;z-index:99;background:#0f172a;color:#f8fafc;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;font:16px sans-serif;text-align:center;padding:20px';document.body.append(box)}
  const b=document.createElement('button');b.textContent=u?'অন্য account দিয়ে sign in':'Google দিয়ে sign in';b.style.cssText='padding:10px 18px;border:0;border-radius:8px;background:#1d4ed8;color:#fff;font:inherit';
  b.onclick=()=>goLogin('openid email profile','select_account');
  box.replaceChildren(u?u.email+' — এই পেইজে ঢোকার অনুমতি নেই':'শুধু অনুমোদিতরা ঢুকতে পারবেন',b);
});
})();
