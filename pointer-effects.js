/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
(() => {
  'use strict';
  const touchTargets=new Map();
  document.addEventListener('pointerdown',event=>{
    if(event.pointerType==='mouse')return;
    const target=event.target.closest('.tags span,.hand-note');if(!target)return;
    clearTimeout(touchTargets.get(target));target.classList.add('is-touch-active');touchTargets.set(target,null);
  },{passive:true});
  const releaseTouch=()=>{for(const [target,timer]of touchTargets){clearTimeout(timer);touchTargets.set(target,setTimeout(()=>{target.classList.remove('is-touch-active');touchTargets.delete(target);},220));}};
  document.addEventListener('pointerup',releaseTouch,{passive:true});
  document.addEventListener('pointercancel',releaseTouch,{passive:true});
  window.addEventListener('blur',releaseTouch);

  /* The seal lands when the mouse button goes down; touch waits for the click so scrolling leaves no mark. */
  let sealed=false;
  document.addEventListener('pointerdown',event=>{sealed=event.pointerType==='mouse'&&event.button===0;if(sealed)printSeal(event);},{capture:true,passive:true});
  document.addEventListener('click',event=>{
    const done=sealed;sealed=false;
    if(done||event.button!==0||event.detail===0)return;
    printSeal(event);
  },{capture:true,passive:true});
  function printSeal(event){
    if(event.target.closest?.('#home [data-sh-home-control]'))return;
    const seal=document.createElement('span');
    seal.className='sh-click-seal';
    seal.setAttribute('aria-hidden','true');
    seal.innerHTML=`<svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="28" stroke-width="3"/>
      <circle cx="32" cy="32" r="23" stroke-width="1"/>
      <path d="M32 34 21 24C14 16 26 12 32 20 38 12 50 16 43 24Z" stroke-width="2"/>
      <text x="32" y="47" text-anchor="middle">확인</text>
    </svg>`;
    seal.style.setProperty('--seal-x',`${event.clientX-24}px`);
    seal.style.setProperty('--seal-y',`${event.clientY-24}px`);
    const fallback=setTimeout(()=>seal.remove(),750);
    seal.addEventListener('animationend',()=>{
      clearTimeout(fallback);
      seal.remove();
    },{once:true});
    document.body.append(seal);
  }
})();
