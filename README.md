# Kunal Mishra, portfolio

Live: https://drkunalmishra.github.io/

A single-page portfolio in plain HTML, CSS and JavaScript, with no build step.

- `index.html`: all content.
- `styles.css`: design. Light theme (indigo and saffron) is the default; the dark theme (cobalt and coral) is behind the sun/moon switch. Colours are CSS variables at the top.
- `main.js`: story tabs, work filters, animations, theme switch, hero network.
- `assets/`: favicon and link-preview image. Add `assets/portrait.jpg` for a photo in the hero, and `assets/resume.pdf` to show the Resume buttons.

Every push to `main` deploys through `.github/workflows/deploy.yml`.

The earlier React site is kept on the `legacy-react-site` branch (source) and `legacy-gh-pages` branch (built files).

The same folder also deploys on Vercel with no settings: import the repo, framework preset "Other", Deploy.
