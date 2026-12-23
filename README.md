# Tockit website

Static HTML, no build step. Deployed by Vercel from `main`.

| Where | What |
|---|---|
| `*.html` | One file per page. URLs are unchanged from the old site. |
| `assets/css/theme.css` | The design system: colours, type, shared parts. Start here. |
| `assets/css/{service,case,pages}.css` | Extras for service pages, case studies and the rest. |
| `assets/js/site.js` | Menu and scroll behaviour for every page. |
| `assets/img`, `assets/video` | Images and videos. |

To change a menu link or the footer, see "Menu and footer" below.

Preview locally: `python3 -m http.server 4173`, then open http://localhost:4173.

## The enquiry flow (contact.html)

- **Change a choice:** edit `QUESTIONS` at the top of `assets/js/enquiry.js` (label and icon path).
- **Change a question's wording:** edit the `<h2>` in `contact.html`.
- **Change the reply promise, email or storage address:** edit `CONFIG` in `assets/js/enquiry.js`.
- **Storage and email alerts:** Formspree. Recipients and the spreadsheet export are set in its dashboard.
- **Analytics:** events are sent to Plausible or GA4 if either script is on the page. Neither is yet.

## Menu and footer

Edit `tools/header.html` or `tools/footer.html`, then run `python3 tools/stamp.py`. Do not edit them inside a page: the next run overwrites it.
