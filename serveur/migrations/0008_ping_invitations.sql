-- 1.6.0 : ping quotidien anonyme de l'appli, codes d'invitation. Aucune donnee personnelle (empreintes seulement).
CREATE TABLE IF NOT EXISTS pings (
  jour TEXT NOT NULL,
  empreinte TEXT NOT NULL,
  os TEXT NOT NULL,
  version TEXT NOT NULL,
  PRIMARY KEY (jour, empreinte)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS invitations (
  code TEXT PRIMARY KEY,
  proprietaire TEXT NOT NULL UNIQUE,
  cree TEXT NOT NULL,
  utilisations INTEGER NOT NULL DEFAULT 0,
  reclamees INTEGER NOT NULL DEFAULT 0
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS invitations_utilisees (
  invite TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  jour TEXT NOT NULL,
  ip TEXT NOT NULL
) WITHOUT ROWID;
