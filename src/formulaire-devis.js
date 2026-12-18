/*
 * formulaire-devis.js — Webpulse quote form: the request lands straight in the agency's inbox.
 * Formulaire de devis Webpulse : la demande arrive directement dans la boîte mail de l'agence.
 *
 * Flow / chaîne : visitor → form (Cloudflare Pages) → JSON → FormSubmit AJAX API → formatted e-mail.
 * No server, no database, no back-end to maintain. / Aucun serveur, aucune base de données, aucun back-end.
 */

// Receiving inbox (the real one is set on the live site; a placeholder keeps it away from scraping bots).
// Boîte de réception (la vraie est réglée sur le site en ligne ; ici une adresse fictive, à l'abri des robots).
const DESTINATION = 'VOTRE_ADRESSE@exemple.fr';

// Fields sent in the e-mail, in this order. / Champs envoyés dans le mail, dans cet ordre.
const CHAMPS = ['nom', 'telephone', 'commerce', 'formule', 'message'];

const form = document.getElementById('form');
const msg = document.getElementById('msg');

// "Choose this plan" buttons pre-fill the form. / Les boutons « Choisir cette formule » pré-remplissent le formulaire.
document.querySelectorAll('[data-plan]').forEach(b =>
  b.addEventListener('click', () => { document.getElementById('formule').value = b.dataset.plan; }));

form.addEventListener('submit', async e => {
  e.preventDefault();

  // Local preview (file:// or localhost): never send real e-mails while testing.
  // Aperçu local (file:// ou localhost) : on n'envoie jamais de vrai mail pendant les tests.
  if (location.protocol === 'file:' || /localhost|127\.0\.0\.1/.test(location.hostname)) {
    msg.textContent = 'Le formulaire fonctionne sur la version en ligne du site.';
    msg.classList.add('on');
    return;
  }

  try {
    const fd = new FormData(form);

    // Honeypot: a hidden "adresse" field that humans never fill. If it is filled, it's a bot → stop.
    // Pot de miel : champ caché « adresse » qu'un humain ne remplit jamais. S'il est rempli, c'est un robot → stop.
    if ((fd.get('adresse') || '').trim()) throw 0;

    const data = {
      _subject: 'Nouvelle demande de devis — Webpulse', // e-mail subject / objet du mail
      _template: 'table',                               // readable table / tableau lisible
      _captcha: 'false'                                 // the honeypot replaces the captcha / le pot de miel remplace le captcha
    };
    CHAMPS.forEach(k => (data[k] = fd.get(k) || ''));

    const r = await fetch('https://formsubmit.co/ajax/' + DESTINATION, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data)
    });
    const j = await r.json().catch(() => ({}));

    // Until the address is activated, FormSubmit answers HTTP 200 with success:"false" → must be treated as an error.
    // Tant que l'adresse n'est pas activée, FormSubmit répond HTTP 200 avec success:"false" → à traiter comme une erreur.
    if (!r.ok || String(j.success) !== 'true') throw 0;

    form.querySelectorAll('input,select,textarea,button').forEach(el => (el.disabled = true));
    msg.innerHTML = '<b>Merci !</b> Votre demande est bien partie. On vous rappelle rapidement.';
  } catch {
    msg.textContent = "L'envoi n'a pas marché. Réessayez dans un instant.";
  }
  msg.classList.add('on');
});
