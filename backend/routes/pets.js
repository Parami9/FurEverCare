const router = require('express').Router();
const { authenticate, adminOnly } = require('../middleware/auth');
const {
  addPet, getMyPets, getAllPets, getPetById, updatePet, deletePet
} = require('../controllers/petController');

// ── User ──────────────────────────────────────────────────────
router.post ('/',    authenticate, addPet);
router.get  ('/my',  authenticate, getMyPets);

// ── Shared (access controlled inside controller) ──────────────
router.get  ('/:id', authenticate, getPetById);
router.put  ('/:id', authenticate, updatePet);
router.delete('/:id',authenticate, deletePet);

// ── Admin ─────────────────────────────────────────────────────
router.get  ('/',    authenticate, adminOnly, getAllPets);

module.exports = router;
