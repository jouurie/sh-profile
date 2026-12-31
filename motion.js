/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* Touchable cards, hearts, the record and scroll-linked details. */
(() => {
  'use strict';
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const root = document.documentElement;
  const $ = selector => document.querySelector(selector);
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

  /* Hearts leave the touched point and fall. */
  const heartShape = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 35 4 19C-5 5 13 0 20 12 27 0 45 5 36 19Z"/></svg>';
  function hearts(x, y, count = 10) {
    if (!root.animate) return;
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('span');
      const angle = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.5, reach = 80 + Math.random() * 150, size = 12 + Math.random() * 22;
      const dx = Math.cos(angle) * reach, dy = Math.sin(angle) * reach, turn = (Math.random() - .5) * 260;
      piece.className = 'sh-heart-piece' + (i % 4 === 3 ? ' is-ink' : '');
      piece.setAttribute('aria-hidden', 'true');
      piece.innerHTML = heartShape;
      Object.assign(piece.style, { left: x - size / 2 + 'px', top: y - size / 2 + 'px', width: size + 'px', height: size + 'px' });
      document.body.append(piece);
      const flight = piece.animate([
        { transform: 'translate(0,0) scale(.2)', opacity: 1, easing: 'cubic-bezier(.102,.802,.303,1)' },
        { transform: `translate(${dx}px,${dy}px) rotate(${turn * .6}deg) scale(1)`, opacity: 1, offset: .5, easing: 'cubic-bezier(.503,0,.901,.602)' },
        { transform: `translate(${dx * 1.25}px,${dy + 190}px) rotate(${turn}deg) scale(.7)`, opacity: 0 }
      ], { duration: 900 + Math.random() * 500 });
      flight.onfinish = flight.oncancel = () => piece.remove();
    }
  }
  /* Chrome turns behavior: 'smooth' into a jump while the OS animation setting is off, so scrolling is stepped here. */
  const glides = new WeakMap();
  function glide(scroller, axis, target) {
    glides.get(scroller)?.();
    const max = axis === 'scrollTop' ? scroller.scrollHeight - scroller.clientHeight : scroller.scrollWidth - scroller.clientWidth;
    const from = scroller[axis], distance = clamp(target, 0, max) - from;
    if (Math.abs(distance) < 1) return;
    const duration = Math.min(820, 360 + Math.abs(distance) * .16), start = performance.now(), snap = scroller.style.scrollSnapType;
    const stops = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    let frame = 0;
    const stop = () => {
      cancelAnimationFrame(frame);
      scroller.style.scrollSnapType = snap;
      stops.forEach(type => removeEventListener(type, stop, true));
      document.removeEventListener('sh:viewchange', stop);
      glides.delete(scroller);
    };
    const step = now => {
      const t = clamp((now - start) / duration, 0, 1);
      scroller[axis] = from + distance * (1 - (1 - t) ** 4);
      if (t < 1) frame = requestAnimationFrame(step); else stop();
    };
    glides.set(scroller, stop);
    scroller.style.scrollSnapType = 'none';
    stops.forEach(type => addEventListener(type, stop, { capture: true, passive: true }));
    document.addEventListener('sh:viewchange', stop);
    frame = requestAnimationFrame(step);
  }
  window.SHMotion = { hearts, glide };

  /* Cards lean toward the pointer and throw the heart's hard shadow. */
  const cards = [['.opening', 9], ['.person', 7], ['.profile-photo', 9], ['.record-sleeve', 9]];
  let card = null, frame = 0;
  const lean = { x: 0, y: 0 }, goal = { x: 0, y: 0 };
  function drawCard() {
    frame = 0;
    if (!card) return;
    lean.x += (goal.x - lean.x) * .36;
    lean.y += (goal.y - lean.y) * .36;
    const max = card.max;
    card.element.style.transform = `perspective(900px) rotateX(${(-lean.y * max).toFixed(2)}deg) rotateY(${(lean.x * max).toFixed(2)}deg)`;
    card.element.style.setProperty('--pan-x', (-lean.x * 5).toFixed(2) + '%');
    card.element.style.setProperty('--pan-y', (-lean.y * 5).toFixed(2) + '%');
    card.element.style.boxShadow = `${(-lean.x * 12).toFixed(1)}px ${(10 - lean.y * 6).toFixed(1)}px 0 var(--red)`;
    if (Math.abs(goal.x - lean.x) + Math.abs(goal.y - lean.y) > .004) frame = requestAnimationFrame(drawCard);
  }
  function dropCard() {
    if (!card) return;
    cancelAnimationFrame(frame);
    frame = 0;
    const { element } = card, from = { transform: element.style.transform, boxShadow: element.style.boxShadow };
    card = null;
    lean.x = lean.y = goal.x = goal.y = 0;
    for (const name of ['transform', 'box-shadow', '--pan-x', '--pan-y']) element.style.removeProperty(name);
    element.animate([from, { transform: 'none', boxShadow: '0 0 0 var(--red)' }], { duration: 419, easing: 'cubic-bezier(.303,1.601,.502,1)' });
  }
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !hover.matches) return;
    const x = event.clientX + scrollX, y = event.clientY + scrollY;
    // 기울면 가장자리가 물러난다. 눕기 전 자리 안에 있는 동안은 그 카드를 계속 잡아, 끝에서 떨지 않게 한다.
    const inRest = card && x >= card.rest.left && x <= card.rest.right && y >= card.rest.top && y <= card.rest.bottom && !event.target.closest?.('dialog, [popover]');
    let found = inRest ? card : null;
    if (!found) for (const [selector, max] of cards) {
      const element = event.target.closest?.(selector);
      if (!element) continue;
      const box = element.getBoundingClientRect();
      found = { element, max, rest: { left: box.left + scrollX, right: box.right + scrollX, top: box.top + scrollY, bottom: box.bottom + scrollY } };
      break;
    }
    if (found?.element !== card?.element) {
      dropCard();
      card = found;
      if (card?.element.matches('.person')) hop(card.element);
    }
    if (!card) return;
    const { rest } = card;
    goal.x = clamp(((x - rest.left) / (rest.right - rest.left) - .5) * 2, -1, 1);
    goal.y = clamp(((y - rest.top) / (rest.bottom - rest.top) - .5) * 2, -1, 1);
    if (!frame) frame = requestAnimationFrame(drawCard);
  }, { passive: true });
  root.addEventListener('pointerleave', dropCard);
  window.addEventListener('blur', dropCard);
  document.addEventListener('sh:viewchange', dropCard);

  function hop(person) {
    person.querySelector('.person-mark img')?.animate([
      { translate: '0 0', rotate: '0deg' }, { translate: '0 4px', offset: .16 },
      { translate: '0 -22px', rotate: '-9deg', offset: .42 }, { translate: '0 3px', rotate: '5deg', offset: .7 },
      { translate: '0 0', rotate: '0deg' }
    ], { duration: 618, easing: 'ease-out', composite: 'add' });
  }
  document.addEventListener('click', event => {
    const person = event.target.closest?.('.person');
    if (person) hop(person);
    const copy = event.target.closest?.('.copy-button');
    if (copy) copy.animate([{ translate: '0 0' }, { translate: '0 -9px', offset: .35 }, { translate: '0 4px', offset: .66 }, { translate: '0 0' }], { duration: 419, easing: 'ease-out' });
    const topic = event.target.closest?.('#guide-tabs button');
    if (topic) topic.animate([{ translate: '0 0' }, { translate: '14px 0' }, { translate: '-3px 0' }, { translate: '0 0' }], { duration: 379, easing: 'ease-out' });
  });

  /* The record can be spun by hand, and changes over when the track does. */
  const disc = $('.record-disc');
  if (disc) {
    let turn = 0, speed = 0, spin = 0, grip = null, last = 0;
    const angleAt = event => {
      const box = disc.getBoundingClientRect();
      return Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180 / Math.PI;
    };
    const draw = () => { disc.style.rotate = turn.toFixed(2) + 'deg'; };
    function coast(now) {
      const time = Math.min(.04, (now - last) / 1000);
      last = now;
      turn += speed * time;
      speed *= Math.exp(-1.5 * time);
      draw();
      spin = Math.abs(speed) > 4 ? requestAnimationFrame(coast) : 0;
    }
    function push(value) {
      speed = clamp(value, -2200, 2200);
      last = performance.now();
      cancelAnimationFrame(spin);
      spin = requestAnimationFrame(coast);
    }
    disc.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      cancelAnimationFrame(spin);
      grip = { id: event.pointerId, angle: angleAt(event), at: event.timeStamp, moved: 0 };
      speed = 0;
      disc.setPointerCapture?.(event.pointerId);
      disc.classList.add('is-held');
    });
    disc.addEventListener('pointermove', event => {
      if (grip?.id !== event.pointerId) return;
      const angle = angleAt(event), step = ((angle - grip.angle + 540) % 360) - 180, time = Math.max(8, event.timeStamp - grip.at) / 1000;
      turn += step;
      speed = speed * .5 + step / time * .5;
      grip.angle = angle; grip.at = event.timeStamp; grip.moved += Math.abs(step);
      draw();
    });
    const release = event => {
      if (grip?.id !== event.pointerId) return;
      const tapped = grip.moved < 3, rested = grip.at;
      grip = null;
      disc.classList.remove('is-held');
      push(event.type !== 'pointerup' ? 0 : tapped ? 900 : event.timeStamp - rested > 90 ? 0 : speed);
    };
    disc.addEventListener('pointerup', release);
    disc.addEventListener('pointercancel', release);

    const number = $('#track-number'), info = $('#track-title')?.parentElement;
    let order = Number(number?.textContent) || 1;
    if (number) new MutationObserver(() => {
      const next = Number(number.textContent), way = next >= order ? 1 : -1;
      if (next === order) return;
      order = next;
      disc.animate([
        { translate: '0 0' }, { translate: `${way * -135}% 0`, offset: .4, easing: 'steps(1)' },
        { translate: `${way * 135}% 0`, offset: .41, easing: 'cubic-bezier(.163,1,.304,1)' }, { translate: '0 0' }
      ], { duration: 757, easing: 'cubic-bezier(.601,0,.901,.404)' });
      push(way * 700);
      [number, info].forEach((element, index) => element?.animate([{ opacity: 0, translate: `${way * 48}px 0` }, { opacity: 1, offset: .15 }, { opacity: 1, translate: '0 0' }], { duration: 457, delay: index * 23, fill: 'backwards', easing: 'cubic-bezier(.163,1,.304,1)' }));
    }).observe(number, { childList: true, characterData: true, subtree: true });
  }

  /* Scroll moves the header rule, the heart on the reading thread and the framed views. */
  const header = $('.site-header'), copy = $('#intro-copy');
  let queued = false;
  function readScroll() {
    queued = false;
    const range = root.scrollHeight - innerHeight;
    header?.style.setProperty('--sh-read', range > 40 ? clamp(scrollY / range, 0, 1).toFixed(4) : '0');
    if (copy?.offsetParent) {
      const box = copy.getBoundingClientRect();
      if (box.top < innerHeight && box.bottom > 0) copy.style.setProperty('--sh-thread', (4 + clamp((innerHeight * .62 - box.top) / box.height, 0, 1) * 92).toFixed(2) + '%');
    }
    document.querySelectorAll('.view:not([hidden]) .world-art img').forEach(image => {
      const box = image.parentElement.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      const top = box.top + scrollY, start = Math.max(0, top - innerHeight);
      const passed = clamp((scrollY - start) / (top + box.height - start), 0, 1);
      image.style.objectPosition = `center ${(100 - passed * 70).toFixed(1)}%`;
    });
  }
  function queueScroll() { if (!queued) { queued = true; requestAnimationFrame(readScroll); } }
  addEventListener('scroll', queueScroll, { passive: true });
  addEventListener('resize', queueScroll, { passive: true });
  document.addEventListener('sh:viewchange', () => {
    queueScroll();
    $('.site-header .brand svg')?.animate([{ translate: '0 0' }, { translate: '0 -9px' }, { translate: '0 3px' }, { translate: '0 -4px' }, { translate: '0 0' }], { duration: 618, easing: 'ease-out' });
  });
  queueScroll();
})();
