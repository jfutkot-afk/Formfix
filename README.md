# FormFix – Website

Static website (HTML/CSS/JS, no build step). Open `index.html` in a browser to preview.

| File | Content |
|---|---|
| `index.html` | Start page (welcome) |
| `ihr-weg.html` | Road story: Arben's 4 steps + the "Rundum-Begleitung" package |
| `kontakt.html` | Contact data (MUSTER) + contact form |
| `impressum.html`, `datenschutz.html` | Legal pages (MUSTER – replace before going live) |
| `assets/js/i18n.js` | English + Albanian texts (German lives in the HTML) |
| `assets/css/style.css` | Design (colors at the top under `:root`) |

## Before going live
- Replace all MUSTER data (contact page, Impressum, Datenschutz).
- Connect the contact form: put the form service URL into `data-endpoint` in `kontakt.html`.
- Have a native speaker check the Albanian texts.
