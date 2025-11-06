const pool = require('./db');

const sql = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'viewer',
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sites (
  id SERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  location TEXT,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tanks (
  id SERIAL PRIMARY KEY,
  site_id INTEGER REFERENCES sites(id) ON DELETE CASCADE,
  name TEXT,
  capacity_liters NUMERIC,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS dispensers (
  id SERIAL PRIMARY KEY,
  site_id INTEGER REFERENCES sites(id) ON DELETE CASCADE,
  nozzle_id TEXT NOT NULL,
  label TEXT,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS devices (
  id SERIAL PRIMARY KEY,
  device_id TEXT UNIQUE NOT NULL,
  site_id INTEGER REFERENCES sites(id),
  label TEXT,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS transactions (
  id BIGSERIAL PRIMARY KEY,
  device_id TEXT,
  site_id INTEGER REFERENCES sites(id),
  nozzle_id TEXT,
  volume_liters NUMERIC,
  cost NUMERIC,
  odometer NUMERIC,
  created_at TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_nozzle ON transactions(nozzle_id);
CREATE INDEX IF NOT EXISTS idx_transactions_site ON transactions(site_id);
`;

(async () => {
  try {
    await pool.query(sql);
    console.log('Tables created or already exist.');

    // create default admin user if not exists
    const adminUsername = 'admin';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
    const bcrypt = require('bcryptjs');
    const hash = await bcrypt.hash(adminPassword, 10);

    const res = await pool.query('SELECT * FROM users WHERE username=$1', [adminUsername]);
    if (res.rowCount === 0) {
      await pool.query('INSERT INTO users(username, password_hash, role) VALUES($1,$2,$3)', [adminUsername, hash, 'admin']);
      console.log('Default admin user created. Username: admin');
    } else {
      console.log('Admin user already exists.');
    }

    process.exit(0);
  } catch (err) {
    console.error('Error creating tables', err);
    process.exit(1);
  }
})();
