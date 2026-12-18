# Fixed: a website quote form that sent nothing → requests now reach the inbox automatically
### Réparé : le formulaire de devis n'envoyait rien → les demandes arrivent maintenant toutes seules par e-mail

**English** · [Français](#-version-française)

Quote requests from the **Webpulse** website land **directly in the agency's inbox**, in a few seconds,
with no server, no database and no back-end to maintain.

> This repository only contains the code used for this automation (the form script and a minimal example page),
> not the full website.

## The problem

Webpulse builds showcase websites for local businesses. Its own website has a "request a quote" form,
but a static site (hosted on Cloudflare Pages) has no server to send e-mails.
At first, the form showed an error on every submission: *"L'envoi n'a pas marché"* (sending failed).

## The solution

```mermaid
flowchart LR
    A[Visitor fills<br/>the quote form] --> B[formulaire-devis.js<br/>checks + builds JSON]
    B -- bot detected --> X[Silently stopped]
    B --> C[FormSubmit<br/>AJAX API]
    C --> D[Formatted e-mail<br/>in the Webpulse inbox]
    B --> E[Message on the page:<br/>success or error]
```

1. The visitor fills in **name, phone, business, plan and message**. The "Choose this plan" buttons pre-fill the plan.
2. **`src/formulaire-devis.js`** builds a JSON payload and posts it to the **FormSubmit AJAX API**.
3. FormSubmit forwards a **formatted e-mail** (table layout, custom subject) to the agency's inbox.
4. The page shows a success message and locks the form, or an error message.

### Details that matter

| Detail | Why |
|---|---|
| **Honeypot** field `adresse`, hidden from humans | Bots fill every field → their requests are dropped, no captcha needed |
| Checks `success === "true"`, not just HTTP 200 | Before activation FormSubmit answers **200 with `success:"false"`**: that was the hidden cause of the bug |
| No sending in local preview (`file://`, `localhost`) | Tests never send real e-mails |
| Address replaced by a placeholder in this repo | Keeps the real inbox away from scraping bots |

## Debugging: why the form failed

- **Symptom:** "L'envoi n'a pas marché" after every submission.
- **Diagnosis:** FormSubmit refuses to forward anything until the receiving address is **activated** through a link sent by e-mail.
  The first activation e-mail had landed in **spam** and its link had expired.
- **Fix:** new test submission → new activation e-mail → marked as "not spam" → **Activate Form** clicked.

![Form activated](screenshots/04-formulaire-active.jpg)

## Result ✅

Test submission from `webpulse-studio.pages.dev`: the request arrives **automatically** in the Webpulse inbox
(the phone number used for the test is fictitious).

![Quote request received by e-mail](screenshots/03-devis-recu-par-email.jpg)

## Try it

Open `exemple/index.html` through a local web server, replace `VOTRE_ADRESSE@exemple.fr` in
`src/formulaire-devis.js` with your address, put the page online, submit once, then click the activation link
FormSubmit sends you.

## What I learned

- Always test a form **end to end once it is online**, not only in preview.
- Read the **API's response body**, not just the HTTP status.
- Watch the **spam folder** for service e-mails (activation, verification).

## Tech

HTML · JavaScript (fetch, FormData) · FormSubmit API · Cloudflare Pages

---

## 🇫🇷 Version française

**Problème résolu :** le formulaire de devis du site affichait une erreur à chaque envoi. Maintenant, chaque demande arrive automatiquement dans la boîte mail, sans serveur.

Les demandes de devis du site **Webpulse** arrivent **directement dans la boîte mail de l'agence**, en quelques
secondes, sans serveur, sans base de données et sans back-end à maintenir.

> Ce dépôt contient uniquement le code utilisé pour cette automatisation (le script du formulaire et une page
> d'exemple), pas le site complet.

### Le problème

Webpulse crée des sites vitrines pour les commerçants. Son propre site a un formulaire « demande de devis », mais un
site statique (hébergé sur Cloudflare Pages) n'a pas de serveur pour envoyer des e-mails.
Au départ, le formulaire affichait une erreur à chaque envoi : *« L'envoi n'a pas marché »*.

### La solution

1. Le visiteur remplit **nom, téléphone, commerce, formule et message**. Les boutons « Choisir cette formule »
   pré-remplissent la formule.
2. **`src/formulaire-devis.js`** prépare les données en JSON et les envoie à l'**API AJAX de FormSubmit**.
3. FormSubmit transmet un **e-mail mis en forme** (tableau, objet personnalisé) à la boîte de l'agence.
4. La page affiche un message de réussite et verrouille le formulaire, ou un message d'erreur.

### Les détails qui comptent

| Détail | Pourquoi |
|---|---|
| Champ **pot de miel** `adresse`, invisible pour un humain | Les robots remplissent tous les champs → leurs envois sont ignorés, pas besoin de captcha |
| Vérification de `success === "true"`, pas seulement du code HTTP 200 | Avant activation, FormSubmit répond **200 avec `success:"false"`** : c'était la cause cachée du bug |
| Aucun envoi en aperçu local (`file://`, `localhost`) | Les tests n'envoient jamais de vrai mail |
| Adresse remplacée par une adresse fictive dans ce dépôt | La vraie boîte reste à l'abri des robots qui aspirent les adresses |

### Le dépannage : pourquoi le formulaire échouait

- **Symptôme :** « L'envoi n'a pas marché » à chaque envoi.
- **Diagnostic :** FormSubmit ne transmet rien tant que l'adresse de réception n'est pas **activée** par un lien
  envoyé par e-mail. Le premier mail d'activation était arrivé en **spam** et son lien avait expiré.
- **Correction :** nouvel envoi test → nouveau mail d'activation → marqué « non-spam » → clic sur **Activate Form**.

### Résultat ✅

Envoi test depuis `webpulse-studio.pages.dev` : la demande arrive **automatiquement** dans la boîte de Webpulse
(le numéro utilisé pour le test est fictif). Captures ci-dessus.

### L'essayer

Ouvrir `exemple/index.html` via un petit serveur web local, remplacer `VOTRE_ADRESSE@exemple.fr` dans
`src/formulaire-devis.js` par votre adresse, mettre la page en ligne, faire un envoi, puis cliquer sur le lien
d'activation reçu de FormSubmit.

### Ce que j'en retiens

- Toujours tester un formulaire **de bout en bout une fois en ligne**, pas seulement en aperçu.
- Lire **le contenu de la réponse** d'une API, pas seulement le code HTTP.
- Surveiller le **dossier spam** pour les mails de service (activation, vérification).

### Technologies

HTML · JavaScript (fetch, FormData) · API FormSubmit · Cloudflare Pages

## Licence

MIT
