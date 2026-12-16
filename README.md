# Dott.ssa Federica Nardelli — sito web

Sito one page statico (HTML/CSS/JS); il modulo contatti invia tramite FormSubmit.

## Struttura
- `index.html` — pagina principale
- `privacy-policy.html`, `cookie-policy.html` — pagine legali
- `assets/` — stili, script e immagini

## Modulo contatti
Invio tramite [FormSubmit](https://formsubmit.co), con l'indirizzo in `data-endpoint` sul form in `index.html`. Al primo invio FormSubmit manda una mail di attivazione a quella casella: va confermata una volta sola.

## Prenotazioni, recensioni e cookie
- I pulsanti "Prenota una visita" portano alla sezione contatti, dove si sceglie tra MioDottore e modulo.
- Le mappe puntano alla scheda Google di ogni sede tramite il suo codice (`cid`).
- Le recensioni in `index.html` sono i testi originali di MioDottore.
- `assets/js/consent.js` gestisce il banner. Gli script facoltativi vanno inseriti con `type="text/plain" data-consent="optional"`: partono solo dopo "Accetta".
- Le mappe di Google sono sempre visibili, qualunque sia la scelta nel banner (dichiarato nella Cookie Policy).

## Prima della pubblicazione
- Aggiungere la provincia dell'Ordine dei Medici (footer e privacy policy).
- Aggiungere email o PEC del Titolare in `privacy-policy.html`.
- Confermare la mail di attivazione di FormSubmit.
