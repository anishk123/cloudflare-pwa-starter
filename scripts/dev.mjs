#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { watch } from 'node:fs';
import { connect } from 'node:net';
import { relative, resolve } from 'node:path';

if (process.argv.includes('--help')) {
  console.log(
    `Usage: pnpm dev [--watch]\n\nApplies local D1 migrations, then starts API, jobs, and web Workers locally.\nNo Cloudflare login or API token is required. Press Ctrl+C once to stop all processes.\n\nOptions:\n  --watch   Re-run the pnpm verify gate (the CI chain) whenever a file changes,\n            so the starter's checks are exercised continuously during development.`
  );
  process.exit(0);
}

// Each worker runs in its own process group (POSIX) so its whole tree — pnpm,
// wrangler, and workerd — can be torn down together. That way a crashed or
// killed worker never leaves an orphaned workerd behind holding its ports.
const run = (command, args, label) => {
  const child = spawn(command, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    detached: process.platform !== 'win32',
    env: { ...process.env, FORCE_COLOR: '1' }
  });
  child.on('exit', (code) => {
    if (code && code !== 0) console.error(`[${label}] exited with code ${code}`);
  });
  return child;
};

// Signals the whole process group of a worker, falling back to the direct
// child on Windows (which has no POSIX-style process groups).
const killTree = (child, signal = 'SIGTERM') => {
  if (process.platform !== 'win32') {
    try {
      process.kill(-child.pid, signal);
      return;
    } catch {
      // group already empty — fall through to the direct kill
    }
  }
  child.kill(signal);
};

// Waits until a TCP connection to the given port succeeds. Used to start the
// Workers sequentially: api and jobs both open the same local D1 SQLite file,
// and opening it concurrently races (SQLITE_BUSY_RECOVERY crashes one of them).
const waitForPort = (port, timeoutMs = 60000) =>
  new Promise((resolve, reject) => {
    const started = Date.now();
    const attempt = () => {
      const socket = connect(port, 'localhost');
      socket.once('connect', () => {
        socket.destroy();
        resolve();
      });
      socket.once('error', () => {
        socket.destroy();
        if (Date.now() - started > timeoutMs) reject(new Error(`Timed out waiting for worker on port ${port}`));
        else setTimeout(attempt, 500);
      });
    };
    attempt();
  });

// Waits until nothing is listening on the port anymore, so a restart can bind
// without an EADDRINUSE failure (a lingering process may take a moment to
// release the port). Times out and proceeds as a last resort.
const waitForPortFree = (port, timeoutMs = 15000) =>
  new Promise((resolve) => {
    const started = Date.now();
    const attempt = () => {
      const socket = connect(port, 'localhost');
      socket.once('connect', () => {
        socket.destroy();
        if (Date.now() - started > timeoutMs) resolve();
        else setTimeout(attempt, 500);
      });
      socket.once('error', () => {
        socket.destroy();
        resolve();
      });
    };
    attempt();
  });

const children = [];
let stopping = false;
let restartChain = Promise.resolve();

const stop = () => {
  stopping = true;
  for (const child of children) killTree(child);
  setTimeout(() => {
    for (const child of children) killTree(child, 'SIGKILL');
    process.exit(0);
  }, 1000);
};

// Starts a worker and keeps it alive. If its workerd dies — e.g. the
// SQLITE_BUSY_RECOVERY failure when a hot reload races the api worker's open
// D1 handle — it is restarted automatically. Restarts are serialized through
// restartChain so two crashed workers never boot concurrently and re-race on
// the D1 file, with backoff that resets after a healthy uptime. Before
// respawning, any lingering descendants of the dead worker are swept up and
// the worker and inspector ports are waited on, so the restart binds cleanly.
const startWorker = (label, port, inspectorPort) => {
  const name = label.replace('@starter/', '');
  let delay = 1000;
  let upSince = 0;

  const spawnOne = () => {
    const child = run('pnpm', ['--filter', label, 'dev'], name);
    children.push(child);
    child.once('exit', (code) => {
      if (stopping) return;
      if (Date.now() - upSince > 15000) delay = 1000; // was healthy, reset backoff
      console.error(`[${name}] worker exited (code ${code ?? 'null'}) — restarting in ${Math.round(delay / 1000)}s`);
      restartChain = restartChain
        .then(() => {
          if (stopping) return;
          return new Promise((resolve) => setTimeout(resolve, delay));
        })
        .then(() => {
          if (stopping) return;
          killTree(child, 'SIGKILL');
        })
        .then(() => {
          if (stopping) return;
          return waitForPortFree(port);
        })
        .then(() => {
          if (stopping || !inspectorPort) return;
          return waitForPortFree(inspectorPort);
        })
        .then(() => {
          if (stopping) return;
          spawnOne();
        })
        .catch((error) => console.error(`[${name}] restart failed: ${error.message}`));
      delay = Math.min(delay * 2, 10000);
    });
    upSince = Date.now();
  };

  spawnOne();
  return waitForPort(port);
};

// --- verify gate watcher (--watch) ---
// With --watch, the repo is watched for changes and the full verify gate (the
// same chain CI runs) is re-run on every change, so the starter's checks are
// exercised continuously during development. Runs are serialized: a change made
// while the gate is running queues one more run afterwards, and an initial run
// establishes a baseline. Generated output (coverage, build dirs, caches) is
// ignored so a passing run never retriggers itself.
const watchMode = process.argv.includes('--watch');

let verifyTimer = null;
let verifyRunning = false;
let verifyQueued = false;

const runVerify = (reason) => {
  verifyRunning = true;
  console.log(`[verify] ${reason} — running pnpm verify`);
  const child = run('pnpm', ['verify'], 'verify');
  children.push(child);
  child.once('exit', (code) => {
    verifyRunning = false;
    if (code === 0) console.log('[verify] gate passed');
    else console.error(`[verify] gate FAILED (exit ${code ?? 'null'}) — see output above`);
    if (verifyQueued) {
      verifyQueued = false;
      runVerify('queued run');
    }
  });
};

const scheduleVerify = () => {
  if (verifyRunning) {
    verifyQueued = true;
    return;
  }
  runVerify('change detected');
};

const startVerifyWatch = () => {
  // Ignore everything a gate run itself writes, plus tooling and caches.
  const ignored =
    /(^|\/)(node_modules|\.tools|\.turbo|\.wrangler|coverage|dist|build|\.react-router|\.pnpm-store|\.git|\.DS_Store)(\/|$)/;
  const watcher = watch(process.cwd(), { recursive: true }, (_event, filename) => {
    if (!filename) return;
    const rel = relative(process.cwd(), resolve(process.cwd(), String(filename))).replaceAll('\\', '/');
    if (ignored.test(rel)) return;
    clearTimeout(verifyTimer);
    verifyTimer = setTimeout(scheduleVerify, 800);
  });
  watcher.on('error', (error) => console.error(`[watch] ${error.message}`));
  console.log('[watch] watching for changes — pnpm verify re-runs on every change (Ctrl+C to stop)');
  runVerify('initial baseline');
};

const migrate = spawn('pnpm', ['--filter', '@starter/api', 'db:migrate:local'], {
  stdio: 'inherit',
  shell: process.platform === 'win32'
});
migrate.on('exit', (code) => {
  if (code !== 0) process.exit(code ?? 1);
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
  (async () => {
    await startWorker('@starter/api', 8788, 9230);
    await startWorker('@starter/jobs', 8789, 9231);
    await startWorker('@starter/web', 5173);
    if (watchMode) startVerifyWatch();
  })().catch((error) => {
    console.error(error.message);
    stop();
  });
});
