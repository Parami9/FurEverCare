const router = require('express').Router();
const { authenticate, adminOnly } = require('../middleware/auth');
const {
  addTreatment, getMyPetsTreatments, getTreatmentsByPet,
  getAllTreatments, updateTreatment, deleteTreatment
} = require('../controllers/treatmentController');

// ── User ──────────────────────────────────────────────────────
router.get('/my',           authenticate, getMyPetsTreatments);
router.get('/pet/:petId',   authenticate, getTreatmentsByPet);

// ── Admin ─────────────────────────────────────────────────────
router.get   ('/',    authenticate, adminOnly, getAllTreatments);
router.post  ('/',    authenticate, adminOnly, addTreatment);
router.put   ('/:id', authenticate, adminOnly, updateTreatment);
router.delete('/:id', authenticate, adminOnly, deleteTreatment);

module.exports = router;
