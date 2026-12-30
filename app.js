/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
(() => {
const d=window.SH_CONTENT,$=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[ \t]*·[ \t]*/g,'·').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const body=t=>t.split('\n').filter(Boolean).map(l=>'<p>'+esc(l.replace(/^↳\s*/,''))+'</p>').join('');
const blocks=t=>t.split(/\n\n+/).map(s=>{const lines=s.split('\n');if(lines.length>1&&lines[0].length<20&&!/[.!?。]$/.test(lines[0]))return '<div class="text-block"><h3>'+esc(lines.shift())+'</h3>'+body(lines.join('\n'))+'</div>';return '<div class="text-block">'+body(s)+'</div>'}).join('');
$('#intro-copy').innerHTML=d.intro.map(t=>'<p>'+esc(t).replaceAll('\n','<br>')+'</p>').join('');
if(d.tw)$('#tw-text').textContent=d.tw;
$('#profile-content').innerHTML=['기본 정보','외형','성격 · 버릇','말투','특징','취향'].map(name=>'<section class="file-section"><h2>'+esc(name)+'</h2>'+blocks(d.sections[name].replace(/\n(?=버릇\n|불호\n)/g,'\n\n'))+'</section>').join('');
const ageLine=[...$('#profile-content').querySelectorAll('.file-section:first-child p')].find(p=>p.textContent.startsWith('32세 /'));
if(ageLine){ageLine.classList.add('profile-age-line');const original=ageLine.textContent,age=document.createElement('span');age.className='profile-age-anchor';age.textContent='32세';const note=document.createElement('span');note.className='profile-age-annotation';note.setAttribute('aria-hidden','true');note.innerHTML='<svg class="profile-age-circle" viewBox="0 0 64 44"><path pathLength="1" d="M55 9C44-2 9 2 5 19S15 42 37 40 63 25 57 13C53 5 37 2 25 5"/></svg><svg class="profile-age-arrow" viewBox="0 0 74 34"><path pathLength="1" d="M70 5C49 2 23 9 8 27M10 16 8 28 21 26"/></svg><span class="profile-age-memo">낙하산?</span>';age.append(note);ageLine.replaceChildren(age,document.createTextNode(original.slice(3)));}
$('#world-content').innerHTML='<figure class="world-art"><img src="https://cdn.imgchest.com/files/03d0e6313c9a.png" fetchpriority="low" alt="사무 빌딩과 카페, 나무가 있는 인물 없는 현대 도심 삽화" width="1536" height="1024" decoding="async"></figure><div class="world-lead reading-copy">'+body(d.sections['세계관'])+'</div><div class="world-grid">'+['서진테크','후계 구도','비서실'].map(name=>'<section class="file-section"><h2>'+esc(name)+'</h2>'+(name==='비서실'?'<figure class="world-art secretary-art"><img src="https://cdn.imgchest.com/files/453db21199e4.png" alt="햇빛과 초록 식물이 어우러진 비서실. 업무 책상과 방문객 대기석 너머로 세혁의 집무실 문이 보인다." width="1536" height="1024" loading="lazy" decoding="async"></figure>':'')+blocks(d.sections[name])+'</section>').join('')+'</div><section class="file-section"><h2>진행 소재</h2><div class="ideas-grid">'+blocks(d.sections['진행 소재'])+'</div></section>';
const npcPortraits={"권태진":"https://cdn.imgchest.com/files/ae266791fed6.png","윤정희":"https://cdn.imgchest.com/files/fa9dcadb657c.png","권서윤":"https://cdn.imgchest.com/files/51663be41aef.png","오나경":"https://cdn.imgchest.com/files/65a908879b22.png","박도준":"https://cdn.imgchest.com/files/9290a5ff8678.png","임해리":"https://cdn.imgchest.com/files/bdfca0224e8a.png","최기태":"https://cdn.imgchest.com/files/eed4c324f84d.png","장도윤":"https://cdn.imgchest.com/files/ed34051f343f.png","민서현":"https://cdn.imgchest.com/files/ad84294d31a4.png","고태섭":"https://cdn.imgchest.com/files/b0fe2481560e.png","문하린":"https://cdn.imgchest.com/files/7f43dd9e9204.png"};
$('#people-content').innerHTML=d.npcs.map((p,i)=>'<article class="person"><div class="person-mark" aria-hidden="true"><img '+`src="${npcPortraits[p.name]}"`+' alt="" width="72" height="72" loading="lazy" decoding="async"></div><div><h2>'+esc(p.name)+'</h2>'+p.lines.map(l=>'<p>'+esc(l)+'</p>').join('')+'</div></article>').join('');
const openingImages=[
  "https://cdn.imgchest.com/files/0dafbcfe463b.png",
  "https://cdn.imgchest.com/files/05ee946991d4.png",
  "https://cdn.imgchest.com/files/f8558f127c49.png",
  "https://cdn.imgchest.com/files/e6e6ce7fdbb4.png",
  "https://cdn.imgchest.com/files/37ac5868b793.png",
  "https://cdn.imgchest.com/files/1ac449ffd69e.png"
];
const openingImage=i=>openingImages[i];
const openingAlt=['야경이 보이는 전무실 책상 위의 찢어진 서류와 만년필','야간 테스트 트랙에 세워진 검은 세단과 운전 장갑','와인 잔과 얼룩진 옷이 놓인 붉은 커튼의 피팅룸','랜턴 하나를 켜 둔 펜트하우스의 소파와 업무 서류','자선 행사장 뒤편에 나란히 놓인 두 고양이 인형탈','햇빛이 드는 사옥 임원층 로비와 열린 엘리베이터'];
$('#starts-content').innerHTML=d.openings.map((p,i)=>'<article class="opening"><button class="opening-image" type="button" data-opening-image="'+i+'" aria-label="이미지 크게 보기: '+esc(p.name)+'"><img '+`src="${openingImage(i)}"`+' alt="'+openingAlt[i]+'" width="1536" height="1024" loading="'+(i===0?'eager':'lazy')+'" decoding="async"><span class="opening-expand" aria-hidden="true"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14M7 5v4M5 7h4"/></svg></span></button><div class="opening-copy"><div class="opening-heading"><span class="opening-no">0'+(i+1)+'</span><h2>'+esc(p.name)+'</h2></div><p>'+esc(p.description)+'</p><button type="button" class="text-link sh-opening-preview-button" data-opening-preview="'+i+'" aria-haspopup="dialog" aria-label="'+esc(p.name)+' 전문보기">전문보기</button></div></article>').join('');
const artDialog=document.createElement('dialog');artDialog.className='opening-lightbox';artDialog.setAttribute('aria-label','도입부 이미지 크게 보기');artDialog.innerHTML='<form method="dialog"><button class="opening-lightbox-close" aria-label="이미지 닫기">닫기 ×</button></form><figure><img alt=""></figure>';document.body.append(artDialog);
$('#starts-content').addEventListener('click',e=>{const button=e.target.closest('[data-opening-image]');if(!button)return;const i=Number(button.dataset.openingImage),img=artDialog.querySelector('img');img.src=openingImage(i);img.alt=openingAlt[i];artDialog.setAttribute('aria-label','도입부 이미지 크게 보기');artDialog.showModal();growFrom(button);});
function growFrom(source){
  if(!artDialog.animate)return;
  const a=source.getBoundingClientRect(),b=artDialog.getBoundingClientRect();if(!b.width||!b.height)return;
  const dx=a.left+a.width/2-b.left-b.width/2,dy=a.top+a.height/2-b.top-b.height/2;
  artDialog.animate([{transform:`translate(${dx}px,${dy}px) scale(${a.width/b.width},${a.height/b.height})`,opacity:.4},{transform:'none',opacity:1}],{duration:439,easing:'cubic-bezier(.163,1,.304,1)'});
}
function bindArtZoom(image,label){
  if(!image)return;
  image.tabIndex=0;image.setAttribute('role','button');image.setAttribute('aria-label',label);image.setAttribute('aria-haspopup','dialog');
  function open(){const img=artDialog.querySelector('img');img.src=image.currentSrc||image.src;img.alt=image.alt;artDialog.setAttribute('aria-label',label);artDialog.showModal();growFrom(image);}
  image.addEventListener('click',open);
  image.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}});
}
bindArtZoom($('.profile-photo img'),'권세혁 프로필 이미지 크게 보기');
bindArtZoom($('.secretary-art img'),'비서실 이미지 크게 보기');
artDialog.addEventListener('click',e=>{if(e.target===artDialog){const r=artDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)artDialog.close();}});
const revealBatch=els=>{
  els.filter(el=>!el.classList.contains('is-visible'))
    .map(el=>({el,box:el.getBoundingClientRect()}))
    .sort((a,b)=>Math.abs(a.box.top-b.box.top)>8?a.box.top-b.box.top:a.box.left-b.box.left)
    .forEach(({el},index)=>{
      el.style.setProperty('--reveal-delay',Math.min(index*17,68)+'ms');
      el.classList.add('is-visible');
      revealObserver?.unobserve(el);
    });
};
const revealObserver=typeof window.IntersectionObserver==='function'
  ? new IntersectionObserver(entries=>revealBatch(entries
    .filter(({isIntersecting,target})=>isIntersecting&&!target.closest('.view[hidden]')).map(({target})=>target)
  ),{rootMargin:'0px 0px -10% 0px'})
  : null;
