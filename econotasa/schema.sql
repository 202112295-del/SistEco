-- La aplicación ejecuta este esquema automáticamente al iniciar.
PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS calculos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  entrada TEXT NOT NULL,
  resultado TEXT NOT NULL,
  creado TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
