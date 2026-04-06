const pool = require('../config/db');

// ── User: book a service ─────────────────────────────────────
const bookService = async (req, res) => {
  const { pet_id, service_type, service_date, service_time, duration_hours, notes } = req.body;
  if (!pet_id || !service_type || !service_date || !service_time)
    return res.status(400).json({ message: 'Pet, service type, date, and time are required.' });

  const validTypes = ['Grooming', 'Boarding', 'Training', 'Daycare'];
  if (!validTypes.includes(service_type))
    return res.status(400).json({ message: 'Invalid service type.' });

  try {
    const [pet] = await pool.query('SELECT id FROM pets WHERE id=? AND owner_id=?', [pet_id, req.user.id]);
    if (!pet.length) return res.status(404).json({ message: 'Pet not found or access denied.' });

    const [result] = await pool.query(
      `INSERT INTO services (owner_id, pet_id, service_type, service_date, service_time, duration_hours, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, pet_id, service_type, service_date, service_time,
       duration_hours || null, notes || null]
    );
    res.status(201).json({ message: 'Service booked successfully.', serviceId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── User: view own services ──────────────────────────────────
const getMyServices = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT s.*, p.name AS pet_name
       FROM services s
       JOIN pets p ON s.pet_id = p.id
       WHERE s.owner_id=?
       ORDER BY s.service_date DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── Admin: view all services ─────────────────────────────────
const getAllServices = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT s.*, p.name AS pet_name, u.name AS owner_name, u.email AS owner_email
       FROM services s
       JOIN pets p  ON s.pet_id   = p.id
       JOIN users u ON s.owner_id = u.id
       ORDER BY s.service_date DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── User: update/reschedule service ─────────────────────────
const updateService = async (req, res) => {
  const { service_date, service_time, duration_hours, notes } = req.body;
  if (!service_date || !service_time)
    return res.status(400).json({ message: 'Date and time are required.' });
  try {
    const [result] = await pool.query(
      `UPDATE services SET service_date=?, service_time=?, duration_hours=?, notes=?, status='pending'
       WHERE id=? AND owner_id=? AND status NOT IN ('completed','cancelled')`,
      [service_date, service_time, duration_hours || null, notes || null, req.params.id, req.user.id]
    );
    if (!result.affectedRows)
      return res.status(404).json({ message: 'Service not found, already completed/cancelled, or access denied.' });
    res.json({ message: 'Service updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── User: cancel service ─────────────────────────────────────
const cancelService = async (req, res) => {
  try {
    const [result] = await pool.query(
      `UPDATE services SET status='cancelled' WHERE id=? AND owner_id=? AND status NOT IN ('completed','cancelled')`,
      [req.params.id, req.user.id]
    );
    if (!result.affectedRows)
      return res.status(404).json({ message: 'Service not found or cannot be cancelled.' });
    res.json({ message: 'Service cancelled.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── Admin: update service status / price ────────────────────
const adminUpdateService = async (req, res) => {
  const { status, price, notes } = req.body;
  const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
  if (status && !validStatuses.includes(status))
    return res.status(400).json({ message: 'Invalid status.' });
  try {
    const sets = [], vals = [];
    if (status !== undefined) { sets.push('status=?'); vals.push(status); }
    if (price  !== undefined) { sets.push('price=?');  vals.push(price || null); }
    if (notes  !== undefined) { sets.push('notes=?');  vals.push(notes || null); }
    if (!sets.length) return res.status(400).json({ message: 'Nothing to update.' });
    vals.push(req.params.id);
    const [result] = await pool.query(`UPDATE services SET ${sets.join(', ')} WHERE id=?`, vals);
    if (!result.affectedRows) return res.status(404).json({ message: 'Service not found.' });
    res.json({ message: 'Service updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const adminDeleteService = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM services WHERE id=?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Service not found.' });
    res.json({ message: 'Service deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

module.exports = {
  bookService, getMyServices, getAllServices,
  updateService, cancelService, adminUpdateService, adminDeleteService
};