// The last screenful always counts as reached, so nothing at the end stays hidden.
const revealLimit=()=>window.innerHeight*(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-4?1.2:.9);
const withinRevealRange=(el,limit)=>el.getClientRects().length>0&&el.getBoundingClientRect().top<=limit;
let revealSweepQueued=false;
let revealFallbackTimer;
const sweepVisibleReveals=()=>{
  const active=document.querySelector('.view:not([hidden])');
  if(!active)return;
  const limit=revealLimit();
  revealBatch([...active.querySelectorAll('.reveal-ready:not(.is-visible)')].filter(el=>withinRevealRange(el,limit)));
};
function queueRevealSweep(){
  if(revealSweepQueued)return;
  revealSweepQueued=true;
  requestAnimationFrame(()=>{
    revealSweepQueued=false;
    sweepVisibleReveals();
  });
}
window.addEventListener('scroll',queueRevealSweep,{passive:true});
window.addEventListener('resize',queueRevealSweep);
function prepareReveal(host){
  if(host.closest('.view[hidden]'))return;
  host.querySelectorAll('.intro-section > .section-heading,.intro-title,#intro-copy > p,.home-bottom,.file-section,.world-lead,.ideas-grid > .text-block,.profile-photo,.person,.opening,.world-art,.music-sheet,.guide-card,.guide-model-section,.copy-card').forEach(el=>{
    if(el.classList.contains('is-visible'))return;
    if(!revealObserver){
      el.classList.add('is-visible');
    }else if(!el.classList.contains('reveal-ready')){
      el.classList.add('reveal-ready');
      revealObserver.observe(el);
    }
  });
  queueRevealSweep();
  clearTimeout(revealFallbackTimer);
  revealFallbackTimer=setTimeout(sweepVisibleReveals,250);
}
let routeGeneration=0;
async function settleRoute(target,generation){
  await document.fonts.ready;
  if(generation!==routeGeneration)return;
  window.shHeaderReflow?.();
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  if(generation!==routeGeneration)return;
  const nav=document.querySelector('.site-header nav');
  let last=nav?.scrollLeft,stable=0;
  while(generation===routeGeneration&&stable<2){await new Promise(requestAnimationFrame);const current=nav?.scrollLeft;stable=Math.abs((current??0)-(last??0))<.1?stable+1:0;last=current;}
  if(generation===routeGeneration)target.dataset.viewReady='true';
}
const viewOrder=[...document.querySelectorAll('.view')].map(view=>view.id);
let shownView=null;
function route(){
  const id=location.hash.slice(1)||'home',target=document.getElementById(id);
  if(!target?.classList.contains('view'))return;
  const from=shownView;shownView=id;
  if(from===null||from===id||document.hidden||!document.startViewTransition){showView(id,target,from!==null&&from!==id);return;}
  const root=document.documentElement;
  root.dataset.routeDir=viewOrder.indexOf(id)>viewOrder.indexOf(from)?'next':'prev';
  const change=document.startViewTransition(()=>showView(id,target,false));
  change.ready.catch(()=>{});
  change.finished.catch(()=>{}).then(()=>{if(shownView===id)delete root.dataset.routeDir;});
}
function showView(id,target,slide){const generation=++routeGeneration;document.querySelectorAll('.view').forEach(e=>{e.hidden=e!==target;delete e.dataset.viewReady;});let activeNav=null;document.querySelectorAll('.site-header nav a').forEach(a=>{if(a.hash==='#'+id){a.setAttribute('aria-current','page');activeNav=a;}else a.removeAttribute('aria-current')});if(activeNav){const nav=activeNav.closest('nav');if(nav&&nav.scrollWidth>nav.clientWidth){const group=activeNav.closest('.sh-nav-group');if(group)nav.scrollLeft+=group.getBoundingClientRect().left-nav.getBoundingClientRect().left;}}document.title=(id==='home'?'권세혁 · 업무상 관심입니다.':target.querySelector('h1').textContent+' · 권세혁');window.scrollTo({top:0,behavior:'instant'});prepareReveal(target);settleRoute(target,generation);
  const header=document.querySelector('.site-header'),offset=header.offsetHeight+(parseFloat(getComputedStyle(header).top)||0)+8;
  document.documentElement.style.scrollPaddingTop=offset+'px';
  document.dispatchEvent(new Event('sh:viewchange'));
  if(slide)target.animate?.([{opacity:0,transform:'translateX(80px)'},{opacity:1,offset:.2},{opacity:1,transform:'none'}],{duration:356,easing:'cubic-bezier(.163,1,.304,1)'});
  if(activeNav)activeNav.animate?.([{translate:'0 0'},{translate:'0 -9px'},{translate:'0 2px'},{translate:'0 0'}],{duration:457,easing:'ease-out'});
}
document.addEventListener('click',event=>{const link=event.target.closest('a[href^="#"]');if(link&&link.hash===location.hash&&document.querySelector(link.hash)?.classList.contains('view')){event.preventDefault();route();}});
window.addEventListener('hashchange',route);route();$('#back-top').onclick=()=>window.SHMotion.glide(document.documentElement,'scrollTop',0);
/* 모바일: 꼬리말이 안 보이면 단추를 띄우고, 스크롤이 멈춘 뒤 1.5초가 지나면 숨긴다 */
{const back=$('#back-top');let rest=0;
new IntersectionObserver(([entry])=>back.classList.toggle('is-floating',!entry.isIntersecting)).observe(back.closest('footer'));
addEventListener('scroll',()=>{clearTimeout(rest);const away=scrollY>160;back.classList.toggle('is-awake',away);if(away)rest=setTimeout(()=>back.classList.remove('is-awake'),1500);},{passive:true});}
new MutationObserver(()=>prepareReveal($('#guide-panel'))).observe($('#guide-panel'),{childList:true,subtree:true});
const interactive='a,button,summary';let pressed=null;
document.addEventListener('pointerdown',e=>{const el=e.target.closest(interactive);if(!el)return;pressed=el;el.classList.add('is-pressed')},{passive:true});
const clearPress=()=>{pressed?.classList.remove('is-pressed');pressed=null};
document.addEventListener('pointerup',clearPress,{passive:true});document.addEventListener('pointercancel',clearPress,{passive:true});window.addEventListener('blur',clearPress);
  // Warm later views once from the persistent document shell.
  const warmLaterViews = () => {
    const faces = [
      ["400 1em \"Song Myung\"", "인사기록 Aa0"],
      ["400 1em \"Noto Sans KR\"", "세혁 Aa0"],
      ["700 1em \"Noto Sans KR\"", "이용 가이드 Aa0"],
      ["400 1em \"Nanum Pen Script\"", "저녁 예약 Aa0"],
    ];
    faces.forEach(([face, sample]) => document.fonts?.load(face, sample).catch(() => {}));
    const assets = [
      ...Array.from(document.querySelectorAll('main img[loading="lazy"]'), image => image.src),
    ];
    const requested = new Set(Array.from(document.images).filter(image => image.loading !== 'lazy').map(image => image.src));
    for (const src of assets) {
      const url = new URL(src, document.baseURI).href;
      if (requested.has(url)) continue;
      requested.add(url);
      const image = new Image();
      image.fetchPriority = 'low';
      image.src = url;
    }
    const host = document.createElement('link');
    host.rel = 'prefetch';
    host.href = 'previews/jsx-a/host.html';
    host.fetchPriority = 'low';
    document.head.append(host);
  };
  if (window.requestIdleCallback) requestIdleCallback(warmLaterViews, {timeout: 1200});
  else setTimeout(warmLaterViews, 0);
})();

