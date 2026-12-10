/* Page links, scroll reveals and conversion events of the preserved site document. */
(function () {
  var root = document.querySelector('.site');
  var page = (root && root.getAttribute('data-page')) || 'home';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function tell(message) {
    window.dispatchEvent(new CustomEvent('dias-site', { detail: message }));
  }
  // Only the page and the place of the click leave this document; never a field value.
  function track(name, placement, form) {
    var params = { page: page };
    if (placement) params.placement = placement;
    if (form) params.form = form;
    tell({ type: 'event', name: name, params: params });
  }
  function shown(el) { return !!el && el.getClientRects().length > 0; }

  // A section that is not on this page is reached at the page that owns it.
  var OWNER = { sobre: '/sobre', manifesto: '/sobre', atuacao: '/atuacao', dias: '/calendario-juridico', pasta: '/documentos', privacidade: '/privacidade' };
  $$('a[href^="#"]').forEach(function (a) {
    var id = a.getAttribute('href').slice(1);
    if (!id || document.getElementById(id)) return;
    a.setAttribute('href', OWNER[id] || '/#' + id);
  });

  window.addEventListener('load', function () {
    var hash = location.hash;
    var target = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
    if (target && shown(target)) target.scrollIntoView();
  });

  function placeOf(el) {
    var own = el.getAttribute('data-place');
    if (own) return own;
    var box = el.closest('section[id], header, footer, .mmenu, .mbar');
    if (!box) return 'flutuante';
    var name = box.id || (box.className.split(' ')[0] === 'hd' ? 'menu' : box.className.split(' ')[0]);
    return String(name).toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 40);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    if (a.hasAttribute('data-cookie-settings')) { e.preventDefault(); tell({ type: 'cookie-settings' }); return; }
    if (a.hasAttribute('data-notrack')) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('wa.me/') > -1) track('whatsapp_click', placeOf(a));
    else if (href.indexOf('tel:') === 0) track('phone_click', placeOf(a));
    else if (a.getAttribute('data-track')) track(a.getAttribute('data-track'), placeOf(a));
  });

  // Scroll reveals for photographs, and a slight depth shift of the first fold on desktop pointers.
  if (window.IntersectionObserver) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) { entry.target.classList.add('in'); seen.unobserve(entry.target); } });
    }, { threshold: 0.2 });
    $$('.ph-rv').forEach(function (el) { seen.observe(el); });
  } else $$('.ph-rv').forEach(function (el) { el.classList.add('in'); });
  // Career timeline: one mark open at a time; arrow keys move between marks; the line fills up to the open mark.
  var tl = $('#tl');
  if (tl) {
    var tabs = $$('.tl-tab', tl), pans = $$('.tl-pan', tl);
    var open = function (i, focus) {
      tabs.forEach(function (t, k) {
        t.classList.toggle('on', k === i); t.classList.toggle('past', k < i);
        t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1;
      });
      pans.forEach(function (p, k) { p.classList.toggle('on', k === i); });
      tl.style.setProperty('--p', tabs.length > 1 ? (i / (tabs.length - 1)).toFixed(3) : '0');
      if (focus) tabs[i].focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { open(i); });
      t.addEventListener('keydown', function (e) {
        var to = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
        if (to < 0 || to >= tabs.length) return;
        e.preventDefault(); open(to, true);
      });
    });
    tl.classList.add('ready');
  }
  // Reading progress: a hairline across the top of the page.
  var bar = document.createElement('i');
  bar.className = 'rd-bar'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
  var rdFrame = 0;
  var rd = function () {
    rdFrame = 0;
    var max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--rd', max > 0 ? Math.min(1, scrollY / max).toFixed(4) : '0');
  };
  addEventListener('scroll', function () { if (!rdFrame) rdFrame = requestAnimationFrame(rd); }, { passive: true });
  rd();
  // Gallery photos open large in a dialog; Esc, the button or a click outside the photo closes it.
  var shots = $$('.pr-f img');
  if (shots.length && typeof HTMLDialogElement !== 'undefined') {
    var lb = document.createElement('dialog');
    lb.className = 'lb'; lb.setAttribute('aria-label', 'Fotografia ampliada');
    lb.innerHTML = '<img alt=""><p></p><button type="button" aria-label="Fechar fotografia">×</button>';
    document.body.appendChild(lb);
    var lbImg = $('img', lb), lbCap = $('p', lb), from = null;
    lb.addEventListener('click', function (e) { if (e.target !== lbImg) lb.close(); });
    lb.addEventListener('close', function () { if (from) from.focus(); });
    shots.forEach(function (img) {
      img.tabIndex = 0; img.setAttribute('role', 'button'); img.setAttribute('aria-label', 'Ampliar fotografia: ' + img.alt);
      var show = function () {
        var cap = $('figcaption', img.parentNode);
        from = img; lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
        lbCap.textContent = cap ? cap.textContent.replace(/^\d+/, '') : '';
        lb.showModal();
      };
      img.addEventListener('click', show);
      img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
    });
  }
  var hero = $('#inicio'), backdrop = $('#hph');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (hero && backdrop && !calm && matchMedia('(hover:hover) and (pointer:fine) and (min-width:981px)').matches) {
    var frame = 0;
    hero.addEventListener('pointermove', function (e) {
      if (frame) return;
      var x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      frame = requestAnimationFrame(function () {
        frame = 0;
        backdrop.style.setProperty('--px', (x * -16).toFixed(1) + 'px');
        backdrop.style.setProperty('--py', (y * -10).toFixed(1) + 'px');
      });
    });
  }
})();
