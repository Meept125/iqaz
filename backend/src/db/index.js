// Thin data-access layer on top of Node's built-in node:sqlite (Node >= 22.5).
// Chosen instead of an ORM so the project has zero native/binary dependencies -
// it runs anywhere Node runs, with no npm postinstall downloads.
const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const dbFile = process.env.DATABASE_FILE
  ? path.resolve(__dirname, '../../', process.env.DATABASE_FILE)
  : path.resolve(__dirname, '../../data/dev.db');

fs.mkdirSync(path.dirname(dbFile), { recursive: true });

const db = new DatabaseSync(dbFile);
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
db.exec(schema);

// Migration nhẹ cho DB đã tồn tại từ trước khi có cột này (schema.sql chỉ áp dụng khi tạo bảng
// mới - "CREATE TABLE IF NOT EXISTS" không thêm cột vào bảng đã có sẵn). An toàn khi chạy lại
// nhiều lần: bỏ qua lỗi "duplicate column" nếu cột đã tồn tại.
try {
  db.exec('ALTER TABLE lessons ADD COLUMN cover_image_url TEXT;');
} catch (err) {
  if (!/duplicate column/i.test(err.message)) throw err;
}

/** Run a SELECT returning all matching rows. */
function all(sql, params = []) {
  return db.prepare(sql).all(...params);
}

/** Run a SELECT returning the first matching row (or undefined). */
function get(sql, params = []) {
  return db.prepare(sql).get(...params);
}

/** Run an INSERT/UPDATE/DELETE. Returns { changes, lastInsertRowid }. */
function run(sql, params = []) {
  return db.prepare(sql).run(...params);
}

/** Execute a function inside a transaction; rolls back on throw. */
function transaction(fn) {
  db.exec('BEGIN');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

module.exports = { db, all, get, run, transaction };
