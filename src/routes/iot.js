const express = require('express');
const pool = require('../db');

const router = express.Router();

// Device posts a fuel event
// Expected payload: { device_id, site_name, nozzle_id, volume_liters, cost, odometer, timestamp }
router.post('/data', async (req, res) => {
  const { device_id, site_name, nozzle_id, volume_liters, cost, odometer, timestamp } = req.body;
  if (!device_id || !nozzle_id || !timestamp) return res.status(400).json({ message: 'Missing fields' });

  try {
    // find or create site
    let site = await pool.query('SELECT id FROM sites WHERE name = $1', [site_name]);
    let site_id = null;
    if (site.rowCount === 0) {
      const ins = await pool.query('INSERT INTO sites(name) VALUES($1) RETURNING id', [site_name || 'Unknown']);
      site_id = ins.rows[0].id;
    } else {
      site_id = site.rows[0].id;
    }

    // register device if not exists
    const dev = await pool.query('SELECT id FROM devices WHERE device_id = $1', [device_id]);
    if (dev.rowCount === 0) {
      await pool.query('INSERT INTO devices(device_id, site_id) VALUES($1,$2)', [device_id, site_id]);
    } else {
      // optionally update site_id if changed
      await pool.query('UPDATE devices SET site_id = $1 WHERE device_id = $2', [site_id, device_id]);
    }

    await pool.query(
      `INSERT INTO transactions(device_id, site_id, nozzle_id, volume_liters, cost, odometer, created_at)
       VALUES($1,$2,$3,$4,$5,$6,$7)`,
      [device_id, site_id, nozzle_id, volume_liters || 0, cost || 0, odometer || null, timestamp]
    );

    res.json({ status: 'ok' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
