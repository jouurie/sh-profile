/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* Pen-cap click and a secretary's folder slide, synthesized locally. */
(() => {
  'use strict';
  if (window.SHMenuSound) return;

  let context, last = -Infinity;
  const buffers = new Map();
  const active = new Set();
  const counts = { played: 0, click: 0, page: 0, ended: 0 };
  const homeCounts = { fabric: 0, heart: 0, stamp: 0, paper: 0, pen: 0, bookmark: 0 };
  const tuning = {
    click: { duration: .052, cutoff: 5400, volume: .22, seed: 593 },
    page: { duration: .188, cutoff: 3100, volume: .20, seed: 1867 },
    fabric: { duration: .110, cutoff: 1200, volume: .16, seed: 2371 },
    heart: { duration: .140, cutoff: 1700, volume: .16, seed: 4211 },
    stamp: { duration: .130, cutoff: 2400, volume: .19, seed: 9343 },
    paper: { duration: .090, cutoff: 3600, volume: .14, seed: 4597 },
    pen: { duration: .085, cutoff: 4800, volume: .13, seed: 7621 },
    bookmark: { duration: .070, cutoff: 2800, volume: .14, seed: 6581 }
  };

  function pulse(time, start, decay, frequency) {
    const elapsed = time - start;
    if (elapsed < 0) return 0;
    return Math.min(1, elapsed / .001) * Math.exp(-elapsed / decay) * Math.sin(2 * Math.PI * frequency * elapsed);
  }

  function makeBuffer(kind) {
    const settings = tuning[kind];
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * settings.duration), context.sampleRate);
    const data = buffer.getChannelData(0);
    let seed = settings.seed;
    let smooth = 0;
    for (let i = 0; i < data.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = seed / 2147483648 - 1;
      const t = i / context.sampleRate;
      if (kind === 'click') {
        const snap = noise * Math.min(1, t / .0006) * Math.exp(-t / .0037);
        data[i] = .58 * snap + .29 * pulse(t, .002, .006, 1450) + .14 * pulse(t, .012, .004, 910);
      } else if (kind === 'page') {
        smooth += .12 * (noise - smooth);
        const slide = Math.sin(Math.PI * Math.min(1, t / .152)) ** 2;
        const grain = (noise - smooth) * (.55 + .45 * Math.sin(2 * Math.PI * 31 * t));
        // A light touch of paper at the very start, so the slide does not begin with a silent gap.
        data[i] = .24 * noise * Math.exp(-t / .004) + .38 * slide * grain + .28 * pulse(t, .13, .012, 176) + .11 * pulse(t, .146, .008, 580);
      } else {
        smooth += .18 * (noise - smooth);
        const grain = noise - smooth;
        const envelope = Math.sin(Math.PI * Math.min(1, t / settings.duration));
        if (kind === 'fabric') data[i] = .42 * envelope * smooth * (.6 + .4 * Math.sin(2 * Math.PI * 23 * t));
        if (kind === 'heart') data[i] = .42 * pulse(t, .005, .025, 95) + .27 * pulse(t, .056, .034, 143) + .08 * pulse(t, .063, .028, 440);
        if (kind === 'stamp') data[i] = .42 * noise * Math.exp(-t / .004) + .55 * pulse(t, .002, .025, 105) + .16 * pulse(t, .017, .011, 280);
        if (kind === 'paper') data[i] = .42 * envelope * grain * (.6 + .4 * Math.cos(2 * Math.PI * 57 * t));
        if (kind === 'pen') data[i] = .25 * grain * envelope * (.5 + .5 * Math.sin(2 * Math.PI * 121 * t)) + .15 * pulse(t, .001, .007, 870);
        if (kind === 'bookmark') data[i] = .35 * noise * Math.exp(-t / .005) + .24 * pulse(t, .006, .012, 530);
      }
    }
    return buffer;
  }

  function stop() {
    for (const source of active) {
      try { source.stop(); } catch { /* The source may already have ended. */ }
    }
  }

  /* Opening the audio device stalls the page for up to 115 ms, so it is done while nothing is being pressed. */
  function warm() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    context ||= new AudioContext();
    const waiting = Object.keys(tuning).filter(kind => !buffers.has(kind));
    const next = () => {
      const kind = waiting.pop();
      if (!kind) return;
      if (!buffers.has(kind)) buffers.set(kind, makeBuffer(kind));
      whenIdle(next);
    };
    next();
  }
  const whenIdle = callback => window.requestIdleCallback ? requestIdleCallback(callback, { timeout: 1500 }) : setTimeout(callback, 60);
  const warmAfterEntrance = () => setTimeout(() => whenIdle(warm), 1400);
  if (document.readyState === 'complete') warmAfterEntrance();
  else window.addEventListener('load', warmAfterEntrance, { once: true });

  async function play(kind) {
    const now = performance.now();
    if (document.hidden || now - last < 45) return;
    last = now;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    // Pressed before the device was ready: let the press be drawn first.
    if (!context) await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve)));
    context ||= new AudioContext();
    if (context.state === 'suspended') await context.resume().catch(() => {});
    if (context.state !== 'running' || document.hidden || performance.now() - now > 300) return;
    if (!buffers.has(kind)) buffers.set(kind, makeBuffer(kind));

    stop();
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = buffers.get(kind);
    filter.type = 'lowpass';
    filter.frequency.value = tuning[kind].cutoff;
    gain.gain.value = tuning[kind].volume;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(context.destination);
    active.add(source);
    source.onended = () => {
      active.delete(source);
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
      counts.ended++;
    };
    source.start();
    counts.played++;
    if (Object.hasOwn(homeCounts, kind)) homeCounts[kind]++;
    else counts[kind]++;
  }

  /* A mouse answers when the button goes down. Touch and keys answer on click, so scrolling stays silent. */
  let pressedAt = -Infinity;
  function answer(event) {
    if (!event.isTrusted || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target.closest?.('#home [data-sh-home-control]')) return;
    const control = event.target.closest?.('button,a[href],summary,[role=tab],[role=button]');
    if (!control || control.matches(':disabled,[aria-disabled=true]') || control.closest('[hidden],[inert]')) return;
    const target = control.matches('a[href^="#"]') ? document.getElementById(control.hash.slice(1)) : null;
    void play(target?.classList.contains('view') && target.hidden ? 'page' : 'click');
    return true;
  }
  document.addEventListener('pointerdown', event => { if (event.pointerType === 'mouse' && answer(event)) pressedAt = event.timeStamp; }, true);
  document.addEventListener('click', event => {
    const answered = event.detail > 0 && pressedAt > -Infinity;
    pressedAt = -Infinity;
    if (!answered) answer(event);
  }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.addEventListener('pagehide', stop);
  window.SHMenuSound = {
    playHome(kind) { if (Object.hasOwn(homeCounts, kind)) void play(kind); },
    get state() { return { enabled: true, context: context?.state || 'uninitialized', ...counts, home: { ...homeCounts }, active: active.size }; }
  };
})();
