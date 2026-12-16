/* Banner cookie: Accetta / Rifiuta.
   - La scelta è salvata nel browser (localStorage) e richiesta di nuovo dopo 6 mesi.
   - Gli script facoltativi (es. statistiche) vanno inseriti così e partono solo dopo "Accetta":
       <script type="text/plain" data-consent="optional" data-src="https://..."></script>
   - Le mappe di Google sono sempre visibili e non dipendono da questa scelta (vedi cookie-policy.html). */
(function () {
  'use strict';

  var KEY = 'fn-cookie-consent';
  var MAX_AGE = 180 * 24 * 60 * 60 * 1000;

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY));
      if (v && (v.choice === 'accepted' || v.choice === 'rejected') && Date.now() - v.ts < MAX_AGE) return v.choice;
    } catch (e) { /* valore assente o non leggibile */ }
    return null;
  }
  function save(choice) {
    try { localStorage.setItem(KEY, JSON.stringify({ choice: choice, ts: Date.now() })); } catch (e) { /* memoria non disponibile */ }
  }

  function runOptional() {
    document.querySelectorAll('script[type="text/plain"][data-consent="optional"]').forEach(function (old) {
      var s = document.createElement('script');
      if (old.dataset.src) s.src = old.dataset.src; else s.textContent = old.textContent;
      old.replaceWith(s);
    });
  }

  var banner = document.createElement('section');
  banner.className = 'cookie-banner';
  banner.hidden = true;
  banner.tabIndex = -1;
  banner.setAttribute('aria-labelledby', 'cookie-title');
  banner.innerHTML =
    '<h2 id="cookie-title">La tua privacy</h2>' +
    '<p>Puoi accettare o rifiutare i cookie facoltativi: oggi il sito non ne usa per statistiche o pubblicità. ' +
    'Le mappe di Google sono sempre visibili e possono usare cookie di Google, qualunque sia la tua scelta. ' +
    'Leggi la <a href="cookie-policy.html">Cookie Policy</a>.</p>' +
    '<div class="cookie-actions">' +
    '<button type="button" class="btn btn-primary" data-choice="rejected">Rifiuta</button>' +
    '<button type="button" class="btn btn-primary" data-choice="accepted">Accetta</button>' +
    '</div>';
  document.body.appendChild(banner);

  var opener = null;
  banner.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-choice]');
    if (!btn) return;
    var before = read();
    save(btn.dataset.choice);
    banner.hidden = true;
    if (opener) { opener.focus(); opener = null; }
    if (btn.dataset.choice === 'accepted') runOptional();
    else if (before === 'accepted') location.reload(); // revoca: riparte senza script facoltativi
  });
  document.querySelectorAll('[data-cookie-open]').forEach(function (b) {
    b.addEventListener('click', function () { opener = b; banner.hidden = false; banner.focus(); });
  });

  var choice = read();
  if (choice === 'accepted') runOptional();
  if (!choice) banner.hidden = false;
})();
