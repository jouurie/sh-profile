/*! © rie.nz. 이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다.
    This site contains modified versions of purchased, licensed assets. Unauthorized copying, modification, redistribution or imitation of its design is prohibited. */
(() => {
  'use strict';
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const art = {"normal":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"32\" height=\"32\" viewBox=\"0 0 32 32\"><path d=\"M3 3 16 6 23 18 18 23 6 16Z\" fill=\"#FFFFFF\" stroke=\"#171717\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"m3 3 8 8\" fill=\"none\" stroke=\"#171717\" stroke-width=\"1.2\"/><circle cx=\"11.5\" cy=\"11.5\" r=\"1.6\" fill=\"#171717\"/><path d=\"m18 17 10 9-2 2-9-10\" fill=\"#171717\" stroke=\"#171717\" stroke-width=\"1.5\"/><path d=\"m17 21 4-4\" stroke=\"#B6402C\" stroke-width=\"2.5\"/></svg>","action":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"32\" height=\"32\" viewBox=\"0 0 32 32\"><path d=\"M3 3 16 6 23 18 18 23 6 16Z\" fill=\"#FFFFFF\" stroke=\"#171717\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"m3 3 8 8\" fill=\"none\" stroke=\"#171717\" stroke-width=\"1.2\"/><circle cx=\"11.5\" cy=\"11.5\" r=\"1.6\" fill=\"#B6402C\"/><path d=\"m18 17 10 9-2 2-9-10\" fill=\"#B6402C\" stroke=\"#B6402C\" stroke-width=\"1.5\"/><path d=\"m17 21 4-4\" stroke=\"#B6402C\" stroke-width=\"2.5\"/></svg>"};
  const hotspots = {"normal":[3,3],"action":[3,3]};
  const marker = document.createElement('div');
  marker.setAttribute('aria-hidden','true');
  marker.hidden = true;
  marker.style.cssText='position:fixed;width:32px;height:32px;pointer-events:none;z-index:2147483647;user-select:none;left:0;top:0';
  document.body.append(marker);
  const style = document.createElement('style');
  style.textContent='[data-page-cursor-active]{cursor:none!important}';
  document.head.append(style);
  let previous, currentArt;
  function hide(){if(previous)previous.removeAttribute('data-page-cursor-active');previous=null;marker.hidden=true;}
  function move(event){
    if(!fine.matches || event.pointerType !== 'mouse' || !(event.target instanceof Element)){hide();return;}
    const kind=getComputedStyle(event.target).getPropertyValue('--page-cursor-art').trim();
    if(!Object.hasOwn(art,kind)){hide();return;}
    if(previous!==event.target){if(previous)previous.removeAttribute('data-page-cursor-active');previous=event.target;previous.setAttribute('data-page-cursor-active','');}
    if(currentArt!==kind){marker.innerHTML=art[kind];currentArt=kind;}
    const [x,y]=hotspots[kind];
    marker.style.transform='translate('+(event.clientX-x)+'px,'+(event.clientY-y)+'px)';
    marker.hidden=false;
  }
  document.addEventListener('pointermove',move,{passive:true});
  document.addEventListener('pointerout',event=>{if(!event.relatedTarget)hide();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();});
  window.addEventListener('blur',hide);
  fine.addEventListener('change',hide);
})();
