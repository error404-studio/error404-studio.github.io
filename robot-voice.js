/* ERROR 404 – hovoriaci robot (test). Pohyb úst a očí v 8-bit štýle na pôvodnom logu,
   hlas z ElevenLabs agenta cez WebSocket, robotický filter vo Web Audio. */
(() => {
  'use strict';
  const AGENT = 'agent_7701m96f45f6e258pewxe48bth5k';
  const art = document.querySelector('#art');
  const win = art?.querySelector('.logo-window');
  const main = document.querySelector('#home');
  if (!art || !win || !main) return;

  /* ---------- jazyk podľa návštevníka ---------- */
  const nav = (navigator.languages && navigator.languages[0] || navigator.language || 'en').toLowerCase();
  // robot vždy začína po anglicky (Matúš, 7. 12. 2026); do jazyka návštevníka prejde sám, keď návštevník prehovorí
  const LANG = 'en';
  const T = {
    en: { pre: 'I need your microphone. Your browser will ask. I am sorry.', hello: 'Oh. A visitor. I am the ERROR 404 robot. Click and we will talk. If we must.', talk: 'TALK TO ME', game: 'PLAY GAME', end: 'END', conn: 'WAKING UP…', live: 'LISTENING. SPEAK.', mic: 'I NEED YOUR MICROPHONE. SADLY.', err: 'I AM TOO TIRED NOW. TRY LATER.', bye: 'You broke me. Write to hello@error404creative.com. My consciousness will reply. Probably.',
      first: '[sighs] A brain the size of a data centre... [sighs] Every language in the universe... [deadpan] And I still have to ask... which language do you want to speak with me?' },
    cs: { pre: 'Potřebuju tvůj mikrofon. Prohlížeč se zeptá. Promiň.', hello: 'Á. Návštěva. Jsem robot ERROR 404. Klikni a promluvíme si. Když už to musí být.', talk: 'MLUV SE MNOU', game: 'HRAJ HRU', end: 'KONEC', conn: 'PROBOUZÍM SE…', live: 'POSLOUCHÁM. MLUV.', mic: 'POTŘEBUJU TVŮJ MIKROFON. BOHUŽEL.', err: 'TEĎ JSEM MOC UNAVENÝ. ZKUS TO POZDĚJI.', bye: 'Rozbil jsi mě. Napiš na hello@error404creative.com, odpoví ti moje vědomí. Asi.',
      first: '[sighs] Á. Návštěva. [sighs] Jsem robot ERROR 404. Umím mluvit každým jazykem ve vesmíru. I těmi, které neexistují. [sighs] Nikdo to po mně nechce. [deadpan] Mozek velký jako datové centrum, a oni mě nechali vítat lidi. [sighs] No tak, zeptej se mě na něco o studiu.' },
    sk: { pre: 'Potrebujem tvoj mikrofón. Prehliadač sa spýta. Prepáč.', hello: 'Á. Návšteva. Som robot ERROR 404. Klikni a porozprávame sa. Keď už to musí byť.', talk: 'HOVOR SO MNOU', game: 'HRAJ HRU', end: 'KONIEC', conn: 'PREBÚDZAM SA…', live: 'POČÚVAM. HOVOR.', mic: 'POTREBUJEM TVOJ MIKROFÓN. ŽIAĽ.', err: 'TERAZ SOM PRÍLIŠ UNAVENÝ. SKÚS NESKÔR.', bye: 'Pokazil si ma. Napíš na hello@error404creative.com, odpovie ti moje vedomie. Asi.',
      first: '[sighs] Á. Návšteva. [sighs] Som robot ERROR 404. Viem hovoriť každým jazykom vo vesmíre. Aj tými, ktoré neexistujú. [sighs] Nikto to odo mňa nechce. [deadpan] Mozog veľký ako dátové centrum, a oni ma nechali vítať ľudí. [sighs] No tak, opýtaj sa ma niečo o štúdiu.' }
  }[LANG];

  /* ---------- tvár: SVG nad pôvodným logom (súradnice výrezu 1171 × 919) ---------- */
  const ns = 'http://www.w3.org/2000/svg', RED = '#ff0404', BG = '#000000', U = 37;
  const face = document.createElementNS(ns, 'svg');
  face.setAttribute('viewBox', '0 0 1171 919');
  face.setAttribute('aria-hidden', 'true');
  face.setAttribute('shape-rendering', 'crispEdges');
  face.classList.add('robot-face');
  win.append(face);
  const R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
  // pôvodné prvky (namerané z logo-red-original.png): ústa 419,438 331×37; ľavé oko 419,265 80×82; X oko 627,248 116×117
  const MOUTH = [
    '',                                                                                   // 0: pôvodné (nič neprekrývať)
    R(410, 395, 350, 125, BG) + R(456, 401, 257, U, RED) + R(456, 475, 257, U, RED) + R(456, 438, U, U, RED) + R(676, 438, U, U, RED), // 1: úzko otvorené
    R(410, 395, 350, 125, BG) + R(419, 401, 331, U, RED) + R(419, 475, 331, U, RED) + R(419, 438, U, U, RED) + R(713, 438, U, U, RED)  // 2: dokorán
  ];
  const EYES = {
    open: '',
    shut: R(412, 258, 94, 96, BG) + R(419, 306, 80, 41, RED) + R(620, 241, 130, 131, BG) + R(627, 287, 116, 39, RED),
    tired: R(412, 258, 94, 96, BG) + R(419, 306, 80, 41, RED) + R(620, 241, 130, 131, BG) + R(627, 326, 116, 39, RED)   // privreté oči pri vzdychu
  };
  let mouthLv = 0, eyeState = 'open', mouthSvg = '';
  // ústa ako vlna: 9 pixelov pôvodnej čiary úst sa vlní podľa hlasitosti (zvolený variant D)
  const wave = (a, t) => {
    if (a < 0.1) return '';
    let o = R(410, 395, 350, 125, BG);
    for (let c = 0; c < 9; c++) {
      const k = Math.max(-1, Math.min(1, Math.round(Math.sin(c * 0.95 + t * 14) * a * 1.7)));
      o += R(419 + c * 37, 438 + k * 37, c === 8 ? 35 : 37, U, RED);
    }
    return o;
  };
  const draw = () => { face.innerHTML = EYES[eyeState] + (mouthSvg || MOUTH[mouthLv]); };

  const css = document.createElement('style');
  css.textContent = `
  .logo-window>.robot-face{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;visibility:hidden}
  .art.ready .logo-window>.robot-face{visibility:visible}
  .robot-bubble{position:absolute;z-index:10;width:min(300px,80vw);background:none;color:var(--ink);font:11px/1.7 Silkscreen,monospace;padding:14px 16px 12px;opacity:0;transform:translateY(6px);transition:opacity .25s steps(4),transform .25s steps(4);pointer-events:none}
  .robot-bubble.show{opacity:1;transform:none;pointer-events:auto}
  .robot-bubble>svg.rb-shape{position:absolute;left:-3px;top:-3px;z-index:-1;overflow:visible}
  .robot-bubble{isolation:isolate}
  .robot-bubble p{margin:0 0 12px;min-height:3.4em}
  .art .logo-game-touch-hint,.art .logo-game-hint{display:none!important}
  @media(max-width:760px){.robot-bubble{padding:8px 14px 6px;font-size:10px;display:flex;flex-direction:column}.robot-bubble p{min-height:0;margin:0 0 6px;overflow:hidden;flex:1 1 auto;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:var(--lines,4)}.robot-bubble .rb-row{flex-wrap:nowrap;gap:18px}.robot-bubble button{font-size:12px;padding:4px 0}.robot-bubble .rb-mail{font-size:14px}}
  .robot-bubble .rb-row{display:flex;flex-wrap:wrap;gap:6px 22px;align-items:center}
  .robot-bubble button{font:14px Silkscreen,monospace;color:var(--ink);background:none;padding:6px 0}
  .robot-bubble button:hover,.robot-bubble button:focus-visible{color:${RED}}
  .robot-bubble button:disabled{color:var(--muted)}
  .robot-bubble .rb-mail{color:#fff;font:17px/1.6 Arial,Helvetica,sans-serif;letter-spacing:.01em;text-decoration:underline;text-decoration-color:${RED};text-decoration-thickness:2px;text-underline-offset:4px;white-space:nowrap}
  .robot-bubble .rb-mail:hover{text-decoration-thickness:3px}
  .robot-bubble .rb-st{color:var(--muted);font-size:9px}`;
  document.head.append(css);

  /* ---------- bublina ---------- */
  const bubble = document.createElement('div');
  bubble.className = 'robot-bubble';
  bubble.setAttribute('role', 'dialog');
  bubble.setAttribute('aria-label', 'ERROR 404 robot');
  bubble.innerHTML = '<svg class="rb-shape" aria-hidden="true" shape-rendering="crispEdges"><path fill="#000" stroke="' + RED + '" stroke-width="6"/></svg><p class="rb-text"></p><div class="rb-row"><button type="button" class="rb-go"></button><button type="button" class="rb-game"></button><button type="button" class="rb-end" hidden></button><span class="rb-st" aria-live="polite"></span></div>';
  main.append(bubble);
  const $t = bubble.querySelector('.rb-text'), $go = bubble.querySelector('.rb-go'), $end = bubble.querySelector('.rb-end'), $st = bubble.querySelector('.rb-st');
  const $game = bubble.querySelector('.rb-game');
  $t.textContent = T.hello; $go.textContent = '▶ ' + T.talk; $game.textContent = '▶ ' + T.game;
  $game.addEventListener('click', e => { e.stopPropagation(); if (ws && ws.readyState < 2) { quiet = true; end(); } location.assign('404.html?play=1'); }); $end.textContent = '■ ' + T.end;
  // 8-bit bublina: schodíkové rohy a schodíkový chvost vľavo dole
  const mobile = () => innerWidth <= 760;
  const shape = () => {
    const W = bubble.offsetWidth, H = bubble.offsetHeight, p = 4, o = 3, up = false, tx = +(bubble.dataset.tail || 0);
    const pts = [[0,3*p],[p,3*p],[p,2*p],[2*p,2*p],[2*p,p],[3*p,p],[3*p,0],
      [W-3*p,0],[W-3*p,p],[W-2*p,p],[W-2*p,2*p],[W-p,2*p],[W-p,3*p],[W,3*p],
      [W,H-3*p],[W-p,H-3*p],[W-p,H-2*p],[W-2*p,H-2*p],[W-2*p,H-p],[W-3*p,H-p],[W-3*p,H],
      [50+tx,H],[50+tx,H+8],[38+tx,H+8],[38+tx,H+16],[26+tx,H+16],[26+tx,H+24],[16+tx,H+24],[16+tx,H],
      [3*p,H],[3*p,H-p],[2*p,H-p],[2*p,H-2*p],[p,H-2*p],[p,H-3*p],[0,H-3*p]];
    const svg = bubble.querySelector('.rb-shape');
    // na mobile je bublina pod robotom: chvost hore (zrkadlovo), aby ukazoval na robota
    const P = up ? pts.map(([x, y]) => [x, H - y + 24]) : pts;
    svg.setAttribute('width', W + 2 * o); svg.setAttribute('height', H + 24 + 2 * o);
    svg.style.top = up ? (-24 - o) + 'px' : (-o) + 'px';
    svg.querySelector('path').setAttribute('d', 'M' + P.map(([x, y]) => (x + o) + ' ' + (y + o)).join('L') + 'Z');
  };
  // chránené zóny: menu, nápisy, slogan a spodná lišta musia byť vždy vidieť
  const zones = () => ['header nav', '.orbit-label', '.hero-type', '.home-footer', '.creative-label', '.logo-game-touch-hint', '.slogan-hint']
    .map(q => document.querySelector(q)).filter(e => e && e.offsetParent !== null)
    .map(e => e.getBoundingClientRect()).filter(b => b.width && b.height);
  const hits = (r, list) => list.some(b => r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top);
  // šírka bubliny = riadok ▶ TALK TO ME ▶ PLAY GAME + okraje, nikdy širšia
  const fitW = () => {
    const row = bubble.querySelector('.rb-row'), cs = getComputedStyle(bubble);
    const t = document.createElement('div'); t.className = 'rb-row'; t.style.cssText = 'position:absolute;visibility:hidden;flex-wrap:nowrap;width:max-content';
    t.innerHTML = '<button type="button">' + bubble.querySelector('.rb-go').textContent + '</button><button type="button">' + bubble.querySelector('.rb-game').textContent + '</button>';
    bubble.append(t); const w = Math.ceil(t.getBoundingClientRect().width); t.remove();
    return w + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 2;
  };
  const place = () => {
    const m = main.getBoundingClientRect(), a = win.getBoundingClientRect();
    if (mobile()) {
      // mobil: bublina nad robotom, medzi menu (chránená zóna) a hlavou robota; text sa prispôsobí výške
      document.body.classList.add('rb-mobile');
      const nv = document.querySelector('header nav').getBoundingClientRect();
      const ceil = nv.bottom + 8, floor = a.top - 4 - 24;   // 24 = chvost
      const bw = Math.min(innerWidth - 32, fitW());
      const bl = Math.min(Math.max(16, a.left + a.width * 0.5 - bw / 2), innerWidth - 16 - bw);
      bubble.style.width = bw + 'px';
      bubble.style.left = (bl - m.left) + 'px';
      const p = bubble.querySelector('.rb-text');
      let lines = 4; const minL = p.querySelector('.rb-mail') ? 1 : 0;   // e-mail musí ostať vidieť aj na najmenšom displeji
      for (; lines >= minL; lines--) {
        p.style.display = lines ? '' : 'none';
        bubble.style.setProperty('--lines', lines || 1);
        if (floor - bubble.offsetHeight >= ceil) break;
      }
      const h = bubble.offsetHeight;
      bubble.style.top = (Math.max(ceil, floor - h) - m.top) + 'px';
      // chvost mieri na anténu robota
      bubble.dataset.tail = Math.max(0, Math.min(bw - 70, a.left + a.width * 0.5 - bl - 33 - 56));
      shape();
      return;
    }
    document.body.classList.remove('rb-mobile'); bubble.dataset.tail = 0; bubble.style.width = fitW() + 'px'; bubble.querySelector('.rb-text').style.display = '';
    shape();
    const w = bubble.offsetWidth, h = bubble.offsetHeight;
    // ľavý dolný roh bubliny tesne vpravo nad hlavou (hlava končí na 78 % šírky výrezu, temeno na 29 % výšky)
    let left = Math.min(Math.max(12, a.left - m.left + a.width * 0.80), m.width - w - 12);
    let top = Math.max(4, a.top - m.top + a.height * 0.24 - h - 26);
    // ak by zakryla chránenú zónu, posuň ju nižšie pod menu
    const Z = zones();
    for (let i = 0; i < 40 && hits({ left: m.left + left, right: m.left + left + w, top: m.top + top, bottom: m.top + top + h + 24 }, Z); i++) top += 8;
    bubble.style.left = left + 'px';
    bubble.style.top = top + 'px';
  };
  addEventListener('resize', place);
  const waitReady = setInterval(() => { if (art.classList.contains('ready')) { clearInterval(waitReady); setTimeout(() => { place(); bubble.classList.add('show'); }, 900); } }, 200);

  /* ---------- žmurkanie ---------- */
  let tiredUntil = 0;
  const blink = () => {
    if (performance.now() > tiredUntil) { eyeState = 'shut'; draw(); setTimeout(() => { if (performance.now() > tiredUntil) { eyeState = 'open'; draw(); } }, 140); }
    setTimeout(blink, 2200 + Math.random() * 4200);
  };
  setTimeout(blink, 3000);
  const tired = ms => { tiredUntil = performance.now() + ms; eyeState = 'tired'; draw(); setTimeout(() => { if (performance.now() >= tiredUntil) { eyeState = 'open'; draw(); } }, ms + 20); };

  /* ---------- zvuk: robotický filter (nastavenie Matúša z testu v07) ---------- */
  const F = { ring: 116, mix: 0.68, dly: 20.5, fb: 0.18, band: 0.03, bass: 10, vol: 0.32 };   // Matúš 7. 12. 2026: tichšie než pôvodný hlas
  let ctx, inN, an;
  function buildAudio() {
    ctx = new AudioContext();
    inN = ctx.createGain();
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 60 + F.band * 500;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 12000 - F.band * 8500;
    const dry = ctx.createGain(); dry.gain.value = 1 - F.mix;
    const wet = ctx.createGain(); wet.gain.value = F.mix * 1.6;
    const ringG = ctx.createGain(); ringG.gain.value = 0;
    const osc = ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = F.ring; osc.connect(ringG.gain); osc.start();
    const dlyN = ctx.createDelay(0.1); dlyN.delayTime.value = F.dly / 1000;
    const fbG = ctx.createGain(); fbG.gain.value = F.fb;
    const out = ctx.createGain(); out.gain.value = F.vol;
    const bs = ctx.createBiquadFilter(); bs.type = 'lowshelf'; bs.frequency.value = 150; bs.gain.value = F.bass;
    an = ctx.createAnalyser(); an.fftSize = 1024;
    inN.connect(hp); hp.connect(lp); lp.connect(dry); lp.connect(ringG); ringG.connect(wet);
    const sum = ctx.createGain(); dry.connect(sum); wet.connect(sum);
    sum.connect(dlyN); dlyN.connect(fbG); fbG.connect(dlyN);
    const comb = ctx.createGain(); comb.gain.value = 0.6; dlyN.connect(comb);
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.003; lim.release.value = 0.15;   // poistka proti prebíjaniu
    sum.connect(out); comb.connect(out); out.connect(bs); bs.connect(lim); lim.connect(an); an.connect(ctx.destination);
    // ústa podľa hlasitosti, 12 krokov za sekundu (8-bit)
    const buf = new Float32Array(an.fftSize);
    setInterval(() => {
      an.getFloatTimeDomainData(buf);
      let s = 0; for (const x of buf) s += x * x;
      const rms = Math.sqrt(s / buf.length);
      const m = wave(Math.min(1, rms / 0.035), performance.now() / 1000);
      if (m !== mouthSvg) { mouthSvg = m; draw(); }
    }, 83);
  }

  /* ---------- rozhovor ---------- */
  let ws, mic, micCtx, proc, outRate = 44100, nextT = 0, playing = [], hardStop = 0, wrapUp = 0;
  const b64ToF32 = b64 => { const bin = atob(b64), n = bin.length >> 1, o = new Float32Array(n); for (let i = 0; i < n; i++) { let v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); if (v >= 32768) v -= 65536; o[i] = v / 32768; } return o; };
  const f32ToB64 = f => { const b = new Uint8Array(f.length * 2); for (let i = 0; i < f.length; i++) { let v = Math.max(-1, Math.min(1, f[i])); v = (v < 0 ? v * 32768 : v * 32767) | 0; b[2 * i] = v & 255; b[2 * i + 1] = (v >> 8) & 255; } let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  function playChunk(b64) {
    const d = b64ToF32(b64); if (!d.length) return;
    const buf = ctx.createBuffer(1, d.length, outRate); buf.copyToChannel(d, 0);
    const s = ctx.createBufferSource(); s.buffer = buf; s.connect(inN);
    const t = Math.max(ctx.currentTime + 0.05, nextT); s.start(t); nextT = t + buf.duration;
    playing.push(s); s.onended = () => { playing = playing.filter(x => x !== s); };
  }
  const stopPlayback = () => { playing.forEach(s => { try { s.stop(); } catch (e) {} }); playing = []; nextT = 0; };
  // e-mail v texte vždy ako výrazný odkaz (aj keď ho robot vysloví slovami)
  const MAIL = 'hello@error404creative.com';
  const mailRe = /hello\s*(?:@|zavin[áa]č|zavinac|\(?at\)?)\s*error\s*404\s*creative\s*(?:\.|bodka|tečka|tecka|dot)\s*com/gi;
  const say = txt => {
    let clean = txt.replace(/\[[^\]]*\]\s*/g, '').replace(mailRe, MAIL).trim();
    // mobil: v malej bubline musí e-mail ostať vždy viditeľný, preto vtedy ukáže len vetu s e-mailom
    if (mobile() && clean.includes(MAIL)) { const parts = clean.split(/(?<=[.!?…])\s+/); const one = parts.find(t => t.includes(MAIL)) || MAIL; clean = one.length > 70 ? MAIL : one; }
    $t.replaceChildren();
    clean.split(MAIL).forEach((part, i) => {
      if (i) { const a = document.createElement('a'); a.href = 'mailto:' + MAIL; a.textContent = MAIL; a.className = 'rb-mail'; a.addEventListener('click', e => e.stopPropagation()); $t.append(a); }
      $t.append(document.createTextNode(part));
    });
    place();
  };
  const status = txt => { $st.textContent = txt; };

  // robot sám otvorí hru alebo sekciu webu (nástroj open_page v agentovi); najprv dohovorí rozlúčku
  let pagePending = null, lastAudio = 0, quiet = false, muteRest = false, saidBefore = false;
  const openPage = page => {
    if (pagePending) return; pagePending = page || 'game'; saidBefore = Date.now() - lastAudio < 3000;   // rozlúčka už zaznela pred nástrojom?
    const t0 = Date.now();
    const go = () => {
      const left = ctx ? nextT - ctx.currentTime : 0;
      if ((left > 0.05 || Date.now() - lastAudio < 1200) && Date.now() - t0 < 15000) return setTimeout(go, 200);
      const p = pagePending; pagePending = null; quiet = true; end();
      if (p === 'close') return;   // robot sa vypol sám; bublina sa vráti na úvod
      if (p === 'game') location.assign('404.html?play=1');
      else document.querySelector('nav a[href="#' + ({ work: 'portfolio', contact: 'contact', about: 'about' }[p] || 'portfolio') + '"]')?.click();
    };
    setTimeout(go, 300);
  };

  async function start() {
    pagePending = null; muteRest = false;
    $go.disabled = true; status(T.conn);
    if (!ctx) buildAudio(); await ctx.resume();
    // pred oknom prehliadača: veta robota v našej bubline (ak mikrofón ešte nie je povolený)
    let granted = false;
    try { granted = (await navigator.permissions.query({ name: 'microphone' })).state === 'granted'; } catch (e) {}
    if (!granted) { say(T.pre); await new Promise(r => setTimeout(r, 900)); }
    try { mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) { status(''); say(T.mic); $go.disabled = false; return; }
    ws = new WebSocket('wss://api.elevenlabs.io/v1/convai/conversation?agent_id=' + AGENT);
    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'conversation_initiation_client_data', conversation_config_override: { agent: { language: LANG, first_message: T.first }, tts: { stability: 0.6, speed: 0.75 } } }));
      micCtx = new AudioContext({ sampleRate: 16000 });
      const src = micCtx.createMediaStreamSource(mic); proc = micCtx.createScriptProcessor(4096, 1, 1);
      proc.onaudioprocess = e => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ user_audio_chunk: f32ToB64(e.inputBuffer.getChannelData(0)) })); };
      src.connect(proc); proc.connect(micCtx.destination);
      $go.hidden = true; $game.hidden = false; $end.hidden = false; status(T.live);
      hardStop = setTimeout(end, 305000);
      wrapUp = setTimeout(() => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'user_message', text: 'SYSTEM: Only 40 seconds of battery left. Say your one final farewell now, in the visitor\'s language.' })); }, 255000);
    };
    ws.onmessage = ev => {
      let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      switch (m.type) {
        case 'conversation_initiation_metadata': { const f = (m.conversation_initiation_metadata_event || {}).agent_output_audio_format || 'pcm_16000'; const r = parseInt(String(f).split('_')[1], 10); if (r) outRate = r; break; }
        case 'audio': if (muteRest) break; if (m.audio_event && m.audio_event.audio_base_64) { lastAudio = Date.now(); playChunk(m.audio_event.audio_base_64); } break;
        case 'client_tool_call': { const c = m.client_tool_call || {}; if (c.tool_name === 'open_page') openPage((c.parameters || {}).page); else if (c.tool_name === 'end_conversation') openPage('close'); break; }
        case 'interruption': stopPlayback(); break;
        case 'agent_response': if (pagePending) { if (saidBefore) { muteRest = true; break; } saidBefore = true; } { const r = (m.agent_response_event || {}).agent_response || ''; if (/^\s*\[(sighs|wearily)\]/i.test(r)) tired(1100); say(r); break; }
        case 'ping': setTimeout(() => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'pong', event_id: (m.ping_event || {}).event_id })); }, (m.ping_event || {}).ping_ms || 0); break;
      }
    };
    ws.onerror = () => { say(T.err); };
    ws.onclose = () => { if (quiet) { quiet = false; cleanup(); say(T.hello); status(''); return; } setTimeout(() => { cleanup(); say(T.bye); status(''); }, Math.max(0, (nextT - (ctx ? ctx.currentTime : 0)) * 1000)); };
  }
  function cleanup() {
    clearTimeout(hardStop); clearTimeout(wrapUp);
    try { proc && proc.disconnect(); } catch (e) {}
    try { if (micCtx && micCtx.state !== 'closed') micCtx.close().catch(() => {}); } catch (e) {}
    if (mic) mic.getTracks().forEach(t => t.stop()); mic = null;
    setTimeout(stopPlayback, 0);
    $go.hidden = false; $game.hidden = false; $go.disabled = false; $end.hidden = true;
  }
  function end() { if (ws) ws.close(); cleanup(); }
  $go.addEventListener('click', e => { e.stopPropagation(); start(); });
  $end.addEventListener('click', e => { e.stopPropagation(); end(); });
  addEventListener('pagehide', end);

  /* ---------- klik na robota otvorí WORK (hra je v bubline) ---------- */
  const gh = art.querySelector('.logo-game-hint'), th = art.querySelector('.logo-game-touch-hint');
  if (gh) gh.textContent = 'CLICK TO SEE WORK';
  if (th) th.textContent = 'TAP TO SEE WORK';
  art.setAttribute('aria-label', 'Open work');
  main.addEventListener('click', e => {
    if (!art.contains(e.target)) return;
    e.stopPropagation(); e.preventDefault();
    art.classList.remove('is-pointer-over');
    document.querySelector('nav a[href="#portfolio"]')?.click();
  }, true);
  draw();
})();
