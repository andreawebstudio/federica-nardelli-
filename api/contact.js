// Vercel Serverless Function — invio del modulo contatti via Resend (https://resend.com)
//
// Variabili d'ambiente da configurare su Vercel (Settings → Environment Variables):
//   RESEND_API_KEY     chiave API di Resend
//   CONTACT_TO_EMAIL   indirizzo professionale autorizzato che riceve le richieste
//   CONTACT_FROM_EMAIL mittente su un dominio verificato in Resend (es. "Sito web <noreply@dominio.it>")
//
// Se le variabili non sono impostate la funzione risponde con errore 503:
// il form non simula mai un invio riuscito.

const MAX = { name: 120, email: 160, phone: 40, place: 120, message: 2000 };

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch (e) {
      return Object.fromEntries(new URLSearchParams(req.body));
    }
  }
  return {};
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Metodo non consentito.' });
  }

  const body = readBody(req);

  // Honeypot anti-spam: se compilato, rispondiamo senza inviare nulla
  if (body.website) return res.status(200).json({ ok: true });

  const data = {
    name: String(body.name || '').trim(),
    email: String(body.email || '').trim(),
    phone: String(body.phone || '').trim(),
    place: String(body.place || '').trim(),
    message: String(body.message || '').trim()
  };
  const privacy = body.privacy === true || body.privacy === 'on' || body.privacy === 'true';

  if (!data.name || !data.email || !data.place || !data.message || !privacy) {
    return res.status(400).json({ error: 'Compila tutti i campi obbligatori.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return res.status(400).json({ error: 'Inserisci un indirizzo email valido.' });
  }
  for (const k of Object.keys(MAX)) {
    if (data[k].length > MAX[k]) return res.status(400).json({ error: 'Uno dei campi supera la lunghezza consentita.' });
  }

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    return res.status(503).json({ error: 'Il servizio di invio non è ancora attivo. Riprova più tardi.' });
  }

  const html = `
    <h2 style="font-family:Georgia,serif;color:#802B50">Nuova richiesta dal sito</h2>
    <p><strong>Nome e cognome:</strong> ${esc(data.name)}</p>
    <p><strong>Email:</strong> ${esc(data.email)}</p>
    <p><strong>Telefono:</strong> ${esc(data.phone || '—')}</p>
    <p><strong>Sede di interesse:</strong> ${esc(data.place)}</p>
    <p><strong>Richiesta:</strong><br>${esc(data.message).replace(/\n/g, '<br>')}</p>
    <p style="color:#888;font-size:12px">Presa visione dell'informativa privacy: sì</p>`;

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: [CONTACT_TO_EMAIL],
        reply_to: data.email,
        subject: `Richiesta dal sito — ${data.name}`,
        html
      })
    });
    if (!r.ok) throw new Error(`Resend ${r.status}`);
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Invio modulo contatti non riuscito:', err.message);
    return res.status(502).json({ error: 'Non è stato possibile inviare la richiesta. Riprova più tardi.' });
  }
};
