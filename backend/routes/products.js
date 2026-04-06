const router = require('express').Router();
const { authenticate, adminOnly } = require('../middleware/auth');
const {
  getProducts, getProductById, getAllProductsAdmin,
  addProduct, updateProduct, deleteProduct, purchaseProduct
} = require('../controllers/productController');

// ── Public (authenticated users) ─────────────────────────────
router.get ('/',     authenticate, getProducts);
router.get ('/:id',  authenticate, getProductById);
router.post('/:id/buy', authenticate, purchaseProduct);

// ── Admin ─────────────────────────────────────────────────────
router.get   ('/admin/all', authenticate, adminOnly, getAllProductsAdmin);
router.post  ('/',          authenticate, adminOnly, addProduct);
router.put   ('/:id',       authenticate, adminOnly, updateProduct);
router.delete('/:id',       authenticate, adminOnly, deleteProduct);

module.exports = router;
