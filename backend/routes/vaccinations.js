const router = require('express').Router();
const { authenticate, adminOnly } = require('../middleware/auth');
const {
  addVaccination, getMyPetsVaccinations, getVaccinationsByPet,
  getAllVaccinations, getUpcomingVaccinations, updateVaccination, deleteVaccination
} = require('../controllers/vaccinationController');

// ── User ──────────────────────────────────────────────────────
router.get('/my',           authenticate, getMyPetsVaccinations);
router.get('/pet/:petId',   authenticate, getVaccinationsByPet);

// ── Admin ─────────────────────────────────────────────────────
router.get   ('/',          authenticate, adminOnly, getAllVaccinations);
router.get   ('/upcoming',  authenticate, adminOnly, getUpcomingVaccinations);
router.post  ('/',          authenticate, adminOnly, addVaccination);
router.put   ('/:id',       authenticate, adminOnly, updateVaccination);
router.delete('/:id',       authenticate, adminOnly, deleteVaccination);

module.exports = router;
