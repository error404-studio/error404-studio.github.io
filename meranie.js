/* Meranie návštev (Umami, bez cookies) – Matúš, 13. 12. 2026
   Naše počítače sa nerátajú: raz otvor error404creative.com/?nemerat=1 (zrušiť: ?merat=1). */
(() => {
  'use strict';
  const ID = 'd433d397-5985-4e31-8092-86d2fad9a004';
  try {
    const q = new URLSearchParams(location.search);
    if (q.has('nemerat')) { localStorage.setItem('umami.disabled', '1'); alertBox('Tento prehliadač sa už nemeria.'); }
    if (q.has('merat')) { localStorage.removeItem('umami.disabled'); alertBox('Tento prehliadač sa znova meria.'); }
  } catch (e) {}
  function alertBox(t) { addEventListener('DOMContentLoaded', () => { const d = document.createElement('div'); d.textContent = t; d.style.cssText = 'position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:99999;background:#111;color:#fff;border:2px solid #e10600;padding:8px 14px;font:13px monospace'; document.body.append(d); setTimeout(() => d.remove(), 4000); }); }
  const s = document.createElement('script'); s.defer = true; s.src = 'https://cloud.umami.is/script.js';
  s.dataset.websiteId = ID; s.dataset.domains = 'error404creative.com,www.error404creative.com';
  document.head.append(s);
  const t0 = Date.now(), track = (n, d) => { try { window.umami && window.umami.track(n, d); } catch (e) {} };
  // časti webu
  addEventListener('sectionopened', () => { const h = (document.querySelector('.panel-nav a[aria-current="page"]') || {}).hash || ''; if (h) track('sekcia', { nazov: h.slice(1) }); });
  // videá: názov, koľko sekúnd, či dopozeral
  let v = null, vStart = 0, vTitle = '', vTimer = 0;
  const vDone = ended => { if (!v) return; track('video', { nazov: vTitle, sekundy: Math.round((Date.now() - vStart) / 1000), dopozerane: ended ? 'ano' : 'nie' }); v = null; clearInterval(vTimer); };
  document.addEventListener('play', e => { const el = e.target; if (!(el instanceof HTMLVideoElement) || v) return; v = el; vStart = Date.now(); vTitle = (el.getAttribute('aria-label') || '').replace(/ film$/, ''); vTimer = setInterval(() => { if (!v.isConnected) vDone(false); }, 1000); }, true);
  document.addEventListener('ended', e => { if (e.target === v) vDone(true); }, true);
  // robot: spustenie rozhovoru
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.rb-lang button[data-l], .rb-go'); if (b) track('robot', { jazyk: b.dataset.l || 'tlacidlo' }); }, true);
  // čas na webe pri odchode
  let sent = false; const leave = () => { if (sent) return; sent = true; vDone(false); track('odchod', { sekundy: Math.round((Date.now() - t0) / 1000) }); };
  addEventListener('pagehide', leave); document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); else sent = false; });
})();
