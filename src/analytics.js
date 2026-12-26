// Vercel Web Analytics. Pages never hydrate, so this runs as its own script instead of the <Analytics /> component.
import { inject } from "@vercel/analytics";

inject(
  { mode: import.meta.env.DEV ? "development" : "production" },
  // Set by Vercel during the build: the site's own path for the script and its requests.
  import.meta.env.VITE_VERCEL_OBSERVABILITY_CLIENT_CONFIG,
);
