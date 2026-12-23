# D2 Fitness

Responsive website for **D2 Fitness** (Kazhakkoottam, Thiruvananthapuram), built with semantic HTML5, modular CSS3, and vanilla ES6+ JavaScript.

## Run Locally

```bash
npm run dev
```

*(On Windows PowerShell if script execution is disabled, run `npm.cmd run dev` or `node scripts/dev-server.js`.)*

Then open `http://localhost:5173`.

## Structure

- `index.html` — Page markup, inline SVG brand mark, and Free Trial / Sign In modals
- `styles/tokens.css` — Design tokens (colors, typography, spacing, radii, transitions)
- `styles/main.css` — Core layout, alternating dark bands, components, and animations
- `styles/responsive.css` — Desktop, tablet, and mobile breakpoints (including solid full-screen mobile menu)
- `js/data.js` — Structured content for programs, testimonials, trainers, and FAQs
- `js/main.js` — Carousels, FAQ accordion, modals, forms, scroll reveals, and mobile nav
- `assets/images/` — Local photography and map preview assets
- `scripts/dev-server.js` — Zero-dependency local static dev server
