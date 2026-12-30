# Portfolio

Personal site of Rafly Rigan Nagachi: <https://raflynagachi.id>

Built with React and Vite. Every page is prerendered to static HTML.

## Run it

Needs Node 22.12 or newer.

```sh
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Build the site into `build/` |
| `npm run preview` | Serve the finished build |
| `npm test` | Run the tests |
| `npm run lint` | Check the code |
| `npm run dev:db` | Start a local Supabase (needs Docker) |
| `npm run dev:api` | Run the Go functions against it (needs Go) |
| `npm run test:api` | Test the Go functions |

The thumbs up needs the last two running; without them it stays hidden. `npx supabase@3.8.0 stop` stops the database. To set up the live one, see [docs/supabase.md](docs/supabase.md), and [docs/email.md](docs/email.md) for the message form. Locally, `dev:api` prints emails instead of sending them.

## Edit the content

All text lives in `src/content/`: `profile.js`, `experience.js`, `skills.js`, `projects.js`, `certifications.js` and `ui.js` (headings and labels).

To write a blog post, copy `src/content/posts/example-post.md` and remove `draft: true` when it is ready. Drafts only show in the dev server.

To add a project, put its screenshot in `src/content/images/projects/` and add an entry to `projects.js`. Certificates work the same way. Images are resized and converted to WebP during the build.
