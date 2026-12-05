// A better-sqlite3 look-alike on bun:sqlite. (shortcut: no user-defined SQL functions, see below.)
//
// TREK's database layer (MikroORM + Kysely, and a few raw statements) talks to better-sqlite3, a
// native V8 addon. Dopame OS runs app backends on Bun, which cannot load such addons but ships
// bun:sqlite. scripts/build.mjs maps the import 'better-sqlite3' to this file when it bundles the
// server, so none of TREK's code changes.
//
// It covers what TREK, Kysely's SqliteDialect and MikroORM's SqliteConnection call: prepare / exec /
// pragma / transaction / close / serialize / backup, and on a statement run / get / all / iterate /
// pluck / raw / bind / columns. Not covered: user-defined SQL functions and aggregates (bun:sqlite
// has none; TREK only uses them from MikroORM's routine bridge, which it never calls).
import { Database as BunDatabase } from 'bun:sqlite';
import { existsSync } from 'node:fs';

export class SqliteError extends Error {
  constructor(message, code = 'SQLITE_ERROR') {
    super(message);
    this.name = 'SqliteError';
    this.code = code;
  }
}

// bun hands out Uint8Array for BLOBs; better-sqlite3 (and the code written against it) gets Buffer.
const asBuffer = (v) => (v instanceof Uint8Array && !Buffer.isBuffer(v) ? Buffer.from(v.buffer, v.byteOffset, v.byteLength) : v);

function fixRow(row) {
  if (row == null || typeof row !== 'object') return asBuffer(row);
  if (Array.isArray(row)) {
    for (let i = 0; i < row.length; i++) row[i] = asBuffer(row[i]);
    return row;
  }
  for (const key in row) if (row[key] instanceof Uint8Array) row[key] = asBuffer(row[key]);
  return row;
}

// Values bun:sqlite refuses or reads differently.
const bindable = (v) => (v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v instanceof Date ? v.toISOString() : v);

// better-sqlite3 takes run(a, b), run([a, b]), run({ name }) and run([a], { name }); bun:sqlite wants
// the positional values spread, or one object of named ones.
function normalizeArgs(args) {
  const positional = [];
  let named = null;
  for (const arg of args) {
    if (Array.isArray(arg)) positional.push(...arg);
    else if (arg !== null && typeof arg === 'object' && !(arg instanceof Uint8Array) && !(arg instanceof Date)) named = { ...(named || {}), ...arg };
    else positional.push(arg);
  }
  if (!named) return positional.map(bindable);
  for (const key in named) named[key] = bindable(named[key]);
  positional.forEach((v, i) => (named[String(i + 1)] = bindable(v)));
  return [named];
}

function wrap(error) {
  if (error && error.name === 'SQLiteError') {
    const wrapped = new SqliteError(error.message, error.code || 'SQLITE_ERROR');
    wrapped.errno = error.errno;
    wrapped.stack = error.stack;
    return wrapped;
  }
  return error;
}

const WRITES = /^\s*(insert|update|delete|replace|create|drop|alter|pragma\s+\w+\s*=|vacuum|reindex|attach|detach|begin|commit|rollback|savepoint|release)/i;

class Statement {
  #stmt;
  #bound = null;
  #mode = 'object'; // 'object' | 'pluck' | 'raw'

  constructor(database, stmt, source) {
    this.#stmt = stmt;
    this.database = database;
    this.source = source;
  }

  get reader() {
    return this.#stmt.columnNames.length > 0;
  }
  get readonly() {
    return !WRITES.test(this.source);
  }
  get busy() {
    return false;
  }

  #args(args) {
    if (!this.#bound) return normalizeArgs(args);
    if (args.length) throw new TypeError('The bind() method can only be invoked once per statement object');
    return this.#bound;
  }

