const router = require('express').Router();
const { authenticate, adminOnly } = require('../middleware/auth');
const {
  createPayment, getMyPayments, getAllPayments,
  payInvoice, adminUpdatePayment, adminDeletePayment
} = require('../controllers/paymentController');

// ── User ──────────────────────────────────────────────────────
router.get  ('/my',       authenticate, getMyPayments);
router.patch('/:id/pay',  authenticate, payInvoice);

// ── Admin ─────────────────────────────────────────────────────
router.get   ('/',     authenticate, adminOnly, getAllPayments);
router.post  ('/',     authenticate, adminOnly, createPayment);
router.put   ('/:id',  authenticate, adminOnly, adminUpdatePayment);
router.delete('/:id',  authenticate, adminOnly, adminDeletePayment);

module.exports = router;
