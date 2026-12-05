// The backend of the app: starts the TREK server (trek/server.cjs, built by scripts/build.mjs).
//
// TREK listens on PORT; the runtime turns that into a socket in the app's socket folder, so the
// window reaches it at http://acde.local. What TREK writes (database, keys, uploads, logs) goes to
// ACDE_APP_DATA through TREK_DATA_ROOT (patch 0001), the install folder is read-only.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dir, '..', 'trek');
const data = process.env.ACDE_APP_DATA || join(process.cwd(), '.trek-data');
mkdirSync(data, { recursive: true });

Object.assign(process.env, {
  NODE_ENV: 'production',
  PORT: process.env.PORT || '3000',
  TREK_DATA_ROOT: data,
  // The window is http://acde.local without TLS.
  APP_URL: 'http://acde.local',
  ALLOWED_ORIGINS: 'http://acde.local',
  COOKIE_SECURE: 'false',
  FORCE_HTTPS: 'false',
  // patch 0001: no random admin, keep the session cookie across reloads.
  TREK_NO_BOOTSTRAP_ADMIN: '1',
  TREK_PERSIST_COOKIES: '1',
  LOG_LEVEL: 'info',
});
// Where the bundle finds its assets and pages (scripts/build.mjs rewrites __dirname to it).
globalThis.__TREK_ROOT__ = root;

createRequire(import.meta.url)(join(root, 'server.cjs'));