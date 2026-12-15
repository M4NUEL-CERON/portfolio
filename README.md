# Manuel Cerón · Portfolio

My work drawn as a night transit network: each project is a numbered line, and the stops are the route a request takes through it. Bilingual (English at `/`, Spanish at `/es`) and prerendered as static pages.

**[manuelceron.vercel.app](https://manuelceron.vercel.app)**

![Hero: "Manuel Cerón, Full Stack Developer" in tall condensed type over a rainy night skyline with lit windows; below it, the tech stack laid out as stops on a yellow transit line](docs/screenshots/hero.jpg)

| Projects as transit lines | On a phone |
|---|---|
| ![The "Lines in service" section: line 1 is CuteURL, with its summary, links to the live demo and both repos, and a screenshot of the app](docs/screenshots/lines.jpg) | <img src="docs/screenshots/mobile.jpg" width="260" alt="The hero on a phone: name, role, a LinkedIn button and the stack as a two-column list of stops under the skyline" /> |

## Project structure

```
portfolio/
├── app/                    routes only (Next.js App Router)
│   ├── shell.tsx           fonts, shared metadata, <html lang> (used by both root layouts)
│   ├── (en)/               English root layout + page  →  <HomePage lang="en" />
│   ├── (es)/es/            Spanish root layout + page  →  <HomePage lang="es" />
│   ├── global-not-found.tsx  the 404, styled like the site
│   ├── sitemap.ts, robots.ts
│   └── globals.css         the Night Transit design system (tokens, motion, layout)
├── components/
│   ├── HomePage.tsx        composes the sections for one language
│   ├── sections/           Hero, ProjectLines, MoreProjects, Skills, Timetable, Contact
│   ├── ui/                 small reusable pieces: Stops (a transit line), Lit heading, ContactLinks, Arrow
│   └── scenery/            the seeded SVG skyline, rain and street reflection; RideOnScroll triggers motion in view
├── content/
│   ├── copy.ts             every string on the page, English and Spanish (Spanish is typed from English)
│   └── site.ts             links, email, CV files, the hero stack and every skill with its icon, shared by both languages
├── public/                 portrait, project screenshots, CV PDFs, technology icons (icons/LICENSES.md)
├── DESIGN.md               the design system: palette, type, motion, components
└── PRODUCT.md              who the site is for, what it must and must not say
```

### Principles it follows

- **Content apart from layout.** Copy lives in `content/`, so a new project or a translation is a data change, not a component change.
- **Routes stay thin.** Pages under `app/` only pick a language and metadata; everything they render comes from `components/`.
- **Server components by default.** Only the scroll observer runs in the browser; the rest ships as prerendered HTML.
- **Deterministic art.** The skyline is generated from a fixed seed, so server and client draw the same city and nothing shifts on load.
- **Motion with manners.** Animations pause offscreen and respect `prefers-reduced-motion`.

## Stack

Next.js 16 (App Router), React 19, TypeScript, CSS with design tokens, `next/font` and `next/image`. Deployed on Vercel.

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```
