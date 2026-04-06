const pool = require('../config/db');

// ── Book appointment (user) ──────────────────────────────────
const bookAppointment = async (req, res) => {
  const { pet_id, vet_name, appointment_date, appointment_time, reason } = req.body;
  if (!pet_id || !appointment_date || !appointment_time)
    return res.status(400).json({ message: 'Pet, date, and time are required.' });
  try {
    // Verify pet belongs to user (or admin)
    const [pet] = await pool.query('SELECT id FROM pets WHERE id = ? AND owner_id = ?', [pet_id, req.user.id]);
    if (!pet.length) return res.status(404).json({ message: 'Pet not found or access denied.' });

    const [result] = await pool.query(
      `INSERT INTO appointments (pet_id, owner_id, vet_name, appointment_date, appointment_time, reason)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [pet_id, req.user.id, vet_name || null, appointment_date, appointment_time, reason || null]
    );
    res.status(201).json({ message: 'Appointment booked successfully.', appointmentId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── Get own appointments ─────────────────────────────────────
const getMyAppointments = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.*, p.name AS pet_name, p.species
       FROM appointments a
       JOIN pets p ON a.pet_id = p.id
       WHERE a.owner_id = ?
       ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── Get all appointments (admin) ─────────────────────────────
const getAllAppointments = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.*, p.name AS pet_name, p.species, u.name AS owner_name, u.email AS owner_email
       FROM appointments a
       JOIN pets p  ON a.pet_id   = p.id
       JOIN users u ON a.owner_id = u.id
       ORDER BY a.appointment_date DESC, a.appointment_time DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const getAppointmentById = async (req, res) => {
  const isAdmin = req.user.role === 'admin';
  try {
    let sql = `SELECT a.*, p.name AS pet_name, p.species, u.name AS owner_name
               FROM appointments a
               JOIN pets p  ON a.pet_id   = p.id
               JOIN users u ON a.owner_id = u.id
               WHERE a.id = ?`;
    const params = [req.params.id];
    if (!isAdmin) { sql += ' AND a.owner_id = ?'; params.push(req.user.id); }
    const [rows] = await pool.query(sql, params);
    if (!rows.length) return res.status(404).json({ message: 'Appointment not found.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── Reschedule (user) ────────────────────────────────────────
const rescheduleAppointment = async (req, res) => {
  const { appointment_date, appointment_time, vet_name, reason } = req.body;
  if (!appointment_date || !appointment_time)
    return res.status(400).json({ message: 'Date and time are required.' });
  try {
    const [result] = await pool.query(
      `UPDATE appointments
       SET appointment_date=?, appointment_time=?, vet_name=?, reason=?, status='pending'
       WHERE id=? AND owner_id=? AND status NOT IN ('completed','cancelled')`,
      [appointment_date, appointment_time, vet_name || null, reason || null, req.params.id, req.user.id]
    );
    if (!result.affectedRows)
      return res.status(404).json({ message: 'Appointment not found, already completed/cancelled, or access denied.' });
    res.json({ message: 'Appointment rescheduled successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── Cancel (user) ────────────────────────────────────────────
const cancelAppointment = async (req, res) => {
  try {
    const [result] = await pool.query(
      `UPDATE appointments SET status='cancelled' WHERE id=? AND owner_id=? AND status NOT IN ('completed','cancelled')`,
      [req.params.id, req.user.id]
    );
    if (!result.affectedRows)
      return res.status(404).json({ message: 'Appointment not found or cannot be cancelled.' });
    res.json({ message: 'Appointment cancelled.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── Admin: update status / notes ─────────────────────────────
const adminUpdateAppointment = async (req, res) => {
  const { status, notes, vet_name, appointment_date, appointment_time } = req.body;
  const validStatuses = ['pending', 'approved', 'completed', 'cancelled'];
  if (status && !validStatuses.includes(status))
    return res.status(400).json({ message: 'Invalid status.' });
  try {
    const [result] = await pool.query(
      `UPDATE appointments SET status=?, notes=?, vet_name=?, appointment_date=?, appointment_time=? WHERE id=?`,
      [status || 'pending', notes || null, vet_name || null,
       appointment_date, appointment_time, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Appointment not found.' });
    res.json({ message: 'Appointment updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const adminDeleteAppointment = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM appointments WHERE id=?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Appointment not found.' });
    res.json({ message: 'Appointment deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

module.exports = {
  bookAppointment, getMyAppointments, getAllAppointments,
  getAppointmentById, rescheduleAppointment, cancelAppointment,
  adminUpdateAppointment, adminDeleteAppointment
};