// Apply one stable response per semantic unit, with touch cancellation.
(() => {
 let current=null, touch=null;
 const clear=()=>{current?.removeAttribute('data-role-feedback');current=null;};
 const show=e=>{
  const target=e.target;
  if(!(target instanceof Element)||target.closest('h1,h2,h3,h4,h5,h6,button,a,summary,input,textarea,select,img,.hero-art,.profile-photo,.hero,.red-band,.settings-path')){clear();return;}
  const node=target.closest('#guide dt,#guide dd')||target.closest('p,li');
  if(!node||!node.closest('main')){clear();return;}
  if(current!==node)clear();current=node;
  node.dataset.roleFeedback=node.matches('dt')?'label':node.matches('dd')?'value':'prose';
 };
 document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')show(e);},{passive:true});
 document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){touch={x:e.clientX,y:e.clientY};show(e);}},{passive:true});
 document.addEventListener('pointermove',e=>{if(touch&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>8){touch=null;clear();}},{passive:true});
 const release=()=>{touch=null;clear();};
 document.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')release();},{passive:true});
 document.addEventListener('pointercancel',release,{passive:true});
 document.addEventListener('scroll',release,{passive:true,capture:true});
 document.documentElement.addEventListener('pointerleave',clear,{passive:true});
 window.addEventListener('blur',release);
})();

