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
  // Home areas tabs: show one area at a time, keep all markup in DOM for SEO and hash navigation.
  function openAreaTab(id, scrollToTabs) {
    var sec = document.getElementById('areas');
    if (!sec) return false;
    var target = document.getElementById(id);
    if (!target || !target.classList.contains('sit-a')) return false;
    $$('[data-area-tab]', sec).forEach(function (tab) {
      var active = tab.getAttribute('data-area-tab') === id;
      tab.classList.toggle('on', active);
      tab.setAttribute('aria-selected', String(active));
      var state = tab.querySelector('.sit-tab-state');
      if (state) state.textContent = active ? 'Em exibição' : 'Clique para ver →';
    });
    $$('.sit-a', sec).forEach(function (panel) {
      var active = panel.id === id;
      panel.classList.toggle('is-active', active);
      if (active) {
        $$('.rv, .ph-rv', panel).forEach(function (el) { el.classList.add('in'); });
        $$('img[loading="lazy"]', panel).forEach(function (img) { img.loading = 'eager'; });
      }
    });
    if (scrollToTabs) {
      var wrap = sec.querySelector('.sit-tabs-wrap') || sec;
      var top = wrap.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
    window.dispatchEvent(new Event('scroll'));
    return true;
  }
  document.addEventListener('click', function (e) {
    var tab = e.target.closest ? e.target.closest('[data-area-tab]') : null;
    if (tab) {
      e.preventDefault();
      openAreaTab(tab.getAttribute('data-area-tab'), false);
      return;
    }
    var jump = e.target.closest ? e.target.closest('[data-area-jump]') : null;
    if (jump) {
      e.preventDefault();
      openAreaTab(jump.getAttribute('data-area-jump'), true);
    }
  });
  var initialHash = location.hash.slice(1);
  if (initialHash) openAreaTab(initialHash);
  window.addEventListener('hashchange', function () {
    var h = location.hash.slice(1);
    if (h) openAreaTab(h);
  });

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
  function openLightbox(src, alt, cap, trigger) {
    if (typeof HTMLDialogElement === 'undefined') return;
    var lb = document.querySelector('dialog.lb');
    if (!lb) {
      lb = document.createElement('dialog');
      lb.className = 'lb'; lb.setAttribute('aria-label', 'Fotografia ampliada');
      lb.innerHTML = '<img alt=""><p></p><button type="button" aria-label="Fechar fotografia">×</button>';
      document.body.appendChild(lb);
      lb.addEventListener('click', function (e) { if (e.target !== lb.querySelector('img')) lb.close(); });
    }
    var lbImg = $('img', lb), lbCap = $('p', lb);
    lbImg.src = src; lbImg.alt = alt || '';
    lbCap.textContent = cap || '';
    lb.onclose = function () { if (trigger && trigger.focus) trigger.focus(); };
    if (!lb.open) lb.showModal();
  }
  function selectGallery(sec, index) {
    var thumbs = $$('[data-pr-thumb]', sec);
    if (!thumbs.length) return;
    var n = thumbs.length;
    var i = ((index % n) + n) % n;
    var t = thumbs[i];
    thumbs.forEach(function (b, k) {
      b.classList.toggle('on', k === i);
      b.setAttribute('aria-selected', String(k === i));
    });
    var frame = $('[data-pr-zoom]', sec);
    var img = $('[data-pr-img]', sec);
    if (frame && img) {
      frame.classList.add('is-swapping');
      var thumbImg = t.querySelector('img');
      img.src = t.getAttribute('data-src');
      img.alt = thumbImg ? thumbImg.alt : '';
      if (t.getAttribute('data-w')) img.width = +t.getAttribute('data-w');
      if (t.getAttribute('data-h')) img.height = +t.getAttribute('data-h');
      setTimeout(function () { frame.classList.remove('is-swapping'); }, 150);
    }
    var num = t.getAttribute('data-num') || ('0' + (i + 1));
    var curEl = $('[data-pr-cur]', sec); if (curEl) curEl.textContent = num;
    var numEl = $('[data-pr-num]', sec); if (numEl) numEl.textContent = num;
    var kEl = $('[data-pr-kicker]', sec); if (kEl) kEl.textContent = t.getAttribute('data-kicker') || '';
    var tEl = $('[data-pr-title]', sec); if (tEl) tEl.textContent = t.getAttribute('data-title') || '';
    var dEl = $('[data-pr-desc]', sec); if (dEl) dEl.textContent = t.getAttribute('data-desc') || '';
    var barEl = $('[data-pr-bar]', sec); if (barEl) barEl.style.setProperty('--p', ((i + 1) / n).toFixed(4));
  }
  document.addEventListener('click', function (e) {
    var sec = e.target.closest ? e.target.closest('#pratica') : null;
    if (!sec) return;
    var thumb = e.target.closest('[data-pr-thumb]');
    if (thumb) { selectGallery(sec, +thumb.getAttribute('data-index')); return; }
    if (e.target.closest('[data-pr-prev]')) {
      var cur = $$('[data-pr-thumb]', sec).findIndex(function (b) { return b.classList.contains('on'); });
      selectGallery(sec, (cur < 0 ? 0 : cur) - 1);
      return;
    }
    if (e.target.closest('[data-pr-next]')) {
      var cur2 = $$('[data-pr-thumb]', sec).findIndex(function (b) { return b.classList.contains('on'); });
      selectGallery(sec, (cur2 < 0 ? 0 : cur2) + 1);
      return;
    }
    var zoom = e.target.closest('[data-pr-zoom]');
    if (zoom) {
      var img = $('[data-pr-img]', sec);
      var title = $('[data-pr-title]', sec);
      var desc = $('[data-pr-desc]', sec);
      if (img) openLightbox(img.currentSrc || img.src, img.alt, (title ? title.textContent + ' — ' : '') + (desc ? desc.textContent : ''), zoom);
    }
  });
  var hero = $('#inicio'), backdrop = $('#hph');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (hero && backdrop && !calm && matchMedia('(hover:hover) and (pointer:fine) and (min-width:981px)').matches) {
    var frame = 0;
    hero.addEventListener('pointermove', function (e) {
      if (frame) return;
      var x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      frame = requestAnimationFrame(function () {
        frame = 0;
        hero.style.setProperty('--px', (x * -16).toFixed(1) + 'px');
        hero.style.setProperty('--py', (y * -10).toFixed(1) + 'px');
      });
    });
  }

  // Widescreen institutional cinema video (#filme): muted preview on scroll, click to watch with audio, never overlaps hero sound.
  function fmtClock(s) {
    var m = Math.floor((s || 0) / 60), r = Math.floor((s || 0) % 60);
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }
  function syncCine(box) {
    var v = $('[data-cine-video]', box);
    if (!v) return;
    var playing = !v.paused;
    box.classList.toggle('is-playing', playing);
    box.classList.toggle('has-sound', !v.muted);
    var pBtn = $('[data-cine-play]', box), pLbl = $('[data-cine-play-lbl]', box), pIco = $('[data-cine-play-ico]', box);
    if (pBtn) pBtn.setAttribute('aria-label', playing ? 'Pausar vídeo' : 'Reproduzir vídeo');
    if (pLbl) pLbl.textContent = playing ? 'Pausar' : 'Reproduzir';
    if (pIco) pIco.setAttribute('d', playing ? 'M8 5v14M16 5v14' : 'M8 5l11 7-11 7z');
    var sBtn = $('[data-cine-sound]', box), sLbl = $('[data-cine-sound-lbl]', box), sIco = $('[data-cine-sound-ico]', box);
    if (sBtn) sBtn.setAttribute('aria-label', v.muted ? 'Ativar som' : 'Desativar som');
    if (sLbl) sLbl.textContent = v.muted ? 'Ativar som' : 'Desativar som';
    if (sIco) sIco.setAttribute('d', v.muted ? 'm16 9 6 6m0-6-6 6' : 'M16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14');
  }
  function muteHeroIfNeeded() {
    var hv = document.getElementById('heroVideo');
    if (hv && !hv.muted) hv.muted = true;
  }
  document.addEventListener('click', function (e) {
    var box = e.target.closest ? e.target.closest('[data-cine-box]') : null;
    if (!box) return;
    var v = $('[data-cine-video]', box);
    if (!v) return;
    if (e.target.closest('[data-cine-unmute]')) {
      muteHeroIfNeeded();
      v.muted = false;
      v.currentTime = 0;
      box.dataset.userPaused = '';
      v.play().catch(function () {});
      syncCine(box);
      return;
    }
    if (e.target.closest('[data-cine-play]')) {
      if (v.paused) { box.dataset.userPaused = ''; v.play().catch(function () {}); }
      else { box.dataset.userPaused = '1'; v.pause(); }
      syncCine(box);
      return;
    }
    if (e.target.closest('[data-cine-sound]')) {
      v.muted = !v.muted;
      if (!v.muted) { muteHeroIfNeeded(); if (v.paused) { box.dataset.userPaused = ''; v.play().catch(function () {}); } }
      syncCine(box);
      return;
    }
    if (e.target.closest('[data-cine-full]')) {
      var go = v.requestFullscreen || v.webkitEnterFullscreen;
      if (go) go.call(v);
      return;
    }
    if (e.target === v) {
      if (v.muted) {
        muteHeroIfNeeded();
        v.muted = false;
        if (v.paused) v.play().catch(function () {});
      } else if (v.paused) {
        box.dataset.userPaused = '';
        v.play().catch(function () {});
      } else {
        box.dataset.userPaused = '1';
        v.pause();
      }
      syncCine(box);
    }
  });
  var cineBox = $('[data-cine-box]');
  if (cineBox) {
    var cv = $('[data-cine-video]', cineBox);
    if (cv) {
      cv.addEventListener('playing', function () { syncCine(cineBox); });
      cv.addEventListener('pause', function () { syncCine(cineBox); });
      cv.addEventListener('volumechange', function () { syncCine(cineBox); });
      cv.addEventListener('timeupdate', function () {
        if (!cv.duration) return;
        var p = $('[data-cine-prog]', cineBox);
        if (p) p.style.transform = 'scaleX(' + (cv.currentTime / cv.duration).toFixed(4) + ')';
        var t = $('[data-cine-time]', cineBox);
        if (t) t.textContent = fmtClock(cv.currentTime) + ' / ' + fmtClock(cv.duration);
      });
      if (window.IntersectionObserver && !calm) {
        new IntersectionObserver(function (entries) {
          if (entries[0].isIntersecting) {
            if (!cineBox.dataset.userPaused) cv.play().catch(function () {});
          } else {
            cv.pause();
          }
        }, { threshold: 0.35 }).observe(cineBox);
      }
      syncCine(cineBox);
    }
  }
})();
