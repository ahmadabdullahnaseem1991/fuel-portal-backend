const express = require('express');
const pool = require('../db');
const PDFDocument = require('pdfkit');

const router = express.Router();

// POST /api/reports/pdf  with body { from, to, site, nozzle_id }
router.post('/pdf', async (req, res) => {
  const { from, to, site, nozzle_id } = req.body;
  try {
    // build query
    let q = `SELECT t.*, s.name as site_name FROM transactions t LEFT JOIN sites s on s.id=t.site_id WHERE 1=1`;
    const params = [];
    if (from) { params.push(from); q += ` AND t.created_at >= $${params.length}`; }
    if (to) { params.push(to); q += ` AND t.created_at <= $${params.length}`; }
    if (site) { params.push(site); q += ` AND s.name = $${params.length}`; }
    if (nozzle_id) { params.push(nozzle_id); q += ` AND t.nozzle_id = $${params.length}`; }

    const result = await pool.query(q, params);

    // create PDF
    const doc = new PDFDocument({ margin: 30 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=report.pdf');
    doc.pipe(res);

    doc.fontSize(18).text('Fuel Report', { align: 'center' });
    doc.moveDown();

    // header
    doc.fontSize(10).text(`Filters: from=${from||'-'} to=${to||'-'} site=${site||'-'} nozzle=${nozzle_id||'-'}`);
    doc.moveDown();

    // table-like output
    result.rows.forEach(r => {
      const line = `${new Date(r.created_at).toISOString()} | ${r.site_name || '-'} | ${r.nozzle_id || '-'} | ${r.volume_liters || 0} L | ${r.cost || '-'} PKR`;
      doc.fontSize(9).text(line);
    });

    doc.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
