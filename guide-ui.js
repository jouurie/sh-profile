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
    let links = section.querySelector('.guide-links');
    if (!links) { links = make('dl', 'guide-links'); section.append(links); }
    const row = make('div'), value = make('dd'); value.append(link); row.append(make('dt', '', label), value); links.append(row);
  }
  const face = (node, name) => { node.classList.add('face-' + name); return node; };
  function board(...nodes) { const grid = make('div', 'settings-board'); grid.append(...nodes); panel.append(grid); return grid; }
  /* 값이 주인공인 묶음: 가장 중요한 값 하나만 가장 크고, 덜 중요한 값은 한 줄로 내린다. */
  function metricsSection(title, rows, lead, minor = []) {
    const section = face(make('section', 'guide-metrics'), 'red'), grid = make('div', 'settings-metrics'), small = make('div', 'settings-metrics-minor');
    [...rows].sort((a, b) => (b.label === lead) - (a.label === lead)).forEach(row => {
      const metric = make('div', 'setting-metric' + (row.label === lead ? ' is-lead' : ''));
      metric.append(make('span', '', row.label), document.createTextNode(' '), make('strong', '', row.value));
      (minor.includes(row.label) ? small : grid).append(metric);
    });
    section.append(make('h3', '', title), grid);
    if (small.childElementCount) section.append(small);
    return section;
  }
  function settingsList(host, items) {
    const ul = make('ul', 'guide-list'); if (host === panel) face(ul, 'sheet');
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
    text = text.replace(/[A-Za-z0-9.-]+(?: [A-Za-z0-9.-]+)+/g, name => name.replaceAll(' ', '\u00a0'));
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
      group.append(recommendedModelText('div', 'model-separate-choice', value.slice(separateAt).trim(), false, nody));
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
    section.append(make('h3', '', title));
    rowsFromBlock(block).forEach(row => {
      if (title === '참고' && !row.label) { notes.push(row.value, ...row.notes); return; }
      const tr = make('div'), th = recommendedModelText('dt', '', row.label, true, nody), td = make('dd');
      
      const labelGroups={'자동으로 요약하기':['자동으로','요약하기'],'원문 줄바꿈 그대로':['원문 줄바꿈','그대로'],'내 캐릭터 대신하기':['내 캐릭터','대신하기'],'적극적인 사칭 플레이':['적극적인','사칭 플레이']};
      if(labelGroups[row.label]){th.replaceChildren();labelGroups[row.label].forEach((part,index)=>{if(index)th.append(document.createTextNode(' '));th.append(make('span','guide-label-part',part));});}
      if(section.classList.contains('guide-model-features')&&/^(?:Claude )?Opus$/.test(row.label)){
        [row.value,...row.notes].forEach(text=>{const match=text.match(/^((?:Claude )?Opus \d+(?:\.\d+)*):\s*(.*)$/);const line=make('div','model-opus-version');if(match){line.append(/^(?:Claude )?Opus (?:4\.8|5\.5)$/.test(match[1])?recommendedModelText('span','model-opus-label',match[1]):make('span','model-opus-label',match[1]),document.createTextNode(match[2]));}else line.textContent=text;td.append(line);});
      }else{td.append(section.classList.contains('guide-model-features') ? make('div', '', row.value) : modelValue(row.value, nody));if(title==='추론 조절')notes.push(...row.notes);else row.notes.forEach(n=>td.append(make('small','',n)));}
      tr.append(th, td); body.append(tr);
    });
    if (body.childElementCount) {
      table.append(body); section.append(table);
      const rows = [...table.children];
      if (section.classList.contains('guide-model-features')) {
        const opus = rows.findIndex(row => row.querySelector('.model-opus-version')), after = opus < 0 ? [] : rows.slice(opus + 1);
        const pack = items => {
          while (items.length) {
            const count = items.length === 1 ? 1 : items.length % 3 === 0 ? 3 : 2, line = items.splice(0, count);
            const wide = line[0].textContent.length >= (line[1]?.textContent.length || 0) ? 7 : 5;
            line.forEach((row, i) => row.classList.add('w' + (count === 2 ? (i ? 12 - wide : wide) : 12 / count)));
          }
        };
        pack(rows.slice(0, opus < 0 ? rows.length : opus));
        if (opus >= 0) {
          face(rows[opus], 'red').classList.add(after.length === 1 ? 'w8' : 'w12');
          after.forEach((row, i) => face(row, i ? 'sheet' : 'ink').classList.add(after.length === 1 ? 'w4' : 'w6'));
        }
      }
      if (title === '모델별 추론값') {
        const others = make('dl', 'guide-table'), pair = make('div', 'reason-pair');
        rows.filter(row => !row.querySelector('.model-recommended')).forEach(row => others.append(row));
        table.before(pair); pair.append(face(table, 'ink'), face(others, 'sheet'));
      }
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
  const platformSelections = { settings: null, recovery: null, status: null };
  function platformSection(section, title) {
    const selected = platformSelections[section], platforms = make('nav', 'settings-platforms');
    platforms.setAttribute('aria-label', title + ' 플랫폼');
    [['elyn', '엘린'], ['nody', '노디']].forEach(([key, label]) => {
      const button = make('button', '', label); button.type = 'button'; button.setAttribute('aria-pressed', String(key === selected));
      button.addEventListener('click', () => { platformSelections[section] = key; select(active); }); platforms.append(button);
    });
    topicTitle(title, platforms);
    if (!selected) { panel.append(make('p', 'guide-note', '엘린 또는 노디를 선택하세요.')); return false; }
    if (selected === 'nody' && section === 'settings') { renderNody(section); return false; }
    return true;
  }
  function renderNody(section) {
    if (section === 'recovery') { panel.append(card('안내', '등록된 안내가 없습니다.')); return; }
    if (active === 'budget') {
      settingsList(panel, ["로어북은 키워드가 나올 때만 꺼내 쓰는 설정입니다.","로어북 예산은 한 번의 답변에 가져올 수 있는 로어북 내용의 글자수 한도이며, 캐시 금액이 아닙니다.","내용이 예산 한도로 잘리지 않도록 최대로 설정하는 것을 권장합니다. 예산을 늘리면 더 많은 설정을 담는 대신 매 턴 캐시 사용량도 늘 수 있습니다."]); panel.append(referenceRow('권장 예산', '추천 설정값', 'guide-recommended'));
    } else if (active === 'recommended') {
      panel.append(settingsPath('채팅방 설정 → 대화'));
      const answer = metricsSection('답변', rowsFromBlock("답변\n출력량: 길게\n최대 출력량: 6,000토큰\n추론 조절: 최대 권장\n로어북 예산: 50,000자\n출력 속도: 즉시"), '최대 출력량', ['출력량', '출력 속도']);
      answer.append(make('p', 'guide-note', '응답 속도와 캐시 사용량이 부담되면 꼼꼼히로 낮춰 사용하세요.')); panel.append(answer);
      const style = face(settingList("추천 답변 문체\n지문 표기: 안 씀\n인칭: 3인칭\n시제: 과거"), 'sheet'), marks = face(settingList("문체\n지문 별표 쓰기: 끔"), 'ink');
      [style, marks].forEach(node => node.classList.add('is-value')); style.classList.add('w8'); marks.classList.add('w4'); board(style, marks);
      const guidance = settingList('출력 가이던스\n역할극 유지: 적용\n관계 진행: 적용\n분량과 리듬: 선택 적용'); appendSettingLink(guidance,'입력 위치',disclosureLink('가이던스 내용과 입력 위치', 'guide-output')); panel.append(guidance);
      const acting = settingList("AI 연기 방식\n이야기 전개: 차분하게 또는 적극적으로\n캐릭터 태도: 중립 또는 거칠게"), statusDisplay = face(settingList("기타\n상태창 표시: 켬"), 'sheet');
      statusDisplay.append(make("p", "guide-note", "상태창과 연결된 로어북이 있으므로, 상태창 표시를 켜 주세요."));
      statusDisplay.classList.add('is-value', 'w5'); acting.classList.add('w7'); board(acting, statusDisplay);
      panel.append(settingsPath('채팅방 설정 → 기억'));
      const recent = face(settingList("대화 기억 범위\n최근 대화: 5턴"), 'red'), memorySettings = face(settingList("장기기억 설정\n요약 주기: 5턴\n요약 글자수: 6,000자\n자동으로 요약하기: 켬"), 'sheet');
      appendSettingLink(memorySettings,'요약 방식',disclosureLink('기억 지침', 'guide-memory'));
      [recent, memorySettings].forEach(node => node.classList.add('is-value')); recent.classList.add('w4'); memorySettings.classList.add('w8'); board(recent, memorySettings);
      const memoryNotes = make('div', 'guide-memory-notes');
      memoryNotes.append(make('p', 'guide-note', '1턴은 내 말과 캐릭터 답변 한 쌍입니다. 최근 대화는 원문으로 기억할 범위이고, 요약 주기는 장기기억을 갱신할 간격입니다. 원문 비용을 줄이려면 최근 대화부터 조절하세요.'), make('p', 'guide-note', '요약 주기가 짧을수록 장기기억을 더 자주 갱신합니다. 요약 글자수는 6,000자로 시작하세요. 대화가 길어져 기억할 내용이 많아지면 요약 글자수를 늘리세요.'));
      panel.append(memoryNotes);
    } else if (active === 'models') {
      const model = make('div', 'guide-models'); model.id = 'guide-models';
      ["운용\n가성비: Gemini Helium / Gemini 3.8 Flash / Gemini 4 Hydrogen ↔ GLM 5.3\n일반: Gemini Helium / Gemini 3.8 Flash / Gemini 4 Hydrogen ↔ Gemini 4 Argon / Gemini 4 Neon / Gemini 2.5 Pro / 별도 선택: GPT-6.1 Sol (SFW)\n고가: Claude Opus 5.5 ↔ Gemini 4 Argon / Gemini 4 Carbon / Gemini 4 Neon / 별도 선택: GPT-5.6 Sol (SFW) 또는 GPT-6.1 Sol (SFW)\nNSFW: Gemini Helium / Gemini 3.8 Flash / Gemini 4 Argon / Gemini 4 Carbon / Gemini 4 Neon / Gemini 2.5 Pro ↔ GLM 5.3 / Claude Opus 5.5","모델별 특징\nGemini Helium: 설정과 지시를 잘 따르고, 군더더기 없이 대사와 행동 위주로 깔끔하게 이어 갑니다.\nGemini 3.8 Flash: 대사가 자연스럽고 진행이 능동적입니다. 다소 부정적으로 전개하는 경향이 있습니다.\nGLM 5.3: Opus와 비슷한 감정선을 더 가볍게 이어 갑니다.\nDeepSeek Flash: 저렴한 축이라 긴 대화의 비용 부담이 적습니다. 상태창 출력이 잘 되지 않습니다.\nKimi 3: 차분하고 정돈된 문장을 씁니다. 답변이 길고 느린 편이라 실제 비용이 커질 수 있습니다.\nGemini 2.5 Pro: 캐릭터 해석은 안정적이며 소유욕이나 집착이 강해질 수 있습니다.\nGemini 4 Argon: 인물별 상호작용이 생생하며, 풍부한 동작과 감각 묘사에 강합니다.\nGemini 4 Carbon: 누가 무엇을 보고 들었는지 짚어, 다음 행동을 자연스럽게 이어 갑니다.\nGemini 4 Neon: 맥락과 지시를 안정적으로 챙기며, 담백하고 정돈된 문장으로 현장감 있게 장면을 그립니다.\nGemini 4 Hydrogen: 가벼운 농담과 다정한 대사를 짧은 호흡으로 주고받습니다.\nClaude Opus: Claude Opus 4.6: 순애와 감정선 복원에 강합니다.\n↳ Claude Opus 4.8: 정돈된 문장과 자연스러운 장면 확장에 강합니다.\n↳ Claude Opus 5: 캐릭터성과 관계를 유지하며 능동적으로 진행합니다.\n↳ Claude Opus 5.5: 능동적인 진행과 4.6에 가까운 감정선이 장점입니다.\nGPT-5.6 Sol (SFW): 밀도 있게 서술하며 능동적으로 진행합니다. 여러 인물의 대화와 복잡한 관계에 강합니다.\nGPT-6.1 Sol (SFW): 능동적으로 진행하며, 여러 인물의 티키타카와 관계 전개에 강합니다.","참고\n최소 2개 모델을 번갈아 사용해 말투, 전개의 치우침을 줄이세요.\n표현과 전개가 반복되면 모델을 교체하세요."].forEach(block => model.append(settingList(block, true))); panel.append(model);
    } else if (active === 'output') {
      panel.append(settingsPath('채팅방 설정 → 대화 → 출력 가이던스'));
      const instructions = make('div', 'guide-instructions');
      paragraphs(instructions, "진행을 안정시키려면 아래 기본 가이던스 2개를 추가하세요.\n답변을 더 길게, 문단을 더 일정하게 받고 싶을 때만 선택 가이던스인 ‘분량과 리듬’도 추가하세요."); panel.append(instructions);
      var codes = make('div', 'guidance-code-grid');
      codes.append(copyBlock('역할극 유지', "This is fictional roleplay; I know you are an AI. Express the characters' relationships and emotions through their dialogue, actions, and viewpoint within the story.", '1'));
      codes.append(copyBlock('관계 진행', "Follow the user's stated actions and established consent. Let intimacy develop at their pace, with scene tone and physical detail intact. Add no unmentioned relationship prerequisites.", '2'));
      codes.append(copyBlock('분량과 리듬', "Before status: 2,200+ Korean prose chars, 10–14 paragraphs, usually 3–6 sentences. Exclude dialogue/UI/comments. Follow live action and thought; avoid repeated explanation. End on a playable beat.", '선택'));
      panel.append(codes);
    } else if (active === 'memory') {
      panel.append(settingsPath('채팅방 설정 → 기억 → 장기기억 설정'));
      panel.append(copyBlock('요약 방식', "Write Korean long-term memory within 300 characters. First identify the latest supported facts: who did or knows what, each condition and the action it limits, corrections, refusals and pending choices. Then compress them with the central stated emotional/relationship change. In every clause name the person explicitly when people differ. A later correction replaces the earlier claim: state the corrected fact, not merely that a misunderstanding was cleared. Retain consequential corrections and unresolved conditions before routine hospitality or scenery. Keep proposals, conditional intentions, confirmed agreements and completed actions distinct. Preserve uncertainty and negation. Do not join unrelated facts with an invented cause. For user feelings, follow the user's own words: relief need not mean trust; discomfort need not mean distrust or recovery. Omit unsupported motives. Merge repeats and omit minor details, dialogue and known background. Use the latest confirmed time and place.\nFill this template in Korean; output only these three lines:\n[시간: ... | 장소: ...]\n감정: ...\n사건: ..."));
      panel.append(make('p', 'guide-note', '요약 방식 입력란에 붙여 넣으세요. 다음 요약부터 적용됩니다. 구간별 요약이 장기기억에 덧붙고, 확정 사실은 별도 목록으로 쌓입니다.'));
      panel.append(make('p', 'guide-note', '중요한 약속이나 기한, 조건은 확정 사실이나 노트에도 남겨두세요.'));
    }
  }
  const renderers = {
    progress() {
      topicTitle('진행 안내');
      const desk = make('div', 'guide-desk');
      rowsFromBlock('\n' + guide('진행 안내').join('\n')).forEach(line => { const sheet = make('article'); sheet.append(make('h3', '', line.label)); line.value.split(/(?<=\.)\s+/).forEach(text => sheet.append(make('p', '', text))); desk.append(face(sheet, ['sheet', 'red', 'ink'][desk.childElementCount])); });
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
    budget() { if (!platformSection('settings', '로어북 예산')) return; settingsList(panel, source('로어북 예산 안내').split('\n').filter(line => !line.startsWith('권장 예산'))); panel.append(referenceRow('권장 예산', '추천 설정값', 'guide-recommended')); },
    recommended() {
      if (!platformSection('settings', '추천 설정값')) return;
      panel.append(settingsPath('채팅 설정 → 출력'));
      const options = make('div', 'guide-card-grid output-comparison');
      source('⭐ 추천 설정값').split('\n\n').forEach(block => {
        const lines = block.split('\n'), title = lines.shift(), c = card(title, '');
        const match = title.match(/^(약 사칭 플레이)\s*(\(.*\))$/);
        if (match) { const heading = c.querySelector('h3'); heading.replaceChildren(document.createTextNode(match[1]), make('span', 'comparison-heading-note', match[2])); }
        settingsList(c, lines); options.append(c);
      });
      panel.append(options);
      const blocks = source('⭐ 모델 추천').split('\n\n'), common = rowsFromBlock(blocks[0]);
      const basics = metricsSection('공통 설정', common.slice(0, 3), '출력 길이'); basics.append(make('p', 'guide-note', common.slice(3).map(x => x.value).join(' '))); panel.append(basics);
      const settings = make('div', 'guide-models');
      settings.append(settingList('모델별 추론값\n' + rowsFromBlock(blocks[2]).map(row => row.label + ': ' + row.value).join('\n')), settingList(blocks[3]));
      const settingsNotes = rowsFromBlock(blocks[4]).filter(row => row.label);
      settings.append(settingList('설정 참고\n' + settingsNotes.map(row => row.label + ': ' + row.value).join('\n'))); panel.append(settings);
      const rest = settingList('그 밖의 설정\n프롬프트: 위에서 고른 플레이 방식에 맞춰 선택\n사칭 방지: OFF');
      appendSettingLink(rest, '채팅 모델', disclosureLink('모델 추천에서 선택', 'guide-models'));
      appendSettingLink(rest, '출력 가이던스', disclosureLink('가이던스 내용과 입력 위치', 'guide-output'));
      appendSettingLink(rest, '추가 요약 지침', disclosureLink('기억 지침 내용과 입력 위치', 'guide-memory')); panel.append(rest);
    },
    models() {
      if (!platformSection('settings', '모델 추천')) return;
      const blocks = source('⭐ 모델 추천').split('\n\n');
      const model = make('div', 'guide-models'); model.id = 'guide-models'; model.append(settingList(blocks[1]));
      const features = rowsFromBlock(blocks[2]).map(row => row.label + ': ' + row.notes.join('\n↳ ')).join('\n');
      model.append(settingList('모델별 특징\n' + features.replace(/(^4 Argon: [^\n]+)/m, '$1\n' + "4 Carbon: 누가 무엇을 보고 들었는지 짚어, 다음 행동을 자연스럽게 이어 갑니다.\n4 Hydrogen: 가벼운 농담과 다정한 대사를 짧은 호흡으로 주고받습니다.")));
      model.append(settingList('참고\n' + rowsFromBlock(blocks[4]).filter(row => !row.label).map(row => row.value).join('\n'))); panel.append(model);
      panel.append(referenceRow('공통 기본값과 모델별 추론 조절', '추천 설정값', 'guide-recommended'));
    },
    output() {
      if (!platformSection('settings', '출력 가이던스')) return;
      const output = make('section', 'guide-output'); output.id = 'guide-output'; const outputBlocks = source('⭐ 출력 가이던스').split('\n\n');
      output.append(settingsPath(outputBlocks[0])); const instructions = make('div', 'guide-instructions'); paragraphs(instructions, outputBlocks[1]); paragraphs(instructions, "기본 프롬프트는 유저 행동을 일부 묘사할 수 있는 약사칭 기준이므로, 사칭 플레이를 원할 때는 플랫폼 토글 대신 선택 항목인 ‘대필 가이던스’를 추가하세요."); output.append(instructions);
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
      ['red', 'sheet', 'ink', 'sheet'].forEach((name, i) => face(grid.children[i], name)); grid.firstChild.classList.add('is-timeline'); panel.append(grid);
    },
    status() {
      if (!platformSection('status', '상태창')) return;
      const platform = platformSelections.status, data = window.SH_STATUS_GUIDE?.[platform];
      if (!data) { panel.append(make('p', 'guide-note', '상태창 안내를 불러오지 못했습니다.')); return; }
      const intro = card('상태창 읽는 법', '', 'face-sheet'); list(intro, data.summary); panel.append(intro);
      const preview = card('실제 상태창 미리보기');
      preview.dataset.reveal = 'true';
      preview.append(make('p', 'guide-note', '예시 상태입니다. 펼치기와 명령어 버튼을 눌러 볼 수 있으며 실제 채팅에는 전송되지 않습니다.'));
      const stage = make('div', 'status-preview-stage'); preview.append(stage); panel.append(preview);
      window.SH_STATUS_PREVIEW?.mount(stage, platform);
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
      [['sheet', name => !/^(?:char|user)/.test(name)], ['red', name => /^char/.test(name)], ['ink', name => /^user/.test(name)]].forEach(([tone, match]) => {
        const table = face(make('dl', 'status-field-table'), tone); table.setAttribute('aria-label', '세혁 상태값 설명');
        data.fields.forEach(text => { const split = text.indexOf(': '), name = split < 0 ? text : text.slice(0, split); if (!match(name)) return; const row = make('div'), key = make('dt'); key.append(make('code', '', name)); row.append(key, make('dd', '', split < 0 ? '' : text.slice(split + 2))); table.append(row); });
        if (table.childElementCount) tables.append(table);
      });
      referenceBody.append(tables, copyBlock(platform === 'nody' ? '기본 상태 JSON' : '기본 호출문', data.basic), copyBlock('입력 예시', data.example));
      preview.after(fields);
      if (data.recoveryUrl) panel.append(externalRow('상태창 복원 방법', data.recoveryUrl));
    },
    transfer() {
      if (!platformSection('recovery', '채팅방 이전 안내')) return;
      const when = card('사용 시점', '', 'face-sheet'); list(when, ["대화가 길어져 맥락이 흐려졌을 때","새 채팅방에서 이어가고 싶을 때"]);
      panel.append(when, externalRow('RP 인계 방법', platformSelections.recovery === 'nody'
        ? 'https://rentry.co/rp-handoff-note-nody' : 'https://rentry.co/rp-handoff-note'));
    },
    restore() {
      if (!platformSection('recovery', '상태창 복원 안내')) return;
      const when = card('사용 시점', '', 'face-sheet');
      list(when, guide('상태창 복원').filter(x => x.trim() && !/https?:|🔗|(?:엘린|노디).*가이드|^사용 시점$/.test(x)));
      const url = window.SH_STATUS_GUIDE?.[platformSelections.recovery]?.recoveryUrl || guide('상태창 복원').find(x => x.startsWith('http'));
      panel.append(when, externalRow('상태창 복원 방법', url));
    }
  };
  const groups = [
    ['play', '플레이 방법', [['progress', '진행 안내'], ['tips', '플레이 팁'], ['examples', '추천 플레이']]],
    ['settings', '시작 전 설정', [['budget', '로어북 예산'], ['recommended', '추천 설정값'], ['models', '모델 추천'], ['output', '출력 가이던스'], ['memory', '기억 지침']]],
    ['commands', '명령어와 상태창', [['commands', '명령어'], ['status', '상태창']]],
    ['recovery', '복원과 이전', [['transfer', '채팅방 이전 안내'], ['restore', '상태창 복원 안내']]]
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
    const notes = {
      progress: '.guide-desk article:last-child p:last-child', tips: 'article:last-child p',
      examples: '.play-ideas:not(.is-mascot) > li:last-child', budget: '.guide-list > li:last-child',
      recommended: '.guide-note', models: '.guide-model-notes p',
      output: '.guide-instructions p', memory: '.guide-note',
      commands: '.guide-instructions p', status: '.guide-note',
      transfer: '.guide-list > li:last-child', restore: '.guide-list > li:last-child'
    };
    const note = panel.querySelector(notes[key]);
    if (note) {
      const text = [...note.childNodes].find(n => n.nodeType === Node.TEXT_NODE && n.data.trim());
      if (text) {
        const sentence = text.data.match(/^.*?[.!?](?=\s|$)/)?.[0] || text.data;
        const rest = text.splitText(sentence.length);
        const paper = make('span', 'hand-note');
        paper.append(text);
        rest.before(paper);
      }
    }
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
