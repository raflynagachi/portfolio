# Portfolio

Personal site of Rafly Rigan Nagachi. React 19 + Vite, plain JavaScript and CSS, hosted on Vercel. React only runs at build time: visitors get static HTML and CSS. Go functions on Vercel answer `/api` and keep their data in Supabase. The words the project uses are in `GLOSSARY.md`.

## Commands

- `npm run dev`: dev server; renders pages the same way the build does
- `npm run build`: client build, SSR build, then prerender into `build/`
- `npm run preview`: serve `build/`; check performance here, not in dev
- `npm run dev:db`, then `npm run dev:api`: a local Supabase (needs Docker) and the Go functions, for the dev server and the preview. Without them the pages hide the thumbs up
- `npm test`, `npm run test:api`, `npm run lint`: run all three, plus the build, before calling a change done

## Where things live

- `src/content/`: every fact about Rafly (profile, experience, skills, projects, certifications). Pages only lay it out. Array order is display order.
- `src/content/ui.js`: headings and labels.
- `src/content/posts/*.md`: blog posts. `draft: true` shows a post in the dev server only; the Blog link appears in the build with the first finished post.
- `src/dragon.js`: the game on the home page. It is shipped to browsers as written, so it must not import anything.
- `src/thumbs-up.js`: the thumbs up on projects and posts; shipped as written, like the game.
- `src/say-hi.js`: checks and sends the message form on `/say-hi`; shipped as written too.
- `api/`: one small file per Vercel Function; the code and its tests are in `server/`. Don't add `main.go`, `cmd/api` or `cmd/server`: Vercel would take the repo for a Go app.
- `supabase/migrations/`: the database. Only the Go functions may reach it; never add a policy or grant for `anon`. Add a new file for each change, don't edit an old one.
- `docs/supabase.md`, `docs/email.md`: how the live database and the message form's emails are set up.
- `src/analytics.js`: loads Vercel Web Analytics; bundled by Vite from `index.html`. In dev it only logs to the console.
- `src/content/images.js`: `imageFor("projects/name")` finds a picture and returns its resized WebP variants. It throws if the file is missing.
- `src/routes.js`: the single page table. The navigation, `<head>` tags, sitemap and prerenderer all read it.
- `src/pages/`: one file per route. `src/components/`: shared pieces. `src/styles/`: design tokens and CSS.
- `src/entry-server.jsx` + `scripts/prerender.mjs`: turn the page table into HTML files, `sitemap.xml`, `feed.xml` (RSS, whole posts; build only, not in dev) and `llms.txt`, and add the schema.org data.
- `scripts/post-image.mjs`: draws the picture each blog post shows when it is shared, from its title; build only, not in dev.
- `src/site.test.jsx`: tests through whole pages, not single components.

## Common changes

- **Add a project or certificate**: put the original PNG or JPG in `src/content/images/projects/` or `images/certifications/`, then add an entry to the matching content file. A project needs an `id` that never changes: its thumbs up hang on it, as a post's do on its file name. A project with no public repo gets a `status` instead of `repo`; `link` is any other place to see it and `post` is a blog post about it. Don't resize or convert it by hand.
- **Add a blog post**: copy `posts/example-post.md`; `title`, `description` and `date` are required, `tags` (comma separated) and `tldr` are optional, and the reading time is counted for you. Pictures go in `public/blog/`, inside a `<figure>` with a `<figcaption>`; diagrams keep their Mermaid and Excalidraw sources in `posts/diagrams/`.
- **Add a page**: create it in `src/pages/` and add one entry to `src/routes.js`.
- **Update work history**: edit `src/content/experience.js`.

## Rules

- Keep copy short and plain, like a note. This is not a CV: no job bullets or metrics, and dates only in the work history.
- On the pages he is "Naga"; the navigation bar and page titles say "Rafly Nagachi". Lead with backend and Go.
- The site is in English only. Keep Naga modest: no showing off.
- Colours live in `tokens.css` as `light-dark(light, dark)`; check both themes.
- The look is minimal and flat: one column, one typeface, flat pastel blocks. No shadows, gradients or illustration.
- Don't write facts about Rafly in JSX, and don't invent any (metrics, clients, quotes).
- Rendering must work in Node: no `window`, `document`, current date or random values. There is no hydration, so effects and event handlers never run; the scripts for the theme button and the share menu are in `index.html`, and the game, the thumbs up and the message form have their own files.
- Show pictures from `src/content/` with `Picture`, which reserves their space and sets `srcset`.
- Keep the URLs `/`, `/about`, `/project` and `/say-hi`; they are already public. `/certification` is too: `vercel.json` redirects it to the certificates on the about page. The site's address is `raflynagachi.id`; `vercel.json` sends the old `raflynagachi.vercel.app` there, except the Google verification file.
- Don't publish a phone number or email address on the site unless Rafly asks.
- Think twice before adding a runtime dependency; React and `@vercel/analytics` are the only ones, and the site ships no framework code.
