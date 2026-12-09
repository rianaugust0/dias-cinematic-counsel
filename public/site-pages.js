/* Page links, the short contact form and conversion events of the preserved site document. */
(function () {
  var page = document.documentElement.getAttribute('data-page') || 'home';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function tell(message) {
    message.source = 'dias-site';
    try { window.parent.postMessage(message, location.origin); } catch (e) {}
  }
  // Only the page and the place of the click leave this document; never a field value.
  function track(name, placement, form) {
    var params = { page: page };
    if (placement) params.placement = placement;
    if (form) params.form = form;
    tell({ type: 'event', name: name, params: params });
  }
  function shown(el) { return !!el && el.getClientRects().length > 0; }

  // A section that lives on another page is reached through the home page.
  $$('a[href^="#"]').forEach(function (a) {
    var id = a.getAttribute('href');
    if (id.length < 2) return;
    var target = document.getElementById(id.slice(1));
    if (target && !shown(target)) { a.setAttribute('href', '/' + id); a.setAttribute('target', '_top'); }
  });

  window.addEventListener('load', function () {
    var hash = '';
    try { hash = window.parent.location.hash; } catch (e) {}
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
    else if (a.getAttribute('data-track')) track(a.getAttribute('data-track'), placeOf(a));
    else if (/#solicitar$|\/ficha-de-atendimento$/.test(href)) track('atendimento_click', placeOf(a));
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

  // Short form: name, phone and subject become a ready WhatsApp message.
  var form = $('#qf');
  if (!form) return;
  var area = '';
  var box = $('#qfArea');
  function choose(button) {
    $$('.opt', box).forEach(function (o) { o.setAttribute('aria-pressed', o === button ? 'true' : 'false'); });
    area = button.getAttribute('data-v');
  }
  box.addEventListener('click', function (e) { var b = e.target.closest('.opt'); if (b) choose(b); });
  var preset = { empresarial: 'Empresarial', trabalhista: 'Trabalhista', criminal: 'Criminal' }[page];
  if (preset) choose($('.opt[data-v="' + preset + '"]', box));

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var nome = $('#qfNome').value.trim();
    var tel = $('#qfTel').value.trim();
    var err = $('#qfErr');
    var problem = '';
    if (nome.length < 2) problem = 'Informe o seu nome.';
    else if (tel.replace(/\D/g, '').length < 10) problem = 'Informe um telefone com DDD.';
    else if (!area) problem = 'Escolha o assunto.';
    else if (!$('#qfLgpd').checked) problem = 'Marque a autorização de uso dos dados para continuar.';
    err.textContent = problem;
    if (problem) return;
    var text = 'Olá! Vim pelo site da Dias Advocacia e gostaria de solicitar orientação jurídica.\n\nNome: ' + nome + '\nTelefone: ' + tel + '\nAssunto: ' + area;
    var url = 'https://wa.me/5562999068812?text=' + encodeURIComponent(text);
    $('#qfAgain').href = url;
    window.open(url, '_blank', 'noopener');
    $('#qfBody').hidden = true;
    var ok = $('#qfDone');
    ok.hidden = false;
    ok.focus();
    track('generate_lead', 'solicitar', 'rapido');
  });
})();
