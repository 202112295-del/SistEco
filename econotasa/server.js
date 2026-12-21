
import http from 'node:http';
import { readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { calculate } from './public/engine.js';

const root = path.dirname(fileURLToPath(import.meta.url));

// Configuración de la base de datos
const dbPath = process.env.DB_PATH || path.join(root, 'data', 'econotasa.sqlite');

// Crear automáticamente el directorio de la base de datos
mkdirSync(path.dirname(dbPath), { recursive: true });

// Inicializar SQLite
const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode=WAL;

  CREATE TABLE IF NOT EXISTS calculos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    entrada TEXT NOT NULL,
    resultado TEXT NOT NULL,
    creado TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

// Configuración del servidor
const port = Number(process.env.PORT || 3000);

const json = (res, status, data) => {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });

  res.end(JSON.stringify(data));
};

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');

    res.setHeader('X-Content-Type-Options', 'nosniff');

    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'"
    );

    // API
    if (url.pathname.startsWith('/api/')) {

      // Validar origen de las solicitudes que modifican datos
      if (req.method !== 'GET') {
        const origin = req.headers.origin;

        if (origin && new URL(origin).host !== req.headers.host) {
          return json(res, 403, {
            error: 'Origen no permitido.'
          });
        }
      }

      // Obtener historial
      if (req.method === 'GET' && url.pathname === '/api/history') {
        const history = db.prepare(
          'SELECT * FROM calculos ORDER BY id DESC LIMIT 100'
        ).all();

        return json(
          res,
          200,
          history.map(x => ({
            ...x,
            entrada: JSON.parse(x.entrada),
            resultado: JSON.parse(x.resultado)
          }))
        );
      }

      // Eliminar un registro del historial
      if (
        req.method === 'DELETE' &&
        /^\/api\/history\/\d+$/.test(url.pathname)
      ) {
        db.prepare(
          'DELETE FROM calculos WHERE id = ?'
        ).run(Number(url.pathname.split('/').pop()));

        return json(res, 200, { ok: true });
      }

      // Procesar cálculos y guardar historial
      if (
        req.method === 'POST' &&
        ['/api/calculate', '/api/history'].includes(url.pathname)
      ) {
        let body = '';
        let size = 0;

        for await (const chunk of req) {
          size += chunk.length;

          if (size > 250000) {
            return json(res, 413, {
              error: 'Solicitud demasiado grande.'
            });
          }

          body += chunk;
        }

        const d = JSON.parse(body);
        const result = calculate(d.input ?? d);

        // Guardar cálculo en historial
        if (url.pathname === '/api/history') {
          const name = String(
            d.name || result.title
          ).slice(0, 160);

          const saved = db.prepare(
            'INSERT INTO calculos(nombre, entrada, resultado) VALUES(?,?,?)'
          ).run(
            name,
            JSON.stringify(d.input),
            JSON.stringify(result)
          );

          return json(res, 201, {
            id: Number(saved.lastInsertRowid),
            result
          });
        }

        return json(res, 200, result);
      }

      return json(res, 404, {
        error: 'Ruta no encontrada.'
      });
    }

    // Servir frontend
    if (req.method !== 'GET') {
      return json(res, 405, {
        error: 'Método no permitido.'
      });
    }

    const allowed = [
      '/index.html',
      '/styles.css',
      '/app.js',
      '/engine.js',
      '/presets.js',
      '/learning.js',
      '/rates.js',
      '/solution-view.js'
    ];

    const p = url.pathname === '/' ? '/index.html' : url.pathname;

    if (!allowed.includes(p)) {
      return json(res, 404, {
        error: 'Archivo no encontrado.'
      });
    }

    const types = {
      '.html': 'text/html',
      '.css': 'text/css',
      '.js': 'text/javascript'
    };

    res.writeHead(200, {
      'Content-Type': types[path.extname(p)] + '; charset=utf-8'
    });

    res.end(
      readFileSync(path.join(root, 'public', p))
    );

  } catch (e) {
    console.error('Error del servidor:', e);

    json(res, 400, {
      error: e instanceof SyntaxError
        ? 'Datos JSON inválidos.'
        : 'Error al procesar la solicitud.'
    });
  }
});

// IMPORTANTE: Render necesita escuchar en 0.0.0.0
server.listen(port, '0.0.0.0', () => {
  const actualPort = server.address().port;

  console.log(
    `EconoTasa disponible en http://localhost:${actualPort}`
  );
});
