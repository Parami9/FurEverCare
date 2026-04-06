const pool = require('../config/db');

// ── Helpers ──────────────────────────────────────────────────
const ownerFilter = (user) => (user.role === 'admin' ? null : user.id);

// ── User: manage own pets / Admin: manage all ────────────────
const addPet = async (req, res) => {
  const { name, species, breed, age, weight, gender, color, health_notes } = req.body;
  if (!name || !species)
    return res.status(400).json({ message: 'Pet name and species are required.' });
  try {
    const [result] = await pool.query(
      `INSERT INTO pets (owner_id, name, species, breed, age, weight, gender, color, health_notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, name, species, breed || null, age || null,
       weight || null, gender || 'Unknown', color || null, health_notes || null]
    );
    res.status(201).json({ message: 'Pet added successfully.', petId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const getMyPets = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM pets WHERE owner_id = ? ORDER BY name ASC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const getAllPets = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, u.name AS owner_name, u.email AS owner_email
       FROM pets p
       JOIN users u ON p.owner_id = u.id
       ORDER BY p.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const getPetById = async (req, res) => {
  const ownerId = ownerFilter(req.user);
  try {
    let sql    = 'SELECT p.*, u.name AS owner_name FROM pets p JOIN users u ON p.owner_id = u.id WHERE p.id = ?';
    const params = [req.params.id];
    if (ownerId) { sql += ' AND p.owner_id = ?'; params.push(ownerId); }
    const [rows] = await pool.query(sql, params);
    if (!rows.length) return res.status(404).json({ message: 'Pet not found.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const updatePet = async (req, res) => {
  const { name, species, breed, age, weight, gender, color, health_notes } = req.body;
  if (!name || !species)
    return res.status(400).json({ message: 'Pet name and species are required.' });
  const ownerId = ownerFilter(req.user);
  try {
    let sql = `UPDATE pets SET name=?, species=?, breed=?, age=?, weight=?, gender=?, color=?, health_notes=? WHERE id=?`;
    const params = [name, species, breed || null, age || null,
                    weight || null, gender || 'Unknown', color || null, health_notes || null, req.params.id];
    if (ownerId) { sql += ' AND owner_id=?'; params.push(ownerId); }
    const [result] = await pool.query(sql, params);
    if (!result.affectedRows) return res.status(404).json({ message: 'Pet not found or access denied.' });
    res.json({ message: 'Pet updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const deletePet = async (req, res) => {
  const ownerId = ownerFilter(req.user);
  try {
    let sql = 'DELETE FROM pets WHERE id=?';
    const params = [req.params.id];
    if (ownerId) { sql += ' AND owner_id=?'; params.push(ownerId); }
    const [result] = await pool.query(sql, params);
    if (!result.affectedRows) return res.status(404).json({ message: 'Pet not found or access denied.' });
    res.json({ message: 'Pet deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

module.exports = { addPet, getMyPets, getAllPets, getPetById, updatePet, deletePet };
