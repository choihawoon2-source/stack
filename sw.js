// STACK 오프라인 지원: 앱 파일을 저장해두고, 인터넷이 없어도 열리게 해요.
const CACHE='stack-v4';
const FILES=['./','./index.html','./manifest.webmanifest','./firebase-config.js','./icon-192.png','./icon-512.png','./icon-maskable.png','./apple-touch-icon.png',
 ...['Regular','Medium','SemiBold','Bold','ExtraBold','Black'].flatMap(w=>[`./fonts/Pretendard-${w}.woff2`,`./fonts/WantedSans-${w}.woff2`])];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(req,res)=>caches.open(CACHE).then(c=>c.put(req,res)).catch(()=>{});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(r.mode==='navigate'){
    // 진짜 STACK 화면일 때만 저장해요. 와이파이 로그인 화면이나 차단 안내 화면은 저장하지 않아요.
    e.respondWith(fetch(r).then(async res=>{const cp=res.clone();try{const t=await res.clone().text();if(res.ok&&t.includes('id="todayList"'))put('./index.html',cp)}catch(err){}return res}).catch(()=>caches.match('./index.html')));return}
  if(u.origin===location.origin&&u.pathname.endsWith('/firebase-config.js')){
    e.respondWith(fetch(r).then(res=>{if(res.ok)put('./firebase-config.js',res.clone());return res}).catch(()=>caches.match('./firebase-config.js')));return}
  if(u.href.startsWith('https://www.gstatic.com/firebasejs/')){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)put(r,res.clone());return res})));return}
  if(u.origin===location.origin)e.respondWith(caches.match(r).then(m=>m||fetch(r)));
});
