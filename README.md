# SPACETIME Energy Futures

A static, animated website for **SPACETIME Energy Futures** — a future-focused energy technology company working across four verticals: Electric Mobility (initial commercial focus), Clean Energy, Energy Storage and Power Technologies.

## Structure

```
index.html            # single-page site
css/style.css         # styling, animations, responsive layout
js/main.js            # starfield, reveals, EV solution tabs, simulated concept chart, form
assets/img/*.svg      # original vector illustrations (logo, energy ecosystem, EV charging, renewables)
.github/workflows/    # GitHub Pages deployment
```

No build step or dependencies — just open `index.html`, or run a local server:

```bash
python3 -m http.server 8080   # then visit http://localhost:8080
```

## Deploy to GitHu   b Pages

1. Create a GitHub repository and push this folder to the `main` branch:
   ```bash
   git remote add origin https://github.com/<user>/spacetime.git
   git push -u origin main
   ```
2. In the repo go to **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The included workflow publishes the site to `https://<user>.github.io/spacetime/`.

(Alternatively choose **Deploy from a branch → main / root** — no workflow needed.)

## Customise

- Contact email / phone: search for `hello@spacetime.energy` and `+91 00000 00000` in `index.html` and `js/main.js`.
- Electric mobility solution details: the `products` object in `js/main.js`.
- Brand colours: CSS variables at the top of `css/style.css`.
