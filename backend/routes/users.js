const router = require('express').Router();
const { authenticate, adminOnly } = require('../middleware/auth');
const {
  getProfile, updateProfile, changePassword, deleteAccount,
  getAllUsers, getUserById, adminUpdateUser, adminDeleteUser
} = require('../controllers/userController');

// ── Own account ───────────────────────────────────────────────
router.get   ('/me',              authenticate, getProfile);
router.put   ('/me',              authenticate, updateProfile);
router.put   ('/me/password',     authenticate, changePassword);
router.delete('/me',              authenticate, deleteAccount);

// ── Admin ─────────────────────────────────────────────────────
router.get   ('/',     authenticate, adminOnly, getAllUsers);
router.get   ('/:id',  authenticate, adminOnly, getUserById);
router.put   ('/:id',  authenticate, adminOnly, adminUpdateUser);
router.delete('/:id',  authenticate, adminOnly, adminDeleteUser);

module.exports = router;