// Keep the existing platform menu above clipping and stacking contexts.
(() => {
 const chooser=document.querySelector('.hero-platform-chooser'),menu=chooser.querySelector('.hero-platform-menu'),trigger=chooser.querySelector('summary');
 menu.setAttribute('popover','auto');
 const place=()=>{
  if(!menu.matches(':popover-open'))return;
  const r=trigger.getBoundingClientRect(),w=menu.offsetWidth,h=menu.offsetHeight;
  menu.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+'px';
  menu.style.top=(r.bottom+8+h<=innerHeight-8?r.bottom+8:Math.max(8,r.top-h-8))+'px';
 };
 chooser.addEventListener('toggle',()=>{
  if(chooser.open){if(!menu.matches(':popover-open'))menu.showPopover();place();}
  else if(menu.matches(':popover-open'))menu.hidePopover();
 });
 menu.addEventListener('toggle',e=>{if(e.newState==='closed')chooser.open=false;});
 addEventListener('resize',place);addEventListener('scroll',place,{passive:true});
})();

/* Short, one-shot accents on the existing reading surfaces. */
(() => {
  const install = () => {
    
    const main = document.querySelector('main');
    if (!main || !window.IntersectionObserver || !Element.prototype.animate) return;

    const observed = new Map();
    const seen = new Set();
    const groups = [["rule",".page-title, .file-section > h2, .hero-document .document-top"],["label",".document-top > :is(span,small), .page-title > small, .file-section > h2 > small"]];
    const routeKey = host => host.closest('.view')?.id || 'home';
    const ease = 'cubic-bezier(.222,.614,.363,1)';

    function play(element, frames, duration, delay, kind) {
      if (document.hidden) return;
      const animation = element.animate(frames, { duration, delay, easing: ease, fill: 'backwards' });
      animation.id = 'chapter-accent-' + kind;
    }

    function line(host) {
      const rule = document.createElement('span');
      rule.setAttribute('aria-hidden', 'true');
      rule.setAttribute('data-chapter-accent-line', '');
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      Object.assign(rule.style, {
        position: 'absolute', display: 'block', insetInlineStart: '0',
        insetBlockEnd: '-1px', inlineSize: 'min(42px, 16%)', blockSize: '2px',
        background: 'var(--red)', pointerEvents: 'none', transformOrigin: 'left center'
      });
      host.append(rule);
      return rule;
    }

    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      visible.forEach((entry, index) => {
        const host = entry.target;
        const record = observed.get(host);
        if (!record) return;
        observer.unobserve(host);
        observed.delete(host);
        const first = !seen.has(record.key);
        seen.add(record.key);
        const delay = Math.min(index * 38, 114);
        if (record.kind === 'rule') {
          const rule = line(host);
          if (first) play(rule, [
            { inlineSize: '0%' },
            { inlineSize: '100%', offset: .5 },
            { inlineSize: 'min(42px, 16%)' }
          ], 1100, delay + 160, 'rule');
          return;
        }
        if (!first) return;
        if (record.kind === 'card') {
          play(host, [{ opacity: .76, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], 245, delay + 48, 'card');
        } else {
          play(host, [{ opacity: .58 }, { opacity: 1 }], 190, delay + 55, 'label');
        }
      });
    }, { root: null, rootMargin: '0px 0px -8% 0px', threshold: .03 });

    const registered = new WeakSet();
    function scan() {
      for (const host of observed.keys()) {
        if (host.isConnected) continue;
        observer.unobserve(host);
        observed.delete(host);
      }
      for (const [kind, selector] of groups) {
        const counts = new Map();
        main.querySelectorAll(selector).forEach(host => {
          const route = routeKey(host);
          const index = counts.get(route) || 0;
          counts.set(route, index + 1);
          if (registered.has(host) || host.closest('a,button,summary,[role="button"]')) return;
          if (kind === 'card' && host.querySelector('a,button,summary,[role="button"],[tabindex],[data-image-viewer]')) return;
          registered.add(host);
          observed.set(host, { kind, key: route + ':' + kind + ':' + index });
          observer.observe(host);
        });
      }
    }

    scan();
    new MutationObserver(changes => {
      if (changes.some(change => [...change.addedNodes, ...change.removedNodes]
        .some(node => node.nodeType === 1 && !node.hasAttribute('data-chapter-accent-line')))) scan();
    }).observe(main, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, { once: true });
  else install();
})();
