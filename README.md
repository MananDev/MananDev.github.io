# Muhammad Manan · Portfolio 2027

UI/UX and visual design portfolio. Static site, no build step.

Design: Behance-style portfolio structure (cover, hello, numbered contents, featured case studies, what I do, resume, recommendations) using an ElevenLabs-inspired UI system: off-white page, warm grey panels, light display type, black and white pill buttons, hairline frame. One typeface: Inter (variable, self-hosted).

- `index.html`: page structure
- `css/style.css`: all styling, responsive, reduced motion
- `js/data.js`: all content (profile, projects, experience, recommendations). Edit this to update the site
- `js/app.js`: rendering and interactions (project showcase tabs, contents index with filters and hover preview, case study pages, lightbox, Inspect mode)
- `assets/`: WebP images, Inter font (SIL OFL), resume PDF

Deep links: `#/work/<slug>` opens a case study, for example `#/work/va-claims`.
Press `I` to toggle Inspect mode (type specs and a 12-column grid).

Run locally: `python3 -m http.server` and open http://localhost:8000
