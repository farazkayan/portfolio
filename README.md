# Faraz Kayan Haque — Portfolio

> Personal portfolio of Faraz Kayan Haque — student and builder based in Dhaka, Bangladesh, showcasing software projects, technical experiments, and independent ventures.  
> **Live Website:** [farazkh.dev](https://farazkh.dev)  
> **Source Repository:** [github.com/farazkayan/portfolio](https://github.com/farazkayan/portfolio)

---

## Overview

A personal portfolio built to reflect genuine experimentation, real-world learning, and hands-on software development. Rather than relying on generic developer templates or AI design clichés, the site focuses on restraint, editorial typography, colours taken from Faraz’s own photographs, and authentic case studies that document what was built, why it was built, and what broke along the way.

---

## Signature Features

- **Interactive Halftone Portrait:** A custom childhood photograph rendered as a 60+ FPS interactive halftone particle canvas. Drawn with batched HTML5 `Path2D` operations and driven by page scroll, it morphs between two photographs, parts around the pointer, and holds still for reduced motion.
- **Halftone Project Logos:** One field of dots re-forms into the SoundMesh, Avero and Nexus logos as the Featured Work section scrolls. The dot data is built by `scripts/build-logo-dots.mjs`.
- **Detailed Project Case Studies:** In-depth breakdowns of real software including **SoundMesh** (a local-first zero-cloud audio sync pipeline), **Avero** (a private spatial memory vault), and **Nexus** (a native Windows workflow manager).
- **Interactive Cat Canvas:** A playful, lightweight Rive animation (`cat-following-the-mouse.riv`) tracking pointer movement within the hobbies section.
- **Halftone Wordmark Footer:** An interactive typographic dot-matrix footer that reacts to pointer movement and clicks with spring physics and warmth gradient dispersal.

---

## Tech Stack

- **Framework:** [React 19](https://react.dev/)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Build Tool:** [Vite 8](https://vitejs.dev/)
- **Styling:** Plain CSS in `src/site/site.css`, with the [Tailwind CSS v4](https://tailwindcss.com/) reset
- **Typeface:** Familjen Grotesk (SIL Open Font License, included in `public/fonts`)
- **Animation & Canvas:**
  - [GSAP](https://gsap.com/) and ScrollTrigger (scroll scenes and marquees)
  - [@rive-app/react-canvas](https://rive.app/) (vector animation runtime)

---

## Project Structure

```text
├── index.html                   # HTML entry point with metadata & preconnect fonts
├── public/                      # Static assets, SVG logos, and Rive animations
│   ├── cat-following-the-mouse.riv
│   ├── soundmesh.png
│   ├── avero.png
│   ├── nexus.png
│   ├── mastermind.svg
│   └── yale.svg
├── scripts/
│   ├── build-logo-dots.mjs      # Turns the project logos into halftone dots
│   └── prerender.ts             # Writes /projects and /photography as HTML at build time
├── src/
│   ├── site/
│   │   ├── Home.tsx             # Home page, section by section
│   │   ├── site.css             # Colours, type and layout
│   │   ├── sections/            # One file per section
│   │   ├── pages/               # /projects and /photography
│   │   └── lib/                 # Dot field, scroll scenes, routing
│   ├── components/              # Rive cat, halftone footer, polaroid carousel
│   ├── data/                    # Projects, ventures, skills and photographs
│   ├── App.tsx                  # View switching
│   ├── index.css                # Fonts, reset and footer rules
│   └── main.tsx                 # Client mount entry point
├── package.json                 # Project dependencies and npm scripts
├── tsconfig.json                # TypeScript compiler configuration
└── vite.config.ts               # Vite configuration with Tailwind CSS plugin
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (version 18 or newer recommended)
- `npm` (packaged with Node.js)

### Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/farazkayan/portfolio.git
cd portfolio
npm install
```

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite development server at `http://localhost:3000` |
| `npm run build` | Compiles TypeScript and creates an optimized production bundle in `dist/`, with `/projects` and `/photography` as complete HTML |
| `npm run preview` | Locally serves the production build for testing |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |
| `npm run clean` | Removes build output directories (`dist/`, `server.js`) |

---

## Deployment

The project builds to a fully static web bundle (`npm run build`), ready for deployment on platforms such as Cloudflare Pages, Vercel, Netlify, or GitHub Pages.

---

## License

Personal project code and content &copy; 2026 Faraz Kayan Haque.
