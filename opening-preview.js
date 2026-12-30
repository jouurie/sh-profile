/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
(() => {
  'use strict';
  const list = document.getElementById('starts-content');
  const snapshot = window.SH_OPENING_PREVIEWS;
  if (!list || snapshot?.openings?.length !== 6) return;
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const symbols = [
    'M4 3h11l4 4v6l-4-1-3 3-4-3-4 2ZM14 3v5h5M7 8h4M4 17l4-2 4 3 4-3 3 1v5H4Z',
    'M7 19 3 12q-1-3 1-3l3 3V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7l-2 5M7 18h10v4H7Z',
    'M7 3h10l1 6a6 6 0 0 1-12 0ZM6 9q3-2 6 0t6 0M12 15v6M7 21h10',
    'M8 6V5a4 4 0 0 1 8 0v1M5 7h14M7 7l-1 12h12L17 7M5 22h14M12 11q-5 6 0 6t0-6Z',
    'M3 11V3l6 4q3-1 6 0l6-4v10c0 5-4 8-9 8s-9-3-9-8ZM7 12h1m8 0h1m-7 3 2 1 2-1M2 14l4 1m12 0 4-1',
    'M3 21l3-8L17 2l5 5-11 11ZM6 13l5 5M14 5l5 5M3 21l5-5m6 5h7'
  ];
  for (const button of list.querySelectorAll('[data-opening-preview]')) {
    const path = symbols[button.dataset.openingPreview];
    if (!path) continue;
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('aria-hidden', 'true');
    const line = document.createElementNS(icon.namespaceURI, 'path');
    line.setAttribute('d', path);
    icon.append(line);
    button.prepend(icon);
    const row = make('div', 'sh-preview-row');
    button.before(row);
    row.append(button);
  }
  const dialog = make('dialog', 'sh-opening-preview');
  dialog.setAttribute('aria-labelledby', 'sh-opening-preview-title');
  const header = make('header', 'sh-opening-preview-head');
  const title = make('h2');
  title.id = 'sh-opening-preview-title';
  const close = make('button', 'sh-opening-preview-close', '닫기 ×');
  close.type = 'button';
  const content = make('div', 'sh-opening-preview-content');
  const feedback = make('p', 'sh-opening-preview-feedback');
  feedback.setAttribute('role', 'status');
  feedback.hidden = true;
  header.append(title, close);
  dialog.append(header, content, feedback);
  document.body.append(dialog);
  let opener, saved, frame, channel, shown, failed;
  const restore = () => {
    if (!saved) return;
    if (shown && !failed && opener?.isConnected && !opener.parentElement.querySelector('.sh-view-stamp')) {
      const stamp = make('span', 'sh-view-stamp', '비서실 열람');
      stamp.id = 'sh-viewed-' + opener.dataset.openingPreview;
      opener.setAttribute('aria-describedby', stamp.id);
      opener.after(stamp);
    }
    document.documentElement.style.overflow = saved.html;
    document.body.style.overflow = saved.body;
    saved = null;
    frame = null;
    channel = null;
    content.replaceChildren();
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  };
  const dismiss = () => { if (dialog.open) dialog.close(); };
  close.addEventListener('click', dismiss);
  dialog.addEventListener('close', restore);
  dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dismiss();
  });
  const sendViewport = () => {
    if (frame?.contentWindow) frame.contentWindow.postMessage({ type: 'elyn:custom-component:viewport', channelId: channel, width: frame.clientWidth }, '*');
  };
  window.addEventListener('message', event => {
    if (!dialog.open || !frame || event.source !== frame.contentWindow) return;
    const message = event.data;
    if (message?.type === 'elyn:custom-component:ready') {
      frame.contentWindow.postMessage({ type: 'elyn:custom-component:render', channelId: channel, payloadKey: channel, componentName: snapshot.intro.componentName, source: snapshot.intro.source, props: snapshot.intro.props, theme: 'light', inheritedStyles: 'font-size:14px;' }, '*');
      sendViewport();
      return;
    }
    if (message?.channelId !== channel) return;
    if (message.type === 'elyn:custom-component:resize' && Number.isFinite(message.height)) {
      frame.style.height = Math.max(80, Math.min(12000, message.height)) + 'px';
      if (message.height > 0) shown = true;
    }
    if (message.type === 'elyn:custom-component:action') {
      feedback.textContent = '미리보기에서 선택한 명령: ' + message.value;
      feedback.hidden = false;
    }
    if (message.type === 'elyn:custom-component:error') {
      failed = true;
      feedback.textContent = '도입부 안내를 불러오지 못했습니다. 닫은 뒤 다시 열어 주세요.';
      feedback.hidden = false;
    }
  });
  window.addEventListener('resize', sendViewport, { passive: true });
  list.addEventListener('click', event => {
    const button = event.target.closest('[data-opening-preview]');
    if (!button || document.querySelector('dialog[open]')) return;
    const index = Number(button.dataset.openingPreview);
    const opening = snapshot.openings[index];
    if (!Number.isInteger(index) || !opening) return;
    opener = button;
    shown = failed = false;
    title.textContent = window.SH_CONTENT.openings[index].name;
    content.replaceChildren();
    feedback.hidden = true;
    feedback.textContent = '';
    saved = { html: document.documentElement.style.overflow, body: document.body.style.overflow };
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    if (opening.id === 'plot_auto_intro') {
      frame = make('iframe', 'sh-opening-component');
      channel = 'sh-opening-' + Date.now();
      frame.title = '자유 도입부 안내 미리보기';
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.setAttribute('scrolling', 'no');
      frame.src = 'previews/jsx-a/host.html';
      content.append(frame);
    } else {
      const prose = make('div', 'sh-opening-preview-prose');
      opening.text.split(/\r?\n\s*\r?\n/).forEach(text => prose.append(make('p', '', text)));
      content.append(prose);
      shown = Boolean(prose.textContent.trim());
    }
    dialog.showModal();
    dialog.scrollTop = 0;
    close.focus({ preventScroll: true });
  });
})();
