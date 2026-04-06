const pool = require('../config/db');

// ── Admin: add treatment record ──────────────────────────────
const addTreatment = async (req, res) => {
  const { pet_id, appointment_id, diagnosis, treatment, prescribed_meds,
          vet_name, treatment_date, follow_up_date, notes } = req.body;
  if (!pet_id || !treatment_date)
    return res.status(400).json({ message: 'Pet ID and treatment date are required.' });
  try {
    const [result] = await pool.query(
      `INSERT INTO treatments
         (pet_id, appointment_id, diagnosis, treatment, prescribed_meds, vet_name, treatment_date, follow_up_date, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [pet_id, appointment_id || null, diagnosis || null, treatment || null,
       prescribed_meds || null, vet_name || null, treatment_date,
       follow_up_date || null, notes || null]
    );
    res.status(201).json({ message: 'Treatment record added.', treatmentId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── User: view own pet's treatments ─────────────────────────
const getMyPetsTreatments = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT t.*, p.name AS pet_name
       FROM treatments t
       JOIN pets p ON t.pet_id = p.id
       WHERE p.owner_id = ?
       ORDER BY t.treatment_date DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── Treatments by pet ID ─────────────────────────────────────
const getTreatmentsByPet = async (req, res) => {
  const isAdmin = req.user.role === 'admin';
  try {
    // Non-admin must own the pet
    if (!isAdmin) {
      const [pet] = await pool.query('SELECT id FROM pets WHERE id=? AND owner_id=?', [req.params.petId, req.user.id]);
      if (!pet.length) return res.status(403).json({ message: 'Access denied.' });
    }
    const [rows] = await pool.query(
      'SELECT * FROM treatments WHERE pet_id=? ORDER BY treatment_date DESC',
      [req.params.petId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── Admin: get all treatments ────────────────────────────────
const getAllTreatments = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT t.*, p.name AS pet_name, p.species, u.name AS owner_name
       FROM treatments t
       JOIN pets p  ON t.pet_id    = p.id
       JOIN users u ON p.owner_id  = u.id
       ORDER BY t.treatment_date DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── Admin: update treatment ──────────────────────────────────
const updateTreatment = async (req, res) => {
  const { diagnosis, treatment, prescribed_meds, vet_name,
          treatment_date, follow_up_date, notes } = req.body;
  if (!treatment_date)
    return res.status(400).json({ message: 'Treatment date is required.' });
  try {
    const [result] = await pool.query(
      `UPDATE treatments
       SET diagnosis=?, treatment=?, prescribed_meds=?, vet_name=?,
           treatment_date=?, follow_up_date=?, notes=?
       WHERE id=?`,
      [diagnosis || null, treatment || null, prescribed_meds || null, vet_name || null,
       treatment_date, follow_up_date || null, notes || null, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Treatment record not found.' });
    res.json({ message: 'Treatment record updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── Admin: delete treatment ──────────────────────────────────
const deleteTreatment = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM treatments WHERE id=?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Treatment record not found.' });
    res.json({ message: 'Treatment record deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

module.exports = {
  addTreatment, getMyPetsTreatments, getTreatmentsByPet,
  getAllTreatments, updateTreatment, deleteTreatment
};
