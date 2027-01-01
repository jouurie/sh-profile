/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* Keep the same character order on every introduction site. */
(() => {
  
  const header = document.querySelector('.site-header');
  const menu = header?.querySelector('.character-switcher');
  if (!menu) return;
  const trigger = menu.querySelector('summary');
  document.addEventListener('click', event => { if (!menu.contains(event.target)) menu.open = false; });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && menu.open) { menu.open = false; trigger.focus(); } });
  const nav=header.querySelector('nav');
  if(nav){
    const rail=nav.closest('.sh-nav-rail');
    if (!rail) return;
    const [before, after] = rail.querySelectorAll('.sh-nav-arrow');
    const items = [...nav.querySelectorAll('a')];
    const mobile = matchMedia('(max-width: 800px)');
    let layout = '';
    function update() {
      const overflow = nav.scrollWidth > nav.clientWidth + 1;
      rail.classList.toggle('has-overflow', overflow);
      before.setAttribute('aria-disabled', String(!overflow || nav.scrollLeft <= 1));
      after.setAttribute('aria-disabled', String(!overflow || nav.scrollLeft >= nav.scrollWidth - nav.clientWidth - 1));
    }
    const stopsOf = () => [...nav.children].map(group => group.offsetLeft - nav.firstElementChild.offsetLeft);
    function move(event, direction) {
      event.preventDefault();
      if (event.currentTarget.getAttribute('aria-disabled') === 'true') return;
      const stops = stopsOf();
      const target = direction > 0 ? stops.find(left => left > nav.scrollLeft + 1) : stops.findLast(left => left < nav.scrollLeft - 1);
      if (target !== undefined) window.SHMotion.glide(nav, 'scrollLeft', target);
    }
    function reflow() {
      if (!mobile.matches) { update(); return; }
      const gap = parseFloat(getComputedStyle(nav.firstElementChild).columnGap) || 16;
      const widths = items.map(item => item.getBoundingClientRect().width);
      const total = widths.reduce((sum, width) => sum + width, 0) + gap * (items.length - 1);
      const overflow = total > rail.clientWidth;
      rail.classList.toggle('has-overflow', overflow);
      rail.classList.add('is-enhanced');
      const available = nav.clientWidth;
      const pages = [[]];
      let used = 0;
      items.forEach((item, index) => {
        let group = pages.at(-1);
        if (group.length && used + gap + widths[index] > available + .5) {
          group = [];
          pages.push(group);
          used = 0;
        }
        used += widths[index] + (group.length ? gap : 0);
        group.push(item);
      });
      for (let index = pages.length - 1; index > 0; index--) {
        const group = pages[index], previous = pages[index - 1];
        const canBalance = () => group.length + 1 < previous.length ||
          (group.length === 1 && pages.length > 2 && previous.length > 1);
        const groupWidth = () => group.reduce((sum, item) => sum + widths[items.indexOf(item)], 0) + gap * group.length;
        while (canBalance() && groupWidth() + widths[items.indexOf(previous.at(-1))] <= available + .5) {
          group.unshift(previous.pop());
        }
      }
      const next = pages.map(group => group.length).join(',');
      if (layout !== next) {
        layout = next;
        const groups = pages.map((links, index) => {
          const group = document.createElement('div');
          group.className = 'sh-nav-group';
          if (!index) group.id = 'sh-nav-first';
          else if (index === pages.length - 1) group.id = 'sh-nav-last';
          group.append(...links);
          return group;
        });
        nav.replaceChildren(...groups);
      }
      // 화면 크기가 바뀌면 묶음 너비도 바뀌므로, 묶음 수가 같아도 현재 메뉴가 든 묶음으로 다시 맞춘다
      const active = nav.querySelector('[aria-current="page"]')?.closest('.sh-nav-group');
      if (active) nav.scrollTo({left: active.offsetLeft - nav.firstElementChild.offsetLeft, behavior:'instant'});
      update();
    }
    before.addEventListener('click', event => move(event, -1));
    after.addEventListener('click', event => move(event, 1));
    nav.addEventListener('scroll', update, {passive:true});
    new ResizeObserver(reflow).observe(rail);
    mobile.addEventListener('change', reflow);
    // 높이만 바뀔 때는 묶음 중간에 멈춘 경우만 되돌린다. 직접 넘겨 본 묶음은 그대로 둔다
    addEventListener('resize', () => requestAnimationFrame(() => {
      if (mobile.matches && !stopsOf().some(left => Math.abs(left - nav.scrollLeft) < 2)) reflow();
    }));
    window.shHeaderReflow = reflow;
    document.fonts.ready.then(reflow);
    reflow();
  }
})();
(async () => {
  // The fixed bar stays on every view, so it asks for each face early. Sliced
  // faces need every letter the page can show, not a sample word.
  async function prepareType() {
    await Promise.all([...document.querySelectorAll('link.type-face')].map(link =>
      link.media === 'all' || new Promise(done => {
        link.addEventListener('load', done, { once:true });
        link.addEventListener('error', done, { once:true });
      })));
    const letters = [...new Set(document.body.textContent)].join('');
    await Promise.allSettled(['400 16px "Noto Sans KR"','700 16px "Noto Sans KR"','400 16px "Song Myung"','400 16px "Nanum Pen Script"'].map(face => document.fonts.load(face, letters)));
  }
  await prepareType();
  window.shHeaderReflow?.();
})();
