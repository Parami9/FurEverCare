const router = require('express').Router();
const { authenticate, adminOnly } = require('../middleware/auth');
const {
  bookService, getMyServices, getAllServices,
  updateService, cancelService, adminUpdateService, adminDeleteService
} = require('../controllers/serviceController');

// ── User ──────────────────────────────────────────────────────
router.post ('/',              authenticate, bookService);
router.get  ('/my',            authenticate, getMyServices);
router.put  ('/:id',           authenticate, updateService);
router.patch('/:id/cancel',    authenticate, cancelService);

// ── Admin ─────────────────────────────────────────────────────
router.get   ('/',    authenticate, adminOnly, getAllServices);
router.put   ('/:id/admin', authenticate, adminOnly, adminUpdateService);
router.delete('/:id', authenticate, adminOnly, adminDeleteService);

module.exports = router;
