const router = require('express').Router();
const { authenticate, adminOnly } = require('../middleware/auth');
const {
  bookAppointment, getMyAppointments, getAllAppointments,
  getAppointmentById, rescheduleAppointment, cancelAppointment,
  adminUpdateAppointment, adminDeleteAppointment
} = require('../controllers/appointmentController');

// ── User ──────────────────────────────────────────────────────
router.post ('/',                    authenticate, bookAppointment);
router.get  ('/my',                  authenticate, getMyAppointments);
router.get  ('/:id',                 authenticate, getAppointmentById);
router.put  ('/:id/reschedule',      authenticate, rescheduleAppointment);
router.patch('/:id/cancel',          authenticate, cancelAppointment);

// ── Admin ─────────────────────────────────────────────────────
router.get  ('/',      authenticate, adminOnly, getAllAppointments);
router.put  ('/:id',   authenticate, adminOnly, adminUpdateAppointment);
router.delete('/:id',  authenticate, adminOnly, adminDeleteAppointment);

module.exports = router;
