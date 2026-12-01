# Launchpad — Responsive Internship Board

A framework-free, accessible internship listing interface built with semantic HTML, CSS Grid/Flexbox, and vanilla JavaScript. The project uses the fictional internship seed records supplied with the task and preserves their IDs.

## Features

- Responsive layout tested at mobile (360px), tablet (768px), and desktop widths.
- Search across role, domain, mode, location, company, summary, and skills.
- Domain and work-mode filters, reset, result count, and empty state.
- Loading, error, and retry states for the local JSON data request.
- Internship detail dialog and a validated demo application form.
- Semantic landmarks, skip link, explicit form labels, live result announcements, visible focus styles, keyboard-operable controls, and reduced-motion support.
- `Ctrl/Cmd + K` focuses the search field.

## Run locally

Because the board fetches `internships.json`, run it from a local web server rather than opening `index.html` directly.

```bash
# Python 3
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Project structure

```text
.
├── index.html
├── styles.css
├── app.js
├── internships.json
├── README.md
└── screenshots/
    ├── desktop.png
    ├── tablet.png
    └── mobile.png
```

## Data

`internships.json` contains the five fictional starter records. The UI adds presentation-only fields (company name, short summary, monogram and accent) while retaining each supplied `id`, title, domain, mode, location, skills, and openings.

## Accessibility notes

- The page uses `header`, `nav`, `main`, `section`, `article`, and `footer` landmarks/elements.
- Search and select controls have programmatic labels (visually hidden where appropriate).
- Results announce changes through an `aria-live` region.
- Dialogs use native `<dialog>` elements and can be opened/closed with the keyboard.
- Form errors are associated with their fields using `aria-invalid`; focus moves to the first invalid field.
- The layout supports 320px+ widths and respects `prefers-reduced-motion`.

## Validation checklist

- [x] Reusable data-driven internship cards.
- [x] Search, domain filter, and work-mode filter.
- [x] Empty, loading, error, and retry states.
- [x] Keyboard navigation, labels, focus styles, and responsive layouts.
- [x] README with screenshots and setup instructions.
- [ ] Verify with a screen reader and automated accessibility checker before production use.

## Demo application notice

The application form is a frontend-only interaction. It validates the name, email, and optional HTTPS portfolio URL, then displays a local success message. No personal data is transmitted or stored. Server-side validation, persistence, and duplicate-application prevention are intentionally deferred to the later API milestone.

## Layout previews

The included PNGs are visual layout previews for the README. Capture fresh browser screenshots after opening the site locally if your reviewer expects literal browser captures.

### Desktop
![Desktop layout](screenshots/desktop.png)

### Tablet
![Tablet layout](screenshots/tablet.png)

### Mobile
![Mobile layout](screenshots/mobile.png)

## Deployment

This is a static site. Publish the repository with GitHub Pages, or import it into Netlify or Vercel. Set the publish/root directory to the repository root; no build command is required.
