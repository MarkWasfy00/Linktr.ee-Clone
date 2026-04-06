const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'data', 'links.db');

let db;

function initialize() {
  return new Promise((resolve, reject) => {
    // Create data directory if it doesn't exist
    const fs = require('fs');
    const dataDir = path.join(__dirname, 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        reject(err);
        return;
      }

      console.log('Connected to SQLite database');

      // Create tables
      db.serialize(() => {
        // Links table
        db.run(`
          CREATE TABLE IF NOT EXISTS links (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            url TEXT NOT NULL,
            icon TEXT,
            position INTEGER NOT NULL DEFAULT 0,
            active INTEGER NOT NULL DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `, (err) => {
          if (err) reject(err);
        });

        // Analytics table - tracks each click
        db.run(`
          CREATE TABLE IF NOT EXISTS analytics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            link_id INTEGER NOT NULL,
            clicked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            user_agent TEXT,
            ip_address TEXT,
            referer TEXT,
            FOREIGN KEY (link_id) REFERENCES links(id) ON DELETE CASCADE
          )
        `, (err) => {
          if (err) reject(err);
        });

        // Page views table - tracks visits to the main page
        db.run(`
          CREATE TABLE IF NOT EXISTS page_views (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            viewed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            user_agent TEXT,
            ip_address TEXT,
            referer TEXT
          )
        `, (err) => {
          if (err) reject(err);
        });

        // Settings table - stores site configuration
        db.run(`
          CREATE TABLE IF NOT EXISTS settings (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            site_title TEXT DEFAULT 'My Links',
            site_description TEXT DEFAULT 'Click any link below to visit',
            logo_type TEXT DEFAULT 'icon',
            logo_value TEXT DEFAULT 'fas fa-link',
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `, (err) => {
          if (err) {
            reject(err);
          } else {
            // Check if settings exist and need migration
            db.get('SELECT * FROM settings WHERE id = 1', (err, row) => {
              if (err) {
                reject(err);
                return;
              }

              if (!row) {
                // Initialize default settings if not exists
                db.run(`
                  INSERT INTO settings (id, site_title, site_description, logo_type, logo_value)
                  VALUES (1, 'My Links', 'Click any link below to visit', 'icon', 'fas fa-link')
                `, (err) => {
                  if (err) {
                    reject(err);
                  } else {
                    console.log('Database tables initialized');
                    resolve();
                  }
                });
              } else {
                // Migrate existing settings if they have old schema
                if (!row.hasOwnProperty('logo_type')) {
                  db.run(`
                    ALTER TABLE settings ADD COLUMN logo_type TEXT DEFAULT 'icon'
                  `);
                  db.run(`
                    ALTER TABLE settings ADD COLUMN logo_value TEXT
                  `);
                  // Copy old logo_icon value to logo_value
                  db.run(`
                    UPDATE settings SET logo_value = logo_icon WHERE id = 1
                  `, (err) => {
                    if (err) {
                      console.error('Error migrating settings:', err);
                    }
                    console.log('Database tables initialized');
                    resolve();
                  });
                } else {
                  console.log('Database tables initialized');
                  resolve();
                }
              }
            });
          }
        });
      });
    });
  });
}

function getDb() {
  if (!db) {
    throw new Error('Database not initialized. Call initialize() first.');
  }
  return db;
}

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDb().run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDb().get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDb().all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

module.exports = {
  initialize,
  getDb,
  run,
  get,
  all
};
