# Portfolio

Personal site of Rafly Rigan Nagachi. React 19 + Vite, plain JavaScript and CSS, prerendered to static HTML and hosted on Vercel.

## Commands

- `npm run dev`: dev server (no prerendering)
- `npm run build`: client build, SSR build, then prerender into `build/`
- `npm run preview`: serve `build/`; check hydration and performance here, not in dev
- `npm test`, `npm run lint`: run both, plus the build, before calling a change done

## Where things live

- `src/content/`: every fact about Rafly (profile, experience, skills, projects, certifications). Pages only lay it out. Array order is display order.
- `src/content/images.js`: `imageFor("projects/name")` finds a picture and returns its resized WebP variants. It throws if the file is missing.
- `src/routes.js`: the single route table. The router, navigation, `<head>` tags and prerenderer all read it.
- `src/pages/`: one file per route. `src/components/`: shared pieces. `src/styles/`: design tokens and CSS.
- `src/entry-server.jsx` + `scripts/prerender.mjs`: turn the route table into HTML files.
- `src/site.test.jsx`: tests through whole pages, not single components.

## Common changes

- **Add a project or certificate**: put the original PNG or JPG in `src/content/images/projects/` or `images/certifications/`, then add an entry to the matching content file. Don't resize or convert it by hand.
- **Add a page**: create it in `src/pages/` and add one entry to `src/routes.js`.
- **Update work history**: edit `src/content/experience.js`.

## Rules

- Don't write facts about Rafly in JSX, and don't invent any (metrics, clients, quotes).
- Rendering must work in Node: no `window`, `document`, current date or random values during render. Use effects.
- Show pictures from `src/content/` with `Picture`, which reserves their space and sets `srcset`.
- Keep the URLs `/`, `/about`, `/project` and `/certification`; they are already public.
- Don't publish a phone number or email address on the site unless Rafly asks.
- Think twice before adding a runtime dependency; the site ships only React, the router and self-hosted fonts.
