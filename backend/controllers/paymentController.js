const pool = require('../config/db');

// ── Create payment (admin or system) ────────────────────────
const createPayment = async (req, res) => {
  const { owner_id, reference_type, reference_id, amount, payment_method, notes } = req.body;
  const validTypes   = ['appointment', 'service', 'product'];
  const validMethods = ['cash', 'card', 'gcash', 'maya'];

  if (!owner_id || !reference_type || !reference_id || !amount)
    return res.status(400).json({ message: 'owner_id, reference_type, reference_id, and amount are required.' });
  if (!validTypes.includes(reference_type))
    return res.status(400).json({ message: 'Invalid reference_type.' });
  if (payment_method && !validMethods.includes(payment_method))
    return res.status(400).json({ message: 'Invalid payment_method.' });

  try {
    const [result] = await pool.query(
      `INSERT INTO payments (owner_id, reference_type, reference_id, amount, payment_method, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [owner_id, reference_type, reference_id, amount, payment_method || 'cash', notes || null]
    );
    res.status(201).json({ message: 'Payment record created.', paymentId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── User: view own payments ──────────────────────────────────
const getMyPayments = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM payments WHERE owner_id=? ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── Admin: view all payments ─────────────────────────────────
const getAllPayments = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, u.name AS owner_name, u.email AS owner_email
       FROM payments p
       JOIN users u ON p.owner_id = u.id
       ORDER BY p.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── User: pay an invoice (update status to paid) ─────────────
const payInvoice = async (req, res) => {
  const { payment_method, transaction_id } = req.body;
  const validMethods = ['cash', 'card', 'gcash', 'maya'];
  if (!payment_method || !validMethods.includes(payment_method))
    return res.status(400).json({ message: 'Valid payment_method is required.' });
  try {
    const [result] = await pool.query(
      `UPDATE payments
       SET status='paid', payment_method=?, payment_date=NOW(), transaction_id=?
       WHERE id=? AND owner_id=? AND status='pending'`,
      [payment_method, transaction_id || null, req.params.id, req.user.id]
    );
    if (!result.affectedRows)
      return res.status(404).json({ message: 'Payment not found, not yours, or already processed.' });
    res.json({ message: 'Payment successful.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── Admin: update payment status ─────────────────────────────
const adminUpdatePayment = async (req, res) => {
  const { status, payment_method, notes, transaction_id } = req.body;
  const validStatuses = ['pending', 'paid', 'failed', 'refunded'];
  if (status && !validStatuses.includes(status))
    return res.status(400).json({ message: 'Invalid status.' });
  try {
    const paymentDate = status === 'paid' ? new Date() : null;
    const [result] = await pool.query(
      `UPDATE payments SET status=?, payment_method=?, notes=?, transaction_id=?, payment_date=? WHERE id=?`,
      [status || 'pending', payment_method || 'cash', notes || null,
       transaction_id || null, paymentDate, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Payment not found.' });
    res.json({ message: 'Payment updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── Admin: delete payment record ─────────────────────────────
const adminDeletePayment = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM payments WHERE id=?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Payment not found.' });
    res.json({ message: 'Payment record deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

module.exports = {
  createPayment, getMyPayments, getAllPayments,
  payInvoice, adminUpdatePayment, adminDeletePayment
};
