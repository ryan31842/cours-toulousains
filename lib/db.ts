import fs from "node:fs";
import path from "node:path";
import { createClient, type Client, type InArgs, type Transaction } from "@libsql/client";

type GlobalWithDb = typeof globalThis & {
  __cdcDbClient?: Client;
  __cdcDbReady?: Promise<void>;
};

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'parent',
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    teacher_id TEXT NOT NULL,
    slot_id TEXT NOT NULL,
    start_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    amount_cents INTEGER NOT NULL,
    currency TEXT NOT NULL DEFAULT 'eur',
    created_at TEXT NOT NULL,
    expires_at TEXT,
    paid_at TEXT,
    payment_provider TEXT,
    payment_ref TEXT
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS idx_bookings_active_slot
    ON bookings(slot_id) WHERE status IN ('pending', 'confirmed')`,
  "CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id)",
  "CREATE INDEX IF NOT EXISTS idx_bookings_slot ON bookings(slot_id)",
  `CREATE TABLE IF NOT EXISTS teacher_accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    slug TEXT NOT NULL UNIQUE,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    subject TEXT NOT NULL,
    levels_json TEXT NOT NULL,
    modes_json TEXT NOT NULL,
    neighborhood TEXT NOT NULL,
    districts_json TEXT NOT NULL,
    diplomas TEXT NOT NULL,
    experience_years INTEGER NOT NULL,
    cv_summary TEXT NOT NULL,
    cv_data BLOB,
    cv_name TEXT,
    cv_mime TEXT,
    photo_data BLOB,
    photo_mime TEXT,
    schedule_json TEXT NOT NULL,
    rib_holder TEXT,
    rib_iban TEXT,
    rib_bic TEXT,
    notifications_enabled INTEGER NOT NULL DEFAULT 0,
    approved INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teacher_id INTEGER NOT NULL REFERENCES teacher_accounts(id) ON DELETE CASCADE,
    booking_id TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL,
    read_at TEXT,
    UNIQUE(teacher_id, booking_id)
  )`,
  "CREATE INDEX IF NOT EXISTS idx_notifications_teacher ON notifications(teacher_id, created_at)",
  `CREATE TABLE IF NOT EXISTS site_content (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS site_visits_daily (
    day TEXT PRIMARY KEY,
    views INTEGER NOT NULL DEFAULT 0,
    visitors INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS site_visits_visitors (
    day TEXT NOT NULL,
    visitor_id TEXT NOT NULL,
    PRIMARY KEY (day, visitor_id)
  )`,
  `CREATE TABLE IF NOT EXISTS site_visits_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    day TEXT NOT NULL,
    created_at TEXT NOT NULL,
    path TEXT NOT NULL,
    visitor_id TEXT,
    source TEXT NOT NULL,
    source_kind TEXT NOT NULL,
    ip TEXT,
    city TEXT,
    country TEXT,
    device TEXT,
    browser TEXT,
    os TEXT,
    model TEXT,
    screen TEXT
  )`,
  "CREATE INDEX IF NOT EXISTS idx_site_visits_log_day ON site_visits_log(day, id)",
];

/**
 * En local, sans variable d'environnement, la base est le fichier data/cdc.sqlite.
 * Sur Vercel, TURSO_DATABASE_URL (libsql://...) et TURSO_AUTH_TOKEN sont obligatoires.
 */
function resolveDatabaseConfig(): { url: string; authToken?: string } {
  const url = (process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || "").trim();
  const authToken = (process.env.TURSO_AUTH_TOKEN || process.env.DATABASE_AUTH_TOKEN || "").trim();

  if (url) {
    return authToken ? { url, authToken } : { url };
  }

  if (process.env.VERCEL) {
    throw new Error(
      "Base de données non configurée : ajoutez TURSO_DATABASE_URL et TURSO_AUTH_TOKEN aux variables d'environnement Vercel.",
    );
  }

  return { url: "file:data/cdc.sqlite" };
}

function ensureLocalDataDir(url: string): void {
  // Dossier local par défaut uniquement (chemin fixe pour ne pas embarquer tout le projet).
  if (url !== "file:data/cdc.sqlite") return;
  try {
    fs.mkdirSync(path.join(process.cwd(), "data"), { recursive: true });
  } catch {
    // Système de fichiers en lecture seule : rien à créer.
  }
}

export function getDbClient(): Client {
  const globalWithDb = globalThis as GlobalWithDb;
  if (!globalWithDb.__cdcDbClient) {
    const { url, authToken } = resolveDatabaseConfig();
    ensureLocalDataDir(url);
    globalWithDb.__cdcDbClient = createClient(authToken ? { url, authToken } : { url });
  }
  return globalWithDb.__cdcDbClient;
}

async function initSchema(): Promise<void> {
  const client = getDbClient();
  for (const statement of SCHEMA_STATEMENTS) {
    await client.execute(statement);
  }

  // Migration douce pour les bases créées avant l'ajout des comptes professeurs.
  const columns = await client.execute("PRAGMA table_info(users)");
  if (!columns.rows.some((row) => String(row.name) === "role")) {
    await client.execute("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'parent'");
  }

  // Migration douce : un professeur doit être validé par l'administration avant d'être visible.
  const teacherColumns = await client.execute("PRAGMA table_info(teacher_accounts)");
  if (!teacherColumns.rows.some((row) => String(row.name) === "approved")) {
    try {
      await client.execute("ALTER TABLE teacher_accounts ADD COLUMN approved INTEGER NOT NULL DEFAULT 0");
    } catch (error) {
      if (!/duplicate column/i.test(String(error))) throw error;
    }
  }

  // Migration douce : RIB des professeurs (titulaire, IBAN, BIC) pour verser la rémunération.
  const ribColumns = await client.execute("PRAGMA table_info(teacher_accounts)");
  for (const column of ["rib_holder", "rib_iban", "rib_bic"]) {
    if (!ribColumns.rows.some((row) => String(row.name) === column)) {
      try {
        await client.execute(`ALTER TABLE teacher_accounts ADD COLUMN ${column} TEXT`);
      } catch (error) {
        if (!/duplicate column/i.test(String(error))) throw error;
      }
    }
  }

  // Migration douce : système, modèle et taille d'écran des visites détaillées.
  const visitColumns = await client.execute("PRAGMA table_info(site_visits_log)");
  for (const column of ["os", "model", "screen"]) {
    if (!visitColumns.rows.some((row) => String(row.name) === column)) {
      try {
        await client.execute(`ALTER TABLE site_visits_log ADD COLUMN ${column} TEXT`);
      } catch (error) {
        if (!/duplicate column/i.test(String(error))) throw error;
      }
    }
  }
}

/** Crée les tables au premier appel (une seule fois par instance de serveur). */
export function ensureDatabase(): Promise<void> {
  const globalWithDb = globalThis as GlobalWithDb;
  if (!globalWithDb.__cdcDbReady) {
    globalWithDb.__cdcDbReady = initSchema().catch((error) => {
      globalWithDb.__cdcDbReady = undefined;
      throw error;
    });
  }
  return globalWithDb.__cdcDbReady;
}

export async function dbAll<T>(sql: string, args: InArgs = []): Promise<T[]> {
  await ensureDatabase();
  const result = await getDbClient().execute({ sql, args });
  return result.rows as unknown as T[];
}

export async function dbGet<T>(sql: string, args: InArgs = []): Promise<T | undefined> {
  const rows = await dbAll<T>(sql, args);
  return rows[0];
}

export async function dbRun(
  sql: string,
  args: InArgs = [],
): Promise<{ rowsAffected: number; lastInsertRowid: number }> {
  await ensureDatabase();
  const result = await getDbClient().execute({ sql, args });
  return {
    rowsAffected: result.rowsAffected,
    lastInsertRowid: result.lastInsertRowid === undefined ? 0 : Number(result.lastInsertRowid),
  };
}

/** Exécute plusieurs requêtes dans une transaction d'écriture. */
export async function dbTransaction<T>(work: (tx: Transaction) => Promise<T>): Promise<T> {
  await ensureDatabase();
  const tx = await getDbClient().transaction("write");
  try {
    const result = await work(tx);
    await tx.commit();
    return result;
  } catch (error) {
    try {
      await tx.rollback();
    } catch {
      // Transaction déjà fermée.
    }
    throw error;
  }
}

/** Convertit une colonne BLOB (ArrayBuffer, Uint8Array, Buffer) en Buffer Node. */
export function blobToBuffer(value: unknown): Buffer {
  if (Buffer.isBuffer(value)) return value;
  if (value instanceof ArrayBuffer) return Buffer.from(value);
  if (ArrayBuffer.isView(value)) return Buffer.from(value.buffer, value.byteOffset, value.byteLength);
  if (typeof value === "string") return Buffer.from(value, "base64");
  return Buffer.alloc(0);
}

/** Buffer à passer en paramètre BLOB à libSQL. */
export function bufferToBlob(data: Buffer): Uint8Array {
  return new Uint8Array(data);
}

/** Vrai si l'erreur vient d'une contrainte UNIQUE / PRIMARY KEY (doublon). */
export function isConstraintError(error: unknown): boolean {
  const candidate = error as
    | { code?: unknown; message?: unknown; cause?: { code?: unknown; message?: unknown } }
    | null
    | undefined;
  const code = `${typeof candidate?.code === "string" ? candidate.code : ""} ${
    typeof candidate?.cause?.code === "string" ? candidate.cause.code : ""
  }`;
  const message = `${typeof candidate?.message === "string" ? candidate.message : ""} ${
    typeof candidate?.cause?.message === "string" ? candidate.cause.message : ""
  }`;
  return /CONSTRAINT/i.test(code) || /UNIQUE constraint|PRIMARY KEY constraint|constraint failed/i.test(message);
}
