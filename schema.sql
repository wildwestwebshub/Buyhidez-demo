-- D1 database "buyhidez" (id fb9c4e9c-9a43-4540-be0c-f74d3f9d0a3f). Already applied Dec 7, 2026.
CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, updated TEXT);
CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, created TEXT NOT NULL, status TEXT NOT NULL, email TEXT, pay_ref TEXT, data TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS orders_created ON orders(created);
CREATE TABLE IF NOT EXISTS messages (id TEXT PRIMARY KEY, created TEXT NOT NULL, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS giftcards (code TEXT PRIMARY KEY, balance REAL NOT NULL, original REAL NOT NULL, order_id TEXT, created TEXT, data TEXT);
CREATE TABLE IF NOT EXISTS customers (email TEXT PRIMARY KEY, name TEXT, phone TEXT, marketing INTEGER, data TEXT);
CREATE TABLE IF NOT EXISTS counters (k TEXT PRIMARY KEY, n INTEGER NOT NULL);
INSERT OR IGNORE INTO counters VALUES ('order', 1041);
