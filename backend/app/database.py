import sqlite3
from contextlib import contextmanager
from app.config import settings

def _connect():
    url = settings.database_url
    if not url.startswith("sqlite:///"):
        raise RuntimeError("This MVP currently uses SQLite. PostgreSQL adapter is a later deployment step.")
    path = url.replace("sqlite:///", "", 1)
    return sqlite3.connect(path, check_same_thread=False)

def init_db():
    conn = _connect()
    try:
        cur = conn.cursor()
        cur.execute('''CREATE TABLE IF NOT EXISTS players (
            id TEXT PRIMARY KEY, telegram_id TEXT UNIQUE, username TEXT, first_name TEXT,
            language TEXT DEFAULT 'uk', xp INTEGER DEFAULT 0, reputation INTEGER DEFAULT 0,
            coins INTEGER DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )''')
        cur.execute('''CREATE TABLE IF NOT EXISTS investigations (
            id INTEGER PRIMARY KEY AUTOINCREMENT, player_id TEXT NOT NULL, case_id TEXT NOT NULL,
            status TEXT DEFAULT 'in_progress', collected_evidence TEXT DEFAULT '[]',
            started_at TEXT DEFAULT CURRENT_TIMESTAMP, completed_at TEXT, score INTEGER DEFAULT 0,
            UNIQUE(player_id, case_id)
        )''')
        conn.commit()
    finally:
        conn.close()

@contextmanager
def db():
    conn = _connect()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
