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
  var OWNER = { sobre: '/sobre', manifesto: '/sobre', atuacao: '/atuacao', dias: '/calendario-juridico', pasta: '/documentos', formulario: '/ficha-de-atendimento', privacidade: '/privacidade' };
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
    else if (/\/ficha-de-atendimento$/.test(href)) track('atendimento_click', placeOf(a));
  });

  // The original five-step form reports once each time its card is completed.
  var done = $('#doneMsg');
  if (done && window.MutationObserver) {
    var was = false;
    new MutationObserver(function () {
      var on = done.classList.contains('on');
      if (on && !was) track('generate_lead', 'formulario', 'ficha');
      was = on;
    }).observe(done, { attributes: true, attributeFilter: ['class'] });
  }

  // Scroll reveals for photographs, and a slight depth shift of the first fold on desktop pointers.
  if (window.IntersectionObserver) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) { entry.target.classList.add('in'); seen.unobserve(entry.target); } });
    }, { threshold: 0.2 });
    $$('.ph-rv').forEach(function (el) { seen.observe(el); });
  } else $$('.ph-rv').forEach(function (el) { el.classList.add('in'); });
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
