# Dott.ssa Federica Nardelli — sito web

Sito one page statico (HTML/CSS/JS) con una funzione serverless Vercel per il modulo contatti.

## Struttura
- `index.html` — pagina principale
- `privacy-policy.html`, `cookie-policy.html` — pagine legali
- `assets/` — stili, script e immagini
- `api/contact.js` — invio del modulo contatti tramite [Resend](https://resend.com)

## Modulo contatti — variabili d'ambiente (Vercel → Settings → Environment Variables)
| Variabile | Descrizione |
|---|---|
| `RESEND_API_KEY` | Chiave API di Resend |
| `CONTACT_TO_EMAIL` | Indirizzo professionale autorizzato che riceve le richieste |
| `CONTACT_FROM_EMAIL` | Mittente su dominio verificato in Resend, es. `Sito web <noreply@dominio.it>` |

Senza queste variabili il modulo mostra un messaggio di errore e non simula l'invio.

## Prima della pubblicazione
- Inserire nel footer i dati professionali verificati (Ordine dei Medici, n. iscrizione, P.IVA) — vedi commento in `index.html`.
- Completare i recapiti del Titolare in `privacy-policy.html`.
- Master IAPEM da inserire solo dopo conferma.