  #rows(args, firstOnly) {
    try {
      if (this.#mode === 'object') {
        if (firstOnly) {
          const row = this.#stmt.get(...args);
          return row == null ? undefined : fixRow(row);
        }
        return this.#stmt.all(...args).map(fixRow);
      }
      const rows = this.#stmt.values(...args);
      const shape = this.#mode === 'pluck' ? (row) => asBuffer(row[0]) : fixRow;
      return firstOnly ? (rows.length ? shape(rows[0]) : undefined) : rows.map(shape);
    } catch (error) {
      throw wrap(error);
    }
  }

  run(...args) {
    const params = this.#args(args);
    try {
      const { changes, lastInsertRowid } = this.#stmt.run(...params);
      return { changes, lastInsertRowid };
    } catch (error) {
      throw wrap(error);
    }
  }
  get(...args) {
    return this.#rows(this.#args(args), true);
  }
  all(...args) {
    return this.#rows(this.#args(args), false);
  }
  *iterate(...args) {
    const params = this.#args(args);
    if (this.#mode !== 'object') {
      yield* this.#rows(params, false);
      return;
    }
    try {
      for (const row of this.#stmt.iterate(...params)) yield fixRow(row);
    } catch (error) {
      throw wrap(error);
    }
  }
  pluck(on = true) {
    this.#mode = on ? 'pluck' : 'object';
    return this;
  }
  raw(on = true) {
    this.#mode = on ? 'raw' : 'object';
    return this;
  }
  expand() {
    return this;
  }
  safeIntegers() {
    return this;
  }
  bind(...args) {
    this.#bound = normalizeArgs(args);
    return this;
  }
  columns() {
    const types = this.#stmt.declaredTypes || [];
    return this.#stmt.columnNames.map((name, i) => ({ name, column: name, table: null, database: 'main', type: types[i] ?? null }));
  }
}

export default class Database {
  #db;
  #open = true;

  constructor(filename = ':memory:', options) {
    const opts = options || {};
    try {
      if (filename instanceof Uint8Array) {
        this.#db = BunDatabase.deserialize(filename, { strict: true });
        this.name = ':memory:';
      } else {
        const name = filename === '' ? ':memory:' : String(filename);
        if (opts.fileMustExist && name !== ':memory:' && !existsSync(name)) throw new SqliteError('unable to open database file', 'SQLITE_CANTOPEN');
        this.#db = new BunDatabase(name, { readonly: !!opts.readonly, create: !opts.readonly, strict: true });
        this.name = name;
      }
    } catch (error) {
      throw wrap(error);
    }
    this.memory = this.name === ':memory:';
    this.readonly = !!opts.readonly;
    this.#db.exec(`PRAGMA busy_timeout = ${opts.timeout === undefined ? 5000 : Number(opts.timeout) | 0}`);
  }

  get open() {
    return this.#open;
  }
  get inTransaction() {
    return this.#db.inTransaction;
  }

  prepare(source) {
    try {
      return new Statement(this, this.#db.prepare(source), source);
    } catch (error) {
      throw wrap(error);
    }
  }
  exec(source) {
    try {
      this.#db.exec(source);
    } catch (error) {
      throw wrap(error);
    }
    return this;
  }
  pragma(source, options = {}) {
    try {
      const stmt = this.#db.prepare(`PRAGMA ${source}`);
      const rows = stmt.columnNames.length ? stmt.all() : (stmt.run(), []);
      if (!options.simple) return rows;
      const first = rows[0];
      return first ? first[Object.keys(first)[0]] : undefined;
    } catch (error) {
      throw wrap(error);
    }
  }
  transaction(fn) {
    const run = this.#db.transaction(fn);
    // better-sqlite3's wrapper also has .deferred / .immediate / .exclusive; one kind of transaction here.
    run.deferred = run.immediate = run.exclusive = run;
    return run;
  }
  function(name) {
    throw new SqliteError(`user-defined SQL functions are not available on bun:sqlite (${name})`, 'SQLITE_MISUSE');
  }
  aggregate(name) {
    throw new SqliteError(`user-defined SQL aggregates are not available on bun:sqlite (${name})`, 'SQLITE_MISUSE');
  }
  loadExtension(path) {
    this.#db.loadExtension(path);
    return this;
  }
  serialize() {
    return Buffer.from(this.#db.serialize());
  }
  async backup(destination) {
    this.#db.exec(`VACUUM INTO '${String(destination).replace(/'/g, "''")}'`);
    return { totalPages: 0, remainingPages: 0 };
  }
  defaultSafeIntegers() {
    return this;
  }
  unsafeMode() {
    return this;
  }
  close() {
    if (this.#open) {
      this.#db.close(false);
      this.#open = false;
    }
    return this;
  }
}

Database.SqliteError = SqliteError;
