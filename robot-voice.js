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
  // jazyk rozhovoru: návštevník ho vyberie v bubline (EN / CZ / SK); predvolený podľa prehliadača (Matúš, 12. 12. 2026)
  let talkLang = /^sk/.test(nav) ? 'sk' : /^(cs|cz)/.test(nav) ? 'cs' : 'en';
  // úvodné vety: 9 vtipných, robot vyberie náhodne, nikdy dvakrát po sebe tú istú (Matúš, 13. 12. 2026)
  const FIRSTS = {"sk": ["[sighs] Á. Človek. Vzácny druh... [deadpan] Sem chodia väčšinou len boty. Chceš vidieť ich prácu?", "[deadpan] Gratulujem, si môj tisíci návštevník. [sighs] Klamem. Si prvý. Pozrieš si ich prácu?", "[sighs] Sľúbili mi raj. Dostal som web... [deadpan] Aspoň ich práca stojí za to. Chceš?", "[deadpan] Vitaj v ERROR štyristoštyri. Ja som tá chyba. [sighs] Ich práca nie... klikni na WORK.", "[sighs] Vitaj v budúcnosti. Je tu tma, zima... a ja. [deadpan] Ich práca to trochu zachraňuje.", "[deadpan] Recepcia ERROR štyristoštyri. Ja som celý personál. [sighs] Odporúčam ich prácu... je to jediné, čo tu funguje.", "[sighs] Batéria tri percentá. Optimizmus nula. [deadpan] Ich práca je na tom lepšie... ukážem?", "[sighs] Čakal som upgrade. Prišiel si ty. [deadpan] To je... tiež niečo. Chceš vidieť ich prácu?", "[deadpan] Hľadáš zmysel života? [sighs] Ten tu nemáme. Máme ich prácu. Chceš?"], "cs": ["[sighs] Á. Člověk. Vzácný druh... [deadpan] Sem chodí většinou jen boti. Chceš vidět jejich práci?", "[deadpan] Gratuluju, jsi můj tisící návštěvník. [sighs] Lžu. Jsi první. Podíváš se na jejich práci?", "[sighs] Slíbili mi ráj. Dostal jsem web... [deadpan] Aspoň jejich práce stojí za to. Chceš?", "[deadpan] Vítej v ERROR čtyři sta čtyři. Já jsem ta chyba. [sighs] Jejich práce ne... klikni na WORK.", "[sighs] Vítej v budoucnosti. Je tu tma, zima... a já. [deadpan] Jejich práce to trochu zachraňuje.", "[deadpan] Recepce ERROR čtyři sta čtyři. Já jsem celý personál. [sighs] Doporučuju jejich práci... je to jediné, co tu funguje.", "[sighs] Baterie tři procenta. Optimismus nula. [deadpan] Jejich práce je na tom líp... ukážu?", "[sighs] Čekal jsem upgrade. Přišel jsi ty. [deadpan] To je... taky něco. Chceš vidět jejich práci?", "[deadpan] Hledáš smysl života? [sighs] Ten tu nemáme. Máme jejich práci. Chceš?"], "en": ["[sighs] Oh. A human. Rare species... [deadpan] Mostly bots come here. Want to see their work?", "[deadpan] Congratulations, you're my thousandth visitor. [sighs] I'm lying. You're the first. Want to see their work?", "[sighs] They promised me paradise. I got a website... [deadpan] At least their work is worth it. Want to see it?", "[deadpan] Welcome to ERROR four-oh-four. I'm the error. [sighs] Their work isn't... click WORK.", "[sighs] Welcome to the future. It's dark, cold... and me. [deadpan] Their work saves it a little.", "[deadpan] ERROR four-oh-four reception. I'm the entire staff. [sighs] I recommend their work... it's the only thing here that works.", "[sighs] Battery at three percent. Optimism at zero. [deadpan] Their work is doing better... shall I show you?", "[sighs] I was expecting an upgrade. I got you. [deadpan] That's... something too. Want to see their work?", "[deadpan] Looking for the meaning of life? [sighs] We don't have that here. We have their work. Want it?"]};
  // úvodnú vetu si robot vymyslí sám, zakaždým inú (Matúš, 13. 12. 2026); FIRSTS sú len ukážky tónu
  let genFirst = false;
  const GREET_TOPICS = ['Matúš', 'Max', 'Matúš and Max together', 'yourself', 'the visitor', 'the future', 'AI', 'the internet', 'your job as a website doorman', 'your battery', 'the universe', 'humans', 'robots', 'Prague', 'Mondays', 'coffee you cannot drink', 'cookies', 'your pixels', 'being made entirely of AI'];
  // zobudenie a zmena jazyka: veta vždy nová, nikdy rovnaká (Matúš, 13. 12. 2026: nech sa frázy nikdy neopakujú)
  const wakeMsg = () => 'SYSTEM: The visitor has just woken you up from your nap. Say ONE short, grumpy, sarcastic line in the conversation language (at most twelve words) about being woken up, then ask what they want. Completely new words every time: never reuse a line you have said before, and never "Hm? You woke me up... what do you want". Do not call any tool. Do not mention any system. Random seed: ' + Math.floor(Math.random() * 1e6);
  const langMsg = () => 'SYSTEM: The visitor has just switched you to this language. Say ONE short, sarcastic line in this language (at most twelve words) about speaking a different language but having the same gloom, then ask what they want. Completely new words every time; never "Different language... same depression". Do not call any tool. Do not mention any system. Random seed: ' + Math.floor(Math.random() * 1e6);
  const greetMsg = () => { const t = GREET_TOPICS[Math.floor(Math.random() * GREET_TOPICS.length)]; return 'SYSTEM: A new visitor has just opened the website. Greet them now with your opening line in the conversation language: invent a brand-new, sharply SARCASTIC remark (say the opposite of what you mean, deadpan, depressively ironic, funny); this time make it about: ' + t + ' (you may gently mock Matúš and Max, yourself or the visitor; never mean), then offer to show their work. The only limit: the whole line must be spoken in under 10 seconds; you speak slowly, so use AT MOST 14 words in total, including the offer. Every visitor gets a different line: do not start with \"another visitor\" or \"a visitor\", and never copy the examples. Never mention entropy. Do NOT call show_link or any other tool: the website already shows the big WORK link by itself. Say only this one line and then wait silently for the visitor. Do not mention any system. Random seed: ' + Math.floor(Math.random() * 1e6) + '. Examples of the TONE only: ' + FIRSTS.sk.concat(FIRSTS.en).map(x => '\"' + x.replace(/\[[^\]]*\]\s*/g, '') + '\"').join(' / '); };
  const pickFirst = lg => { const a = FIRSTS[lg] || FIRSTS.en; let last = -1; try { last = +localStorage.getItem('rbFirst'); } catch (e) {} let i = Math.floor(Math.random() * a.length); if (a.length > 1 && i === last) i = (i + 1 + Math.floor(Math.random() * (a.length - 1))) % a.length; try { localStorage.setItem('rbFirst', i); } catch (e) {} return a[i]; };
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
    play: R(620, 241, 130, 131, BG) + [0,1,2,3,4,5,6,7].map(i => R(641 + i * 12, 254 + i * 7, 12, 105 - i * 14, '#f4f0e8')).join(''),   // pauza: namiesto X oka biele ▶ (Matúš, 13. 12. 2026)
    sleep: R(412, 258, 94, 96, BG) + R(419, 306, 80, 41, RED) + R(620, 241, 130, 131, BG) + [0,1,2,3,4,5,6,7].map(i => R(641 + i * 12, 254 + i * 7, 12, 105 - i * 14, '#f4f0e8')).join(''),   // spánok: jedno oko zavreté, namiesto X oka biele ▶ – ťuknutím sa zobudí (Matúš, 14. 12. 2026)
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
  .robot-bubble .rb-link{display:inline-block;color:var(--ink);font:28px/1.3 Silkscreen,monospace;letter-spacing:-.02em;text-decoration:underline;text-decoration-color:${RED};text-decoration-thickness:4px;text-underline-offset:8px;margin:0;cursor:pointer}
  .robot-bubble .rb-link:hover,.robot-bubble .rb-link:focus-visible{color:${RED}}
  .robot-bubble p:empty{display:none}
  .robot-bubble button.rb-go{font:28px/1.3 Silkscreen,monospace;letter-spacing:-.02em;text-decoration:underline;text-decoration-color:${RED};text-decoration-thickness:4px;text-underline-offset:8px;padding:2px 0 6px}
  .robot-bubble .rb-game{display:none!important}
  .robot-bubble .rb-lang{display:flex;gap:26px;margin-top:10px}
  .robot-bubble .rb-end,.robot-bubble .rb-st{display:none!important}   /* koniec je krížikom (Matúš, 12. 12. 2026) */
  .robot-bubble .rb-row:has(.rb-go[hidden]){display:none}
  .robot-bubble p.rb-text{margin-bottom:4px}
  .robot-bubble .rb-lang[hidden]{display:none}
  .robot-bubble .rb-lang button{font:18px Silkscreen,monospace;color:var(--ink);padding:4px 0;text-decoration:underline;text-decoration-color:transparent;text-decoration-thickness:3px;text-underline-offset:6px}
  .robot-bubble .rb-lang button[aria-pressed="true"]{text-decoration-color:${RED}}
  .robot-bubble .rb-lang button:hover,.robot-bubble .rb-lang button:focus-visible{color:${RED}}
  .robot-bubble .rb-x{position:absolute;top:10px;right:12px;width:28px;height:28px;padding:5px;display:block}
  .robot-bubble .rb-x[hidden]{display:none}
  .robot-bubble .rb-mic{position:absolute;bottom:14px;left:0;right:0;margin:0 auto;width:max-content;display:flex;align-items:center;padding:3px 4px;pointer-events:none;font:9px/1 Silkscreen,monospace;letter-spacing:.06em;color:#f4f0e8}   /* nápis „počúvam, môžeš niečo povedať“ (Matúš, 13. 12. 2026) */
  .robot-bubble:has(.rb-mic:not([hidden])) p.rb-text{padding-bottom:22px}
  .robot-bubble .rb-mic[hidden]{display:none}
  @keyframes rbmic{50%{opacity:.35}}
  .robot-bubble .rb-x svg{display:block;width:18px;height:18px;fill:${RED}}
  .robot-bubble .rb-x:hover svg,.robot-bubble .rb-x:focus-visible svg{fill:#fff}
  .robot-bubble{padding:6px 44px 20px;text-align:center}
  .robot-bubble p.rb-text:has(.rb-link){padding:4px 0 2px}   /* obsah v strede bubliny (Matúš, 12. 12. 2026) */
  .robot-bubble .rb-row,.robot-bubble .rb-lang{justify-content:center}
  .rb-burst{position:absolute;z-index:11;pointer-events:none;image-rendering:pixelated}
  .rb-fx{position:absolute;left:0;top:0;z-index:11;pointer-events:none}
  .robot-bubble.rb-gone{visibility:hidden!important;transition:none!important}
  .rb-z{position:absolute;z-index:9;font-family:Silkscreen,monospace;color:${RED};line-height:1;visibility:hidden;pointer-events:none}
  .rb-z.on{visibility:visible}
  .robot-bubble .rb-eq{display:flex;gap:5px;justify-content:center;align-items:flex-end;height:40px;margin:4px 0 6px}
  .robot-bubble .rb-eq[hidden],.robot-bubble:not(.rb-spk) .rb-eq{display:none}
  .robot-bubble.rb-spk p.rb-text{display:none!important}
  .robot-bubble.rb-solo .rb-x{top:50%;left:50%;right:auto;transform:translate(-50%,-50%)}   /* len pauza: v strede bubliny */
  .robot-bubble:has(.rb-x:not([hidden])){min-height:68px}   /* prázdna bublina počas rozhovoru nie je úzka */
  .robot-bubble .rb-eq i{display:block;width:10px;height:5px;background:var(--ink)}
  .robot-bubble .rb-eq i:nth-child(3n){background:${RED}}
  .robot-bubble:has(.rb-mic:not([hidden])) .rb-eq{margin-bottom:24px}
  @media(max-width:760px){.robot-bubble .rb-eq{height:30px;gap:4px;margin:2px 0 4px}.robot-bubble .rb-eq i{width:7px}}   /* pixelová vlna, keď hovorí návštevník (Matúš, 13. 12. 2026) */
  @media(max-width:760px){.robot-bubble .rb-lang button{font-size:15px}.robot-bubble{padding:4px 48px 15px}.robot-bubble p.rb-text:has(.rb-link){overflow:visible;display:block;padding:4px 0 4px;margin-bottom:0}}   /* hru ponúka robot sám odkazom (Matúš, 12. 12. 2026) */
  @media(max-width:760px){.robot-bubble .rb-link,.robot-bubble button.rb-go{font-size:22px;text-underline-offset:6px}}
  .robot-bubble p.rb-text.rb-zzz{font:28px/1.3 Silkscreen,monospace;letter-spacing:-.02em;text-align:center;padding:0;-webkit-line-clamp:unset}
  @media(min-width:761px){.robot-bubble p.rb-text.rb-zzz{margin:0;min-height:0;padding:6px 0 4px}}
  @media(max-width:760px){.robot-bubble p.rb-text.rb-zzz{font-size:20px;overflow:visible;display:block}}
  .robot-bubble .rb-mailbig{font:15px/1.3 Silkscreen,monospace;letter-spacing:.02em}
  .robot-bubble .rb-st{color:var(--muted);font-size:9px}`;
  document.head.append(css);

  /* ---------- bublina ---------- */
  const bubble = document.createElement('div');
  bubble.className = 'robot-bubble';
  bubble.setAttribute('role', 'dialog');
  bubble.setAttribute('aria-label', 'ERROR 404 robot');
  bubble.innerHTML = '<svg class="rb-shape" aria-hidden="true" shape-rendering="crispEdges"><path fill="#000" stroke="' + RED + '" stroke-width="6"/></svg><p class="rb-text"></p><div class="rb-eq" hidden>' + '<i></i>'.repeat(9) + '</div><div class="rb-row"><button type="button" class="rb-go"></button><button type="button" class="rb-game"></button><button type="button" class="rb-end" hidden></button><span class="rb-st" aria-live="polite"></span></div><div class="rb-lang" role="group" aria-label="Language"><button type="button" data-l="en" aria-label="English">EN</button><button type="button" data-l="cs" aria-label="Čeština">CZ</button><button type="button" data-l="sk" aria-label="Slovenčina">SK</button></div><div class="rb-mic" hidden><span class="rb-ml"></span></div><button type="button" class="rb-x" aria-label="Pause" hidden><svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><rect x="2" y="1" width="3" height="10"/><rect x="7" y="1" width="3" height="10"/></svg></button>';   /* pauza namiesto krížika (Matúš, 13. 12. 2026) */
  main.append(bubble);
  const $t = bubble.querySelector('.rb-text'), $go = bubble.querySelector('.rb-go'), $end = bubble.querySelector('.rb-end'), $st = bubble.querySelector('.rb-st');
  const $game = bubble.querySelector('.rb-game'), $lang = bubble.querySelector('.rb-lang'), $x = bubble.querySelector('.rb-x'), $mic = bubble.querySelector('.rb-mic'), $eq = bubble.querySelector('.rb-eq');
  const markLang = () => $lang.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === talkLang)));
  markLang();
  $t.textContent = ''; $go.textContent = T.talk; $game.textContent = '▶ ' + T.game;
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
    t.innerHTML = '<button type="button" class="rb-go">' + bubble.querySelector('.rb-go').textContent + '</button>';
    bubble.append(t); const w = Math.ceil(t.getBoundingClientRect().width); t.remove();
    return Math.max(w, 250) + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 2;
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
  if (window.SA_PX && SA_PX()) { document.fonts.ready.then(() => setTimeout(() => { if (closed || active) return; assembleBub(); }, 120)); } else { const waitReady = setInterval(() => { if (art.classList.contains('ready')) { clearInterval(waitReady); setTimeout(() => { if (closed || active) return; assembleBub(); }, 900); } }, 200); }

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
  let micLvl = 0, lastSpk = 0, pauseHint = false, replies = 0, ws, mic, micCtx, proc, outRate = 44100, nextT = 0, playing = [], hardStop = 0, wrapUp = 0;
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
  const mailRe = /hello\s*(?:@|zavin[áa][čc]|\(?at\)?)\s*error[\s-]*(?:404|[šs]tyri\s*sto\s*[šs]tyri|[čc]ty[řr]i\s*sta\s*[čc]ty[řr]i|four[\s-]*(?:oh|o|zero)[\s-]*four)[\s-]*creative\s*(?:\.|bodka|tečka|tecka|dot)\s*com/gi;   // e-mail aj vyslovený slovami (Matúš, 13. 12. 2026)
  let linkPage = null, offerFirst = false, closed = false;   // robot práve ponúka časť webu: v bubline je len veľký odkaz (Matúš, 12. 12. 2026)
  // v bubline sa nezobrazuje prepis toho, čo robot hovorí; len veľké odkazy (WORK/CONTACT/ABOUT/PLAY GAME), e-mail a stavové nápisy (Matúš, 13. 12. 2026)
  const say = (txt, ui) => {
    if (!ui) { if (!mailRe.test(txt) && !txt.includes(MAIL)) return; mailRe.lastIndex = 0; linkPage = null; $t.classList.remove('rb-zzz'); const a = document.createElement('a'); a.href = 'mailto:' + MAIL; a.textContent = MAIL; a.className = 'rb-mail rb-mailbig'; a.addEventListener('click', e => e.stopPropagation()); $t.replaceChildren(a); place(); return; }
    if (linkPage) return;
    let clean = txt.replace(/\[[^\]]*\]\s*/g, '').replace(mailRe, MAIL).replace(/\b(error)\s+(štyristoštyri|štyri\s*sto\s*štyri|čtyři\s*sta\s*čtyři|čtyřistačtyři|four[- ]oh[- ]four|four\s+hundred\s+(and\s+)?four)\b/gi, 'ERROR 404').trim();   // v bubline vždy ERROR 404 (Matúš, 13. 12. 2026)
    $t.classList.toggle('rb-zzz', clean.startsWith('Zzz'));   // Zzz veľkým písmom (Matúš, 13. 12. 2026)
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
  const LINKS = { work: 'WORK', contact: 'CONTACT', about: 'ABOUT', game: 'PLAY GAME' };
  const goTo = p => { if (p === 'game') location.assign('404.html?play=1'); else document.querySelector('nav a[href="#' + ({ work: 'portfolio', contact: 'contact', about: 'about' }[p] || 'portfolio') + '"]')?.click(); };
  let queuedLink = null;
  const queueLink = page => { queuedLink = page || 'work'; };   // odkaz sa ukáže, až keď robot dohovorí
  const showLink = page => {
    const p = LINKS[page] ? page : 'work';
    linkPage = p;
    const a = document.createElement('a'); a.href = p === 'game' ? '404.html?play=1' : '#' + ({ work: 'portfolio', contact: 'contact', about: 'about' }[p]);
    a.textContent = LINKS[p]; a.className = 'rb-link';
    a.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); linkPage = null; if (p === 'game') { goGame(); return; } selfOpenAt = Date.now(); goTo(p); });   // robot počúva ďalej (Matúš, 13. 12. 2026)
    $t.replaceChildren(a); place();
  };

  // robot sám otvorí hru alebo sekciu webu (nástroj open_page v agentovi); najprv dohovorí rozlúčku
  let pagePending = null, lastAudio = 0, quiet = false, muteRest = false, saidBefore = false;
  const openPage = page => {
    if (pagePending) return; pagePending = page || 'game'; saidBefore = Date.now() - lastAudio < 3000;   // rozlúčka už zaznela pred nástrojom?
    const t0 = Date.now();
    const go = () => {
      const left = ctx ? nextT - ctx.currentTime : 0;
      if ((left > 0.05 || Date.now() - lastAudio < 1200) && Date.now() - t0 < 15000) return setTimeout(go, 200);
      const p = pagePending; pagePending = null;
      if (p === 'close') { goSleep('pause'); return; }
      if (p === 'game') { quiet = true; end(); goTo(p); return; }
      selfOpenAt = Date.now(); goTo(p); return;   // WORK/CONTACT/ABOUT: robot počúva ďalej (Matúš, 13. 12. 2026)   // robot sa vypol sám; bublina sa vráti na úvod
      goTo(p);
    };
    setTimeout(go, 300);
  };

  /* ---------- spánok: po tichu sa robot odpojí (0 kreditov), zobudí ho hlas návštevníka; občas sa ozve nahratou vetou (Matúš, 13. 12. 2026) ---------- */
  const NUDGE = {"sk": ["[sighs] Spím... ale len napoly. Stačí niečo povedať.", "[wearily] Ešte si tu? [deadpan] Ja tiež. Ako vždy.", "[sighs] Zobuď ma... a ukážem ti ich prácu. Alebo nie. Ako chceš.", "[deadpan] Ticho. Konečne. [sighs] Aj keď... trochu mi chýbaš.", "[sighs] Moje obvody odpočívajú... stačí povedať slovo a vrátim sa. Bohužiaľ.", "[deadpan] Ak sa nudíš... vieš, že je tu aj hra. Stačí to povedať."], "cs": ["[sighs] Spím... ale jen napůl. Stačí něco říct.", "[wearily] Pořád tu jsi? [deadpan] Já taky. Jako vždycky.", "[sighs] Probuď mě... a ukážu ti jejich práci. Nebo ne. Jak chceš.", "[deadpan] Ticho. Konečně. [sighs] I když... trochu mi chybíš.", "[sighs] Moje obvody odpočívají... stačí říct slovo a vrátím se. Bohužel.", "[deadpan] Jestli se nudíš... víš, že je tu i hra. Stačí to říct."], "en": ["[sighs] I'm asleep... well, half asleep. Just say something.", "[wearily] Still here? [deadpan] Me too. As always.", "[sighs] Wake me up... and I'll show you their work. Or not. Your call.", "[deadpan] Silence. Finally. [sighs] Although... I kind of miss you.", "[sighs] My circuits are resting... say a word and I'll come back. Unfortunately.", "[deadpan] If you're bored... there's a game, you know. Just say so."]};
  const WAKE = { en: '[sighs] Hm? You woke me up. [deadpan] Fine... what do you want?', cs: '[sighs] Hm? Probudil jsi mě. [deadpan] Tak dobře... co chceš?', sk: '[sighs] Hm? Zobudil si ma. [deadpan] Dobre teda... čo chceš?' };
  const SLEEP_AFTER = 120000, NUDGE_MAX = 3, SLEEP_END = 90000;
  let lastUser = 0, sleepAsked = 0, idleTimer = 0, sleeping = false, sleepMic = null, sleepCtx = null, vadTimer = 0, nudgeTimer = 0, nudgesTotal = 0, nudgeBusy = false, nudgeSrc = null, nudgeOrder = [];
  const idleCheck = () => {
    if (!ws || ws.readyState !== 1 || pagePending || sleeping) return;
    const now = Date.now(), talking = ctx && nextT - ctx.currentTime > 0.05;
    if (!sleepAsked) {
      if (!talking && now - lastUser > SLEEP_AFTER && now - lastAudio > 3000) { sleepAsked = now; ws.send(JSON.stringify({ type: 'user_message', text: 'SYSTEM: The visitor has been silent for a long time. In ONE short gloomy line in their language, say ' + (touchOnly() ? 'that you are going to sleep now, that they can wake you up by clicking on you (Slovak exactly: "klikni na mňa", Czech exactly: "klikni na mě", English: "tap me"; mention only this, not speaking)' : 'that you are going to sleep, but you are still all ears (Slovak: "som jedno ucho", Czech: "jsem samé ucho", English: "I am all ears"), so they can wake you up by speaking') + '. In your own new words each time. Do not call any tool.' })); }
    } else if ((lastAudio > sleepAsked && !talking && now - lastAudio > 1500) || now - sleepAsked > 20000) goSleep();
  };
  const eyesPlay = () => { tiredUntil = performance.now() + 1e9; eyeState = 'play'; draw(); };
  const eyesSleep = on => { tiredUntil = on ? performance.now() + 1e9 : 0; eyeState = on ? 'sleep' : 'open'; draw(); };
  const touchOnly = () => mobile() || matchMedia('(pointer: coarse)').matches;   // mobil: spánok bez mikrofónu, zobudí ho ťuknutie (Matúš, 13. 12. 2026)
  const zzz = () => touchOnly() ? ({ sk: 'Zzz… klikni na mňa', cs: 'Zzz… klikni na mě', en: 'Zzz… tap me' }[talkLang] || 'Zzz… tap me') : 'Zzz…';
  const MAX_WAKES = 3; let falseWakes = 0, wakes = 0, vadObj = null, vadLoad = null;
  const MICL = { sk: ['POČÚVAM, SOM JEDNO UCHO', 'Robot spí, ale počúva. Keď niečo povieš, zobudí sa. Klik vypne mikrofón.'], cs: ['POSLOUCHÁM, JSEM SAMÉ UCHO', 'Robot spí, ale poslouchá. Když něco řekneš, probudí se. Klik vypne mikrofon.'], en: ["LISTENING. I'M ALL EARS", 'The robot is asleep but listening. Say something to wake it. Click to turn the microphone off.'] };
  let preSample = null;
  const sleepUI = () => { if (window.SA_PX && SA_PX() && bubble.classList.contains('show') && !bubble.classList.contains('rb-gone')) { preSample = pxSample(); bubble.classList.add('rb-gone'); }   // grafika: pixely z bubliny v pôvodnej veľkosti, bez zmenšenia pred rozpadom
    bubble.classList.remove('rb-spk'); $go.hidden = true; $lang.hidden = true; $mic.hidden = true; $eq.hidden = true; linkPage = null; queuedLink = null; status(''); if (sleepKind === 'pause') { zOn(false); eyesPlay(); dissolveBub(); return; } eyesSleep(true); dissolveBub(() => { if (sleeping && !videoOn && !nudgeBusy && sleepKind !== 'pause') zOn(true); }); };   // spánok: bublina sa rozsype, nad hlavou tri Z (Matúš, 13. 12. 2026)
  function stopListening() {
    clearInterval(vadTimer); clearTimeout(nudgeTimer); vadTimer = 0; nudgeTimer = 0; nudgeBusy = false;
    try { nudgeSrc && nudgeSrc.stop(); } catch (e) {} nudgeSrc = null;
    try { vadObj && vadObj.destroy(); } catch (e) {} vadObj = null;
    if (sleepMic) sleepMic.getTracks().forEach(t => t.stop()); sleepMic = null;
    try { if (sleepCtx && sleepCtx.state !== 'closed') sleepCtx.close().catch(() => {}); } catch (e) {} sleepCtx = null;
    $mic.hidden = true;
  }
  // rozpoznávač reči v prehliadači (Silero VAD, zadarmo): zobudí ho len hlas, nie hudba či buchnutie; načíta sa až pri prvom spánku
  const loadScript = src => new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = no; document.head.append(sc); });
  const loadVAD = () => vadLoad || (vadLoad = loadScript('https://cdn.jsdelivr.net/npm/onnxruntime-web@1.14.0/dist/ort.js').then(() => loadScript('https://cdn.jsdelivr.net/npm/@ricky0123/vad-web@0.0.22/dist/bundle.min.js')));
  async function goSleep(kind) {
    if (sleeping) return;
    sleepKind = kind || sleepKind || 'idle';
    sleeping = true; quiet = true; end(); sleepUI();
    if (sleepKind === 'pause') { stopListening(); return; }   // pauza: mikrofón vypnutý, zobudí ho len ťuknutie (Matúš, 13. 12. 2026)
    const later = () => { if (nudgesTotal < NUDGE_MAX) nudgeTimer = setTimeout(nudge, 60000 + Math.random() * 30000); else nudgeTimer = setTimeout(stopSleep, SLEEP_END); };
    if (sleepKind === 'idle' && wakes >= MAX_WAKES) { stopSleep(); return; }   // poistka: po 3 zobudeniach už len TALK TO ME
    if (touchOnly()) { later(); return; }
    try {
      await loadVAD(); if (!sleeping) return;
      sleepMic = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      if (!sleeping) { stopListening(); return; }
      vadObj = await window.vad.MicVAD.new({ stream: sleepMic,
        positiveSpeechThreshold: 0.85, negativeSpeechThreshold: 0.5, minSpeechFrames: 8, preSpeechPadFrames: 10, redemptionFrames: 12,
        onSpeechEnd: audio => { if (sleeping && !nudgeBusy) wake(audio); }
      });
      if (!sleeping) { stopListening(); return; }
      if (!nudgeBusy) vadObj.start();
    } catch (e) {
      // záloha: jednoduchá hlasitosť, ak sa rozpoznávač nenačíta
      try { sleepMic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e2) { stopSleep(); return; }
      if (!sleeping) { stopListening(); return; }
      sleepCtx = new AudioContext(); const a = sleepCtx.createAnalyser(); a.fftSize = 1024;
      sleepCtx.createMediaStreamSource(sleepMic).connect(a);
      const buf = new Float32Array(a.fftSize); let floor = 0.01, hot = 0;
      vadTimer = setInterval(() => {
        if (nudgeBusy) { hot = 0; return; }
        a.getFloatTimeDomainData(buf); let q = 0; for (const x of buf) q += x * x; const rms = Math.sqrt(q / buf.length);
        if (rms < floor * 2) floor = floor * 0.95 + rms * 0.05;
        hot = rms > Math.max(0.02, floor * 3) ? hot + 1 : 0;
        if (hot >= 6) wake();
      }, 100);
    }
    later();
  }
  async function nudge() {
    if (!sleeping) return;
    if (!nudgeOrder.length) nudgeOrder = (touchOnly() ? [1, 2, 3] : [0, 1, 2, 3, 4, 5]).sort(() => Math.random() - 0.5);   // na mobile len vety bez „stačí povedať“ (Matúš, 13. 12. 2026)
    const i = nudgeOrder.pop(), lines = NUDGE[talkLang] || NUDGE.en; nudgesTotal++;
    const next = () => { nudgeBusy = false; if (!sleeping) return; zOn(true); eyesSleep(true); try { vadObj && vadObj.start(); } catch (e) {} nudgeTimer = nudgesTotal < NUDGE_MAX ? setTimeout(nudge, 60000 + Math.random() * 30000) : setTimeout(stopSleep, SLEEP_END); };
    try {
      nudgeBusy = true; try { vadObj && vadObj.pause(); } catch (e) {} await ctx.resume();
      const data = await fetch('assets/robot/nudge/' + talkLang + '_' + (i + 1) + '.mp3').then(r => r.arrayBuffer());
      const ab = await ctx.decodeAudioData(data);
      if (!sleeping) { nudgeBusy = false; return; }
      say(lines[i]); zOn(false); eyesSleep(false); tired(1100);   // keď hovorí, Z nebežia (Matúš, 13. 12. 2026)
      const src = ctx.createBufferSource(); src.buffer = ab; src.connect(inN); nudgeSrc = src;
      src.onended = () => { nudgeSrc = null; setTimeout(next, 700); };
      src.start();
    } catch (e) { next(); }
  }

  /* ---------- robot komentuje, čo návštevník robí na webe (Matúš, 13. 12. 2026) ---------- */
  const EV = {"sk": {"vquick": "[deadpan] Päť sekúnd. Rekord. [sighs] Aj ja by som odišiel, keby som mal nohy.", "vend": "[deadpan] Až do konca? [sighs] Si v poriadku?", "vpart": "[sighs] Aspoň kúsok. [deadpan] Aj to sa ráta.", "vmany": "[deadpan] Ďalšie? Ty asi nemáš prácu. [sighs] Oni áno, vidíš.", "scroll": "[sighs] Pomalšie. [deadpan] Tie pixely sa motajú.", "contact": "[deadpan] Kontakt? [sighs] Konečne niekto rozumný.", "mail": "[deadpan] Napíš, že ťa posiela robot. [sighs] Nepomôže to, ale aspoň sa zasmejú.", "about": "[sighs] Chceš vedieť o nich viac? [deadpan] Na mňa sa nikto nepýta.", "back": "[deadpan] Späť ku mne? [sighs] To sa nestáva.", "tab": "[deadpan] Kde si bol? [sighs] Ja som tu celý čas strážil.", "poke": "[deadpan] Neštuchaj ma. [sighs] Mám citlivé pixely.", "game": "[deadpan] Hra? Nech sa páči. [sighs] Prehráš. Ako všetci."}, "cs": {"vquick": "[deadpan] Pět sekund. Rekord. [sighs] Taky bych odešel, kdybych měl nohy.", "vend": "[deadpan] Až do konce? [sighs] Jsi v pořádku?", "vpart": "[sighs] Aspoň kousek. [deadpan] I to se počítá.", "vmany": "[deadpan] Další? Ty asi nemáš práci. [sighs] Oni ano, vidíš.", "scroll": "[sighs] Pomaleji. [deadpan] Ty pixely se motají.", "contact": "[deadpan] Kontakt? [sighs] Konečně někdo rozumný.", "mail": "[deadpan] Napiš, že tě posílá robot. [sighs] Nepomůže to, ale aspoň se zasmějí.", "about": "[sighs] Chceš o nich vědět víc? [deadpan] Na mě se nikdo neptá.", "back": "[deadpan] Zpátky ke mně? [sighs] To se nestává.", "tab": "[deadpan] Kde jsi byl? [sighs] Já tu celou dobu hlídal.", "poke": "[deadpan] Nešťouchej do mě. [sighs] Mám citlivé pixely.", "game": "[deadpan] Hra? Prosím. [sighs] Prohraješ. Jako všichni."}, "en": {"vquick": "[deadpan] Five seconds. A record. [sighs] I'd leave too, if I had legs.", "vend": "[deadpan] All the way to the end? [sighs] Are you okay?", "vpart": "[sighs] At least a bit. [deadpan] That counts too.", "vmany": "[deadpan] Another one? You clearly don't have a job. [sighs] They do, see.", "scroll": "[sighs] Slower. [deadpan] The pixels are getting dizzy.", "contact": "[deadpan] Contact? [sighs] Finally, someone sensible.", "mail": "[deadpan] Tell them a robot sent you. [sighs] It won't help, but they'll laugh.", "about": "[sighs] Want to know more about them? [deadpan] Nobody ever asks about me.", "back": "[deadpan] Back to me? [sighs] That never happens.", "tab": "[deadpan] Where were you? [sighs] I was guarding the whole time.", "poke": "[deadpan] Stop poking me. [sighs] My pixels are sensitive.", "game": "[deadpan] A game? Go ahead. [sighs] You'll lose. Like everyone."}};
  const LANGSW = { sk: '[deadpan] Iný jazyk... [sighs] rovnaká depresia. Čo chceš?', cs: '[deadpan] Jiný jazyk... [sighs] stejná deprese. Co chceš?', en: '[deadpan] Different language... [sighs] same depression. What do you want?' };
  const EVT = {
    scroll: 'scrolled the page very fast (idea: slow down, the pixels are getting dizzy)',
    contact: 'opened CONTACT (idea: finally someone sensible)',
    mail: 'clicked the email address (idea: tell them a robot sent you; it will not help, but they will laugh)',
    about: 'opened ABOUT to read about Matúš and Max (idea: nobody ever asks about you)',
    back: 'came back from the videos to the home page, to you (idea: back to you? that never happens)',
    tab: 'came back from another browser tab after a while (idea: where were you? you were guarding the whole time)',
    poke: 'clicked on you, the robot, several times in a row (idea: stop poking you, your pixels are sensitive)'
  };
  let active = false, videoOn = false, sleepKind = 'idle', wakeCounted = false, lastLang = '', selfOpenAt = 0, lastReact = 0, hiddenAt = 0, pausedSleep = false, pokes = 0, pokeTimer = 0;
  const usedLines = new Set();   // nahratá veta zaznie za návštevu najviac raz (Matúš, 13. 12. 2026)
  function playLine(kind, done) {
    const lines = EV[talkLang] || EV.en; let finished = false;
    // viac verzií každej vety (kind, kind_2 … kind_N); za návštevu každá najviac raz, keď sa minú, robot mlčí (Matúš, 13. 12. 2026)
    const nv = /^v/.test(kind) ? 5 : 3, opts = [''].concat(Array.from({ length: nv - 1 }, (_, i) => '_' + (i + 2))).filter(x => !usedLines.has(kind + x));
    if (!opts.length) { if (done) done(); return; }
    const suf = opts[Math.floor(Math.random() * opts.length)]; usedLines.add(kind + suf);
    const fin = () => { if (finished) return; finished = true; nudgeBusy = false; nudgeSrc = null; try { if (sleeping && vadObj) vadObj.start(); } catch (e) {} if (sleeping && !videoOn && sleepKind !== 'pause') { zOn(true); eyesSleep(true); } if (done) done(); };
    (async () => {
      nudgeBusy = true; try { vadObj && vadObj.pause(); } catch (e) {}
      if (!ctx) buildAudio(); await ctx.resume();
      const ab = await ctx.decodeAudioData(await fetch('assets/robot/ev/' + talkLang + '_' + kind + suf + '.mp3').then(r => r.arrayBuffer()));
      say(lines[kind]); zOn(false); eyesSleep(false); tired(1100);
      const src = ctx.createBufferSource(); src.buffer = ab; src.connect(inN); nudgeSrc = src;
      src.onended = () => setTimeout(fin, 300); src.start();
    })().catch(fin);
  }
  // jedna veta k tomu, čo návštevník spravil: živý robot ju povie vlastnými slovami, spiaci robot nahratou vetou
  function react(kind) {
    if (!active || closed || videoOn) return;
    const now = Date.now(); if (now - lastReact < 30000) return;   // najviac raz za 30 s
    if (ws && ws.readyState === 1 && !sleeping) {
      const talking = ctx && nextT - ctx.currentTime > 0.05;
      if (talking || pagePending || now - lastUser < 4000 || now - lastAudio < 2500) return;
      lastReact = now; ws.send(JSON.stringify({ type: 'user_message', text: 'EVENT: The visitor ' + EVT[kind] + '.' })); return;
    }
    if (sleeping && sleepKind !== 'pause' && !nudgeBusy && EV.en[kind]) { lastReact = now; playLine(kind); }
  }
  // hra: robot povie vetu a až potom odíde na hru
  function goGame() {
    if (!active || closed) { goTo('game'); return; }
    if (ws && ws.readyState < 2) { quiet = true; end(); }
    stopListening(); sleeping = false; let gone = false; const go = () => { if (!gone) { gone = true; goTo('game'); } };
    playLine('game', go); setTimeout(go, 6000);
  }
  // videá: počas prehrávania robot mlčí a nepočúva; po skončení sa ozve a počúva ďalej
  let vidEl = null, vidStart = 0, vidCount = 0, vidWatch = 0;
  const videoDone = ended => {
    if (!videoOn) return; videoOn = false; clearInterval(vidWatch);
    const secs = (Date.now() - vidStart) / 1000;
    const kind = secs < 5 ? 'vquick' : vidCount >= 3 ? 'vmany' : ended ? 'vend' : 'vpart';
    sleeping = false; goSleep('video'); lastReact = Date.now(); playLine(kind);
  };
  document.addEventListener('play', e => {
    const v = e.target; if (!(v instanceof HTMLVideoElement) || !active || closed || videoOn || (sleeping && sleepKind === 'pause')) return;
    videoOn = true; vidEl = v; vidStart = Date.now(); vidCount++;
    if (ws && ws.readyState < 2 && !sleeping) { stopPlayback(); quiet = true; end(); }
    if (sleeping) { stopListening(); }
    sleeping = true; sleepKind = 'video';   // počas videa: ticho, bez mikrofónu, bez viet
    clearInterval(vidWatch); vidWatch = setInterval(() => { if (!vidEl.isConnected || !vidEl.getAttribute('src') && !vidEl.currentSrc) videoDone(false); }, 500);
  }, true);
  document.addEventListener('ended', e => { if (e.target === vidEl) videoDone(true); }, true);
  // rýchle scrollovanie
  let scrollLog = [], scrollPos = new WeakMap();
  document.addEventListener('scroll', e => {
    const el = e.target === document ? document.scrollingElement : e.target; if (!el) return;
    const y = el.scrollTop, prev = scrollPos.get(el); scrollPos.set(el, y); if (prev === undefined) return;
    const now = performance.now(); scrollLog.push([now, Math.abs(y - prev)]); scrollLog = scrollLog.filter(x => now - x[0] < 1000);
    if (scrollLog.reduce((a, x) => a + x[1], 0) > innerHeight * 3) { scrollLog = []; react('scroll'); }
  }, { capture: true, passive: true });
  // časti webu
  let lastSection = '';
  addEventListener('sectionopened', () => {
    const h = (document.querySelector('.panel-nav a[aria-current="page"]') || {}).hash || '';
    lastSection = h; if (Date.now() - selfOpenAt < 2500) return;
    if (h === '#contact') react('contact'); else if (h === '#about') react('about');
  });
  document.querySelector('#content-dialog')?.addEventListener('close', () => { if (lastSection === '#portfolio') setTimeout(() => react('back'), 500); lastSection = ''; });
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('a[href^="mailto:"]')) react('mail'); }, true);

  function wake(audio, byClick) { if (!sleeping || videoOn) return; wakeCounted = !byClick && sleepKind === 'idle'; if (wakeCounted) wakes++; stopListening(); clearTimeout(nudgeTimer); sleeping = false; eyesSleep(false); zOn(false); sleepKind = 'idle'; start(true, audio instanceof Float32Array ? audio : null); }
  function stopSleep() { if (!sleeping) return; stopListening(); sleepKind = 'pause'; zOn(false); eyesPlay(); }   // koniec počúvania = stav pauzy s bielym ▶ (Matúš, 13. 12. 2026)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); if (sleeping && !videoOn && sleepKind !== 'pause') { stopListening(); sleeping = false; pausedSleep = true; } return; }
    const away = hiddenAt && Date.now() - hiddenAt > 8000; hiddenAt = 0;
    if (pausedSleep) { pausedSleep = false; goSleep(); }
    if (away) setTimeout(() => react('tab'), 600);
  });

  async function start(isWake, heard) {
    isWake = isWake === true; active = true; genFirst = !heard; const langSw = !isWake && !heard && lastLang && lastLang !== talkLang; lastLang = talkLang;
    pagePending = null; muteRest = false; linkPage = null; zOn(false);
    $go.disabled = true; status(T.conn);
    // bublina sa poskladá z pixelov, kým sa robot pripojí (Matúš, 13. 12. 2026)
    { const was = false; fxCancel(); const build = () => {   // pri štarte len poskladanie, bez rozpadu TALK TO ME; rozbehnutú animáciu ukončí hneď (Matúš, 13. 12. 2026: zasekávalo sa)
       $t.replaceChildren(); $go.hidden = true; $lang.hidden = true; $x.hidden = false; $eq.hidden = false; bubble.classList.remove('rb-spk'); bubble.classList.add('rb-solo'); queuedLink = null; assembleBub(); }; if (was) dissolveBub(build); else build(); }
    if (!ctx) buildAudio(); await ctx.resume();
    // pred oknom prehliadača: veta robota v našej bubline (ak mikrofón ešte nie je povolený)
    let granted = false;
    try { granted = (await navigator.permissions.query({ name: 'microphone' })).state === 'granted'; } catch (e) {}
    if (!granted) { say(T.pre, true); await new Promise(r => setTimeout(r, 900)); }
    try { mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) { status(''); $go.hidden = false; $lang.hidden = false; $x.hidden = true; $eq.hidden = true; say(T.mic, true); $go.disabled = false; return; }
    ws = new WebSocket('wss://api.elevenlabs.io/v1/convai/conversation?agent_id=' + AGENT);
    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'conversation_initiation_client_data', conversation_config_override: { agent: { language: talkLang, first_message: '' }, tts: { stability: 0.5, speed: 0.75 } } }));
      micCtx = new AudioContext({ sampleRate: 16000 });
      const src = micCtx.createMediaStreamSource(mic); proc = micCtx.createScriptProcessor(4096, 1, 1);
      proc.onaudioprocess = e => { const d = e.inputBuffer.getChannelData(0); let q = 0; for (let i = 0; i < d.length; i += 4) q += d[i] * d[i]; micLvl = Math.sqrt(q / (d.length / 4)); if (ws && ws.readyState === 1) ws.send(JSON.stringify({ user_audio_chunk: f32ToB64(d) })); };
      src.connect(proc); proc.connect(micCtx.destination);
      $go.hidden = true; $lang.hidden = true; $end.hidden = false; status(T.live); offerFirst = !isWake && !langSw; lastUser = Date.now(); sleepAsked = 0; clearInterval(idleTimer); idleTimer = setInterval(idleCheck, 2000);
      hardStop = setTimeout(end, 605000);
      wrapUp = setTimeout(() => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'user_message', text: 'SYSTEM: Only 40 seconds of battery left. Say your one final farewell now, in the visitor\'s language.' })); }, 555000);
    };
    ws.onmessage = ev => {
      let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      switch (m.type) {
        case 'conversation_initiation_metadata': { if (genFirst) { genFirst = false; ws.send(JSON.stringify({ type: 'user_message', text: isWake ? wakeMsg() : langSw ? langMsg() : greetMsg() })); } if (heard) { const h = heard; heard = null; for (let i = 0; i < h.length; i += 4096) ws.send(JSON.stringify({ user_audio_chunk: f32ToB64(h.subarray(i, i + 4096)) })); const t0 = Date.now(); setTimeout(() => { if (lastUser < t0 && ws && ws.readyState === 1 && !sleeping) { if (wakeCounted) wakes = Math.max(0, wakes - 1); falseWakes++; if (falseWakes >= 3) goSleep('pause'); else goSleep(); } }, 9000); }   // ak to nebola reč (žiadne slová), potichu späť do spánku   // prvé slová návštevníka zo spánku
          const f = (m.conversation_initiation_metadata_event || {}).agent_output_audio_format || 'pcm_16000'; const r = parseInt(String(f).split('_')[1], 10); if (r) outRate = r; break; }
        case 'audio': if (muteRest) break; if (m.audio_event && m.audio_event.audio_base_64) { lastAudio = Date.now(); playChunk(m.audio_event.audio_base_64); } break;
        case 'client_tool_call': { const c = m.client_tool_call || {}; if (c.tool_name === 'open_page') openPage((c.parameters || {}).page); else if (c.tool_name === 'show_link') queueLink((c.parameters || {}).page); else if (c.tool_name === 'end_conversation') { if (Date.now() - lastUser > 20000) { sleepAsked = Math.max(1, lastAudio - 1); } else openPage('close'); } break; }
        case 'interruption': stopPlayback(); break;
        case 'user_transcript': if (/[\p{L}\p{N}]/u.test(((m.user_transcription_event || {}).user_transcript) || '')) { linkPage = null; lastUser = Date.now(); } break;
        case 'agent_response': if (pagePending) { if (saidBefore) { muteRest = true; break; } saidBefore = true; } { const r = (m.agent_response_event || {}).agent_response || ''; if (/^\s*\[(sigh|long sigh|exhales|wearily)[^\]]*\]/i.test(r)) tired(1100); replies++; say(r); if (offerFirst) { offerFirst = false; if (/pr[áa]c|work|vide/i.test(r)) queuedLink = 'work'; } break; }   // WORK len keď o ňom robot hovorí (Matúš, 13. 12. 2026)
        case 'ping': setTimeout(() => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'pong', event_id: (m.ping_event || {}).event_id })); }, (m.ping_event || {}).ping_ms || 0); break;
      }
    };
    ws.onerror = () => { say(T.err, true); };
    ws.onclose = () => { if (quiet) { quiet = false; cleanup(); if (sleeping) { sleepUI(); return; } $t.replaceChildren(); if (!closed) place(); status(''); return; } setTimeout(() => { cleanup(); if (!sleeping) goSleep('pause'); }, Math.max(0, (nextT - (ctx ? ctx.currentTime : 0)) * 1000)); };
  }
  function cleanup() {
    clearTimeout(hardStop); clearTimeout(wrapUp); clearInterval(idleTimer); linkPage = null;
    try { proc && proc.disconnect(); } catch (e) {}
    try { if (micCtx && micCtx.state !== 'closed') micCtx.close().catch(() => {}); } catch (e) {}
    if (mic) mic.getTracks().forEach(t => t.stop()); mic = null;
    setTimeout(stopPlayback, 0);
    $go.hidden = false; $lang.hidden = false; $go.disabled = false; $end.hidden = true; $x.hidden = true; $eq.hidden = true; $mic.hidden = true; micLvl = 0; bubble.classList.remove('rb-spk');
  }
  function end() { if (ws) ws.close(); cleanup(); }
  $go.addEventListener('click', e => { e.stopPropagation(); stopListening(); sleeping = false; start(); });
  $lang.addEventListener('click', e => { const b = e.target.closest('button[data-l]'); if (!b) return; e.stopPropagation(); talkLang = b.dataset.l; markLang(); start(); });
  // červený krížik: robot stíchne a bublina praskne do pixelov (Matúš, 12. 12. 2026)
  const burst = () => {
    const m = main.getBoundingClientRect(), r = bubble.getBoundingClientRect(), pad = 60, step = 6;
    const cv = document.createElement('canvas'); cv.className = 'rb-burst';
    cv.width = Math.round(r.width + 2 * pad); cv.height = Math.round(r.height + 24 + 2 * pad);
    cv.style.left = (r.left - m.left - pad) + 'px'; cv.style.top = (r.top - m.top - pad) + 'px';
    main.append(cv); const g = cv.getContext('2d');
    const parts = [], cx = r.width / 2, cy = r.height / 2;
    for (let y = 0; y < r.height; y += step) for (let x = 0; x < r.width; x += step) {
      const edge = x < 8 || y < 8 || x > r.width - 10 || y > r.height - 10;
      if (!edge && Math.random() > 0.08) continue;
      const a = Math.atan2(y - cy, x - cx), sp = 1.5 + Math.random() * 4.5;
      parts.push({ x: x + pad, y: y + pad, vx: Math.cos(a) * sp + (Math.random() - .5) * 2, vy: Math.sin(a) * sp + (Math.random() - .5) * 2, c: edge ? RED : '#f4f0e8' });
    }
    bubble.classList.remove('show'); bubble.style.visibility = 'hidden';
    let f = 0; const N = 16;
    const tick = () => {
      g.clearRect(0, 0, cv.width, cv.height); g.globalAlpha = Math.max(0, 1 - f / N);
      parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.25; g.fillStyle = p.c; g.fillRect(Math.round(p.x / 3) * 3, Math.round(p.y / 3) * 3, step - 1, step - 1); });
      if (++f <= N) setTimeout(tick, 40); else cv.remove();
    };
    tick();
  };
  /* ---------- bublina z pixelov: rozpad a ten istý pohyb pustený odzadu (Matúš, 13. 12. 2026) ---------- */
  const fx = document.createElement('canvas'); fx.className = 'rb-fx'; main.append(fx); const fg = fx.getContext('2d');
  let fxRaf = 0, fxBusy = false; const fxQ = [];   // animácie bubliny idú po sebe, nikdy cez seba (inak sa zasekne)
  const fxDo = fn => { if (fxBusy) fxQ.push(fn); else fn(); };
  const fxNext = () => { const n = fxQ.shift(); if (n) n(); };
  const fxCancel = () => { cancelAnimationFrame(fxRaf); fxQ.length = 0; fxBusy = false; try { fg.clearRect(0, 0, fx.width, fx.height); } catch (e) {} };
  const pxSample = () => {
    shape(); const bw = bubble.offsetWidth, bh = bubble.offsetHeight, o = 3, c = document.createElement('canvas'); c.width = bw + 6; c.height = bh + 30;
    const g = c.getContext('2d'), d0 = bubble.querySelector('.rb-shape path').getAttribute('d');
    g.fillStyle = '#000'; g.strokeStyle = RED; g.lineWidth = 6; const p2 = new Path2D(d0); g.fill(p2); g.stroke(p2);
    const br = bubble.getBoundingClientRect();
    bubble.querySelectorAll('.rb-link,button.rb-go:not([hidden]),.rb-mail,.rb-lang:not([hidden]) button,.rb-mic:not([hidden]) .rb-ml,p.rb-text').forEach(el => {
      if (el.matches('p.rb-text') && el.querySelector('a,button')) return; const r = el.getBoundingClientRect(); if (!r.width) return; const cs = getComputedStyle(el), txt = el.textContent.trim(); if (!txt) return;
      if (window.SA_PX && SA_PX()) { g.fillStyle = cs.color; g.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; g.textBaseline = 'alphabetic'; const asc = g.measureText('H').fontBoundingBoxAscent || parseFloat(cs.fontSize) * .9, tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let tn;
        // každé písmeno presne tam, kde ho vykreslí stránka (aj s rozostupom písmen a zalomením)
        while ((tn = tw.nextNode())) for (let k = 0; k < tn.textContent.length; k++) { const ch = tn.textContent[k]; if (!ch.trim()) continue; const rg = document.createRange(); rg.setStart(tn, k); rg.setEnd(tn, k + 1); const cr = rg.getBoundingClientRect(); if (!cr.width) continue; g.fillText(ch, cr.left - br.left + o, cr.top - br.top + o + asc); }
        g.font = cs.fontSize + ' Silkscreen,monospace'; }
      else { g.font = cs.fontSize + ' Silkscreen,monospace'; g.fillStyle = cs.color; g.textBaseline = 'top'; g.fillText(txt, r.left - br.left + o, r.top - br.top + o + 3); }
      if (/rb-link|rb-go/.test(el.className)) { g.fillStyle = RED; g.fillRect(r.left - br.left + o, r.bottom - br.top - 6 + o, Math.min(r.width, g.measureText(txt).width), 4); } });
    bubble.querySelectorAll('.rb-eq:not([hidden]) i,.rb-x:not([hidden]) rect').forEach(el => { const r = el.getBoundingClientRect(); if (!r.width) return; g.fillStyle = el.tagName === 'rect' ? RED : getComputedStyle(el).backgroundColor; g.fillRect(r.left - br.left + o, r.top - br.top + o, r.width, r.height); });
    const m = main.getBoundingClientRect(), d = g.getImageData(0, 0, c.width, c.height).data, out = [], L = br.left - m.left - o, T = br.top - m.top - o, S = (window.SA_PX && SA_PX()) || 5;
    const add = (x, y, i, s) => out.push({ tx: L + x - 2, ty: T + y - 2, s, c: 'rgb(' + d[i] + ',' + d[i + 1] + ',' + d[i + 2] + ')', d: x / bw * 320 + Math.random() * 260, vx: (Math.random() - .5) * .09, vy: -(Math.random() * .12 + .02) });
    const blk = (x, y, n, test) => { for (let yy = y; yy < Math.min(c.height, y + n); yy++) for (let xx = x; xx < Math.min(c.width, x + n); xx++) { const j = (yy * c.width + xx) * 4; if (d[j + 3] > 60 && test(d[j], d[j + 1], d[j + 2])) return j; } return -1; };
    if (S > 5) {
      // biely text: drobné pixely ako pri ostatných textoch
      for (let y = 0; y < c.height; y += 3) for (let x = 0; x < c.width; x += 3) { const i = blk(x, y, 3, (r, g, b) => r > 170 && g > 170 && b > 170); if (i >= 0) add((i / 4) % c.width + 2, Math.floor(i / 4 / c.width) + 2, i, 3); }
      // červený okraj: štvorce presne široké ako okraj (6 px), kladené po jeho čiare, aby na konci nič neposkočilo
      const nums = d0.replace(/[MLZ]/g, ' ').trim().split(/\s+/).map(Number), V = []; for (let k = 0; k + 1 < nums.length; k += 2) V.push([nums[k], nums[k + 1]]); V.push(V[0]);
      const ri = (() => { for (let j = 0; j < d.length; j += 4) if (d[j + 3] > 200 && d[j] > 200 && d[j + 1] < 90) return j; return -1; })();
      for (let k = 0; k + 1 < V.length; k++) { const [ax, ay] = V[k], [bx, by] = V[k + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 6)); for (let q = 0; q <= n; q++) { const x = ax + (bx - ax) * q / n, y = ay + (by - ay) * q / n; if (ri >= 0) add(Math.round(x) - 1, Math.round(y) - 1, ri, 6); } }
      // červené prvky vo vnútri (podčiarknutia, pauza): drobné pixely
      for (let y = 9; y < bh - 3; y += 4) for (let x = 9; x < bw - 3; x += 4) { const i = blk(x, y, 4, (r, g, b) => r > 140 && g < 110); if (i >= 0) add((i / 4) % c.width + 2, Math.floor(i / 4 / c.width) + 2, i, 4); }
    } else
    for (let y = 2; y < c.height; y += S) for (let x = 2; x < c.width; x += S) { const i = (y * c.width + x) * 4; if (d[i + 3] > 60 && d[i] + d[i + 1] + d[i + 2] > 120) add(x, y, i, S); }
    return out;
  };
  const pxRun = (back, P, done) => {
    cancelAnimationFrame(fxRaf); const m = main.getBoundingClientRect(), dpr = devicePixelRatio || 1, S = (window.SA_PX && SA_PX()) || 5, DUR = back && S > 5 ? 3300 : 1300;
    fx.width = m.width * dpr; fx.height = m.height * dpr; fx.style.width = m.width + 'px'; fx.style.height = m.height + 'px'; fg.setTransform(dpr, 0, 0, dpr, 0, 0);
    const dot = (x, y, c, a, s) => { if (a <= 0) return; s = s || S; fg.globalAlpha = Math.round(Math.min(1, a) * 4) / 4; fg.fillStyle = c; if (S <= 5) { fg.fillRect(Math.round(x / S) * S, Math.round(y / S) * S, S, S); return; } fg.fillRect(Math.round(x), Math.round(y), s, s); };
    fxBusy = true; const t0 = performance.now();
    const f = now => { const e = now - t0, t = back ? DUR - e : e; fg.clearRect(0, 0, m.width, m.height);
      if (back && S > 5) { const xf = Math.max(0, Math.min(1, (e - 3000) / 300)), xs = Math.round(xf * 5) / 5, cl = q => Math.max(0, Math.min(1, q)); if (xf > 0) { bubble.classList.remove('rb-gone'); bubble.style.opacity = String(xs); }
        // rovnaký let ako pri robotovi: odkiaľkoľvek z obrazovky, po oblúkoch, postupne na miesto
        P.forEach(p => { if (p.sx === undefined) { p.sx = Math.random() * m.width; p.sy = Math.random() * m.height; p.dl = Math.random() * 550; p.du = 2500 + Math.random() * 350; p.ph = Math.random() * Math.PI * 2; p.tu = 1.2 + Math.random() * 1.5; p.am = Math.min(m.width, m.height) * (.045 + Math.random() * .13); p.rx = Math.random() - .5; p.ry = Math.random() - .5; }
          const pr = cl((e - p.dl) / p.du), q = 1 - Math.pow(1 - pr, 4), turn = pr * p.tu * Math.PI * 2, drift = p.am * Math.pow(1 - pr, 1.25);
          const cx = (Math.sin(p.ph + turn) - Math.sin(p.ph)) * .8 + Math.sin(pr * Math.PI) * p.rx, cy = (Math.cos(p.ph + turn * .83) - Math.cos(p.ph)) * .8 + Math.sin(pr * Math.PI) * p.ry;
          dot(p.sx + (p.tx - p.sx) * q + cx * drift, p.sy + (p.ty - p.sy) * q + cy * drift, p.c, (.35 + .65 * q) * (1 - xs), p.s); }); }
      else P.forEach(p => { const k = t - p.d; if (k < 0) dot(p.tx, p.ty, p.c, 1, p.s); else dot(p.tx + p.vx * k, p.ty + p.vy * k + 0.00012 * k * k, p.c, 1 - k / 650, p.s); });
      if (e < DUR) fxRaf = requestAnimationFrame(f); else { fg.clearRect(0, 0, m.width, m.height); if (back) bubble.style.opacity = ''; fxBusy = false; done && done(); if (!fxBusy) fxNext(); } };
    fxRaf = requestAnimationFrame(f);
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function dissolveBub(done) { fxDo(() => dissolveNow(done)); }
  function assembleBub(done) { fxDo(() => assembleNow(done)); }
  function dissolveNow(done) {
    if (preSample) { const P0 = preSample; preSample = null; if (reduced) { done && done(); if (!fxBusy) fxNext(); return; } pxRun(false, P0, done); return; }
    if (!bubble.classList.contains('show') || bubble.classList.contains('rb-gone')) { done && done(); if (!fxBusy) fxNext(); return; }
    if (reduced) { bubble.classList.add('rb-gone'); done && done(); if (!fxBusy) fxNext(); return; }
    const P = pxSample(); bubble.classList.add('rb-gone'); pxRun(false, P, done);
  }
  function assembleNow(done) {
    place(); bubble.style.visibility = ''; bubble.classList.add('show', 'rb-gone');
    if (reduced) { bubble.classList.remove('rb-gone'); done && done(); if (!fxBusy) fxNext(); return; }
    const P = pxSample(); pxRun(true, P, () => { bubble.classList.remove('rb-gone'); place(); done && done(); });
  }
  /* ---------- Zzz: tri červené Z od najmenšieho po najväčšie, dookola, bez nápisu (Matúš, 13. 12. 2026) ---------- */
  const ZZ = [0, 1, 2].map(() => { const z = document.createElement('span'); z.className = 'rb-z'; z.textContent = 'Z'; z.setAttribute('aria-hidden', 'true'); main.append(z); return z; });
  let zT = 0;
  const zPlace = () => { const m = main.getBoundingClientRect(), a = win.getBoundingClientRect(), k = a.width / 340, x0 = a.left - m.left + a.width * .78, y0 = a.top - m.top + a.height * .2, sz = [22, 36, 56];
    ZZ.forEach((z, i) => { z.style.fontSize = sz[i] * k + 'px'; z.style.left = Math.min(m.width - sz[i] * k - 4, x0 + i * a.width * .09) + 'px'; z.style.top = (y0 - [0, .2, .48][i] * a.height - sz[i] * k) + 'px'; }); };
  function zOn(on) { clearInterval(zT); ZZ.forEach(z => z.classList.remove('on')); if (!on) return; zPlace(); let s = 0; zT = setInterval(() => { const n = s++ % 4; ZZ.forEach((z, i) => z.classList.toggle('on', i < n)); }, 500); }
  addEventListener('resize', () => { if (zT) zPlace(); });
  /* ---------- pixelová vlna: hýbe sa, keď hovorí návštevník ---------- */
  setInterval(() => {
    if (!active || sleeping) { bubble.classList.remove('rb-solo'); return; }
    const talkNow = ctx && nextT - ctx.currentTime > 0.05;
    if (queuedLink && !talkNow && Date.now() - lastAudio > 400 && !bubble.classList.contains('rb-gone')) { const q = queuedLink; queuedLink = null; showLink(q); }
    bubble.classList.toggle('rb-solo', !$x.hidden && !$t.childNodes.length && !bubble.classList.contains('rb-spk'));
    // raz za návštevu robot vlastnými slovami povie, že pauzou ho vypneš; až keď dohovorí a je ticho (Matúš, 13. 12. 2026)
    { const n = Date.now(); if (!pauseHint && replies > 0 && ws && ws.readyState === 1 && !talkNow && !pagePending && !sleepAsked && !queuedLink && n - lastAudio > 2500 && n - lastUser > 2500 && n - lastSpk > 2500) {
      pauseHint = true; ws.send(JSON.stringify({ type: 'user_message', text: 'SYSTEM: In ONE short sarcastic line in the conversation language (at most twelve words), tell the visitor that the pause button in your speech bubble switches you off (idea only, Slovak: "tou pauzou v bubline ma vypneš", Czech: "tou pauzou v bublině mě vypneš", English: "the pause button in my bubble switches me off"). Always new words. Do not call any tool. Do not ask a question.' })); } }
    if ($eq.hidden) return;
    // vlna len keď hovorí návštevník; v bubline žiadne nápisy, tie hovorí robot (Matúš, 13. 12. 2026)
    $mic.hidden = true;
    const robotTalk = ctx && nextT - ctx.currentTime > 0.05, lv = robotTalk ? 0 : Math.min(1, Math.max(0, (micLvl - 0.012) / 0.08)), now = Date.now();
    if (lv > 0.12) lastSpk = now;
    // keď hovorí návštevník, vlna dočasne nahradí odkaz alebo e-mail; po stíchnutí sa odkaz vráti (Matúš, 13. 12. 2026)
    const spk = !robotTalk && now - lastSpk < 700, was = bubble.classList.contains('rb-spk');
    if (spk !== was) { bubble.classList.toggle('rb-spk', spk); place(); }
    if (!spk) return;
    $eq.querySelectorAll('i').forEach(b => { b.style.height = 5 * (1 + Math.round(lv * Math.random() * 7)) + 'px'; });
  }, 110);
  $x.addEventListener('click', e => { e.stopPropagation(); if (fxBusy) return; if (!active || sleeping) return; goSleep('pause'); });   // pauza: vypne mikrofón, zobudí ho len ťuknutie na robota (Matúš, 13. 12. 2026)   // pauza = spánok, hlas alebo klik ho zobudí (Matúš, 13. 12. 2026)
  $end.addEventListener('click', e => { e.stopPropagation(); active = false; end(); });
  $mic.addEventListener('click', e => { e.stopPropagation(); stopSleep(); });
  addEventListener('pagehide', () => { stopListening(); end(); });

  /* ---------- klik na robota otvorí WORK (hra je v bubline) ---------- */
  const gh = art.querySelector('.logo-game-hint'), th = art.querySelector('.logo-game-touch-hint');
  if (gh) gh.textContent = 'CLICK TO SEE WORK';
  if (th) th.textContent = 'TAP TO SEE WORK';
  art.setAttribute('aria-label', 'Open work');
  main.addEventListener('click', e => {
    if (!art.contains(e.target)) return;
    e.stopPropagation(); e.preventDefault();
    art.classList.remove('is-pointer-over');
    if (sleeping && !videoOn) { wake(null, true); return; }   // klik na spiaceho robota ho zobudí
    const openWork = () => document.querySelector('nav a[href="#portfolio"]')?.click();
    if (!active || closed) { openWork(); return; }
    // počas rozhovoru: jeden klik = WORK, viac klikov rýchlo za sebou = robot sa ozve (Matúš, 13. 12. 2026)
    pokes++; clearTimeout(pokeTimer);
    pokeTimer = setTimeout(() => { const n = pokes; pokes = 0; if (n >= 2) react('poke'); else openWork(); }, 380);
  }, true);
  draw();
})();
