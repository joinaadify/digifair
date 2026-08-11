# DigiFair — Landing Page

A pre-launch landing page for DigiFair, a social media management service, with a working waitlist signup and a full pricing comparison table.

## Files

- `index.html` — page markup
- `styles.css` — all styling
- `script.js` — waitlist form logic (validation, duplicate-email handling, ticket numbering)

## Running locally

No build step. Open `index.html` directly in a browser, or serve the folder with any static server, e.g.:

```
npx serve .
```

## Deploying with GitHub Pages

1. Push this folder to a GitHub repo.
2. In the repo settings, go to **Pages** and set the source to the branch/folder containing `index.html`.
3. GitHub will publish the site at `https://<username>.github.io/<repo>/`.

## Note on the waitlist

The signup form uses `window.storage`, an in-browser persistence API available in Claude-generated artifacts. **It will not work once this is hosted outside of Claude** (e.g. on GitHub Pages) — `window.storage` won't exist there, so the form will fail silently on save.

Before going live, replace the storage calls in `script.js` (`loadEntries` / `saveEntries`) with a real backend: a form service (e.g. Formspree, Getform), a serverless function, or your own API endpoint that stores signups in a database.
