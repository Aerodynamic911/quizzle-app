-- Estimation des joueurs actifs : un appareil (empreinte anonyme) par jour. Aucune donnee personnelle.
CREATE TABLE IF NOT EXISTS visites (
  jour TEXT NOT NULL,
  empreinte TEXT NOT NULL,
  PRIMARY KEY (jour, empreinte)
) WITHOUT ROWID;
