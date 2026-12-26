#!/usr/bin/env node
// Start WatchNepal with one command:
//   1. starts the FastAPI backend (uvicorn) if it is not already running
//   2. starts the Next.js dev server
//
// Press Ctrl+C to stop both. Run from frontend/:
//   npm run dev
//   npm run dev -- -p 3118      (optional: different Next.js port)

import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(__dirname, "..");
const repoRoot = path.resolve(frontendDir, "..");

const backendUrl = (
  process.env.BACKEND_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

let parsedBackendUrl;
try {
  parsedBackendUrl = new URL(backendUrl);
} catch {
  console.error(`[dev] BACKEND_URL is not a valid URL: ${backendUrl}`);
  process.exit(1);
}

const backendHost = parsedBackendUrl.hostname || "127.0.0.1";
const backendPort =
  parsedBackendUrl.port ||
  (parsedBackendUrl.protocol === "https:" ? "443" : "80");

const children = [];
let shuttingDown = false;
let backendProcess = null;

function log(message) {
  console.log(`\x1b[36m[dev]\x1b[0m ${message}`);
}

async function isBackendHealthy() {
  try {
    const response = await fetch(`${backendUrl}/health`, {
      signal: AbortSignal.timeout(1200),
    });
    return response.ok;
  } catch {
    return false;
  }
}

function findBackendPython() {
  const candidates = [
    process.env.WATCHNEPAL_PYTHON,
    path.join(repoRoot, ".venv", "bin", "python"),
    path.join(repoRoot, ".venv", "Scripts", "python.exe"),
    "/tmp/opencode/wn-backend-venv/bin/python",
  ].filter(Boolean);

  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (found) return found;
  return process.platform === "win32" ? "python" : "python3";
}

function pipeWithPrefix(stream, prefix, target) {
  let buffer = "";
  stream.setEncoding("utf8");
  stream.on("data", (chunk) => {
    buffer += chunk;
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";
    for (const line of lines) target.write(`${prefix}${line}\n`);
  });
  stream.on("end", () => {
    if (buffer) target.write(`${prefix}${buffer}\n`);
  });
}

function stopChildren() {
  for (const child of children) {
    if (child.exitCode === null && !child.killed) {
      try {
        child.kill("SIGTERM");
      } catch {
        // Already gone.
      }
    }
  }
}

function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  stopChildren();
  // Give both servers a short moment to close their ports, then exit.
  setTimeout(() => process.exit(code), 400);
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

async function startBackend() {
  if (await isBackendHealthy()) {
    log(`Backend already running at ${backendUrl} — reusing it.`);
    return true;
  }

  const python = findBackendPython();
  log(
    `Starting backend: ${python} -m uvicorn backend.main:app --host ${backendHost} --port ${backendPort}`
  );

  const child = spawn(
    python,
    [
      "-m",
      "uvicorn",
      "backend.main:app",
      "--host",
      backendHost,
      "--port",
      backendPort,
    ],
    {
      cwd: repoRoot,
      stdio: ["ignore", "pipe", "pipe"],
      env: process.env,
    }
  );

  backendProcess = child;
  children.push(child);

  pipeWithPrefix(child.stdout, "  [backend] ", process.stdout);
  pipeWithPrefix(child.stderr, "  [backend] ", process.stderr);

  let spawnError = null;
  child.on("error", (error) => {
    spawnError = error;
  });
  child.on("exit", (code, signal) => {
    if (shuttingDown) return;
    if (child === backendProcess) backendProcess = null;
    if (signal) {
      log(`Backend stopped (${signal}).`);
    } else {
      log(`Backend exited (code ${code ?? "?"}).`);
    }
  });

  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    if (spawnError) break;
    if (child.exitCode !== null || child.signalCode !== null) break;
    if (await isBackendHealthy()) {
      log(`Backend ready at ${backendUrl}.`);
      return true;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  if (spawnError) {
    console.error(
      `[dev] Could not start the backend with "${python}": ${spawnError.message}`
    );
  } else {
    console.error(`[dev] The backend did not become ready at ${backendUrl}.`);
  }
  console.error(
    "[dev] Install backend dependencies into the repo virtualenv:"
  );
  console.error(
    "      .venv/bin/python -m pip install -r requirements.txt"
  );
  return false;
}

function startFrontend() {
  const nextBin = path.join(
    frontendDir,
    "node_modules",
    "next",
    "dist",
    "bin",
    "next"
  );
  const extraArgs = process.argv.slice(2);
  const hasPortFlag = extraArgs.some(
    (arg) =>
      arg === "-p" ||
      arg === "--port" ||
      arg.startsWith("--port=") ||
      /^-p\d+$/.test(arg)
  );

  const nextArgs = [nextBin, "dev", ...extraArgs];
  if (process.env.PORT && !hasPortFlag) {
    nextArgs.push("-p", process.env.PORT);
  }

  log("Starting Next.js dev server…");
  const child = spawn(process.execPath, nextArgs, {
    cwd: frontendDir,
    stdio: "inherit",
    env: process.env,
  });
  children.push(child);

  child.on("error", (error) => {
    console.error(`[dev] Could not start Next.js: ${error.message}`);
    shutdown(1);
  });
  child.on("exit", (code, signal) => {
    if (shuttingDown) return;
    if (signal) log(`Frontend stopped (${signal}).`);
    shutdown(code ?? 0);
  });
}

const backendStarted = await startBackend();
if (!backendStarted) {
  log(
    "Starting the frontend only — pages will show the backend-unreachable message."
  );
}
startFrontend();
