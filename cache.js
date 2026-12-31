// Troca de versão: descarta só o que é cópia ou enquadramento da versão anterior.
// A partida (banco CoroasVale, no IndexedDB), as preferências e a conta nunca são tocadas aqui.
const GAME_BUILD='0.83.1'
;(()=>{
  try{
    if(localStorage.gameBuild===GAME_BUILD)return
    // Restos da cidade antiga: câmera sobre a grade velha e chaves de desenho que não existem mais.
    for(const k of ['parcelCamera','parcelCameraReino','parcelCameraRevision','cityCamera','fogQuality','showGrid','realmTextureCache'])localStorage.removeItem(k)
    // O jogo não registra service worker; se algum ambiente tiver criado cópias da página, saem aqui.
    if(typeof caches!=='undefined')caches.keys().then(l=>l.forEach(k=>caches.delete(k))).catch(()=>{})
    if(navigator.serviceWorker?.getRegistrations)navigator.serviceWorker.getRegistrations().then(l=>l.forEach(r=>r.unregister())).catch(()=>{})
    localStorage.gameBuild=GAME_BUILD
  }catch{}
})()
