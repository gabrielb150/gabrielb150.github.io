# Gabriel Batista · personal website

Live: **https://gabrielb150.github.io/**

My professional website (Music Business, Berklee College of Music, Class of 2027). It's also Item 1 of my LHUM 400 Professional Development Portfolio, which has its own page at [`/portfolio.html`](https://gabrielb150.github.io/portfolio.html).

## What's in here

```
index.html            main page
portfolio.html        LHUM 400 portfolio hub (linked from the footer)
css/styles.css        all styles (colors are CSS variables at the top)
js/i18n.js            ALL the text, in English and Portuguese
js/main.js            language toggle, nav, scroll animations
js/portfolio.js       the 6 portfolio items (status + links)
js/vendor/            GSAP 3.13.0 + ScrollTrigger (vendored, no CDN needed)
assets/               photo, resume PDFs (EN + PT), favicon, social image
.github/workflows/    auto-deploy to GitHub Pages
```

No framework and no build step. It's plain HTML, CSS and JS.

## How to edit the text

1. Open `js/i18n.js`.
2. Find the line you want (for example `"hero.headline"`).
3. Change it in **both** `en` and `pt`.

Rules for the copy: no em dashes, always "Gabriel", Portuguese uses "você".

The HTML also has the English text written in it, so the page still reads fine if JavaScript is off. If you change an English line in `i18n.js`, you can update the same line in `index.html` too. It's optional, because the JS overwrites it anyway.

## How to update the portfolio page

Open `js/portfolio.js`. Each item has:

- `status`: `"done"`, `"progress"` or `"replaced"` (this sets the badge color)
- `statusText`: what the badge says, in EN and PT
- `links`: buttons, each with a label (EN and PT) and an `href`

Example: when the cover letter is finished, change item 2 to `status: 'done'` and `statusText: { en: 'Done', pt: 'Concluído' }`, then add a link to the PDF.

## How to swap files

- **Resume:** replace `assets/Gabriel_Batista_Resume.pdf` (EN) and `assets/Gabriel_Batista_Curriculo.pdf` (PT). Keep the same file names.
- **Photo:** replace `assets/gabriel-batista.jpg` (a square photo, about 280×280).

## Run it locally

Opening `index.html` directly in a browser works. For the closest match to the live site, run a tiny server from this folder:

```bash
npx serve .
```

## Deploy

Every push to `main` deploys automatically through GitHub Actions (`.github/workflows/deploy.yml`).

```bash
git add -A
git commit -m "Update copy"
git push
```

It's live about a minute later. You can follow the progress in the repo's **Actions** tab.

## How the scroll moments work

- **Who I am:** on wide screens, GSAP ScrollTrigger pins the section and turns vertical scroll into sideways movement. On phones and tablets it's a native swipe carousel (CSS scroll-snap) with dots.
- **Selected work:** each card is `position: sticky`, so the next one slides over it. GSAP gently shrinks and dims the card underneath. On phones it's a normal list.
- **The player:** the hero's "Now playing" card cycles through the four chapters in `TRACKS` inside `js/main.js`. Its text comes from the `player.*`, `city.*` and `who.*.meta` keys in `js/i18n.js`.
- **Liquid glass:** any element with the `glass` class gets the frosted look, and on desktop a soft light follows the pointer.
- **Everything else** (counters, timeline fill, roadmap) is a light ScrollTrigger effect.
- **Fonts** (Clash Display, Satoshi, Instrument Serif) are saved in `assets/fonts/`, so the site works offline.
- With `prefers-reduced-motion` turned on, none of this runs and every section is shown statically.
