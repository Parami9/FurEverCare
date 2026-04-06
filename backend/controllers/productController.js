const pool = require('../config/db');

// ── Public: browse products ──────────────────────────────────
const getProducts = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM products WHERE is_active=1 ORDER BY category ASC, name ASC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM products WHERE id=?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Product not found.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── Admin: full inventory management ────────────────────────
const getAllProductsAdmin = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM products ORDER BY category ASC, name ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const addProduct = async (req, res) => {
  const { name, category, description, price, stock, unit, image_url } = req.body;
  if (!name || price === undefined)
    return res.status(400).json({ message: 'Product name and price are required.' });
  if (price < 0) return res.status(400).json({ message: 'Price cannot be negative.' });
  try {
    const [result] = await pool.query(
      `INSERT INTO products (name, category, description, price, stock, unit, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, category || null, description || null, price,
       stock || 0, unit || 'piece', image_url || null]
    );
    res.status(201).json({ message: 'Product added.', productId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const updateProduct = async (req, res) => {
  const { name, category, description, price, stock, unit, image_url, is_active } = req.body;
  if (!name || price === undefined)
    return res.status(400).json({ message: 'Product name and price are required.' });
  try {
    const [result] = await pool.query(
      `UPDATE products
       SET name=?, category=?, description=?, price=?, stock=?, unit=?, image_url=?, is_active=?
       WHERE id=?`,
      [name, category || null, description || null, price,
       stock ?? 0, unit || 'piece', image_url || null,
       is_active !== undefined ? is_active : 1, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Product not found.' });
    res.json({ message: 'Product updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM products WHERE id=?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Product not found.' });
    res.json({ message: 'Product deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// ── User: "buy" — creates a pending payment; reduces stock ───
const purchaseProduct = async (req, res) => {
  const { quantity } = req.body;
  const qty = parseInt(quantity) || 1;
  if (qty < 1) return res.status(400).json({ message: 'Quantity must be at least 1.' });
  try {
    const [rows] = await pool.query('SELECT * FROM products WHERE id=? AND is_active=1', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Product not found.' });
    const product = rows[0];
    if (product.stock < qty)
      return res.status(400).json({ message: `Not enough stock. Available: ${product.stock}` });

    const total = parseFloat(product.price) * qty;

    // Deduct stock
    await pool.query('UPDATE products SET stock = stock - ? WHERE id=?', [qty, product.id]);

    // Create pending payment
    const [payment] = await pool.query(
      `INSERT INTO payments (owner_id, reference_type, reference_id, amount, notes)
       VALUES (?, 'product', ?, ?, ?)`,
      [req.user.id, product.id, total, `${qty}x ${product.name}`]
    );
    res.status(201).json({
      message: 'Purchase recorded. Please proceed to payment.',
      paymentId: payment.insertId,
      total
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

module.exports = {
  getProducts, getProductById, getAllProductsAdmin,
  addProduct, updateProduct, deleteProduct, purchaseProduct
};
