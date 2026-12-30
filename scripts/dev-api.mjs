// Runs the Go functions against the local Supabase, with the keys that one prints. Start it first: npm run dev:db
import { execFileSync, spawn } from "node:child_process";

const status = JSON.parse(
  execFileSync("npx", ["--yes", "supabase@3.8.0", "status", "-o", "json"], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }),
);
spawn("go", ["run", "./server/dev"], {
  stdio: "inherit",
  env: {
    ...process.env,
    SUPABASE_URL: status.API_URL,
    SUPABASE_SECRET_KEY: status.SECRET_KEY ?? status.SERVICE_ROLE_KEY,
    CRON_SECRET: "local",
  },
}).on("exit", (code) => process.exit(code ?? 0));
