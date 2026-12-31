/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
(() => {
  'use strict';if(window.SH_FRAME_SHELL)return;
  const d = window.SH_CONTENT, extra = window.SH_SUPPLEMENT;
  const $ = s => document.querySelector(s);
  const displayText = text => String(text).replace(/[ \t]*·[ \t]*/g, '·');
  const make = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = ['pre','code'].includes(tag) ? text : displayText(text); return n; };
  const source = name => extra.find(x => x.name === name).text.replace(/\r/g, '');
  const guide = name => d.guides.find(x => x.name === name).lines;
  function labeledText(host, text) {
    text = displayText(text).replace(/^\s*(?:\[추천\]|추천\s*:)\s*/, '');
    const label = text.match(/^([^:\n]{1,32}:)(\s*)/);
    if (label && !/^https?:$/i.test(label[1])) { host.append(make('strong', 'guide-copy-label', label[1]), document.createTextNode(text.slice(label[1].length))); }
    else host.append(document.createTextNode(text));
  }
  const paragraphs = (host, text) => text.split(/\n+/).filter(Boolean).forEach(line => { const note = /^\s*↳/.test(line), p = make('p', note ? 'guide-subnote' : ''); labeledText(p, line.replace(/^\s*↳[\s\u00a0]*/, '')); host.append(p); });
  function card(title, text, cls = '') { const c = make('article', 'guide-card ' + cls); c.append(make('h3', '', title)); if (text) paragraphs(c, text); return c; }
  function list(host, items) { const ul = make('ul', 'guide-list'); items.filter(text => text.trim()).forEach(text => { const note = /^\s*↳/.test(text), item = make(note ? 'p' : 'li', note ? 'guide-subnote' : ''); labeledText(item, text.replace(/^\s*↳[\s\u00a0]*/, '')); if (note && ul.lastElementChild) ul.lastElementChild.append(item); else ul.append(item); }); host.append(ul); }
  function disclosure(title, open = false) { const node = make('details', 'guide-disclosure'); node.open = open; node.append(make('summary', '', title)); const body = make('div', 'disclosure-body'); node.append(body); return { node, body }; }
  function copyBlock(title, content, badge = '') {
    const node = card(title, '', 'copy-card'), heading = node.querySelector('h3'), header = make('div', 'copy-card-header');
    if (badge === '선택') node.classList.add('is-optional');
    const name = make('div', 'copy-card-name'); name.append(heading);
    header.append(name);
    if (badge === '선택') name.append(make('span', 'copy-card-badge is-optional', badge));
    const pre = make('pre', 'copy-content', content), button = make('button', 'copy-button', '내용 복사');
    button.type = 'button'; button.setAttribute('aria-label', title + ' 내용 복사');
    button.addEventListener('click', async () => { try { await navigator.clipboard.writeText(content); button.textContent = '복사됨'; } catch { const range = document.createRange(); range.selectNodeContents(pre); const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range); button.textContent = '선택됨 · Ctrl+C'; } });
    header.append(button); node.append(header, make('span', 'copy-field-label copy-content-label', '내용'), pre); return node;
  }
  function settingsPath(text) {
    const path = make('div', 'settings-path'), steps = make('ol');
    steps.setAttribute('aria-label', '설정 위치');
    text.split(' → ').forEach(step => steps.append(make('li', '', step)));
    path.append(make('span', 'settings-path-label', '위치'), steps);
    return path;
  }
  function externalRow(label, url) {
    const link = make('a', 'guide-external-row');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.append(make('span', '', label), make('span', 'guide-row-action', '열기'));
    return link;
  }
  function alignBookmarkHeading(){
    const expected=active,heading=panel.querySelector('.settings-platform-title')||panel.querySelector('h2,h3')||panel;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(active!==expected||!heading.isConnected)return;
      panel.style.minHeight='';
      const offset=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0;
      panel.style.minHeight=Math.ceil(heading.getBoundingClientRect().top-panel.getBoundingClientRect().top+innerHeight-offset)+'px';
      heading.tabIndex=-1;heading.focus({preventScroll:true});
      window.scrollTo({top:Math.max(0,heading.getBoundingClientRect().top+scrollY-offset),behavior:'instant'});
    }));
  }
  function disclosureLink(label, id) {
    const a = make('a', 'guide-inline-link', label); a.href = '#' + id;
    a.addEventListener('click', event => {
      event.preventDefault(); select(id === 'guide-output' ? 'output' : id === 'guide-recommended' ? 'recommended' : id === 'guide-memory' ? 'memory' : 'models');
      alignBookmarkHeading();
    });
    return a;
  }
  function referenceRow(label, title, id) {
    const link = disclosureLink('', id); link.className = 'guide-external-row';
    link.replaceChildren(make('span', '', label), make('span', 'guide-row-action', title + ' 바로가기'));
    return link;
  }
  const topicTitle = (text, ...tools) => { const head = make('div', 'guide-topic-head'); head.append(make('h2', 'settings-platform-title', text), ...tools); panel.append(head); };
  function appendSettingLink(section, label, link) {
    const row = make('div'), value = make('dd'); value.append(link); row.append(make('dt', '', label), value); section.querySelector('.guide-table').append(row);
  }
  const face = (node, name) => { node.classList.add('face-' + name); return node; };
  function metricsSection(title, rows) {
    const section = make('section', 'guide-metrics'), grid = make('dl', 'settings-metrics');
    rows.forEach(row => { const metric = make('div', 'setting-metric'); metric.append(make('dt', '', row.label), make('dd', '', row.value)); grid.append(metric); });
    section.append(make('h3', '', title), grid);
    return section;
  }
  function settingsList(host, items) {
    const ul = make('ul', 'guide-list');
    items.forEach(raw => {
      const note = /^\s*↳/.test(raw), line = raw.replace(/^\s*↳[\s\u00a0]*/, ''), item = make(note ? 'p' : 'li', note ? 'guide-subnote' : '');
      const reference = line.match(/(?:하단\s*)?\[\s*⭐?\s*출력 가이던스\s*\]/);
      if (reference) { labeledText(item, line.slice(0, reference.index)); item.append(disclosureLink('출력 가이던스', 'guide-output'), document.createTextNode(line.slice(reference.index + reference[0].length))); }
      else labeledText(item, line);
      if (note && ul.lastElementChild) ul.lastElementChild.append(item); else ul.append(item);
    });
    host.append(ul);
  }
  function rowsFromBlock(block) {
    block=block.replaceAll('엘린 FREE','FREE');
    const lines = block.split('\n').slice(1), rows = [];
    lines.forEach(line => { if (!line.trim()) return; if (line.startsWith('↳')) { if (rows.length) rows[rows.length - 1].notes.push(line.slice(1).trim()); return; } const at = line.indexOf(':'); rows.push({ label: at >= 0 ? line.slice(0, at) : '', value: at >= 0 ? line.slice(at + 1).trim() : line, notes: [] }); });
    return rows;
  }
  function recommendedModelText(tag, className, text, includeFlash37 = false, nody = false) {
    const node = make(tag, className), pattern = nody ? /(?:Gemini\s)?Helium|(?:Gemini\s)?4\s(?:Argon|Carbon|Neon)|(?:Claude\s)?Opus(?:\s\d+(?:\.\d+)*)?|GPT[\s-]5\.6\sSol/g : includeFlash37 ? /(?:Gemini\s)?3\.7\sFlash|(?:Gemini\s)?3\.8\sFlash|(?:Gemini\s)?4\s(?:Argon|Carbon|Hydrogen)|(?:Claude\s)?Opus(?:\s\d+(?:\.\d+)*)?|GPT[\s-]5\.6\sSol/g : /(?:Gemini\s)?3\.8\sFlash|(?:Gemini\s)?4\s(?:Argon|Carbon|Hydrogen)|(?:Claude\s)?Opus(?:\s\d+(?:\.\d+)*)?|GPT[\s-]5\.6\sSol/g;
    text = text.replace(/[A-Za-z0-9.-]+(?: [A-Za-z0-9.-]+)+/g, name => name.replaceAll(' ', '\u00a0')).replace(/ (?=[/(])/g, '\u00a0'); // 줄은 빗금 뒤에서만 바뀌고 (SFW)는 이름과 붙어 다닌다
    let end = 0;
    for (const match of text.matchAll(pattern)) {
      node.append(document.createTextNode(text.slice(end, match.index)));
      node.append(make('mark', 'model-recommended', match[0]));
      end = match.index + match[0].length;
    }
    node.append(document.createTextNode(text.slice(end)));
    return node;
  }

  function modelValue(value, nody) {
    const separateAt = value.indexOf('별도 선택:');
    if (separateAt >= 0) {
      const group = make('div', 'model-value'), regular = value.slice(0, separateAt).replace(/\s*\/\s*$/, '').trim();
      if (regular) group.append(modelValue(regular, nody));
      const extra = make('div', 'model-separate-choice');
      extra.append(make('b', '', '별도 선택'), ' ', recommendedModelText('span', '', value.slice(separateAt).replace('별도 선택:', '').trim(), false, nody));
      group.append(extra);
      return group;
    }
    if (!value.includes('↔')) return recommendedModelText('div', '', value, false, nody);
    const flow = make('div', 'model-flow');
    value.split('↔').forEach((part, i) => {
      const chip = recommendedModelText('span', 'model-flow-chip', part.trim(), false, nody);
      if (i) chip.prepend(make('span', 'model-flow-arrow', '↔ '));
      flow.append(chip);
    });
    return flow;
  }
  function settingList(block, nody = false) {
    const title = block.split('\n')[0], section = make('section', 'guide-model-section'), table = make('dl', 'guide-table'), body = document.createDocumentFragment(), notes = [];
    if(title==='운용')section.classList.add('guide-model-operation');
    if(title==='모델별 특징'||title==='모델별 특징 · 개별 추론')section.classList.add('guide-model-features');
    if (title === '모델별 추론값') section.classList.add('is-models');
    section.append(make('h3', '', title));
    rowsFromBlock(block).forEach(row => {
      if (title === '참고' && !row.label) { notes.push(row.value, ...row.notes); return; }
      const tr = make('div'), th = recommendedModelText('dt', '', row.label, true, nody), td = make('dd');
      
      const labelGroups={'자동으로 요약하기':['자동으로','요약하기'],'원문 줄바꿈 그대로':['원문 줄바꿈','그대로'],'내 캐릭터 대신하기':['내 캐릭터','대신하기'],'적극적인 사칭 플레이':['적극적인','사칭 플레이']};
      if(labelGroups[row.label]){th.replaceChildren();labelGroups[row.label].forEach((part,index)=>{if(index)th.append(document.createTextNode(' '));th.append(make('span','guide-label-part',part));});}
      if(section.classList.contains('guide-model-features')&&/^(?:Claude )?Opus$/.test(row.label)){
        [row.value,...row.notes].forEach(text=>{const match=text.match(/^((?:Claude )?Opus \d+(?:\.\d+)*):\s*(.*)$/);const line=make('div','model-opus-version');if(match){line.append(/^(?:Claude )?Opus (?:4\.8|5\.5)$/.test(match[1])?recommendedModelText('span','model-opus-label',match[1]):make('span','model-opus-label',match[1]),document.createTextNode(': '+match[2]));}else line.textContent=text;td.append(line);});
      }else{td.append(section.classList.contains('guide-model-features') ? make('div', '', row.value) : modelValue(row.value, nody));if(title==='추론 조절')notes.push(...row.notes);else row.notes.forEach(n=>td.append(make('small','',n)));}
      tr.append(th, td); body.append(tr);
    });
    if (body.childElementCount) {
      table.append(body); section.append(table);
      const rows = [...table.children];
      if (title === '추론 조절') {
        section.classList.add('guide-reason-steps');
        rows.forEach(row => { const value = row.querySelector('dd'), [amount, level] = value.textContent.split(' / '); value.replaceChildren(make('strong', '', amount), make('span', '', level)); });
      }
    }
    if (notes.length) {
      const notice = make('aside', 'guide-model-notes');
      if (title === '추론 조절') notice.append(make('h4', '', '기본값'));
      notes.forEach(text => notice.append(make('p', '', text))); section.append(notice);
    }
    return section;
  }

  const panel = $('#guide-panel'), tabBar = $('#guide-tabs');
  if (!panel || !tabBar) return;
  const platformSelections = { settings: null, recovery: null };
  function platformSection(section, title) {
    const selected = platformSelections[section], platforms = make('nav', 'settings-platforms');
    platforms.setAttribute('aria-label', title + ' 플랫폼');
    [['elyn', '엘린'], ['nody', '노디']].forEach(([key, label]) => {
      const button = make('button', '', label); button.type = 'button'; button.setAttribute('aria-pressed', String(key === selected));
      button.addEventListener('click', () => { platformSelections[section] = key; select(active); }); platforms.append(button);
    });
    topicTitle(title, platforms);
    if (!selected) { panel.append(make('p', 'guide-note', '엘린 또는 노디를 선택하세요.')); return false; }
    if (selected === 'nody' && section === 'settings') { if (active === 'recommended') renderKeepSettings('nody'); else renderNody(section); return false; }
    return true;
  }
  /* 꼭 유지할 설정. 프롬프트가 고정한 방식이나 상태창·기억과 짝인 설정만 싣고, 유저가 취향대로 고를 토글은 싣지 않는다.
     값은 유저가 할 조작으로 적는다: 끝까지 당기면 최대·최소, 올려도 되면 이상, 꼭 그 값이면 숫자만. */
  const keepSettings = {
    elyn: [
      { path: '채팅 설정 → 출력', groups: [
        { block: '답변\n과금 방식: 종량제\n출력 길이: 5,000 이상\n로어북 예산: 최대', notes: ['정량제에서는 출력 길이, 로어북 예산, 출력 가이던스를 조절할 수 없습니다.', '답변이 중간에 잘리면 맨 끝에 나오는 상태창이 빠질 수 있습니다.', '로어북 예산을 줄이면 필요한 설정이 빠질 수 있습니다. 비용 때문에 줄이더라도 12,000 이상은 유지하세요.'] },
        { block: '출력 가이던스\n역할극 유지: 적용\n관계 진행: 적용\n분량과 리듬: 적용', link: ['넣을 내용', '가이던스 보기', 'guide-output'] },
        { block: '프롬프트와 사칭\n프롬프트: 작가 또는 문학 프롬프트\n사칭 방지: 끔', notes: ['소설 프롬프트를 쓰면 상태창이 가끔 빠지니 작가 또는 문학 프롬프트를 사용하세요.', '사칭 방지 지침이 두 프롬프트에 들어 있으니 토글은 꺼 두세요.'] }
      ] },
      { path: '채팅 설정 → 기억', groups: [{ block: '장기기억', link: ['요약 지침', '기억 지침 보기', 'guide-memory'] }] }
    ],
    nody: [
      { path: '채팅방 설정 → 대화', groups: [
        { block: '답변\n출력량: 길게\n최대 출력량: 6,000토큰 이상\n로어북 예산: 최대', notes: ['답변이 중간에 잘리면 맨 끝에 나오는 상태창이 빠질 수 있습니다.', '로어북 예산은 한 번에 불러올 설정의 글자수 한도이며, 캐시 금액이 아닙니다. 예산을 줄이면 필요한 설정이 빠질 수 있습니다.'] },
        { block: '출력 가이던스\n역할극 유지: 적용\n관계 진행: 적용\n분량과 리듬: 적용', link: ['넣을 내용', '가이던스 보기', 'guide-output'] },
        { block: '화면과 연기\n상태창 표시: 켬\n지문 별표 쓰기: 끔\n캐릭터 태도: 중립 또는 거칠게', notes: ['상태창과 연결된 로어북이 있으므로, 상태창 표시를 켜 주세요.'] }
      ] },
      { path: '채팅방 설정 → 기억', groups: [
        { block: '대화 기억과 요약\n최근 대화: 5턴\n요약 주기: 최소\n요약 글자수: 6,000자 이상\n자동으로 요약하기: 켬', link: ['요약 방식', '기억 지침 보기', 'guide-memory'], notes: ['원문 비용을 줄이려면 최근 대화부터 조절하세요.', '대화가 길어져 기억할 내용이 많아지면 요약 글자수를 늘리세요.'] }
      ] }
    ]
  };
  function renderKeepSettings(platform) {
    keepSettings[platform].forEach(place => {
      const board = make('div', 'settings-board');
      place.groups.forEach(({ block, link, notes = [] }, index) => {
        const section = settingList(block);
        if (link) { if (!section.querySelector('.guide-table')) section.append(make('dl', 'guide-table')); appendSettingLink(section, link[0], disclosureLink(link[1], link[2])); }
        const aside = notes.map(text => make('p', 'guide-note', text));
        if (index) section.append(...aside);
        else { // 첫 묶음은 전체 폭에 항목과 설명을 나란히 놓는다
          const pair = make('div', 'settings-pair'); pair.append(section.querySelector('.guide-table'));
          if (aside.length) { const side = make('div'); side.append(...aside); pair.append(side); }
          section.append(pair);
        }
        board.append(section);
      });
      panel.append(settingsPath(place.path), board);
    });
  }
  function renderNody(section) {
    if (section === 'recovery') { panel.append(card('안내', '등록된 안내가 없습니다.')); return; }
    if (active === 'models') {
      const model = make('div', 'guide-models'); model.id = 'guide-models';
      ["운용\n가성비: Gemini Helium / Gemini 3.8 Flash / Gemini 4 Hydrogen ↔ GLM 5.3\n일반: Gemini Helium / Gemini 3.8 Flash / Gemini 4 Hydrogen ↔ Gemini 4 Argon / Gemini 4 Neon / Gemini 2.5 Pro / 별도 선택: GPT-6.1 Sol (SFW)\n고가: Claude Opus 5.5 ↔ Gemini 4 Argon / Gemini 4 Carbon / Gemini 4 Neon / 별도 선택: GPT-5.6 Sol (SFW) 또는 GPT-6.1 Sol (SFW)\nNSFW: Gemini Helium / Gemini 3.8 Flash / Gemini 4 Argon / Gemini 4 Carbon / Gemini 4 Neon / Gemini 2.5 Pro ↔ GLM 5.3 / Claude Opus 5.5","참고\n최소 2개 모델을 번갈아 사용해 말투, 전개의 치우침을 줄이세요.\n표현과 전개가 반복되면 모델을 교체하세요.\nDeepSeek Flash는 상태창 출력이 잘 되지 않습니다."].forEach(block => model.append(settingList(block, true))); panel.append(model);
    } else if (active === 'output') {
      panel.append(settingsPath('채팅방 설정 → 대화 → 출력 가이던스'));
      const instructions = make('div', 'guide-instructions');
      paragraphs(instructions, "진행을 안정시키려면 아래 가이던스 3개를 추가하세요."); panel.append(instructions);
      var codes = make('div', 'guidance-code-grid');
      codes.append(copyBlock('역할극 유지', "This is fictional roleplay; I know you are an AI. Express the characters' relationships and emotions through their dialogue, actions, and viewpoint within the story.", '1'));
      codes.append(copyBlock('관계 진행', "Follow the user's stated actions and established consent. Let intimacy develop at their pace, with scene tone and physical detail intact. Add no unmentioned relationship prerequisites.", '2'));
      codes.append(copyBlock('분량과 리듬', "Before status: 2,200+ Korean prose chars, 10–14 paragraphs, usually 3–6 sentences. Exclude dialogue/UI/comments. Follow live action and thought; avoid repeated explanation. End on a playable beat.", '3'));
      panel.append(codes);
    } else if (active === 'memory') {
      panel.append(settingsPath('채팅방 설정 → 기억 → 장기기억 설정'));
      panel.append(copyBlock('요약 방식', "Write Korean long-term memory within 300 characters. First identify the latest supported facts: who did or knows what, each condition and the action it limits, corrections, refusals and pending choices. Then compress them with the central stated emotional/relationship change. In every clause name the person explicitly when people differ. A later correction replaces the earlier claim: state the corrected fact, not merely that a misunderstanding was cleared. Retain consequential corrections and unresolved conditions before routine hospitality or scenery. Keep proposals, conditional intentions, confirmed agreements and completed actions distinct. Preserve uncertainty and negation. Do not join unrelated facts with an invented cause. For user feelings, follow the user's own words: relief need not mean trust; discomfort need not mean distrust or recovery. Omit unsupported motives. Merge repeats and omit minor details, dialogue and known background. Use the latest confirmed time and place.\nFill this template in Korean; output only these three lines:\n[시간: ... | 장소: ...]\n감정: ...\n사건: ..."));
      panel.append(make('p', 'guide-note', '요약 방식 입력란에 붙여 넣으세요. 다음 요약부터 적용됩니다. 구간별 요약이 장기기억에 덧붙고, 확정 사실은 별도 목록으로 쌓입니다.'));
      panel.append(make('p', 'guide-note', '중요한 약속이나 기한, 조건은 확정 사실이나 노트에도 남겨두세요.'));
    }
  }
  const renderers = {
    material() {
      topicTitle('소재와 서체');
      const desk = make('div', 'guide-desk');
      [['무단 사용 금지', '이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다.', '무단으로 저장하거나, 고치거나, 다시 올리는 것을 금지합니다.'], ['소재', '생성형 AI · 유료 구매 후 재가공'], ['서체', 'Noto Sans KR · Song Myung · Nanum Pen Script']].forEach(([label, ...lines]) => { const sheet = make('article'); sheet.append(make('h3', '', label), ...lines.map(line => { const row = make('p'); row.append(line); return row; })); desk.append(sheet); });
      panel.append(desk);
    },
    progress() {
      topicTitle('진행 안내');
      const desk = make('div', 'guide-desk');
      rowsFromBlock('\n' + guide('진행 안내').join('\n')).forEach(line => { const sheet = make('article'); sheet.append(make('h3', '', line.label)); line.value.split(/(?<=\.)\s+/).forEach(text => sheet.append(make('p', '', text))); if (!desk.childElementCount) face(sheet, 'red'); desk.append(sheet); });
      panel.append(desk);
    },
    tips() {
      topicTitle('플레이 팁');
      const tips = make('div', 'play-tip-grid'); guide('플레이 팁').forEach(line => { const pieces = line.split(' → '); tips.append(card(pieces[0], pieces.slice(1).join(' → '))); }); panel.append(tips);
    },
    examples() {
      topicTitle('추천 플레이'); const mascot = face(make('ol', 'play-ideas is-mascot'), 'red'), others = make('ol', 'play-ideas'), lines = guide('추천 플레이'), first = lines.findIndex((line, index) => index && !line.startsWith('마스코트')); others.start = first + 1; lines.forEach((line, index) => {
        const item = make('li', '', line);
        if (index === 0) {
          const trigger = make('button', 'mascot-note-trigger', '마스코트 지침');
          trigger.type = 'button';
          trigger.setAttribute('popovertarget', 'mascot-guidance');
          trigger.setAttribute('aria-label', '마스코트 필수 지침 열기');
          const popup = make('div', 'mascot-guidance');
          popup.id = 'mascot-guidance';
          popup.setAttribute('popover', 'auto');
          popup.setAttribute('role', 'dialog');
          popup.setAttribute('aria-labelledby', 'mascot-guidance-title');
          const heading = make('h3', '', '마스코트 플레이 필수 지침');
          heading.id = 'mascot-guidance-title';
          const close = make('button', 'mascot-guidance-close', '닫기');
          close.type = 'button';
          close.setAttribute('popovertarget', 'mascot-guidance');
          close.setAttribute('popovertargetaction', 'hide');
          popup.append(heading, make('p', '', '유저를 성적 대상으로 보지 않고, 성적 묘사나 접촉 없이 진행한다.'), close);
          item.append(document.createTextNode(' '), trigger, popup);
        }
        (index < first ? mascot : others).append(item);
      }); panel.append(mascot, others);
    },
    recommended() {
      if (platformSection('settings', '꼭 유지할 설정')) renderKeepSettings('elyn');
    },
    models() {
      if (!platformSection('settings', '모델 추천')) return;
      const model = make('div', 'guide-models'); model.id = 'guide-models';
      source('⭐ 모델 추천').split('\n\n').forEach(block => model.append(settingList(block))); panel.append(model);
    },
    output() {
      if (!platformSection('settings', '출력 가이던스')) return;
      const output = make('section', 'guide-output'); output.id = 'guide-output'; const outputBlocks = source('⭐ 출력 가이던스').split('\n\n');
      output.append(settingsPath(outputBlocks[0])); const instructions = make('div', 'guide-instructions'); paragraphs(instructions, outputBlocks[1]); paragraphs(instructions, "기본 프롬프트는 유저 행동을 일부 묘사할 수 있는 약사칭 기준이므로, 사칭 플레이를 원할 때는 플랫폼 토글 대신 선택 항목인 ‘소설식 진행과 유저 대필’을 추가하세요."); output.append(instructions);
      const codes = make('div', 'guidance-code-grid'); let optional = false, ruleNumber = 0;
      outputBlocks.slice(2).forEach(block => { const lines = block.split('\n'); if (lines[0] === '(선택 사항)') { optional = true; lines.shift(); } if (!lines.length) return; const title = lines.shift(); codes.append(copyBlock(title, lines.join('\n'), optional ? '선택' : String(++ruleNumber))); optional = false; }); output.append(codes); panel.append(output);
    },
    memory() {
      if (!platformSection('settings', '기억 지침')) return;
      const memoryBlocks = source('⭐ 추가 요약 지침').split('\n\n'); panel.append(settingsPath(memoryBlocks.shift()), copyBlock('추가 요약 지침', memoryBlocks.join('\n\n')));
    },
    commands() {
      topicTitle('명령어'); const intro = make('div', 'guide-instructions'); paragraphs(intro, guide('명령어').join('\n') + ' 실제 채팅에서는 버튼을 누르면 1턴이 소모됩니다.'); panel.append(intro);
      const groups = [ ['이어가기와 시간', ['/이어서', '/잠시후', '/다음날', '/다음달']], ['사건과 분위기', ['/사건', '/장면고조', '/장면완화', '/이벤트']], ['출력과 장면 전환', ['/회복', '/스킵']], ['세혁의 보고서', ['/보고서']] ];
      const grid = make('div', 'command-guide-grid'); groups.forEach(([title, names]) => { const c = card(title, ''); names.forEach(name => { const command = d.commands.find(x => x.command === name), row = make('div', 'command-explainer'); row.append(make('code', '', command.command), make('span', 'command-description', command.description)); c.append(row); }); grid.append(c); });
      panel.append(grid);
    },
    status() {
      topicTitle('상태창');
      const data = window.SH_STATUS_GUIDE?.elyn, nodyFormat = window.SH_STATUS_GUIDE?.nody;
      if (!data) { panel.append(make('p', 'guide-note', '상태창 안내를 불러오지 못했습니다.')); return; }
      const intro = card('상태창 읽는 법', ''); list(intro, data.summary); panel.append(intro);
      const preview = card('실제 상태창 미리보기');
      preview.dataset.reveal = 'true';
      preview.append(make('p', 'guide-note', '예시 상태입니다. 펼치기와 명령어 버튼을 눌러 볼 수 있으며 실제 채팅에는 전송되지 않습니다.'));
      const disclosure = make('details', 'status-preview-disclosure');
      const stage = make('div', 'status-preview-stage');
      disclosure.append(make('summary', '', '상태창 보기'), stage);
      disclosure.addEventListener('toggle', () => {
        if (disclosure.open && !stage.childElementCount) window.SH_STATUS_PREVIEW?.mount(stage);
      });
      preview.append(disclosure); panel.append(preview);
      const calendar = card('월별 정기 일정');
    const months = make('div', 'status-calendar-grid');
    let quarter;
    for (let month = 1; month <= 12; month++) {
      if (month % 3 === 1) { quarter = make('div', 'status-quarter'); months.append(quarter); }
      const entries = (data.calendar || []).filter(text => Number(text.slice(0, 2)) === month);
      const section = make('section', 'status-calendar-month'), heading = make('h4', '', month + '월');
      const table = make('dl', 'status-calendar-table'), body = document.createDocumentFragment();
      table.setAttribute('aria-label', month + '월 정기 일정');
      entries.forEach(text => {
        const row = make('div'), date = make('dt', '', text.slice(0, 5)), event = make('dd', '', text.slice(6));
        row.append(date, event); body.append(row);
      });
      table.append(body); section.append(heading, table); quarter.append(section);
    }
    calendar.append(months);
    calendar.append(make('p', 'guide-note', '장면 날짜를 기준으로 준비 기간과 당일 로어가 연결됩니다. 정기 일정표는 참석이나 선물, 진행을 확정하지 않으며 장면에서 바뀐 약속이 우선합니다.'));
    panel.append(calendar);

      const fields = make('details', 'status-reference'), referenceBody = make('div', 'status-reference-body');
      fields.append(make('summary', '', '상태값 ' + data.fields.length + '개 항목'), referenceBody);
      const tables = make('div', 'status-field-groups');
      [name => !/^(?:char|user)/.test(name), name => /^char/.test(name), name => /^user/.test(name)].forEach(match => {
        const table = make('dl', 'status-field-table'); table.setAttribute('aria-label', '세혁 상태값 설명');
        data.fields.forEach(text => { const split = text.indexOf(': '), name = split < 0 ? text : text.slice(0, split); if (!match(name)) return; const row = make('div'), key = make('dt'); key.append(make('code', '', name)); row.append(key, make('dd', '', split < 0 ? '' : text.slice(split + 2))); table.append(row); });
        if (table.childElementCount) tables.append(table);
      });
      referenceBody.append(tables, copyBlock('엘린 기본 호출문', data.basic), copyBlock('엘린 입력 예시', data.example));
      if (nodyFormat) referenceBody.append(copyBlock('노디 기본 상태 JSON', nodyFormat.basic), copyBlock('노디 입력 예시', nodyFormat.example));
      preview.after(fields);
      if (nodyFormat?.recoveryUrl) panel.append(externalRow('노디 상태창 복원 방법', nodyFormat.recoveryUrl));
    },
    transfer() {
      if (!platformSection('recovery', '채팅방 이전 안내')) return;
      const when = card('사용 시점', ''); list(when, ["대화가 길어져 맥락이 흐려졌을 때","새 채팅방에서 이어가고 싶을 때"]);
      panel.append(when, externalRow('RP 인계 방법', platformSelections.recovery === 'nody'
        ? 'https://rentry.co/rp-handoff-note-nody' : 'https://rentry.co/rp-handoff-note'));
    },
    restore() {
      if (!platformSection('recovery', '상태창 복원 안내')) return;
      const when = card('사용 시점', '');
      list(when, guide('상태창 복원').filter(x => x.trim() && !/https?:|🔗|(?:엘린|노디).*가이드|^사용 시점$/.test(x)));
      const url = window.SH_STATUS_GUIDE?.[platformSelections.recovery]?.recoveryUrl || guide('상태창 복원').find(x => x.startsWith('http'));
      panel.append(when, externalRow('상태창 복원 방법', url));
    }
  };
  const groups = [
    ['play', '플레이 방법', [['progress', '진행 안내'], ['tips', '플레이 팁'], ['examples', '추천 플레이']]],
    ['settings', '시작 전 설정', [['recommended', '꼭 유지할 설정'], ['models', '모델 추천'], ['output', '출력 가이던스'], ['memory', '기억 지침']]],
    ['commands', '명령어와 상태창', [['commands', '명령어'], ['status', '상태창']]],
    ['recovery', '복원과 이전', [['transfer', '채팅방 이전 안내'], ['restore', '상태창 복원 안내']]],
    ['license', '라이선스 안내', [['material', '소재와 서체']]]
  ];
  const choices = groups.flatMap(group => group[2]), buttons = [], groupNodes = []; let active = 'progress';
  tabBar.setAttribute('aria-label', '가이드 메뉴');
  groups.forEach(([key, label, items]) => {
    const group = make('div', 'guide-nav-group'), heading = make('div', 'guide-nav-title', label), children = make('div', 'guide-nav-items');
    heading.id = 'guide-group-' + key; group.setAttribute('role', 'presentation'); group.append(heading, children);
    items.forEach(([id, text]) => {
      const b = make('button', '', text); b.type = 'button'; b.id = 'guide-topic-' + id; b.dataset.guideItem = id; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'guide-panel'); b.addEventListener('click', () => select(id)); children.append(b); buttons.push(b);
    }); groupNodes.push(group); tabBar.append(group);
  });
  const narrowGuide = matchMedia('(max-width:800px)');
  function layoutGuideNavigation() {
    const focused = tabBar.contains(document.activeElement) ? document.activeElement : null;
    if (narrowGuide.matches) {
      const columns = [make('div', 'guide-nav-column'), make('div', 'guide-nav-column')];
      columns.forEach(column => column.setAttribute('role', 'presentation'));
      groupNodes.forEach((group, index) => columns[index % 2].append(group));
      tabBar.replaceChildren(...columns);
    } else {
      tabBar.replaceChildren(...groupNodes);
    }
    focused?.focus({preventScroll:true});
  }
  narrowGuide.addEventListener('change', layoutGuideNavigation);
  layoutGuideNavigation();
  const mobileLists=matchMedia('(max-width:650px)');
  function foldLongLists(){
    panel.querySelectorAll('.guide-model-section').forEach(section=>{
      const table=section.querySelector('dl'),heading=section.querySelector(':scope>h3');
      if(!heading||!table||table.children.length<3)return;
      const details=make('details','guide-table-disclosure'),summary=make('summary','',heading.textContent);
      heading.remove();details.open=true;summary.tabIndex=mobileLists.matches?0:-1;
      summary.addEventListener('click',event=>{if(!mobileLists.matches)event.preventDefault();});
      details.append(summary,...section.childNodes);section.append(details);
    });
  }
  mobileLists.addEventListener('change',()=>panel.querySelectorAll('.guide-table-disclosure').forEach(details=>{details.querySelector('summary').tabIndex=mobileLists.matches?0:-1;}));
  function select(key, focus) {
    active = key; panel.style.minHeight=''; window.SH_STATUS_PREVIEW?.dispose(); panel.replaceChildren(); buttons.forEach(b => { const selected = b.dataset.guideItem === key; b.setAttribute('aria-selected', String(selected)); b.tabIndex = selected ? 0 : -1; });
    const selected = buttons.find(b => b.dataset.guideItem === key); panel.setAttribute('aria-labelledby', selected.id); renderers[key](); foldLongLists();
    panel.animate([{opacity:.65,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:365,easing:'cubic-bezier(.16,1,.3,1)'});
    const state = $('#status'); if (state) state.hidden = key !== 'status'; if (focus) selected.focus();
  }
  tabBar.addEventListener('keydown', e => {
    const index = choices.findIndex(choice => choice[0] === active); let next = index;
    if (e.key === 'ArrowRight') next = (index + 1) % choices.length; else if (e.key === 'ArrowLeft') next = (index + choices.length - 1) % choices.length; else if (e.key === 'Home') next = 0; else if (e.key === 'End') next = choices.length - 1; else return;
    e.preventDefault(); select(choices[next][0], true);
  });
  select('progress');
})();
