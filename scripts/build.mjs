// Builds TREK for Dopame OS from upstream/ (TREK v5.2.2) and patches/.
//
//   node scripts/build.mjs [--work DIR] [--no-prepare] [--no-compile] [--only shared,server,client] [--clean]
//
//   1. prepare   a copy of upstream/ in build/work with patches/*.patch applied (git apply)
//                and its dependencies installed (bun install)
//   2. compile   shared, server (tsc) and client (vite) of that copy
//   3. assemble  trek/server.cjs       the server and everything it needs as ONE file (esbuild),
//                                      better-sqlite3 replaced by src/shims/better-sqlite3.js (bun:sqlite)
//                trek/server/assets    the data files the server reads at run time
//                trek/server/public    index.html, for the server's answer to deep links
//                web/                  the web pages (the client's build), a static folder of the package
//
// trek/ and web/ are committed, so `acdev check` and `acdev build` (CI) need neither upstream nor
// this script. Run it again after changing patches/ or src/page/.
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { genLists } from './gen-lists.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : undefined);
const WORK = option('work') || join(ROOT, 'build', 'work');
const UPSTREAM = join(ROOT, 'upstream');
const TAG = 'v5.2.2';
const REPO = 'https://github.com/liketrek/TREK';

const step = (text) => console.log(`\n[build] ${text}`);
const run = (cmd, argv, cwd, env = {}) => {
  const result = spawnSync(cmd, argv, { cwd, stdio: 'inherit', shell: process.platform === 'win32', env: { ...process.env, ...env } });
  if (result.status !== 0) throw new Error(`${cmd} ${argv.join(' ')} failed (${result.status})`);
};
const git = (argv, cwd) => execFileSync('git', argv, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
const du = (dir) => {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    total += entry.isDirectory() ? du(path) : entry.isFile() ? statSync(path).size : 0;
  }
  return total;
};
const mb = (bytes) => `${(bytes / 1048576).toFixed(1)} MB`;

// 1. A patched copy of upstream.
function prepare() {
  if (!existsSync(join(UPSTREAM, 'package.json'))) {
    step('upstream/ is empty: fetching the submodule');
    try {
      run('git', ['submodule', 'update', '--init', '--depth', '1', 'upstream'], ROOT);
    } catch {
      step(`submodule failed, downloading ${TAG}`);
      mkdirSync(UPSTREAM, { recursive: true });
      const tgz = join(ROOT, 'build', 'trek.tar.gz');
      mkdirSync(dirname(tgz), { recursive: true });
      run('curl', ['-fsSL', '-o', tgz, `${REPO}/archive/refs/tags/${TAG}.tar.gz`], ROOT);
      run('tar', ['-xzf', tgz, '-C', UPSTREAM, '--strip-components=1'], ROOT);
    }
  }
  step(`copying upstream/ to ${WORK}`);
  rmSync(WORK, { recursive: true, force: true });
  mkdirSync(WORK, { recursive: true });
  for (const name of readdirSync(UPSTREAM)) {
    // docs, charts, the wiki and the plugin kit are not part of the server or the pages
    if (['.git', 'node_modules', 'docs', 'charts', 'wiki', 'plugin-sdk'].includes(name)) continue;
    cpSync(join(UPSTREAM, name), join(WORK, name), { recursive: true, filter: (src) => !src.includes(`${sep}node_modules`) });
  }
  git(['init', '-q'], WORK);
  git(['config', 'core.autocrlf', 'false'], WORK);
  git(['add', '-A'], WORK);
  git(['-c', 'user.name=build', '-c', 'user.email=build@localhost', 'commit', '-qm', 'upstream'], WORK);
  for (const patch of readdirSync(join(ROOT, 'patches')).filter((f) => f.endsWith('.patch')).sort()) {
    step(`applying patches/${patch}`);
    git(['apply', '--whitespace=nowarn', join(ROOT, 'patches', patch)], WORK);
    git(['add', '-A'], WORK);
    git(['-c', 'user.name=build', '-c', 'user.email=build@localhost', 'commit', '-qm', patch], WORK);
  }
  step('installing dependencies');
  run('bun', ['install', '--no-summary'], WORK);
  // bun links the workspace binaries on a second run only
  run('bun', ['install', '--no-summary'], WORK);
}

// 2. shared -> server -> client.
function compile() {
  step('listing the migrations');
  console.log(`${genLists(join(WORK, 'server'))} migrations`);
  const only = (option('only') || 'shared,server,client').split(',');
  for (const workspace of ['shared', 'server', 'client'].filter((name) => only.includes(name))) {
    step(`building ${workspace}`);
    run('bun', ['--bun', 'run', 'build'], join(WORK, workspace), { APP_VERSION: '5.2.2' });
  }
}

