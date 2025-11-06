const express = require('express');
const pool = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const r = await pool.query('SELECT d.*, s.name as site_name FROM dispensers d LEFT JOIN sites s ON s.id = d.site_id ORDER BY d.id');
    res.json(r.rows);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

router.post('/', async (req, res) => {
  const { site_id, nozzle_id, label } = req.body;
  try {
    const r = await pool.query('INSERT INTO dispensers(site_id, nozzle_id, label) VALUES($1,$2,$3) RETURNING *', [site_id, nozzle_id, label]);
    res.json(r.rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;
