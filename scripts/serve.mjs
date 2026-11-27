// Starts the website with the port and host from .env (Next.js cannot read PORT from .env by itself,
// because it starts its HTTP server before env files are loaded).
//
//   node scripts/serve.mjs dev      development server   (npm run dev)
//   node scripts/serve.mjs start    production server    (npm start, after npm run build)
//
//   PORT   the port this website listens on (empty: Next.js default)
//   HOST   the address it listens on: 0.0.0.0 = reachable from other devices on the network, localhost = this computer only (empty: Next.js default)
//
// Values already set in the environment (for example by Render) win over the ones in the files.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";

for (const file of [".env.local", ".env"]) {
  if (existsSync(file)) process.loadEnvFile(file);
}

const mode = process.argv[2];
if (mode !== "dev" && mode !== "start") {
  console.error("Usage: node scripts/serve.mjs dev|start");
  process.exit(1);
}

// Only what .env (or the environment) sets is passed on; otherwise Next.js uses its own defaults.
const args = [mode];
if (process.env.PORT) args.push("-p", process.env.PORT);
if (process.env.HOST) args.push("-H", process.env.HOST);
const next = createRequire(import.meta.url).resolve("next/dist/bin/next");

const child = spawn(process.execPath, [next, ...args], { stdio: "inherit" });
child.on("exit", (code, signal) => process.exit(signal ? 1 : (code ?? 0)));
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => child.kill(sig));
