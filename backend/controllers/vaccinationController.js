const pool = require('../config/db');

// ── Admin: add vaccination record ───────────────────────────
const addVaccination = async (req, res) => {
  const { pet_id, vaccine_name, administered_date, next_due_date,
          vet_name, batch_number, notes } = req.body;
  if (!pet_id || !vaccine_name || !administered_date)
    return res.status(400).json({ message: 'Pet ID, vaccine name, and administered date are required.' });
  try {
    const [result] = await pool.query(
      `INSERT INTO vaccinations (pet_id, vaccine_name, administered_date, next_due_date, vet_name, batch_number, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [pet_id, vaccine_name, administered_date, next_due_date || null,
       vet_name || null, batch_number || null, notes || null]
    );
    res.status(201).json({ message: 'Vaccination record added.', vaccinationId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── User: view own pets' vaccination records ─────────────────
const getMyPetsVaccinations = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT v.*, p.name AS pet_name, p.species
       FROM vaccinations v
       JOIN pets p ON v.pet_id = p.id
       WHERE p.owner_id = ?
       ORDER BY v.administered_date DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── Vaccinations by pet ID ───────────────────────────────────
const getVaccinationsByPet = async (req, res) => {
  const isAdmin = req.user.role === 'admin';
  try {
    if (!isAdmin) {
      const [pet] = await pool.query('SELECT id FROM pets WHERE id=? AND owner_id=?', [req.params.petId, req.user.id]);
      if (!pet.length) return res.status(403).json({ message: 'Access denied.' });
    }
    const [rows] = await pool.query(
      'SELECT * FROM vaccinations WHERE pet_id=? ORDER BY administered_date DESC',
      [req.params.petId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── Admin: all vaccinations ──────────────────────────────────
const getAllVaccinations = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT v.*, p.name AS pet_name, p.species, u.name AS owner_name
       FROM vaccinations v
       JOIN pets p  ON v.pet_id    = p.id
       JOIN users u ON p.owner_id  = u.id
       ORDER BY v.administered_date DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── Admin: upcoming due vaccinations ─────────────────────────
const getUpcomingVaccinations = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT v.*, p.name AS pet_name, p.species, u.name AS owner_name, u.email AS owner_email
       FROM vaccinations v
       JOIN pets p  ON v.pet_id   = p.id
       JOIN users u ON p.owner_id = u.id
       WHERE v.next_due_date >= CURDATE() AND v.next_due_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)
       ORDER BY v.next_due_date ASC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── Admin: update vaccination ────────────────────────────────
const updateVaccination = async (req, res) => {
  const { vaccine_name, administered_date, next_due_date, vet_name, batch_number, notes } = req.body;
  if (!vaccine_name || !administered_date)
    return res.status(400).json({ message: 'Vaccine name and administered date are required.' });
  try {
    const [result] = await pool.query(
      `UPDATE vaccinations
       SET vaccine_name=?, administered_date=?, next_due_date=?, vet_name=?, batch_number=?, notes=?
       WHERE id=?`,
      [vaccine_name, administered_date, next_due_date || null,
       vet_name || null, batch_number || null, notes || null, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Vaccination record not found.' });
    res.json({ message: 'Vaccination record updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── Admin: delete vaccination ────────────────────────────────
const deleteVaccination = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM vaccinations WHERE id=?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Vaccination record not found.' });
    res.json({ message: 'Vaccination record deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

module.exports = {
  addVaccination, getMyPetsVaccinations, getVaccinationsByPet,
  getAllVaccinations, getUpcomingVaccinations, updateVaccination, deleteVaccination
};
