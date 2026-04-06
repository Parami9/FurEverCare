require('dotenv').config();
const express  = require('express');
const cors     = require('cors');

const authRoutes        = require('./routes/auth');
const userRoutes        = require('./routes/users');
const petRoutes         = require('./routes/pets');
const appointmentRoutes = require('./routes/appointments');
const treatmentRoutes   = require('./routes/treatments');
const vaccinationRoutes = require('./routes/vaccinations');
const serviceRoutes     = require('./routes/services');
const paymentRoutes     = require('./routes/payments');
const productRoutes     = require('./routes/products');

const app = express();

app.use(cors());
app.use(express.json());

// ── Routes ──────────────────────────────────────────────────
app.use('/api/auth',         authRoutes);
app.use('/api/users',        userRoutes);
app.use('/api/pets',         petRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/treatments',   treatmentRoutes);
app.use('/api/vaccinations', vaccinationRoutes);
app.use('/api/services',     serviceRoutes);
app.use('/api/payments',     paymentRoutes);
app.use('/api/products',     productRoutes);

// ── Health check ─────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({ status: 'OK', app: 'FurEverCare API' }));

// ── 404 handler ──────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));

// ── Global error handler ─────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`FurEverCare API running on port ${PORT}`));
