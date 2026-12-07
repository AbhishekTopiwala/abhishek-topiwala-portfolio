# Abhishek Topiwala — Single-Page Portfolio

An immersive, interactive, single-page personal portfolio for **Abhishek Topiwala**, a Software QA Engineer focused on software quality, API validation, test automation, and AI-assisted testing.

## Structure

Everything lives on one continuous, scroll-driven page (`index.html`):

1. **Hero / Introduction** — Kinetic word-by-word entrance, interactive QA verification terminal, parallax technical illustration, CTAs, and social links.
2. **About Me + Education** — Editorial portrait reveal, QA background, and academic foundation (MCA at CHARUSAT, BCA at S.S. Agrawal College).
3. **Professional Experience** — Scroll-drawn vertical timeline highlighting roles at IntelliMedia Networks and Capermint Technologies.
4. **Selected Projects** — Filterable horizontal snap-scrolling showcase (`LiveU Nexus`, `LiveU Matrix`, `Corona FieldIQ`, `QA Learning Hub`, `Automation Testing Playground`) with 3D card tilt and an inline case-study drawer.
5. **Technical Skills** — Interactive ecosystem organized across Manual Testing, API Testing, Automation Testing, Development Tools, and AI & Modern QA.
6. **My Testing Philosophy** — Scroll-driven 4-step process (`Understand` → `Explore` → `Validate` → `Improve`) with pinned desktop storytelling.
7. **Certifications + Learning** — Completed courses separated from ongoing study.
8. **QA Lab / Experiments** — Dark contrast technical playground featuring inspectable experiments across Playwright, API contracts, AI testing, golden datasets, test generation, and automation architecture.
9. **Contact** — LinkedIn, GitHub, email placeholder (to be replaced before publishing), and interactive message form preview.
10. **Footer** — Minimal identity mark, social links, and back-to-top control.

## Run locally

No build step is required. Serve the folder locally with Python:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Before publishing

1. Add a real resume PDF at `assets/Abhishek-Topiwala-Resume.pdf`.
2. Replace the placeholder email in `index.html` (`abhishek.topiwala@example.com`) with your real public contact address.
3. Connect the `#contact-form` in `index.html` / `assets/script.js` to a live form endpoint (such as Formspree or Web3Forms).
