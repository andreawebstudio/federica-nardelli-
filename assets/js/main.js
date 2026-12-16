(function () {
  'use strict';

  var header = document.getElementById('header');
  var toggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('main-nav');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header: ombra leggera durante lo scroll ---------- */
  function onScrollHeader() {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  /* ---------- Menu hamburger (solo mobile/tablet) ---------- */
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia('(min-width: 1240px)').addEventListener('change', function (mq) {
    if (mq.matches) setMenu(false);
  });

  /* ---------- Fade-in allo scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) {
      var idx = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(idx, 4) * 70 + 'ms';
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Voce di menu attiva ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.main-nav ul a'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var idx = sections.indexOf(entry.target);
        links.forEach(function (a, i) {
          var active = i === idx;
          a.classList.toggle('is-active', active);
          if (active) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (s) spy.observe(s); });
  }

  /* ---------- Servizi: pannello "Scopri di più" ---------- */
  document.querySelectorAll('.service').forEach(function (card) {
    var openBtn = card.querySelector('.more-btn');
    var panel = card.querySelector('.service-panel');
    var closeBtn = card.querySelector('.close-btn');

    function open() {
      panel.hidden = false;
      // la scheda cresce se l'elenco è più alto del contenuto di partenza
      card.style.minHeight = panel.scrollHeight + 'px';
      openBtn.setAttribute('aria-expanded', 'true');
      requestAnimationFrame(function () { panel.classList.add('is-open'); });
      closeBtn.focus({ preventScroll: true });
    }
    function close() {
      panel.classList.remove('is-open');
      openBtn.setAttribute('aria-expanded', 'false');
      setTimeout(function () { panel.hidden = true; card.style.minHeight = ''; }, reduceMotion ? 0 : 350);
      openBtn.focus({ preventScroll: true });
    }
    openBtn.addEventListener('click', open);
    closeBtn.addEventListener('click', close);
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  });

  /* ---------- Come funziona: linea di avanzamento e passaggi animati ---------- */
  var stepsEl = document.getElementById('steps');
  if (stepsEl) {
    var steps = Array.prototype.slice.call(stepsEl.querySelectorAll('.step'));
    var ticking = false;

    function updateSteps() {
      ticking = false;
      var rect = stepsEl.getBoundingClientRect();
      var vh = window.innerHeight;
      // avanzamento: da quando la sezione entra nel 75% della viewport fino al 35%
      var start = vh * 0.78;
      var end = vh * 0.3;
      var p = (start - rect.top) / (start - end + rect.height * 0.55);
      p = Math.max(0, Math.min(1, p));
      stepsEl.style.setProperty('--progress', p.toFixed(3));
      stepsEl.style.setProperty('--dot', p > 0.01 && p < 0.99 ? 1 : 0);
      var n = steps.length;
      steps.forEach(function (s, i) {
        var threshold = n === 1 ? 0 : i / (n - 1);
        s.classList.toggle('is-active', p >= threshold - 0.02 && p > 0);
      });
    }

    if (reduceMotion) {
      stepsEl.style.setProperty('--progress', 1);
      steps.forEach(function (s) { s.classList.add('is-active'); });
    } else {
      window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; requestAnimationFrame(updateSteps); }
      }, { passive: true });
      window.addEventListener('resize', updateSteps);
      updateSteps();
    }
  }

  /* ---------- Recensioni: frecce su desktop, swipe su mobile ---------- */
  var reviews = document.getElementById('reviews');
  if (reviews) {
    var track = reviews.querySelector('.carousel-track');
    var items = track.children;
    var btns = reviews.querySelectorAll('.carousel-btn');

    var target = null;
    var settle;

    function stepWidth() { return items[1].offsetLeft - items[0].offsetLeft; }
    function perView() { return Math.max(1, Math.round(track.clientWidth / stepWidth())); }
    function updateReviews() {
      var per = perView();
      var first = Math.min(Math.round(track.scrollLeft / stepWidth()), items.length - per);
      btns[0].disabled = first <= 0;
      btns[1].disabled = first >= items.length - per;
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        // con clic ravvicinati si riparte dalla destinazione, non dalla posizione intermedia
        var from = target === null ? Math.round(track.scrollLeft / stepWidth()) : target;
        target = Math.max(0, Math.min(items.length - perView(), from + Number(b.dataset.dir) * perView()));
        clearTimeout(settle);
        settle = setTimeout(function () { target = null; }, 1500);
        track.scrollTo({ left: target * stepWidth(), behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    });
    track.addEventListener('scroll', updateReviews, { passive: true });
    window.addEventListener('resize', updateReviews);
    updateReviews();
  }

  /* ---------- Formazione ed esperienza: finestra ---------- */
  var cv = document.getElementById('cv-dialog');
  if (cv) {
    document.getElementById('cv-open').addEventListener('click', function () {
      cv.showModal();
      cv.scrollTop = 0;
      document.body.classList.add('dialog-open');
    });
    cv.addEventListener('click', function (e) {
      if (e.target === cv || e.target.closest('.cv-close')) cv.close();
    });
    cv.addEventListener('close', function () { document.body.classList.remove('dialog-open'); });
  }

  /* ---------- FAQ: apertura fluida ---------- */
  document.querySelectorAll('.faq details').forEach(function (d) {
    var summary = d.querySelector('summary');
    var content = d.querySelector('.faq-a');
    summary.addEventListener('click', function (e) {
      if (reduceMotion || !content.animate) return;
      e.preventDefault();
      if (d.open) {
        var h = content.offsetHeight;
        var anim = content.animate(
          [{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }],
          { duration: 320, easing: 'cubic-bezier(.22,.61,.36,1)' }
        );
        anim.onfinish = function () { d.open = false; };
      } else {
        d.open = true;
        var target = content.offsetHeight;
        content.animate(
          [{ height: '0px', opacity: 0 }, { height: target + 'px', opacity: 1 }],
          { duration: 380, easing: 'cubic-bezier(.22,.61,.36,1)' }
        );
      }
    });
  });

  /* ---------- Form contatti ---------- */
  var form = document.getElementById('contact-form');
  if (form) {
    var status = document.getElementById('form-status');
    var submit = form.querySelector('.form-submit');

    function setStatus(msg, type) {
      status.textContent = msg;
      status.className = 'form-status' + (type ? ' is-' + type : '');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var invalid = null;
      Array.prototype.forEach.call(form.querySelectorAll('[required]'), function (field) {
        var ok = field.type === 'checkbox' ? field.checked : field.checkValidity() && field.value.trim() !== '';
        field.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok && !invalid) invalid = field;
      });
      if (invalid) {
        setStatus('Controlla i campi obbligatori evidenziati.', 'error');
        invalid.focus();
        return;
      }

      submit.disabled = true;
      setStatus('Invio in corso…');

      fetch(form.dataset.endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (res) {
          if (!res.ok) throw new Error(res.status);
          return res.json().catch(function () { return {}; });
        })
        .then(function (body) {
          // FormSubmit risponde { success: "true" | "false", message }
          if (String(body.success) === 'false') throw new Error(body.message);
        })
        .then(function () {
          form.reset();
          form.querySelectorAll('[aria-invalid]').forEach(function (f) { f.removeAttribute('aria-invalid'); });
          setStatus('Grazie, la tua richiesta è stata inviata. Riceverai una risposta al più presto.', 'success');
        })
        .catch(function () {
          setStatus('Non è stato possibile inviare la richiesta. Riprova più tardi.', 'error');
        })
        .finally(function () { submit.disabled = false; });
    });

    form.addEventListener('input', function (e) {
      if (e.target.getAttribute('aria-invalid') === 'true') e.target.setAttribute('aria-invalid', 'false');
    });
  }

  /* ---------- Anno corrente ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
