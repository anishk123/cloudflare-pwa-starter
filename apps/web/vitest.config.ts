import { defineConfig } from 'vitest/config';

// Tests run in the node environment on purpose: loading the Cloudflare Vite
// plugin (used by vite.config.ts for the dev server) makes Vitest start the
// plugin's workerd module runner, which crashes on startup with
// "ReferenceError: module is not defined" (see cloudflare/workers-sdk#14215).
// The plugin is not needed for unit tests of app logic.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['app/**/*.test.{ts,tsx}']
  }
});
