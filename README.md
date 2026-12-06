# SPACETIME Energy Futures — Corporate Website

Static multi-page corporate website for **SpaceTime Futures Energy Private Limited** (`spacetime.co.in`), focused on AC EV charging, DC fast charging, and end-to-end EV charging infrastructure solutions in India.

## Structure

- `index.html` — Homepage
- `ev-charging.html` — EV Charging Solutions hub & AC vs. DC comparison
- `ac-charging.html` — AC Charging Solutions
- `dc-charging.html` — DC Fast Charging Solutions
- `turnkey-solutions.html` — End-to-End Charging Solutions & interactive 8-stage lifecycle
- `industries.html` — Industries and Applications
- `about.html` — About Us & strategic roadmap
- `approach.html` — Our Engineering Approach & interactive 5-stage cycle
- `future-energy.html` — Beyond EV Charging (Clean Energy, Storage, Power Tech)
- `contact.html` — Contact details, embedded map, and WhatsApp enquiry composer
- `404.html` — Custom 404 page
- `CNAME`, `robots.txt`, `sitemap.xml` — Custom domain and SEO configuration
- `assets/css/styles.css` — Light-theme design system (`#F6F8F5`, `#17483B`, `#2B8064`, `#47B881`, `#4DAEBC`)
- `assets/js/main.js` — Navigation, dropdowns, mobile drawer, scroll reveals, interactive diagrams, static form handler
- `assets/svg/` — Brand logo, favicon, and animated technical SVG illustrations
- `assets/images/` — Editorial EV charging environment photography

## GitHub Pages Deployment

1. Push all files from the repository root to your GitHub repository's default branch (e.g., `main`).
2. In GitHub repository **Settings → Pages**:
   - **Source:** Deploy from a branch
   - **Branch:** `main` / `/ (root)`
3. Confirm **Custom domain** is set to `spacetime.co.in` (matches `CNAME`) and enable **Enforce HTTPS**.
4. No build step, Node.js runtime, or backend server is required; every `.html` page uses relative `./` asset and navigation paths so pages load independently on direct access or refresh.

## Before Publishing Checklist

- Verify Bhopal office address, phone (`+91 94254 05494`), and contact email (`spacetime.aitech@gmail.com`) remain current.
- If migrating from WhatsApp (`wa.me`) to a backend form service (e.g., Formspree or Web3Forms), update the `#enquiryForm` handler in `assets/js/main.js` and `contact.html`.
- Confirm any future equipment datasheets on `ac-charging.html` / `dc-charging.html` only list verified hardware specifications.
