/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
(() => {
  'use strict';

  const home = document.querySelector('#home');
  if (!home) return;

  const hero = home.querySelector('.hero');
  const art = home.querySelector('.hero-art');
  const portrait = art.querySelector('img');
  const heart = art.querySelector('.heart-outline');
  const heartPath = heart.querySelector('path');
  const note = art.querySelector('.hand-note');
  const stamp = art.querySelector('.stamp');
  const approval = home.querySelector('.approval');
  const rows = [...approval.querySelectorAll('dd')];
  const tags = [...home.querySelectorAll('.tags .tag-row > span')];
  const paragraphs = [...home.querySelectorAll('#intro-copy > p')];
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const visitKey = 'sh-home-last-visit-v1';
  const timers = new Set();
  const animations = new Map();
  const page = home.querySelector('.hero-document');
  const burst = (x, y, count) => window.SHMotion?.hearts(x, y, count);
  let responseTimer, responseAnimation, meterFrame, selectionTimer, noteOpen = false;
  let selected = null, noteTarget = null, stampState = 0;
  let patronTaps = 0, heartTaps = 0, homeActive = false, interactedSinceEntry = false;
  let touch = null, suppressedControl = null, ignoreClickUntil = 0;
  let hoverHeart = false;

  // Coarse hit mask from the alpha of the unchanged 832×1216 portrait. The
  // transparent part of the original <img> must not swallow the heart click.
  const portraitMask = [
    '00000000000001111000000000000000','00000000000111111110000000000000','00000000001111111110000000000000','00000000011111111111000000000000',
    '00000000111111111111000000000000','00000000011111111110000000000000','00000000011111111110000000000000','00000000001111111110000000000000',
    '00000000011111111111000000000000','00000000011111111111000000000000','00000000111111111111000000000000','00000000111100111111100000000000',
    '00000001111100011111111000000000','00000001111000111111111111000000','00000001110011111111111111111000','00000011111111111111111111111000',
    '00000111111111111111111111111100','00001111111111111111111111111100','00001111111111111111111111111100','00011111111111111111111111111100',
    '00011111111111111111111111111100','00111111111111111111111111111100','01111111111111111111111111111110','01111111111111111111111111111110',
    '01111111111111111111111111111110','11111111111111111111111111111110','11111111111111111111111111111110','11111110111111111111111111111110',
    '11111100011111111111111111111110','11111000011111111111111101111111','01100000011111111111111000111111','00000000011111111111110000111111',
    '00000000011111111111110000111111','00000000111111111111110001111111','00000000111111111111110001111111','00000001111111111111110011111110',
    '00000001111111111111111111111100','00000001111111111111111111111100','00000011111111111111111111111000','00000011111111111111111111110000',
    '00000011111111111111111111110000','00000111111111111111111111100000','00000111111111111111111111100000','00000111111111111111111111000000',
    '00000111111111111111111110000000','00000111111111111111111000000000','00000011111111111111111000000000','00000011111111111111110000000000'
  ];

  function after(callback, delay) {
    const timer = setTimeout(() => { timers.delete(timer); callback(); }, delay);
    timers.add(timer);
    return timer;
  }

  function cancel(timer) {
    clearTimeout(timer);
    timers.delete(timer);
  }

  function active() { return homeActive && !home.hidden && !document.hidden; }

  function mark(element, kind, label) {
    element.dataset.shHomeControl = kind;
    element.setAttribute('role', 'button');
    element.setAttribute('tabindex', '0');
    if (label) element.setAttribute('aria-label', label);
  }

  function sound(kind, event) {
    if (event?.isTrusted && active()) window.SHMenuSound?.playHome?.(kind);
  }

  function animate(element, frames, duration, easing = 'cubic-bezier(.222,.722,.321,1)') {
    if (!active() || !element.animate) return;
    animations.get(element)?.cancel();
    // 그림들은 포인터를 따라 translate로 밀려 있다. 누름 이동은 그 자리에 더해서, 되돌아갈 때 튀지 않게 한다.
    const moves = frames.some(frame => frame.translate) && !frames.some(frame => 'opacity' in frame || 'clipPath' in frame);
    const animation = element.animate(frames, { duration, easing, composite: moves ? 'add' : 'replace' });
    animations.set(element, animation);
    animation.onfinish = animation.oncancel = () => {
      if (animations.get(element) === animation) animations.delete(element);
    };
  }

  const response = document.createElement('div');
  response.className = 'sh-home-response';
  response.setAttribute('role', 'status');
  response.setAttribute('aria-live', 'polite');
  response.hidden = true;
  art.append(response);

  function clearResponse() {
    cancel(responseTimer);
    cancelAnimationFrame(meterFrame);
    responseAnimation?.cancel();
    responseAnimation = null;
    response.hidden = true;
    response.textContent = '';
    delete response.dataset.kind;
    note.querySelector('.sh-home-note-back')?.remove();
    noteOpen = false;
    note.setAttribute('aria-pressed', 'false');
    note.setAttribute('aria-label', '저녁 예약 메모, 추신 보기');
    syncPopupState();
  }

  function showResponse(text, kind = 'portrait', duration = 3500) {
    if (!active()) return;
    clearResponse();
    response.textContent = text;
    response.dataset.kind = kind;
    response.hidden = false;
    syncPopupState();
    if (response.animate) {
      responseAnimation = response.animate([{ opacity: 0, scale: '.6', rotate: '-7deg', translate: '0 26px' }, { opacity: 1, scale: '1.05', rotate: '2deg', translate: '0 -4px', offset: .6 }, { opacity: 1, scale: '1', rotate: '0deg', translate: '0 0' }], { duration: 379, easing: 'ease-out' });
    }
    responseTimer = after(clearResponse, duration);
  }

  function clearSelection() {
    cancel(selectionTimer);
    selected?.classList.remove('sh-home-selected');
    selected?.classList.remove('sh-home-bookmark');
    selected = null;
  }

  function selectTemporarily(element, className, time) {
    clearSelection();
    selected = element;
    element.classList.add(className);
    selectionTimer = after(clearSelection, time);
  }

  const stampOriginal = { title: stamp.querySelector('span').textContent, label: stamp.querySelector('small').textContent };
  const stampComment = document.createElement('span');
  stampComment.className = 'sh-home-stamp-comment';
  stampComment.setAttribute('role', 'status');
  stampComment.hidden = true;
  art.append(stampComment);

  function syncPopupState() {
    art.classList.toggle('sh-home-popup-active', !response.hidden || !stampComment.hidden);
  }

  function updateStamp() {
    const states = [
      [stampOriginal.title, stampOriginal.label, '', ''],
      ['REJECTED', '퇴근 반려', '사유: 전무이사 저녁 식사 동석 건 미결', 'rejected'],
      ['APPROVED', '사심 승인', '비고: …업무상 꼭 필요한 귀가 에스코트입니다.', 'personal']
    ];
    const [title, label, comment, name] = states[stampState];
    stamp.querySelector('span').textContent = title;
    stamp.querySelector('small').textContent = label;
    stampComment.textContent = comment;
    stampComment.hidden = !comment;
    syncPopupState();
    if (name) stamp.dataset.shStampState = name;
    else delete stamp.dataset.shStampState;
    stamp.setAttribute('aria-label', `${label} 도장, 다음 상태로 전환`);
  }

  function clearMarginNote() {
    if (!noteTarget) return;
    noteTarget.querySelector('.sh-home-margin-note')?.remove();
    noteTarget.setAttribute('aria-pressed', 'false');
    noteTarget = null;
  }

  function portraitPoint(event) {
    const r = portrait.getBoundingClientRect();
    const w = portrait.naturalWidth || 832, h = portrait.naturalHeight || 1216;
    const scale = Math.max(r.width / w, r.height / h);
    const x = (event.clientX - r.left + (w * scale - r.width) / 2) / (w * scale);
    const y = (event.clientY - r.top) / (h * scale);
    const row = portraitMask[Math.floor(y * portraitMask.length)];
    return { x, y, painted: row?.[Math.floor(x * 32)] === '1' };
  }

  function onHeartPath(event) {
    const matrix = heartPath.getScreenCTM();
    if (!matrix || typeof heartPath.isPointInFill !== 'function') return false;
    const local = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    return heartPath.isPointInFill(local) || heartPath.isPointInStroke(local);
  }

  function artAction(event, control) {
    if (control === heart) return 'heart';
    if (control !== portrait) return null;
    if (event.type === 'click' && event.detail === 0) return 'portrait';
    const hit = portraitPoint(event);
    if (hit.painted) return 'portrait';
    return onHeartPath(event) ? 'heart' : null;
  }

  const tagLines = {
    '현대': '현대인이면 퇴근 뒤 일정도 다 확인해야 하는 것 아닙니까.',
    'HL': '…그런 관계로 분류하는 겁니까. 아직 결재하지 않았습니다.',
    'BL': '인사 기록과는 별개입니다. 궁금하시면 제게 물으시죠.',
    '1:1': '일대일 면담 일정입니다. 다른 참석자는 없습니다.',
    '오피스': '사내 연애요? …전 업무 지시만 했습니다만.',
    '로맨틱 코미디': '웃으십시오. 제가 웃기려던 것은 아닙니다만.',
    '일상': '저녁 시간은 비워 두십시오. 그것도 일정입니다.',
    '상사/비서': '업무 담당자는 한 분이면 됩니다. 당신이면 충분합니다.',
    '외사랑': '업무상 관심이라고 했습니다. …정정할 필요 없죠?',
    '츤데레': '별말씀을. 그냥 지나가다 생각난 것뿐입니다.',
    '허당': '…방금 것은 못 보신 겁니다.',
    '워커홀릭': '일은 끝났습니다. 이제 다른 일정이 남았습니다.'
  };

  const marginLines = [
    '비서실 메모: 성실함은 인정.', '인사기록: 특별 관리 대상.',
    '전무이사 해명: 업무상 필요한 식사.', '본인 진술: 우연입니다.',
    '비서실 실전 해석: 관심 맞음.'
  ];

  // 도장이 닿으면 서류가 덜컹한다. 자리만 흔들고 크기는 그대로다.
  const jolt = () => animate(page, [{ translate: '0 0' }, { translate: '0 7px' }, { translate: '-4px -4px' }, { translate: '3px 3px' }, { translate: '0 0' }], 300, 'linear');

  function centre(element, event) {
    if (event?.detail > 0) return [event.clientX, event.clientY];
    const r = element.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height * .4];
  }

  function portraitReaction(event) {
    patronTaps += 1;
    const point = event?.detail > 0 ? portraitPoint(event) : { y: .25, x: .5 };
    let line;
    if (patronTaps >= 5) {
      line = '…자꾸 그렇게 건드리시면, 오늘 진짜 집에 안 보내드립니다.';
      animate(heart, [{ translate: '0 0' }, { translate: '0 6px' }, { translate: '0 -4px' }, { translate: '0 0' }], 640);
      jolt();
      burst(...centre(portrait, event), 16);
      sound('heart', event);
    } else if (patronTaps >= 3) {
      line = '…업무에만 집중하라고 했을 텐데요. 제가 먼저 흔들리게 하시네요.';
      sound('fabric', event);
    } else {
      line = point.y < .28 ? '…업무 시간입니다. 시선이 너무 가까운 것 같습니다만.'
        : point.y < .56 ? '넥타이가 비뚤어졌습니까? …직접 고쳐주실 거 아니면 거리를 두시죠.'
        : '…손은 왜 잡으십니까. 차는 제가 준비했습니다.';
      sound('fabric', event);
    }
    animate(portrait, patronTaps >= 3
      ? [{ translate: '0 0' }, { translate: '-6px 0' }, { translate: '5px 0' }, { translate: '-2px 0' }, { translate: '0 0' }]
      : [{ translate: '0 0' }, { translate: '0 5px' }, { translate: '0 0' }], 460);
    showResponse(line);
  }

  function heartReaction(event, longPress = false) {
    heartTaps += 1;
    const sincere = longPress || heartTaps % 3 === 0;
    animate(heart, [{ translate: '0 0' }, { translate: '0 6px' }, { translate: '0 -4px' }, { translate: '0 0' }], 620);
    burst(...centre(heart, event), sincere ? 22 : 12);
    heart.querySelector('.sh-home-heart-ripple')?.remove();
    const ripple = heartPath.cloneNode(false);
    ripple.setAttribute('class', 'sh-home-heart-ripple');
    ripple.setAttribute('aria-hidden', 'true');
    heart.append(ripple);
    animate(ripple, [{ opacity: .9, scale: '1' }, { opacity: 0, scale: '1.5' }], 640);
    after(() => ripple.remove(), 660);
    if (sincere) showHeartMeter();
    else showResponse('…무슨 뜻입니까, 그 표시는.', 'heart', 1600);
    sound('heart', event);
  }

  function showHeartMeter() {
    clearResponse();
    response.dataset.kind = 'heart-meter';
    const label = document.createElement('span');
    label.className = 'sh-home-meter-label';
    label.textContent = '평정심';
    const number = document.createElement('strong');
    number.textContent = '98%';
    number.setAttribute('aria-hidden', 'true');
    label.append(number);
    const track = document.createElement('span');
    track.className = 'sh-home-meter-track';
    track.setAttribute('role', 'meter');
    track.setAttribute('aria-label', '평정심');
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', '100');
    track.setAttribute('aria-valuenow', '98');
    const fill = document.createElement('span');
    fill.className = 'sh-home-meter-fill';
    track.append(fill);
    const status = document.createElement('span');
    status.className = 'sh-home-meter-status';
    status.textContent = '…사심 감지 중';
    response.append(label, track, status);
    response.hidden = false;
    syncPopupState();
    const start = performance.now();
    function count(now) {
      if (response.hidden || response.dataset.kind !== 'heart-meter') return;
      const fraction = Math.min(1, (now - start) / 480);
      const value = Math.round(98 - 56 * fraction);
      number.textContent = `${value}%`;
      fill.style.transform = `scaleX(${value / 100})`;
      if (fraction < 1) meterFrame = requestAnimationFrame(count);
      else {
        track.setAttribute('aria-valuenow', '42');
        status.textContent = '…아니, 사심 감지됨.';
      }
    }
    meterFrame = requestAnimationFrame(count);
    responseTimer = after(clearResponse, 3000);
  }

  function stampReaction(event) {
    clearResponse();
    stampState = (stampState + 1) % 3;
    updateStamp();
    animate(stamp, [{ translate: '0 0', rotate: '0deg' }, { translate: '0 -26px', rotate: '-5deg', offset: .4, easing: 'ease-in' }, { translate: '0 5px', rotate: '0deg', offset: .66 }, { translate: '0 0', rotate: '0deg' }], 480);
    after(jolt, 300);
    sound('stamp', event);
  }

  function noteReaction(event) {
    if (noteOpen) { clearResponse(); return; }
    clearResponse();
    const back = document.createElement('span');
    back.className = 'sh-home-note-back';
    const read = document.createElement('small');
    read.textContent = '읽음 18:59 · 답장 기다리는 중…';
    back.append(read, document.createTextNode('P.S. 거절 사유서는 받지 않습니다.'));
    note.append(back);
    animate(note, [{ rotate: '1 0 0 -96deg' }, { rotate: '1 0 0 24deg', offset: .6 }, { rotate: '1 0 0 0deg' }], 520);
    noteOpen = true;
    note.setAttribute('aria-pressed', 'true');
    note.setAttribute('aria-label', '읽음 18:59, 답장 기다리는 중. P.S. 거절 사유서는 받지 않습니다. 다시 눌러 닫기');
    responseTimer = after(clearResponse, 5000);
    sound('paper', event);
  }

  function bannerReaction(control, event) {
    clearResponse();
    const target = paragraphs[[0, 2, 4][Number(control.dataset.shBannerIndex)]];
    if (!target) return;
    selectTemporarily(control, 'sh-home-selected', 2000);
    target.classList.add('sh-home-bookmark');
    after(() => animate(target, [{ translate: '0 0' }, { translate: '18px 0' }, { translate: '-5px 0' }, { translate: '0 0' }], 520), 420);
    after(() => target.classList.remove('sh-home-bookmark'), 2500);
    const place = target.getBoundingClientRect();
    window.SHMotion.glide(document.documentElement, 'scrollTop', scrollY + place.top - (innerHeight - place.height) / 2);
    sound('bookmark', event);
  }

  function paragraphReaction(control, event) {
    clearResponse();
    if (noteTarget === control) { clearMarginNote(); return; }
    clearMarginNote();
    const memo = document.createElement('span');
    memo.className = 'sh-home-margin-note';
    memo.textContent = `[${marginLines[paragraphs.indexOf(control)] || '비서실 참고 메모'}]`;
    control.append(memo);
    animate(memo, [{ clipPath: 'inset(-10% 100% -10% 0)', translate: '14px 0' }, { clipPath: 'inset(-10% 0 -10% 0)', translate: '0 0' }], 420);
    noteTarget = control;
    control.setAttribute('aria-pressed', 'true');
    sound('pen', event);
  }

  function activate(control, event, action) {
    if (!active()) return;
    interactedSinceEntry = true;
    const kind = action || control.dataset.shHomeControl;
    if (kind !== 'paragraph') clearMarginNote();
    if (kind !== 'note' && noteOpen) clearResponse();
    switch (kind) {
      case 'portrait': portraitReaction(event); break;
      case 'heart': heartReaction(event); break;
      case 'stamp': stampReaction(event); break;
      case 'note': noteReaction(event); break;
      case 'report':
        selectTemporarily(control, 'sh-home-selected', 3000);
        animate(control, [{ translate: '0 0' }, { translate: '16px 0' }, { translate: '-4px 0' }, { translate: '0 0' }], 420);
        showResponse(control === rows[0] ? '담당자 메모: 공과 사 구분 철저함. (본인 주장)' : '특별 관리 대상 — 야간 단독 퇴근 불허.', 'portrait', 3000);
        sound('pen', event);
        break;
      case 'tag':
        selectTemporarily(control, 'sh-home-selected', 3000);
        animate(control, [{ translate: '0 0' }, { translate: '0 4px' }, { translate: '0 -3px' }, { translate: '0 0' }], 460);
        showResponse(tagLines[control.textContent.trim()] || '업무상 확인했습니다.', 'portrait', 3000);
        sound('pen', event);
        break;
      case 'banner': bannerReaction(control, event); break;
      case 'paragraph': paragraphReaction(control, event); break;
    }
  }

  mark(portrait, 'portrait', '권세혁 일러스트, 반응 보기');
  heart.removeAttribute('aria-hidden');
  mark(heart, 'heart', '큰 하트, 반응 보기');
  mark(stamp, 'stamp', '업무상 관심 승인 도장, 상태 전환');
  mark(note, 'note', '저녁 예약 메모, 추신 보기');
  note.setAttribute('aria-pressed', 'false');
  rows.forEach(row => mark(row, 'report'));
  tags.forEach((tag, index) => { mark(tag, 'tag'); tag.style.setProperty('--tag-order', index); });
  paragraphs.forEach(p => { mark(p, 'paragraph'); p.setAttribute('aria-pressed', 'false'); });

  const banner = home.querySelector('.red-band > p');
  for (const button of banner.querySelectorAll('.sh-home-banner-hit')) {
    button.disabled = false;
    mark(button, 'banner', button.textContent);
  }

  home.addEventListener('click', event => {
    const control = event.target.closest('[data-sh-home-control]');
    if (!control) {
      clearMarginNote();
      if (noteOpen) clearResponse();
      return;
    }
    if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.detail > 0 && performance.now() < ignoreClickUntil && control === suppressedControl) return;
    const action = artAction(event, control);
    if (action) activate(control, event, action);
    else if (control !== portrait && control !== heart) activate(control, event);
  });

  home.addEventListener('keydown', event => {
    const control = event.target.closest('[data-sh-home-control]');
    if (event.key === 'Escape') {
      clearResponse(); clearSelection(); clearMarginNote();
      return;
    }
    if (!control || event.repeat || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    activate(control, event);
  });

  home.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch') return;
    const control = event.target.closest('[data-sh-home-control]');
    if (!control) return;
    const action = artAction(event, control);
    touch = { id: event.pointerId, x: event.clientX, y: event.clientY, control, timer: null, long: false };
    if (action === 'heart') touch.timer = after(() => {
      if (!touch || !active()) return;
      touch.long = true;
      suppressedControl = control;
      ignoreClickUntil = performance.now() + 900;
      heartReaction(event, true);
    }, 450);
  }, { passive: true });

  function finishTouch(event, cancelled) {
    if (!touch || touch.id !== event.pointerId) return;
    cancel(touch.timer);
    if (cancelled || touch.long) {
      suppressedControl = touch.control;
      ignoreClickUntil = performance.now() + 500;
    }
    touch = null;
  }

  home.addEventListener('pointermove', event => {
    if (touch?.id === event.pointerId && Math.hypot(event.clientX - touch.x, event.clientY - touch.y) > 10) finishTouch(event, true);
  }, { passive: true });
  window.addEventListener('pointerup', event => finishTouch(event, false), { passive: true });
  window.addEventListener('pointercancel', event => finishTouch(event, true), { passive: true });

  // The art follows the pointer (or the scroll on touch) with a little weight.
  const drift = { x: 0, y: 0, shift: 0, drop: 0 }, aim = { x: 0, y: 0, shift: 0, drop: 0 };
  let driftFrame = 0;

  function drawDrift() {
    art.style.setProperty('--sh-home-x', `${drift.x.toFixed(2)}px`);
    art.style.setProperty('--sh-home-y', `${drift.y.toFixed(2)}px`);
    art.style.setProperty('--sh-home-shift', `${drift.shift.toFixed(2)}px`);
    art.style.setProperty('--sh-home-drop', `${drift.drop.toFixed(2)}px`);
  }

  function stepDrift() {
    let moving = false;
    for (const key in drift) {
      drift[key] += (aim[key] - drift[key]) * .13;
      if (Math.abs(aim[key] - drift[key]) < .04) drift[key] = aim[key];
      else moving = true;
    }
    drawDrift();
    driftFrame = moving ? requestAnimationFrame(stepDrift) : 0;
  }

  function moveArt(next) {
    Object.assign(aim, next);
    if (!driftFrame) driftFrame = requestAnimationFrame(stepDrift);
  }

  function clearParallax() {
    art.classList.remove('sh-home-parallax');
    heart.classList.remove('sh-home-heart-hover');
    hoverHeart = false;
    moveArt({ x: 0, y: 0, shift: 0 });
  }

  function resetArt() {
    cancelAnimationFrame(driftFrame);
    driftFrame = 0;
    for (const key in drift) drift[key] = aim[key] = 0;
    for (const name of ['x', 'y', 'shift', 'drop']) art.style.removeProperty(`--sh-home-${name}`);
  }

  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !finePointer.matches || !active()) return;
    const r = hero.getBoundingClientRect();
    moveArt({
      x: ((event.clientX - r.left) / r.width - .5) * 14,
      y: ((event.clientY - r.top) / r.height - .5) * 10,
      shift: 7
    });
    aim.drop = 5;
    art.classList.add('sh-home-parallax');
    const face = portrait.getBoundingClientRect();
    const gap = Math.hypot(event.clientX - face.left - face.width * .5, event.clientY - face.top - face.height * .3);
    feel(1 - Math.min(1, gap / (face.width * 1.3)));
    if (event.target === portrait || event.target === heart || event.target === heartPath) {
      const onHeart = artAction(event, event.target.closest('[data-sh-home-control]')) === 'heart';
      if (onHeart !== hoverHeart) {
        hoverHeart = onHeart;
        heart.classList.toggle('sh-home-heart-hover', onHeart);
      }
    } else if (hoverHeart) {
      hoverHeart = false;
      heart.classList.remove('sh-home-heart-hover');
    }
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { clearParallax(); followScroll(); }, { passive: true });

  function followScroll() {
    if (!active() || art.classList.contains('sh-home-parallax')) return;
    moveArt({ drop: Math.min(34, Math.max(0, window.scrollY) * .07) });
  }
  window.addEventListener('scroll', () => {
    if (!active()) return;
    followScroll();
    const r = art.getBoundingClientRect();
    if (r.bottom > 0) feel(1 - Math.min(1, Math.abs(r.top + r.height / 2 - innerHeight / 2) / innerHeight));
  }, { passive: true });

  // His pulse: the closer the pointer, the faster. It rests a few seconds after the last sign of you.
  let closeness = 0, feltUntil = 0, pulseTimer = null;
  function feel(near) {
    closeness = near;
    feltUntil = performance.now() + 4200;
    if (pulseTimer === null && active()) pulseTimer = after(pulse, 60);
  }
  function pulse() {
    pulseTimer = null;
    if (!active() || performance.now() > feltUntil) return;
    const force = 3 + closeness * 5, gap = 1150 - closeness * 640;
    if (!animations.has(heart)) {
      animate(heart, [
        { translate: '0 0' }, { translate: `0 ${-force}px`, offset: .2 }, { translate: `0 ${force * .3}px`, offset: .42 },
        { translate: `0 ${-force * .55}px`, offset: .6 }, { translate: '0 0' }
      ], Math.min(620, gap * .86), 'ease-out');
    }
    pulseTimer = after(pulse, gap);
  }

  // The note and the stamp can be picked up. Both spring back; the stamp leaves its mark where it lands.
  let held = null;
  const springs = new Map();
  function placeHeld(item) {
    item.element.style.setProperty('--drag-x', `${item.x.toFixed(1)}px`);
    item.element.style.setProperty('--drag-y', `${item.y.toFixed(1)}px`);
    item.element.style.setProperty('--drag-turn', `${Math.max(-28, Math.min(28, item.vx * .018)).toFixed(1)}deg`);
  }
  function clearHeld(element) {
    cancelAnimationFrame(springs.get(element)?.frame);
    springs.delete(element);
    element.classList.remove('is-held');
    for (const name of ['--drag-x', '--drag-y', '--drag-turn']) element.style.removeProperty(name);
  }
  function springHome(item) {
    springs.set(item.element, item);
    let last = performance.now();
    function step(now) {
      const time = Math.min(.032, (now - last) / 1000);
      last = now;
      item.vx += (-190 * item.x - 11 * item.vx) * time;
      item.vy += (-190 * item.y - 11 * item.vy) * time;
      item.x += item.vx * time;
      item.y += item.vy * time;
      if (Math.hypot(item.x, item.y) < .6 && Math.hypot(item.vx, item.vy) < 12) { clearHeld(item.element); return; }
      placeHeld(item);
      item.frame = requestAnimationFrame(step);
    }
    item.frame = requestAnimationFrame(step);
  }
  function leaveMark(event) {
    const box = hero.getBoundingClientRect(), size = stamp.offsetWidth;
    const old = hero.querySelectorAll('.sh-home-imprint');
    if (old.length > 3) old[0].remove();
    const mark = stamp.cloneNode(true);
    mark.className = 'stamp sh-home-imprint';
    for (const name of [...mark.getAttributeNames()]) if (!['class', 'data-sh-stamp-state'].includes(name)) mark.removeAttribute(name);
    mark.setAttribute('aria-hidden', 'true');
    Object.assign(mark.style, { left: `${event.clientX - box.left - size / 2}px`, top: `${event.clientY - box.top - size / 2}px`, bottom: 'auto' });
    hero.append(mark);
    mark.animate?.([{ scale: '1.3', opacity: 0 }, { scale: '1', opacity: .72 }], { duration: 126 });
    after(() => {
      const fade = mark.animate?.([{ opacity: .72 }, { opacity: 0 }], { duration: 896, fill: 'forwards' });
      if (fade) fade.onfinish = () => mark.remove(); else mark.remove();
    }, 4000);
    jolt();
    sound('stamp', event);
  }
  for (const element of [note, stamp]) {
    element.addEventListener('pointerdown', event => {
      if (event.button !== 0 || held) return;
      const rest = springs.get(element);
      cancelAnimationFrame(rest?.frame);
      held = { element, id: event.pointerId, startX: event.clientX - (rest?.x || 0), startY: event.clientY - (rest?.y || 0), fromX: event.clientX, fromY: event.clientY, x: rest?.x || 0, y: rest?.y || 0, vx: 0, vy: 0, at: event.timeStamp, moved: false };
    });
    element.addEventListener('pointermove', event => {
      if (held?.element !== element || held.id !== event.pointerId) return;
      if (!held.moved) {
        if (Math.hypot(event.clientX - held.fromX, event.clientY - held.fromY) < 7) return;
        held.moved = true;
        clearResponse();
        element.setPointerCapture?.(event.pointerId);
        element.classList.add('is-held');
        interactedSinceEntry = true;
      }
      const x = event.clientX - held.startX, y = event.clientY - held.startY, time = Math.max(8, event.timeStamp - held.at) / 1000;
      held.vx = held.vx * .6 + (x - held.x) / time * .4;
      held.vy = held.vy * .6 + (y - held.y) / time * .4;
      Object.assign(held, { x, y, at: event.timeStamp });
      placeHeld(held);
    });
    const drop = event => {
      if (held?.element !== element || held.id !== event.pointerId) return;
      const item = held;
      held = null;
      element.classList.remove('is-held');
      if (item.moved) {
        suppressedControl = element;
        ignoreClickUntil = performance.now() + 400;
        const limit = 2600;
        item.vx = Math.max(-limit, Math.min(limit, item.vx));
        item.vy = Math.max(-limit, Math.min(limit, item.vy));
        if (element === stamp && event.type === 'pointerup') { leaveMark(event); item.vx = item.vy = 0; }
      }
      if (item.moved || item.x || item.y) springHome(item);
    };
    element.addEventListener('pointerup', drop);
    element.addEventListener('pointercancel', drop);
  }

  const ctas = [...home.querySelectorAll('.hero-actions > .button, .hero-platform-chooser > summary')];
  ctas.forEach(link => {
    function hint() {
      link.classList.add('sh-home-cta-hint');
      showResponse(link.matches('summary') ? '…출근 준비 되셨습니까?' : '인사기록을 보시게요? 제가 직접 답해 드리겠습니다.', 'portrait', 1800);
    }
    function unhint() { link.classList.remove('sh-home-cta-hint'); }
    link.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') hint(); });
    link.addEventListener('pointerleave', unhint);
    link.addEventListener('focus', hint);
    link.addEventListener('blur', unhint);
    link.addEventListener('pointerdown', event => { if (event.pointerType === 'touch') hint(); }, { passive: true });
    link.addEventListener('pointerup', unhint, { passive: true });
    link.addEventListener('pointercancel', unhint, { passive: true });
  });

  home.querySelectorAll('.home-bottom a').forEach(link => {
    const text = link.querySelector('strong');
    const label = text.textContent;
    function hint() {
      if (text.querySelector('.sh-home-link-arrow')) return;
      const arrow = document.createElement('span');
      arrow.className = 'sh-home-link-arrow';
      arrow.textContent = label.slice(-1);
      text.replaceChildren(document.createTextNode(label.slice(0, -1)), arrow);
      animate(arrow, [{ translate: '0 0' }, { translate: '3px -2px' }, { translate: '0 0' }], 180);
      after(() => { text.textContent = label; }, 190);
    }
    link.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') hint(); });
    link.addEventListener('focus', hint);
    link.addEventListener('pointerdown', event => { if (event.pointerType === 'touch') hint(); }, { passive: true });
  });

  let firstLocalVisit = true;
  try { firstLocalVisit = !localStorage.getItem(visitKey); } catch { /* private storage may be unavailable */ }
  let hasVisited = false;

  function entry() {
    homeActive = true;
    interactedSinceEntry = false;
    patronTaps = heartTaps = 0;
    stampState = 0;
    updateStamp();
    const returning = hasVisited || !firstLocalVisit;
    hasVisited = true;
    try { localStorage.setItem(visitKey, new Date().toISOString()); } catch { /* storage is optional */ }
    // The entrance itself is CSS and replays with the view; a late portrait gets its own rise.
    if (!portrait.complete) portrait.addEventListener('load', () => animate(portrait, [{ opacity: 0, translate: '0 130px' }, { opacity: 1, translate: '0 0' }], 820, 'cubic-bezier(.163,1,.304,1)'), { once: true });
    after(() => feel(.35), 1700);
    if (returning) after(() => {
      if (!active() || interactedSinceEntry || noteOpen || selected || noteTarget || !response.hidden) return;
      const hour = new Date().getHours();
      showResponse(hour >= 20 || hour < 2 ? '이 시간까지 안 주무셨습니까. …내일 출근은 제가 데리러 가겠습니다.' : '…인사기록은 왜 그렇게 오래 보신 겁니까. 물어보시면 직접 답했을 텐데.', 'note', 3000);
    }, 1900);
    after(() => {
      if (!active() || patronTaps || heartTaps || stampState || !response.hidden) return;
      animate(stamp, [{ rotate: '0deg' }, { rotate: '16deg' }, { rotate: '-10deg' }, { rotate: '5deg' }, { rotate: '0deg' }], 620);
      animate(note, [{ rotate: '0deg' }, { rotate: '-12deg' }, { rotate: '9deg' }, { rotate: '-4deg' }, { rotate: '0deg' }], 700);
    }, 4200);
    function breathe() {
      if (!active()) return;
      if (response.hidden && !touch && !art.classList.contains('sh-home-parallax')) {
        animate(portrait, [{ scale: '1 1' }, { scale: '1.004 1.014' }, { scale: '1 1' }], 1500, 'ease-in-out');
      }
      after(breathe, 4800);
    }
    after(breathe, 4800);
  }

  function leave() {
    homeActive = false;
    for (const timer of timers) clearTimeout(timer);
    timers.clear();
    for (const animation of animations.values()) animation.cancel();
    animations.clear();
    clearResponse(); clearSelection(); clearMarginNote(); clearParallax(); resetArt();
    pulseTimer = null; feltUntil = 0; held = null;
    clearHeld(note); clearHeld(stamp);
    hero.querySelectorAll('.sh-home-imprint').forEach(mark => mark.remove());
    paragraphs.forEach(p => p.classList.remove('sh-home-bookmark'));
    heart.querySelector('.sh-home-heart-ripple')?.remove();
    ctas.forEach(link => link.classList.remove('sh-home-cta-hint'));
    home.querySelectorAll('.home-bottom strong .sh-home-link-arrow').forEach(arrow => { arrow.parentElement.textContent = arrow.parentElement.textContent; });
    stampState = 0;
    updateStamp();
    touch = null;
    suppressedControl = null;
    ignoreClickUntil = 0;
  }

  function syncRoute() {
    if (!home.hidden && !homeActive && !document.hidden) entry();
    else if ((home.hidden || document.hidden) && homeActive) leave();
  }

  document.addEventListener('sh:viewchange', syncRoute);
  document.addEventListener('visibilitychange', syncRoute);
  window.addEventListener('pagehide', leave);
  window.addEventListener('pageshow', syncRoute);
  syncRoute();
})();
