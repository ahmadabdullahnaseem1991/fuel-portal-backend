const express = require('express');
const pool = require('../db');

const router = express.Router();

// list tanks
router.get('/', async (req, res) => {
  try {
    const r = await pool.query('SELECT t.*, s.name as site_name FROM tanks t LEFT JOIN sites s ON s.id = t.site_id ORDER BY t.id');
    res.json(r.rows);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// create tank
router.post('/', async (req, res) => {
  const { site_id, name, capacity_liters } = req.body;
  try {
    const r = await pool.query('INSERT INTO tanks(site_id, name, capacity_liters) VALUES($1,$2,$3) RETURNING *', [site_id, name, capacity_liters]);
    res.json(r.rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ message: 'Server error' }); }
});

// overview endpoint for dashboard (example aggregation)
router.get('/overview', async (req, res) => {
  try {
    const r = await pool.query(`
      SELECT date_trunc('day', created_at) as day, sum(coalesce(volume_liters,0)) as total
      FROM transactions
      GROUP BY day ORDER BY day DESC LIMIT 30
    `);
    const rows = r.rows.map(r=>({ label: r.day.toISOString().slice(0,10), value: parseFloat(r.total) }));
    res.json(rows.reverse());
  } catch (err) { console.error(err); res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;