// 3. The files the app ships.
async function assemble() {
  const { build } = createRequire(join(WORK, 'package.json'))('esbuild');
  const trek = join(ROOT, 'trek');
  const web = join(ROOT, 'web');
  rmSync(trek, { recursive: true, force: true });
  rmSync(web, { recursive: true, force: true });
  mkdirSync(join(trek, 'server', 'public'), { recursive: true });

  step('bundling the server');
  const serverDist = join(WORK, 'server', 'dist');
  const here = (path) => relative(serverDist, path).split(sep).join('/');
  // Optional packages of NestJS that TREK does not use (class-validator for pipes, socket.io, ...)
  const stubbed = ['class-validator', 'class-transformer', '@nestjs/microservices', '@nestjs/platform-socket.io', '@aws-sdk/client-s3', 'pdf-parse'];
  // pdf-parse (pdf.js) reads the text of a PDF for the booking import by an AI model; it needs DOMMatrix and a native
  // canvas at load time, which the backend does not have, so loading it would end the server before it starts.
  const stubSource = (name) => (name === 'pdf-parse' ? 'class PDFParse { constructor() { throw new Error("PDF reading is not available in this build") } }; module.exports = { PDFParse };' : 'module.exports = {};');
  const plugin = {
    name: 'dopame',
    setup(b) {
      b.onResolve({ filter: /^better-sqlite3$/ }, () => ({ path: join(ROOT, 'src', 'shims', 'better-sqlite3.js') }));
      b.onResolve({ filter: /.*/ }, (a) => (stubbed.some((s) => a.path === s || a.path.startsWith(`${s}/`)) ? { path: a.path, namespace: 'stub' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, (a) => ({ contents: stubSource(a.path), loader: 'js' }));
      // The server finds its assets and pages from __dirname of its compiled files. In the bundle every
      // module keeps the __dirname it had in server/dist, below the folder src/server.js names (trek/).
      b.onLoad({ filter: /server[\\/]dist[\\/].*\.js$/ }, (a) => {
        const dir = dirname(here(a.path));
        const prefix = `var __dirname=require('node:path').join(globalThis.__TREK_ROOT__,'server','dist',${JSON.stringify(dir)});`;
        return { contents: prefix + readFileSync(a.path, 'utf8'), loader: 'js' };
      });
    },
  };
  await build({
    entryPoints: [join(serverDist, 'index.js')],
    outfile: join(trek, 'server.cjs'),
    bundle: true,
    platform: 'node',
    format: 'cjs',
    target: 'node22',
    external: ['bun', 'bun:*'],
    plugins: [plugin],
    minify: true,
    keepNames: true,
    legalComments: 'none',
    logLevel: 'warning',
  });

  step('copying the assets and the web pages');
  cpSync(join(WORK, 'server', 'package.json'), join(trek, 'server', 'package.json'));
  cpSync(join(WORK, 'server', 'assets'), join(trek, 'server', 'assets'), {
    recursive: true,
    // The region borders (admin1) are 28 MB of country subdivisions for the Atlas map; the world map
    // (admin0) stays. The server answers a missing file with an empty region list.
    filter: (src) => !/atlas[\\/]admin1/.test(src) && !src.endsWith('postgres'),
  });
  cpSync(join(WORK, 'LICENSE'), join(trek, 'LICENSE'));
  const dist = join(WORK, 'client', 'dist');
  const drop = /(^|[\\/])(help-media|sw\.js|sw-push\.js|workbox-[^\\/]*|registerSW\.js|stats\.html)$|\.(br|gz|woff|mp4|map)$/;
  cpSync(dist, web, { recursive: true, filter: (src) => !drop.test(src) });

  // The scripts of src/page/ run next to TREK's own entry: the actions of the system agent and the tool box.
  for (const file of readdirSync(join(ROOT, 'src', 'page'))) cpSync(join(ROOT, 'src', 'page', file), join(web, file));
  let html = readFileSync(join(web, 'index.html'), 'utf8');
  const scripts = ['dopame-boot.js', 'dopame-core.js', 'dopame-actions.js', 'dopame-tools.js'].map((f) => `<script src="/${f}"></script>`).join('\n    ');
  // The entry module waits for the backend (src/page/dopame-boot.js starts it); the page itself is a static file.
  const entryScript = /<script type="module"([^>]*) src="(\/assets\/index-[^"]+\.js)"([^>]*)><\/script>/;
  if (!entryScript.test(html)) throw new Error('index.html: the entry module of TREK was not found');
  html = html.replace(entryScript, '<script type="dopame-deferred-module"$1 src="$2"$3></script>');
  html = html.replace(/<script[^>]*registerSW[^>]*><\/script>\s*/g, '').replace('<head>', `<head>\n    ${scripts}`);
  writeFileSync(join(web, 'index.html'), html);
  writeFileSync(join(trek, 'server', 'public', 'index.html'), html);

  writeFileSync(
    join(trek, 'BUILD-INFO.json'),
    JSON.stringify({ upstream: REPO, tag: TAG, commit: git(['rev-parse', 'HEAD'], UPSTREAM).slice(0, 12), patches: readdirSync(join(ROOT, 'patches')).filter((f) => f.endsWith('.patch')).sort() }, null, 2) + '\n',
  );
  console.log(`\ntrek/ ${mb(du(trek))}, web/ ${mb(du(web))}`);
}

if (flag('clean')) rmSync(join(ROOT, 'build'), { recursive: true, force: true });
if (!flag('no-prepare')) prepare();
if (!flag('no-compile')) compile();
await assemble();
