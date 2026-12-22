CREATE TABLE IF NOT EXISTS rooms (
  code TEXT PRIMARY KEY,
  total_tickets INTEGER NOT NULL,
  winning_tickets INTEGER NOT NULL,
  revealed INTEGER NOT NULL DEFAULT 0,
  admin_token_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS participants (
  id TEXT PRIMARY KEY,
  room_code TEXT NOT NULL,
  name TEXT NOT NULL,
  result INTEGER NOT NULL,
  participant_token_hash TEXT NOT NULL,
  joined_at TEXT NOT NULL,
  FOREIGN KEY(room_code) REFERENCES rooms(code)
);
CREATE TABLE IF NOT EXISTS tickets (
  id TEXT PRIMARY KEY,
  room_code TEXT NOT NULL,
  result INTEGER NOT NULL,
  claimed_by TEXT,
  FOREIGN KEY(room_code) REFERENCES rooms(code)
);
CREATE INDEX IF NOT EXISTS idx_participants_room ON participants(room_code);
CREATE INDEX IF NOT EXISTS idx_tickets_room ON tickets(room_code);
