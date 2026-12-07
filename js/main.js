/*
  Gabriel Batista · site behavior
  1. Language (EN | PT)        4. Copy email
  2. Nav, progress bar         5. Who I am: carousel / pinned horizontal scroll
  3. Smooth anchor links       6. Scroll animations (GSAP + ScrollTrigger)
  Everything is progressive: the page is complete without this file.
*/
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var I18N = window.I18N || { en: {}, pt: {} };
  var LANGS = ['en', 'pt'];
  var STORE_KEY = 'gb-lang';
  var lang = 'en';
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) window.gsap.registerPlugin(window.ScrollTrigger);

  function refreshScroll() {
    if (hasGsap) requestAnimationFrame(function () { window.ScrollTrigger.refresh(); });
  }

  /* ---------- 1. language ---------- */
  function t(key) {
    var d = I18N[lang] || {};
    if (d[key] != null) return d[key];
    return (I18N.en || {})[key];
  }

  function formatNumber(n, suffix) {
    var s = Math.round(n).toLocaleString('en-US');
    if (lang === 'pt') s = s.replace(/,/g, '.');
    return s + (suffix || '');
  }

  function initialLang() {
    var p = new URLSearchParams(window.location.search).get('lang');
    if (LANGS.indexOf(p) > -1) return p;
    try {
      var s = window.localStorage.getItem(STORE_KEY);
      if (LANGS.indexOf(s) > -1) return s;
    } catch (e) { /* storage blocked */ }
    return 'en';
  }

  function applyLang(next, save) {
    lang = LANGS.indexOf(next) > -1 ? next : 'en';
    var dict = I18N[lang] || {};
    root.lang = lang === 'pt' ? 'pt-BR' : 'en';

    $$('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (dict[key] == null && window.console) console.warn('[i18n] missing "' + key + '" in ' + lang);
      var v = t(key);
      if (v != null) el.textContent = v;
    });
    $$('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var bits = pair.split(':');
        var v = t((bits[1] || '').trim());
        if (v != null) el.setAttribute(bits[0].trim(), v);
      });
    });
    $$('[data-i18n-href]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n-href'));
      if (v) el.setAttribute('href', v);
    });
    $$('[data-count]').forEach(function (el) {
      var v = el._val != null ? el._val : +el.getAttribute('data-count');
      el.textContent = formatNumber(v, el.getAttribute('data-suffix'));
    });
    $$('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
    });

    var isPortfolio = document.body.hasAttribute('data-page-portfolio');
    var title = t(isPortfolio ? 'meta.titlePortfolio' : 'meta.title');
    if (title) document.title = title;
    var desc = $('meta[name="description"]');
    if (desc && t('meta.description')) desc.setAttribute('content', t('meta.description'));

    if (save) {
      try { window.localStorage.setItem(STORE_KEY, lang); } catch (e) { /* ignore */ }
      var url = new URL(window.location.href);
      if (url.searchParams.has('lang')) {
        url.searchParams.set('lang', lang);
        window.history.replaceState(null, '', url.toString());
      }
    }
    document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
    refreshScroll();
  }

  window.GB = {
    get lang() { return lang; },
    t: t,
    applyLang: applyLang
  };

  $$('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.getAttribute('data-lang'), true); });
  });
  applyLang(initialLang(), false);

  /* ---------- 2. nav + progress bar ---------- */
  var nav = $('.nav');
  var toggle = $('.nav__toggle');
  var bar = $('.progress span');

  function setMenu(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  if (toggle) {
    toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
    $$('.nav__menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    });
    window.matchMedia('(min-width: 961px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });
  }

  var maxScroll = 1;
  function measure() { maxScroll = Math.max(1, root.scrollHeight - window.innerHeight); }
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY;
      if (bar) bar.style.transform = 'scaleX(' + Math.min(1, y / maxScroll).toFixed(4) + ')';
      if (nav) nav.classList.toggle('is-scrolled', y > 8);
    });
  }
  measure();
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { measure(); onScroll(); });
  if ('ResizeObserver' in window) new ResizeObserver(function () { measure(); onScroll(); }).observe(document.body);

  // highlight the nav link of the section on screen
  var navLinks = $$('.nav__links a[href^="#"]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + en.target.id;
          a.classList.toggle('is-active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) {
      var s = document.getElementById(a.getAttribute('href').slice(1));
      if (s) io.observe(s);
    });
  }

  /* ---------- 3. smooth anchor links ---------- */
  var motionOK = root.classList.contains('motion');
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      if (!id) return;
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      var navH = nav ? nav.offsetHeight + 12 : 0;
      var y = id === 'top' ? 0 : target.getBoundingClientRect().top + window.scrollY - navH - 16;
      window.scrollTo({ top: y, behavior: motionOK ? 'smooth' : 'auto' });
      if (window.history.pushState) window.history.pushState(null, '', '#' + id);
      if (id !== 'top') {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
  });

  /* ---------- 4. copy email ---------- */
  $$('.copy').forEach(function (btn) {
    var status = btn.parentNode.querySelector('.copy__status');
    var timer = 0;
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-copy');
      var done = function () {
        if (!status) return;
        status.textContent = t('contact.copied');
        clearTimeout(timer);
        timer = setTimeout(function () { status.textContent = ''; }, 2200);
      };
      var fallback = function () {
        var ta = document.createElement('textarea');
        ta.value = value;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) { /* ignore */ }
        document.body.removeChild(ta);
        done();
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(value).then(done, fallback);
      } else {
        fallback();
      }
    });
  });

  /* ---------- 4b. nav theme: light pill over light sections ---------- */
  var themed = $$('body [data-theme]');
  function navTheme() {
    if (!nav) return;
    var probe = 12 + (nav.offsetHeight || 64) / 2;
    var theme = null;
    themed.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) theme = el.getAttribute('data-theme');
    });
    if (!theme) theme = document.body.getAttribute('data-theme') || 'dark';
    nav.classList.toggle('is-light', theme === 'light');
  }
  var navThemeTick = false;
  window.addEventListener('scroll', function () {
    if (navThemeTick) return;
    navThemeTick = true;
    requestAnimationFrame(function () { navThemeTick = false; navTheme(); });
  }, { passive: true });
  window.addEventListener('resize', navTheme);
  navTheme();

  /* ---------- 4c. liquid glass: light follows the pointer ---------- */
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer) {
    $$('.glass').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        el.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      });
    });
  }

  /* ---------- 4d. magnetic buttons ---------- */
  if (finePointer && motionOK) {
    $$('.magnetic').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height / 2);
        el.style.transition = 'transform .15s ease-out';
        el.style.transform = 'translate(' + (dx * 0.25).toFixed(1) + 'px,' + (dy * 0.35).toFixed(1) + 'px)';
      });
      el.addEventListener('pointerleave', function () {
        el.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1)';
        el.style.transform = '';
      });
    });
  }

  /* ---------- 4e. the player: my story as a playlist ---------- */
  var player = $('.player');
  if (player) {
    var TRACKS = [
      { title: 'city.rio', meta: 'who.rio.meta', cap: 'player.cap.rio' },
      { title: 'city.valencia', meta: 'who.valencia.meta', cap: 'player.cap.valencia' },
      { title: 'city.boston', meta: 'who.boston.meta', cap: 'player.cap.boston' },
      { title: 'who.next', meta: 'who.next.meta', cap: 'player.cap.next' }
    ];
    var TRACK_MS = 5200;
    var pTitle = $('[data-track-title]', player);
    var pCap = $('[data-track-caption]', player);
    var pMeta = $('[data-track-meta]', player);
    var pNum = $('[data-track-num]', player);
    var pFill = $('.player__fill', player);
    var playBtn = $('[data-player="play"]', player);
    var listBtns = $$('[data-track]', player);
    var idx = 2;
    var playing = false;
    var elapsed = TRACK_MS * 0.66;
    var last = 0;
    var raf = 0;
    var visible = true;

    var setFill = function () { if (pFill) pFill.style.setProperty('--t', Math.min(1, elapsed / TRACK_MS).toFixed(4)); };
    var render = function () {
      var tr = TRACKS[idx];
      if (pTitle) pTitle.textContent = t(tr.title);
      if (pCap) pCap.textContent = t(tr.cap);
      if (pMeta) pMeta.textContent = t(tr.meta);
      if (pNum) pNum.textContent = String(idx + 1);
      listBtns.forEach(function (b, i) {
        if (i === idx) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
      if (playBtn) {
        playBtn.setAttribute('aria-pressed', String(playing));
        playBtn.setAttribute('aria-label', t(playing ? 'player.pause' : 'player.play'));
      }
      player.classList.toggle('is-playing', playing && visible);
      setFill();
    };
    var go = function (i) {
      idx = (i + TRACKS.length) % TRACKS.length;
      elapsed = 0;
      render();
    };
    var loop = function (now) {
      raf = 0;
      if (!playing || !visible) return;
      if (last) elapsed += Math.min(100, now - last);
      last = now;
      if (elapsed >= TRACK_MS) go(idx + 1); else setFill();
      raf = requestAnimationFrame(loop);
    };
    var kick = function () {
      last = 0;
      player.classList.toggle('is-playing', playing && visible);
      if (playing && visible && !raf) raf = requestAnimationFrame(loop);
    };
    var setPlaying = function (on) { playing = on; render(); kick(); };

    if (playBtn) playBtn.addEventListener('click', function () { setPlaying(!playing); });
    $$('[data-player="prev"]', player).forEach(function (b) { b.addEventListener('click', function () { go(idx - 1); }); });
    $$('[data-player="next"]', player).forEach(function (b) { b.addEventListener('click', function () { go(idx + 1); }); });
    listBtns.forEach(function (b) {
      b.addEventListener('click', function () { go(+b.getAttribute('data-track')); });
    });

    // only "plays" while it is on screen and the tab is visible
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting && !document.hidden;
        kick();
      }).observe(player);
    }
    document.addEventListener('visibilitychange', function () {
      var r = player.getBoundingClientRect();
      visible = !document.hidden && r.bottom > 0 && r.top < window.innerHeight;
      kick();
    });
    document.addEventListener('langchange', render);

    if (motionOK) { idx = 0; elapsed = 0; setPlaying(true); } else { render(); }
  }

  /* ---------- 5. who I am ---------- */
  var who = $('.who');
  var track = $('.who__track');
  var panels = $$('.who .panel');
  var dots = $$('.who__dots button');
  var stops = $$('.who__stop');
  var cur = $('.who__cur');
  var routeFill = $('.who__route-fill');
  var pinST = null;
  var whoIndex = -1;

  function setWho(index, p) {
    p = Math.max(0, Math.min(1, p));
    if (routeFill) routeFill.style.setProperty('--p', p.toFixed(4));
    stops.forEach(function (s, i) { s.classList.toggle('is-on', p >= i / (stops.length - 1) - 0.02); });
    if (index === whoIndex) return;
    whoIndex = index;
    if (cur) cur.textContent = String(index + 1);
    dots.forEach(function (d, i) {
      if (i === index) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
    });
  }

  function carouselUpdate() {
    if (!track || pinST) return;
    var max = track.scrollWidth - track.clientWidth;
    var p = max > 0 ? track.scrollLeft / max : 0;
    setWho(Math.round(p * (panels.length - 1)), p);
  }

  if (track && panels.length) {
    var carouselTick = false;
    track.addEventListener('scroll', function () {
      if (carouselTick) return;
      carouselTick = true;
      requestAnimationFrame(function () { carouselTick = false; carouselUpdate(); });
    }, { passive: true });

    dots.forEach(function (d, i) {
      d.addEventListener('click', function () {
        if (pinST) {
          var y = pinST.start + (pinST.end - pinST.start) * (i / (panels.length - 1));
          window.scrollTo({ top: Math.ceil(y), behavior: motionOK ? 'smooth' : 'auto' });
          return;
        }
        var padLeft = parseFloat(getComputedStyle(track).paddingLeft) || 0;
        var left = track.scrollLeft + panels[i].getBoundingClientRect().left - track.getBoundingClientRect().left - padLeft;
        track.scrollTo({ left: left, behavior: motionOK ? 'smooth' : 'auto' });
      });
    });
    setWho(0, 0);
  }

  /* ---------- 6. scroll animations ---------- */
  if (!hasGsap) return;
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var mm = gsap.matchMedia();

  // all screen sizes, motion allowed
  mm.add('(prefers-reduced-motion: no-preference)', function () {
    // numbers: count up once
    $$('[data-count]').forEach(function (el) {
      var target = +el.getAttribute('data-count');
      var suffix = el.getAttribute('data-suffix');
      var o = { v: 0 };
      el._val = 0;
      el.textContent = formatNumber(0, suffix);
      gsap.to(o, {
        v: target,
        duration: target > 100 ? 1.8 : 1.3,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        onUpdate: function () { el._val = o.v; el.textContent = formatNumber(o.v, suffix); },
        onComplete: function () { el._val = target; el.textContent = formatNumber(target, suffix); }
      });
    });

    // experience: the line fills in navy, each role slides in
    var fill = $('.tl__fill');
    if (fill) {
      gsap.fromTo(fill, { '--p': 0 }, {
        '--p': 1, ease: 'none',
        scrollTrigger: { trigger: '.tl', start: 'top 70%', end: 'bottom 70%', scrub: 0.4 }
      });
    }
    $$('.tl__item').forEach(function (item) {
      gsap.from(item, {
        x: -28, opacity: 0, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: item, start: 'top 86%', toggleActions: 'play none none none' }
      });
    });
    gsap.from('.exp__extra .mini', {
      y: 24, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.12,
      scrollTrigger: { trigger: '.exp__extra', start: 'top 85%' }
    });

    // roadmap: each step lights up as you reach it
    var road = $('.road');
    var steps = $$('.step');
    var roadLine = $('.road__line span');
    if (road && steps.length) {
      road.classList.add('is-armed');
      ScrollTrigger.create({
        trigger: '.road__steps',
        start: 'top 78%',
        end: 'bottom 60%',
        onUpdate: function (self) {
          var p = self.progress;
          if (roadLine) roadLine.style.setProperty('--p', p.toFixed(4));
          steps.forEach(function (s, i) {
            var at = i === 0 ? 0.001 : i / (steps.length - 1) * 0.92;
            s.classList.toggle('is-lit', p >= at);
          });
        }
      });
      if (roadLine) roadLine.style.setProperty('--p', '0');
    }

    return function () {
      if (road) road.classList.remove('is-armed');
      steps.forEach(function (s) { s.classList.remove('is-lit'); });
      if (roadLine) roadLine.style.removeProperty('--p');
      $$('[data-count]').forEach(function (el) {
        el._val = null;
        el.textContent = formatNumber(+el.getAttribute('data-count'), el.getAttribute('data-suffix'));
      });
    };
  });

  // wide screens, motion allowed: pinned horizontal panels + stacking cards
  mm.add('(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)', function () {
    if (who && track) {
      who.classList.add('is-pinned');
      track.removeAttribute('tabindex');
      var dist = function () { return Math.max(0, track.offsetWidth - root.clientWidth); };
      var tween = gsap.to(track, {
        x: function () { return -dist(); },
        ease: 'none',
        scrollTrigger: {
          trigger: who,
          start: 'top top',
          end: function () { return '+=' + Math.round(dist() * 1.1); },
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: function (self) {
            setWho(Math.round(self.progress * (panels.length - 1)), self.progress);
          }
        }
      });
      pinST = tween.scrollTrigger;
    }

    var cards = $$('.card');
    var navH = parseFloat(getComputedStyle(root).getPropertyValue('--nav-h')) || 64;
    cards.forEach(function (card, i) {
      var next = cards[i + 1];
      if (!next) return;
      gsap.to(card, {
        scale: 0.94,
        '--dim': 0.25,
        ease: 'none',
        scrollTrigger: {
          trigger: next,
          start: 'top bottom',
          end: 'top ' + (navH + 36 + (i + 1) * 14) + 'px',
          scrub: true
        }
      });
    });

    return function () {
      if (who) who.classList.remove('is-pinned');
      if (track) track.setAttribute('tabindex', '0');
      pinST = null;
      whoIndex = -1;
      carouselUpdate();
    };
  });

  // layout settles after web fonts and images load
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); measure(); });
  ScrollTrigger.addEventListener('refresh', function () { measure(); onScroll(); });
})();
