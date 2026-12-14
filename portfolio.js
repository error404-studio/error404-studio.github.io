(() => {
  'use strict';
/* telka sa zloží z pixelov ako ikony v ABOUT a CONTACT */
function tvAssemble(tv, svgEls, onDone){
  try{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('motion-off')){onDone&&onDone();return;}
    const W=112,H=94,r=tv.getBoundingClientRect();if(!r.width){onDone&&onDone();return;}
    const pick=el=>{const c=el.cloneNode(true),o=el.querySelectorAll('rect');c.querySelectorAll('rect').forEach((x,i)=>{const f=getComputedStyle(o[i]).fill;if(f&&f!=='none')x.setAttribute('fill',f);});return c;};
    const ns='http://www.w3.org/2000/svg',root=document.createElementNS(ns,'svg');root.setAttribute('xmlns',ns);root.setAttribute('viewBox','0 0 112 94');root.setAttribute('width',W);root.setAttribute('height',H);root.setAttribute('shape-rendering','crispEdges');
    svgEls.forEach(el=>{const c=pick(el);const tr=tv.getBoundingClientRect(),er=el.getBoundingClientRect();
      if(el.getAttribute('viewBox')!=='0 0 112 94'){c.setAttribute('x',(er.left-tr.left)/tr.width*112);c.setAttribute('y',(er.top-tr.top)/tr.height*94);c.setAttribute('width',er.width/tr.width*112);c.setAttribute('height',er.height/tr.height*94);c.removeAttribute('style');c.removeAttribute('class');}
      else{c.removeAttribute('class');c.removeAttribute('style');c.setAttribute('width',112);c.setAttribute('height',94);c.setAttribute('x',0);c.setAttribute('y',0);}
      root.appendChild(c);});
    const img=new Image();
    img.onload=()=>{const o=document.createElement('canvas');o.width=W;o.height=H;const og=o.getContext('2d');og.drawImage(img,0,0,W,H);const d=og.getImageData(0,0,W,H).data;
      const P=[];let k=0;const B=3,rr=n=>{const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s);};
      for(let by=0;by<H;by+=B)for(let bx=0;bx<W;bx+=B){const cnt={};let n=0;for(let y=by;y<Math.min(H,by+B);y++)for(let x=bx;x<Math.min(W,bx+B);x++){const i=(y*W+x)*4;if(d[i+3]<128||(d[i]<40&&d[i+1]<40&&d[i+2]<40))continue;const c=`${d[i]},${d[i+1]},${d[i+2]}`;cnt[c]=(cnt[c]||0)+1;n++;}
        if(n<3)continue;const c=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];k++;P.push({x:bx,y:by,c,del:rr(k)*.14,sx:(rr(k+7)-.5)*3,sy:(rr(k+80)-.5)*2});}
      const EX=.6,EY=.5,cv=document.createElement('canvas'),dpr=Math.min(2,devicePixelRatio||1),CW=r.width*(1+2*EX),CH=r.height*(1+2*EY);cv.className='tv-asm';cv.width=CW*dpr;cv.height=CH*dpr;cv.style.cssText=`position:absolute;left:${-EX*100}%;top:${-EY*100}%;width:${(1+2*EX)*100}%;height:${(1+2*EY)*100}%;pointer-events:none;z-index:9`;
      tv.appendChild(cv);tv.classList.add('tv-assembling');const g=cv.getContext('2d');g.scale(dpr,dpr);const cw=r.width/W,ch=r.height/H,ox=r.width*EX,oy=r.height*EY,t0=performance.now(),sz=Math.max(2,Math.round(cw*B)-1),szy=Math.max(2,Math.round(ch*B)-1);
      const ease=v=>1-Math.pow(1-v,3),cl=v=>Math.max(0,Math.min(1,v));
      const f=t=>{const el=(t-t0)/1000;g.clearRect(0,0,CW,CH);let done=true;
        for(const p of P){const v=ease(cl((el-p.del)/.55));if(v<1)done=false;const tx=ox+p.x*cw,ty=oy+p.y*ch,sx=tx+p.sx*r.width,sy=ty+p.sy*r.height;g.fillStyle=`rgba(${p.c},${.25+.75*v})`;g.fillRect(Math.round(sx+(tx-sx)*v),Math.round(sy+(ty-sy)*v),sz,szy);}
        if(!done&&cv.isConnected)requestAnimationFrame(f);else{tv.classList.remove('tv-assembling');cv.remove();onDone&&onDone();}};
      requestAnimationFrame(f);};
    img.onerror=()=>{onDone&&onDone();};
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(root));
  }catch(e){onDone&&onDone();}
}

  const panel=document.querySelector('#panel-body'), dialog=document.querySelector('#content-dialog');
  let generation=0, hlsPromise=null, current=null;

  // Film type: explicit 'type' wins, otherwise inferred from the file (.m3u8 = HLS stream, anything else = MP4).
  const kind=film=>film.type||(/\.m3u8(\?|$)/i.test(film.src||'')?'hls':'mp4');
  function releasePlayer(){
    if(!current)return;
    const {video,hls,poster,frame}=current;
    current=null;
    hls?.destroy();
    if(video){video.pause();video.removeAttribute('src');video.load();video.remove();}
    frame?.remove();
    poster.hidden=false;
  }
  function catalog(){
    return fetch('portfolio.json?v=cms2-20261011',{cache:'no-store'}).then(response=>{
      if(!response.ok)throw new Error('Portfolio unavailable');
      return response.json();
    }).then(data=>Array.isArray(data)?data:(data&&Array.isArray(data.films)?data.films:[]));
  }
  function hlsLibrary(){
    if(window.Hls)return Promise.resolve(window.Hls);
    if(!hlsPromise)hlsPromise=new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src='assets/vendor/hls.light.min.js';
      script.onload=()=>resolve(window.Hls);
      script.onerror=()=>{script.remove();hlsPromise=null;reject(new Error('Player unavailable'));};
      document.head.append(script);
    });
    return hlsPromise;
  }
  function tryPlay(video){
    // If the browser requires a second gesture, its native Play control stays available.
    video.play()?.catch(()=>{});
  }
  async function playFilm(film,media,poster,status){
    releasePlayer();status.hidden=true;
    const video=document.createElement('video');
    video.controls=true;video.playsInline=false;video.removeAttribute('playsinline');video.removeAttribute('webkit-playsinline');video.preload='metadata';video.poster=film.poster;
    video.setAttribute('aria-label',film.title+' film');video.tabIndex=0;
    const state={video,poster,hls:null};current=state;
    poster.hidden=true;media.append(video);video.focus();
    // Play = rovno celá obrazovka (v tom istom kliku); po zatvorení celej obrazovky sa vráti náhľad.
    const goFull=video.requestFullscreen||video.webkitRequestFullscreen;
    if(goFull){try{const r=goFull.call(video);if(r&&r.catch)r.catch(()=>{});}catch(e){}}
    const leftFull=()=>{if(current===state&&!(document.fullscreenElement||document.webkitFullscreenElement))releasePlayer();};
    video.addEventListener('fullscreenchange',leftFull);video.addEventListener('webkitfullscreenchange',leftFull);
    video.addEventListener('webkitendfullscreen',()=>{if(current===state)releasePlayer();});
    const failed=()=>{
      if(current!==state)return;
      releasePlayer();
      status.textContent='This video could not be loaded. Select the preview to try again.';
      status.hidden=false;
      poster.focus();
    };
    video.addEventListener('error',failed);
    if(kind(film)!=='hls'||video.canPlayType('application/vnd.apple.mpegurl')){
      video.src=film.src;tryPlay(video);
      // iPhone: Safari na iPhone nepozná requestFullscreen; video sa zväčší cez webkitEnterFullscreen
      const iosFull=()=>{try{if(video.webkitEnterFullscreen&&!video.webkitDisplayingFullscreen&&!document.fullscreenElement)video.webkitEnterFullscreen();}catch(e){}};
      iosFull();
      video.addEventListener('loadedmetadata',iosFull,{once:true});
      video.addEventListener('playing',iosFull,{once:true});
      return;
    }
    try{
      const Hls=await hlsLibrary();
      if(current!==state)return;
      if(!Hls?.isSupported())throw new Error('Streaming unsupported');
      const hls=new Hls({maxBufferLength:12,maxMaxBufferLength:24,backBufferLength:6,maxBufferSize:24*1024*1024});
      state.hls=hls;
      hls.on(Hls.Events.ERROR,(_,data)=>{if(data.fatal)failed();});
      hls.on(Hls.Events.MANIFEST_PARSED,()=>{if(current===state)tryPlay(video);});
      hls.loadSource(film.src);hls.attachMedia(video);
    }catch(error){failed();}
  }
  function card(film){
    const article=document.createElement('article');article.className='project-feature';
    const media=document.createElement('div');media.className='project-media';
    // Full-frame previews use the film's native format for poster and playback.
    if(film.posterFit==='contain'&&film.width>0&&film.height>0)media.style.aspectRatio=film.width+' / '+film.height;
    const poster=document.createElement('button');poster.type='button';poster.className='project-play';
    poster.dataset.noTextPixels='';poster.setAttribute('aria-label','Play '+film.title);
    const image=document.createElement('img');image.src=film.poster;image.alt='';
    image.width=film.width||1920;image.height=film.height||1080;image.loading='lazy';image.decoding='async';
    if(film.posterFit==='contain')image.style.objectFit='contain';
    if(film.posterScale){image.style.transform='scale('+film.posterScale+')';image.style.transformOrigin=film.posterOrigin||'center';}
    const icon=document.createElement('span');icon.className='project-play-icon';icon.setAttribute('aria-hidden','true');
    const caption=document.createElement('span');caption.className='project-preview-caption';caption.setAttribute('aria-hidden','true');
    const name=document.createElement('span');name.className='project-short-name';
    for(const [i,part] of (film.shortTitle||film.title).split('&').entries()){if(i){const amp=document.createElement('span');amp.className='project-title-amp';amp.textContent='&';name.append(amp);}name.append(document.createTextNode(part));}
    const prompt=document.createElement('span');prompt.className='project-play-prompt';prompt.textContent='PRESS PLAY';caption.append(name,prompt);
    poster.append(image,icon,caption);media.append(poster);
    const status=document.createElement('p');status.className='project-status';status.hidden=true;status.setAttribute('role','status');
    poster.addEventListener('click',()=>playFilm(film,media,poster,status));
    const ns='http://www.w3.org/2000/svg',outline=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
    outline.setAttribute('class','project-hover-frame');outline.setAttribute('viewBox','0 0 1000 562.5');outline.setAttribute('preserveAspectRatio','none');outline.setAttribute('aria-hidden','true');
    path.setAttribute('d','M18 2H982V8H990V16H998V546.5H990V554.5H982V560.5H18V554.5H10V546.5H2V16H10V8H18Z');path.setAttribute('pathLength','1');outline.append(path);media.append(outline);
    article.append(media,status);return article;
  }
  const TV_SVG='<svg class="sa-body" viewBox="0 0 112 94" shape-rendering="crispEdges" aria-hidden="true"><g class="sa-ant sa-antL" style="transform-origin:46px 22px"><rect x="45" y="18" width="2" height="4" fill="#ff2929"/><rect x="43" y="14" width="2" height="4" fill="#ff2929"/><rect x="41" y="10" width="2" height="4" fill="#ff2929"/><rect x="39" y="6" width="2" height="4" fill="#ff2929"/><rect x="36" y="3" width="4" height="4" fill="#fff"/></g><g class="sa-ant sa-antR" style="transform-origin:66px 22px"><rect x="65" y="18" width="2" height="4" fill="#ff2929"/><rect x="67" y="14" width="2" height="4" fill="#ff2929"/><rect x="69" y="10" width="2" height="4" fill="#ff2929"/><rect x="71" y="6" width="2" height="4" fill="#ff2929"/><rect x="72" y="3" width="4" height="4" fill="#fff"/></g><rect x="50" y="20" width="12" height="4" fill="#ff2929"/><rect x="4" y="24" width="104" height="62" fill="#ff2929"/><rect x="2" y="26" width="108" height="58" fill="#ff2929"/><rect x="6" y="26" width="100" height="58" fill="#000"/><g fill="#ff2929"><rect x="86" y="72" width="14" height="1"/><rect x="86" y="74" width="14" height="1"/><rect x="86" y="76" width="14" height="1"/><rect x="86" y="78" width="14" height="1"/></g><rect x="12" y="86" width="10" height="5" fill="#ff2929"/><rect x="90" y="86" width="10" height="5" fill="#ff2929"/></svg>';
  const KNOB='<rect x="2" y="0" width="8" height="12" fill="#fff"/><rect x="0" y="2" width="12" height="8" fill="#fff"/>';
  const CH=[{name:'ART',h:'NOBODY PAID.<br>WE DID IT ANYWAY.',sub:'ART · OUR OWN WORK · NO CLIENT WAS HARMED'},{name:'COMMERCIAL',h:'THEY PAID.<br>WE DELIVERED.',sub:'COMMERCIAL · MADE WITH AI FOR BRANDS'}];
  const isArt=f=>/personal-|bad-adv|middle-finger|error404\/|errorfly|faashion/i.test(f.src)||/^(BAD ADV|Error|Middle Finger|Fashionalist|Project X|DON|Berliner)/i.test(f.title||'');
  let tvTimer=0;
  function buildTV(gallery,lists,cards){
    const wrap=document.createElement('section');wrap.className='sa-top';
    wrap.innerHTML='<div class="sa-copy"><h2 class="sa-h"></h2><p class="sa-sub"></p><div class="sa-ch" role="tablist"><button type="button" class="sa-btn" data-ch="0">CH1 ART</button><button type="button" class="sa-btn" data-ch="1">CH2 COMMERCIAL</button></div></div><div class="sa-tvwrap"><div class="sa-tv">'+TV_SVG+'<button type="button" class="sa-scr" aria-label="Play this film full screen"><img alt=""><video class="sa-tvv" muted playsinline preload="none" hidden></video><canvas width="160" height="100" hidden></canvas><span class="sa-fx"></span><span class="sa-osd"></span><span class="sa-osd2"></span></button><svg class="sa-knob sa-kch" viewBox="0 0 12 12" shape-rendering="crispEdges" role="button" tabindex="0" aria-label="Switch channel">'+KNOB+'<rect x="5" y="1" width="2" height="5" fill="#ff2929"/></svg><svg class="sa-knob sa-kvol" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">'+KNOB+'<rect x="1" y="5" width="5" height="2" fill="#ff2929"/></svg></div></div>';
    const grid=document.createElement('div');grid.className='sa-grid';
    const tv=wrap.querySelector('.sa-tv'),img=wrap.querySelector('.sa-scr img'),cv=wrap.querySelector('canvas'),g=cv.getContext('2d'),osd=wrap.querySelector('.sa-osd'),osd2=wrap.querySelector('.sa-osd2'),kch=wrap.querySelector('.sa-kch');
    let ch=0,idx=0,busy=false;
    const noise=()=>{const d=g.createImageData(160,100);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255;}g.putImageData(d,0,0);};
    const run=ms=>new Promise(r=>{const t0=performance.now();const f=n=>{noise();if(n-t0<ms)requestAnimationFrame(f);else r();};requestAnimationFrame(f);});
    const tvv=wrap.querySelector('.sa-tvv');let tvHls=null;
    const tvStop=()=>{try{tvHls?.destroy();}catch(e){}tvHls=null;tvv.pause();tvv.removeAttribute('src');tvv.load();tvv.hidden=true;};
    // v telke hrá skutočné video (bez zvuku), nie iba obrázok
    const tvPlay=async f=>{tvStop();if(!wrap.isConnected)return;tvv.onplaying=()=>{tvv.hidden=false;};
      if(kind(f)!=='hls'||tvv.canPlayType('application/vnd.apple.mpegurl')){tvv.src=f.src;tvv.addEventListener('loadedmetadata',()=>{try{tvv.currentTime=Math.min(4,(tvv.duration||8)/3);}catch(e){}},{once:true});tvv.play()?.catch(()=>{});return;}
      try{const Hls=await hlsLibrary();if(!Hls?.isSupported()||!wrap.isConnected)return;const h=new Hls({startPosition:4,maxBufferLength:8,maxMaxBufferLength:10,capLevelToPlayerSize:true});tvHls=h;h.on(Hls.Events.MANIFEST_PARSED,()=>{if(tvHls===h)tvv.play()?.catch(()=>{});});h.loadSource(f.src);h.attachMedia(tvv);}catch(e){}};
    window.addEventListener('sectionchange',tvStop);dialog.addEventListener('close',tvStop);
    const show=()=>{const f=lists[ch][idx%lists[ch].length];if(!f)return;img.src=f.poster;osd2.textContent='';tvPlay(f);};
    const bars=(k,n)=>{const c=['#fff','#ff2929','#000','#fff','#ff2929','#000','#fff'];c.forEach((x,i)=>{g.fillStyle=x;g.fillRect(i*160/7,0,160/7+1,72);});g.fillStyle='#000';g.fillRect(0,72,160,28);g.fillStyle='#fff';for(let i=0;i<8;i++)if((i+Math.floor(k*12))%2)g.fillRect(i*20,78,10,14);g.font='16px Silkscreen';g.fillText('CH 0'+(n+1),93,92);};
    const runBars=(ms,n)=>new Promise(r=>{const t0=performance.now();const f=t=>{const k=(t-t0)/ms;bars(Math.min(1,k),n);if(k<1)requestAnimationFrame(f);else r();};requestAnimationFrame(f);});
    async function flick(){cv.hidden=false;img.hidden=true;tvv.style.visibility='hidden';if(document.body.classList.contains('sa-a')){await runBars(800,ch);await run(150);}else await run(450);cv.hidden=true;img.hidden=false;tvv.style.visibility='';}
    async function setCh(n,first){if(busy)return;busy=true;ch=n;idx=0;kch.style.transform='rotate('+(n?90:0)+'deg)';
      wrap.querySelectorAll('.sa-ch button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ch===n));
      if(!first){tv.classList.add('sa-tune');setTimeout(()=>tv.classList.remove('sa-tune'),1000);await flick();}
      osd.textContent='CH'+(n+1)+' '+CH[n].name;const h=wrap.querySelector('.sa-h');h.innerHTML=CH[n].h;h.classList.toggle('sa-red',!n);wrap.querySelector('.sa-sub').textContent=CH[n].sub;
      show();grid.replaceChildren(...cards[n]);grid.classList.remove('sa-wipe');void grid.offsetWidth;grid.classList.add('sa-wipe');busy=false;
      window.dispatchEvent(new Event('textcontrolsupdated'));}
    clearInterval(tvTimer);tvTimer=setInterval(async()=>{if(busy||!wrap.isConnected)return;busy=true;await run(140);idx++;show();busy=false;},8000);
    wrap.querySelectorAll('.sa-ch button').forEach(b=>b.addEventListener('click',()=>setCh(+b.dataset.ch)));
    kch.addEventListener('click',()=>setCh(ch?0:1));kch.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setCh(ch?0:1);}});
    wrap.querySelector('.sa-scr').addEventListener('click',()=>{const c=cards[ch][idx%cards[ch].length];c?.querySelector('.project-play')?.click();});
    // vlnenie náhľadov
    clearTimeout(window.__saWob);const K=['wave','roll','rgb','flick'];
    const wob=()=>{if(!grid.isConnected)return;if(document.body.classList.contains('sa-a')){window.__saWob=setTimeout(wob,2000);return;}const ms=[...grid.querySelectorAll('.project-media')].filter(m=>{const r=m.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight;});
      if(ms.length){const m=ms[Math.floor(Math.random()*ms.length)],k=K[Math.floor(Math.random()*K.length)];if(!m.dataset.w){m.dataset.w=1;m.classList.add('sa-w-'+k);setTimeout(()=>{m.classList.remove('sa-w-'+k);delete m.dataset.w;},800);}}
      window.__saWob=setTimeout(wob,1400+Math.random()*2600);};
    window.__saWob=setTimeout(wob,1500);
    gallery.replaceChildren(wrap,grid);setCh(0,true);
    requestAnimationFrame(()=>tvAssemble(tv,[...tv.querySelectorAll('svg')],()=>{if(!busy){busy=true;flick().then(()=>{busy=false;});}}));
  }
  async function mount(){
    const gallery=panel.querySelector('.work-gallery');if(!gallery)return;
    const ownGeneration=++generation;
    try{
      const films=await catalog();
      if(ownGeneration!==generation||!dialog.open||!gallery.isConnected)return;
      const shown=films.filter(film=>film&&film.src&&!film.hide);
      const work=shown.filter(film=>film.section!=='studio');
      const studio=shown.filter(film=>film.section==='studio');
      const ch=f=>f.channel||(isArt(f)?'art':'commercial');const lists=[work.filter(f=>ch(f)==='art'),work.filter(f=>ch(f)!=='art')];
      if(document.body.classList.contains('sa-live')){clearInterval(tvTimer);gallery.replaceChildren(...work.map(card));}
      else buildTV(gallery,lists,lists.map(l=>l.map(card)));
      if(studio.length){
        const section=document.createElement('section');section.className='studio-showcase';section.setAttribute('aria-labelledby','studio-title');
        const title=document.createElement('h2');title.id='studio-title';title.textContent='MEET ERROR404';
        const grid=document.createElement('div');grid.className='studio-films';grid.append(...studio.map(card));
        section.append(title,grid);gallery.append(section);
      }
      gallery.removeAttribute('aria-busy');
      window.dispatchEvent(new Event('textcontrolsupdated'));
      window.dispatchEvent(new Event('resize'));
    }catch(error){
      if(ownGeneration!==generation||!gallery.isConnected)return;
      const message=document.createElement('p');message.textContent='The films could not be loaded.';
      const retry=document.createElement('button');retry.type='button';retry.className='portfolio-retry';retry.textContent='Try again';
      retry.addEventListener('click',mount);gallery.replaceChildren(message,retry);gallery.removeAttribute('aria-busy');
      window.dispatchEvent(new Event('textcontrolsupdated'));
    }
  }
  window.__saMount=()=>{releasePlayer();mount();};
  window.addEventListener('sectionchange',()=>{generation++;releasePlayer();});
  window.addEventListener('sectionopened',mount);
  window.addEventListener('focus',()=>{if(dialog.open&&!current)mount();});
  dialog.addEventListener('close',()=>{generation++;releasePlayer();});
})();
