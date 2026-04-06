# FurEverCare 🐾 — Pet Care Management System

A full-stack web application for managing pet care services. Built with **Node.js + Express**, **MySQL**, and **Bootstrap 5**.

---

## Features

| Module | User | Admin |
|---|---|---|
| **Pet Owner Management** | Register, login, view/edit profile | View all users, manage roles |
| **Pet Profile** | Add/edit/delete own pets | View all pets |
| **Appointments** | Book, reschedule, cancel | Approve, assign vet, update status |
| **Medical Records** | View pet treatment history | Full CRUD |
| **Vaccinations** | View history, see upcoming reminders | Full CRUD |
| **Pet Services** | Book grooming/boarding/training, cancel | Update status & price |
| **Payments** | View invoices, pay pending bills | Create invoices, view all |
| **Pet Shop** | Browse products, add to cart, buy | Manage inventory (Full CRUD) |

---

## Tech Stack

- **Backend**: Node.js v18+, Express 4.18, mysql2, jsonwebtoken, bcryptjs
- **Database**: MySQL 8.0+
- **Frontend**: HTML5, Bootstrap 5.3, Bootstrap Icons 1.11, Vanilla JS (Fetch API)
- **Auth**: JWT Bearer tokens (7-day expiry), stored in localStorage

---

## Project Structure

```
FurEverCare/
├── database/
│   └── schema.sql               # MySQL schema + seed products
├── backend/
│   ├── .env.example             # Environment variables template
│   ├── server.js                # Express entry point
│   ├── seed.js                  # Creates default admin account
│   ├── config/db.js             # MySQL2 connection pool
│   ├── middleware/auth.js       # JWT authenticate + adminOnly
│   ├── controllers/             # Business logic (9 controllers)
│   └── routes/                  # Express routers (9 routes)
└── frontend/
    ├── index.html               # Landing page
    ├── assets/
    │   ├── css/style.css        # Global styles
    │   └── js/api.js            # Shared fetch helpers + utilities
    └── pages/
        ├── login.html           # Login
        ├── register.html        # Registration
        ├── dashboard.html       # User dashboard
        ├── admin.html           # Admin dashboard
        ├── pets.html            # Pet management
        ├── appointments.html    # Appointments
        ├── treatments.html      # Medical records (view)
        ├── vaccinations.html    # Vaccination history + reminders
        ├── services.html        # Grooming & boarding bookings
        ├── payments.html        # Invoices & payments
        ├── products.html        # Pet shop
        ├── profile.html         # User profile
        ├── admin-users.html     # Admin: manage users
        ├── admin-pets.html      # Admin: view all pets
        ├── admin-appointments.html  # Admin: manage appointments
        ├── admin-treatments.html    # Admin: treatment records
        ├── admin-vaccinations.html  # Admin: vaccination records
        ├── admin-services.html      # Admin: service bookings
        ├── admin-payments.html      # Admin: invoices & revenue
        └── admin-products.html      # Admin: inventory management
```

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- MySQL 8.0+
- A code editor (VS Code recommended)
- Live Server extension or any static file server for the frontend

---

### 1. Database Setup

```bash
# Log into MySQL
mysql -u root -p

# Run the schema file
mysql -u root -p < database/schema.sql
```

This creates the `furevercare` database with all 8 tables and seeds 5 sample products.

---

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy the env template
copy .env.example .env
```

Edit `backend/.env` with your values:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=furevercare
JWT_SECRET=change_this_to_a_long_random_secret
JWT_EXPIRES_IN=7d
```

#### Create the default admin account

```bash
node seed.js
```

This creates an admin with:
- **Email**: `admin@furevercare.com`
- **Password**: `Admin@123`

> Change the password after first login via the Profile page.

---

### 3. Start the Backend Server

```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

The API will be available at `http://localhost:5000`.

---

### 4. Run the Frontend

Open `frontend/index.html` using **Live Server** (VS Code extension) or any static server:

```bash
# Using npx serve (Node.js)
npx serve frontend -l 3000

# Using Python
python -m http.server 3000 --directory frontend
```

Then navigate to `http://localhost:3000`.

> **Note**: The API base URL is hardcoded in `frontend/assets/js/api.js` as `http://localhost:5000/api`. If you change the backend port, update this file.

---

## API Endpoints Summary

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| GET | `/api/users/me` | User | Own profile |
| PUT | `/api/users/me` | User | Update profile |
| PUT | `/api/users/me/password` | User | Change password |
| GET | `/api/users` | Admin | All users |
| GET | `/api/pets/my` | User | Own pets |
| POST | `/api/pets` | User | Add pet |
| GET | `/api/pets` | Admin | All pets |
| GET | `/api/appointments/my` | User | Own appointments |
| POST | `/api/appointments` | User | Book appointment |
| GET | `/api/appointments` | Admin | All appointments |
| GET | `/api/treatments/my` | User | Own pets' records |
| GET | `/api/treatments` | Admin | All records |
| POST | `/api/treatments` | Admin | Add record |
| GET | `/api/vaccinations/my` | User | Own vaccinations |
| GET | `/api/vaccinations/upcoming` | Admin | Due within 30 days |
| GET | `/api/services/my` | User | Own bookings |
| POST | `/api/services` | User | Book service |
| GET | `/api/payments/my` | User | Own payments |
| PATCH | `/api/payments/:id/pay` | User | Pay invoice |
| GET | `/api/payments` | Admin | All payments |
| POST | `/api/payments` | Admin | Create invoice |
| GET | `/api/products` | User/Admin | All products |
| POST | `/api/products/:id/buy` | User | Purchase product |
| POST | `/api/products` | Admin | Add product |

---

## Default Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@furevercare.com | Admin@123 |

Register a regular user account via the `/register` page.

---

## Security Notes

- Passwords are hashed with **bcrypt** (10 salt rounds) — never stored in plaintext
- All protected endpoints require a valid **JWT Bearer token**
- Admin endpoints enforce `role === 'admin'` server-side
- CORS is enabled for local development — restrict `origin` in production

---

## Screenshots

| Page | Description |
|------|-------------|
| Landing Page | Public hero page with features overview |
| User Dashboard | Stats, upcoming appointments, pet quick list |
| Admin Dashboard | Full stats, pending approvals, vaccine reminders, low stock |
| Pet Management | Card grid with CRUD modals |
| Appointment Booking | Table with book/reschedule/cancel |
| Pet Shop | Product cards with cart & checkout |
